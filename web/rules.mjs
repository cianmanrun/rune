export const MAX=(1n<<64n)-1n;
export function integer(raw,label='Amount'){
  const s=String(raw).trim();
  if(!/^\d{1,20}$/.test(s)||BigInt(s)>MAX)throw Error(label+' must be a whole number within u64 range.');
  return BigInt(s);
}
export function solToLamports(text){
  if(!/^\d+(\.\d{1,9})?$/.test(String(text).trim()))throw Error('Use a SOL amount with up to nine decimal places.');
  const [a,b='']=String(text).trim().split('.');return integer(BigInt(a)*1000000000n+BigInt(b.padEnd(9,'0')));
}
export function sol(value){
  const n=BigInt(value);return (n/1000000000n).toLocaleString('en-US')+((n%1000000000n)?'.'+(n%1000000000n).toString().padStart(9,'0').replace(/0+$/,''):'');
}
export function terms(lots,lotAtoms,price,minimum){
  for(const n of [lots,lotAtoms,price,minimum])if(n<1n||n>MAX)throw Error('All launch terms must be positive integers.');
  if(minimum>lots||lots*price>MAX||lots*lotAtoms>MAX)throw Error('Check minimum demand, inventory and price limits.');
}
export function allocation({order,total,lots,price,minimum}){
  terms(lots,1n,price,minimum);
  if(order<0n||total<order||total>MAX||total*price>MAX)throw Error('Invalid demand or payment.');
  const filled=total<minimum?0n:total<=lots?order:order*lots/total;
  return {filled,cost:filled*price,refund:(order-filled)*price};
}
export function runeName(s){
  if(!/^[A-Z]+(•[A-Z]+)*$/.test(s)||s.replaceAll('•','').length>26||new TextEncoder().encode(s).length>40)throw Error('Rune names use up to 26 A–Z letters, optionally separated by •.');
  return s;
}
export function etchingFile(name,supply){
  runeName(name);if(integer(supply)<1n)throw Error('Supply must be positive.');
  return ['mode: separate-outputs','etching:','  rune: '+name,'  divisibility: 0','  premine: '+supply,'  supply: '+supply,'  turbo: false','inscriptions:','  - file: logo.png',''].join('\n');
}
