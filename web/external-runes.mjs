import {mountMarket} from './rune-market.mjs';
const artwork=__RUNE_ART_SOURCES__;
import fallback from './external-runes.json';
const endpoint='https://open-api.unisat.io/v1/indexer/runes';
const listUrl=endpoint+'/info-list?start=0&limit=300';
const validId=id=>/^\d+:\d+$/.test(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const num=n=>Number.isSafeInteger(n)&&n>=0?n.toLocaleString('en-US'):'—';
const compact=s=>s.toLowerCase().replace(/[•\s]/g,'');
function normalize(r){
 if(!validId(r.runeid)||typeof r.spacedRune!=='string'||!r.spacedRune)return null;
 return {id:r.runeid,name:r.spacedRune,symbol:r.symbol||'ᚱ',holders:r.holders,txs:r.transactions,etched:r.timestamp,tx:r.etching};
}
let feed=fallback,live=false,lastAttempt=0,pending;
export async function refreshExternal(){
 if(pending)return pending;
 if(Date.now()-lastAttempt<300000)return false;
 lastAttempt=Date.now();
 pending=(async()=>{
  try{const response=await fetch(listUrl,{signal:AbortSignal.timeout(8000)});if(!response.ok)return false;
   const json=await response.json();if(json.code!==0||!Array.isArray(json.data?.detail))return false;
   const rows=new Map();for(const raw of json.data.detail){const row=normalize(raw);if(row)rows.set(row.id,row)}
   if(!rows.size)return false;
   feed={rows:[...rows.values()],height:json.data.height,at:new Date().toISOString()};live=true;return true;
  }catch{return false}finally{pending=undefined}
 })();return pending;
}
const source=id=>endpoint+'/'+encodeURIComponent(id)+'/info';
function avatar(r){
 const art=artwork[r.id];
 return '<span class="lp-avatar card rune-avatar">'+(art?'<img alt="'+esc(r.name)+' logo" loading="lazy" src="./rune-art/'+r.id.replace(':','-')+'.webp">':'<strong title="On-chain Rune symbol">'+esc(r.symbol)+'</strong>')+'</span>';
}
function card(r,featured=false){
 return '<a class="lp-card coin-card" href="#bitcoin-rune/'+encodeURIComponent(r.id)+'"><div class="coin-card-media">'+avatar(r)+'<span class="coin-card-badge">'+(featured===true?'Featured · Bitcoin Rune':'Bitcoin Rune')+'</span></div><div class="coin-card-body"><div class="coin-card-head"><strong>'+esc(r.name)+'</strong></div><span class="coin-card-name">Rune '+esc(r.id)+'</span><p class="coin-card-desc">'+num(r.holders)+' holders · '+num(r.txs)+' transactions</p><span class="text-link">View Rune ↗</span></div></a>';
}
export function featuredRunes(exclude){
 const ids=['840000:3','840000:28','840000:41','840000:35','845764:84','840022:28','840010:907','840000:45','840000:22','865193:4006','866807:12'];
 const rows=ids.filter(id=>!exclude.includes(id)).map(id=>feed.rows.find(r=>r.id===id)||fallback.rows.find(r=>r.id===id)).filter(Boolean);
 return {cards:rows.map(r=>card(r,true)).join(''),ids:rows.map(r=>r.id)};
}
export function externalGrid({query='',limit=6,sort='',home=false,exclude=[]}={}){
 const needle=compact(query.trim()),seen=new Set(exclude);
 const rows=feed.rows.filter(r=>!seen.has(r.id)&&[r.name,r.symbol,r.id].some(s=>compact(s).includes(needle)));
 if(!rows.length)return '';
 if(sort==='name')rows.sort((a,b)=>a.name.localeCompare(b.name));
 else if(!home&&sort==='newest')rows.sort((a,b)=>(b.etched||0)-(a.etched||0));
 else rows.sort((a,b)=>(b.holders||0)-(a.holders||0));
 const footer=home?'<a class="text-link" href="#runes">Browse directory ↗</a>':rows.length>limit?'<button type="button" id="more-external">Show more Runes</button>':'';
 return '<section class="rb-external"><div class="coins-preview-head"><div><span class="kicker">External directory · Bitcoin mainnet</span><h2>Bitcoin Runes</h2></div></div><p class="muted"><a href="'+listUrl+'" target="_blank" rel="noopener">UniSat ↗</a> · '+(live?'Fetched':'Saved snapshot')+' '+esc(new Date(feed.at).toLocaleString())+' · '+Math.min(limit,rows.length)+' of '+rows.length+'</p><div class="lp-grid coin-cards">'+rows.slice(0,limit).map(r=>card(r)).join('')+'</div>'+footer+'</section>';
}
export async function externalDetail(raw){
 const main=document.querySelector('#main'),body=document.createElement('section');main.className='shell coins-page rb-page';main.replaceChildren(body);
 let id;try{id=decodeURIComponent(raw||'')}catch{id=''}
 if(!validId(id)){body.textContent='Invalid Rune ID.';return}
 const market=document.createElement('div');let mounted=false;
 const render=(r,note)=>{body.innerHTML='<header class="coins-top"><span class="kicker">External directory · Bitcoin mainnet</span>'+avatar(r)+'<h1 class="display addr">'+esc(r.name)+'</h1><p class="page-lead">Rune '+esc(r.id)+' · '+esc(r.symbol)+'</p></header><div class="panel rb-block"><h2>Rune record</h2><dl class="lines">'+[['Holders',num(r.holders)],['Transactions',num(r.txs)],['Etching block',r.id.split(':')[0]],['Transaction index',r.id.split(':')[1]]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="muted">'+esc(note)+'</p></div><nav class="rb-related">'+(artwork[id]?'<a href="'+artwork[id]+'" target="_blank" rel="noopener">Artwork source ↗</a>':'')+'<a href="'+source(id)+'" target="_blank" rel="noopener">UniSat source ↗</a><a href="https://ordinals.com/rune/'+encodeURIComponent(id)+'" target="_blank" rel="noopener">Ord explorer ↗</a>'+(/^[0-9a-f]{64}$/.test(r.tx)&&!/^0+$/.test(r.tx)?'<a href="https://mempool.space/tx/'+r.tx+'" target="_blank" rel="noopener">Etching transaction ↗</a>':'')+'<a href="#runes">Back to Runes</a></nav>';body.querySelector('header').after(market);if(!mounted){mounted=true;mountMarket(market,r)}};
 const cached=feed.rows.find(r=>r.id===id);
 if(cached)render(cached,'UniSat · '+new Date(feed.at).toLocaleString());else body.textContent='Loading Rune record…';
 try{const res=await fetch(source(id),{signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error();const j=await res.json();const row=j.code===0&&j.data&&normalize(j.data);if(!row||row.id!==id)throw Error();render(row,'UniSat · Fetched '+new Date().toLocaleString())}
 catch{if(!cached)body.innerHTML='<p>Rune record unavailable.</p><a href="#runes">Return to directory</a>'}
}
