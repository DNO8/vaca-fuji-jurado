const RPC='https://avalanche-fuji-c-chain-rpc.publicnode.com';
const own={
 address:'0xb316201f97e1dcdb866cca301508d562ddc966ca',
 topic:'0x2917358decf2d1fc515347f853e30041be362fdd4e9cc7a4862a06c329a37ab6',
 caseId:'0x3cce7f8c573fe93084adbc8275a79c905b6740002d88fc0aa9ff3c429b831823',
 start:61649173n,
};
const rounds={
 address:'0xb40ab397b68612200edc24dd0687a598451a0bc1',
 topic:'0xc53b477a8df23fd0e88893a3dc003887b43e2053ddadd45c9a37f08306961c9d',
 start:0x3af7793n,
};
const hex=n=>'0x'+n.toString(16);
const quantity=/^0x[\da-f]+$/, hash=/^0x[\da-f]{64}$/;
const addressWord=/^0x0{24}[\da-f]{40}$/;
const parseWords=data=>typeof data==='string'&&/^0x(?:[\da-f]{64}){1,2}$/.test(data)?data.slice(2).match(/.{64}/g).map(w=>BigInt('0x'+w)):[];

async function requestRpc(method,params=[]){
 const response=await fetch(RPC,{method:'POST',redirect:'error',signal:AbortSignal.timeout(9000),headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
 if(!response.ok)throw Error('RPC unavailable');
 const body=await response.json();
 if(body.id!==1||body.error||!Object.hasOwn(body,'result'))throw Error('RPC unavailable');
 return body.result;
}
async function query(method,params){
 try{return await requestRpc(method,params);}
 catch{await new Promise(r=>setTimeout(r,275));return requestRpc(method,params);}
}
async function scan(config,start,end,read){
 if(start>end)return [];
 const ranges=[];
 for(let from=start;from<=end;from+=24000n){
   const to=from+23999n>end?end:from+23999n;
   ranges.push([from,to]);
 }
 // Bound upstream work; callback never accepts caller-supplied addresses/ranges.
 if(ranges.length>24)throw Error('Indexer needs a checkpoint');
 const groups=[];
 for(let i=0;i<ranges.length;i+=6){
   const data=await Promise.all(ranges.slice(i,i+6).map(async ([from,to])=>{
     const logs=await read('eth_getLogs',[{address:config.address,fromBlock:hex(from),toBlock:hex(to),topics:config.caseId?[config.topic,config.caseId]:[config.topic]}]);
     if(!Array.isArray(logs))throw Error('Invalid logs');
     for(const row of logs){
       if(!quantity.test(row?.blockNumber??'')||BigInt(row.blockNumber)<from||BigInt(row.blockNumber)>to)throw Error('Invalid block');
     }
     return logs;
   }));
   groups.push(...data);
 }
 return groups.flat();
}
function consume(config,logs,seen,modes){
 for(const e of logs){
   if(e.removed!==false||e.address!==config.address||e.topics?.[0]!==config.topic||
      !hash.test(e.transactionHash??'')||!quantity.test(e.logIndex??'')||!hash.test(e.topics?.[1]??'')||
      !addressWord.test(e.topics?.[2]??'')||(config.caseId?e.topics.length!==4||e.topics[1]!==config.caseId||!hash.test(e.topics[3]):e.topics.length!==3))throw Error('Invalid vote event');
   const words=parseWords(e.data), pick=words.at(-1);
   if(words.length!==(config.caseId?1:2)||pick<0n||pick>2n||(!config.caseId&&![0n,1n].includes(words[0])))throw Error('Invalid vote choice');
   // Public contract: one vote per actor in the selected case. Round contract: one per round.
   const key=config.address+':'+(config.caseId?e.topics[2]:e.topics[1]);
   if(seen.has(key))continue;
   seen.add(key);
   const mode=config.caseId||words[0]===0n?'own':'vaca';
   modes[mode][Number(pick)]++;
 }
}
export async function readTally(read=query,previous=null){
 const [network,head]=await Promise.all([read('eth_chainId'),read('eth_getBlockByNumber',['finalized',false])]);
 if(network!=='0xa869'||!quantity.test(head?.number??'')||!quantity.test(head?.timestamp??'')||!hash.test(head?.hash??''))throw Error('Wrong Fuji head');
 const end=BigInt(head.number);
 if(previous&&end<previous.end)throw Error('RPC head went backwards');
 if(previous&&end===previous.end&&head.hash===previous.hash)return previous;
 // Reuse counts only if the old checkpoint is still canonical.
 if(previous){
   const block=await read('eth_getBlockByNumber',[hex(previous.end),false]);
   if(block?.hash!==previous.hash)previous=null;
 }
 const seen=new Set(previous?.seen), modes={own:previous?[...previous.modes.own]:[0,0,0],vaca:previous?[...previous.modes.vaca]:[0,0,0]};
 const configs=[own,rounds];
 const logs=await Promise.all(configs.map(config=>scan(config,previous?previous.end+1n:config.start,end,read)));
 configs.forEach((config,i)=>consume(config,logs[i],seen,modes));
 return {end,hash:head.hash,blockTime:new Date(Number(BigInt(head.timestamp))*1000).toISOString(),seen,modes};
}
// Finalized Fuji checkpoint from a full scan of both deployment histories.
const seed={"end":"61837929","hash":"0xd94f6d2429e8ee38c444411889cdffc82bd745fa5bbd02e51d8660469b0bd387","blockTime":"2026-11-30T02:40:45.000Z","seen":["0xb316201f97e1dcdb866cca301508d562ddc966ca:0x000000000000000000000000556c33b87149336a1e7c44c45033b452a34495a1","0xb316201f97e1dcdb866cca301508d562ddc966ca:0x000000000000000000000000094bb3994997417f81d02d7d836d70308dc0ed37","0xb40ab397b68612200edc24dd0687a598451a0bc1:0xbeeeff18f8793be4e4c18ca3b1343fef685c8ba7187c1e4cbed08017a812fc4d","0xb40ab397b68612200edc24dd0687a598451a0bc1:0x5248a5bcbff2f464a937b3217fae8f2d6825d1b17a875f9d5d636d6e3c0aabdd","0xb40ab397b68612200edc24dd0687a598451a0bc1:0xc3fe77072955a0a7488caff5f415a15580ac6ce978c11c08a695f485033abe3d"],"modes":{"own":[1,2,0],"vaca":[0,1,1]}};
let cached={...seed,end:BigInt(seed.end),seen:new Set(seed.seen)},checkedAt=0,inFlight=null,stale=true;
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');res.setHeader('Cache-Control','no-store');return res.status(405).json({error:'READ_ONLY'});}
 if(Date.now()-checkedAt>12000){
   if(!inFlight)inFlight=readTally(query,cached).then(result=>{cached=result;stale=false;})
      .catch(()=>{stale=true;}).finally(()=>{inFlight=null;checkedAt=Date.now();});
   await inFlight;
 }
 const {end,blockTime,modes}=cached;
 res.setHeader('Cache-Control','public, max-age=0, must-revalidate');
 res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage='+ (stale?5:15));
 return res.status(200).json({network:'fuji',block:Number(end),blockTime,stale,counts:modes.own.map((x,i)=>x+modes.vaca[i]),modes});
}
