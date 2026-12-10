import {zipSync,strToU8} from 'fflate';
import {integer,runeName,solToLamports,sol,terms,etchingFile} from './rules.mjs';
import * as chain from './chain.mjs';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(v,t)=>'<option value="'+v+'">'+t+'</option>';
const select=(name,title,options)=>'<label class="field">'+title+'<select name="'+name+'">'+options.map(([v,t])=>opt(v,t)).join('')+'</select></label>';
const field=(name,title,hint='',type='text',attrs='')=>'<label class="field"><span>'+title+'</span><input type="'+type+'" name="'+name+'" placeholder="'+esc(hint)+'" '+attrs+'></label>';
const block=(title,body,help='')=>'<section class="create-buy fee-route"><h2>'+title+'</h2>'+body+(help?'<p class="hint">'+help+'</p>':'')+'</section>';
const row=html=>'<div class="rb-field-row">'+html+'</div>';
const choices=(name,items)=>'<div class="chips" role="group" aria-label="'+name+'">'+items.map(([v,t])=>'<button type="button" class="chip" data-field="'+name+'" data-value="'+v+'">'+t+'</button>').join('')+'</div>';
const venues={escrow:'RuneBell escrow',bitcoin:'Bitcoin curve',pool:'Rune pool',meteora:'Meteora',pump:'pump.fun',raydium:'Raydium',pons:'Pons'};
const venueText={escrow:'Offer whole lots at one SOL price. A registered issuer can lock inventory when the configured settlement network is active.',bitcoin:'Plan a Bitcoin-native launch: select the initial BTC contribution and identify who should receive proceeds.',pool:'Prepare a native Rune pool specification with an opening contribution, supply distribution and fee policy.',meteora:'Prepare a Solana venue brief with the paired mint, contribution and fee recipients for the operator.',pump:'Prepare the token identity, opening SOL contribution and issuer brief for a separate venue launch.',raydium:'Describe the opening pair and liquidity contribution. A pool address is known only after external deployment.',pons:'Prepare an EVM launch brief with a cbBTC pair and an EVM issuer address. Execution takes place outside RuneBell.'};
const key='runebell.v1.drafts';
const drafts=()=>JSON.parse(localStorage.getItem(key)||'[]');
const dt=t=>{const d=new Date(t);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
const base=()=>({name:'',displayName:'',ticker:'',description:'',nameMode:'custom',execution:'escrow',supply:'1000000',lots:'1000',minimum:'200',lotAtoms:'1',price:'0.01',opens:dt(Date.now()+3600000),closes:dt(Date.now()+7200000),funding:'0.1',payment:'SOL',distribution:'allocated',feeModel:'standard',feeRoute:'issuer',pair:'default',agentMode:'regular',mint:''});
const profiles={bitcoin:['BTC','BTC'],pool:['SOL','SOL'],meteora:['SOL','WBTC'],pump:['SOL','SOL'],raydium:['SOL','SOL'],pons:['cbBTC','cbBTC'],escrow:['SOL','SOL']};
const planRoutes={bitcoin:'bitcoin',pool:'pool',pons:'pons',meteora:'meteora',pump:'pump',raydium:'raydium'};
function download(name,body,type){
 const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function publicLink(raw,name){
 if(!raw)return '';let u;try{u=new URL(raw)}catch{throw Error(name+' requires a complete HTTPS URL.')}
 if(u.protocol!=='https:'||u.username||u.password)throw Error(name+' requires a public HTTPS URL.');return u.href;
}
async function artwork(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>6*1024*1024)throw Error('Choose a PNG, JPG or WebP up to 6 MB.');
 const bitmap=await createImageBitmap(file);
 try{const size=Math.min(512,Math.max(bitmap.width,bitmap.height));const c=document.createElement('canvas');c.width=c.height=size;const ratio=size/Math.max(bitmap.width,bitmap.height);const w=bitmap.width*ratio,h=bitmap.height*ratio;c.getContext('2d').drawImage(bitmap,(size-w)/2,(size-h)/2,w,h);return c.toDataURL('image/png')}finally{bitmap.close()}
}
const cleanedName=str=>str.toUpperCase().replace(/[^A-Z]/g,'').slice(0,26);
const formData=f=>Object.fromEntries(new FormData(f));
export function createStudio(id,ctx){
 let existing=drafts().find(x=>x.id===id),d={...base(),...(existing?.data||{})};
 if(!existing&&planRoutes[id])d.execution=planRoutes[id];
 let image=d.image||'',imageSeq=0,processing=false;
 const token='<div class="lf-token"><button type="button" class="lf-image" id="pickArt"><span>Image</span><small>PNG, JPG or WebP</small></button><input id="artFile" type="file" hidden accept="image/png,image/jpeg,image/webp"><div class="create-fields">'+field('displayName','Display name','Orbit','text','maxlength="60"')+field('ticker','Ticker','ORBIT','text','maxlength="12"')+'</div></div><button id="removeArt" type="button" hidden>Remove image</button><label class="lf-textarea"><span>Description <small>(optional)</small></span><textarea name="description" maxlength="512" rows="3" placeholder="What is your Rune about?"></textarea><small id="charCount"></small></label>';
 const naming=block('Rune name on Bitcoin',choices('nameMode',[['custom','Choose a name'],['derived','Use display name']])+'<input type="hidden" name="nameMode">'+field('name','Bitcoin Rune name','RUNE•NAME','text','required')+row(field('symbol','Rune symbol','e.g. ✦')+field('supply','Whole-unit supply','1000000','text','inputmode="numeric" required')),'The Rune ID is assigned after etching. This planner uses zero divisibility and exports the full premine in whole units. Confirm name eligibility with your Bitcoin wallet.');
 const links=block('Project links','<div class="create-more">'+field('website','Website','https://','url')+field('social','X profile','https://x.com/…','url')+field('telegram','Telegram','https://t.me/…','url')+'</div>','Optional public links are included in your project metadata export.');
 const escrow='<div data-view="escrow">'+block('Offer & inventory',row(field('lots','Lots offered','','text','required')+field('lotAtoms','Token base units per lot','','text','required'))+row(field('minimum','Minimum demand in lots','','text','required')+field('price','SOL per lot','','text','required'))+choices('price',[['0.01','0.01 SOL'],['0.1','0.1 SOL'],['0.5','0.5 SOL'],['1','1 SOL']]),'The issuer locks lots × base units per lot. Minimum demand controls whether orders settle or refund.')+block('Subscription window',row(field('opens','Opens · local time','','datetime-local','required')+field('closes','Closes · local time','','datetime-local','required'))+field('mint','Registered Solana mint','Optional while drafting'),'A live round requires a reserve attestation, inventory and the authorized issuer wallet. The window can extend up to 90 days from opening the sale transaction.')+'</div>';
 const external='<div data-view="external">'+block('Opening contribution',row(select('payment','Pay with',[['SOL','SOL'],['BTC','BTC'],['cbBTC','cbBTC']])+field('funding','Contribution amount','0.1'))+choices('funding',[['0.01','0.01'],['0.1','0.1'],['0.5','0.5'],['1','1']]),'Record the intended contribution for the venue operator. The export does not transfer funds.')+block('Trading pair',select('pair','Quote asset',[['default','Venue default'],['custom','Custom asset']])+'<div data-when="pair:custom">'+field('pairAddress','Quote asset identifier','Mint, Rune ID or contract address')+'</div><p class="hint" id="defaultPair"></p>')+block('Supply distribution',select('distribution','Distribution model',[['allocated','Allocate at launch'],['mined','Mining schedule']])+'<div data-when="distribution:mined">'+row(field('tranche','Units per release','1000')+field('interval','Release interval · blocks','144'))+'</div>','The operator must implement the chosen distribution before a venue can accept orders.')+block('Trading fee & recipients',row(select('feeModel','Trading fee',[['standard','Venue standard'],['custom','Custom basis points']])+select('feeRoute','Fee recipient',[['issuer','Issuer'],['holders','Holder distribution'],['wallets','Explicit wallets']]))+'<div data-when="feeModel:custom">'+field('bps','Fee in basis points','100')+'</div><div data-when="feeRoute:wallets"><label class="field">Recipient addresses and shares<textarea name="recipients" placeholder="One address and percentage per line"></textarea></label></div><div data-when="feeRoute:holders">'+field('rewardPolicy','Distribution rules','Snapshot timing and eligibility')+'</div>')+block('Project operation',select('agentMode','Operation',[['regular','Standard project'],['agent','Agent-managed concept']])+'<div data-when="agentMode:agent"><label class="field">Agent mandate<textarea name="mandate" placeholder="Purpose, spending limits and who approves actions"></textarea></label></div>'+field('operator','Venue operator address','Optional until operator review'),'Operator and fee instructions are part of the exported brief. External venue execution requires separate integration.')+'</div>';
 $('#main').innerHTML='<header class="page-top create-top"><span class="kicker">Create</span><h1 class="display">Launch studio</h1><p class="page-lead">Design a Rune, prepare its Bitcoin etching and choose how to launch it.</p><nav class="rb-related"><a class="text-link" href="#etch">Prepare a new Rune</a><a class="text-link" href="#migrate">Bring an existing Rune</a></nav></header><form class="lf-panel create-form rb-composer" id="terms">'+token+block('Launch on',choices('execution',Object.entries(venues))+'<input type="hidden" name="execution"><p id="venueHelp" class="hint"></p>')+naming+links+escrow+external+block('Review your launch','<dl class="lines" id="draftStats"></dl><p class="hint">Save a draft to resume here, or download a package containing the project profile, etching batch and launch instructions.</p>')+'<div class="actions"><button type="submit">Save draft</button><button id="exportKit" type="button">Download launch kit</button><button type="button" id="publish">Open on chain</button></div><p id="formStatus" role="status"></p><p class="legal-agree">Review the <a href="#terms">site terms</a>, <a href="#privacy">storage policy</a> and <a href="#guide/fees">fees</a> before signing.</p></form><section class="section"><h2>Saved drafts</h2><div class="cards">'+(drafts().map(x=>'<a class="card" href="#studio/'+esc(x.id)+'">'+esc(x.data.displayName||x.data.name)+' · '+esc(venues[x.data.execution]||venues.escrow)+'</a>').join('')||'<p class="muted">Drafts saved on this device appear here.</p>')+'</div></section>';
 const f=$('#terms'),el=n=>f.elements.namedItem(n),status=$('#formStatus'),say=s=>status.textContent=s;
 for(const [k,v] of Object.entries(d))if(el(k))el(k).value=v;
 if(!existing&&planRoutes[id])el('payment').value=profiles[d.execution][0];
 function picture(){const safe=image.startsWith('data:image/png;base64,');$('#pickArt').innerHTML=safe?'<img alt="Project artwork preview" src="'+esc(image)+'">':'<span>Image</span><small>PNG, JPG or WebP</small>';$('#removeArt').hidden=!safe}
 function toggle(area,visible){area.hidden=!visible;for(const input of area.querySelectorAll('input,select,textarea,button'))input.disabled=!visible}
 function update(){
  const venue=el('execution').value,isEscrow=venue==='escrow';
  for(const area of f.querySelectorAll('[data-view]'))toggle(area,(area.dataset.view==='escrow')===isEscrow);
  for(const area of f.querySelectorAll('[data-when]')){const [k,v]=area.dataset.when.split(':');toggle(area,!isEscrow&&el(k).value===v)}
  for(const b of f.querySelectorAll('[data-field]')){const on=el(b.dataset.field).value===b.dataset.value;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
  el('name').readOnly=el('nameMode').value==='derived';if(el('name').readOnly)el('name').value=cleanedName(el('displayName').value||el('ticker').value);
  $('#charCount').textContent=el('description').value.length+'/512';$('#venueHelp').textContent=venueText[venue];
  $('#defaultPair').textContent='Default quote asset: '+profiles[venue][1]+'.';
  $('#publish').hidden=!isEscrow;$('#publish').disabled=!ctx.active||processing;$('#exportKit').disabled=processing;
  let rows=[['Mode',venues[venue]],['Rune',el('name').value||'Choose a name'],['Supply',el('supply').value+' whole units']];
  if(isEscrow){try{const lots=integer(el('lots').value),price=solToLamports(el('price').value);rows.push(['Inventory',(lots*integer(el('lotAtoms').value)).toLocaleString()+' base units'],['Maximum proceeds',sol(lots*price)+' SOL'],['Issuer payout','Filled lots × fixed price'],['Platform fee','0%'])}catch{rows.push(['Offer','Enter valid terms'])}}
  else rows.push(['Opening contribution',el('funding').value+' '+el('payment').value],['Pair',el('pair').value==='custom'?el('pairAddress').value:profiles[venue][1]],['Delivery','External venue brief']);
  $('#draftStats').innerHTML=rows.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('');
 }
 f.oninput=update;f.onchange=update;
 for(const b of f.querySelectorAll('[data-field]'))b.onclick=()=>{const k=b.dataset.field;el(k).value=b.dataset.value;if(k==='execution')el('payment').value=profiles[b.dataset.value][0];update()};
 $('#pickArt').onclick=()=>$('#artFile').click();$('#artFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;const seq=++imageSeq;processing=true;update();try{const value=await artwork(file);if(seq===imageSeq){image=value;picture();say('Artwork ready.')}}catch(err){say(err.message)}finally{if(seq===imageSeq){processing=false;update()}}};
 $('#removeArt').onclick=()=>{imageSeq++;processing=false;image='';$('#artFile').value='';picture();update()};
 function read(){
  if(processing)throw Error('Wait for the artwork preview.');if(!f.reportValidity())throw Error('Complete the highlighted field.');
  const v={...formData(f),image};v.name=runeName(v.name.trim().toUpperCase());v.displayName=v.displayName.trim()||v.name;v.ticker=v.ticker.trim().toUpperCase();if(v.ticker&&!/^[A-Z0-9]{1,12}$/.test(v.ticker))throw Error('Ticker must use 1–12 letters or digits.');
  for(const k of ['website','social','telegram'])v[k]=publicLink(v[k],k);
  if(integer(v.supply)<1n)throw Error('Supply must be positive.');if(v.symbol&&[...v.symbol].length!==1)throw Error('Use one Unicode character for the Rune symbol.');
  if(v.execution==='escrow'){const t={mint:v.mint.trim(),lots:integer(v.lots),lotAtoms:integer(v.lotAtoms),price:solToLamports(v.price),minimum:integer(v.minimum),opens:Date.parse(v.opens)/1000,closes:Date.parse(v.closes)/1000};terms(t.lots,t.lotAtoms,t.price,t.minimum);if(!Number.isFinite(t.opens)||!Number.isFinite(t.closes)||t.closes<=t.opens)throw Error('Close after the opening time.');if(t.mint)chain.publicKey(t.mint);return {v,t}}
  if(!/^\d+(\.\d{1,9})?$/.test(v.funding)||Number(v.funding)<=0||!Number.isFinite(Number(v.funding)))throw Error('Enter a positive contribution with up to nine decimals.');
  if(v.pair==='custom'&&!v.pairAddress.trim())throw Error('Enter the quote asset identifier.');
  if(v.feeModel==='custom'&&(!/^\d+$/.test(v.bps)||Number(v.bps)>10000))throw Error('Use 0–10,000 basis points.');
  if(v.distribution==='mined'&&(integer(v.tranche)<1n||integer(v.tranche)>integer(v.supply)||integer(v.interval)<1n))throw Error('Check the tranche size and block interval.');
  if(v.feeRoute==='wallets'){const lines=v.recipients.trim().split(/\r?\n/).map(x=>x.trim().split(/\s+/));if(lines.some(x=>x.length!==2||!/^\d+(\.\d{1,2})?$/.test(x[1])||Number(x[1])<=0)||lines.reduce((n,x)=>n+Math.round(Number(x[1])*100),0)!==10000||new Set(lines.map(x=>x[0])).size!==lines.length)throw Error('Use a unique address and percentage per line. Shares must total 100%.')}
  if(v.feeRoute==='holders'&&!v.rewardPolicy.trim())throw Error('Describe the holder distribution rules.');
  if(v.agentMode==='agent'&&!v.mandate.trim())throw Error('Describe the agent mandate.');return {v};
 }
 f.onsubmit=e=>{e.preventDefault();try{const {v}=read(),keyId=existing?.id||crypto.randomUUID();localStorage.setItem(key,JSON.stringify([{id:keyId,data:v},...drafts().filter(x=>x.id!==keyId)]));if(location.hash==='#studio/'+keyId)createStudio(keyId,ctx);else location.hash='studio/'+keyId;ctx.notify('Draft saved on this device.')}catch(err){say(err.name==='QuotaExceededError'?'Device storage is full. Download the launch kit to keep your work.':err.message)}};
 $('#exportKit').onclick=()=>{try{const {v}=read(),{image:png,...brief}=v;
 if(!png)throw Error('Add project artwork to include logo.png in the etching package.');
 const batch=etchingFile(v.name,v.supply).replace('  turbo: false',v.symbol?'  symbol: '+JSON.stringify(v.symbol)+'\n  turbo: false':'  turbo: false');
 const profile={name:v.displayName,symbol:v.ticker,description:v.description,image:'logo.png',external_url:v.website,links:{x:v.social,telegram:v.telegram}};
 const files={'batch.yaml':strToU8(batch),'metadata.json':strToU8(JSON.stringify(profile,null,2)),'launch.json':strToU8(JSON.stringify({version:1,...brief},null,2)),'logo.png':Uint8Array.from(atob(png.split(',')[1]),c=>c.charCodeAt(0))};
 download('runebell-'+v.name.replaceAll('•','-')+'.zip',zipSync(files),'application/zip');say('Launch kit exported. Review batch.yaml and the venue instructions before submission.');
 }catch(err){say(err.message)}};
 $('#publish').onclick=async()=>{try{const {t,v}=read();if(!ctx.active||!t)return;if(!t.mint)throw Error('Enter the registered mint.');if(!chain.connected())return ctx.showWallet();const time=Date.now()/1000;if(t.opens<time+30||t.closes>time+90*86400)throw Error('Schedule at least 30 seconds ahead and close within 90 days.');const proof=await chain.asset(chain.publicKey(t.mint));if(proof.name!==v.name)throw Error('Name must match the attested Rune: '+proof.name);ctx.review('Open launch','Lock '+(t.lots*t.lotAtoms)+' base units for '+t.lots+' lots at '+sol(t.price)+' SOL each. Window: '+new Date(t.opens*1000).toLocaleString()+' – '+new Date(t.closes*1000).toLocaleString()+'.','Open launch',()=>chain.openSale(t),'desk')}catch(err){say(err.message)}};
 picture();update();
}
