import * as pages from './pages.mjs';
import "./backdrop.mjs";
import {integer,solToLamports,sol,terms,allocation,runeName,etchingFile} from './rules.mjs';
import * as chain from './chain.mjs';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short=v=>v.slice(0,5)+'…'+v.slice(-5);
const pretty=n=>BigInt(n).toLocaleString('en-US');
const route=()=>location.hash.slice(1)||'desk';
const now=()=>Math.floor(Date.now()/1000);
const date=t=>new Date(t*1000).toLocaleString();
const dt=t=>{const d=new Date(t);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
const slot=(k,d)=>{try{return JSON.parse(localStorage.getItem('runebell.v1.'+k))??d}catch{return d}};
const put=(k,v)=>localStorage.setItem('runebell.v1.'+k,JSON.stringify(v));
const loadDrafts=()=>slot('drafts',[]);
const state={sales:[],active:false,error:'',loading:true,seq:0};
let timer;
function notify(s){$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',6500)}
function modal(html){$('#dialogBody').innerHTML=html;if(!$('#dialog').open)$('#dialog').showModal()}
$('#dismiss').onclick=()=>$('#dialog').close();
function line(a,b,cls=''){return '<div><dt>'+esc(a)+'</dt><dd class="'+cls+'">'+esc(b)+'</dd></div>'}
const panel=(title,body)=>'<div class="panel"><h3>'+title+'</h3>'+body+'</div>';
const intro=(title,body)=>'<div class="page-top create-top"><h1 class="display">'+title+'</h1><p>'+body+'</p></div>';
function showWallet(){
 const wallets=chain.availableWallets();
 modal('<h2>Wallet</h2><p>'+esc(chain.connected()||'Choose a Wallet Standard compatible Solana wallet.')+'</p><div class="cards">'+wallets.map((w,i)=>'<button data-wallet="'+i+'">'+esc(w.name)+'</button>').join('')+'</div>'+(!wallets.length?'<p class="muted">Open this page in a Solana wallet browser or enable a compatible wallet extension.</p>':''));
 document.querySelectorAll('[data-wallet]').forEach(b=>b.onclick=async()=>{try{await chain.connect(wallets[+b.dataset.wallet].name);$('#dialog').close();$('#wallet').textContent=short(chain.connected());await render()}catch(e){notify(e.message)}});
}
$('#wallet').onclick=showWallet;
function badge(){return '<span class="chip '+(state.active?'live':'')+'">'+(state.loading?'Checking network':state.error?'RPC unavailable':state.active?esc(chain.config.cluster):'Prelaunch')+'</span>'}
async function refresh(){
 const seq=++state.seq;
 try{const active=await chain.ready();const sales=active?await chain.sales():[];if(seq!==state.seq)return;Object.assign(state,{active,sales,error:''})}
 catch(e){if(seq!==state.seq)return;Object.assign(state,{active:false,sales:[],error:e.message})}
 state.loading=false;
}
function phase(s){return now()<s.opens?'Scheduled':now()<s.closes?'Open':s.total<s.minimum?'Refundable':'Settled'}
const isPlatformSale = sale => Boolean(chain.config.platformMint) && sale.mint === chain.config.platformMint;
function boardCard(sale){
 const official=!sale||isPlatformSale(sale);
 const name=sale?sale.name:'RuneBell';
 const href=sale?'#sale/'+esc(sale.id):'#platform';
 const subtitle=sale?'Rune '+esc(sale.rune):'Official platform token';
 const summary=sale?pretty(sale.lots)+' lots · '+sol(sale.price)+' SOL per lot':(chain.config.platformMint?'Contract address available':'CA pending');
 const media=official?'<img src="./brand/runebell.png" alt="" style="position:absolute;inset:0;width:100%;height:100%">':'<strong>'+esc(name.slice(0,1))+'</strong>';
 return '<a class="lp-card coin-card'+(official?' is-platform':'')+'" href="'+href+'"><div class="coin-card-media"><span class="lp-avatar card">'+media+'</span><span class="coin-card-badge">'+(official?'Platform token':phase(sale))+'</span></div><div class="coin-card-body"><div class="coin-card-head"><strong>'+esc(name)+'</strong></div><span class="coin-card-name">'+subtitle+'</span><p class="coin-card-desc">'+summary+'</p><span class="text-link">'+(sale?'View launch':'Token details')+' ↗</span></div></a>';
}
function platform(){
 const sale=state.sales.find(s=>isPlatformSale(s)&&s.opens<=now());
 if(sale){location.replace('#sale/'+sale.id);return}
 $('#main').innerHTML='<header class="coins-top"><span class="kicker">Platform token</span><div class="rb-identity"><img src="./brand/runebell.png" alt="" width="80" height="80"><h1 class="display">RuneBell</h1></div><p class="page-lead">Official token information and issuance record.</p></header><div class="two">'+panel('Token identifiers','<dl class="lines">'+line('Contract address (CA)',chain.config.platformMint||'Pending')+line('Verified launch','Awaiting registration')+'</dl>')+panel('Protocol economics','<p>Subscriptions settle at the price set by each issuer. Platform token information and sale receipts are published separately.</p><nav class="rb-related"><a class="text-link" href="#revenue">Revenue & fees ↗</a><a class="text-link" href="#treasury">Treasury programs ↗</a></nav>')+'</div><nav class="rb-related"><a class="text-link" href="#guide/token">Token guide ↗</a><a class="text-link" href="#verify">Verify a mint ↗</a><a class="text-link" href="#runes">Browse Runes ↗</a></nav>';
}
function listSales(query='',status='',sort='newest'){
 const warning=state.error?panel('Connection unavailable','<p>'+esc(state.error)+'</p><button id="retry">Retry connection</button>'):'';
 const needle=query.trim().toLowerCase();
 const all=state.sales.filter(s=>s.opens<=now());
 const matches=s=>(!status||phase(s)===status)&&[s.name,s.rune,s.mint,s.creator,...(isPlatformSale(s)?['RuneBell platform token']:[])].some(v=>String(v).toLowerCase().includes(needle));
 const launches=all.filter(matches).sort((a,b)=>{
   if(isPlatformSale(a)!==isPlatformSale(b))return isPlatformSale(a)?-1:1;
   if(sort==='name')return a.name.localeCompare(b.name);
   if(sort==='demand'&&a.total*a.price!==b.total*b.price)return a.total*a.price>b.total*b.price?-1:1;
   return b.opens-a.opens;
 });
 const pinned=!all.some(isPlatformSale)&&!status&&('runebell official platform token '+chain.config.platformMint).toLowerCase().includes(needle)?boardCard(null):'';
 const cards=pinned+launches.map(boardCard).join('');
 return (cards?'<div class="lp-grid coin-cards">'+cards+'</div>':'<p class="status-msg muted">No matching Runes.</p>')+warning;
}
function previewMarkup(){return '<section class="section"><div class="head"><h2>Allocation preview</h2></div><div class="two">'+panel('Try a subscription','<p>Change the demand to see what one wallet receives at close. These figures are examples.</p><div class="inputs"><label>Your requested lots<input id="order" type="number" min="1" max="5000" value="100"></label><label>Other wallets’ lots<input id="others" type="number" min="0" max="100000" value="1900"></label></div><p class="aside-note">1,000 lots offered · 0.01 SOL per lot · minimum 200 lots</p>')+'<div class="panel receipt"><small class="kicker">Settlement estimate</small><dl id="calc" class="lines"></dl></div></div></section>'}
function drawCalc(){
 try{const order=integer($('#order').value),total=order+integer($('#others').value);const r=allocation({order,total,lots:1000n,price:10000000n,minimum:200n});
 $('#calc').innerHTML=line('Wallet commitment',sol(order*10000000n)+' SOL')+line('Allocated',pretty(r.filled)+' lots','big')+line('Settled cost',sol(r.cost)+' SOL')+line('Refund',sol(r.refund)+' SOL')}
 catch(e){$('#calc').textContent=e.message}
}
async function showActivity(){
 const target=$('#program-activity');if(!target)return;
 if(!state.active){target.textContent=state.error?'Activity unavailable while the network is disconnected.':'The first confirmed launch transaction will appear here.';return}
 try{const rows=await chain.rpc.getSignaturesForAddress(chain.publicKey(chain.config.program),{limit:8},'confirmed');
 target.innerHTML=rows.filter(r=>!r.err).map(r=>'<a class="rb-activity-row" href="https://explorer.solana.com/tx/'+esc(r.signature)+'?cluster='+esc(chain.config.cluster)+'" target="_blank" rel="noopener"><span>Program transaction</span><code>'+esc(short(r.signature))+'</code><time>'+esc(r.blockTime?date(r.blockTime):'Slot '+r.slot)+'</time> ↗</a>').join('')||'No recent confirmed transactions.';
 }catch{target.textContent='Recent transactions could not be loaded.'}
}
function issuerDashboard(){
 if(!chain.connected())return;
 const own=state.sales.filter(s=>s.creator===chain.connected());
 const list=own.map(s=>'<a class="card" href="#sale/'+esc(s.id)+'">'+esc(s.name)+' · '+phase(s)+'</a>').join('');
 const drafts=loadDrafts().map(d=>'<a class="card" href="#studio/'+esc(d.id)+'">'+esc(d.data.name)+' · '+esc(d.data.lots)+' lots</a>').join('');
 $('#main').insertAdjacentHTML('beforeend','<section class="section"><div class="head"><h2>Your launches</h2><a class="text-link" href="#studio">Create a launch ↗</a></div><div class="cards">'+(list||'<p class="muted">No rounds from this issuer on the configured network.</p>')+'</div></section><section class="section"><h2>Browser drafts</h2><div class="cards">'+(drafts||'<p class="muted">Drafts saved on this device will appear here.</p>')+'</div></section>');
}

function desk(){
 $('#main').innerHTML=$('#home-layout').innerHTML;
 $('#launchRows').innerHTML=listSales();
 showActivity();
 if($('#retry'))$('#retry').onclick=async()=>{await refresh();desk()};
}
function runes(){
 $('#main').innerHTML='<section class="shell coins-page"><header class="coins-top"><span class="kicker">Runes</span><h1 class="display">Every Rune on RuneBell</h1><p class="page-lead">Find a launch by name, mint, issuer or Bitcoin Rune ID.</p></header><form class="coins-toolbar rb-toolbar" id="filters"><label class="search-box"><input name="query" type="search" aria-label="Search Runes" placeholder="Search Runes"></label><label>Status <select name="phase"><option value="">All</option><option>Open</option><option>Settled</option><option>Refundable</option></select></label><label>Sort <select name="sort"><option value="newest">Newest</option><option value="demand">SOL requested</option><option value="name">Name</option></select></label></form><div id="directory-results" aria-live="polite"></div></section>';
 const form=$('#filters');
 function update(){const f=form.elements;$('#directory-results').innerHTML=listSales(f.query.value,f.phase.value,f.sort.value);if($('#retry'))$('#retry').onclick=async()=>{await refresh();update()}}
 form.onsubmit=e=>e.preventDefault();form.oninput=update;update();
}
function calculator(){
 $('#main').innerHTML='<div class="shell create-page">'+previewMarkup()+'</div>';
 $('#order').oninput=$('#others').oninput=drawCalc;drawCalc();
}
function field(label,key,value,type='text',wide=false){
 return '<label class="'+(wide?'wide':'')+'">'+label+'<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" required></label>';
}
const defaults=()=>({name:'',mint:'',lots:'1000',lotAtoms:'1',minimum:'200',price:'0.01',opens:dt(Date.now()+3600000),closes:dt(Date.now()+7200000)});
function parseDraft(form){
 const d=Object.fromEntries(new FormData(form));d.name=runeName(d.name.trim().toUpperCase());
 const t={mint:d.mint.trim(),lots:integer(d.lots),lotAtoms:integer(d.lotAtoms),price:solToLamports(d.price),minimum:integer(d.minimum),opens:Math.floor(Date.parse(d.opens)/1000),closes:Math.floor(Date.parse(d.closes)/1000)};
 terms(t.lots,t.lotAtoms,t.price,t.minimum);
 if(!Number.isFinite(t.opens)||!Number.isFinite(t.closes)||t.closes<=t.opens)throw Error('The closing time must follow the opening time.');
 if(t.mint)chain.publicKey(t.mint);
 return {d,t};
}
function studio(id){
 const existing=loadDrafts().find(x=>x.id===id);
 const d=existing?.data||defaults();
 $('#main').innerHTML=intro('Launch studio','Define the inventory, price and subscription window before opening a round.')+'<div class="tabbar"><a class="sel" href="#studio">Launch terms</a><a href="#etch">Prepare a new Rune</a><a href="#migrate">Bring an existing Rune</a></div><div class="two"><form class="lf-panel create-form" id="terms"><div class="inputs">'+field('Rune name','name',d.name)+field('Price per lot · SOL','price',d.price)+field('Lots offered','lots',d.lots)+field('Token base units per lot','lotAtoms',d.lotAtoms)+field('Minimum subscribed lots','minimum',d.minimum)+field('Subscription opens · local time','opens',d.opens,'datetime-local')+field('Subscription closes · local time','closes',d.closes,'datetime-local')+'<label class="wide">Registered Solana mint · optional for a draft<input name="mint" value="'+esc(d.mint)+'" spellcheck="false"></label></div><div class="actions"><button type="submit">Save draft</button><button type="button" id="publish" class="light" '+(!state.active?'disabled':'')+'>Open on chain</button></div><p class="status" id="formStatus" role="status"></p></form><aside><div class="panel receipt"><small class="kicker">Launch terms</small><h3 id="draftName">Your Rune</h3><dl class="lines" id="draftStats"></dl></div><div class="panel"><h3>Before opening</h3><p>The issuer locks the full sale inventory. The registered mint must be linked to a Bitcoin Rune by the reserve verifier.</p><div>'+badge()+'</div></div></aside></div><section class="section"><div class="head"><h2>Saved drafts</h2></div><div class="cards">'+(loadDrafts().map(x=>'<a class="card" href="#studio/'+esc(x.id)+'">'+esc(x.data.name)+' · '+esc(x.data.lots)+' lots</a>').join('')||'<p class="muted">Drafts saved in this browser will appear here.</p>')+'</div></section>';
 const form=$('#terms');
 const summarize=()=>{try{const d=Object.fromEntries(new FormData(form)),lots=integer(d.lots),price=solToLamports(d.price);$('#draftName').textContent=d.name||'Your Rune';$('#draftStats').innerHTML=line('Sale inventory',pretty(lots*integer(d.lotAtoms))+' base units')+line('Price per lot',sol(price)+' SOL')+line('Maximum proceeds',sol(lots*price)+' SOL')+line('Minimum demand',d.minimum+' lots')}catch{$('#draftStats').textContent='Enter valid launch terms.'}};
 form.oninput=summarize;summarize();
 form.onsubmit=e=>{e.preventDefault();try{const {d}=parseDraft(form),key=existing?.id||crypto.randomUUID();put('drafts',[{id:key,data:d},...loadDrafts().filter(x=>x.id!==key)]);if(route()==='studio/'+key)studio(key);else location.hash='studio/'+key;notify('Draft saved in this browser.')}catch(e){$('#formStatus').textContent=e.message}};
 $('#publish').onclick=async()=>{try{if(!form.reportValidity())return;const {d,t}=parseDraft(form);if(!t.mint)throw Error('Enter a registered mint.');if(!chain.connected())return showWallet();if(t.opens<now()+30||t.closes>now()+90*86400)throw Error('Schedule at least 30 seconds ahead and close within 90 days.');
 const proof=await chain.asset(chain.publicKey(t.mint));if(proof.name!==d.name)throw Error('The Rune name must match the mint attestation: '+proof.name);
 review('Open launch','Lock '+pretty(t.lots*t.lotAtoms)+' base units of '+proof.name+'. Price: '+sol(t.price)+' SOL per lot. Window: '+date(t.opens)+' – '+date(t.closes)+'.','Open launch',()=>chain.openSale(t),'desk');
 }catch(e){$('#formStatus').textContent=e.message}};
}
function etch(){
 $('#main').innerHTML=intro('Prepare a Rune','Export a fixed-supply etching plan for the Bitcoin ord wallet.')+'<div class="tabbar"><a href="#studio">Launch terms</a><a class="sel" href="#etch">Prepare a new Rune</a><a href="#migrate">Bring an existing Rune</a></div><div class="two"><form id="etch" class="lf-panel create-form"><div class="inputs">'+field('Rune name','name','', 'text',true)+field('Fixed whole-unit supply','supply','1000000','text',true)+'</div><div class="actions"><button>Download batch.yaml</button></div><p id="formStatus" class="status" role="status"></p></form>'+panel('After export','<p>Place your inscription image beside the YAML as <code>logo.png</code>. Review the Bitcoin fees in your own ord wallet. This plan uses zero divisibility and premines the full supply.</p><p>After confirmation, record the Rune ID and custody evidence. A verified Solana representation is required before opening a SOL subscription.</p><a href="https://docs.ordinals.com/guides/batch-inscribing.html" target="_blank" rel="noopener">ord batch reference ↗</a>')+'</div>';
 $('#etch').onsubmit=e=>{e.preventDefault();try{const data=new FormData(e.target),text=etchingFile(data.get('name').trim().toUpperCase(),data.get('supply'));const u=URL.createObjectURL(new Blob([text],{type:'application/yaml'}));const a=document.createElement('a');a.href=u;a.download='batch.yaml';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);$('#formStatus').textContent='Batch file exported. No transaction has been submitted.'}catch(e){$('#formStatus').textContent=e.message}};
}
function review(title,summary,label,action,next){
 modal('<h2>'+esc(title)+'</h2><p>'+esc(summary)+'</p><p class="muted">Network: '+esc(chain.config.cluster)+'. Your wallet shows the transaction and network fee before approval.</p><button id="approve">'+esc(label)+'</button><p class="status" id="txStatus" role="status"></p>');
 $('#approve').onclick=async e=>{const button=e.currentTarget;button.disabled=true;try{const owner=chain.connected();const sig=await action();try{put('history',[{owner,network:chain.config.cluster,title,sig,time:Date.now()},...slot('history',[])].slice(0,100))}catch{}$('#dialog').close();notify('Transaction confirmed.');await refresh();location.hash=next;await render()}catch(e){$('#txStatus').textContent=e.message;button.disabled=false}};
}
async function detail(id){
 const s=state.sales.find(x=>x.id===id);
 if(!s){$('#main').innerHTML=intro('Launch unavailable',state.error||'This launch is not available on the selected network.')+'<a href="#desk">Back to launch desk</a>';return}
 const key=route();let mine=0n;
 if(chain.connected())try{mine=await chain.receipt(s)}catch(e){notify(e.message)}
 if(route()!==key)return;
 const stage=phase(s),finished=now()>=s.closes;
 $('#main').innerHTML=intro(esc(s.name),'Bitcoin Rune '+esc(s.rune)+' · '+stage)+'<div class="two"><div class="panel"><h3>Subscription terms</h3><dl class="lines">'+line('Price',sol(s.price)+' SOL / lot')+line('Offer',pretty(s.lots)+' lots')+line('Base units per lot',pretty(s.lotAtoms))+line('Requested',pretty(s.total)+' lots')+line('Minimum',pretty(s.minimum)+' lots')+line('Opens',date(s.opens))+line('Closes',date(s.closes))+'</dl><p class="addr">Mint: '+esc(s.mint)+'</p><p class="addr">Issuer: '+esc(s.creator)+'</p><a href="https://mempool.space/'+(chain.config.cluster==='devnet'?'testnet/':'')+'tx/'+esc(s.tx)+'" target="_blank" rel="noopener">Reserve evidence ↗</a> · <a href="#verify/'+esc(s.mint)+'">Inspect registration ↗</a></div><div class="panel receipt"><small class="kicker">Your receipt</small><h3>'+pretty(mine)+' lots requested</h3><dl class="lines">'+line('Committed',sol(mine*s.price)+' SOL')+(finished?line('Allocated',pretty(allocation({order:mine,total:s.total,lots:s.lots,price:s.price,minimum:s.minimum}).filled)+' lots'):'')+'</dl><div class="gap">'+(stage==='Open'?'<label>Additional lots<input id="quantity" type="number" min="1" value="1"></label><button class="accent gap" id="join">Review subscription</button>':'')+(finished&&mine>0n?'<button class="accent" id="claim">Claim allocation &amp; refund</button>':'')+(finished&&s.outstanding===0n&&s.creator===chain.connected()?'<button id="reclaim">Return remaining inventory</button>':'')+'</div></div></div>';
 if($('#join'))$('#join').onclick=()=>{try{if(!chain.connected())return showWallet();const q=integer($('#quantity').value);if(!q)throw Error('Enter a positive lot count.');review('Subscribe',pretty(q)+' lots at '+sol(s.price)+' SOL each. Escrow commitment: '+sol(q*s.price)+' SOL.','Confirm with wallet',()=>chain.subscribe(s,q),key)}catch(e){notify(e.message)}};
 if($('#claim'))$('#claim').onclick=()=>{const a=allocation({order:mine,total:s.total,lots:s.lots,price:s.price,minimum:s.minimum});review('Settle receipt','Receive '+pretty(a.filled*s.lotAtoms)+' token base units and '+sol(a.refund)+' SOL refund.','Claim with wallet',()=>chain.claim(s),key)};
 if($('#reclaim'))$('#reclaim').onclick=()=>review('Return inventory','Transfer remaining sale tokens from the vault to the issuer.','Confirm with wallet',()=>chain.reclaim(s),key);
}
async function receipts(){
 if(!chain.connected()){
   $('#main').innerHTML='<div class="account-connect panel"><h1>Your receipts</h1><p>Connect your Solana wallet to see your commitments, allocations and settlement transactions.</p><button class="button big" id="connectHere">Connect a Solana wallet</button><a class="text-link" href="#guide">How settlement works</a></div>';
   $('#connectHere').onclick=showWallet;
   return;
 }
 $('#main').innerHTML=intro('Your receipts','Review your open commitments and confirmed settlement transactions.')+'<div id="positions" class="cards"></div><section class="section"><div class="head"><h2>Transaction history</h2></div><div id="history" class="cards"></div></section>';
 const wallet=chain.connected(),positions=$('#positions');
 if(!wallet)positions.innerHTML='<div class="panel empty"><div><h3>Connect to view receipts</h3><p>Receipts are tied to the subscribing wallet.</p></div><button id="connectHere">Connect wallet</button></div>';
 if($('#connectHere'))$('#connectHere').onclick=showWallet;
 $('#history').innerHTML=slot('history',[]).filter(x=>x.owner===wallet&&x.network===chain.config.cluster).map(x=>'<a class="card" href="https://explorer.solana.com/tx/'+esc(x.sig)+'?cluster='+esc(x.network)+'" target="_blank" rel="noopener">'+esc(x.title)+' · '+esc(new Date(x.time).toLocaleString())+' ↗</a>').join('')||'<p class="muted">Confirmed transactions from this browser will appear here.</p>';
 if(wallet){positions.textContent='Loading receipts…';try{const r=await Promise.all(state.sales.map(async s=>({s,q:await chain.receipt(s)})));positions.innerHTML=r.filter(x=>x.q>0n).map(({s,q})=>'<a class="card" href="#sale/'+esc(s.id)+'">'+esc(s.name)+' · '+pretty(q)+' requested lots</a>').join('')||'<p class="muted">No outstanding receipts on this network.</p>'}catch(e){positions.textContent=e.message}}
}
async function render(){
 const [page,id]=route().split('/');
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('#main').className=['desk','runes','allocation'].includes(page)?'':'shell '+(page==='receipts'?'account-page':page==='guide'?'protocol-page':'create-page');
 if(page==='platform')platform();else if(page==='runes')runes();else if(page==='allocation')calculator();else if(page==='studio')studio(id);else if(page==='etch')etch();else if(page==='guide')pages.docs(id);
 else if(page==='verify')pages.verify(id);
 else if(page==='migrate')pages.intake();
 else if(page==='revenue')pages.accounting(state);
 else if(['treasury','markets','buyback','rewards','mining'].includes(page))pages.programs(page);
 else if(page==='developers')pages.developers();
 else if(['privacy','terms'].includes(page))pages.siteInfo(page);
 else if(page==='receipts'){await receipts();if(route()==='receipts')issuerDashboard();}else if(page==='sale')await detail(id);else desk();
 document.title='RuneBell — '+({desk:'Launch desk',platform:'Platform token',runes:'Runes',allocation:'Allocation preview',studio:'Launch studio',etch:'Prepare a Rune',guide:'Protocol guide',receipts:'Receipts',sale:'Launch'}[page]||$('#main h1')?.textContent||'Launch desk');
}
addEventListener('hashchange',()=>{render().catch(e=>notify(e.message));window.scrollTo(0,0)});
await refresh();await render();
setInterval(async()=>{if(document.hidden||!chain.config.program||$('#dialog').open||!['desk','sale','receipts','revenue'].includes(route().split('/')[0])||document.activeElement?.tagName==='INPUT')return;await refresh();await render()},30000);

const menu=document.querySelector('.mobile-toggle'), mobile=document.querySelector('#mobile-nav');
function setMenu(open){mobile.hidden=!open;menu.setAttribute('aria-expanded',String(open));}
menu.onclick=()=>setMenu(mobile.hidden);
mobile.onclick=()=>setMenu(false);
addEventListener('hashchange',()=>setMenu(false));

