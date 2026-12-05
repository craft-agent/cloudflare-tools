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

Each toolset comes with a skill that tells an agent how to use its tools.

| Toolset      | Covers                                                                        |
| ------------ | ----------------------------------------------------------------------------- |
| `account`    | account credentials, token verification, and audit logs                       |
| `zones`      | zone lookup, settings, Universal SSL, certificates, and DNSSEC                |
| `dns`        | DNS records: list, read, export, add, change and delete                       |
| `rules`      | reading and changing a zone's rules, by phase; off by default                 |
| `analytics`  | zone traffic, security and Workers analytics; off by default                  |
| `workers`    | Workers, their deployments, routes and triggers, and rolling one back         |
| `pages`      | Pages projects, deployments, custom domains and rollbacks                     |
| `storage`    | R2 buckets, Workers KV namespaces and D1 databases; off by default            |
| `tunnels`    | Cloudflare Tunnels and the hostnames published through them; off by default   |
| `email`      | Email Routing rules, catch-all and destination addresses; off by default      |
| `queues`     | Cloudflare Queues and their consumers and producers; off by default           |
| `hyperdrive` | Hyperdrive configurations and their origin settings; off by default           |
| `vectorize`  | Vectorize indexes and their configuration; off by default                     |
| `turnstile`  | Turnstile widgets and their settings; off by default                          |
| `access`     | Zero Trust Access applications and reusable policies; off by default          |
| `registrar`  | registered domains and their status and renewal; off by default               |
| `grants`     | delegating bounded writes for jobs where no person can answer; off by default |

[`docs/tools.md`](docs/tools.md) lists every tool with what it does and its
write class.

## Documentation

| Document                           | What it covers                                                                |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| [Install](docs/install.md)         | every harness's install steps and what to know after installing               |
| [Tools](docs/tools.md)             | every tool, by toolset, with what it does and its write class                 |
| [Settings](docs/settings.md)       | the settings, their flags and variables, and where each harness reads them    |
| [Permissions](docs/permissions.md) | which calls each harness asks about, and grants for writes no one can approve |
| [Development](docs/development.md) | adding a tool, declaring its options, and the repository's layout             |
| [Conventions](docs/conventions.md) | how the tools are named and how they behave                                   |
| [Releasing](RELEASING.md)          | how a release is made                                                         |
| [Contributing](CONTRIBUTING.md)    | how to propose a change and get it merged                                     |

## License

[AGPL-3.0 with Commons Clause](LICENSE)
