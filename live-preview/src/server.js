const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.woff': 'application/font-woff',
  '.ttf': 'application/font-ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'application/font-otf',
  '.wasm': 'application/wasm'
};

const INJECTED_SCRIPT = `
<!-- Live Preview Reload Script -->
<script>
  (function() {
    const ws = new WebSocket('ws://' + window.location.hostname + ':' + (parseInt(window.location.port) + 1));
    ws.onmessage = (msg) => {
      if (msg.data === 'reload') {
        console.log('File change detected. Reloading...');
        window.location.reload();
      }
    };
    ws.onopen = () => console.log('Live Preview connected.');
    ws.onclose = () => console.log('Live Preview disconnected.');
  })();
</script>
`;

function createServer(rootPath, port) {
  return http.createServer((req, res) => {
    let filePath = path.join(rootPath, req.url === '/' ? 'index.html' : req.url);
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
      if (error) {
        if (error.code === 'ENOENT') {
          res.writeHead(404);
          res.end('404 Not Found');
        } else {
          res.writeHead(500);
          res.end(`Sorry, check with the site admin for error: ${error.code} ..\n`);
        }
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        
        if (extname === '.html') {
          let html = content.toString();
          if (html.includes('</body>')) {
            html = html.replace('</body>', `${INJECTED_SCRIPT}</body>`);
          } else {
            html += INJECTED_SCRIPT;
          }
          res.end(html, 'utf-8');
        } else {
          res.end(content, 'utf-8');
        }
      }
    });
  });
}

module.exports = { createServer };
