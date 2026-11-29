import {createHash} from 'node:crypto';
const contract='0xb316201f97e1dcdb866cca301508d562ddc966ca', selector='0xdf49c4de', chain='0xa869';
const caseId='0x3cce7f8c573fe93084adbc8275a79c905b6740002d88fc0aa9ff3c429b831823';
const codeDigest='7917f3e66104cd3739a802601044b6b513e4c7a47a7b4c5db73f6d37023b00ed';
const topic='0x2917358decf2d1fc515347f853e30041be362fdd4e9cc7a4862a06c329a37ab6';
const zero='0'.repeat(64), hash=/^0x[0-9a-f]{64}$/, addr=/^0x[0-9a-f]{40}$/;
const rpcUrl='https://api.avax-test.network/ext/bc/C/rpc';
async function query(method,params=[]){
 const response=await fetch(rpcUrl,{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
 if(!response.ok)throw Error('RPC unavailable');
 const value=await response.json();if(value.id!==1||value.error||!Object.hasOwn(value,'result'))throw Error('RPC unavailable');
 return value.result;
}
export default async function handler(req,res){
 const out=(status,body)=>res.status(status).json({network:'fuji',...body});
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return out(405,{error:'READ_ONLY'});}
 const q=new URL(req.url,'https://example.invalid').searchParams;
 const h=q.get('walletTx'),account=q.get('account')?.toLowerCase(),pick=q.get('choice');
 if(h!==null&&(!hash.test(h)||!addr.test(account??'')||q.get('zone')!=='0'||!['0','1','2'].includes(pick)))return out(400,{error:'INVALID_REQUEST'});
 try{
   const [network,code]=await Promise.all([query('eth_chainId'),query('eth_getCode',[contract,'latest'])]);
   if(network!==chain||!/^0x[0-9a-f]+$/.test(code)||createHash('sha256').update(Buffer.from(code.slice(2),'hex')).digest('hex')!==codeDigest)
     return out(503,{wallet:{ready:false,code:'CONTRACT_INVALID'}});
   if(h===null)return out(200,{wallet:{ready:true,chainId:43113,address:contract,selector}});
   const [r,t,head]=await Promise.all([query('eth_getTransactionReceipt',[h]),query('eth_getTransactionByHash',[h]),query('eth_getBlockByNumber',['finalized',false])]);
   if(!r||!t||!head?.number||BigInt(r.blockNumber)>BigInt(head.number))return out(202,{error:'PENDING'});
   const choice=pick.padStart(64,'0');
   const canonical=await query('eth_getBlockByNumber',[r.blockNumber,false]);
   const expected=[topic,caseId,'0x'+account.slice(2).padStart(64,'0'),'0x'+zero];
   const match=r.status==='0x1'&&r.transactionHash===h&&t.hash===h&&r.from===account&&t.from===account&&r.to===contract&&t.to===contract&&t.chainId===chain&&t.value==='0x0'&&t.input===selector+zero+choice&&t.blockNumber===r.blockNumber&&t.blockHash===r.blockHash&&r.blockHash===canonical?.hash&&r.logs?.some(l=>l.address===contract&&l.removed===false&&l.transactionHash===h&&l.blockHash===r.blockHash&&l.data==='0x'+choice&&l.topics?.length===expected.length&&expected.every((v,i)=>v===l.topics[i]));
   if(!match)return out(409,{error:'WALLET_RECEIPT_MISMATCH'});
   return out(200,{walletReceipt:{step:'vote',hash:h,url:'https://testnet.snowtrace.io/tx/'+h}});
 }catch{return out(503,{error:'RPC_UNAVAILABLE',wallet:{ready:false,code:'RPC_UNAVAILABLE'}});}
}
