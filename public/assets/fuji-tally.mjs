const $=id=>document.getElementById(id);
const txt={
 es:{eyebrow:'RECUENTO DE VOTOS',title:'Así va la consulta',load:'Consultando los votos confirmados en Fuji…',error:'No pudimos leer Fuji ahora. Intenta actualizar; no estamos mostrando un recuento de cero.',stale:'No pudimos actualizar. Mostramos el último recuento disponible.',labels:['Alimentos','Agua potable','Abrigo'],vote:'voto',votes:'votos',block:'Bloque confirmado',update:'Actualizar recuento',total:'Votos de prueba confirmados'},
 en:{eyebrow:'VOTE COUNT',title:'Poll results',load:'Reading confirmed votes from Fuji…',error:'Could not read Fuji. Try refreshing; this is not a zero count.',stale:'Could not refresh. Showing the last available count.',labels:['Food','Drinking water','Warm clothing'],vote:'vote',votes:'votes',block:'Confirmed block',update:'Refresh tally',total:'Confirmed test votes'},
};
function node(tag,cls,str){
 const e=document.createElement(tag);if(cls)e.className=cls;if(str!==undefined)e.textContent=str;return e;
}
let state=null,failed=false,reading=false,host;
function paint(){
 if(!host)return;
 const isEn=document.documentElement.lang.startsWith('en'),c=txt[isEn?'en':'es'],nf=new Intl.NumberFormat(isEn?'en-US':'es-CL');
 const panel=node('div','panel results');panel.setAttribute('aria-labelledby','results-panel-heading');
 const title=node('h3',null,c.title);title.id='results-panel-heading';
 panel.append(node('span','kicker',c.eyebrow),title);
 const stateText=node('p','fuji-tally-meta',state?c.total+' · Avalanche Fuji':failed?c.error:c.load);
 stateText.setAttribute('role','status');panel.append(stateText);
 if(state){
   const list=node('ul','chart'),total=state.counts.reduce((a,b)=>a+b,0);
   for(const [i,count] of state.counts.entries()){
     const li=node('li'),row=node('div','chart-row');
     row.append(node('span',null,c.labels[i]),node('strong',null,nf.format(count)+' '+(count===1?c.vote:c.votes)));
     const bar=node('progress','fuji-tally-bar');bar.max=Math.max(1,total);bar.value=count;bar.setAttribute('aria-hidden','true');
     li.append(row,bar);list.append(li);
   }
   const block=node('a','chapter-link',c.block+' #'+nf.format(state.block));
   block.href='https://testnet.snowtrace.io/block/'+state.block;block.target='_blank';block.rel='noopener noreferrer';
   panel.append(list,block);
   if(failed){const status=node('p','fuji-tally-meta',c.stale);status.setAttribute('role','status');panel.append(status);}
 }
 const refresh=node('button','fuji-tally-refresh',c.update);refresh.type='button';refresh.disabled=reading;
 refresh.addEventListener('click',()=>void load(true));
 const restore=document.activeElement?.classList.contains('fuji-tally-refresh');panel.append(refresh);
 host.replaceChildren(panel);if(restore&&!refresh.disabled)refresh.focus({preventScroll:true});
}
async function load(manual=false){
 if(reading)return;
 reading=true;const button=host?.querySelector('.fuji-tally-refresh');if(button)button.setAttribute('aria-busy','true');
 try{
   const reply=await fetch('/api/fuji-tally',{redirect:'error',signal:AbortSignal.timeout(24000),headers:{Accept:'application/json'}});
   if(!reply.ok)throw Error();
   const data=await reply.json();
   if(data.network!=='fuji'||!Number.isSafeInteger(data.block)||data.block<=0||!Array.isArray(data.counts)||data.counts.length!==3||!data.counts.every(x=>Number.isSafeInteger(x)&&x>=0))throw Error();
   state=data;failed=data.stale===true;
 }catch{failed=true;}
 finally{reading=false;paint();if(manual)host?.querySelector('.fuji-tally-refresh')?.focus({preventScroll:true});}
}
function mount(){
 const found=$('fuji-tally-host');if(!found||host===found)return;host=found;paint();void load();
}
const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true});
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&host)void load();});
setInterval(()=>{if(!document.hidden&&host)void load();},20000);
mount();
