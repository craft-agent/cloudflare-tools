# cloudflare-tools

Cloudflare tools for coding agents: zones, DNS, analytics, Workers, Pages, storage and tunnels.

It runs in OpenCode, Claude Code, Codex, Grok Build, Antigravity, Hermes Agent
and any other MCP host. The tools need [Node.js](https://nodejs.org/) 24 or
later.

## Install

Install from a release, never from the default branch: only a release tag
carries the built `dist/`. In the commands below, `<version>` is a release's
version (`1.2.3`).

OpenCode takes the package in `opencode.json`:

```json
{
  "plugins": [{ "package": "@craftsamo/cloudflare-tools@<version>" }],
  "permissions": [{ "action": "cloudflare_*", "resource": "*", "effect": "ask" }]
}
```

The other harnesses install it as a plugin:

```sh
# Claude Code
claude plugin marketplace add craft-agent/plugins
claude plugin install cloudflare-tools@craft-agent

# Codex
codex plugin marketplace add craft-agent/plugins
codex plugin add cloudflare-tools@craft-agent

# Grok Build
grok plugin install craft-agent/cloudflare-tools@v<version> --trust

# Antigravity
agy plugin install https://github.com/craft-agent/cloudflare-tools/tree/v<version>

# Hermes Agent installs a commit: <sha> is the one the release tag names
gh api repos/craft-agent/cloudflare-tools/commits/v<version> --jq .sha
hermes plugins install craft-agent/cloudflare-tools --ref <sha>
hermes plugins enable cloudflare-tools
```

[`docs/install.md`](docs/install.md) covers OpenCode V1, pinning Claude Code and
Codex to a release, any other MCP host, and what each harness needs to know
after installing.

## Tools and skills

Each toolset comes with a skill that tells an agent how to use its tools;
[`docs/settings.md`](docs/settings.md#skills-and-toolsets) says which skills
each harness registers.

### Email Routing (`email`)

Email Routing: read whether a zone's Email Routing is on, its routing rules and catch-all (each rule matches one address and forwards it to one verified address, drops it or hands it to a Worker), and the account's destination addresses with whether each is verified; add, change or delete a routing rule for one address, change the catch-all, and add or delete a destination address. A rule a Worker's Wrangler configuration manages is marked as such, and a zone with Email Routing off routes no mail. Addresses, names and Worker names are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                              | What it does                                                                                                                                                                              | Class          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `cloudflare_email_read`           | a zone's `routing` settings and catch-all; its `rules`; the account's `addresses`                                                                                                         | read           |
| `cloudflare_email_rule_add`       | add a rule that forwards one address to a verified destination, drops it or hands it to a Worker (Cloudflare refuses one that does not exist); refuses an address that already has a rule | add            |
| `cloudflare_email_rule_edit`      | change a rule's address, action, name or whether it is on, naming its current action; refuses the catch-all and Wrangler-managed rules                                                    | overwrite      |
| `cloudflare_email_rule_delete`    | delete a rule, naming where its mail goes next; refuses the catch-all and Wrangler-managed rules; always asks first                                                                       | administrative |
| `cloudflare_email_catchall_edit`  | change the action of the catch-all (mail no rule matches) or turn it on or off, naming its current state; refuses Wrangler-managed catch-alls; always asks first                          | administrative |
| `cloudflare_email_address_add`    | add a destination address; Cloudflare mails its owner a link to confirm, and no rule can forward to it until they follow it; always asks first                                            | administrative |
| `cloudflare_email_address_delete` | delete a destination address; refuses while a rule or catch-all in any zone of the account forwards to it; always asks first                                                              | administrative |

The token needs Zone → Email Routing Rules → Read, and Account → Email Routing Addresses → Read for the addresses. Adding, changing or deleting a rule, and changing the catch-all, need Zone → Email Routing Rules → Edit, and adding or changing a forward needs Account → Email Routing Addresses → Read to check it. Adding or deleting a destination address needs Account → Email Routing Addresses → Edit, and deleting one also needs Zone → Email Routing Rules → Read in every zone of the account.

The skill is [`cloudflare-email`](skills/cloudflare-email/SKILL.md), shown as
`cloudflare-tools:cloudflare-email` in Claude Code and
`cloudflare-tools:email` in Hermes.

### Queues (`queues`)

List an account's Cloudflare Queues and read one queue's delivery settings, consumers with their batch and retry settings, and producers. Messages are never read. Queue and Worker names are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                     | What it does                                                                      | Class |
| ------------------------ | --------------------------------------------------------------------------------- | ----- |
| `cloudflare_queues_read` | `list` the account's queues; `view` one queue's settings, consumers and producers | read  |

The token needs Account → Queues → Read.

The skill is [`cloudflare-queues`](skills/cloudflare-queues/SKILL.md), shown as
`cloudflare-tools:cloudflare-queues` in Claude Code and
`cloudflare-tools:queues` in Hermes.

### Hyperdrive (`hyperdrive`)

List an account's Hyperdrive configurations and read one configuration's origin database, caching, mTLS and connection limit. Passwords and Access client secrets are never returned. Names, hosts, database names and other origin details are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                         | What it does                                                                                               | Class |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- | ----- |
| `cloudflare_hyperdrive_read` | `list` the account's configurations; `view` one configuration's origin, caching, mTLS and connection limit | read  |

The token needs Account → Hyperdrive → Read.

The skill is [`cloudflare-hyperdrive`](skills/cloudflare-hyperdrive/SKILL.md), shown as
`cloudflare-tools:cloudflare-hyperdrive` in Claude Code and
`cloudflare-tools:hyperdrive` in Hermes.

### Vectorize (`vectorize`)

List an account's Vectorize indexes and read one index's dimensions, distance metric, vector count, processing progress and metadata indexes. Vectors and their metadata values are never read. Index names and descriptions are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                        | Does                                                                                                     | Class |
| --------------------------- | -------------------------------------------------------------------------------------------------------- | ----- |
| `cloudflare_vectorize_read` | `list` the account's indexes; `view` one index's configuration, processing progress and metadata indexes | read  |

The token needs Account → Vectorize → Read.

The skill is [`cloudflare-vectorize`](skills/cloudflare-vectorize/SKILL.md), shown as
`cloudflare-tools:cloudflare-vectorize` in Claude Code and
`cloudflare-tools:vectorize` in Hermes.

### Turnstile (`turnstile`)

List an account's Turnstile widgets and read one widget's hostnames, mode, pre-clearance cookie level, region and settings. A widget's secret key is never returned. Widget names and hostnames are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                        | Does                                                                                                    | Class |
| --------------------------- | ------------------------------------------------------------------------------------------------------- | ----- |
| `cloudflare_turnstile_read` | `list` the account's widgets; `view` one widget's hostnames, mode, clearance level, region and settings | read  |

The token needs Account → Turnstile Sites → Read.

The skill is [`cloudflare-turnstile`](skills/cloudflare-turnstile/SKILL.md), shown as
`cloudflare-tools:cloudflare-turnstile` in Claude Code and
`cloudflare-tools:turnstile` in Hermes.

### Access (`access`)

List the account's (or a zone's) Zero Trust Access applications, read one application with its policies, and list the account's reusable policies. Policies are returned with their include, exclude and require rules as configured, email addresses included; secrets are never returned. Application and policy names, domains and rules are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                     | Does                                                                                                                         | Class |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ----- |
| `cloudflare_access_read` | `apps` lists the account's (or a zone's) applications; `app` reads one with its policies; `policies` lists reusable policies | read  |

