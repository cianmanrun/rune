export function bitcoinInspector(){
 const form=document.createElement('form');form.className='lf-panel rb-form';
 form.innerHTML='<h2>Inspect a Bitcoin output</h2><p class="hint">Read a public transaction and its output spend status from Blockstream. Use a Rune-aware indexer separately to check the asset quantity.</p><label>Bitcoin network<select name="network"><option value="mainnet">Mainnet</option><option value="testnet4">Testnet4</option><option value="signet">Signet</option></select></label><label>Transaction ID<input name="tx" required pattern="[a-fA-F0-9]{64}" spellcheck="false" placeholder="64 hexadecimal characters"></label><label>Output index<input name="index" type="number" min="0" max="4294967295" step="1" value="0" required></label><button type="submit" class="button">Read Bitcoin output</button><output aria-live="polite"></output>';
 document.querySelector('#proof').after(form);
 let seq=0;
 form.oninput=()=>{seq++;form.querySelector('output').textContent=''};
 form.onsubmit=async event=>{
  event.preventDefault();const current=++seq,out=form.querySelector('output'),d=Object.fromEntries(new FormData(form));
  const base=d.network==='mainnet'?'https://blockstream.info':'https://blockstream.info/'+d.network;
  const id=d.tx.trim().toLowerCase(),index=Number(d.index);
  async function get(path){const r=await fetch(base+'/api/tx/'+id+path,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status===404?'Transaction or output was not found on this Bitcoin network.':'Explorer request failed (HTTP '+r.status+').');return r.json()}
  try{out.textContent='Reading transaction and spend status…';const tx=await get('');if(!tx.vout?.[index])throw Error('This transaction has no output at that index.');const spend=await get('/outspend/'+index);if(current!==seq)return;
   const rows=[['Confirmation',tx.status?.confirmed?'Confirmed at block '+tx.status.block_height:'In mempool'],['Output',id+':'+index],['BTC value',tx.vout[index].value.toLocaleString()+' sats'],['Destination',tx.vout[index].scriptpubkey_address||tx.vout[index].scriptpubkey_type],['Spend status',spend.spent?'Spent':'Unspent']];
   if(spend.spent)rows.push(['Spending transaction',spend.txid]);
   const dl=document.createElement('dl');dl.className='lines';for(const [k,v] of rows){const c=document.createElement('div'),label=document.createElement('dt'),val=document.createElement('dd');label.textContent=k;val.className='addr';val.textContent=v;c.append(label,val);dl.append(c)}
   const a=document.createElement('a');a.className='text-link';a.href=base+'/tx/'+id;a.target='_blank';a.rel='noopener';a.textContent='Open transaction in explorer ↗';out.replaceChildren(dl,a);
  }catch(err){if(current===seq)out.textContent=err.message}
 };
}
