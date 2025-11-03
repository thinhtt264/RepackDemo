const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 9000;
const HOST = '0.0.0.0';
const BUILD_DIR = path.join(__dirname, 'build/outputs');
// Simulate network delay in milliseconds (set to 0 to disable)
const RESPONSE_DELAY = 2000; // 2 seconds

// Get local network IP address dynamically
function getLocalIPAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (i.e. 127.0.0.1) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// Determine Content-Type based on file extension
function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentTypes = {
    '.bundle': 'application/javascript; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
  };
  return contentTypes[ext] || 'application/octet-stream';
}

const server = http.createServer((req, res) => {
  // Log request
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Only allow GET requests for files
  if (req.method !== 'GET') {
    res.writeHead(405, {'Content-Type': 'text/plain'});
    res.end('Method Not Allowed');
    return;
  }

  // Construct file path
  let filePath = path.join(BUILD_DIR, req.url);

  // Check if file exists
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      console.error(`File not found: ${filePath}`);
      res.writeHead(404, {'Content-Type': 'text/plain'});
      res.end('File Not Found');
      return;
    }

    // Get content type
    const contentType = getContentType(filePath);

    // Read and serve file
    fs.readFile(filePath, (err, data) => {
      if (err) {
        console.error(`Error reading file: ${err.message}`);
        res.writeHead(500, {'Content-Type': 'text/plain'});
        res.end('Internal Server Error');
        return;
      }

      // Simulate network delay to mimic real server behavior
      const sendResponse = () => {
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': data.length,
          'Cache-Control': 'no-cache',
        });
        res.end(data);
        console.log(`✅ Served: ${req.url} (${contentType}) [${RESPONSE_DELAY}ms delay]`);
      };

      if (RESPONSE_DELAY > 0) {
        console.log(`⏳ Delaying response by ${RESPONSE_DELAY}ms...`);
        setTimeout(sendResponse, RESPONSE_DELAY);
      } else {
        sendResponse();
      }
    });
  });
});

server.listen(PORT, HOST, () => {
  const localIP = getLocalIPAddress();
  console.log(`✅ Bundle server running at:`);
  console.log(`   - Local:   http://localhost:${PORT}`);
  console.log(`   - Network: http://${localIP}:${PORT}`);
  console.log(`\n📦 Serving bundles from: ${BUILD_DIR}`);
  console.log(`\n⏱️  Response delay: ${RESPONSE_DELAY}ms (simulating network latency)`);
  console.log(`\n🌐 Test URLs:`);
  console.log(
    `   - Android: http://${localIP}:${PORT}/android/remote/src_ScreenB_tsx.chunk.bundle`,
  );
  console.log(
    `   - iOS:     http://localhost:${PORT}/ios/remote/src_ScreenB_tsx.chunk.bundle`,
  );
  console.log(`\n💡 Current network IP: ${localIP}`);
  console.log(`   Update app.json with: "remoteChunkUrl": "http://${localIP}"`);
});
