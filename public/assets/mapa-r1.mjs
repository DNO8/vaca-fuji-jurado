const endpoint='/api/governance'; // Existing connected-wallet GET only.
const sponsoredEndpoint='/api/governance-explicit';
// Same guest link published in the jury README, not a signing credential.
const juryUrl="https://vaca-gobernanza-react-preview-hkoqb8t8y.vercel.app/?_vercel_share=15cV2FzkbNMoCg1HsifeLAkDBabkNSII";
export function sponsoredRequest(method,invite,stage,choice){
 const headers={Accept:'application/json'};
 if(invite)headers.Authorization='Bearer '+invite;
 if(method==='POST'){
   if(!/^[0-9a-f]{48}$/.test(invite)||![1,2,3].includes(stage)||![0,1,2].includes(choice))throw Error('Invalid sponsored action');
   headers['Content-Type']='application/json';
 }
 return [sponsoredEndpoint,{method,headers,credentials:'same-origin',redirect:'error',cache:'no-store',
   ...(method==='POST'?{body:JSON.stringify({stage,choice})}:{})}];
}
const stepKeys=['vote','refer','accept'];
// A separately verified, completed Fuji round; never included in live receipts.
const archiveHashes=[
 '0xc252d76597d592668e975f355fa5abd5f1cb2367b8d85de50a5deddb6ca02dec',
 '0x6e54a48c96c9d4672756c0889b23e0e76a67bc8df1ff64f54e12a71daacd5f81',
 '0x23af245f652a4e64b89b347a84f5a01f38c1b24855bfeec87f94b577aab5838a',
];
const validHash=/^0x[0-9a-f]{64}$/;
const accountOK=a=>typeof a==='string'&&/^0x[0-9a-f]{40}$/i.test(a)&&!/^0x0{40}$/i.test(a);
const walletSelector='0xdf49c4de', fuji='0xa869';
const uxCopy={
 es:{scope:'Demo en Avalanche Fuji · Zonas y roles ficticios. No reparte ayuda ni usa dinero real.',mapFlow:'Elige un sector en el mapa. Un vecino vota, la junta deriva y la fundación confirma que se hace cargo.',archiveLead:'Ejemplo de una ronda cerrada. Los tres enlaces son reales; abrirlos no genera transacciones.',demoModeHint:'Para probar las tres firmas de VACA se requiere invitación. Puedes ver un ejemplo completo sin código.',demoDone:'Prueba completa: la fundación aceptó hacerse cargo. Esto no confirma una entrega.',walletOnly:'Con tu billetera puedes registrar el voto del vecino. La derivación y la aceptación se muestran en el ejemplo.',privacy:'Los votos y las direcciones de las billeteras son públicos en Fuji. Usa cuentas de prueba, sin datos personales.',walletInFlight:'La billetera pudo haber enviado el voto. Revisa su actividad antes de volver a firmar; esta pestaña no solicitará otra firma.',checkingDemo:'Comprobando si la billetera de VACA está habilitada…'},
 en:{scope:'Avalanche Fuji demo · Fictional areas and roles. No real money or aid is distributed.',mapFlow:'Choose an area on the map. A resident votes, the council refers the request, and the foundation accepts responsibility.',archiveLead:'Example from a completed round. These are real receipts; opening them sends no transactions.',demoModeHint:'An invitation is required to try all three VACA signatures. You can view the full example without a code.',demoDone:'Demo complete: the foundation accepted responsibility. This does not confirm a delivery.',walletOnly:'Your wallet records the resident vote. The example also shows the council referral and foundation acceptance.',privacy:'Votes and wallet addresses are public on Fuji. Use test accounts and no personal data.',walletInFlight:'Your wallet may have sent the vote. Check its activity before signing again; this tab will not request another signature.',checkingDemo:'Checking if the VACA test wallet is enabled…'}
};
const flowCopy={
 es:{tryLocal:'Ensayar sin billetera',realVote:'Votar en Fuji',localBadge:'Simulación · no envía transacciones',localSteps:['Simular voto','Simular derivación','Simular aceptación'],localEvents:['Voto de prueba registrado.','La junta deriva la solicitud.','La fundación acepta hacerse cargo.'],localDone:'Ensayo completo. No se envió ninguna transacción.',reset:'Volver a ensayar',sponsoredRoute:'Billetera de VACA',walletHelpShort:'Cómo conectar una billetera',noProvider:'No hay una billetera conectable en este navegador.',walletShort:'Requiere una billetera en Fuji. La dirección y el voto serán públicos.',lockedShort:'No necesitas instalar ni conectar una billetera. En el README encontrarás un código de invitación y el enlace a la demo que firma en Fuji.',archiveShort:'Ver un ejemplo real en Snowtrace',editChoice:'Prioridad:',nothing:'Elige una opción para continuar.'},
 en:{tryLocal:'Try without a wallet',realVote:'Vote on Fuji',localBadge:'Simulation · no transactions sent',localSteps:['Simulate vote','Simulate referral','Simulate acceptance'],localEvents:['Test vote recorded.','The council refers the request.','The foundation accepts responsibility.'],localDone:'Practice complete. No transaction was sent.',reset:'Start over',sponsoredRoute:'VACA wallet',walletHelpShort:'How to connect a wallet',noProvider:'This browser has no connectable wallet.',walletShort:'Requires a Fuji wallet. The address and vote will be public.',lockedShort:'No wallet installation or connection needed. The README has an invitation code and a link to the demo that signs on Fuji.',archiveShort:'View a real example on Snowtrace',editChoice:'Priority:',nothing:'Choose an option to continue.'}
};
const stageHelp={
 es:{refer:'La junta de vecinos toma la prioridad votada y le pide a la fundación que se haga cargo.',accept:'La fundación confirma que toma la solicitud. La entrega todavía no se ha hecho.'},
 en:{refer:'The neighborhood council forwards the priority chosen in the vote to the foundation.',accept:'The foundation confirms it will handle the request. No aid has been delivered yet.'}
};
const sessionKey='vaca-fuji-map-public-pending-v1';
const walletCopy={
 es:{connect:'Conectar billetera de prueba',walletProcessing:'En tu billetera verifica que la red sea Avalanche Fuji y el valor sea 0 AVAX. Se puede cobrar gas de prueba.',walletError:'No pudimos comprobar la operación. Revisa la cuenta y la red.',noWallet:'Abre esta vista en una billetera compatible con Avalanche Fuji.',walletDenied:'Cancelaste en tu billetera. No se obtuvo un comprobante.',accountChanged:'La cuenta o la red cambió. Vuelve a conectar.',walletMismatch:'La transacción no coincide con este voto de prueba.'},
 en:{connect:'Connect a test wallet',walletProcessing:'Check that the wallet shows Avalanche Fuji and a value of 0 AVAX. Test gas may apply.',walletError:'The operation could not be checked. Check the account and network.',noWallet:'Open this view in a wallet compatible with Avalanche Fuji.',walletDenied:'The wallet canceled the operation. There is no receipt.',accountChanged:'The account or network changed. Reconnect.',walletMismatch:'This transaction does not match the expected test vote.'}
};
const recoveryCopy={
 es:{walletRecovered:'Hay un voto pendiente en esta pestaña. Comprueba su estado sin volver a votar.',wrongContract:'Esta vista no reconoce el contrato del voto pendiente. No se envió otra transacción.'},
 en:{walletRecovered:'There is a pending vote in this tab. Check its status without voting again.',wrongContract:'This view does not recognise the pending vote contract. No second transaction was sent.'}
};
const copy={
 es:{map:'Zonas de prueba',fict:'MAPA ILUSTRATIVO',hint:'Toca un punto para ver qué se puede priorizar.',zones:['Sector Costero','Sector Interior'],close:'Cerrar',priority:'¿Qué necesita este sector?',choices:['Alimentos','Agua','Abrigo'],choose:'Elige una prioridad',demo:'Sin billetera',wallet:'Con billetera',mode:'Modo de prueba',
  simulation:'La demo patrocinada usa fondos de prueba en Avalanche Fuji. No mueve dinero real ni asigna ayuda.',walletDesc:'Usa una cuenta de prueba en Avalanche Fuji. La dirección y el voto serán públicos.',ineligible:'Las votaciones de esta demo están abiertas en el Sector Costero.',goCoast:'Ir al Sector Costero',availability:'Comprobando conexión con Fuji…', unavailable:'La firma de prueba no está habilitada. No se emitió ninguna transacción.',walletUnavailable:'La ruta con billetera todavía no está habilitada para este sector. No se solicitó ninguna firma.',pending:'Esperando confirmación en Fuji. No vuelvas a votar.',read:'Comprobar estado',send:'Registrar prioridad en Fuji',code:'Código de la demo privada',missingCode:'Ingresa el código de acceso.',denied:'Este código no habilita la demo.',offline:'No pudimos confirmar la operación. Comprueba el estado antes de intentar otro voto.',conflict:'La ronda ya tiene otra prioridad registrada.',confirmed:'El comprobante está confirmado en Fuji.',scan:'Ver en explorador',steps:['Voto del vecino','Derivación de la junta','Aceptación de la fundación'],waiting:'Sin comprobante confirmado',outside:'Fuera del piloto',open:'Participación habilitada',go:'Ir al mapa', local:'No registra ayuda ni entregas reales.'},
 en:{map:'Demo areas',fict:'ILLUSTRATIVE MAP',hint:'Tap a pin to see which needs you can prioritize.',zones:['Coastal Area','Inland Area'],close:'Close',priority:'What does this area need?',choices:['Food','Water','Warm clothing'],choose:'Choose a priority',demo:'No wallet',wallet:'With wallet',mode:'Demo mode',
  simulation:'Sponsored voting uses test funds on Avalanche Fuji. No real money or aid changes hands.',walletDesc:'Use a test account on Avalanche Fuji. The address and vote will be public.',ineligible:'Voting in this demo is open in the Coastal Area.',goCoast:'Go to the Coastal Area',availability:'Checking Fuji…',unavailable:'Test signing is not enabled. No transaction was sent.',walletUnavailable:'Wallet voting is not enabled yet for this area. No signature was requested.',pending:'Waiting for confirmation on Fuji. Do not vote twice.',read:'Check status',send:'Record priority on Fuji',code:'Private demo code',missingCode:'Enter the access code.',denied:'This code does not authorize the demo.',offline:'We could not confirm this operation. Check its status before trying again.',conflict:'A different priority has already been recorded.',confirmed:'The receipt was confirmed on Fuji.',scan:'View in explorer',steps:['Resident vote','Council referral','Foundation acceptance'],waiting:'No confirmed receipt',outside:'Outside the pilot',open:'Voting enabled',go:'Go to map',local:'Does not report real aid or deliveries.'}
};
const onboarding={
 es:{
  demo:'Billetera de prueba de VACA',wallet:'Mi billetera de prueba',simulation:'VACA firma con sus billeteras de prueba y paga la comisión con tAVAX. No necesitas conectar tu billetera ni se usa dinero real.',
  noWallet:'Esta página no detecta una billetera. En Chrome o Brave móvil, instalar una app de billetera no la conecta a la página.',
  mobileHelp:'Copia el enlace y pégalo en el navegador interno de una billetera compatible, por ejemplo Explorar en MetaMask Mobile. Luego vuelve a este punto y conecta.',
  desktopHelp:'En PC, activa una extensión compatible con Avalanche Fuji, como Core, y recarga esta página.',
  walletHelp:'Cómo conectar en el celular',coreHelp:'Core Mobile usa WalletConnect, que esta vista aún no ofrece. La extensión de Core para PC sí se puede detectar.',
  install:'Descargar MetaMask',installCore:'Descargar Core para PC',copy:'Copiar enlace de VACA',copied:'Enlace copiado.',copyFallback:'Copia el enlace seleccionado.',
  wrongNetwork:'Tu billetera no está en Avalanche Fuji. Activa Fuji (red de prueba 43113) y vuelve a conectar.', networkGuide:'Guía para activar Fuji',
  noGas:'Tu billetera no tiene suficiente tAVAX para la comisión de Fuji. Consigue AVAX de prueba; no compres ni envíes AVAX real.',gasGuide:'Faucet oficial de Fuji',
  rpcUnavailable:'No se pudo consultar Avalanche Fuji. Revisa tu conexión y vuelve a comprobar el estado. No se confirmó ningún voto nuevo.',
  exampleConfirmed:'Ejemplo completado en Fuji. Estos recibos corresponden a nuestra prueba, no a un voto nuevo.',
  sponsorNotConfigured:'La billetera de prueba de VACA no está configurada en esta vista. Puedes explorar el mapa; todavía no se puede firmar.',
  sponsorUnfunded:'A las billeteras de prueba de VACA les falta tAVAX para la comisión. No tienes que fondear tu billetera. No se envió un voto nuevo.',
  sponsorBlocked:'La billetera de prueba de VACA no puede firmar ahora. No se envió un voto nuevo. Comprueba el estado más tarde.',
  walletNotConfigured:'La ruta con tu billetera todavía no tiene un contrato Fuji configurado. Conectar o recargar tu billetera no habilita esta vista.',
  badContract:'No se pudo verificar el contrato de prueba. Esta vista no solicita firmas.',
  pending:'La operación sigue pendiente en Fuji. Comprueba el estado; no vuelvas a votar.',confirmed:'Comprobante verificado en Avalanche Fuji.',
  sponsorConfirm:'Votar con la billetera de VACA', walletConfirm:'Firmar voto', chooseOther:'¿No tienes billetera? Puedes revisar el modo de VACA.',
  walletSteps:'Elige una prioridad y conecta tu billetera de prueba. Solo pediré la firma cuando pulses «Firmar voto».',
  alreadyVoted:'Esta billetera ya registró un voto en este caso. Para ver el comprobante, revisa la actividad en Core o en tu billetera. Para probar otro voto, cambia a otra cuenta de prueba.', changeAccount:'Conectar otra cuenta de prueba', checkVoteFailed:'No pudimos comprobar si esta cuenta ya votó. No se solicitó ninguna firma. Vuelve a intentarlo.',
  selectionLead:'Prioridad elegida:', noSelection:'Elige Alimentos, Agua o Abrigo para continuar.', connectedReady:'Billetera conectada. Revisa tu prioridad y pulsa «Firmar voto».',
  waitingReceipt:'El enlace aparecerá cuando el voto se confirme en Fuji.', myReceipt:'Comprobante de tu voto', myExplorer:'Ver mi voto en Snowtrace',
  unsettled:'No pudimos confirmar si la billetera envió el voto. Revisa su actividad antes de volver a firmar.',
  sponsorArchive:'Este turno patrocinado ya terminó. Estos comprobantes son de ese turno, no de un voto que estés haciendo ahora.',
  sponsorPartial:'Este turno patrocinado ya tiene una operación en Fuji. Sus comprobantes no son un voto nuevo tuyo.',
  seeArchive:'Ver comprobantes anteriores', useOwnWallet:'Ir a mi billetera para votar',
  walletDenied:'Cancelaste la solicitud en la billetera. Puedes volver a intentarlo cuando estés listo; no hay comprobante.'},
 en:{
  demo:'VACA test wallet',wallet:'My test wallet',simulation:'VACA signs with its test wallets and pays fees in tAVAX. You do not connect a wallet or spend real money.',
  noWallet:'No wallet was detected. Installing a wallet app does not connect it to an ordinary mobile Chrome or Brave tab.',
  mobileHelp:'Copy this link and paste it into a compatible wallet’s in-app browser, such as Explore in MetaMask Mobile. Then return to this area and connect.',
  desktopHelp:'On desktop, enable an Avalanche Fuji-compatible extension, such as Core, then reload.',
  walletHelp:'How to connect on a phone',coreHelp:'Core Mobile uses WalletConnect, which this view does not support yet. Core’s desktop extension can be detected.',
  install:'Download MetaMask',installCore:'Download Core for desktop',copy:'Copy VACA link',copied:'Link copied.',copyFallback:'Copy the selected link.',
  wrongNetwork:'Your wallet is not on Avalanche Fuji. Switch to Fuji (test chain 43113) and reconnect.',networkGuide:'How to enable Fuji',
  noGas:'Your wallet needs more tAVAX for the Fuji fee. Get test AVAX; do not buy or send real AVAX.',gasGuide:'Official Fuji faucet',
  rpcUnavailable:'Avalanche Fuji could not be reached. Check your connection and check status again. No new vote was confirmed.',
  exampleConfirmed:'Completed Fuji example. These are our test receipts, not a new vote.',
  sponsorNotConfigured:'The VACA test wallet is not configured in this preview. You can explore the map, but signing is not available.',
  sponsorUnfunded:'The VACA test wallets do not have the tAVAX needed for fees. You do not need to fund a wallet. No new vote was sent.',
  sponsorBlocked:'VACA’s test wallet cannot sign now. No new vote was sent. Check status later.',
  walletNotConfigured:'This preview does not have a Fuji contract configured for your wallet. Connecting or reloading will not enable voting.',
  badContract:'The test contract could not be verified. This view will not request a signature.',
  pending:'The operation is pending on Fuji. Check its status; do not vote twice.',confirmed:'Receipt verified on Avalanche Fuji.',
  sponsorConfirm:'Vote with the VACA wallet',walletConfirm:'Sign vote',chooseOther:'No wallet? You can check the VACA wallet mode.',
  walletSteps:'Choose a priority and connect your test wallet. We request a signature only when you click Sign vote.',
  alreadyVoted:'This wallet already cast a vote in this case. Check wallet activity for its receipt. To test a different vote, switch to another test account.', changeAccount:'Connect another test account', checkVoteFailed:'We could not check if this account already voted. No signature was requested. Try again.',
  selectionLead:'Selected priority:', noSelection:'Choose food, water or warm clothing to continue.', connectedReady:'Wallet connected. Review your priority and click Sign vote.',
  waitingReceipt:'The link appears when the vote is confirmed on Fuji.', myReceipt:'Your vote receipt', myExplorer:'View my vote on Snowtrace',
  unsettled:'We could not tell whether your wallet sent the vote. Check wallet activity before signing again.',
  sponsorArchive:'This sponsored round has ended. These receipts are from that round, not a vote you are placing now.',
  sponsorPartial:'This sponsored round already has an operation on Fuji. Its receipts are not a new vote you are placing.',
  seeArchive:'View earlier receipts', useOwnWallet:'Go to my wallet to vote',
  walletDenied:'You canceled the wallet request. You can try again when ready; there is no receipt.'},
};
const sponsoredStatusCopy={
 es:{statusUnverified:'No pudimos comprobar el estado en Fuji. Pulsa «Comprobar estado» antes de continuar.'},
 en:{statusUnverified:'We could not verify the status on Fuji. Choose Check status before continuing.'},
};
const sponsorReason=Object.freeze({SPONSOR_NOT_CONFIGURED:'sponsorNotConfigured',SPONSOR_UNFUNDED:'sponsorUnfunded',SPONSOR_FEE_CAP:'sponsorBlocked',SPONSOR_SIGNER_INVALID:'sponsorBlocked',SPONSOR_SIGNER_USED:'sponsorBlocked',CONTRACT_INVALID:'badContract',RPC_UNAVAILABLE:'rpcUnavailable'});
const walletReason=Object.freeze({WALLET_NOT_CONFIGURED:'walletNotConfigured',CONTRACT_INVALID:'badContract',RPC_UNAVAILABLE:'rpcUnavailable'});
const fujiDetails=Object.freeze({chainId:fuji,chainName:'Avalanche Fuji C-Chain',nativeCurrency:{name:'Test AVAX',symbol:'AVAX',decimals:18},rpcUrls:['https://api.avax-test.network/ext/bc/C/rpc']});
const providerOK=p=>p&&typeof p.request==='function';
const candidates=()=>[window.ethereum,window.avalanche].filter(providerOK);
const hasProvider=()=>candidates().length>0;
function walletError(error){
 const code=Number(error?.code??error?.data?.originalError?.code);
 if(code===4001||code===5000)return 'walletDenied';
 if(code===4902||code===4901)return 'wrongNetwork';
 if(code===4900||code===-32603&&!error?.message)return 'rpcUnavailable';
 if(/insufficient funds|insufficient balance|funds for gas|not enough avax/i.test(error?.message??''))return 'noGas';
 return 'walletError';
}
const n=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const b=(title,cls,fn)=>{const e=n('button',cls,title);e.type='button';e.addEventListener('click',fn);return e;};
const tt=()=>{const l=document.documentElement.lang.startsWith('en')?'en':'es';return {...copy[l],...walletCopy[l],...recoveryCopy[l],...onboarding[l],...sponsoredStatusCopy[l],...uxCopy[l],...flowCopy[l],...stageHelp[l]};};
function pinIcon(locked=false){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const p=document.createElementNS(svg.namespaceURI,'path');
 p.setAttribute('d',locked?'M6 10h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Zm2 0V7a4 4 0 1 1 8 0v3m-4 4v2':'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
 p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.8');svg.append(p);return svg;
}
function coast(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','vmap-shore');svg.setAttribute('viewBox','0 0 500 350');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 const parts=[['M150 0L230 49 230 75 199 107 206 139 170 153 161 192 125 230 134 262 106 281 117 318 93 350H500V0Z','#426e805c','none'],['M150 0L230 49 230 75 199 107 206 139 170 153 161 192 125 230 134 262 106 281 117 318 93 350','none','#d5e8f1ad'],['M0 88H500M0 175H500M0 262H500M100 0V350M200 0V350M300 0V350M400 0V350','none','#89b8ce37'],['M200 123L269 124 311 182 370 210 401 291','none','#f8dfca67']];
 for(const [d,fill,stroke] of parts){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);path.setAttribute('fill',fill);path.setAttribute('stroke',stroke);if(fill==='none')path.setAttribute('stroke-width','1.2');svg.append(path);}
 return svg;
}
export function receipts(body){
 if(!body||body.network!=='fuji'||!Number.isInteger(body.stage)||body.stage<0||body.stage>3||!Array.isArray(body.receipts)||body.receipts.length!==body.stage)return null;
 if(body.stage>0&&![0,1,2].includes(body.choice))return null;
 const seen=new Set();
 const valid=[];
 for(let i=0;i<body.stage;i++){
   const item=body.receipts[i], hash=item?.hash?.toLowerCase?.();
   const url='https://testnet.snowtrace.io/tx/'+hash;
   if(item?.step!==stepKeys[i]||!validHash.test(hash)||seen.has(hash)||item.url!==url)return null;
   seen.add(hash);valid.push({hash,url});
 }
 return valid;
}
let host,dialog,panel,opener,choice=null,mode='local',selectedZone=0,invite='',pending=false,busy=false,ready=false,status='',proof=[],roundChoice=null,sponsorLoaded=false;
let localStep=0, localChoice=null;
let generation=0, controller=null;
let walletConfig=null,walletAccount=null,walletProvider=null,walletPending=null,walletProof=null,walletNotice='',walletBusy=false,walletStatus='',walletUncertain=false,walletVoted=false;
const walletSetup=body=>{
 const cfg=body?.wallet;
 return cfg?.ready===true&&cfg.chainId===43113&&accountOK(cfg.address)&&cfg.selector===walletSelector
   ? {address:cfg.address.toLowerCase()}:null;
};
export function savedPublicState(input){
 const out={uncertain:input?.uncertain===true,mode:['local','demo','wallet'].includes(input?.mode)?input.mode:'local',zone:input?.zone===1?1:0,pending:null};
 const item=input?.pending;
 if(item&&typeof item.hash==='string'&&validHash.test(item.hash)&&!/^0x0{64}$/.test(item.hash)&&accountOK(item.account)&&accountOK(item.contract)&&[0,1,2].includes(item.choice)){
   out.pending={hash:item.hash,account:item.account.toLowerCase(),choice:item.choice,contract:item.contract.toLowerCase()};
 }
 return out;
}
function storePublic(){
 try{sessionStorage.setItem(sessionKey,JSON.stringify(savedPublicState({
   mode,zone:selectedZone,pending:walletPending,uncertain:walletUncertain
 })));}catch{}
}
function restorePublic(){
 try{
   const data=savedPublicState(JSON.parse(sessionStorage.getItem(sessionKey)));
   mode=data.pending||data.uncertain?'wallet':'local';selectedZone=data.zone;walletPending=data.pending;walletUncertain=data.uncertain&&!walletPending;
   if(walletUncertain)walletNotice='walletInFlight';
   if(walletPending)walletNotice='walletRecovered';
 }catch{}
}
function incomingInvite(){
 const fragment=new URLSearchParams(location.hash.slice(1)).get('demo');
 if(fragment&&/^[0-9a-f]{48}$/.test(fragment)){invite=fragment;mode='demo';history.replaceState(history.state,'',location.pathname+location.search);}
}
function mount(){
 if(host)return;
 host=document.getElementById('mapa-zonas');if(!host)return;
 restorePublic();
 incomingInvite();
 window.addEventListener("ethereum#initialized",()=>{if(dialog?.open&&mode==="wallet")paintPanel();});
 dialog=n('dialog','vmap-dialog');dialog.setAttribute('aria-labelledby','vmap-title');
 panel=n('div','vmap-panel');dialog.append(panel);document.body.append(dialog);
 dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const link=e.target.closest('a[href="#consulta"]');if(!link)return;
  e.preventDefault();focusMap();
 });
 new MutationObserver(()=>{paintMap();paintImpact();if(dialog.open)paintPanel();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 paintMap();paintImpact();
 if(location.hash==='#consulta'||location.hash==='#mapa-zonas')requestAnimationFrame(()=>focusMap(selectedZone));
}
function paintImpact(){
 const results=document.getElementById('resultados');
 if(!results)return;
 const en=document.documentElement.lang.startsWith('en');
 const t=en?{
   heading:'A vote that leads to a response',
   track:'WEB3 FOR REAL IMPACT',
   lead:'After a disaster, asking what people need is only the first step. VACA shows which needs were prioritized, who referred the request, and whether a foundation accepted it.',
   items:[
    ['A verifiable vote','The Fuji contract accepts votes from eligible wallets. Anyone can check the recorded priority and its transaction in Snowtrace, without relying on a screenshot or a spreadsheet.'],
    ['An accountable handoff','The neighborhood council signs the referral. The foundation signs its acceptance. Each step has its own receipt, so coordinators can tell what’s still pending.']
   ],
   limit:'The record proves what was signed on Fuji, not a person’s identity or that aid was delivered.',
   proof:'View a verified referral on Snowtrace'
 }:{
   heading:'Un voto que se convierte en una respuesta',
   track:'WEB3 FOR REAL IMPACT',
   lead:'Tras una emergencia, preguntar qué hace falta es solo el primer paso. VACA muestra qué necesidades se priorizaron, quién derivó la solicitud y si una fundación aceptó hacerse cargo.',
   items:[
    ['Un voto verificable','El contrato en Fuji acepta votos de billeteras habilitadas. Cualquiera puede comprobar en Snowtrace qué prioridad quedó registrada y ver su transacción, sin depender de una captura o una planilla.'],
    ['Una derivación con responsables','La junta de vecinos firma la derivación y la fundación firma su aceptación. Cada paso deja su propio comprobante, así quienes coordinan la ayuda pueden ver qué sigue pendiente.']
   ],
   limit:'El registro prueba qué se firmó en Fuji, no la identidad de una persona ni que la ayuda haya sido entregada.',
   proof:'Ver una derivación confirmada en Snowtrace'
 };
 let section=document.getElementById('impacto-vaca');
 if(!section){
   section=n('section','vmap-impact');section.id='impacto-vaca';
   section.setAttribute('aria-labelledby','impacto-vaca-title');results.before(section);
 }
 const content=n('div','wrap'), title=n('h2',null,t.heading), cards=n('div','vmap-impact-cards');
 title.id='impacto-vaca-title';
 for(const [name,description] of t.items){
   const card=n('div','vmap-impact-card');
   card.append(n('h3',null,name),n('p',null,description));cards.append(card);
 }
 content.append(n('p','vmap-impact-tag',t.track),title,n('p','vmap-impact-lead',t.lead),
   cards,n('p','vmap-impact-limit',t.limit),
   outlink(t.proof,'https://testnet.snowtrace.io/tx/'+archiveHashes[1]));
 section.replaceChildren(content);
}
function focusMap(zone=0){
 host.scrollIntoView({block:'center',behavior:'instant'});
 host.querySelector('[data-zone="'+zone+'"]')?.focus({preventScroll:true});
}
function paintMap(){
 const c=tt(),activeZone=document.activeElement?.dataset?.zone;
 const label=n('div','vmap-label');label.append(n('strong',null,c.map),n('span',null,c.fict));
 const map=n('div','vmap-surface');map.append(coast());
 c.zones.forEach((name,i)=>{
  const pin=b('',i===0?'vmap-pin is-coast':'vmap-pin is-inland',()=>openZone(i,pin));pin.dataset.zone=String(i);
  pin.setAttribute('aria-label',name+' · '+(i===0?c.open:c.outside));
  const caption=n('span',null,name);
  if(i===1)caption.append(n('br'),n('small',null,c.outside));
  pin.append(pinIcon(i===1),caption);map.append(pin);
 });
 host.replaceChildren(label,n('p','vmap-caption',c.mapFlow),map,n('p','vmap-caption',c.scope));
 if(activeZone==='0'||activeZone==='1')host.querySelector('[data-zone="'+activeZone+'"]')?.focus({preventScroll:true});
 if(opener?.dataset.zone)opener=host.querySelector('[data-zone="'+opener.dataset.zone+'"]');
}
function openZone(i,button){
 selectedZone=i;storePublic();opener=button;paintPanel();
 if(!dialog.open)dialog.showModal();
 panel.querySelector('[data-ui="close"]')?.focus({preventScroll:true});
 if(i===0&&mode==='wallet')void request('GET');
}
function outlink(label,href){
 const a=n('a','vmap-help-link',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function addOnboarding(parent,c){
 const box=n('div','vmap-wallet-help');
 box.append(n('strong',null,c.noWallet),n('p',null,c.mobileHelp),n('p',null,c.desktopHelp));
 const status=n('p','vmap-state');status.setAttribute('aria-live','polite');
 const copy=b(c.copy,'vmap-copy',async()=>{
   const url=location.origin+location.pathname+'#mapa-zonas';
   try{await navigator.clipboard.writeText(url);status.textContent=c.copied;}
   catch{
     let line=box.querySelector('input');if(!line){line=n('input');line.type='url';line.readOnly=true;line.setAttribute('aria-label',c.copy);box.insertBefore(line,status);}
     line.value=url;line.focus();line.select();status.textContent=c.copyFallback;
   }
 });
 box.append(copy,status,outlink(c.walletHelp,'https://support.metamask.io/configure/wallet/how-to-use-the-metamask-mobile-browser/'),
   outlink(c.install,'https://metamask.io/download/'),outlink(c.installCore,'https://core.app/download'),n('p',null,c.coreHelp));
 parent.append(box);
}
function paintPanel(){
 const c=tt(), oldFocus=document.activeElement?.dataset?.ui;
 const live=panel.querySelector('[data-live]')??n('p','vmap-state');
 live.dataset.live='';live.setAttribute('role','status');
 // Preserve typed invite while async readiness messages re-render the panel.
 const draft=panel.querySelector('input[type=password]')?.value??'';
 const top=n('div','vmap-panel-top'),close=b('×','vmap-close',()=>dialog.close());close.setAttribute('aria-label',c.close);close.dataset.ui='close';
 top.append(n('span','vmap-kicker',c.zones[selectedZone]),close);
 const title=n('h2',null,selectedZone===0?c.priority:c.zones[selectedZone]);title.id='vmap-title';panel.replaceChildren(top,title);
 if(selectedZone===1){
   const next=b(c.goCoast,'vmap-primary',()=>{
     const coastalPin=host.querySelector('[data-zone="0"]');
     if(coastalPin)openZone(0,coastalPin);
   });
   next.dataset.ui='go-coast';
   panel.append(n('p','vmap-state',c.ineligible),next);
   panel.querySelector('[data-ui="'+(oldFocus==='go-coast'?'go-coast':'close')+'"]')?.focus({preventScroll:true});
   return;
 }
 const switches=n('div','vmap-switch');switches.setAttribute('role','group');switches.setAttribute('aria-label',c.mode);
 for(const [key,label] of [['local',c.tryLocal],['wallet',c.realVote],['demo',c.sponsoredRoute]]){const toggle=b(label,null,()=>{
   mode=key;storePublic();paintPanel();
   if(key==='wallet'&&!walletConfig)void request('GET');
 });toggle.dataset.ui='mode-'+key;toggle.setAttribute('aria-pressed',String(mode===key));switches.append(toggle);}
 panel.append(switches);
 if(mode==='local')panel.append(n('p','vmap-state',c.localBadge));
 if(mode==='wallet')panel.append(n('p','vmap-state',c.walletShort));
 const es=!document.documentElement.lang.startsWith('en');
 const openCode=es?'Habilitar billetera de prueba':'Unlock test wallet';
 const sponsoredActions=es?[c.sponsorConfirm,'Firmar derivación de la junta','Firmar aceptación de la fundación']:[c.sponsorConfirm,'Sign council referral','Sign foundation acceptance'];
 const canSign=ready&&!pending&&proof.length<3;
 const choices=n('div','vmap-choices');choices.setAttribute('role','group');choices.setAttribute('aria-label',c.choose);
 c.choices.forEach((priority,i)=>{
   const opt=b(priority,null,()=>{if(mode==='local')localChoice=i;else choice=i;paintPanel();panel.querySelector('[data-ui="choice-'+i+'"]')?.focus();});
   opt.dataset.ui='choice-'+i;opt.setAttribute('aria-pressed',String((mode==='local'?localChoice:mode==='demo'&&proof.length?roundChoice:mode==='wallet'&&walletPending?walletPending.choice:choice)===i));
   opt.disabled=mode==='local'?localStep>0:mode==='demo'?(busy||pending||proof.length>0):(walletBusy||!!walletPending||!!walletProof||walletVoted);choices.append(opt);
 });
 const sponsorBlocked=mode==='demo';
 if(!sponsorBlocked&&!(mode==='local'&&localStep>0))panel.append(choices);
 if(mode==='local'){
   if(localStep>0){
     panel.append(n('p','vmap-selected',c.editChoice+' '+c.choices[localChoice]));
     const progress=n('p','vmap-state',localStep+' / 3 · '+c.localEvents[localStep-1]);
     progress.setAttribute('role','status');panel.append(progress);
   }
   if(localStep===1||localStep===2)panel.append(n('p','vmap-stage-help',localStep===1?c.refer:c.accept));
   if(localStep===3)panel.append(n('p','vmap-simulation-done',c.localDone));
   const action=b(localStep===3?c.reset:c.localSteps[localStep],'vmap-primary',()=>{
      if(localStep===3){localStep=0;localChoice=null;}
      else if(Number.isInteger(localChoice))localStep++;
      paintPanel();panel.querySelector('[data-ui="primary"]')?.focus({preventScroll:true});
   });
   action.dataset.ui='primary';action.disabled=localChoice===null;panel.append(action);
 }else if(mode==='demo'){
   live.textContent=es?'Ingresa tu código para abrir la vista de Fuji. No necesitas conectar una billetera.':'Enter your code to open the Fuji demo. No wallet connection is required.';
   panel.append(live);
   const row=n('div','vmap-invite');
   const label=n('label',null,es?'Código de invitación':'Invitation code');label.htmlFor='vmap-vaca-code';
   const field=n('input');field.type='password';field.id='vmap-vaca-code';field.dataset.ui='code';field.autocomplete='off';field.autocapitalize='none';field.spellcheck=false;field.maxLength=64;field.value=draft;
   const status=n('p','vmap-state');status.setAttribute('role','alert');
   const open=()=>{
     const token=field.value.trim().toLowerCase();
     if(!/^[0-9a-f]{48}$/.test(token)){status.textContent=es?'Pega el código de 48 caracteres que figura en el README.':'Paste the 48-character code from the README.';field.setAttribute('aria-invalid','true');field.focus();return;}
     const url=new URL(juryUrl);url.hash=new URLSearchParams({demo:token}).toString();
     field.value='';location.assign(url.toString());
   };
   const go=b(es?'Continuar con el código':'Continue with code','vmap-primary',open);
   field.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();open();}});
   field.addEventListener('input',()=>{field.removeAttribute('aria-invalid');status.textContent='';});
   row.append(label,field,go,status);panel.append(row);

 }else{
   const step=walletPending?'read':!walletAccount?'connect':'send', present=hasProvider();
   const chosen=walletPending?.choice??choice;
   if(walletPending||walletProof)panel.append(n('p','vmap-selected',c.editChoice+' '+c.choices[chosen]));
   if(walletVoted&&!walletPending&&!walletProof&&present){
     const another=b(c.changeAccount,'vmap-primary',()=>{
       walletVoted=false;walletAccount=null;walletProvider=null;walletNotice='';paintPanel();
       panel.querySelector('[data-ui="primary"]')?.focus();
     });
     another.dataset.ui='primary';panel.append(another);
   }else if(!walletProof&&(walletPending||walletConfig&&present)){
     const button=b(step==='send'?c.walletConfirm:c[step],'vmap-primary',()=>void walletAction(step));button.dataset.ui='primary';
     button.disabled=walletBusy||busy||(!walletPending&&(choice===null||walletUncertain));
     panel.append(button);
   }else if(!walletProof&&present&&!walletConfig){
     const button=b(c.read,'vmap-primary',()=>void request('GET'));button.dataset.ui='primary';
     button.disabled=busy;panel.append(button);
   }
   const state=n('p','vmap-state',c[walletNotice]??(busy?c.availability:!present&&!walletPending?c.noProvider:!walletConfig?c[walletStatus]??c.walletUnavailable:walletAccount?c.connectedReady:''));
   live.textContent=state.textContent;panel.append(live);
   if(!walletProof&&!walletPending&&!present){const details=n('details','vmap-archive');details.append(n('summary',null,c.walletHelpShort));addOnboarding(details,c);panel.append(details);}
   const guides=n('div','vmap-panel-links');
   if(walletNotice==='wrongNetwork')guides.append(outlink(c.networkGuide,'https://support.avax.network/en/articles/6224787-how-to-connect-to-the-fuji-testnet'));
   if(walletNotice==='noGas')guides.append(outlink(c.gasGuide,'https://build.avax.network/console/primary-network/faucet'));
   if(guides.childElementCount)panel.append(guides);
   const list=n('ol','vmap-receipts'),item=n('li');
   if(walletProof){
     item.append(n('strong',null,c.myReceipt));
     const a=n('a',null,c.myExplorer);a.href=walletProof.url;a.rel='noopener noreferrer';a.target='_blank';a.dataset.ui='wallet-receipt';item.append(a);
     list.append(item);panel.append(list);
   }else if(walletPending)panel.append(n('p','vmap-state',c.waitingReceipt));
 }
 const help=n('div','vmap-panel-links');
 if(mode==='demo'){
   const link=outlink(es?'Abrir README y obtener código ↗':'Open README and get a code ↗','https://github.com/DNO8/vaca-fuji-jurado#demo-para-el-jurado-voto-en-fuji-sin-conectar-una-billetera');
   link.dataset.ui='vaca-readme-help';
   help.append(link);
 }
 if(mode==='wallet'&&!walletPending&&!walletProof&&!walletUncertain){
   const link=outlink(es?'Cómo pedir una invitación para los tres pasos ↗':'How to request an invitation for all three steps ↗',
     'https://github.com/DNO8/vaca-fuji-jurado#invitación-para-usar-mi-billetera-fuji');
   link.dataset.ui='own-readme-help';
   help.append(link);
 }
 if(help.childElementCount)panel.append(help);
 if(['local','demo','wallet'].includes(mode)){
   const archive=n('details','vmap-archive');
   archive.append(n('summary',null,c.archiveShort),n('p',null,c.archiveLead));
   const list=n('ol','vmap-receipts');
   archiveHashes.forEach((hash,i)=>{
     const item=n('li');item.append(n('strong',null,c.steps[i]));
     const link=outlink(c.scan,'https://testnet.snowtrace.io/tx/'+hash);
     link.setAttribute('aria-label',c.seeArchive+' · '+c.steps[i]);item.append(link);list.append(item);
   });
   archive.append(list);panel.append(archive);
 }

 if(oldFocus)panel.querySelector('[data-ui="'+oldFocus+'"]')?.focus({preventScroll:true});
}
async function request(method){
 if(busy||selectedZone!==0||mode==='local')return;
 const sponsored=mode==='demo';
 const stage=proof.length+1;
 const pick=stage===1?choice:roundChoice;
 if(method==='POST'&&(!sponsored||!sponsorLoaded||!ready||pending||!invite||stage>3||!Number.isInteger(pick)))return;

 const revision=++generation;controller?.abort();controller=new AbortController();
 busy=true;
 if(sponsored){status=method==='POST'?'pending':'availability';if(method==='POST'){pending=true;ready=false;}}
 paintPanel();
 const deadline=setTimeout(()=>controller.abort(),24000);
 try{
   const [url,opts]=sponsored?sponsoredRequest(method,invite,stage,pick):[endpoint,{method:'GET',headers:{Accept:'application/json'},credentials:'same-origin',redirect:'error',cache:'no-store'}];
   const res=await fetch(url,{...opts,signal:controller.signal});
   const body=await res.json();
   if(!sponsored){
     walletConfig=res.ok?walletSetup(body):null;
     walletStatus=Object.hasOwn(walletReason,body?.wallet?.code)?walletReason[body.wallet.code]:'';
     return;
   }
   if(res.status===403){
     invite='';proof=[];roundChoice=null;pending=false;ready=false;sponsorLoaded=false;status='denied';return;
   }
   if(res.status===503&&body?.error==='SPONSOR_NOT_CONFIGURED'){
     ready=false;sponsorLoaded=false;
     status=method==='POST'||pending?'statusUnverified':'sponsorNotConfigured';
     return;
   }
   if(!invite){status=res.ok&&body?.available===true?'':'statusUnverified';return;}
   const checked=body?.protocol==='explicit-stage-v1'?receipts(body):null;
   if(!checked||checked.length<proof.length||proof.some((item,i)=>item.hash!==checked[i]?.hash)||
      (proof.length&&body.choice!==roundChoice)||
      (method==='POST'&&checked.length>=stage&&body.choice!==pick)){
     ready=false;status='statusUnverified';return;
   }
   sponsorLoaded=true;proof=checked;roundChoice=body.choice;
   pending=body.pending===true;
   ready=res.ok&&!pending&&body.readyToSign===true&&body.nextAction===(stepKeys[proof.length]??null);
   const reason=body?.error;
   const blocked=Object.hasOwn(sponsorReason,reason)?sponsorReason[reason]:null;
   status=pending?'pending':res.status===409?'conflict':blocked??(proof.length?'confirmed':ready?'':'unavailable');
 }catch{
   if(sponsored){ready=false;status='statusUnverified';}
   else{walletConfig=null;walletStatus='rpcUnavailable';}
 }
 finally{clearTimeout(deadline);if(revision===generation){busy=false;if(dialog.open)paintPanel();}}
}
async function verifyWallet(){
 if(!walletPending)return;
 const {hash,account,choice:selected,contract}=walletPending;
 if(walletConfig?.address!==contract){walletNotice='wrongContract';return;}
 const params=new URLSearchParams({walletTx:hash,account,zone:'0',choice:String(selected)});
 const response=await fetch(endpoint+'?'+params,{credentials:'same-origin',redirect:'error',cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
 const body=await response.json(),receipt=body?.walletReceipt,url='https://testnet.snowtrace.io/tx/'+hash;
 if(response.status===200&&body?.network==='fuji'&&receipt?.step==='vote'&&receipt.hash===hash&&receipt.url===url){
   walletProof={url};storePublic();walletNotice='confirmed';return;
 }
 walletNotice=response.status===202?'pending':response.status===409?'walletMismatch':body?.error==='RPC_UNAVAILABLE'?'rpcUnavailable':'walletError';
}
async function hasVoted(provider,config,account){
 const response=await provider.request({method:'eth_call',params:[{
  to:config.address,data:'0x09eef43e'+account.slice(2).padStart(64,'0')
 },'latest']});
 if(response==='0x'+'0'.repeat(64))return false;
 if(response==='0x'+'0'.repeat(63)+'1')return true;
 throw new Error('Could not read hasVoted');
}
async function walletAction(what){
 if(walletBusy||mode!=='wallet'||selectedZone!==0||walletProof||walletVoted||(!walletConfig&&what!=='read')||(what!=='read'&&(walletUncertain||![0,1,2].includes(choice))))return;
 const config=walletConfig;
 let requested=false;
 walletBusy=true;walletNotice=what==='send'?'walletProcessing':'availability';paintPanel();
 try{
  if(what==='read'){
    // A tab restored from a wallet redirect only looks up a receipt when explicitly requested.
    await request('GET');
    await verifyWallet();return;
  }
  if(what==='connect'){
    const provider=candidates()[0];
    if(!provider||typeof provider.request!=='function'){walletNotice='noWallet';return;}
    const [authorized]=await provider.request({method:'eth_requestAccounts'});
    if(!accountOK(authorized))throw new Error('account unavailable');
    if(await provider.request({method:'eth_chainId'})!==fuji){
      try{await provider.request({method:'wallet_switchEthereumChain',params:[{chainId:fuji}]});}
      catch(error){
        if(Number(error?.code??error?.data?.originalError?.code)!==4902)throw error;
        await provider.request({method:'wallet_addEthereumChain',params:[fujiDetails]});
      }
      if(await provider.request({method:'eth_chainId'})!==fuji){walletNotice='wrongNetwork';return;}
    }
    const [now]=await provider.request({method:'eth_accounts'});
    if(!accountOK(now)||now.toLowerCase()!==authorized.toLowerCase()||await provider.request({method:'eth_chainId'})!==fuji)throw new Error('account changed');
    try{walletVoted=await hasVoted(provider,config,now.toLowerCase());}
    catch{walletNotice='checkVoteFailed';return;}
    walletAccount=now.toLowerCase();walletProvider=provider;walletNotice=walletVoted?'alreadyVoted':'';return;
  }
  if(what!=='send'||!walletAccount||!walletProvider||![0,1,2].includes(choice)||walletPending)return;
  const selected=choice,account=walletAccount,provider=walletProvider;
  const [now]=await provider.request({method:'eth_accounts'});
  if(!accountOK(now)||now.toLowerCase()!==account||await provider.request({method:'eth_chainId'})!==fuji){
    walletAccount=null;walletProvider=null;walletNotice='accountChanged';return;
  }
  try{walletVoted=await hasVoted(provider,config,account);}
  catch{walletNotice='checkVoteFailed';return;}
  if(walletVoted){walletNotice='alreadyVoted';return;}
  const amount=await provider.request({method:'eth_getBalance',params:[account,'latest']});
  if(typeof amount!=='string'||!/^0x[0-9a-f]{1,64}$/i.test(amount)){walletNotice='rpcUnavailable';return;}
  if(BigInt(amount)===0n){walletNotice='noGas';return;}
  const [beforeSend]=await provider.request({method:'eth_accounts'});
  if(!accountOK(beforeSend)||beforeSend.toLowerCase()!==account||await provider.request({method:'eth_chainId'})!==fuji){
   walletAccount=null;walletProvider=null;walletNotice='accountChanged';return;
  }
  requested=true;walletUncertain=true;storePublic();
  const result=await provider.request({method:'eth_sendTransaction',params:[{
    from:account,to:config.address,data:walletSelector+'0'.repeat(64)+selected.toString(16).padStart(64,'0'),value:'0x0'
  }]});
  const hash=typeof result==='string'?result.toLowerCase():'';
  if(!validHash.test(hash)||/^0x0{64}$/.test(hash))throw new Error('unknown transaction');
  walletPending={hash,account,choice:selected,contract:config.address};walletUncertain=false;storePublic();walletNotice='pending';
  await verifyWallet();
 }catch(error){
  const kind=walletError(error);
  if(requested&&!walletPending&&!['walletDenied','noGas','wrongNetwork'].includes(kind)){
   if(walletProvider&&walletAccount){try{
    walletVoted=await walletProvider.request({method:'eth_chainId'})===fuji&&await hasVoted(walletProvider,config,walletAccount);
   }catch{}}
   if(walletVoted)walletNotice='alreadyVoted';
   else {walletUncertain=true;walletNotice='unsettled';}
  }else{
   if(requested&&!walletPending){walletUncertain=false;storePublic();}
   walletNotice=kind;
  }
 }
 finally{
  walletBusy=false;
  if(dialog.open){paintPanel();if(what!=='connect'&&walletProof&&mode==='wallet')panel.querySelector('[data-ui="wallet-receipt"]')?.focus({preventScroll:true});}
 }
}
if(typeof document!=='undefined'){
 const observer=new MutationObserver(()=>{mount();if(host)observer.disconnect();});
 observer.observe(document.getElementById('root'),{subtree:true,childList:true});mount();if(host)observer.disconnect();
}
