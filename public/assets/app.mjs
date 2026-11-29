const dialog=document.querySelector('dialog'), panel=document.querySelector('#panel');
const labels=['Alimentos','Agua','Abrigo'];
const actions=['Simular voto','Simular derivación','Simular aceptación','Volver a ensayar'];
const help=['Selecciona una prioridad para el sector.', 'La junta de vecinos toma la prioridad votada y le pide a la fundación que se haga cargo.', 'La fundación confirma que toma la solicitud. La entrega todavía no se ha hecho.', 'Ensayo completo. No se envió ninguna transacción.'];
let zone=0,step=0,choice=null,opener;
function el(tag,text,cls){const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;}
function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
function draw(focus=false){
 const header=el('div',null,'dialog-top'),close=button('×',()=>dialog.close());
 close.setAttribute('aria-label','Cerrar');header.append(el('span',zone?'Sector Interior':'Sector Costero'),close);
 const title=el('h2',zone?'Zona no habilitada':'¿Qué necesita este sector?');title.id='panel-title';
 panel.replaceChildren(header,title);
 if(zone){panel.append(el('p','El residente ficticio no está habilitado para votar en este sector.'));return;}
 panel.append(el('p','Simulación · no envía transacciones','sub'));
 if(!step){
  const group=el('div',null,'choices');group.setAttribute('role','group');group.setAttribute('aria-label','Prioridad');
  labels.forEach((label,i)=>{const b=button(label,()=>{choice=i;draw();panel.querySelectorAll('.choices button')[i]?.focus();});b.setAttribute('aria-pressed',String(choice===i));group.append(b);});
  panel.append(group);
 }else panel.append(el('p','Prioridad: '+labels[choice]));
 const state=el('p',(step<3?(step+1)+' / 3 · ':'')+help[step],step===3?'done':'sub');
 state.setAttribute('role','status');panel.append(state);
 const next=button(actions[step],()=>{if(step===3){step=0;choice=null;}else if(choice!==null)step++;draw(true);},'primary');
 next.disabled=choice===null;panel.append(next);
 const link=el('a','Ver un ejemplo real en Snowtrace');link.href='#evidencia';link.addEventListener('click',()=>dialog.close());panel.append(link);
 if(focus){if(next.disabled)panel.querySelector('.choices button')?.focus();else next.focus();}
}
document.querySelectorAll('[data-zone]').forEach(pin=>pin.addEventListener('click',()=>{opener=pin;zone=Number(pin.dataset.zone);step=0;choice=null;draw();dialog.showModal();}));
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
