# Settings

Every entry point takes the same settings. A flag wins over its environment
variable, and an option or setting wins over the variable too.

| Setting           | Flag              | Variable                         | Meaning                                                                                                                               |
| ----------------- | ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `toolsets`        | `--toolsets`      | `CLOUDFLARE_TOOLS_TOOLSETS`      | the toolsets that are on, or `all`; default those `src/project.ts` names                                                              |
| `read_only`       | `--read-only`     | `CLOUDFLARE_TOOLS_READ_ONLY`     | registers no tool that writes; wins over every other setting                                                                          |
| `unattended`      | `--unattended`    | `CLOUDFLARE_TOOLS_UNATTENDED`    | no person can answer: a write runs only under a grant that covers it; off by default                                                  |
| `grants_dir`      | `--grants-dir`    | `CLOUDFLARE_TOOLS_GRANTS_DIR`    | where grants and their use are kept; default `$XDG_STATE_HOME/cloudflare-tools/grants`, else `~/.local/state/cloudflare-tools/grants` |
| `tools`           | `--tools`         | `CLOUDFLARE_TOOLS_TOOLS`         | single tools to add by ID, whatever their toolset                                                                                     |
| `exclude_tools`   | `--exclude-tools` | `CLOUDFLARE_TOOLS_EXCLUDE_TOOLS` | single tools to remove by ID; wins over `tools` and `toolsets`                                                                        |
| `confirm`         | `--confirm`       | `CLOUDFLARE_TOOLS_CONFIRM`       | MCP server only: `harness` (default) or `elicitation`, as the conventions say                                                         |
| `language`        | `--language`      | `CLOUDFLARE_TOOLS_LANGUAGE`      | native plugins only: the approval prompt's language, such as `ja`                                                                     |
| `emoji`           | —                 | —                                | Hermes only: the emoji shown beside each toolset, by toolset name (`""` for none)                                                     |
| `require_plugins` | —                 | —                                | Hermes only: the plugins that must be loaded; while one is not, every write is refused before it is approved                          |

`CLOUDFLARE_TOOLS_GRANT_KEY` is a variable only, never a flag or a plugin
option. Use at least 32 characters, for example from `openssl rand -hex 32`,
stored where the host keeps secrets. Without it no write runs while
unattended and no grant can be created. Codex forwards it alongside the
settings' variables, as described below.

A flag that is on or off, such as `--read-only`, means `true` alone;
`--read-only=false` turns off what the variable turns on. After the `=` it
takes `true`, `false`, `1` or `0`, as the variable does.

