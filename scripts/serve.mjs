import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const port = Number(process.argv[2] || 4173);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg'};
const server = http.createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    const filename = path.resolve(root, '.' + pathname);
    if (path.relative(root, filename).startsWith('..') || !Object.hasOwn(types, path.extname(filename))) {
      res.writeHead(404).end(); return;
    }
    const content = await readFile(filename);
    res.writeHead(200, {'Content-Type':types[path.extname(filename)], 'Cache-Control':'no-cache'});
    res.end(content);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
server.listen(port,'127.0.0.1', () => console.log('http://localhost:' + port + '/'));
