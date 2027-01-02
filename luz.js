/* P245 · Despacho «luz y vidrio» 1.0.0 (29/12/2026 · Sr. Vela). Solo presentación: no lee ni escribe datos por su cuenta. */
// Capa «luz y vidrio»: foto y luz de fondo, número protagonista en cada pestaña y selector de luz. No cambia la lógica de la app.
(function(){'use strict';
const H=document.documentElement,K=['manana','tarde','noche'],N=['Luz de mañana','Luz de tarde','Luz de noche'];
const D=['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1','M3 18h18M7 18a5 5 0 0 1 10 0M12 5v4M4 11l2 1M20 11l-2 1M8 22h8','M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10Z'];
const hora=()=>{const h=+new Intl.DateTimeFormat('es-ES',{hour:'numeric',hourCycle:'h23',timeZone:'Europe/Madrid'}).format(new Date());return h>=7&&h<14?'manana':h>=14&&h<20?'tarde':'noche'};let luz=hora(),mano=false;try{const g=sessionStorage.getItem('lz2');if(K.includes(g)){luz=g;mano=true}}catch(e){}
function pon(k,m){luz=k;if(m){mano=true;try{sessionStorage.setItem('lz2',k)}catch(e){}}const kf=claro?'manana':'noche';K.forEach(x=>H.classList.toggle('lz-'+x,x===kf));document.querySelectorAll('iframe').forEach(f=>{try{f.contentWindow.__luz&&f.contentWindow.__luz(k)}catch(e){}});document.querySelectorAll('.lz-luces button').forEach((b,i)=>b.setAttribute('aria-pressed',K[i]===k))}
window.__luz=pon;
let claro=false;try{claro=localStorage.getItem('lz.claro')==='1'}catch(e){}
const SOL='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1"/></svg>',LUNA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10Z"/></svg>';
function tema(v,g){claro=!!v;if(g)try{localStorage.setItem('lz.claro',claro?'1':'0')}catch(e){}H.classList.toggle('lz-claro',claro);pon(luz);document.querySelectorAll('iframe').forEach(f=>{try{f.contentWindow.__tema&&f.contentWindow.__tema(claro)}catch(e){}});const b=document.querySelector('.lz-tema');if(b){b.innerHTML=claro?LUNA:SOL;const t=claro?'Pasar a modo oscuro':'Pasar a modo claro';b.title=t;b.setAttribute('aria-label',t)}}
window.__tema=tema;H.setAttribute('data-theme','dark');new MutationObserver(()=>{if(H.getAttribute('data-theme')!=='dark')H.setAttribute('data-theme','dark')}).observe(H,{attributes:true,attributeFilter:['data-theme']});
const main=document.getElementById('v6main')||null;
if(!document.getElementById('appView')){tema(claro);const mv=()=>{if(!matchMedia('(max-width:760px)').matches)return;document.querySelectorAll('input[placeholder*="(tecla"]').forEach(i=>i.placeholder=i.placeholder.replace(/\s*\(tecla.*$/,''));document.querySelectorAll('.modes button.active:not([data-lzv])').forEach(b=>{document.querySelectorAll('[data-lzv]').forEach(x=>delete x.dataset.lzv);b.dataset.lzv=1;const p=b.parentElement;p.scrollLeft=b.offsetLeft-p.offsetLeft-p.clientWidth/2+b.offsetWidth/2})};new MutationObserver(mv).observe(document.body,{childList:true,subtree:true});mv();return}
H.classList.add('lz-raiz');
const f=document.createElement('div');f.id='lz';f.setAttribute('aria-hidden','true');f.innerHTML='<i class="velo"></i>';document.body.prepend(f);
const $=(q,e)=>(e||document).querySelector(q),tx=(q,e)=>{const x=$(q,e);return x?x.textContent.trim():''};
const num=k=>+(tx('.k-navbtn[data-go6='+k+'] .k-num')||0);
const pl=(n,a,b)=>n===1?a:b;
const U={};const ult=k=>U[k]||null;
const abre=a=>{const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.v6a=a;document.getElementById('v6cont').append(b);b.click();b.remove()};
function bolsas(){window.DP13.go('team');let n=0;const i=setInterval(()=>{try{const w=document.getElementById('equipoFrame').contentWindow,b=w.document.querySelector('#nav [data-v=material]');if(b){b.click();clearInterval(i);setTimeout(()=>{const c=w.document.querySelector("#nav [data-v=material]");if(c)c.scrollIntoView({inline:"center",block:"nearest"})},300)}}catch(e){}if(++n>40)clearInterval(i)},250)}
window.__bolsas=bolsas;
function cab(k){if(k==='sales')return null;
 if(k==='super'){const h=$('#v6pages .k-sup-hero h2');if(h&&!h.querySelector('.lz-n')){const m=h.textContent.match(/^(\d+)\s+(.*)$/);if(m){h.textContent=' '+m[2];const n=document.createElement('span');n.className='lz-n';n.textContent=m[1];h.prepend(n)}}return null}
 if(k==='staff'){const n=num(k),W=window.DP13||{},e=W.fichajesLeidos?W.fichajesLeidos():2;if(!e)return['—','Los fichajes de hoy están sin leer.'+(W.hayAyer&&W.hayAyer()?' Abajo tienes la jornada de ayer.':'')];if(e===1&&!n)return[0,'fichajes por revisar en los equipos leídos. Falta algún equipo por leer.'];return[n,n?pl(n,'fichaje','fichajes')+' por revisar hoy.':'fichajes por revisar. Todo en orden.']}
 if(k==='personal'){const h=[...document.querySelectorAll('#appView .shead')].find(x=>/30 días/.test(x.textContent)&&x.offsetWidth),m=h&&h.textContent.match(/días\s*(\d+)/);return m?[m[1],pl(+m[1],'vencimiento','vencimientos')+' en los próximos 30 días.']:ult(k)}
 if(k==='field'){const g=[...document.querySelectorAll('#v6pages .k-operation4 tbody tr')].find(r=>/^\s*Golf/.test(r.textContent));if(g){const c=[...g.querySelectorAll('td')].map(x=>x.textContent.trim());if(c.length===3&&c.every(x=>/^\d+$/.test(x))&&+c[1]+ +c[2]===+c[0])return[c[2],'jugadores por salir. '+c[1]+' de '+c[0]+' con la hora ya pasada.']}const u=[...document.querySelectorAll('#v6pages .k-operation4 strong')].find(x=>/^[\d.]+$/.test(x.textContent.trim())&&x.nextElementSibling);if(!u)return ult(k);const a=tx('#v6pages .k-operation4 .k-active')||'Reservas';return[u.textContent.trim(),(/7/.test(a)?'reservas en 7 días':a.toLowerCase()+' de hoy')+'. '+u.nextElementSibling.textContent.trim()+'.']}
 if(k==='tournaments'){try{const d=document.getElementById('cngEventosFrame').contentDocument,t=d.body.innerText,s=(d.querySelector('.tabs button.on,.tabs button[aria-pressed=true]')||{}).textContent||'';let m;
  if(/Avisos/.test(s))return(m=t.match(/Todos\s*(\d+)/))?[m[1],'avisos del calendario por revisar.']:ult(k);
  if(/Planif/.test(s))return(m=t.match(/(\d+) de (\d+) días posibles/))?[m[1],'de '+m[2]+' días posibles están libres.']:ult(k);
  if(/Finanzas/.test(s))return(m=t.match(/Ingresos\s+([\d.]+ €)/))?[m[1],'de ingresos sin IVA en el periodo elegido.']:ult(k);
  if(/Informes/.test(s))return(m=t.match(/(\d+) eventos en (\d{4})/))?[m[1],'eventos en '+m[2]+'.']:ult(k);
  const q=t.match(/(\d+)\s*\/\s*(\d+)\s*jugadores/),hoyT=d.querySelector('.vlayout h3,.vlayout .vhoy b');if(q&&/Hoy, /.test(t)){const z=t.match(/· Hoy\s*\n+\s*([^\n]+)/i);if(z)return[q[1],'de '+q[2]+' plazas ocupadas hoy en '+z[1].trim()+'.']}m=(d.querySelector('.vflex.right,#chips')||d.body).innerText.match(/(\d+) (eventos?)/);const l=d.getElementById('lbl');return m&&l?[m[1],pl(+m[1],'evento','eventos')+' en la vista: '+l.textContent.trim().toLowerCase()+'.']:ult(k)}catch(e){return ult(k)}}
 if(k==='team'){try{const d=document.getElementById('equipoFrame').contentDocument,v=(d.querySelector('#nav [aria-current]')||{dataset:{}}).dataset.v,t=d.getElementById('main').innerText;let m;
  if(v==='material'&&(m=t.match(/(\d+) bolsas? listas?/)))return[m[1],'de '+Math.max(+m[1],d.querySelectorAll('.bolsa').length)+' bolsas de alquiler están listas. Pulsa una para ver su ficha.'];
  if(v==='escuela'&&(m=t.match(/En espera\s*(\d+)/)))return[m[1],pl(+m[1],'solicitud','solicitudes')+' en la lista de espera de la Escuela.'];
  if(v==='documentos'&&(m=t.match(/Todos\s*(\d+)/)))return[m[1],'documentos vigentes.'];
  if(v==='clientes'){const n=d.querySelectorAll('#main article').length;return[n,pl(n,'incidencia anotada','incidencias anotadas')+' con clientes.']}
  if(v==='campo'){const L=[...d.querySelectorAll('.labf .lab')],n=L.length;if(n)return[n,'labores de campo en la semana.']}}catch(e){}}
 if(k==='tasks'){const n=num('tasks');return[n,pl(n,'asunto espera','asuntos esperan')+' tu decisión.']}
 if(k==='requests'){const n=num(k),a=[...document.querySelectorAll('.pet .r')].map(x=>x.textContent).join(' ');return[n,pl(n,'petición pendiente','peticiones pendientes')+' en el equipo.']}
 if(k==='mail'){const n=num(k);return[n,pl(n,'mensaje espera','mensajes esperan')+' tu respuesta.']}
 if(k==='agenda'){const n=document.querySelectorAll('#v6pages .k-slot').length;return n||$('#v6pages .k-v13agenda')?[n,pl(n,'cita','citas')+' en el día elegido.']:null}
 if(k==='team'){const n=num(k);return[n,pl(n,'cosa del equipo espera','cosas del equipo esperan')+' tu respuesta.']}
 if(k==='audit'){const n=num(k);return[n,pl(n,'caso','casos')+' de Caddy Master por revisar.']}
 return null}
// P254 · recuadros de apoyo: cifras que Despacho ya tiene leídas; si falta el dato, el recuadro no sale.
function recs(k,v){try{const D=window.DP10,S=D.state;
 if(k==='tasks'){const L=window.DP13.prioridades(),d=L.map(p=>{const it=S.items.find(x=>x.id===(p.id||(p.it||{}).id));return it?D.daysUntil(it.fecha_limite):null}).filter(x=>x!==null);if(L.length!==+v[0]||!L.length)return[];return[[d.filter(x=>x<0).length,'Con el plazo vencido',1],[d.filter(x=>x===0).length,'Vencen hoy'],[d.filter(x=>x>0&&x<=7).length,'Próximos 7 días']]}
 if(k==='mail'){const r=S.revision,P=r&&Array.isArray(r.pendientes_equipo)?r.pendientes_equipo:null;if(!P)return[];const m=(DP10.miCorreo()||[]).map(x=>x.p);return[[m.filter(p=>typeof p.dias==='number'&&p.dias>=2).length,'Con 2 días o más',1],[P.filter(p=>p.bandeja!=='Sergio').length,'Clientes y equipo']]}
 if(k==='agenda'){const n=i=>{const d=D.today();d.setDate(d.getDate()+i);return D.eventsOn(D.ymd(d))},s=new Set();for(let i=0;i<7;i++)n(i).forEach(e=>s.add(e.id));return[[n(0).length,'Hoy'],[n(1).length,'Mañana'],[s.size,'Próximos 7 días']]}
 if(k==='field'){const R=[...document.querySelectorAll('#v6pages .k-operation4 tbody tr')].map(r=>[...r.querySelectorAll('th,td')].map(x=>x.textContent.trim()));return R.filter(r=>!/^Golf/.test(r[0])&&/^\d+$/.test(r[r.length-1])).slice(0,3).map(r=>[r[r.length-1],r[0]+' por empezar'])}
}catch(e){}return[]}
const TIT={field:'Campo',staff:'Fichajes',tournaments:'Torneos',team:'Equipo',audit:'Auditoría',agenda:'Agenda',requests:'Peticiones',super:'Supervisor',personal:'Personal'};
let antes='';
function marco(k){const f=document.getElementById(k==='team'?'equipoFrame':'cngEventosFrame');if(!f)return false;let ok=false;try{const d=f.contentDocument;ok=!!d&&!!d.querySelector(k==='team'?'#main .cab,#main h1':'.vlayout,.tabs')&&d.body.innerText.length>200}catch(e){ok=true}f.classList.toggle('lz-carga',!ok);return ok}
// Comparación de ventas: solo con dos lecturas guardadas (tabla ventas_historico); si no hay, no se enseña.
function compara(){try{const d=window.DP10.state.vivo.datos,c=d.comparativa&&d.comparativa.ventas,h=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());if(!c||d.fecha!==h||!(c.semana_pasada>0)||typeof c.actual!=='number')return null;return Math.round((c.actual/c.semana_pasada-1)*100)}catch(e){return null}}
function plega(){const m=$('#v6main');if(m)H.classList.toggle('lz-baja',m.scrollTop>72||H.classList.contains('lz-lleno'))}
// P249 · móvil: al bajar se esconden la barra de iconos y las pestañas de Torneos; al subir vuelven.
const MV=matchMedia('(max-width:760px)'),YA=new WeakMap();let calla=0;
function repone(){H.classList.remove('lz-sinbarra','lz-lleno');['cngEventosFrame','equipoFrame'].forEach(i=>{try{document.getElementById(i).contentDocument.documentElement.classList.remove('lz-sube')}catch(e){}});plega()}
function desliza(el,doc){if(!MV.matches)return;const y=el.scrollTop,x=el.scrollHeight-el.clientHeight,a=YA.has(el)?YA.get(el):0;
 if(Date.now()<calla){YA.set(el,y);return}
 if(y>32&&Math.abs(y-a)<8)return;YA.set(el,y);if(y>=x-2&&y>32)return;
 const baja=y>32&&y>a,lleno=H.classList.contains('lz-lleno');H.classList.toggle('lz-sinbarra',baja);
 if(doc){doc.documentElement.classList.toggle('lz-sube',baja);if(baja&&!lleno&&x>400){calla=Date.now()+350;H.classList.add('lz-lleno');plega()}else if(y<=8&&lleno){calla=Date.now()+350;H.classList.remove('lz-lleno');plega()}}}
function oye(f){try{const d=f.contentDocument;if(!d||d.__lzOye)return;d.__lzOye=1;d.addEventListener('scroll',e=>{const t=e.target===d?d.scrollingElement:e.target;if(t&&(t===d.scrollingElement||t.id==='cuerpo'))desliza(t,d)},{capture:true,passive:true});d.querySelectorAll('iframe').forEach(oye2=>{oye2.addEventListener('load',()=>oye(oye2));oye(oye2)})}catch(e){}}
MV.addEventListener('change',()=>{if(!MV.matches)repone()});
function menus(){
 document.querySelectorAll('.v10dec .v10acts:not([data-lz])').forEach(a=>{a.dataset.lz=1;const B=[...a.children];if(B.length<5)return;const r=document.createElement('span');r.className='lz-resto';B.slice(3).forEach(b=>r.append(b));const m=document.createElement('button');m.type='button';m.className='v10b lz-masb';m.textContent='···';m.setAttribute('aria-label','Más acciones: '+B.slice(3).map(b=>b.textContent.trim()).join(', '));m.title='Más acciones';m.setAttribute('aria-expanded','false');m.addEventListener('click',e=>{e.stopPropagation();a.classList.add('lz-abre');m.setAttribute('aria-expanded','true');r.querySelector('button').focus({preventScroll:true})});a.append(m,r)});
}
// Un asunto que ya está en el centro de decisiones no se repite debajo.
function repes(){const L=[...document.querySelectorAll('#pTuyo .firma[data-id]')];if(!L.length)return;const T=new Set([...document.querySelectorAll('#v10Dec .v10dec[data-id]')].map(h=>h.dataset.id));L.forEach(f=>f.classList.toggle('lz-dup',T.has(f.dataset.id)));const p=L[0].closest('section');if(p)p.classList.toggle('lz-dup',L.every(f=>f.classList.contains('lz-dup')))}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#btnTema');if(t){e.stopPropagation();e.preventDefault();tema(!claro,1)}},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.lz-sig .ir');if(!b)return;const c=document.getElementById('chCerrar');if(matchMedia('(max-width:1100px)').matches&&c)c.click();if(b.dataset.go)window.DP13.go(b.dataset.go);else if(b.dataset.v6)abre(b.dataset.v6);else bolsas()});
function muelle(k){const b=$('.k-dock [data-v6a=more]');if(!b)return;const t=[...b.childNodes].find(n=>n.nodeType===3),x=TIT[k]||'Más';if(t&&t.textContent!==x){t.textContent=x;b.setAttribute('aria-label',TIT[k]?'Más secciones. Estás en '+x:'Más secciones');b.classList.toggle('lz-aqui',!!TIT[k]);const s=$('svg',b);if(s){if(!b._s)b._s=s.innerHTML;const n=$('.k-navbtn[data-go6='+k+'] svg');s.innerHTML=TIT[k]&&n?n.innerHTML:b._s}}}
function pinta(){
 const kk=H.getAttribute('data-v6page');if(kk&&kk!==antes){antes=kk;repone();H.classList.remove('lz-entra');void H.offsetWidth;H.classList.add('lz-entra');setTimeout(()=>H.classList.remove('lz-entra'),400);plega()}
 if(kk){menus();muelle(kk);repes()}
 const k=H.getAttribute('data-v6page');if(!k)return;
 const w=$('.v13wrap');if(!w)return;
 const ac=$('#v6head .k-actions');
 const t=$('#v6head [data-v6a=theme]');
 if(t&&!$('.lz-tema',ac)){t.hidden=true;t.style.display='none';
  const q=document.createElement('button');q.type='button';q.className='lz-tema';q.addEventListener('click',e=>{e.stopPropagation();tema(!claro,1)});t.after(q);tema(claro)}
 let c=$('.lz-cab',w);const lee=k!=='tournaments'&&k!=='team'||marco(k);const v=lee?cab(k):['0',k==='team'?'Abriendo Equipo…':'Abriendo el calendario…'];if(v&&lee)U[k]=v;
 if(!v){if(c)c.remove()}else{if(!c){c=document.createElement('div');c.className='lz-cab';c.innerHTML='<div class="lz-pral"><b></b><p></p></div><div class="lz-recs"></div>';$('#v6head').after(c)}
  if($('b',c).textContent!==String(v[0]))$('b',c).textContent=v[0];if($('p',c).textContent!==v[1])$('p',c).textContent=v[1];{const R=lee?recs(k,v):[],z=JSON.stringify(R),e=$('.lz-recs',c);if(e.dataset.z!==z){e.dataset.z=z;e.replaceChildren(...R.map(r=>{const x=document.createElement('div'),n=document.createElement('b'),t=document.createElement('span');x.className='lz-rec'+(r[2]&&+r[0]?' lz-ojo':'');n.textContent=r[0];t.textContent=r[1];x.append(n,t);return x}))}c.classList.toggle('lz-con',R.length>0)}
  if(c.classList.contains('lz-espera')===lee)c.classList.toggle('lz-espera',!lee)}
 const h1=$('#v6head h1');if(h1){let i=$('.lz-mini',h1);const z=k==='home'?tx('#v6pages .k-unit5-sales strong').replace(/,\d\d(?=\s*€)/,'')+(/ayer/i.test(tx('#v6pages .k-unit5-sales'))?' ayer':' hoy'):v&&lee?v[0]+' '+v[1].split('.')[0]:'';if(!i&&z){i=document.createElement('span');i.className='lz-mini';h1.append(i)}if(i&&i.textContent!==z)i.textContent=z}
 enlaza();
 if(k==='home'){const h=$('#v6pages .k-hero');const s=$('#v6pages .k-unit5-sales');
  if(s){const ay=/ayer/i.test(tx('.top5',s)+' '+tx('.k-top5',s)+' '+tx('small',s)),c=ay?null:compara();let e=$('.lz-comp',s);const q=c===null?'':(c>0?'▲ ':c<0?'▼ ':'')+Math.abs(c)+' % frente a la semana pasada';if(c===null){if(e)e.remove()}else{if(!e){e=document.createElement('small');e.className='lz-comp';s.append(e)}if(e.textContent!==q)e.textContent=q;e.classList.toggle('lz-menos',c<0)}
}}
}
// Lo que en pantalla es una fila de cifras también se abre: alquileres -> las bolsas una a una; el resto -> su panel completo.
function enlaza(){
 document.querySelectorAll('#v6pages .k-operation4 tbody tr:not([data-lz])').forEach(tr=>{const t=tx('th',tr);tr.dataset.lz=1;const pal=/palos/i.test(t);if(/^\d|^(lun|mar|mié|jue|vie|sáb|dom)/i.test(t))return;tr.tabIndex=0;tr.setAttribute('role','button');tr.classList.add('lz-fila');const f=()=>pal?bolsas():abre('p:field');tr.addEventListener('click',f);tr.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();f()}});if(pal){const s=document.createElement('small');s.className='lz-ver';s.textContent='Ver las bolsas';$('th',tr).append(s)}});
 document.querySelectorAll('#v6layer section,#v6layer .k-sec7').forEach(s=>{const h=$('h3,h2,h4',s);if(h&&/^Alquileres de/.test(h.textContent)&&!$('.lz-bol',s)&&![...s.querySelectorAll('section,.k-sec7')].some(x=>x!==s)){const b=document.createElement('button');b.type='button';b.className='lz-boton lz-bol';b.textContent='Ver las bolsas de alquiler';b.addEventListener('click',bolsas);s.append(b)}})}
