const marketAPI='https://open-api.unisat.io/v3/market/runes/auction/';
const periods={'1m':60,'5m':300,'15m':900,'1h':3600,'4h':14400,'1D':86400};
const fmt=n=>Number(n).toLocaleString('en-US',{maximumSignificantDigits:8});
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function getRows(asset,tab){
 const holder=tab==='Holders',sales=tab==='Trades';
 const url=holder?'https://open-api.unisat.io/v1/indexer/runes/'+encodeURIComponent(asset.id)+'/holders?start=0&limit=20':marketAPI+(sales?'actions':'list');
 const filter={nftType:'runes',tick:asset.name,...(sales?{event:'Sold'}:{isEnd:false})};
 const options=holder?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({filter,...(sales?{}:{sort:{unitPrice:1}}),start:0,limit:sales?100:20})};
 const response=await fetch(url,{...options,signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error();
 const json=await response.json();
 const rows=holder?json.data?.detail:json.data?.list;
 if(json.code!==0||!Array.isArray(rows))throw Error();
 if(holder)return rows.filter(r=>typeof r.address==='string'&&/^\d+(\.\d+)?$/.test(r.amount));
 const seen=new Set();
 return rows.filter(r=>{
  if((r.tick||r.name)!==asset.name||!(Number(r.unitPrice)>0&&Number(r.amount)>0))return false;
  if(!sales)return true;
  const key=[r.auctionId,r.txid].join('/');
  if(r.event!=='Sold'||!(r.timestamp>0)||seen.has(key))return false;
  seen.add(key);return true;
 }).sort((a,b)=>sales?b.timestamp-a.timestamp:a.unitPrice-b.unitPrice);
}
function plot(rows,step,btc){
 const candles=new Map(),unit=btc?'BTC':'sats',price=n=>fmt(btc?n/1e8:n);
 for(const r of [...rows].reverse()){
  const time=Math.floor(r.timestamp/(1000*step))*step*1000,p=Number(r.unitPrice);
  const c=candles.get(time)||{time,o:p,h:p,l:p,c:p,v:0};
  c.h=Math.max(c.h,p);c.l=Math.min(c.l,p);c.c=p;c.v+=Number(r.amount);candles.set(time,c);
 }
 const bars=[...candles.values()],hi=Math.max(...bars.map(c=>c.h)),lo=Math.min(...bars.map(c=>c.l));
 const maxV=Math.max(...bars.map(c=>c.v)),y=p=>hi===lo?100:14+(hi-p)/(hi-lo)*164;
 const width=608/bars.length,w=Math.min(16,width*.7),date=t=>new Date(t).toISOString().slice(0,16).replace('T',' ');
 const glyphs=bars.map((c,i)=>{
  const x=8+width*(i+.5),color=c.c>=c.o?'#80d6af':'#ff967b',v=30*c.v/maxV;
  return '<g fill="'+color+'"><title>'+date(c.time)+' UTC · O '+price(c.o)+' · H '+price(c.h)+' · L '+price(c.l)+' · C '+price(c.c)+' '+unit+' · Volume '+fmt(c.v)+'</title><path stroke="'+color+'" d="M'+x+' '+y(c.h)+'V'+y(c.l)+'"/><rect x="'+(x-w/2)+'" y="'+Math.min(y(c.o),y(c.c))+'" width="'+w+'" height="'+Math.max(1.5,Math.abs(y(c.o)-y(c.c)))+'"/><rect opacity=".48" x="'+(x-w/2)+'" y="'+(225-v)+'" width="'+w+'" height="'+v+'"/></g>';
 }).join('');
 return '<p><strong>'+price(rows[0].unitPrice)+' '+unit+'</strong> / Rune · Last fill</p><svg viewBox="0 0 720 253" role="img" aria-label="Candlestick and traded volume chart, UTC" style="width:100%;display:block"><g fill="currentColor" font-size="11">'+[0,.5,1].map(f=>'<path stroke="currentColor" opacity=".2" d="M8 '+(14+164*f)+'H620"/><text x="626" y="'+(18+164*f)+'">'+price(hi-(hi-lo)*f)+'</text>').join('')+glyphs+'<text x="8" y="248">'+date(bars[0].time)+'</text><text x="614" y="248" text-anchor="end">'+date(bars.at(-1).time)+' UTC</text></g></svg><small>Latest '+rows.length+' UniSat fills · Intervals with trades · Volume in Runes</small>';
}
export function mountMarket(root,asset){
 const venue='https://unisat.io/runes/market?tick='+encodeURIComponent(asset.name);
 root.className='rb-market';
 root.innerHTML='<section class="panel rb-block"><span class="kicker">Bitcoin market · UniSat</span><h2>Price chart</h2><div class="market-controls" data-period></div><div data-chart aria-live="polite"></div></section><section class="panel rb-block"><h2>Trading</h2><p>Buy listed lots or list your Runes using a Bitcoin wallet on UniSat.</p><a class="text-link" target="_blank" rel="noopener" href="'+venue+'">Trade '+safe(asset.name)+' on UniSat ↗</a><div class="market-controls" data-tabs></div><div data-rows aria-live="polite"></div></section>';
 if(asset.id==='971505:1052'){
  const pool=document.createElement('section');
  pool.className='panel rb-block';
  pool.innerHTML='<span class="kicker">Solana · Meteora</span><h2>ETCHY / WBTC</h2><p>The bridged token also trades in this Solana pool.</p><nav class="rb-related"><a href="https://dexscreener.com/solana/A17Ssu23iAdcwLx5YkZ7QxpgdLptpcsegfL9dBZJPhx2" target="_blank" rel="noopener">Pool chart and trades ↗</a><a href="https://etchy.fun/rune/GM8EysYT8NRSsoULdeYShbRsUdhoUoiB9EN4eW3YETCH" target="_blank" rel="noopener">Trade on Etchy ↗</a></nav>';
  root.prepend(pool);
 }
 let period='1D',btc=false,tab='Trades';
 const data={},errors={},pending=new Set();
 const el=k=>root.querySelector('[data-'+k+']');
 function buttons(labels,current,action){return labels.map(label=>'<button type="button" data-action="'+action+'" aria-pressed="'+(label===current)+'">'+label+'</button>').join('')}
 const state=k=>errors[k]?'<p>UniSat data unavailable. <button data-retry="'+k+'">Try again</button></p>':!data[k]?'<p>Loading '+k.toLowerCase()+'…</p>':!data[k].length?'<p>No '+k.toLowerCase()+' returned for this Rune.</p>':'';
 function draw(){
  el('period').innerHTML=buttons(Object.keys(periods),period,'period')+buttons(['sats','BTC'],btc?'BTC':'sats','unit');
  el('chart').innerHTML=state('Trades')||plot(data.Trades,periods[period],btc);
  el('tabs').innerHTML=buttons(['Trades','Listings','Holders'],tab,'tab');
  if(state(tab)){el('rows').innerHTML=state(tab);return}
  const holder=tab==='Holders',sale=tab==='Trades';
  const table=data[tab].map(r=>{
   if(holder)return ['<a target="_blank" rel="noopener" href="https://mempool.space/address/'+encodeURIComponent(r.address)+'">'+safe(r.address.slice(0,9)+'…'+r.address.slice(-5))+'</a>',safe(r.amount)];
   const time=sale?new Date(r.timestamp).toISOString().slice(0,16).replace('T',' '):'Ask';
   return [sale&&/^[0-9a-f]{64}$/i.test(r.txid)?'<a target="_blank" rel="noopener" href="https://mempool.space/tx/'+r.txid+'">'+time+' ↗</a>':time,fmt(r.amount),fmt(r.unitPrice),fmt(r.price)];
  });
  el('rows').innerHTML='<div class="market-table"><table><thead><tr>'+(holder?['Address','Indexed balance']: [sale?'Time (UTC)':'Order','Runes','sats / Rune','Total sats']).map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+table.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }
 async function load(k){
  if(pending.has(k)||data[k])return;
  pending.add(k);delete errors[k];draw();
  try{data[k]=await getRows(asset,k)}catch{errors[k]=true}finally{pending.delete(k);if(root.isConnected)draw()}
 }
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.retry){load(b.dataset.retry);return}
  if(b.dataset.action==='period')period=b.textContent;
  if(b.dataset.action==='unit')btc=b.textContent==='BTC';
  if(b.dataset.action==='tab'){tab=b.textContent;load(tab)}
  draw();
 };
 load('Trades');
}
