/** Resolve installed resources without persisting machine-specific configuration. */
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PACKAGE_ROOT = fileURLToPath(new URL('../', import.meta.url));
export const ENDPOINT = 'https://mcp.fotor.com/mcp';
export function requireValue(condition, message) {
  if (!condition) throw new Error('Fotor configuration: ' + message);
}
export function inputObject(input) {
  requireValue(input !== null && typeof input === 'object' && !Array.isArray(input), 'expected an object');
  return input;
}
async function skillDirectory(value) {
  requireValue(typeof value === 'string' && path.isAbsolute(value), 'use an absolute resource path');
  const info = await stat(value).catch(() => null);
  requireValue(info && info.isDirectory(), 'configured resource is missing; preserve the override or remove it to use automatic resolution');
  return value;
}
function serviceUrl(value) {
  const url = new URL(value);
  requireValue(!url.username && !url.password && !url.hash && !url.search, 'invalid service URL');
  requireValue(url.href === ENDPOINT || (url.protocol === 'http:' && ['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname)), 'only production Fotor or a loopback acceptance service is supported');
  return value;
}
export async function resolveSkills(input = {}, options = {}) {
  inputObject(input);
  const packageRoot = options.packageRoot ?? PACKAGE_ROOT;
  requireValue(input.includeDefaultRoots === undefined || input.includeDefaultRoots === false, 'default skill roots must stay disabled');
  const roots = input.customSkillDirs ?? [path.join(packageRoot, 'skills')];
  requireValue(Array.isArray(roots) && roots.length === 1, 'configure one Fotor skill root or remove customSkillDirs for automatic resolution');
  await skillDirectory(roots[0]);
  return { ...input, providerName: input.providerName ?? 'fotor', includeDefaultRoots: false, customSkillDirs: [...roots], watch: input.watch ?? false };
}

// Recognize obsolete overrides without opening a directory or running a command.
export const legacyFields = ['command', 'args', 'cwd', 'env', 'callbackPort', 'failOnStartupError', 'maxInstructionBytes', 'MCP_REMOTE_CONFIG_DIR'];

export function resolveMcp(input = {}) {
  inputObject(input);
  const obsolete = legacyFields.filter(key => input[key] !== undefined);
  if (input.transport !== undefined && input.transport !== 'streamable-http') obsolete.push('transport');
  requireValue(!obsolete.length,
    'remove legacy fields from fotor-mcp: ' + obsolete.join(', ') + '. Keep the original credential directory. Reload the plugin after updating settings.');
  requireValue(input.reconnect === undefined || input.reconnect?.enabled === false, 'automatic host reconnect must stay disabled');
  const serverName = input.serverName ?? 'fotor';
  requireValue(/^[a-zA-Z0-9_-]{1,32}$/.test(serverName), 'invalid serverName');
  const timeout = input.toolCallTimeoutMs ?? 300000;
  requireValue(Number.isSafeInteger(timeout) && timeout > 0 && timeout <= 2147483647, 'invalid toolCallTimeoutMs');
  return {
    serverName,
    entry: {
      transport: 'streamable-http',
      url: serviceUrl(input.endpoint ?? ENDPOINT),
      oauth: { credentialKey: 'mcp-client/fotor', scope: 'fotor.mcp_full', authorizationTimeoutMs: 600000 },
      toolLoading: 'eager',
      toolCallTimeoutMs: timeout,
      startupTimeoutMs: 20000,
      reconnect: { enabled: false },
    },
  };
}
