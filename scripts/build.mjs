import { mkdir, copyFile, rm, readFile } from 'node:fs/promises';
const files = ['index.html','picker.html','privacy.html','styles.css','app.js','picker.js','rewards.js','spending-store.js','favicon.svg','site.js','sw.js','manifest.webmanifest','icon-192.png','icon-512.png'];
await rm('dist', {recursive:true,force:true});
await mkdir('dist');
for (const file of files) await copyFile(file, `dist/${file}`);
// Catch broken relative asset/navigation links before deploying.
for (const file of files.filter(file => file.endsWith('.html'))) {
  const html = await readFile(file, 'utf8');
  for (const [, target] of html.matchAll(/(?:href|src)="\.\/([^"#]*)/g)) {
    if (target && !files.includes(target)) throw new Error(`Missing local target in ${file}: ${target}`);
  }
}
console.log(`Built ${files.length} static files in dist/`);
