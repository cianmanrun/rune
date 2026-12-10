import './polyfill.mjs';
import {Connection,PublicKey,SystemProgram,Transaction,TransactionInstruction} from '@solana/web3.js';
import {TOKEN_PROGRAM_ID,ASSOCIATED_TOKEN_PROGRAM_ID,getAssociatedTokenAddressSync,createAssociatedTokenAccountIdempotentInstruction} from '@solana/spl-token';
import {getWallets} from '@wallet-standard/app';
import {Buffer} from 'buffer';
import config from './network.json';
export {config};
const chains={devnet:'EtWTRABZaYq6iMfeYKouRu166VU2xqa1','mainnet-beta':'5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'};
export const rpc=new Connection(config.rpc,'confirmed');
let program, provider, account;
export const publicKey=s=>new PublicKey(s);
export const connected=()=>account?.address||'';
export function availableWallets(){
  return getWallets().get().filter(w=>w.features['standard:connect']&&w.features['solana:signAndSendTransaction']);
}
export async function connect(name){
  const w=availableWallets().find(w=>w.name===name);if(!w)throw Error('Select an installed Solana wallet.');
  const result=await w.features['standard:connect'].connect();
  const a=result.accounts.find(a=>a.chains.includes(chainName()));if(!a)throw Error('Wallet does not support the selected network.');
  provider=w;account=a;
}
function chainName(){return config.cluster==='mainnet-beta'?'solana:mainnet':'solana:'+config.cluster}
export async function ready(){
  if(!config.program||!config.verifier)return false;
  if(!Object.hasOwn(chains,config.cluster)||await rpc.getGenesisHash()!==chains[config.cluster])throw Error('RPC network mismatch.');
  const key=publicKey(config.program), info=await rpc.getAccountInfo(key);
  if(!info?.executable)throw Error('Configured program is not deployed.');
  program=key;return true;
}
const pda=(...seeds)=>PublicKey.findProgramAddressSync(seeds.map(v=>typeof v==='string'?Buffer.from(v):v.toBuffer()),program)[0];
const u64=n=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(n));return b};
const disc=async(domain,name)=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(domain+':'+name))).subarray(0,8);
const meta=(pubkey,isWritable=false,isSigner=false)=>({pubkey,isWritable,isSigner});
const ro=k=>meta(k),rw=k=>meta(k,true),sign=k=>meta(k,true,true);
const ata=(owner,mint)=>getAssociatedTokenAddressSync(mint,owner,true);
async function instruction(name,keys,values=[]){return new TransactionInstruction({programId:program,keys,data:Buffer.concat([await disc('global',name),...values.map(u64)])});}
async function send(ixs){
  if(!account||!await ready())throw Error('Connect a wallet to an active network first.');
  const block=await rpc.getLatestBlockhash(),tx=new Transaction({feePayer:publicKey(account.address),blockhash:block.blockhash,lastValidBlockHeight:block.lastValidBlockHeight});
  tx.add(...ixs);
  const [res]=await provider.features['solana:signAndSendTransaction'].signAndSendTransaction({account,chain:chainName(),transaction:tx.serialize({requireAllSignatures:false,verifySignatures:false})});
  const signature=base58(res.signature);
  try {const result=await rpc.confirmTransaction({...block,signature},'confirmed');if(result.value.err)throw Error(JSON.stringify(result.value.err));}
  catch(e){throw Error('Check transaction '+signature+' before retrying. '+e.message);}
  return signature;
}
function base58(bytes){
  const chars='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n=bytes.reduce((v,b)=>v*256n+BigInt(b),0n),s='';
  while(n){s=chars[Number(n%58n)]+s;n/=58n;}
  for(const b of bytes){if(b)break;s='1'+s;}return s;
}
export function decodeSale(data,id){
  const key=i=>new PublicKey(data.subarray(i,i+32)).toBase58(),n=i=>data.readBigUInt64LE(i);
  return {id,mint:key(8),creator:key(40),lotAtoms:n(72),lots:n(80),price:n(88),minimum:n(96),opens:Number(n(104)),closes:Number(n(112)),total:n(120),outstanding:n(128)};
}
export async function asset(mint){
  const info=await rpc.getAccountInfo(pda('asset',mint));
  if(!info||!info.owner.equals(program))throw Error('Mint has no RuneBell reserve attestation.');
  const d=Buffer.from(info.data);
  if(!d.subarray(0,8).equals(await disc('account','Asset'))||!new PublicKey(d.subarray(8,40)).equals(mint)||new PublicKey(d.subarray(40,72)).toBase58()!==config.verifier)throw Error('Invalid reserve attestation.');
  return {rune:d.readBigUInt64LE(72)+':'+d.readUInt32LE(80),tx:d.subarray(84,116).toString('hex'),issuer:new PublicKey(d.subarray(116,148)).toBase58(),name:d.subarray(152,152+d.readUInt32LE(148)).toString('utf8')};
}
export async function sales(){
  if(!await ready())return [];
  const rows=await rpc.getProgramAccounts(program,{filters:[{dataSize:137}]});
  const magic=await disc('account','Sale');
  return Promise.all(rows.filter(r=>Buffer.from(r.account.data).subarray(0,8).equals(magic)).map(async r=>{
    const s=decodeSale(Buffer.from(r.account.data),r.pubkey.toBase58());return {...s,...await asset(publicKey(s.mint))};
  }));
}
export async function receipt(s){
  if(!account)return 0n;
  const r=await rpc.getAccountInfo(pda('receipt',publicKey(s.id),publicKey(account.address)));
  return r?.owner.equals(program)?Buffer.from(r.data).readBigUInt64LE(72):0n;
}
export async function openSale(t){
  if(!await ready()||!account)throw Error('A deployed program and connected wallet are required.');
  const creator=publicKey(account.address),mint=publicKey(t.mint),proof=await asset(mint),sale=pda('sale',mint);
  if(proof.issuer!==account.address)throw Error('Only the issuer named in the attestation can open this sale.');
  return send([await instruction('open',[sign(creator),ro(mint),ro(pda('asset',mint)),rw(sale),rw(ata(creator,mint)),rw(ata(sale,mint)),ro(TOKEN_PROGRAM_ID),ro(ASSOCIATED_TOKEN_PROGRAM_ID),ro(SystemProgram.programId)],[t.lotAtoms,t.lots,t.price,t.minimum,t.opens,t.closes])]);
}
export async function subscribe(s,quantity){
  const buyer=publicKey(connected()),sale=publicKey(s.id);
  return send([await instruction('subscribe',[sign(buyer),rw(sale),rw(pda('receipt',sale,buyer)),ro(SystemProgram.programId)],[quantity])]);
}
export async function claim(s){
  const buyer=publicKey(connected()),mint=publicKey(s.mint),sale=publicKey(s.id),destination=ata(buyer,mint);
  return send([createAssociatedTokenAccountIdempotentInstruction(buyer,destination,buyer,mint),
    await instruction('claim',[rw(sale),ro(mint),rw(buyer),rw(publicKey(s.creator)),rw(pda('receipt',sale,buyer)),rw(ata(sale,mint)),rw(destination),ro(TOKEN_PROGRAM_ID)])]);
}
export async function reclaim(s){
  const creator=publicKey(connected()),mint=publicKey(s.mint),sale=publicKey(s.id);
  return send([createAssociatedTokenAccountIdempotentInstruction(creator,ata(creator,mint),creator,mint),await instruction('reclaim',[sign(creator),ro(sale),ro(mint),rw(ata(sale,mint)),rw(ata(creator,mint)),ro(TOKEN_PROGRAM_ID)])]);
}
