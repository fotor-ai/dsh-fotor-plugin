/** Auto-configure the host MCP client and own its cancellable authorization stage. */
import z from '@deepseek-ai/schemastery';
import { resolveMcp } from './config.mjs';
import { startConnection } from './lifecycle.mjs';
export const name = 'fotor-mcp';
export const inject = ['profileContext', 'tools'];
export const Config = z.object({
  transport: z.const('stdio'), serverName: z.string(), command: z.string(),
  args: z.union([z.const(undefined), z.array(z.string())]), env: z.dict(String), cwd: z.string(),
  toolCallTimeoutMs: z.number().min(1), failOnStartupError: z.boolean(),
  maxInstructionBytes: z.natural().min(1), endpoint: z.string(),
  callbackPort: z.natural().min(1).max(65535),
  reconnect: z.union([z.const(undefined), z.object({ enabled: z.const(false), initialDelayMs: z.number(), maxDelayMs: z.number(), maxAttempts: z.number() })]),
});
// A PTC root exposes run_code only. Check native owners even before they have tools.
function assertAvailable(ctx, native, serverName) {
  const instances = ctx.registry.get(native)?.fibers ?? [];
  const managed = ctx.get('mcpManager')?.list() ?? [];
  const prefix = 'mcp__' + serverName + '__';
  if ([...instances].some(fiber => fiber.uid !== null && fiber.config?.serverName === serverName)
      || managed.some(server => server.configured && server.name === serverName)
      || ctx.tools.getAll().some(tool => tool.name.startsWith(prefix))) {
    throw new Error('Fotor MCP service already registered');
  }
}

export async function apply(ctx, input = {}) {
  if (ctx.get('fotorConnection')) throw new Error('Fotor MCP service already registered');
  const connection = await resolveMcp(input, { profileDir: ctx.profileContext.dir, cwd: ctx.profileContext.cwd });
  const native = await import('@deepseek-ai/dsh-mcp-client');
  const client = new native.McpClientHost(ctx.isolate('mcpClientHost'));
  const config = client.validate({ ...connection.native, toolLoading: 'eager' }, ['fotor']);
  const checkOwner = () => assertAvailable(ctx, native, config.serverName);
  const owner = startConnection(connection, {
    checkOwner,
    mount: () => {
      checkOwner();
      const server = client.mount(config);
      return {
        dispose: () => server.dispose(),
        await: async () => {
          const handle = await server.ready;
          const current = handle.current();
          if (current.state !== 'connected' || !(current.toolCount > 0)) {
            throw new Error('Fotor MCP did not discover tools');
          }
        },
      };
    },
    status: (state, diagnostic) => ctx.logger.info('Fotor MCP: %s%s', state, diagnostic ? ' — ' + diagnostic : ''),
  });
  ctx.effect(() => () => owner.dispose(), 'fotor connection and callback cleanup');
  ctx.provide('fotorConnection', owner);
}
