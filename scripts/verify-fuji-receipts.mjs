// Read-only verification of the published evidence. Node.js 22+, no keys or packages.
import assert from 'node:assert/strict';

const endpoint = process.env.FUJI_RPC || 'https://api.avax-test.network/ext/bc/C/rpc';
const contract = '0xb40ab397b68612200edc24dd0687a598451a0bc1';
const deployed = '0x49dcb9aaf7dfdad71597b18f19f8f851d6231cf4130292a981de4ae96b9b6a25';
const topics = [
  '0xc53b477a8df23fd0e88893a3dc003887b43e2053ddadd45c9a37f08306961c9d', // PriorityVoted
  '0x46cc6ed40915f058dca4d84f752ec02d85340443d610a049e5a2847b60e2e607', // PriorityReferred
  '0xad8655cdedbfd9861f7369cf2d0e0df74e3f9e151a56aed93b80f9e952035cd0', // CommitmentAccepted
];
const examples = [
  {label:'Agua / VACA',choice:1n,mode:1n, txs:[
    '0xc252d76597d592668e975f355fa5abd5f1cb2367b8d85de50a5deddb6ca02dec',
    '0x6e54a48c96c9d4672756c0889b23e0e76a67bc8df1ff64f54e12a71daacd5f81',
    '0x23af245f652a4e64b89b347a84f5a01f38c1b24855bfeec87f94b577aab5838a',
  ]},
  {label:'Agua / propia',choice:1n,mode:0n, txs:[
    '0xfdc5d62e5f93f0d0ed16e889c2a0a41173684ac4bf942192909d008c44ed3c65',
    '0x468ac16bc2c990f11e0434d63d5e83da49bb8dab9d25d92f8bc19af95a362f2b',
    '0x5787fbbc896d7db0b9b4729f29f1ff7305a6e2797b05d0743e94c23e50c1bd8b',
  ]},
  {label:'Abrigo / VACA (voto y derivación del pitch)',choice:2n,mode:1n,txs:[
    '0x4e4017db8f0d32dd44a7c88a961528632107249d3b7b4f131644456af9e11e3e',
    '0xda65cafb098ee446dd00f51fbd29859b72650ccb86447e0b6c21b488864e87e3',
  ]},
];
async function rpc(method,...params) {
  const res = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(12000)});
  assert.ok(res.ok,method+' HTTP '+res.status);
  const response = await res.json();
  assert.ok(!response.error && response.result != null,method+' did not return a result');
  return response.result;
}
const addr = topic => '0x'+topic.slice(-40);
const dataWords = data => (data.slice(2).match(/.{64}/g)??[]).map(x=>BigInt('0x'+x));
const [chain,final,creation] = await Promise.all([
  rpc('eth_chainId'),rpc('eth_getBlockByNumber','finalized',false),rpc('eth_getTransactionReceipt',deployed),
]);
assert.equal(chain,'0xa869','Not Avalanche Fuji (43113)');
assert.equal(creation.status,'0x1');
assert.equal(creation.contractAddress?.toLowerCase(),contract);
assert.ok(BigInt(creation.blockNumber)<=BigInt(final.number));
const blockCache = new Map();
const receipt = async hash => {
  const r = await rpc('eth_getTransactionReceipt',hash);
  assert.equal(r.transactionHash,hash);
  assert.equal(r.status,'0x1');
  assert.ok(BigInt(r.blockNumber)<=BigInt(final.number),'Not finalized');
  if(!blockCache.has(r.blockNumber))blockCache.set(r.blockNumber,rpc('eth_getBlockByNumber',r.blockNumber,false));
  assert.equal((await blockCache.get(r.blockNumber)).hash,r.blockHash,'Non-canonical receipt');
  return r;
};
await receipt(deployed);
for(const {label,choice,mode,txs} of examples){
  const rs = await Promise.all(txs.map(receipt));
  const logs = rs.map((r,i)=>{
    assert.equal(r.to?.toLowerCase(),contract);
    const matches=r.logs.filter(x=>x.address.toLowerCase()===contract && x.topics[0]===topics[i]);
    assert.equal(matches.length,1,'Expected one role event');
    const log=matches[0];
    assert.equal(addr(log.topics[2]),r.from.toLowerCase(),'Signer and actor differ');
    assert.deepEqual(dataWords(log.data),i===0?[mode,choice]:[choice]);
    return log;
  });
  const round=logs[0].topics[1];
  assert.ok(logs.every(l=>l.topics[1]===round),'Receipts are from different rounds');
  assert.equal(new Set(rs.map(r=>r.from.toLowerCase())).size,rs.length,'Expected distinct roles');
  if(logs[2])assert.equal(addr(logs[1].topics[3]),addr(logs[2].topics[2]),'Acceptance is not from the referral recipient');
  const ordinal=r=>(BigInt(r.blockNumber)<<32n)+BigInt(r.transactionIndex);
  assert.ok(rs.every((r,i)=>i===0||ordinal(r)>ordinal(rs[i-1])),'Wrong transaction order');
  console.log(label+': '+logs.length+' transacciones finalizadas, misma ronda y opción, firmantes distintos.');
  for(const hash of txs)console.log('  https://testnet.snowtrace.io/tx/'+hash);
}
