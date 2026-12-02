const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public');
const files = ['index.html', 'styles.css', 'app.js', 'sw.js', 'manifest.webmanifest'];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of files) {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) throw new Error(`File frontend tidak ditemukan: ${file}`);
  fs.copyFileSync(source, path.join(output, file));
}
const assets = path.join(root, 'assets');
if (fs.existsSync(assets)) fs.cpSync(assets, path.join(output, 'assets'), { recursive: true });
console.log('Petpaw Vercel build selesai. Static frontend tersedia di /public.');
