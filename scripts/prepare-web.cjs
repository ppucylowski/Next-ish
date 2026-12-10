const fs = require('node:fs');
const path = require('node:path');

const output = path.join(__dirname, '..', 'dist', 'nextish-worker');
fs.mkdirSync(output, { recursive: true });
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
fs.writeFileSync(path.join(output, 'index.html'), html.replace('<html lang="en">', '<html lang="en" data-worker="true">'));
fs.copyFileSync(path.join(__dirname, '..', 'static', 'planner-offline.js'), path.join(output, 'planner-offline.js'));
fs.writeFileSync(path.join(output, '.assetsignore'), '/*\n!/index.html\n!/planner-offline.js\n');