let r;new MutationObserver(()=>{cancelAnimationFrame(r);r=requestAnimationFrame(pinta)}).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{if(H.getAttribute('data-v6page')==='tournaments'||H.getAttribute('data-v6page')==='team')pinta()},500);
new MutationObserver(pinta).observe(H,{attributes:true,attributeFilter:['data-v6page']});
tema(claro);pinta();setInterval(()=>{if(!mano&&hora()!==luz)pon(hora())},6e4);
// Enlace directo a una pestaña: #torneos, #equipo, #bolsas…
const RUTA={inicio:'home',supervisor:'super',asuntos:'tasks',peticiones:'requests',correo:'mail',agenda:'agenda',campo:'field',fichajes:'staff',torneos:'tournaments',equipo:'team',auditoria:'audit',personal:'personal'};
function ruta(){const h=location.hash.slice(1);if(!h||!(h==='bolsas'||RUTA[h]))return;let n=0;const i=setInterval(()=>{if(window.DP13&&!document.getElementById('appView').hidden&&document.querySelector('.k-navbtn')){clearInterval(i);h==='bolsas'?bolsas():window.DP13.go(RUTA[h])}else if(++n>60)clearInterval(i)},200)}
ruta();addEventListener('hashchange',ruta);
document.addEventListener('scroll',e=>{if(e.target&&e.target.id==='v6main'){plega();desliza(e.target)}},{capture:true,passive:true});
addEventListener('load',()=>setTimeout(()=>['calendario-luz.css','equipo-luz.css','calendario-despacho.html','equipo-despacho.html'].forEach(h=>{const l=document.createElement('link');l.rel='prefetch';l.href=h;document.head.append(l)}),1500));
(function(){let n=0;const i=setInterval(()=>{const l=document.getElementById('lzs');if(!l)return clearInterval(i);if((document.querySelector('.k-top')&&$('.k-hero,.lz-cab'))||(document.getElementById('loginView')&&!document.getElementById('loginView').hidden)||++n>80){clearInterval(i);dispatchEvent(new Event('resize'));l.classList.add('fin');setTimeout(()=>l.remove(),400)}},100)})();
document.addEventListener('load',e=>{if(e.target.tagName==='IFRAME'){tema(claro);oye(e.target)}},true);
})();
