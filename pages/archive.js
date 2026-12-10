/* The captured application expects a root origin and a JSON server. Pages supplies
   both from a static archive under the repository path. */
(() => {
  const base = document.querySelector('meta[name=archive-base]').content;
  const real = window.location;
  const rawFetch = window.fetch.bind(window);
  const appURL = () => new URL(real.origin + '/' + real.pathname.slice(base.length).replace(/^\/+|\/+$/g, '') + real.search + real.hash);
  const mounted = url => {
    const u = new URL(url, appURL());
    if (u.origin !== real.origin) return u.href;
    return base + u.pathname.slice(1) + u.search + u.hash;
  };
  const location = {
    get origin() {return real.origin;},
    get href() {return appURL().href;},
    get pathname() {return appURL().pathname;},
    get search() {return real.search;},
    get hash() {return real.hash;},
    get hostname() {return real.hostname;},
    get protocol() {return real.protocol;},
    set href(url) {real.assign(mounted(url));},
    assign(url) {real.assign(mounted(url));},
    replace(url) {real.replace(mounted(url));},
    reload() {real.reload();},
    toString() {return appURL().href;}
  };
  const history = {
    get state() {return window.history.state;},
    replaceState(s,t,u) {window.history.replaceState(s,t,u == null ? real.href : mounted(u));},
    pushState(s,t,u) {window.history.pushState(s,t,u == null ? real.href : mounted(u));},
    back() {window.history.back();}
  };
  window.etchyArchive = {location,history};
  let coins;
  const response = (obj, status=200) => new Response(JSON.stringify(obj), {status, headers:{'content-type':'application/json'}});
  window.fetch = async (input, options={}) => {
    const u = new URL(typeof input === 'string' ? input : input.url || input, real.href);
    const method = (options.method || input.method || 'GET').toUpperCase();
    if (method !== 'GET' || u.origin !== real.origin) return response({error:'Read-only public archive'},405);
    if (!u.pathname.startsWith('/_public/')) return rawFetch(input,options);
    const key = u.pathname.slice('/_public'.length) + u.search;
    const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
    const hash = Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    const index = await (window.etchySnapshotIndex ||= rawFetch(base+'snapshot-index.json').then(r=>r.json()).then(rows=>new Set(rows)));
    if (index.has(hash)) return rawFetch(base+'data/'+hash+'.json');
    if (u.pathname.startsWith('/_public/api/coins')) {
      const all = await (coins ||= rawFetch(base+'data/coins.json').then(r=>r.json()));
      if (u.pathname === '/_public/api/coins') {
        const q = u.searchParams, term=(q.get('q') || '').toLowerCase();
        const rows=all.filter(c=>(q.get('bitcoin')!=='1'||c.onBitcoin) && [c.name,c.ticker,c.mint,c.runeName].some(v=>String(v||'').toLowerCase().includes(term)));
        const sort=q.get('sort') || 'new';
        if(sort==='new') rows.sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
        if(sort==='mcap'||sort==='volume') {const k=sort==='mcap'?'marketCapUsd':'volume24hUsd';rows.sort((a,b)=>(b.market?.[k]||0)-(a.market?.[k]||0));}
        const offset=Math.max(0,Number(q.get('offset'))||0),limit=Math.max(1,Number(q.get('limit'))||50);
        return response({coins:rows.slice(offset,offset+limit),total:rows.length,offset,limit});
      }
      const id=u.pathname.slice('/_public/api/coins/'.length);
      const c=all.find(v=>v.mint===id);if(c)return response({coin:c});
    }
    return response({error:'Not available in this public snapshot'},503);
  };
  // Keep link destinations correct for open-in-new-tab as well as normal navigation.
  const seen = new WeakMap();
  function fix(el) {
    if (!(el instanceof Element)) return;
    const attr=el.tagName==='A'?'href':el.tagName==='IMG'?'src':null;
    if (!attr) return;
    const raw=el.getAttribute(attr);
    if (!raw || seen.get(el)===raw) return;
    let url;
    if (el.tagName==='IMG' && raw.startsWith(real.origin+'/_public/')) url=base+raw.slice(real.origin.length+1).split('?')[0];
    else if (raw.startsWith('/')&&!raw.startsWith('//')) url=mounted(raw);
    else return;
    seen.set(el,url);el.setAttribute(attr,url);
  }
  const walk=el=>{fix(el);el.querySelectorAll?.('a[href],img[src]').forEach(fix);};
  new MutationObserver(records=>records.forEach(r=>{if(r.type==='attributes')fix(r.target);else r.addedNodes.forEach(walk);})).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href','src']});
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');
    if(a && a.origin===real.origin && a.pathname.startsWith(base)){
      if(a.hash && a.pathname===real.pathname && a.search===real.search)return;
      e.stopImmediatePropagation();
    }
  },true);
})();
