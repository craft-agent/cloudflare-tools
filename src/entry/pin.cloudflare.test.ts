import { describe, expect, test } from "bun:test"
import { toolError, ZONE_ID } from "../core/cloudflare/client.fixtures"
import { CTX, setupWith } from "../core/dns/delete.fixtures"
import { A_RECORD, A_RECORD_ID, batchRequests } from "../core/dns/fixtures"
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
