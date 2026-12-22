# Fotor for DeepSeek Harness

> Requires DeepSeek Harness Web `>=0.3.0-rc.1`. Use a stable Node.js version matching `^24.22.3 || >=26.13.1`. Check the release record for tested host versions and installation routes.

<p align="center"><img src="assets/logo.svg" width="72" alt="Fotor logo" /></p>

<p align="center">
  <img src="https://img.shields.io/static/v1?label=version&amp;message=0.9.0-test.1&amp;color=087f8c&amp;style=flat-square" alt="Version" />
  <img src="https://img.shields.io/static/v1?label=channel&amp;message=test&amp;color=a56800&amp;style=flat-square" alt="Release channel" />
  <a href="LICENSE"><img src="https://img.shields.io/static/v1?label=license&amp;message=Apache-2.0&amp;color=57606a&amp;style=flat-square" alt="Apache-2.0 license" /></a>
</p>
<p align="center">
  <a href="#dsh"><img src="https://img.shields.io/static/v1?label=agent&amp;message=DeepSeek+Harness&amp;color=24292f&amp;style=flat-square" alt="DeepSeek Harness" /></a>
</p>

Create images, video and audio with Fotor through DeepSeek Harness Web using native MCP and OAuth.

| Field | Value |
| --- | --- |
| Bundle | `@fotor-ai/dsh-fotor-plugin` |
| Version | `0.9.0-test.1` |
| Release channel | `test` |
| Service environment | `production` |
| MCP endpoint | `https://mcp.fotor.com/mcp` |
| Declared host range | `>=0.3.0-rc.1` |
| Web host baseline | DeepSeek Harness 0.3.0-rc.1 |
| Connection | Native Streamable HTTP and OAuth |
| Web Node range | `^24.22.3 \|\| >=26.13.1`, stable versions |
| License | Apache-2.0 |

## Verification scope

Package checks cover files, references, and configuration. Verify installation, MCP authorization and calls, website login, credit links, uploads, and media execution separately in the selected host and environment. A release or model query does not establish successful website login or completed media results.

Web registers the skills, connects to Fotor and manages OAuth. Confirm the discovered tools before use. Installation alone cannot verify media generation or live token refresh.

<a id="dsh"></a>

## DeepSeek Harness

DeepSeek Harness is abbreviated as `dsh` in commands and native identifiers.

<a id="dsh-installation"></a>

### DeepSeek Harness installation

#### Test release

Check the selected revision and install the Bundle in the Web profile. Select **Enable now** and use the Fotor account on the Plugins page. Explicitly disabled components stay disabled.

```bash
dsh plugin --profile web add "git+https://github.com/fotor-ai/dsh-fotor-plugin.git#release/test" --ignore-scripts
```

This is the standalone root Bundle for [https://github.com/fotor-ai/dsh-fotor-plugin](https://github.com/fotor-ai/dsh-fotor-plugin). Use its root Git source only after the selected channel contains this version. The [multi-platform repository](https://github.com/fotor-ai/fotor-agent-plugins) documents this external source; it no longer distributes new DeepSeek Harness packages. Existing subdirectory installations require a one-way native source migration.

To install this version from npm, first confirm that the registry lists it and that it meets your package manager's release-age policy. Then run `dsh plugin --profile web add "@fotor-ai/dsh-fotor-plugin@0.9.0-test.1" --ignore-scripts`. Use only one source.

Check the [complete installation guide](INSTALL.md). Web **Plugins → Add plugin** accepts the same package. Select **Enable now** on a new installation and check the resolved version. The declared host range is `>=0.3.0-rc.1` and matching versions are not automatically verified. Desktop, headless and ACP require separate acceptance.

<a id="dsh-configuration-and-connection"></a>

### DeepSeek Harness configuration and connection

Web supplies native MCP and OAuth. Open **Plugins → Fotor → Connect Fotor** when consent is required. Check six skills and one service with tools. Follow the [authentication instructions](skills/fotor-connect/references/authentication.md). Model login and website access are separate. The [optional example](configuration.example.yml) disables MCP until explicitly enabled.

<a id="dsh-updates"></a>

### DeepSeek Harness updates

Keep the original source and profile when upgrading from 0.8.2. Before an npm update, read the [one-time migration steps](INSTALL.md#one-time-npm-migration-from-082). pnpm may retain old files inside the plugin even after a successful update. Preserve disabled components and the previous credential directory. Web may need a new grant. Review obsolete process options before enabling MCP.

For a Git installation that tracks a branch, update the recorded source. For a pinned installation, use the [same-repository update procedure](INSTALL.md#7-use-update-or-remove-fotor) with the target tag or commit.

```bash
dsh plugin --profile web update @fotor-ai/dsh-fotor-plugin --ignore-scripts
dsh plugin --profile web why @fotor-ai/dsh-fotor-plugin
```

For an npm installation, update to this exact version once it is available.

```bash
dsh plugin --profile web update "@fotor-ai/dsh-fotor-plugin@0.9.0-test.1" --ignore-scripts
```

pnpm 11.28.5 can select an older version during the first 24 hours after publication. Keep release-age protection enabled. If the expected version is unavailable, wait and check the registry again. Preserve the original Git or npm source.

Verify the source, version, files and actual skill directory and service in a new process. Preserve profile/store, credentials and connection parameters. If installation used a custom `--store-dir`, pass that same argument to updates and removal. A zero exit code with the old version is not an upgrade; cache clearing or reinstall does not turn it into a pass.

<a id="dsh-source-selection-and-removal"></a>

### DeepSeek Harness source selection and removal

To change sources, first record the profile, current source and any custom store or credential directory. Follow the [source change procedure](INSTALL.md#7-use-update-or-remove-fotor), then use the [installation instructions](#dsh-installation) above. An ordinary update keeps the same source.

Remove the previous installation only when changing sources deliberately. Keep credentials and disabled settings. Reinstalling cannot demonstrate a successful in-place update.


## Workflows

Start with [connection and model discovery](skills/fotor-connect/references/mcp-integration.md#runtime-workflow), then select the skill matching the request. Follow [media preparation](skills/fotor-connect/references/media-upload.md) for local references and [credits](skills/fotor-connect/references/credits.md) to query your own Fotor credit balance. These instructions do not establish host acceptance of every media operation.

## Bundle contents

- `package.json` and `cordis.patch.yml`: the Bundle and two enabled-by-default adapters.
- `configuration.example.yml` shows optional profile overrides with MCP disabled.
- `INSTALL.md` covers setup and migration from 0.8.2.
- `package-lock.json` records only the Git package metadata.
- `runtime/` configures native Web components without installation hooks or a subprocess.
- `.github/`: Git snapshot publication tooling, excluded from installed packages.
- `skills/`, including each skill's `references/`: shared workflows and DeepSeek Harness account and browser guidance.
- `assets/logo.svg`, `README.md` and `LICENSE`: package-local documentation and branding.

## License

[Apache-2.0](LICENSE)

## Skill-local references

Audio workflows cover soundtrack composition, new tracks, song editing, speech, podcasts and vocal separation. Consult the installed audio skill when available. The native tool deadline defaults to 300 seconds. See [tool call timeouts](INSTALL.md#tool-call-timeouts) for scopes and overrides. A deadline is not confirmation that a task failed; preserve any known ID without automatic resubmission.

Every packaged skill carries four generated documents in its own `references/` directory, including this platform's authentication guide. Read them as needed; complete runtime documentation does not install or configure MCP.
