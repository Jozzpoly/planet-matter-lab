import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PROJECT_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
  ['.ico', 'image/x-icon'],
  ['.txt', 'text/plain; charset=utf-8'],
]);

const BLOCKED_SEGMENTS = new Set(['.git', '.github', 'node_modules']);

function resolveRequestPath(url, root) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }

  if (pathname === '/') pathname = '/index.html';
  const segments = pathname.split('/').filter(Boolean);
  if (segments.some((segment) => BLOCKED_SEGMENTS.has(segment))) return null;

  const target = resolve(root, `.${pathname}`);
  const relativePath = relative(root, target);

  if (!relativePath || relativePath.startsWith(`..${sep}`) || relativePath === '..' || isAbsolute(relativePath)) {
    return null;
  }

  return target;
}

function sendText(response, status, message) {
  response.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  response.end(message);
}

/**
 * Creates the dependency-free local server used to open the research instruments.
 * It binds only to loopback when started from the CLI.
 */
export function createStaticServer({ root = PROJECT_ROOT } = {}) {
  const resolvedRoot = resolve(root);

  return createServer(async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('allow', 'GET, HEAD');
      sendText(response, 405, 'Method not allowed');
      return;
    }

    const target = resolveRequestPath(request.url ?? '/', resolvedRoot);
    if (!target) {
      sendText(response, 404, 'Not found');
      return;
    }

    try {
      const fileInfo = await stat(target);
      if (!fileInfo.isFile()) {
        sendText(response, 404, 'Not found');
        return;
      }

      const body = await readFile(target);
      response.writeHead(200, {
        'content-type': MIME_TYPES.get(extname(target).toLowerCase()) ?? 'application/octet-stream',
        'content-length': body.byteLength,
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (error?.code === 'ENOENT' || error?.code === 'EISDIR' || error?.code === 'ENOTDIR') {
        sendText(response, 404, 'Not found');
        return;
      }

      console.error('Static server request failed:', error);
      sendText(response, 500, 'Internal server error');
    }
  });
}

function readPort() {
  const argumentIndex = process.argv.indexOf('--port');
  const raw = argumentIndex >= 0 ? process.argv[argumentIndex + 1] : process.env.PML_PORT ?? '8123';
  const port = Number(raw);

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid port: ${raw}`);
  }

  return port;
}

const invokedDirectly = process.argv[1]
  && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  const port = readPort();
  const serverInstance = createStaticServer();

  serverInstance.on('error', (error) => {
    if (error?.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Close the other server or choose --port <number>.`);
    } else {
      console.error('Planet Matter Lab server failed:', error);
    }
    process.exitCode = 1;
  });

  serverInstance.listen(port, '127.0.0.1', () => {
    const address = serverInstance.address();
    const actualPort = typeof address === 'object' && address ? address.port : port;
    console.log(`Planet Matter Lab ready: http://127.0.0.1:${actualPort}/`);
    console.log(`Research index:          http://127.0.0.1:${actualPort}/`);
    console.log(`Feature Projection Lab:  http://127.0.0.1:${actualPort}/feature-projection.html`);
    console.log(`Foundation Grounding:    http://127.0.0.1:${actualPort}/foundation-grounding.html`);
    console.log(`Planet Specimen 001:     http://127.0.0.1:${actualPort}/planet-viewer.html`);
    console.log(`Agent capability map:    http://127.0.0.1:${actualPort}/agent-capabilities.json`);
  });
}
