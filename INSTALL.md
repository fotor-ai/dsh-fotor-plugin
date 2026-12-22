# Install and use Fotor with DeepSeek Harness

DeepSeek Harness is abbreviated as `dsh` in commands and native identifiers. Check the version and channel in the [package README](README.md) and confirm that your source offers that version. For an existing installation, go to [updates](#7-use-update-or-remove-fotor).

## 1. Check prerequisites

Use DeepSeek Harness Web `>=0.3.0-rc.1` with stable Node.js `^24.22.3 || >=26.13.1`. Check `dsh --version` and `node --version`. Also satisfy the installed host's own requirements. Desktop, headless and ACP require separate acceptance.

## 2. Choose one source

Git and npm both use native Web MCP and OAuth. No additional client, installation hook or runtime package download is required.

Choose one source and profile. GitHub and npm can publish at different times. Check the installed version before enabling the Bundle. Use the test selectors only for a prerelease.

For Fotor 0.9.0, append `#v0.9.0` to the Git URL below once that tag is available. For npm, wait until the registry lists `0.9.0` and the package meets your release-age policy. During the first 24 hours, a default npm installation may still select `0.8.2`.

```bash
FOTOR_PROFILE=web
# GitHub default branch, after the target version is published:
dsh plugin --profile "$FOTOR_PROFILE" add "git+https://github.com/fotor-ai/dsh-fotor-plugin.git" --ignore-scripts
# GitHub test branch:
dsh plugin --profile "$FOTOR_PROFILE" add "git+https://github.com/fotor-ai/dsh-fotor-plugin.git#release/test" --ignore-scripts
# npm default or test channel:
dsh plugin --profile "$FOTOR_PROFILE" add "@fotor-ai/dsh-fotor-plugin" --ignore-scripts
dsh plugin --profile "$FOTOR_PROFILE" add "@fotor-ai/dsh-fotor-plugin@next" --ignore-scripts
# A complete local package for development:
dsh plugin --profile "$FOTOR_PROFILE" add /absolute/path/to/fotor-package --ignore-scripts
```

In Web, open **Plugins → Add plugin → Official npm registry**. Enter the package specifier for the intended version and verify the resolved version before selecting **Enable now**. For Git, choose the Git entry instead. Keep the original custom `--store-dir` argument for subsequent operations.

## 3. Verify installation

```bash
dsh plugin --profile "$FOTOR_PROFILE" root
dsh plugin --profile "$FOTOR_PROFILE" list --depth Infinity --json
dsh plugin --profile "$FOTOR_PROFILE" why @fotor-ai/dsh-fotor-plugin
```

Check one source, the expected version, `cordis.patch.yml` and the installed `skills` directory. This Bundle has no runtime dependency tree.

## 4. Load the Bundle and resolve configuration

Start Web in the same profile.

```bash
dsh --profile "$FOTOR_PROFILE"
```

The two enabled components register skills and a Streamable HTTP service. A default install requires no manual path configuration. The [optional profile override](configuration.example.yml) is never loaded automatically. It leaves MCP disabled. Each override replaces the complete component configuration. Keep one service named `fotor` and one skill provider. Resolve any conflicting service before connecting.

### Tool call timeouts

The host allows 20 seconds to start a connection and 600 seconds for browser consent. The tool deadline defaults to 300 seconds. Change `toolCallTimeoutMs` only with permission. On cancellation, timeout or an unknown result stop the operation, preserve any task ID and avoid duplicate requests.

## 5. Verify skills and existing overrides

Check that `fotor-connect`, `fotor-credits`, `fotor-upload`, `fotor-image`, `fotor-video` and `fotor-audio` all resolve to this package. Each has four local references. Preserve the skill path, profile, store, timeouts and disabled states. Fix stale paths only after checking the installation.

<a id="6-authorize-then-enable-the-connection"></a>

## 6. Authorize and verify the connection

Open **Plugins → Fotor**. Web reuses a valid native grant. With user approval select **Connect Fotor**, complete the browser flow and return to Web. Signing in again can invalidate another client's grant for the same Fotor account. Web owns the callback, credentials, refresh and tool permissions. Model-provider login and website access remain separate.

Verify `https://mcp.fotor.com/mcp` and a nonempty tool list. In a new conversation use the [connection skill](skills/fotor-connect/references/authentication.md) for an approved read-only image model query. Check the actual result. If rejected, cancelled or unclear, stop without retrying. Never share codes or callback links.

## 7. Use, update, or remove Fotor

For a 0.8.2 upgrade keep the recorded source and existing profile. Stop Web and leave the previous credential directory untouched. Before updating an npm installation, [record the old private dependency tree](#one-time-npm-migration-from-082). Finish the migration before restarting Web.

Web uses its own account store and may need a new grant. Review overrides for the old `stdio` transport, `command`, `args`, `env`, `cwd` and callback settings. The adapter rejects obsolete options by name. Remove them explicitly and preserve disabled states.

For a Git installation that tracks a branch, update the recorded source.

```bash
dsh plugin --profile "$FOTOR_PROFILE" update @fotor-ai/dsh-fotor-plugin --ignore-scripts
```

For a pinned Git installation, keep the repository and replace `<ref>` with the intended published tag or full commit. A name-only update can retain the old revision.

```bash
dsh plugin --profile "$FOTOR_PROFILE" update "@fotor-ai/dsh-fotor-plugin@git+https://github.com/fotor-ai/dsh-fotor-plugin.git#<ref>" --ignore-scripts
```

For npm, replace `<target-version>` with the exact published version.

```bash
dsh plugin --profile "$FOTOR_PROFILE" update "@fotor-ai/dsh-fotor-plugin@<target-version>" --ignore-scripts
```

pnpm 11.28.5 can select an older version during the first 24 hours after npm publication, even when the registry tag has changed. Keep release-age protection enabled. Wait for the interval to pass before installing or updating. An acceptance-only exception requires separate approval for the exact version.

Verify the installed files, version and resource paths after restarting Web. Preserve the existing profile and store. Clearing caches or reinstalling cannot demonstrate an in-place update.

To change sources deliberately, disable the Bundle and remove the old source first. Keep the profile and store.

```bash
dsh plugin --profile "$FOTOR_PROFILE" remove @fotor-ai/dsh-fotor-plugin --config.ignore-scripts=true
```

Removal unregisters the components. Leave previous credential directories and user settings intact. Use native account controls to sign out only when requested.

### One-time npm migration from 0.8.2

With pnpm 11.28.5 the native update alone can leave the old bundled dependencies inside the plugin. The updated manifest and lock can be correct while the old files still exist. Git users and fresh npm installations should have no such directory.

1. Before updating, stop Web. Record the profile, source, store and settings. Use the profile root from `dsh plugin --profile "$FOTOR_PROFILE" root` to locate `@fotor-ai/dsh-fotor-plugin`. Save a list of the old plugin's private `node_modules` files, SHA-256 hashes, modes and link targets. Check ownership against the original 0.8.2 npm artifact. Leave the profile's top-level dependency directory and package store alone.
2. Run the same-source npm update above. Keep Web stopped. Verify the installed version, source and lock. The new package must declare no runtime dependencies.
3. Inspect only the plugin's nested `@fotor-ai/dsh-fotor-plugin/node_modules`. Skip this step if absent. If its contents still match the saved 0.8.2 inventory, move that directory intact to a private rollback location outside the profile and any module search path. Verify the moved inventory and the absence of the nested directory. Never move a shared folder or follow links out of the plugin. If ownership, paths, permissions or contents differ, stop and investigate.
4. Keep credentials and model settings unchanged. Restart Web. Verify one account, six skills and a single native service when enabled. Check that disabled components stay disabled. Keep the rollback copy separate from the active installation.
