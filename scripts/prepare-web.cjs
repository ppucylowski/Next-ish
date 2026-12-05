const fs = require('node:fs');
const path = require('node:path');

const output = path.join(__dirname, '..', 'dist', 'nextish-worker');
fs.mkdirSync(output, { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'index.html'), path.join(output, 'index.html'));
fs.copyFileSync(path.join(__dirname, '..', 'static', 'planner-offline.js'), path.join(output, 'planner-offline.js'));
fs.writeFileSync(path.join(output, '.assetsignore'), '/*\n!/index.html\n!/planner-offline.js\n');
