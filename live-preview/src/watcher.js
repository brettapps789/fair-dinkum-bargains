const chokidar = require('chokidar');
const { WebSocketServer } = require('ws');

function startWatcher(rootPath, wsPort) {
  const wss = new WebSocketServer({ port: wsPort });
  
  const broadcast = (message) => {
    wss.clients.forEach((client) => {
      if (client.readyState === 1) { // 1 is OPEN
        client.send(message);
      }
    });
  };

  const watcher = chokidar.watch(rootPath, {
    ignored: /(^|[\/\\])\../, // ignore dotfiles
    persistent: true,
    ignoreInitial: true
  });

  watcher.on('all', (event, path) => {
    console.log(`[Watcher] ${event}: ${path}`);
    broadcast('reload');
  });

  return { wss, watcher };
}

module.exports = { startWatcher };