Lists are comma-separated in a flag or a variable. A package's own settings,
listed in `options` in `src/project.ts`, take a row each here and are read the
same way. A `path` is trimmed; `~` and `~/…` (also with the platform separator)
stand for the home directory (`HOME` when it is absolute, else the account's).
It must then be absolute and reaches the tool normalized,
without a filesystem check. `paths` is a list of such paths, comma-separated
in a flag or variable and an array of strings in a plugin option. Blank paths
and lists with no items after trimming and dropping blanks count as unset.
Bounds check only a given value, not an unset option. Refused values are
`invalid_argument`, naming the flag, variable or option and what it must be.
Hermes passes paths and lists to the command line, which checks the paths and
bounds. Where each harness reads them:

- **OpenCode** takes the plugin `options` shown under
  [OpenCode](install.md#opencode), with lists as arrays and `read_only` as a
  boolean, and falls back to the variables.
- **Hermes** takes `plugins.entries.cloudflare-tools.settings` in
  `config.yaml`:

  ```yaml
  plugins:
    entries:
      cloudflare-tools:
        settings:
          read_only: false
          exclude_tools: []
  ```

  A setting given there wins over its variable, also when it is `false`, an
  empty list or a blank text (except a blank `language`, which counts as left
  out). Leave a setting out to let its variable apply.

  Without a `language` setting, the approval card follows Hermes's own
  `display.language` (or `HERMES_LANGUAGE`), the language of its approval
  buttons, and else stays in English.

  Under a gateway that serves several profiles (`gateway.multiplex_profiles`),
  the command line gets the secrets of the profile whose turn calls it, over
  the gateway's own environment. Keep the grant key and the tools' credentials
  in each profile's `.env` or secret source: one set only in the gateway's
  environment reaches no profile but the one the gateway was started for.
  Profiles with different grant keys need a `grants_dir` each, since a grant
  signed with another key counts as tampered with and stops every unattended
  write. Any other variable of the gateway, such as
  `CLOUDFLARE_TOOLS_READ_ONLY`, holds for every profile that does not set it
  itself.

  This describes plugins that run inside the gateway, Hermes's default. With
  `plugins.isolation: host`, Hermes builds the environment of each profile's
  plugins itself: a secret set only in the gateway's environment can then
  reach every profile, and a setting from the `.env` of the profile the
  gateway was started for reaches no other.

- **Claude Code, Grok Build and Antigravity** start the plugin's server without
  flags and pass it the client's environment, so set the variables in the
  environment the harness runs in.
- **Codex** passes a plugin's MCP server only a few basic variables (such as
  `PATH` and `HOME`) and those the plugin's manifest names, which are the
  variables above: set them in the environment Codex runs in. A variable the
  tools read besides the settings belongs in `toolVariables` in
  `src/project.ts`; `pnpm run manifests` adds it to the manifest after the
  settings' variables. To pass flags, or to give the server a variable the
  package does not name, add the server under `[mcp_servers]` in Codex's
  `config.toml` instead of using the plugin, with flags in `args` and the
  variables to forward in `env_vars`, as [Credentials](#credentials) shows.

Where each harness takes the variables from, and when one needs a restart to
see a change, is under [Credentials](#credentials).

## Credentials

The tools call Cloudflare with API tokens read from the environment, never
from a setting or an argument. Each token comes with the id of the one
account it acts on:

| Variables                                                       | Picked by                                    |
| --------------------------------------------------------------- | -------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`                 | `account` left out, or `account: "default"`  |
| `CLOUDFLARE_API_TOKEN_<LABEL>`, `CLOUDFLARE_ACCOUNT_ID_<LABEL>` | `account: "<label>"`, the label in lowercase |

- The unlabeled pair has the names Wrangler reads. A label is 1 to 24
  lowercase letters, digits and `_`, written in capitals in its variables
  (`my_site` → `CLOUDFLARE_API_TOKEN_MY_SITE`).
- With `account` left out, a call takes the unlabeled pair, or the only label
  when there is no unlabeled pair; with several labels and no unlabeled pair
  it fails and lists them.
- A `CLOUDFLARE_API_TOKEN` set without `CLOUDFLARE_ACCOUNT_ID`, as one exported
  for Wrangler may be, is still the unlabeled pair: a call that leaves
  `account` out fails, even when a complete labeled pair is set. Pass
  `account`, or unset the stray token.
- Use an API token scoped to what the tools should do; a Global API Key is
  refused.

Set the variables where each harness starts the tools:

- **OpenCode V2** runs the plugin in its background service, which keeps the
  environment it started with: set them where the service starts, and restart
  it (`opencode service restart`) after setting or changing one. **OpenCode
  V1** runs the plugin in its own process, so the environment it runs in is
  enough.
- **Claude Code, Antigravity and Grok Build** pass the plugin's server the
  environment the harness runs in.
- **Hermes** passes the environment it runs in, but a gateway already running
  keeps the one it started with: restart it (`hermes gateway restart`) after
  setting or changing one. A gateway that serves several profiles gives the
  tools the pairs of the profile whose turn calls them and none of another
  profile's, so keep each pair in its profile's `.env` or secret source.
- **Codex** passes a plugin's server only a few basic variables (such as
  `PATH` and `HOME`) and the settings' variables its manifest names, never the
  credentials. Add a server of the same name to `~/.codex/config.toml`, which
  takes the plugin server's place (the plugin's skills stay), and name the
  variables to forward in `env_vars`. `startup_timeout_sec` gives `npx` time
  to fetch the package on the first start:

  ```toml
  [mcp_servers.cloudflare-tools]
  command = "npx"
  args = ["-y", "@craftsamo/cloudflare-tools@<version>"]
  env_vars = ["CLOUDFLARE_API_TOKEN_<LABEL>", "CLOUDFLARE_ACCOUNT_ID_<LABEL>"]
  startup_timeout_sec = 120
  ```

- **Any other MCP host** takes them in the `env` of its server entry.

## Skills and toolsets

A skill names its toolset under `metadata` in its frontmatter
(`metadata: { toolset: dns }`, written as a block). OpenCode V2 and Hermes
register it only when the settings register at least one of that toolset's
tools, so a profile with the toolset off, or with all its tools removed, does
not see it; a skill without a toolset is always registered. Claude Code,
Codex, Grok Build and Antigravity install the skill folder whole and pass the
settings only to the MCP server, so they list every skill whatever the
settings select. OpenCode V1 registers no skills, and its copied skills are
all listed too.
