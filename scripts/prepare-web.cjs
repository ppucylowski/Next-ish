const fs = require('node:fs');
const path = require('node:path');

const output = path.join(__dirname, '..', 'dist', 'nextish-worker');
fs.mkdirSync(output, { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'index.html'), path.join(output, 'index.html'));
fs.writeFileSync(path.join(output, '.assetsignore'), '/*\n!/index.html\n');
