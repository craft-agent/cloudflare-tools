import { describe, expect, test } from "bun:test"
import type { ToolSpec } from "../core"
import type { CloudflareDeps } from "../core/cloudflare/client"
import { envFor, toolError, ZONE_ID } from "../core/cloudflare/client.fixtures"
import { fakeCloudflare } from "../core/cloudflare/testing"
import { defineDnsRecordDelete } from "../core/dns/delete"
import { CTX, setupWith } from "../core/dns/delete.fixtures"
import { A_RECORD, A_RECORD_ID, batchRequests } from "../core/dns/fixtures"
import { defineEmailRuleDelete } from "../core/email/rule-delete"
import { definePagesRollback } from "../core/pages/rollback"
import { defineRulesDelete } from "../core/rules/delete"
import { defineStorageDelete } from "../core/storage/delete"
import { defineTunnelRouteRemove } from "../core/tunnel/route-remove"
import { defineWorkersRollback } from "../core/workers/rollback"
import { defineZoneSettingWeaken } from "../core/zone/setting-edit"
import { ALL_TOOLS } from "../tools"
import { approvalOf, checkPin } from "./pin"

const ARGS = { zone: ZONE_ID, ids: [A_RECORD_ID] }

describe("the delete of a DNS record that is gone", () => {
  test("is refused with what Cloudflare said, and no one is asked", async () => {
    const { tool, requests } = setupWith([])
    const approval = await approvalOf(tool, ARGS, CTX)
    expect(approval.refused?.code).toBe("not_found")
    expect(approval.resources).toBeUndefined()
    expect(batchRequests(requests)).toEqual([])
  })

  test("is refused the same way when it went after the prompt, not as stale", async () => {
    const { pin } = await approvalOf(setupWith([A_RECORD]).tool, ARGS, CTX)
    expect(pin).toBeDefined()
    const { tool, requests } = setupWith([])
    expect((await toolError(checkPin(tool, ARGS, CTX, pin))).code).toBe("not_found")
    expect(batchRequests(requests)).toEqual([])
  })
})

describe("a tool whose arguments do not say what is lost", () => {
  const { fetch, requests } = fakeCloudflare([])
  const deps: CloudflareDeps = {
    env: envFor(),
    fetch: async (url, init) => {
      await fetch(url, init)
      return new Response("down for maintenance", { status: 503 })
    },
  }
  const RULE_ID = "a".repeat(32)
  const UUID = "11111111-1111-4111-8111-111111111111"
  const OTHER_UUID = "22222222-2222-4222-8222-222222222222"

  /** One call of each tool that needs its description, over a Cloudflare that is down. */
  const CALLS: [string, ToolSpec, object][] = [
    ["a record", defineDnsRecordDelete(deps), ARGS],
    ["a rule", defineRulesDelete(deps), { zone: ZONE_ID, phase: "http_request_cache_settings", rule: RULE_ID }],
    ["a mail rule", defineEmailRuleDelete(deps), { zone: ZONE_ID, id: RULE_ID }],
    ["a tunnel's route", defineTunnelRouteRemove(deps), { tunnel: UUID, hostname: "app.example.com" }],
    ["a bucket", defineStorageDelete(deps), { kind: "r2", bucket: "uploads" }],
    ["a deployment", definePagesRollback(deps), { project: "site", deployment: UUID, replaces: OTHER_UUID }],
    [
      "a version",
      defineWorkersRollback(deps),
      { script: "api", versions: [{ version_id: UUID, percentage: 100 }], replaces: OTHER_UUID },
    ],
    [
      "a zone's protection",
      defineZoneSettingWeaken(deps),
      { zone: ZONE_ID, changes: [{ setting: "min_tls_version", value: "1.0" }] },
    ],
  ]

  test("is one of these", () => {
    const needing = ALL_TOOLS.filter((spec) => spec.needsDescription).map(({ id }) => id)
    expect(CALLS.map(([, { id }]) => id).sort()).toEqual(needing.sort())
  })

  test.each(CALLS)("is refused while Cloudflare cannot be read, and no one is asked: %s", async (_what, spec, args) => {
    requests.length = 0
    const approval = await approvalOf(spec, args, CTX)
    expect(approval.refused?.code).toBe("upstream_error")
    expect(approval.resources).toBeUndefined()
    expect(requests.map(({ method }) => method)).toContain("GET")
    expect(requests.filter(({ method }) => method !== "GET")).toEqual([])
  })
})
