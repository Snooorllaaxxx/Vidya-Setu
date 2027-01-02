import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import catalog from './api/catalog.js';
import attempts from './api/attempts.js';
import summary from './api/summary.js';
import programs from './api/programs.js';

const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/learning.js', ['learning.js', 'text/javascript']],
  ['/learning-design.js', ['learning-design.js', 'text/javascript']],
  ['/reporting.js', ['reporting.js', 'text/javascript']],
  ['/educator-tools.js', ['educator-tools.js', 'text/javascript']],
  ['/motion-diagrams.js', ['motion-diagrams.js', 'text/javascript']],
  ['/landing-design.js', ['landing-design.js', 'text/javascript']],
  ['/saas-theme.css', ['saas-theme.css', 'text/css']],
  ['/programs.js', ['programs.js', 'text/javascript']],
  ['/pack-library.js', ['pack-library.js', 'text/javascript']],
  ['/pack-format.js', ['pack-format.js', 'text/javascript']],
  ['/packs/index.json', ['packs/index.json', 'application/json']],
  ['/sw.js', ['sw.js', 'text/javascript']],
  ['/styles.css', ['styles.css', 'text/css']]
]);
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/api/catalog') return catalog(req, res);
  if (path === '/api/attempts') return attempts(req, res);
  if (path === '/api/summary') return summary(req, res);
  if (path === '/api/programs') return programs(req, res);
  const file = files.get(path) || (/^\/packs\/[a-z0-9-]+-v[0-9]+\.zip$/.test(path)
    ? [path.slice(1), 'application/zip'] : null);
  if (!file) { res.writeHead(404); return res.end('Not found'); }
  try {
    const data = await readFile(fileURLToPath(new URL(`./public/${file[0]}`, import.meta.url)));
    res.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8` });
    res.end(data);
  } catch { res.writeHead(500); res.end('Unable to load page'); }
}).listen(Number(process.env.PORT || 3000), () => console.log('Vidya Setu listening on port ' + (process.env.PORT || 3000)));
