#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');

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

// Update app.json with current IP
function updateAppJson() {
  const appJsonPath = path.join(__dirname, 'app.json');
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));

  const currentIP = getLocalIPAddress();
  const newUrl = `http://${currentIP}`;

  if (appJson.remoteChunkUrl === newUrl) {
    console.log(`✅ IP already up to date: ${currentIP}`);
    return;
  }

  const oldUrl = appJson.remoteChunkUrl;
  appJson.remoteChunkUrl = newUrl;

  fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n');

  console.log(`✅ Updated app.json:`);
  console.log(`   Old: ${oldUrl}`);
  console.log(`   New: ${newUrl}`);
  console.log(`\n💡 Current network IP: ${currentIP}`);
  console.log(`\n⚠️  Remember to rebuild the app after this change!`);
}

updateAppJson();
