// Local dev server: npm run dev → http://localhost:3000
// Serves the page AND /api/chat, which Live Server cannot do.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = process.env.PORT || 3000;
const FILES = {
  '/': ['index.html', 'text/html'],
  '/index.html': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/characters.js': ['characters.js', 'text/javascript'],
  '/app.js': ['app.js', 'text/javascript'],
};

const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const chat = require('../api/chat.js');

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  if (url === '/api/chat') {
    let body = '';
    for await (const chunk of req) body += chunk;
    try { req.body = JSON.parse(body); } catch { req.body = {}; }
    res.status = code => { res.statusCode = code; return res; };
    res.json = data => {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    };
    return chat(req, res);
  }

  const file = FILES[url];
  if (!file) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', `${file[1]}; charset=utf-8`);
  res.end(fs.readFileSync(path.join(ROOT, file[0])));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Inside Your Head → http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) console.log('⚠ GEMINI_API_KEY is missing: copy .env.example to .env and add your key');
});
