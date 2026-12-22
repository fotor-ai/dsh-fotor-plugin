/** The Web host owns the connection, browser callback and grant. */
import z from '@deepseek-ai/schemastery';
import { legacyFields, resolveMcp } from './config.mjs';

export const name = 'fotor-mcp';
export const inject = ['mcpManager', 'mcpAccounts', 'tools'];
export const Config = z.object({
  endpoint: z.string(), serverName: z.string(), transport: z.string(),
  toolCallTimeoutMs: z.number(), reconnect: z.any(),
  ...Object.fromEntries(legacyFields.map(key => [key, z.any()])),
});

const copy = {
  title: 'Fotor account', connect: 'Connect Fotor',
  activation: { title: 'Connect Fotor?', body: 'Sign in to Fotor in your browser to use Fotor tools.' },
  detail: {
    disconnected: 'Connect your Fotor account.', waitingBrowser: 'Finish signing in to Fotor in your browser.',
    authorizing: 'Authorizing Fotor…', connecting: 'Connecting to Fotor…',
    connected: 'Connected to Fotor. Check that Fotor tools are available before use.',
    rejected: 'Fotor rejected the saved grant. Connect again.',
    scope: 'Connect again to grant access to Fotor tools.',
  },
  signOut: { title: 'Sign out of Fotor?', body: 'Remove the saved Fotor grant from this host.' },
  notice: { connected: 'Fotor connected', signedOut: 'Signed out of Fotor' },
};

export async function apply(ctx, input = {}) {
  const { serverName, entry } = resolveMcp(input);
  // Static client rows can reserve a namespace before they publish tools, including under PTC.
  const native = await import('@deepseek-ai/dsh-mcp-client');
  const instances = ctx.registry.get(native)?.fibers ?? [];
  const prefix = 'mcp__' + serverName + '__';
  if (ctx.get('fotorConnection') ||
      [...instances].some(fiber => fiber.uid !== null && fiber.config?.serverName === serverName) ||
      ctx.tools.getAll().some(tool => tool.name.startsWith(prefix))) {
    throw new Error('Fotor MCP service already registered');
  }
  // The manager rejects duplicate names and keys and withdraws the registration on disposal.
  ctx.mcpManager.register(serverName, entry);
  ctx.effect(() => ctx.mcpAccounts.register({
    server: serverName, packageName: '@fotor-ai/dsh-fotor-plugin', copy,
  }), 'Fotor account on the Plugins page');
  ctx.provide('fotorConnection', {
    getStatus() {
      const status = ctx.mcpManager.list().find(server => server.name === serverName)?.status;
      if (status?.state === 'connected' && !(status.toolCount > 0)) {
        return { state: 'failed', reason: 'Fotor MCP did not discover tools' };
      }
      return status ?? { state: 'stopped' };
    },
  });
}
