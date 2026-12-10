import {articles} from '../web/articles.mjs';
import { build } from 'esbuild';
import { mkdir, cp, writeFile, readFile } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
for (const asset of ['index.html', 'style.css', 'layout.css', 'fonts', 'manifest.webmanifest', 'network.json', 'brand']) {
  await cp('web/' + asset, 'dist/' + asset, { recursive: true });
}
const artwork = JSON.parse(await readFile('web/rune-art.json','utf8'));
const artworkSources = {};
await mkdir('dist/rune-art',{recursive:true});
for (const [id, art] of Object.entries(artwork)) {
  if (!/^\d+:\d+$/.test(id)) throw new Error('Invalid artwork ID');
  artworkSources[id] = art.source;
  await writeFile('dist/rune-art/'+id.replace(':','-')+'.webp',Buffer.from(art.image.split(',')[1],'base64'));
}
await build({
  entryPoints: ['web/app.mjs'], outfile: 'dist/app.js', bundle: true,
  format: 'esm', target: 'es2022', platform: 'browser', minify: true,
  define: { __RUNE_ART_SOURCES__: JSON.stringify(artworkSources), global: 'globalThis', 'process.env.NODE_ENV': '"production"' }
});

const entries={
 'rune/GM8EysYT8NRSsoULdeYShbRsUdhoUoiB9EN4eW3YETCH':'bitcoin-rune/971505%3A1052',
 'create':'studio','create/bitcoin':'studio/bitcoin','create/pons':'studio/pons','create/zero':'studio/pool','runes':'runes','coins':'runes','account':'receipts','docs':'guide','verify':'verify','migrate':'migrate','revenue':'revenue','buyback':'buyback','rewards':'rewards','mining':'mining','terms':'terms','privacy':'privacy','launch-api':'developers','zero':'markets','rune-pools':'markets','zero/launch':'studio/pool','rune-pools/launch':'studio/pool','zero/swap':'swap','swap':'swap','curves':'markets','docs/why':'guide/overview','docs/vision':'guide/overview','docs/launch':'guide/launch','docs/ai-runes':'guide/agent','docs/zero':'guide/pools','docs/trading':'guide/markets','docs/bonding-curve':'guide/pricing','docs/creator-fees':'guide/routing','docs/invite':'guide/sharing','docs/rune-names':'guide/names','docs/verify':'guide/reserve','docs/etchy-token':'guide/token','docs/token':'guide/token'
};
for(const article of articles)entries['docs/'+article[1]]='guide/'+article[1];
for(const [path,hash] of Object.entries(entries)){
 const target='../'.repeat(path.split('/').length)+'#'+hash;
 const extra=path==='create'?"const q=new URLSearchParams(location.search);if(q.get('venue')==='pump')target=target.replace('#studio','#studio/pump');if(q.get('ai')==='1')target=target.replace(/#studio.*$/,'#studio/agent');":'';
 await mkdir('dist/'+path,{recursive:true});
 await writeFile('dist/'+path+'/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RuneBell</title><script>let target='+JSON.stringify(target)+';'+extra+'location.replace(target)</script><a href="'+target+'">Open RuneBell</a></html>');
}
