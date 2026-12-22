---
platform: dsh
---

# DeepSeek Harness authentication and browser access

DeepSeek Harness is abbreviated as `dsh` in commands and native identifiers.

## Ownership and baseline

Use DeepSeek Harness Web `>=0.3.0-rc.1` with stable Node.js `^24.22.3 || >=26.13.1`. Web owns Streamable HTTP, browser OAuth, grant storage, refresh and tool approvals. Desktop, headless and ACP require separate acceptance.

Follow the [shared runtime workflow](mcp-integration.md#runtime-workflow). Distinguish installation, authorization, actual calls, website access, restart reuse and reauthorization.

## Installation and automatic configuration

Use one `@fotor-ai/dsh-fotor-plugin` source in the active Web profile. Verify both components and the six skill paths. Preserve explicit settings and disabled states. The default `fotor` service uses `https://mcp.fotor.com/mcp`. Resolve name conflicts before connecting. A connected service must expose tools directly or through programmatic tool calling (PTC).

## First authorization

1. Check the account section under **Plugins → Fotor**. Reuse an existing native grant. A model account does not grant Fotor access.
2. If the user approves a new login, select **Connect Fotor** once. Complete consent in the browser and return to Web. The same account's previous MCP login may stop working.
3. Confirm discovery and perform only the requested call. A connection indicator alone cannot establish success. Stop on a failed or uncertain result. Do not request website links for an MCP-only request.

## Website access

Prepare the user's daily ordinary browser before requesting a short-lived link. Preserve its existing Fotor login state; do not sign out, replace its profile or clear data to manufacture a fresh-login test. Confirm the intended browser/profile can be targeted before calling `get_website_url`.

Follow [one-time browser link rules](mcp-integration.md#one-time-browser-links): validate the production handoff endpoint and returned expiry, then open the exact original link once. A missing `target_url` must be reported truthfully, not invented. Do not prefetch, preview, rewrite or repeat a consumed link.

Use an available host opener and the exact confirmed daily browser profile. If the DeepSeek Harness shell sandbox prevents desktop access, request native approval for that single command with a clear purpose; do not change the session's standing permissions. A background browser job may need a result check for that same job, which must not launch the link again. Do not add browser diagnostics or a temporary web proxy.

If automatic opening is unavailable, provide the unconsumed original link in the native conversation for the user to open once in that browser. Record this as manual opening. Wait for confirmation of the final production website and login state. A successful command or a pre-existing signed-in page does not prove a signed-out-to-signed-in transition. Report MCP and website results separately, then introduce the main capabilities.

## Bounded recovery and controlled reauthorization

Respect shared recovery limits and any stricter request limit. The host manages refresh. On rejected consent, insufficient scope, cancellation, timeout or an unknown result, stop. Preserve the original result and known task IDs. Never retry a business call automatically. Ask before a new login. Use the same Web control once and verify the result with an approved read-only call. Never read, transfer or reset credential files.

## Updating and removing

Update the original installation in place in the same profile and store. When moving from 0.8.2, preserve the old credential directory. Web cannot import the previous grant. Review obsolete process options if flagged. Preserve disabled settings and valid paths. Verify the skill source and one service after restart. Disable the Bundle before removal. Only sign out or remove user data when explicitly requested.
