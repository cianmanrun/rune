import { createHash } from 'node:crypto';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { runeName, integer } from '../web/rules.mjs';
import { readFile } from 'node:fs/promises';

// Outputs a transaction instruction for independent review and multisig submission.
const path = process.argv[2];
if (!path) throw Error('Pass a JSON attestation file containing program, verifier, mint, issuer, name, runeId and reserveTx.');
const a = JSON.parse(await readFile(path,'utf8'));
const key = name => new PublicKey(a[name]);
const program = key('program'), mint = key('mint'), verifier = key('verifier');
if (!/^\d+:\d+$/.test(a.runeId) || !/^[a-fA-F0-9]{64}$/.test(a.reserveTx) || /^0+$/.test(a.reserveTx)) throw Error('Invalid Rune ID or reserve transaction.');
const [height, index] = a.runeId.split(':').map(n => integer(n));
if (!height || index > 0xffffffffn) throw Error('Rune ID exceeds its range.');
const name = Buffer.from(runeName(a.name));
const location = Buffer.alloc(12), length = Buffer.alloc(4);
location.writeBigUInt64LE(height); location.writeUInt32LE(Number(index),8); length.writeUInt32LE(name.length);
const asset = PublicKey.findProgramAddressSync([Buffer.from('asset'),mint.toBuffer()],program)[0];
const data = Buffer.concat([createHash('sha256').update('global:register_asset').digest().subarray(0,8),location,Buffer.from(a.reserveTx,'hex'),key('issuer').toBuffer(),length,name]);
const accounts = [[verifier,true,true],[mint,false,false],[asset,false,true],[SystemProgram.programId,false,false]].map(([pubkey,isSigner,isWritable])=>({pubkey:pubkey.toBase58(),isSigner,isWritable}));
console.log(JSON.stringify({programId:program.toBase58(),accounts,dataBase64:data.toString('base64')},null,2));
