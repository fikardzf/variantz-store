const fs = require('fs');

const requiredFiles = [
  'index.html',
  'package.json',
  'netlify.toml',
  'src/config.js',
  'src/app.js',
  'src/styles.css',
  'public/mockups/front/black.png',
  'public/mockups/back/black.png'
];

let ok = true;
for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    console.error(`Missing required file: ${file}`);
    ok = false;
  }
}

const requiredDirs = ['public/designs', 'public/mockups/front', 'public/mockups/back', 'scripts', 'src'];
for (const dir of requiredDirs) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    console.error(`Missing required folder: ${dir}`);
    ok = false;
  }
}

if (!ok) process.exit(1);
console.log('Static project check passed.');
