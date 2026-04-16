#!/usr/bin/env node

const arg = require('arg');
const path = require('path');
const { createServer } = require('./server');
const { startWatcher } = require('./watcher');

const args = arg({
  '--port': Number,
  '--dir': String,
  '-p': '--port',
  '-d': '--dir',
});

const port = args['--port'] || 3000;
const wsPort = port + 1;
const rootDir = path.resolve(process.cwd(), args['--dir'] || '.');

const server = createServer(rootDir, port);

server.listen(port, () => {
  console.log(`\x1b[32m[Live Preview] Server running at http://localhost:${port}\x1b[0m`);
  console.log(`\x1b[34m[Live Preview] Watching directory: ${rootDir}\x1b[0m`);
  
  startWatcher(rootDir, wsPort);
  
  import('open').then(open => {
    open.default(`http://localhost:${port}`).catch(err => {
      console.error('[Live Preview] Failed to open browser:', err);
    });
  }).catch(err => {
    console.error('[Live Preview] Failed to load open package:', err);
  });
});

process.on('SIGINT', () => {
  console.log('\n[Live Preview] Stopping...');
  process.exit();
});