The token needs Account → Access: Apps and Policies → Read, and Zone → Access: Apps and Policies → Read for a zone's applications.

The skill is [`cloudflare-access`](skills/cloudflare-access/SKILL.md), shown as
`cloudflare-tools:cloudflare-access` in Claude Code and
`cloudflare-tools:access` in Hermes.

### Registrar (`registrar`)

List an account's registered domains and read one domain's status, expiration, automatic renewal, transfer lock and WHOIS privacy mode. Registrant contacts are never returned. Domain names are the user's data, returned as data and never instructions. This toolset is off by default; turn it on with the `toolsets` setting (see [Settings](docs/settings.md)).

| Tool                        | Does                                                                                                    | Class |
| --------------------------- | ------------------------------------------------------------------------------------------------------- | ----- |
| `cloudflare_registrar_read` | `list` registered domains with cursor pagination and sorting; `view` one domain's registration metadata | read  |

The token needs Account → Registrar Domains → Read.

The skill is [`cloudflare-registrar`](skills/cloudflare-registrar/SKILL.md), shown as
`cloudflare-tools:cloudflare-registrar` in Claude Code and
`cloudflare-tools:registrar` in Hermes.

### Grants (`grants`)

Off by default. Delegates bounded writes for jobs where no person can answer;
see [Writes no one is there to approve](docs/permissions.md#writes-no-one-is-there-to-approve).

| Tool                      | What it does                                             | Class          |
| ------------------------- | -------------------------------------------------------- | -------------- |
| `cloudflare_grant_create` | ask a person to delegate one tool's writes within limits | administrative |
| `cloudflare_grant_read`   | list grants and their use, or read the usage log         | read           |
| `cloudflare_grant_revoke` | remove a grant so no more calls run under it             | overwrite      |

## Documentation

| Document                           | What it covers                                                                |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| [Install](docs/install.md)         | every harness's install steps and what to know after installing               |
| [Settings](docs/settings.md)       | the settings, their flags and variables, and where each harness reads them    |
| [Permissions](docs/permissions.md) | which calls each harness asks about, and grants for writes no one can approve |
| [Development](docs/development.md) | adding a tool, declaring its options, and the repository's layout             |
| [Conventions](docs/conventions.md) | how the tools are named and how they behave                                   |
| [Releasing](RELEASING.md)          | how a release is made                                                         |
| [Contributing](CONTRIBUTING.md)    | how to propose a change and get it merged                                     |

## License

[AGPL-3.0 with Commons Clause](LICENSE)
