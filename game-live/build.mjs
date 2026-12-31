// Gabungkan semuanya menjadi satu berkas HTML yang bisa dibuka tanpa server.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const at = (p) => new URL(p, import.meta.url);
const { outputFiles } = await build({
  entryPoints: [at('src/main.js').pathname], bundle: true, minify: true, format: 'esm', target: 'es2022', charset: 'utf8', write: false,
});
const js = outputFiles[0].text.replaceAll('</script', '<\\/script');
const font = await readFile(at('node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2'), 'base64');
const html = (await readFile(at('src/index.html'), 'utf8')).replace('/*FONT*/', () => font).replace('/*SCRIPT*/', () => js);
await writeFile(at('warung-nasi-kuning.html'), html);
console.log(`warung-nasi-kuning.html ${(html.length / 1024).toFixed(0)} KB`);
