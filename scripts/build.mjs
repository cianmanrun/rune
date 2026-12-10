import { build } from 'esbuild';
import { mkdir, cp } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
for (const asset of ['index.html', 'style.css', 'layout.css', 'fonts', 'manifest.webmanifest', 'network.json', 'brand']) {
  await cp('web/' + asset, 'dist/' + asset, { recursive: true });
}
await build({
  entryPoints: ['web/app.mjs'], outfile: 'dist/app.js', bundle: true,
  format: 'esm', target: 'es2022', platform: 'browser', minify: true,
  define: { global: 'globalThis', 'process.env.NODE_ENV': '"production"' }
});
