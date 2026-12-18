/* Calendario de eventos del CNG · eventos-cng 1.0.1 (16/12/2026).
   Torneos (hoja TORNEOS vía cal_compartido) + grupos de extranjeros, restaurante, cultura y ocio y otros eventos (cal_eventos).
   Lo que ve cada persona lo decide Supabase (cal_rol): Dirección todo y edita; Finanzas ve la economía; invitados solo lo público, sin importes.
   Sin datos embebidos, sin claves secretas, sin estilos ni scripts en línea (CSP) y sin modelos de IA.
   Importes: control de gestión, no contabilidad oficial; sin IVA; restaurante sin importes (subcontrata). */
(function () {
'use strict';

const T={torneo:{n:'Torneos',c:'var(--t-torneo)'},grupo:{n:'Grupos de extranjeros',c:'var(--t-grupo)'},rest:{n:'Restaurante',c:'var(--t-rest)'},ocio:{n:'Cultura y ocio',c:'var(--t-ocio)'},otro:{n:'Otros eventos',c:'var(--t-otro)'}};
const TK0=Object.keys(T);
const AP='Abierto · propio del CNG',AE='Abierto · de empresa externa',FE='Federativo',PV='Privado · cierra el campo',PO='Pool · entre amigos';
const SC='Sin clasificar';const MOD=[AP,AE,FE,PV,PO,SC];
const MC={[AP]:'#1d4f9c',[AE]:'#6f9de4',[FE]:'#9a7a3c',[PV]:'#7b3f98',[PO]:'#0f7c78',[SC]:'#8a94a3'};
const MS={[AP]:'Abiertos propios',[AE]:'Abiertos de empresas',[FE]:'Federativos',[PV]:'Privados',[PO]:'Pools',[SC]:'Sin clasificar'};
const FIN=['torneo','grupo','ocio','otro'];
const M=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const now=new Date(),TK=now.getFullYear()+'-'+p2(now.getMonth()+1)+'-'+p2(now.getDate());
const key=(y,m,d)=>y+'-'+p2(m+1)+'-'+p2(d);
const fd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const wd=k=>fd(k).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
const sd=k=>fd(k).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
const eur=n=>(n<0?'−':'')+String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €';
const pct=(a,b)=>b>0?Math.round((a-b)/b*100):null;
const sg=p=>p===null?'—':(p>=0?'+':'−')+Math.abs(p)+' %';
const sum=a=>a.reduce((s,x)=>s+x[2],0);
const GD='GolfDirecto · automático',MA='Apunte manual';
const MODK={AP,AE,FE,PV,PO,SC},KMOD=Object.fromEntries(Object.entries(MODK).map(([k,v])=>[v,k]));
const TIPO={grupo:'grupo',restaurante:'rest',ocio:'ocio',otro:'otro'},TIPO_DB={grupo:'grupo',rest:'restaurante',ocio:'ocio',otro:'otro'};
const ESTADO={propuesta:'Propuesta',programado:'Programado',programada:'Programada',confirmado:'Confirmado',completo:'Completo',cancelado:'Cancelado',cancelada:'Cancelada',celebrado:'Celebrado'};
/* Modalidad provisional a partir del código de la hoja TORNEOS (pendiente de la reclasificación de Dirección). Se puede cambiar por torneo. */
const modDe=c=>{const k=String(c.codigo||'').toUpperCase(),cat=String(c.categoria||'').toUpperCase();return k==='F'?FE:(k==='PO'||cat==='POOL')?PO:k==='PR'?PV:k==='P'?AP:k==='A'?AE:SC};
let E=[],ROL=null,ECO=false,EDIT=false,LOADED=null,LOADERR='',BUSY=false;
const cents=v=>Number.isSafeInteger(v)?v/100:0;
function build(comp,ev){
 const cu=new Map((ev.cuentas||[]).map(c=>[c.origen+':'+c.ref,c]));
 const ap=new Map();(ev.apuntes||[]).forEach(a=>{const k=a.origen+':'+a.ref;if(!ap.has(k))ap.set(k,[]);ap.get(k).push(a)});
 const ecoOf=(k,extra)=>{const c=cu.get(k),l=ap.get(k)||[];const i=l.filter(a=>a.clase==='ingreso').map(a=>[a.concepto,MA+(a.nota?' · '+a.nota:''),cents(a.importe_cents),a.id]),g=l.filter(a=>a.clase==='gasto').map(a=>[a.concepto,MA+(a.nota?' · '+a.nota:''),cents(a.importe_cents),a.id]);
  if(extra)i.unshift(extra);return{i,g,pres:{i:c?cents(c.presupuesto_ingresos_cents):0,g:c?cents(c.presupuesto_gastos_cents):0},hasPres:!!(c&&(c.presupuesto_ingresos_cents||c.presupuesto_gastos_cents)),trk:!!(c||l.length||extra)}};
 const out=[];
 (comp.fichas||[]).forEach(c=>{if(!c||!c.id||!/^\d{4}-\d{2}-\d{2}$/.test(c.fecha_inicio||''))return;const k='competicion:'+c.id,cc=cu.get(k)||{};
  const gd=c.economico&&c.economico.golfdirecto_captura_parcial,gl=gd&&gd.currency==='EUR'&&Number.isSafeInteger(gd.paid_amount_cents)&&gd.paid_amount_cents>0?['Inscripciones cobradas en GolfDirecto',GD,gd.paid_amount_cents/100,null]:null;
  const eco=ECO?ecoOf(k,gl):{i:[],g:[],pres:{i:0,g:0},none:1,hidden:1};const est=String(c.estado||'').toLowerCase();
  out.push({id:'c:'+c.id,src:'competicion',ref:c.id,t:'torneo',n:c.nombre_oficial||c.nombre||'Competición',a:c.fecha_inicio,b:c.fecha_fin&&c.fecha_fin>=c.fecha_inicio?c.fecha_fin:c.fecha_inicio,h:c.salida||'',l:'',
   sub:cc.modalidad&&MODK[cc.modalidad]?MODK[cc.modalidad]:modDe(c),modProv:!cc.modalidad,codigo:c.codigo||'',pub:1,est:ESTADO[est]||(est?est[0].toUpperCase()+est.slice(1):'Sin estado'),can:/^cancelad/.test(est),
   resp:c.responsable||'',cupo:c.cupo?c.cupo+' plazas':'',cap:c.cupo||undefined,jug:Number.isInteger(cc.jugadores)?cc.jugadores:undefined,cerr:!!cc.cerrada,eco,enlaces:c.enlaces||{}})});
 (ev.eventos||[]).forEach(x=>{const t=TIPO[x.tipo];if(!t||!/^\d{4}-\d{2}-\d{2}$/.test(x.fecha_inicio||''))return;const k='evento:'+x.id,cc=cu.get(k)||{};
  const eco=!ECO?{i:[],g:[],pres:{i:0,g:0},none:1,hidden:1}:t==='rest'?{i:[],g:[],pres:{i:0,g:0},none:1}:ecoOf(k,null);
  out.push({id:'e:'+x.id,src:'evento',ref:x.id,t,n:x.nombre,a:x.fecha_inicio,b:x.fecha_fin&&x.fecha_fin>=x.fecha_inicio?x.fecha_fin:x.fecha_inicio,h:x.hora_inicio||'',l:x.lugar||'',
   sub:x.subtipo||(t==='grupo'?'Grupo':''),pais:x.pais||'',pub:x.publico?1:0,est:ESTADO[x.estado]||'Programado',estado:x.estado,can:x.estado==='cancelado',resp:x.responsable||'',
   cupo:x.cupo?x.cupo+(t==='grupo'?' jugadores':' plazas'):'',cupoN:x.cupo,cap:x.cupo||undefined,pax:t==='rest'?x.asistentes:undefined,asis:t!=='rest'&&t!=='grupo'?x.asistentes:undefined,jug:t==='grupo'?x.asistentes:undefined,asisN:x.asistentes,
   cerr:!!cc.cerrada,eco,desc:x.descripcion||'',enlace:x.enlace||'',notas:x.notas_internas||'',raw:x})});
 return out}
async function load(){const api=window.CNGCalendarioCompartido;if(!api||!api.sb||BUSY)return;BUSY=true;LOADERR='';
 try{const [a,b]=await Promise.all([api.sb.rpc('cal_compartido'),api.sb.rpc('cal_eventos')]);
  if(a.error||b.error){const e=a.error||b.error;throw Error(e.code==='42501'?'Tu usuario no está autorizado para ver el calendario. Pide acceso a Dirección Deportiva.':'No se ha podido leer el calendario ('+(e.message||'error')+').')}
  const c=a.data,d=b.data;
  if(!c||!Array.isArray(c.fichas)||!c.recuento||c.recuento.fichas!==c.fichas.length)throw Error('Lectura incompleta de las competiciones: no se muestra como completa.');
  if(!d||!Array.isArray(d.eventos)||!Array.isArray(d.cuentas)||!Array.isArray(d.apuntes)||!d.recuento||d.recuento.eventos!==d.eventos.length||d.recuento.apuntes!==d.apuntes.length||d.recuento.cuentas!==d.cuentas.length)throw Error('Lectura incompleta de los eventos: no se muestra como completa.');
  ROL=d.rol;ECO=d.economia===true&&(ROL==='direccion'||ROL==='finanzas');EDIT=ROL==='direccion';E=build(c,d);LOADED=new Date()}
 catch(err){LOADERR=err&&err.message?err.message:'No se ha podido leer el calendario.'}
 BUSY=false;document.body.classList.toggle('eco',ECO);document.body.classList.toggle('edit',EDIT);if(!ECO&&st.tab!=='cal'){st.tab='cal';history.replaceState(null,'','#'+st.v)}draw()}
const ym=e=>e.a.slice(0,7);
let st={tab:'cal',v:'mes',y:now.getFullYear(),m:now.getMonth(),on:Object.fromEntries(TK0.map(k=>[k,true])),q:'',pub:'',mod:'',sel:null,sheet:false,rt:'torneos',rtm:'',rm:now.getMonth(),ry:now.getFullYear(),iq:'',io:'fecha'};
try{const s=JSON.parse(localStorage.getItem('cng-eventos')||'{}');if(s.on)st.on={...st.on,...s.on};if(s.v)st.v=s.v}catch(e){}
/* V13 (P224): en el móvil la vista por defecto es Agenda (lista legible); se recuerda aparte la elegida en el móvil. */
const MOVIL=window.matchMedia&&matchMedia('(max-width:600px)').matches;
if(MOVIL){try{const m=localStorage.getItem('cng-eventos-movil');st.v=m==='mes'||m==='ano'||m==='agenda'?m:'agenda'}catch(e){st.v='agenda'}}
const routes={ano:['cal','ano'],mes:['cal','mes'],agenda:['cal','agenda'],finanzas:['fin'],informes:['inf']};
function route(){const h=routes[location.hash.slice(1)];if(h){st.tab=h[0];if(h[1])st.v=h[1]}}route();
const save=()=>{try{const prev=JSON.parse(localStorage.getItem('cng-eventos')||'{}');localStorage.setItem('cng-eventos',JSON.stringify({on:st.on,v:MOVIL?(prev.v||'mes'):st.v}));if(MOVIL)localStorage.setItem('cng-eventos-movil',st.v)}catch(e){}};
const vis=e=>st.on[e.t]&&(!st.q||(e.n+' '+e.l+' '+(e.sub||'')).toLowerCase().includes(st.q))&&(!st.pub||(st.pub==='pub'?e.pub:!e.pub))&&(!st.mod||e.t!=='torneo'||e.sub===st.mod||(st.mod==='ab'&&(e.sub===AP||e.sub===AE)));
const on=k=>E.filter(e=>vis(e)&&e.a<=k&&e.b>=k).sort((x,y)=>(y.b>y.a)-(x.b>x.a)||TK0.indexOf(x.t)-TK0.indexOf(y.t)||x.h.localeCompare(y.h));
const kind=e=>'<span class="kind" data-st="--c:'+T[e.t].c+'"><i></i>'+esc(T[e.t].n)+(e.t==='torneo'?' · '+esc(e.sub):'')+'</span>';
const live=e=>!e.can;
const agg=L0=>{const list=L0.filter(e=>!e.eco.none);const I=list.reduce((s,e)=>s+sum(e.eco.i),0),G=list.reduce((s,e)=>s+sum(e.eco.g),0);return{n:list.length,I,G,R:I-G,prev:list.filter(e=>e.a>TK).reduce((s,e)=>s+sum(e.eco.i),0)}};
const inYear=(y,ty)=>E.filter(e=>live(e)&&e.a.startsWith(y+'-')&&ty.includes(e.t));
const inMonth=(y,m,ty)=>E.filter(e=>live(e)&&ym(e)===y+'-'+p2(m+1)&&ty.includes(e.t));
const onTypes=()=>TK0.filter(k=>st.on[k]);
function chips(){const c=k=>E.filter(e=>e.t===k&&e.a.slice(0,4)==String(st.y)).length;
 $('chips').innerHTML=TK0.map(k=>'<button class="chip" data-t="'+k+'" aria-pressed="'+st.on[k]+'" data-st="--c:'+T[k].c+'"><i></i>'+T[k].n+' <span>'+c(k)+'</span></button>').join('')+
 ''}
function next(){const n=E.filter(e=>vis(e)&&e.b>=TK).sort((x,y)=>x.a.localeCompare(y.a)).slice(0,10);return '<p class="lbl">Hoy y próximos</p><div class="next">'+n.map(e=>'<button data-o="'+e.id+'" data-st="--c:'+T[e.t].c+'"><small>'+esc(e.a<=TK?'En curso':sd(e.a))+(e.h?' · '+esc(e.h):'')+'</small><strong>'+esc(e.n)+'</strong></button>').join('')+'</div>'}
/* calendario */
function mes(){const f=new Date(st.y,st.m,1),off=(f.getDay()+6)%7,dim=new Date(st.y,st.m+1,0).getDate();let c=[];for(let i=0;i<42;i++){const d=new Date(st.y,st.m,1-off+i);c.push({k:key(d.getFullYear(),d.getMonth(),d.getDate()),d:d.getDate(),out:d.getMonth()!==st.m,dow:i%7})}if(off+dim<=35)c=c.slice(0,35);
 let html='';
 for(let w=0;w<c.length;w+=7){const wk=c.slice(w,w+7),a=wk[0].k,z=wk[6].k;
  const evs=E.filter(e=>vis(e)&&e.a<=z&&e.b>=a).sort((x,y)=>(x.a<a?a:x.a).localeCompare(y.a<a?a:y.a)||(y.b.localeCompare(x.b))||TK0.indexOf(x.t)-TK0.indexOf(y.t));
  const lanes=[],lane={};evs.forEach(e=>{const s=e.a<a?a:e.a,en=e.b>z?z:e.b;let l=0;while(lanes[l]&&lanes[l]>=s)l++;lanes[l]=en;lane[e.id]=l});
  html+=wk.map(x=>{const es=evs.filter(e=>e.a<=x.k&&e.b>=x.k);const shown=[];let extra=0;es.forEach(e=>{if(lane[e.id]<3)shown[lane[e.id]]=e;else extra++});
   let cells='';for(let l=0;l<Math.min(3,Math.max(0,...es.map(e=>lane[e.id]+1)));l++){const e=shown[l];if(!e){cells+='<div class="gap"></div>';continue}
    const s=e.a===x.k||x.dow===0,en=e.b===x.k||x.dow===6,cl=e.a===e.b||(s&&en)?'':s?' st':en?' en':' mid';
    cells+='<button class="ev'+cl+(e.can?' can':'')+'" data-o="'+e.id+'" data-st="--c:'+T[e.t].c+'" aria-current="'+(st.sel===e.id)+'" title="'+esc(e.n)+'">'+(s?'<em>'+esc(e.h)+'</em>':'')+esc(e.n)+'</button>'}
   return '<div class="'+(x.out?'out ':'')+(x.k===TK?'today':'')+'"><button class="dn" data-day="'+x.k+'" aria-label="'+esc(wd(x.k))+': '+es.length+' eventos">'+x.d+'</button>'+cells+(extra?'<button class="more" data-day="'+x.k+'">'+extra+' más</button>':'')+'</div>'}).join('')}
 return '<div class="wk">'+['lun','mar','mié','jue','vie','sáb','dom'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="grid">'+html+'</div>'}
function ano(){return '<div class="year">'+M.map((mn,m)=>{const off=(new Date(st.y,m,1).getDay()+6)%7,dim=new Date(st.y,m+1,0).getDate();const ev=E.filter(e=>vis(e)&&e.a<=key(st.y,m,dim)&&e.b>=key(st.y,m,1));const cnt=TK0.map(k=>[k,ev.filter(e=>e.t===k).length]).filter(x=>x[1]);
 let g=['L','M','X','J','V','S','D'].map(x=>'<b>'+x+'</b>').join('')+'<span></span>'.repeat(off);for(let d=1;d<=dim;d++){const k=key(st.y,m,d),es=on(k),ts=[...new Set(es.map(e=>e.t))];g+='<button class="'+(es.length?'has ':'')+(k===TK?'today':'')+'" data-day="'+k+'" aria-label="'+esc(wd(k))+': '+es.length+' eventos">'+d+(ts.length?'<span class="dots">'+ts.slice(0,4).map(t=>'<i data-st="--c:'+T[t].c+'"></i>').join('')+'</span>':'')+'</button>'}
 return '<article class="mm"><header><h3><button data-m="'+m+'">'+mn+'</button></h3><span>'+(ev.length?ev.length+(ev.length===1?' evento':' eventos'):'Sin eventos')+'</span></header><div class="mg">'+g+'</div><div class="mix" aria-hidden="true">'+cnt.map(([k,n])=>'<i data-st="--c:'+T[k].c+';flex:'+n+'"></i>').join('')+'</div></article>'}).join('')+'</div>'}
function agenda(){const a=key(st.y,st.m,1),b=key(st.y,st.m,new Date(st.y,st.m+1,0).getDate());const days=[];for(let d=fd(a);d<=fd(b);d.setDate(d.getDate()+1)){const k=key(d.getFullYear(),d.getMonth(),d.getDate()),es=on(k);if(es.length)days.push([k,es])}
 return '<div class="ag">'+(days.length?days.map(([k,es])=>'<h3 id="d'+k+'">'+(k===TK?'<b>Hoy</b>':'')+esc(wd(k))+'</h3>'+es.map(e=>'<button class="it" data-o="'+e.id+'" data-st="--c:'+T[e.t].c+'"><time>'+esc(e.h)+'</time><i class="bar"></i><div><strong'+(e.can?' data-st="text-decoration:line-through"':'')+'>'+esc(e.n)+'</strong><span>'+esc(T[e.t].n)+(e.t==='torneo'?' · '+esc(e.sub):'')+(e.l?' · '+esc(e.l):'')+(e.a!==e.b?' · del '+esc(sd(e.a))+' al '+esc(sd(e.b)):'')+'</span></div><b>'+esc(e.est)+'</b></button>').join('')).join(''):'<p class="empty">No hay eventos este mes con los filtros elegidos.</p>')+'</div>'}
/* ficha y contabilidad individual */
function eco(e){if(e.eco.hidden)return '';if(e.eco.none)return '<section class="eco"><h3>Cuenta del evento</h3><p class="cap">Sin importes: el restaurante es una subcontrata. Aquí solo se registra el evento y sus comensales.</p></section>';const x=e.eco,I=sum(x.i),G=sum(x.g),R=I-G,PR=x.pres.i-x.pres.g;
 const ln=(a,k)=>a.map((l,j)=>'<div class="ln"><div>'+esc(l[0])+'<small>'+esc(l[1])+'</small></div><b>'+eur(l[2])+'</b>'+(!l[3]?'<span class="auto">auto</span>':EDIT?'<button type="button" data-del="'+esc(l[3])+'" aria-label="Quitar '+esc(l[0])+'">✕</button>':'')+'</div>').join('')||'<p class="cap">Nada apuntado.</p>';
 return '<section class="eco"><h3>Cuenta del evento<small>Dirección y Finanzas</small></h3><div class="res"><div><small>Ingresos</small><b>'+eur(I)+'</b></div><div><small>Gastos</small><b>'+eur(G)+'</b></div><div><small>Resultado</small><b class="'+(R<0?'neg':'pos')+'">'+eur(R)+'</b></div></div><p class="cap">'+(x.hasPres?'Presupuestado '+eur(PR)+' · desviación '+(R-PR>=0?'+':'')+eur(R-PR):'Sin presupuesto registrado')+(e.a>TK?' · aún no celebrado':'')+(e.cerr?' · cuenta cerrada':'')+'</p><h4>Ingresos</h4>'+ln(x.i,'i')+'<h4>Gastos</h4>'+ln(x.g,'g')+(EDIT?'<form class="add" id="gF"><select id="gK" aria-label="Tipo de apunte"><option value="g">Gasto</option><option value="i">Ingreso</option></select><input id="gI" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Importe en euros" aria-label="Importe"><input id="gC" type="text" maxlength="80" list="dlCon" placeholder="Concepto: premios, catering…" aria-label="Concepto"><button type="submit">Apuntar</button></form><p class="msg" id="gMsg" role="alert"></p><datalist id="dlCon">'+CONC.map(v=>'<option value="'+esc(v)+'">').join('')+'</datalist>':'')+'<p class="cap">Control de gestión, no contabilidad oficial. Sin IVA y pendiente de conciliar por Finanzas.</p></section>'}
const CONC=['Inscripciones','Green fees','Patrocinio','Servicios contratados','Compensación de la federación','Cierre de campo','Entradas','Alquiler de espacios','Premios y trofeos','Catering','Árbitro','Personal de apoyo','Preparación del campo','Cartelería y comunicación','Comisión de agencia','Obsequios','Músicos','Sonido','Licencia de proyección','Material'];
function det(){const D=$('det');
 if(st.form){const e=st.form.id?E.find(x=>x.id===st.form.id):null;D.innerHTML=st.form.kind==='ges'&&e?formGestion(e):formEvento(e);return}
 if(st.day&&!st.sel){const es=on(st.day);D.innerHTML='<div class="det"><button class="x" data-close aria-label="Cerrar">✕</button><p class="lbl">'+es.length+' eventos</p><h2>'+esc(wd(st.day))+'</h2><div class="dia">'+es.map(e=>'<button type="button" class="it" data-o="'+esc(e.id)+'" data-st="--c:'+T[e.t].c+'"><time>'+esc(e.h||'')+'</time><i class="bar"></i><div><strong>'+esc(e.n)+'</strong><span>'+esc(T[e.t].n)+(e.t==='torneo'?' · '+esc(e.sub):'')+(e.a!==e.b?' · del '+esc(sd(e.a))+' al '+esc(sd(e.b)):'')+'</span></div></button>').join('')+'</div></div>';return}
 const e=E.find(x=>x.id===st.sel);
 if(!e){D.innerHTML='<div class="det"><h2>Selecciona un evento</h2><p class="when">'+(ECO?'Su ficha y su cuenta aparecerán aquí.':'Su ficha aparecerá aquí.')+'</p>'+TK0.map(k=>'<div class="row"><span class="kind" data-st="--c:'+T[k].c+'"><i></i>'+T[k].n+'</span><b>'+E.filter(x=>x.t===k&&x.b>=TK&&!x.can).length+' próximos</b></div>').join('')+'</div>';return}
 const row=(k,v)=>v===undefined||v===null||v===''?'':'<div class="row"><span>'+k+'</span><b>'+esc(v)+'</b></div>';
 const links=e.t==='torneo'?Object.entries(e.enlaces||{}).filter(([,u])=>typeof u==='string'&&/^https:\/\/[^\s<>"']+$/.test(u)).slice(0,4):e.enlace?[['Más información',e.enlace]]:[];
 const LN={circular:'Circular',inscripcion:'Inscripción',inscripciones:'Inscripción',resultados:'Resultados',horarios:'Horarios',golfdirecto:'GolfDirecto'};
 D.innerHTML='<div class="det"><button class="x" data-close aria-label="Cerrar">✕</button>'+(st.day?'<button type="button" class="volver" data-dia>‹ '+esc(sd(st.day))+'</button>':'')+kind(e)+'<h2>'+esc(e.n)+'</h2><p class="when">'+esc(e.a===e.b?wd(e.a):'Del '+wd(e.a)+' al '+wd(e.b))+(e.h?' · '+esc(e.h):'')+'</p>'+
  '<div class="group">'+row('Lugar',e.l)+row('Estado',e.can?'Cancelado':e.b<TK&&e.src==='competicion'?'Fecha pasada':e.est)+row('Lleva',e.resp)+
  (e.t==='torneo'?row('Modalidad',e.sub+(e.modProv&&e.sub!==SC?' (provisional)':''))+row('Código en la hoja',e.codigo):'')+row('País',e.pais)+
  (e.jug!==undefined?row(e.t==='grupo'?'Jugadores':'Jugadores',e.jug+(e.cap?' de '+e.cap:'')):row('Cupo',e.cupo))+row('Comensales',e.pax)+row('Asistentes',e.asis)+
  (ECO&&e.b<TK&&!e.eco.none?row('Cuenta',e.cerr?'Cerrada':'Pendiente de cerrar'):'')+(e.src==='evento'?row('Visible',e.pub?'Público':'Solo equipo'):'')+'</div>'+
  (e.desc?'<p class="desc">'+esc(e.desc)+'</p>':'')+(EDIT&&e.notas?'<p class="desc nota"><b>Nota interna.</b> '+esc(e.notas)+'</p>':'')+
  (links.length?'<div class="lnk">'+links.map(([k,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(LN[k]||(e.t==='torneo'?'Documento':k))+' ↗</a>').join('')+'</div>':'')+
  (EDIT?'<div class="acts">'+(e.src==='evento'?'<button class="pri" type="button" data-edit="'+esc(e.id)+'">Editar evento</button>':'')+(e.t!=='rest'?'<button type="button"'+(e.src==='evento'?'':' class="pri"')+' data-ges="'+esc(e.id)+'">'+(e.t==='torneo'?'Modalidad, jugadores y presupuesto':'Presupuesto y cierre')+'</button>':'')+'</div>':'')+
  eco(e)+'</div>'}
/* finanzas */
const delta=(a,b,y)=>{const p=pct(a,b);return p===null?'<em>Sin dato de '+(y-1)+'</em>':'<em class="'+(p>=0?'up':'dw')+'">'+sg(p)+' frente a '+(y-1)+'</em>'};
const hb=(rows,max)=>rows.map(([lab,v,c,cls,extra])=>'<div class="hb '+(cls||'')+'"><span>'+esc(lab)+'</span><div class="tr"><i data-st="--c:'+c+';width:'+(max?Math.max(0,v)/max*100:0)+'%"></i></div><b>'+(extra!==undefined?v+' <small>('+extra+')</small>':eur(v))+'</b></div>').join('');
function modRows(y){const L=E.filter(e=>e.t==='torneo'&&!e.can&&e.a.startsWith(y+'-')),L0=E.filter(e=>e.t==='torneo'&&!e.can&&e.a.startsWith((y-1)+'-'));const c=(l,f)=>l.filter(f).length;
 const ab=c(L,e=>e.sub===AP||e.sub===AE),ab0=c(L0,e=>e.sub===AP||e.sub===AE);const rows=[['Abiertos',ab,'var(--t-torneo)','tot',ab0],['Propios del CNG',c(L,e=>e.sub===AP),'var(--t-torneo)','in',c(L0,e=>e.sub===AP)],['De empresas externas',c(L,e=>e.sub===AE),'var(--t-torneo)','in',c(L0,e=>e.sub===AE)],[FE,c(L,e=>e.sub===FE),'var(--t-torneo)','',c(L0,e=>e.sub===FE)],[PO,c(L,e=>e.sub===PO),'var(--t-torneo)','',c(L0,e=>e.sub===PO)],[PV,c(L,e=>e.sub===PV),'var(--t-torneo)','',c(L0,e=>e.sub===PV)]];
 return{rows,n:L.length,can:E.filter(e=>e.t==='torneo'&&e.can&&e.a.startsWith(y+'-')).length}}
/* torneos: análisis por modalidad */
const torL=(y,m)=>E.filter(e=>e.t==='torneo'&&live(e)&&e.a.startsWith(m===undefined||m===''?y+'-':y+'-'+p2(+m+1)));
function tstat(L){const a=agg(L),jug=L.reduce((s,e)=>s+(e.jug||0),0),cap=L.reduce((s,e)=>s+(e.cap||0),0);return{...a,jug,cap,pj:jug?a.I/jug:0,cj:jug?a.G/jug:0,oc:cap?Math.round(jug/cap*100):null,mg:a.I?Math.round(a.R/a.I*100):null}}
const GROUPS=[['Abiertos',[AP,AE],1],['· propios del CNG',[AP]],['· de empresas externas',[AE]],['Federativos',[FE]],['Privados',[PV]],['Pools',[PO]],['Sin clasificar',[SC]]];
function modTable(L,L0,lab0){const row=(n,subs,b)=>{const a=tstat(L.filter(e=>subs.includes(e.sub))),z=tstat(L0.filter(e=>subs.includes(e.sub))),p=pct(a.R,z.R);return '<tr'+(b?' class="b"':'')+'><td>'+n+'</td><td>'+a.n+'</td><td>'+a.jug+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td class="'+(a.R<0?'dw':'')+'">'+eur(a.R)+'</td><td>'+(a.mg===null?'—':a.mg+' %')+'</td><td>'+(a.jug?eur(a.pj):'—')+'</td><td>'+(a.oc===null?'—':a.oc+' %')+'</td><td>'+eur(z.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'};
 const t=tstat(L),t0=tstat(L0),p=pct(t.R,t0.R);
 return '<div class="scroll"><table class="mt"><thead><tr><th>Modalidad</th><th>Torneos</th><th>Jugadores</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Margen</th><th>€ por jugador</th><th>Ocupación</th><th>Resultado '+lab0+'</th><th>Var.</th></tr></thead><tbody>'+GROUPS.map(g=>row(g[0],g[1],g[2])).join('')+'</tbody><tfoot><tr><td>Total torneos</td><td>'+t.n+'</td><td>'+t.jug+'</td><td>'+eur(t.I)+'</td><td>'+eur(t.G)+'</td><td>'+eur(t.R)+'</td><td>'+(t.mg===null?'—':t.mg+' %')+'</td><td>'+(t.jug?eur(t.pj):'—')+'</td><td>'+(t.oc===null?'—':t.oc+' %')+'</td><td>'+eur(t0.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr></tfoot></table></div>'}
function concepts(L){return '<div class="cgrid">'+MOD.map(md=>{const l=L.filter(e=>e.sub===md);if(!l.length)return '';const ci={},cg={};l.forEach(e=>{e.eco.i.forEach(x=>ci[x[0]]=(ci[x[0]]||0)+x[2]);e.eco.g.forEach(x=>cg[x[0]]=(cg[x[0]]||0)+x[2])});const s=tstat(l);
  const ls=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+eur(v)+'</b></div>').join('');
  return '<article class="cc" data-st="--c:'+MC[md]+'"><h4>'+esc(MS[md])+'<span>'+s.n+' torneos · '+eur(s.R)+'</span></h4><p class="cap">Ingresos '+eur(s.I)+'</p>'+ls(ci)+'<p class="cap">Gastos '+eur(s.G)+'</p>'+ls(cg)+'</article>'}).join('')+'</div>'}
function alerts(y){const L=E.filter(e=>!e.eco.none&&live(e)&&e.a.startsWith(y+'-'));const out=[];
 L.forEach(e=>{const I=sum(e.eco.i),G=sum(e.eco.g),R=I-G,PR=e.eco.pres.i-e.eco.pres.g;
  if(e.b<TK&&!e.cerr&&e.eco.trk)out.push([e,'Cuenta sin cerrar','Faltan gastos o ingresos por confirmar',3,'Sin cerrar']);
  if(R<0&&e.t==='torneo')out.push([e,'Torneo con pérdidas',eur(R),1,'Pérdidas']);
  if(e.b<TK&&PR>0&&R-PR<-.2*PR)out.push([e,'Por debajo del presupuesto',eur(R-PR)+' frente a lo previsto',2,'Presupuesto']);
  if(e.t==='torneo'&&e.cap&&e.jug/e.cap<.6&&e.sub!==PO)out.push([e,'Ocupación baja',e.jug+' de '+e.cap+' plazas',4,'Ocupación'])});
 return out.sort((a,b)=>a[3]-b[3]||b[0].a.localeCompare(a[0].a))}
function torSection(y){const L=torL(y),L0=torL(y-1),t=tstat(L),t0=tstat(L0);
 const months=M.map((_,m)=>{const l=L.filter(e=>+e.a.slice(5,7)===m+1);return{by:MOD.map(md=>[md,agg(l.filter(e=>e.sub===md)).I]),G:agg(l).G}});const max=Math.max(1,...months.map(x=>Math.max(x.by.reduce((s,z)=>s+z[1],0),x.G)));
 const cols='<div class="cols" role="img" aria-label="Ingresos de torneos por mes y modalidad">'+months.map((x,i)=>'<div title="'+M[i]+'">'+x.by.slice().reverse().map(([md,v])=>v?'<i data-st="--c:'+MC[md]+';height:'+(v/max*100)+'%"></i>':'').join('')+(x.G?'<span class="g" data-st="bottom:'+(x.G/max*100)+'%"></span>':'')+'</div>').join('')+'</div><div class="xl">'+M.map(m=>'<span>'+m.slice(0,3)+'</span>').join('')+'</div><div class="leg">'+MOD.map(md=>'<span><i data-st="--c:'+MC[md]+'"></i>'+MS[md]+'</span>').join('')+'<span><i data-st="--c:var(--ink);border-radius:2px;height:3px;vertical-align:3px"></i>Gastos</span></div>';
 const share=MOD.map(md=>[MS[md],agg(L.filter(e=>e.sub===md)).R,MC[md]]);const smax=Math.max(1,...share.map(x=>x[1]));
 const al=alerts(y);
 return '<section class="card"><div class="sh2"><h2>Torneos '+y+'</h2><p>'+t.n+' torneos y '+t.jug+' jugadores'+(t.prev?' · incluye '+eur(t.prev)+' previstos':'')+'</p></div>'+
 '<div class="kpi"><div><small>Ingresos</small><b>'+eur(t.I)+'</b>'+delta(t.I,t0.I,y)+'</div><div><small>Gastos</small><b>'+eur(t.G)+'</b>'+delta(t.G,t0.G,y)+'</div><div><small>Resultado</small><b>'+eur(t.R)+'</b>'+delta(t.R,t0.R,y)+'</div><div><small>Margen</small><b>'+(t.mg??0)+' %</b><em>'+(t0.mg??0)+' % en '+(y-1)+'</em></div><div><small>Ingreso por jugador</small><b>'+eur(t.pj)+'</b>'+delta(t.pj,t0.pj,y)+'</div><div><small>Coste por jugador</small><b>'+eur(t.cj)+'</b>'+delta(t.cj,t0.cj,y)+'</div><div><small>Ocupación media</small><b>'+(t.oc??0)+' %</b><em>'+t.jug+' de '+t.cap+' plazas</em></div><div><small>Torneos</small><b>'+t.n+'</b><em class="'+(t.n>=t0.n?'up':'dw')+'">'+(t.n-t0.n>=0?'+':'−')+Math.abs(t.n-t0.n)+' frente a '+(y-1)+'</em></div></div>'+
 '<h3 class="h3">Por modalidad</h3>'+modTable(L,L0,y-1)+
 '<div class="split" data-st="margin-top:22px"><div><h3 class="h3">Mes a mes</h3>'+cols+'</div><div><h3 class="h3">De dónde sale el resultado</h3>'+hb(share,smax)+'</div></div>'+
 '<h3 class="h3">Conceptos por modalidad</h3>'+concepts(L)+'</section>'+
 '<section class="card"><div class="sh2"><h2>Lo que necesita tu atención</h2><p>'+[['Pérdidas','con pérdidas'],['Presupuesto','bajo presupuesto'],['Sin cerrar','cuentas sin cerrar'],['Ocupación','con ocupación baja']].map(([k,n])=>al.filter(a=>a[4]===k).length+' '+n).join(' · ')+'</p></div>'+(al.length?al.slice(0,12).map(([e,k,d,,tg])=>'<button class="it" data-o="'+e.id+'" data-st="--c:'+T[e.t].c+'"><time>'+esc(sd(e.a))+'</time><i class="bar"></i><div><strong>'+esc(e.n)+'</strong><span>'+esc(k)+' · '+esc(d)+'</span></div><b class="tg">'+esc(tg)+'</b></button>').join('')+(al.length>12?'<p class="cap">Y '+(al.length-12)+' más.</p>':''):'<p class="cap">Nada pendiente.</p>')+'</section>'}
/* desglose genérico: grupos y eventos */
const PAL=['#1d4f9c','#0f7c78','#9a7a3c','#7b3f98','#6f9de4','#b0781c','#66707d'];
const per=(y,m)=>e=>e.a.startsWith(m===''?y+'-':y+'-'+p2(+m+1));
const dstat=L=>{const a=agg(L),as=L.reduce((s,e)=>s+(e.jug||e.asis||0),0);return{...a,as,pp:as?a.I/as:0,mg:a.I?Math.round(a.R/a.I*100):null}};
function genRep(kind,y,m){
 const base=e=>live(e)&&!e.eco.none&&(kind==='grupos'?e.t==='grupo':(e.t==='ocio'||e.t==='otro'));
 const L=E.filter(e=>base(e)&&per(y,m)(e)),L0=E.filter(e=>base(e)&&per(y-1,m)(e));
 const keyOf=kind==='grupos'?e=>e.pais||'Sin país':e=>e.sub;
 const ks=[...new Set(L.concat(L0).map(keyOf))].sort();const col=Object.fromEntries(ks.map((k,i)=>[k,PAL[i%PAL.length]]));
 const unit=kind==='grupos'?'jugadores':'asistentes',perl=m===''?String(y):M[+m]+' de '+y,per0=m===''?String(y-1):M[+m].slice(0,3)+' '+(y-1);
 const t=dstat(L),t0=dstat(L0),p=pct(t.R,t0.R);
 const gs=ks.map(k=>{const a=dstat(L.filter(e=>keyOf(e)===k)),z=dstat(L0.filter(e=>keyOf(e)===k));return{k,a,z,p:pct(a.R,z.R)}});
 const best=gs.slice().sort((a,b)=>b.a.R-a.a.R)[0],up=gs.filter(x=>x.p!==null&&x.a.n).sort((a,b)=>b.p-a.p),low=gs.filter(x=>x.a.n&&x.a.I).sort((a,b)=>(a.a.mg??0)-(b.a.mg??0))[0];
 const neg=L.filter(e=>sum(e.eco.i)-sum(e.eco.g)<0).length,open=L.filter(e=>e.b<TK&&!e.cerr).length;
 const losers=gs.filter(x=>x.a.n&&x.a.R<0);
 const claves=[best&&best.a.R>0?(losers.length||best.a.R>t.R?'La mayor aportación es '+best.k.toLowerCase()+', con '+eur(best.a.R)+' de resultado.':best.k+' aporta el '+Math.round(best.a.R/t.R*100)+' % del resultado ('+eur(best.a.R)+').'):'',
  losers.length?'Pierden dinero: '+losers.map(x=>x.k.toLowerCase()+' ('+eur(x.a.R)+')').join(', ')+'.':'',
  up.length>1?'Lo que más crece: '+up[0].k.toLowerCase()+' ('+sg(up[0].p)+'). '+(up[up.length-1].p<0?'Lo que más cae: ':'Lo que menos crece: ')+up[up.length-1].k.toLowerCase()+' ('+sg(up[up.length-1].p)+').':'',
  low?'El margen más bajo es el de '+low.k.toLowerCase()+': '+(low.a.mg??0)+' %, frente al '+(t.mg??0)+' % del conjunto.':'',
  t.as?'Cada persona deja '+eur(t.pp)+' de ingreso'+(t0.as?' (en '+per0+': '+eur(t0.pp)+').':'.'):'',
  (neg?neg+(neg===1?' evento con pérdidas':' eventos con pérdidas'):'Ningún evento con pérdidas')+' y '+(open?open+(open===1?' cuenta sin cerrar.':' cuentas sin cerrar.'):'ninguna cuenta sin cerrar.')].filter(Boolean);
 const mx=Math.max(1,...gs.map(x=>x.a.I));
 const row=(lab,a,z,q,b)=>'<tr'+(b?' class="b"':'')+'><td>'+esc(lab)+'</td><td>'+a.n+'</td><td>'+a.as+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td class="'+(a.R<0?'dw':'')+'">'+eur(a.R)+'</td><td>'+(a.mg===null?'—':a.mg+' %')+'</td><td>'+(a.as?eur(a.pp):'—')+'</td><td>'+eur(z.R)+'</td><td class="'+(q>=0?'up':'dw')+'">'+sg(q)+'</td></tr>';
 let body=claves.length?'<div class="claves"><h3>Claves</h3><ul>'+claves.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'';
 body+='<h3>'+(kind==='grupos'?'Por país':'Por tipo de evento')+'</h3><div class="mcards">'+gs.filter(x=>x.a.n).map(x=>'<article data-st="--c:'+col[x.k]+'"><h4><span class="dot"></span>'+esc(x.k)+'</h4><b>'+eur(x.a.R)+'</b><em class="'+(x.p>=0?'up':'dw')+'">'+sg(x.p)+' frente a '+per0+'</em><div class="ig"><i data-st="width:'+(x.a.I/mx*100)+'%"></i><i class="gg" data-st="width:'+(x.a.G/mx*100)+'%"></i></div><p>'+x.a.n+(x.a.n===1?' evento':' eventos')+' · '+x.a.as+' '+unit+' · margen '+(x.a.mg??0)+' %</p></article>').join('')+'</div><p class="cap">Barra de color: ingresos; barra gris: gastos.</p>';
 body+='<h3>Tabla completa</h3><div class="scroll"><table class="mt"><thead><tr><th>'+(kind==='grupos'?'País':'Tipo')+'</th><th>Nº</th><th>'+unit[0].toUpperCase()+unit.slice(1)+'</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Margen</th><th>€ por persona</th><th>Resultado '+per0+'</th><th>Var.</th></tr></thead><tbody>'+gs.map(x=>row(x.k,x.a,x.z,x.p)).join('')+'</tbody><tfoot>'+row('Total',t,t0,p,1).replace(/<tr class="b">/,'<tr>')+'</tfoot></table></div>';
 body+='<h3>Detalle por evento</h3>'+gs.filter(x=>x.a.n).map(x=>{const l=L.filter(e=>keyOf(e)===x.k).sort((a,b)=>a.a.localeCompare(b.a));return '<details class="dt"><summary><span class="dot" data-st="--c:'+col[x.k]+'"></span><b>'+esc(x.k)+'</b><span>'+x.a.n+(x.a.n===1?' evento':' eventos')+'</span><span>'+eur(x.a.I)+' ingresos</span><strong>'+eur(x.a.R)+'</strong></summary><div class="scroll"><table><thead><tr><th>Evento</th><th>Fecha</th><th>'+unit[0].toUpperCase()+unit.slice(1)+'</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Cuenta</th></tr></thead><tbody>'+l.map(e=>{const I=sum(e.eco.i),G=sum(e.eco.g);return '<tr class="click" data-o="'+e.id+'"><td>'+esc(e.n)+'</td><td>'+esc(sd(e.a))+'</td><td>'+(e.jug||e.asis||'—')+'</td><td>'+eur(I)+'</td><td>'+eur(G)+'</td><td class="'+(I-G<0?'dw':'')+'">'+eur(I-G)+'</td><td>'+(e.a>TK?'Prevista':e.cerr?'Cerrada':'<span class="dw">Pendiente</span>')+'</td></tr>'}).join('')+'</tbody></table></div></details>'}).join('');
 if(kind==='eventos'){const R=E.filter(e=>e.t==='rest'&&live(e)&&per(y,m)(e)),R0=E.filter(e=>e.t==='rest'&&live(e)&&per(y-1,m)(e)),pax=l=>l.reduce((s,e)=>s+(e.pax||0),0);const rs=[...new Set(R.concat(R0).map(e=>e.sub))].sort();
  body+='<h3>Restaurante · solo actividad</h3><p class="cap">Subcontrata: se cuentan eventos y comensales, sin importes.</p><div class="kstrip"><div><small>Eventos</small><b>'+R.length+'</b><em class="'+(R.length>=R0.length?'up':'dw')+'">'+(R.length-R0.length>=0?'+':'−')+Math.abs(R.length-R0.length)+' frente a '+per0+'</em></div><div><small>Comensales</small><b>'+pax(R)+'</b><em class="'+(pax(R)>=pax(R0)?'up':'dw')+'">'+sg(pct(pax(R),pax(R0)))+'</em></div><div><small>Media por evento</small><b>'+(R.length?Math.round(pax(R)/R.length):0)+'</b><em>comensales</em></div></div><div class="scroll"><table><thead><tr><th>Tipo</th><th>Eventos</th><th>Comensales</th><th>Eventos '+per0+'</th><th>Comensales '+per0+'</th></tr></thead><tbody>'+rs.map(s=>{const a=R.filter(e=>e.sub===s),b=R0.filter(e=>e.sub===s);return '<tr><td>'+esc(s)+'</td><td>'+a.length+'</td><td>'+pax(a)+'</td><td>'+b.length+'</td><td>'+pax(b)+'</td></tr>'}).join('')+'</tbody></table></div>'}
 body+='<h3>Conceptos de ingreso y gasto</h3><div class="cgrid">'+gs.filter(x=>x.a.n).map(x=>{const l=L.filter(e=>keyOf(e)===x.k),ci={},cg={};l.forEach(e=>{e.eco.i.forEach(z=>ci[z[0]]=(ci[z[0]]||0)+z[2]);e.eco.g.forEach(z=>cg[z[0]]=(cg[z[0]]||0)+z[2])});const ls=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+eur(v)+'</b></div>').join('')||'<p class="cap">—</p>';return '<article class="cc" data-st="--c:'+col[x.k]+'"><h4>'+esc(x.k)+'<span>'+x.a.n+(x.a.n===1?' evento':' eventos')+' · '+eur(x.a.R)+'</span></h4><p class="cap">Ingresos '+eur(x.a.I)+'</p>'+ls(ci)+'<p class="cap">Gastos '+eur(x.a.G)+'</p>'+ls(cg)+'</article>'}).join('')+'</div>';
 const lab=kind==='grupos'?'grupos de extranjeros':'eventos';
 return{body,title:eur(t.R)+' de resultado en '+t.n+' '+lab+(p===null?'':', '+sg(p)+' frente a '+per0),kick:'Informe de '+lab+' · '+perl,kp:[['Resultado',eur(t.R),p],['Ingresos',eur(t.I),pct(t.I,t0.I)],['Gastos',eur(t.G),pct(t.G,t0.G)],[kind==='grupos'?'Grupos':'Eventos',String(t.n),pct(t.n,t0.n)],[unit[0].toUpperCase()+unit.slice(1),String(t.as),pct(t.as,t0.as)]],copy:(kind==='grupos'?'Grupos de extranjeros':'Eventos')+', '+perl+': '+eur(t.R)+' de resultado. Ingresos '+eur(t.I)+', gastos '+eur(t.G)+'. '+claves.join(' ')}}
function fin(){const ty=onTypes().filter(t=>FIN.includes(t)),y=st.y,A=agg(inYear(y,ty)),B=agg(inYear(y-1,ty));
 const months=M.map((_,m)=>{const by=ty.map(t=>[t,agg(inMonth(y,m,[t])).I]);return{by,I:by.reduce((s,x)=>s+x[1],0),G:agg(inMonth(y,m,ty)).G}});
 const max=Math.max(1,...months.map(x=>Math.max(x.I,x.G)));
 const cols='<div class="cols" role="img" aria-label="Ingresos por mes y tipo, con la marca de gastos">'+months.map((x,i)=>'<div title="'+M[i]+': ingresos '+eur(x.I)+', gastos '+eur(x.G)+'">'+x.by.slice().reverse().map(([t,v])=>v?'<i data-st="--c:'+T[t].c+';height:'+(v/max*100)+'%"></i>':'').join('')+(x.G?'<span class="g" data-st="bottom:'+(x.G/max*100)+'%"></span>':'')+'</div>').join('')+'</div><div class="xl">'+M.map(m=>'<span>'+m.slice(0,3)+'</span>').join('')+'</div><div class="leg">'+ty.map(t=>'<span><i data-st="--c:'+T[t].c+'"></i>'+T[t].n+'</span>').join('')+'<span><i data-st="--c:var(--ink);border-radius:2px;height:3px;vertical-align:3px"></i>Gastos del mes</span></div>';
 const byT=ty.map(t=>({t,a:agg(inYear(y,[t])),b:agg(inYear(y-1,[t]))}));
 const maxR=Math.max(1,...byT.map(x=>x.a.R));
 const conc={};inYear(y,ty).forEach(e=>e.eco.g.forEach(l=>{conc[l[0]]=(conc[l[0]]||0)+l[2]}));const cg=Object.entries(conc).sort((a,b)=>b[1]-a[1]).slice(0,7);
 const md=modRows(y),mmax=Math.max(1,...md.rows.map(r=>r[1]));
 const cnt=onTypes().map(t=>{const l=E.filter(e=>e.t===t&&live(e)&&e.a.startsWith(y+'-')),a=l.length,b=E.filter(e=>e.t===t&&live(e)&&e.a.startsWith((y-1)+'-')).length;return '<div><small>'+T[t].n+'</small><b>'+a+'</b><em class="'+(a>=b?'up':'dw')+'">'+(a-b>=0?'+':'−')+Math.abs(a-b)+' frente a '+(y-1)+(t==='rest'?' · '+l.reduce((s,e)=>s+(e.pax||0),0)+' comensales':'')+'</em></div>'}).join('');
 let ind=inYear(y,ty).filter(e=>!e.eco.none).filter(e=>!st.iq||e.n.toLowerCase().includes(st.iq));ind=ind.map(e=>({e,I:sum(e.eco.i),G:sum(e.eco.g)})).map(o=>({...o,R:o.I-o.G,D:o.I-o.G-(o.e.eco.pres.i-o.e.eco.pres.g)}));
 ind.sort(st.io==='res'?(a,b)=>b.R-a.R:st.io==='desv'?(a,b)=>a.D-b.D:(a,b)=>a.e.a.localeCompare(b.e.a));
 return '<div class="fin">'+torSection(y)+'<section class="card"><div class="sh2"><h2>Contabilidad común</h2><p>Todos los eventos con cuenta de '+y+' (el restaurante no lleva importes)'+(A.prev?' · incluye '+eur(A.prev)+' previstos':'')+'</p></div><div class="kpi"><div><small>Ingresos</small><b>'+eur(A.I)+'</b>'+delta(A.I,B.I,y)+'</div><div><small>Gastos</small><b>'+eur(A.G)+'</b>'+delta(A.G,B.G,y)+'</div><div><small>Resultado</small><b class="'+(A.R<0?'dw':'')+'">'+eur(A.R)+'</b>'+delta(A.R,B.R,y)+'</div><div><small>Margen</small><b>'+(A.I?Math.round(A.R/A.I*100):0)+' %</b><em>'+A.n+' eventos con cuenta</em></div></div>'+
 '<h3 data-st="font-size:22px;margin:26px 0 4px">Mes a mes</h3>'+cols+'</section>'+
 '<section class="card"><div class="sh2"><h2>Cuántos eventos</h2><p>'+y+' frente a '+(y-1)+'</p></div><div class="kpi">'+cnt+'</div>'+('<div data-st="margin-top:22px"><h3 data-st="font-size:22px;margin-bottom:8px">Resultado por tipo</h3>'+hb(byT.map(x=>[T[x.t].n,x.a.R,T[x.t].c]),maxR)+'</div>')+'</section>'+
 '<div class="split"><section class="card"><h3 data-st="font-size:22px;margin-bottom:8px">En qué se gasta</h3>'+hb(cg.map(([k,v])=>[k,v,'var(--blue)']),cg.length?cg[0][1]:1)+'</section><section class="card"><h3 data-st="font-size:22px;margin-bottom:8px">Desglose por tipo</h3><div class="scroll"><table><thead><tr><th>Tipo</th><th>Ingresos</th><th>Resultado</th><th>Margen</th><th>Var.</th></tr></thead><tbody>'+byT.map(x=>{const p=pct(x.a.R,x.b.R);return '<tr><td>'+T[x.t].n+'</td><td>'+eur(x.a.I)+'</td><td>'+eur(x.a.R)+'</td><td>'+(x.a.I?Math.round(x.a.R/x.a.I*100)+' %':'—')+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'}).join('')+'</tbody></table></div></section></div>'+
 '<section class="card"><div class="sh2"><h2>Contabilidad individual</h2><div class="tool2"><input id="iq" type="search" placeholder="Buscar evento" aria-label="Buscar evento" value="'+esc(st.iq)+'"><div class="seg" role="group" aria-label="Ordenar">'+[['fecha','Fecha'],['res','Resultado'],['desv','Desviación']].map(([k,n])=>'<button data-io="'+k+'" aria-pressed="'+(st.io===k)+'">'+n+'</button>').join('')+'</div></div></div><div class="scroll"><table><thead><tr><th>Evento</th><th>Fecha</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Frente a presupuesto</th></tr></thead><tbody>'+ind.map(o=>'<tr class="click" data-o="'+o.e.id+'"><td><span class="kind" data-st="--c:'+T[o.e.t].c+'"><i></i></span> '+esc(o.e.n)+'</td><td>'+esc(sd(o.e.a))+'</td><td>'+eur(o.I)+'</td><td>'+eur(o.G)+'</td><td class="'+(o.R<0?'dw':'')+'">'+eur(o.R)+'</td><td class="'+(o.D<0?'dw':'up')+'">'+(o.D>=0?'+':'')+eur(o.D)+'</td></tr>').join('')+'</tbody></table></div><p class="cap">Pulsa una fila para abrir la cuenta del evento y apuntar gastos o ingresos.</p></section></div>'}
/* informes */
function inf(){const ty=TK0,y=st.ry,m=st.rm;let body='',title='',copy='',kick='',kp=[];
 const clv=c=>'<div class="claves"><h3>Claves</h3><ul>'+c.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
 const modT=(L,L0,lab)=>{const c=(l,f)=>agg(l.filter(e=>e.t==='torneo'&&f(e)));const rows=[['Abiertos',e=>e.sub===AP||e.sub===AE,1],['· propios del CNG',e=>e.sub===AP],['· de empresas externas',e=>e.sub===AE],[FE,e=>e.sub===FE],[PO,e=>e.sub===PO],[PV,e=>e.sub===PV]];
  return '<h3>Torneos por modalidad</h3><div class="scroll"><table><thead><tr><th>Modalidad</th><th>Torneos</th><th>Ingresos</th><th>Resultado</th><th>'+lab+'</th></tr></thead><tbody>'+rows.map(([n,f,b])=>{const a=c(L,f),z=c(L0,f);return '<tr'+(b?' data-st="font-weight:700"':'')+'><td>'+n+'</td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.R)+'</td><td>'+z.n+(z.n===1?' torneo':' torneos')+'</td></tr>'}).join('')+'</tbody></table></div>'};
 const rowT=(L,L0)=>ty.map(t=>[t,agg(L.filter(e=>e.t===t)),agg(L0.filter(e=>e.t===t))]);
 const tbl=(rows,lab0)=>'<div class="scroll"><table><thead><tr><th>Tipo</th><th>Eventos</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>'+lab0+'</th><th>Var.</th></tr></thead><tbody>'+rows.map(([t,a,b])=>{const p=pct(a.R,b.R);return '<tr><td><span class="kind" data-st="--c:'+T[t].c+'"><i></i>'+T[t].n+'</span></td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td>'+eur(a.R)+'</td><td>'+eur(b.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'}).join('')+'</tbody></table></div>';
 if(st.rt==='torneos'){const L=torL(y,st.rtm),L0=torL(y-1,st.rtm),t=tstat(L),t0=tstat(L0),p=pct(t.R,t0.R),per=st.rtm===''?String(y):M[+st.rtm]+' de '+y,per0=st.rtm===''?String(y-1):M[+st.rtm].slice(0,3)+' '+(y-1);
  const ms=MOD.map(md=>{const a=tstat(L.filter(e=>e.sub===md)),z=tstat(L0.filter(e=>e.sub===md));return{md,a,z,p:pct(a.R,z.R)}}).filter(x=>x.a.n||x.z.n);
  const best=ms.slice().sort((a,b)=>b.a.R-a.a.R)[0],low=ms.filter(x=>x.a.n).sort((a,b)=>(a.a.mg??0)-(b.a.mg??0))[0],up=ms.filter(x=>x.p!==null).sort((a,b)=>b.p-a.p),al=alerts(y).filter(a=>a[0].t==='torneo'&&(st.rtm===''||+a[0].a.slice(5,7)===+st.rtm+1));
  const tl=ms.filter(x=>x.a.n&&x.a.R<0);
  const claves=[best&&best.a.R>0?(tl.length||best.a.R>t.R?'La mayor aportación es la de '+MS[best.md].toLowerCase()+', con '+eur(best.a.R)+'.':MS[best.md]+' aportan el '+Math.round(best.a.R/t.R*100)+' % del resultado ('+eur(best.a.R)+').'):'',
   tl.length?'Pierden dinero: '+tl.map(x=>MS[x.md].toLowerCase()+' ('+eur(x.a.R)+')').join(', ')+'.':'',
   up.length>1?'Lo que más crece: '+MS[up[0].md].toLowerCase()+' ('+sg(up[0].p)+'). '+(up[up.length-1].p<0?'Lo que más cae: ':'Lo que menos crece: ')+MS[up[up.length-1].md].toLowerCase()+' ('+sg(up[up.length-1].p)+').':'',
   low?'El margen más bajo es el de '+MS[low.md].toLowerCase()+': '+(low.a.mg??0)+' %, frente al '+(t.mg??0)+' % del conjunto.':'',
   t.jug?'Cada jugador deja '+eur(t.pj)+' de ingreso y cuesta '+eur(t.cj)+(t0.jug?' (en '+per0+': '+eur(t0.pj)+' y '+eur(t0.cj)+').':'.'):'',
   (n=>{const f=(k,s1,s)=>{const c=al.filter(a=>a[4]===k).length;return (c===0?'ningún torneo':c===1?'1 torneo':c+' torneos')+' '+(c===1?s1:s)};const t=f('Pérdidas','con pérdidas','con pérdidas')+', '+f('Presupuesto','por debajo del presupuesto','por debajo del presupuesto')+' y '+f('Sin cerrar','con la cuenta sin cerrar','con la cuenta sin cerrar')+'.';return t[0].toUpperCase()+t.slice(1)})()].filter(Boolean);
  title=eur(t.R)+' de resultado en '+t.n+' torneos'+(p===null?'':', '+sg(p)+' frente a '+per0);
  copy='Torneos, '+per+': '+title+'. Ingresos '+eur(t.I)+', gastos '+eur(t.G)+', '+t.jug+' jugadores. '+claves.join(' ');
  kick='Informe de torneos · '+per;
  kp=[['Resultado',eur(t.R),p],['Ingresos',eur(t.I),pct(t.I,t0.I)],['Gastos',eur(t.G),pct(t.G,t0.G)],['Torneos',String(t.n),pct(t.n,t0.n)],['Jugadores',String(t.jug),pct(t.jug,t0.jug)]];
  const mx=Math.max(1,...ms.map(x=>Math.max(x.a.I,x.z.I)));
  body=clv(claves)+'<h3>Por modalidad</h3><div class="mcards">'+ms.map(x=>'<article data-st="--c:'+MC[x.md]+'"><h4><span class="dot"></span>'+esc(MS[x.md])+'</h4><b>'+eur(x.a.R)+'</b><em class="'+(x.p>=0?'up':'dw')+'">'+sg(x.p)+' frente a '+per0+'</em><div class="ig"><i data-st="width:'+(x.a.I/mx*100)+'%"></i><i class="gg" data-st="width:'+(x.a.G/mx*100)+'%"></i></div><p>'+x.a.n+' torneos · '+x.a.jug+' jugadores · margen '+(x.a.mg??0)+' %</p><p>Ingresos '+eur(x.a.I)+' · gastos '+eur(x.a.G)+'</p></article>').join('')+'</div><p class="cap">Barra de color: ingresos; barra gris: gastos.</p>'+
   '<h3>Tabla completa</h3>'+modTable(L,L0,per0)+
   '<h3>Detalle por torneo</h3>'+MOD.map(md=>{const l=L.filter(e=>e.sub===md).sort((a,b)=>a.a.localeCompare(b.a));if(!l.length)return '';const s=tstat(l);return '<details class="dt"><summary><span class="dot" data-st="--c:'+MC[md]+'"></span><b>'+esc(MS[md])+'</b><span>'+s.n+' torneos</span><span>'+eur(s.I)+' ingresos</span><strong>'+eur(s.R)+'</strong></summary><div class="scroll"><table><thead><tr><th>Torneo</th><th>Fecha</th><th>Jugadores</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Cuenta</th></tr></thead><tbody>'+l.map(e=>{const I=sum(e.eco.i),G=sum(e.eco.g);return '<tr class="click" data-o="'+e.id+'"><td>'+esc(e.n)+'</td><td>'+esc(sd(e.a))+'</td><td>'+(e.jug||'—')+'</td><td>'+eur(I)+'</td><td>'+eur(G)+'</td><td class="'+(I-G<0?'dw':'')+'">'+eur(I-G)+'</td><td>'+(e.a>TK?'Prevista':e.cerr?'Cerrada':'<span class="dw">Pendiente</span>')+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>Subtotal</td><td></td><td>'+s.jug+'</td><td>'+eur(s.I)+'</td><td>'+eur(s.G)+'</td><td>'+eur(s.R)+'</td><td></td></tr></tfoot></table></div></details>'}).join('')+
   '<h3>Conceptos de ingreso y gasto</h3>'+concepts(L)}
 else if(st.rt==='grupos'||st.rt==='eventos'){const g=genRep(st.rt,y,st.rtm);body=g.body;title=g.title;kick=g.kick;kp=g.kp;copy=g.copy}
 else if(st.rt==='mensual'){const L=inMonth(y,m,ty),L0=inMonth(y-1,m,ty),A=agg(L),B=agg(L0),p=pct(A.R,B.R);
  title=eur(A.R)+' de resultado con '+A.n+' eventos con cuenta';kick='Informe mensual · '+M[m]+' de '+y;kp=[['Resultado',eur(A.R),p],['Ingresos',eur(A.I),pct(A.I,B.I)],['Gastos',eur(A.G),pct(A.G,B.G)],['Eventos',String(E.filter(e=>live(e)&&ym(e)===y+'-'+p2(m+1)).length),null]];copy=title+'. Ingresos '+eur(A.I)+', gastos '+eur(A.G)+'. '+M[m]+' de '+(y-1)+': '+eur(B.R)+(p===null?'':' ('+sg(p)+')')+'.';
  body='<p class="lead">Ingresos de '+eur(A.I)+' y gastos de '+eur(A.G)+'. En '+M[m].toLowerCase()+' de '+(y-1)+' el resultado fue '+eur(B.R)+(p===null?'.':' ('+sg(p)+').')+'</p>'+tbl(rowT(L,L0),M[m].slice(0,3)+' '+(y-1))+modT(L,L0,M[m].slice(0,3)+' '+(y-1))+'<h3>Eventos del mes</h3>'+L.sort((a,b)=>a.a.localeCompare(b.a)).map(e=>'<button class="it" data-o="'+e.id+'" data-st="--c:'+T[e.t].c+'"><time>'+esc(sd(e.a))+'</time><i class="bar"></i><div><strong>'+esc(e.n)+'</strong><span>Ingresos '+eur(sum(e.eco.i))+' · gastos '+eur(sum(e.eco.g))+'</span></div><b>'+eur(sum(e.eco.i)-sum(e.eco.g))+'</b></button>').join('')}
 else if(st.rt==='anual'){const L=inYear(y,ty),L0=inYear(y-1,ty),A=agg(L),B=agg(L0),p=pct(A.R,B.R);
  title=eur(A.R)+' de resultado'+(p===null?'':', '+sg(p)+' frente a '+(y-1));kick='Informe anual · '+y;kp=[['Resultado',eur(A.R),p],['Ingresos',eur(A.I),pct(A.I,B.I)],['Gastos',eur(A.G),pct(A.G,B.G)],['Eventos con cuenta',String(A.n),pct(A.n,B.n)]];copy=title+'. Ingresos '+eur(A.I)+', gastos '+eur(A.G)+', '+A.n+' eventos.';
  body='<p class="lead">Ingresos de '+eur(A.I)+', gastos de '+eur(A.G)+' y '+A.n+' eventos con cuenta.'+(A.prev?' Incluye '+eur(A.prev)+' previstos de eventos aún no celebrados.':'')+'</p>'+tbl(rowT(L,L0),'Res. '+(y-1))+modT(L,L0,y-1)+'<h3>Por meses</h3><div class="scroll"><table><thead><tr><th>Mes</th><th>Eventos</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th></tr></thead><tbody>'+M.map((mn,i)=>{const a=agg(inMonth(y,i,ty));return '<tr><td>'+mn+'</td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td>'+eur(a.R)+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>Total</td><td>'+A.n+'</td><td>'+eur(A.I)+'</td><td>'+eur(A.G)+'</td><td>'+eur(A.R)+'</td></tr></tfoot></table></div>'}
 else{const mx=Math.max(1,...M.flatMap((_,i)=>[agg(inMonth(y,i,ty)).I,agg(inMonth(y-1,i,ty)).I]));const A=agg(inYear(y,ty)),B=agg(inYear(y-1,ty)),p=pct(A.I,B.I);
  title='Ingresos '+(p===null?'sin comparación':sg(p))+' frente a '+(y-1);kick='Comparativo · '+y+' y '+(y-1);kp=[['Ingresos '+y,eur(A.I),p],['Ingresos '+(y-1),eur(B.I),null],['Resultado '+y,eur(A.R),pct(A.R,B.R)],['Resultado '+(y-1),eur(B.R),null]];copy=title+'. '+y+': '+eur(A.I)+'; '+(y-1)+': '+eur(B.I)+'.';
  body='<p class="lead">Ingresos de cada mes: '+y+' en azul y '+(y-1)+' en gris.</p><div class="pairs">'+M.map((mn,i)=>{const a=agg(inMonth(y,i,ty)).I,b=agg(inMonth(y-1,i,ty)).I,q=pct(a,b);return '<div><h4>'+mn+'<span class="'+(q>=0?'up':'dw')+'">'+(q===null?'':sg(q))+'</span></h4><div class="pair a"><span>'+y+'</span><div class="tr"><i data-st="width:'+(a/mx*100)+'%"></i></div></div><div class="pair b"><span>'+(y-1)+'</span><div class="tr"><i data-st="width:'+(b/mx*100)+'%"></i></div></div></div>'}).join('')+'</div><h3>Por tipo</h3>'+tbl(rowT(inYear(y,ty),inYear(y-1,ty)),'Res. '+(y-1))+modT(inYear(y,ty),inYear(y-1,ty),y-1)}
 st.copy=copy;
 return '<section class="card rep"><div class="ctl"><div class="seg" role="group" aria-label="Informe">'+[['torneos','Torneos'],['grupos','Grupos'],['eventos','Eventos'],['mensual','Mensual'],['anual','Anual'],['comparativo','Comparativo']].map(([k,n])=>'<button data-rt="'+k+'" aria-pressed="'+(st.rt===k)+'">'+n+'</button>').join('')+'</div>'+(['torneos','grupos','eventos'].includes(st.rt)?'<select class="sel" id="rTM" aria-label="Periodo"><option value="">Todo el año</option>'+M.map((n,i)=>'<option value="'+i+'"'+(String(i)===st.rtm?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+(st.rt==='mensual'?'<select class="sel" id="rM" aria-label="Mes">'+M.map((n,i)=>'<option value="'+i+'"'+(i===m?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+'<select class="sel" id="rY" aria-label="Año">'+[2025,2026,2027].map(v=>'<option'+(v===y?' selected':'')+'>'+v+'</option>').join('')+'</select><button class="cp" id="cp" type="button">Copiar resumen</button></div><p class="kick">'+esc(kick)+'</p><h2>'+esc(title)+'</h2><div class="kstrip">'+kp.map(([l,v,q])=>'<div><small>'+esc(l)+'</small><b>'+esc(v)+'</b>'+(q===null||q===undefined?'':'<em class="'+(q>=0?'up':'dw')+'">'+sg(q)+'</em>')+'</div>').join('')+'</div>'+body+'<p class="cap foot">Importes sin IVA, por fecha del evento. Control de gestión, no contabilidad oficial. El restaurante no lleva importes.</p></section>'}
/* pintar */
function draw(){const B=document.body;B.dataset.tab=st.tab;const W=$('aviso');if(W){W.hidden=!LOADERR&&!st.toast;W.className='aviso'+(LOADERR?' err':'');W.innerHTML=LOADERR?esc(LOADERR)+' <button type="button" id="recargar">Reintentar</button>':esc(st.toast||'');if(st.toast){const t=st.toast;setTimeout(()=>{if(st.toast===t){st.toast='';const w=$('aviso');if(w&&!LOADERR)w.hidden=true}},3500)}}
 if(!LOADED){$('view').innerHTML='<p class="empty">'+(LOADERR?'No se ha podido cargar el calendario.':'Cargando el calendario…')+'</p>';$('det').innerHTML='';return}
 const float=st.tab!=='cal'||innerWidth<=980;B.classList.toggle('sheet',!!(st.sheet&&(st.sel||st.day)&&float));
 document.querySelectorAll('[data-tab]').forEach(b=>{if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.dataset.tab===st.tab)});
 ['vAno','vMes','vAg'].forEach(i=>$(i).setAttribute('aria-pressed',$(i).dataset.v===st.v));
 $('vseg').hidden=st.tab!=='cal';$('find').hidden=st.tab!=='cal';$('hoy').hidden=st.tab!=='cal';$('prev').hidden=$('nxt').hidden=st.tab==='inf';$('chips').hidden=st.tab==='inf';
 $('lbl').textContent=st.tab==='inf'?'Informes':st.tab==='fin'?'Finanzas '+st.y:st.v==='ano'?String(st.y):M[st.m]+' '+st.y;
 $('view').innerHTML=st.tab==='fin'?fin():st.tab==='inf'?inf():(st.v!=='ano'?next():'')+'<section class="card">'+(st.v==='ano'?ano():st.v==='mes'?mes():agenda())+'</section>';
 chips();det();save();fixSt()}
function shift(n){if(st.v==='ano'||st.tab!=='cal')st.y+=n;else{st.m+=n;if(st.m<0){st.m=11;st.y--}if(st.m>11){st.m=0;st.y++}}draw()}
function go(h){history.replaceState(null,'','#'+h);route();draw()}
function open(id){st.sel=id;st.sheet=true;draw();if(st.tab==='cal'&&innerWidth>980)return;const a=$('det');if(a)a.scrollTop=0}
document.addEventListener('click',ev=>{const t=ev.target;
 if(t.classList.contains('shade')){st.sheet=false;return draw()}
 const tr=t.closest('tr[data-o]');if(tr)return open(tr.dataset.o);
 const b=t.closest('button');if(!b)return;
 if(b.hasAttribute('data-close')){if(st.day&&!st.form){st.day=null;st.sel=null;st.sheet=false;return draw()}st.day=null;const wasForm=!!st.form;st.form=null;if(wasForm&&st.sel&&!st.form){if(!(st.tab==='cal'&&innerWidth>980)){st.sheet=false}return draw()}st.sheet=false;if(!(st.tab==='cal'&&innerWidth>980))return draw();st.sel=null;return draw()}
 if(b.dataset.tab){st.sheet=false;return go(b.dataset.tab==='cal'?st.v:b.dataset.tab==='fin'?'finanzas':'informes')}
 if(b.dataset.rt){st.rt=b.dataset.rt;return draw()}
 if(b.dataset.io){st.io=b.dataset.io;return draw()}
 if(b.id==='cp'){navigator.clipboard?.writeText(st.copy).then(()=>{b.textContent='Copiado'},()=>{b.textContent='No se pudo copiar'});return}
 if(b.dataset.del)return delApunte(b.dataset.del);
 if(b.id==='nuevo'){st.form={kind:'ev'};st.sheet=true;return draw()}
 if(b.dataset.edit){st.form={kind:'ev',id:b.dataset.edit};st.sheet=true;return draw()}
 if(b.dataset.ges){st.form={kind:'ges',id:b.dataset.ges};st.sheet=true;return draw()}
 if(b.hasAttribute('data-back')){st.form=null;return draw()}
 if(b.id==='fDel')return delEvento();
 if(b.id==='recargar')return load();
 if(b.dataset.v)return go(b.dataset.v);
 if(b.dataset.t){st.on[b.dataset.t]=!st.on[b.dataset.t];return draw()}
 if(b.dataset.o){if(!b.closest('#det'))st.day=null;const e=E.find(x=>x.id===b.dataset.o);if(b.closest('.next')&&st.tab==='cal'){const d=fd(e.a<TK&&e.b>=TK?TK:e.a);st.y=d.getFullYear();st.m=d.getMonth()}return open(e.id)}
 if(b.dataset.day&&(st.v==='ano'||b.classList.contains('more'))&&st.tab==='cal'){const es=on(b.dataset.day);if(!es.length)return;st.form=null;if(es.length===1){st.day=null;return open(es[0].id)}st.day=b.dataset.day;st.sel=null;st.sheet=true;draw();const a=$('det');if(a)a.scrollTop=0;return}
 if(b.hasAttribute('data-dia')){st.sel=null;return draw()}
 if(b.dataset.day){st.day=null;const d=fd(b.dataset.day);st.y=d.getFullYear();st.m=d.getMonth();go('agenda');const h=document.getElementById('d'+b.dataset.day);if(h)h.scrollIntoView({block:'center'});return}
 if(b.dataset.m){st.m=+b.dataset.m;return go('mes')}
 if(b.id==='prev')return shift(-1);if(b.id==='nxt')return shift(1);
 if(b.id==='hoy'){st.y=now.getFullYear();st.m=now.getMonth();return draw()}
});
document.addEventListener('submit',ev=>{const id=ev.target.id;if(!['gF','fEv','fGe'].includes(id))return;ev.preventDefault();if(!EDIT)return;if(id==='gF')addApunte();if(id==='fEv')saveEvento();if(id==='fGe')saveGestion()});
document.addEventListener('change',ev=>{const i=ev.target.id;if(i==='rM'){st.rm=+ev.target.value;draw()}if(i==='rTM'){st.rtm=ev.target.value;draw()}if(i==='rY'){st.ry=+ev.target.value;draw()}if(i==='pub'){st.pub=ev.target.value;draw()}if(i==='mod'){st.mod=ev.target.value;draw()}});
document.addEventListener('input',ev=>{if(ev.target.id==='q'){st.q=ev.target.value.trim().toLowerCase();draw()}if(ev.target.id==='iq'){st.iq=ev.target.value.trim().toLowerCase();const p=ev.target.selectionStart;draw();const n=$('iq');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(st.sheet||st.form||st.day)){st.sheet=false;st.form=null;if(st.day){st.day=null;st.sel=null}return draw()}if(e.target.matches('input,select')||st.tab==='inf')return;if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1)});
addEventListener('hashchange',()=>{route();draw()});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(draw,150)});
function fixSt(){document.querySelectorAll('[data-st]').forEach(n=>{n.getAttribute('data-st').split(';').forEach(d=>{const k=d.indexOf(':');if(k>0)n.style.setProperty(d.slice(0,k).trim(),d.slice(k+1).trim())});n.removeAttribute('data-st')})}
let watch=null;
function start(){const api=window.CNGCalendarioCompartido;if(!api||!api.sb)return;
 api.sb.auth.onAuthStateChange((ev,s)=>{document.body.classList.toggle('in',!!s);if(s){if(!LOADED&&!BUSY)setTimeout(load,0)}else{E=[];LOADED=null;ROL=null;ECO=false;EDIT=false;document.body.classList.remove('eco','edit');st.sel=null;st.form=null}});
 api.sb.auth.getSession().then(r=>{const ok=!!(r&&r.data&&r.data.session);document.body.classList.toggle('in',ok);if(ok)load()}).catch(()=>{});
 clearInterval(watch);watch=setInterval(()=>{if(LOADED&&!st.form&&document.visibilityState==='visible'&&!document.activeElement.matches('input,select,textarea'))load()},5*60*1000)}
/* alta y edición (solo Dirección; Supabase lo vuelve a comprobar con es_sergio) */
const opt=(v,l,s)=>'<option value="'+esc(v)+'"'+(s?' selected':'')+'>'+esc(l)+'</option>';
const fld=(lab,html,cls)=>'<label class="f'+(cls?' '+cls:'')+'"><span>'+lab+'</span>'+html+'</label>';
const inp=(id,v,extra)=>'<input id="'+id+'" value="'+esc(v??'')+'" '+(extra||'type="text"')+'>';
function formEvento(e){const x=e?e.raw:{tipo:'ocio',estado:'programado',publico:false,fecha_inicio:key(st.y,st.m,Math.min(28,now.getDate()))};
 return '<form class="frm" id="fEv" novalidate><button type="button" class="x" data-close aria-label="Cerrar">✕</button><h2>'+(e?'Editar evento':'Nuevo evento')+'</h2><p class="when">Los torneos llegan de la hoja TORNEOS; aquí se dan de alta los demás eventos.</p>'+
 fld('Tipo','<select id="fTipo">'+[['grupo','Grupo de extranjeros'],['restaurante','Restaurante'],['ocio','Cultura y ocio'],['otro','Otro evento']].map(([v,l])=>opt(v,l,x.tipo===v)).join('')+'</select>')+
 fld('Nombre',inp('fNom',x.nombre,'type="text" maxlength="160" required'))+
 '<div class="f2">'+fld('Empieza',inp('fIni',x.fecha_inicio,'type="date" required'))+fld('Termina',inp('fFin',x.fecha_fin,'type="date"'))+'</div>'+
 '<div class="f2">'+fld('Hora',inp('fHora',x.hora_inicio,'type="time"'))+fld('Estado','<select id="fEst">'+['propuesta','programado','confirmado','completo','celebrado','cancelado'].map(v=>opt(v,ESTADO[v],x.estado===v)).join('')+'</select>')+'</div>'+
 '<div class="f2">'+fld('Clase o subtipo',inp('fSub',x.subtipo,'type="text" maxlength="60" list="dlSub" placeholder="Cine, cena, formación…"'))+fld('País del grupo',inp('fPais',x.pais,'type="text" maxlength="60" placeholder="Solo grupos"'),'pais')+'</div>'+
 fld('Lugar',inp('fLug',x.lugar,'type="text" maxlength="120"'))+
 '<div class="f2">'+fld('Lleva',inp('fResp',x.responsable,'type="text" maxlength="80" placeholder="Área o persona"'))+fld('Cupo',inp('fCupo',x.cupo,'type="number" min="1" step="1" inputmode="numeric"'))+'</div>'+
 fld('Asistentes, jugadores o comensales',inp('fAsis',x.asistentes,'type="number" min="0" step="1" inputmode="numeric"'))+
 fld('Enlace (https)',inp('fEnl',x.enlace,'type="url" maxlength="500" placeholder="https://"'))+
 fld('Descripción','<textarea id="fDesc" maxlength="2000" rows="3">'+esc(x.descripcion||'')+'</textarea>')+
 fld('Notas internas (solo Dirección)','<textarea id="fNot" maxlength="2000" rows="2">'+esc(x.notas_internas||'')+'</textarea>')+
 '<label class="chk"><input id="fPub" type="checkbox"'+(x.publico?' checked':'')+'> Visible para los invitados del calendario</label>'+
 '<p class="msg" id="fMsg" role="alert"></p><div class="acts"><button class="pri" type="submit">Guardar</button>'+(e?'<button type="button" id="fDel" class="dng">Borrar evento</button>':'')+'</div>'+
 '<datalist id="dlSub">'+['Cine','Música','Cena','Menú especial','Brunch','Cata','Evento de empresa','Formación','Institucional','Grupo de agencia'].map(v=>'<option value="'+v+'">').join('')+'</datalist></form>'}
function formGestion(e){const p=e.eco.pres||{i:0,g:0};
 return '<form class="frm" id="fGe" novalidate><button type="button" class="x" data-close aria-label="Cerrar">✕</button><h2>Datos de gestión</h2><p class="when">'+esc(e.n)+'</p>'+
 (e.t==='torneo'?fld('Modalidad','<select id="gMod">'+MOD.concat([SC]).map(m=>opt(KMOD[m],m,e.sub===m)).join('')+'</select>')+(e.modProv?'<p class="cap">Ahora está con la clasificación provisional por código'+(e.codigo?' ('+esc(e.codigo)+')':'')+'. Al guardar queda fijada.</p>':'')+fld('Jugadores',inp('gJug',e.jug,'type="number" min="0" step="1" inputmode="numeric"')):'')+
 '<div class="f2">'+fld('Ingresos previstos (€)',inp('gPi',p.i||'','type="number" min="0" step="0.01" inputmode="decimal"'))+fld('Gastos previstos (€)',inp('gPg',p.g||'','type="number" min="0" step="0.01" inputmode="decimal"'))+'</div>'+
 '<label class="chk"><input id="gCer" type="checkbox"'+(e.cerr?' checked':'')+'> Cuenta cerrada: ya están todos los ingresos y gastos</label>'+
 '<p class="msg" id="fMsg" role="alert"></p><div class="acts"><button class="pri" type="submit">Guardar</button><button type="button" data-back>Volver a la ficha</button></div></form>'}
const val=id=>{const n=$(id);return n?n.value.trim():''};
const intOrNull=v=>v===''?null:(Number.isInteger(+v)&&+v>=0?+v:NaN);
const centsOf=v=>{if(v==='')return null;const n=Math.round(parseFloat(String(v).replace(',','.'))*100);return Number.isSafeInteger(n)&&n>=0?n:NaN};
async function write(fn,okMsg){const m=$('fMsg')||$('gMsg');if(m)m.textContent='Guardando…';const sb=window.CNGCalendarioCompartido.sb;
 try{const r=await fn(sb);if(r&&r.error){if(m)m.textContent=r.error.code==='42501'?'Sin permiso para guardar.':'No se ha guardado: '+(r.error.message||'error');return false}}
 catch(e){if(m)m.textContent='Sin conexión: no se ha guardado.';return false}
 if(okMsg)st.toast=okMsg;await load();return true}
async function saveEvento(){const tipo=val('fTipo'),nombre=val('fNom'),ini=val('fIni'),fin=val('fFin'),enl=val('fEnl'),cupo=intOrNull(val('fCupo')),asis=intOrNull(val('fAsis')),m=$('fMsg');
 if(nombre.length<2)return m.textContent='Escribe el nombre del evento.';if(!/^\d{4}-\d{2}-\d{2}$/.test(ini))return m.textContent='Falta la fecha de inicio.';if(fin&&fin<ini)return m.textContent='La fecha de fin es anterior a la de inicio.';
 if(enl&&!/^https:\/\/[^\s<>"']+$/.test(enl))return m.textContent='El enlace tiene que empezar por https://';if(Number.isNaN(cupo)||cupo===0)return m.textContent='El cupo tiene que ser un número entero mayor que cero.';if(Number.isNaN(asis))return m.textContent='Los asistentes tienen que ser un número entero.';
 const row={tipo,nombre,fecha_inicio:ini,fecha_fin:fin||null,hora_inicio:val('fHora')||null,estado:val('fEst'),subtipo:val('fSub')||null,pais:tipo==='grupo'?(val('fPais')||null):null,lugar:val('fLug')||null,responsable:val('fResp')||null,cupo,asistentes:asis,enlace:enl||null,descripcion:val('fDesc')||null,notas_internas:val('fNot')||null,publico:$('fPub').checked};
 const id=st.form.id?E.find(x=>x.id===st.form.id)?.ref:null;
 const ok=await write(sb=>id?sb.from('eventos_cng').update(row).eq('id',id).select('id'):sb.from('eventos_cng').insert(row).select('id'),id?'Evento guardado':'Evento creado');
 if(ok){st.form=null;st.sel=id?st.sel:null;draw()}}
async function saveGestion(){const e=E.find(x=>x.id===st.form.id);if(!e)return;const m=$('fMsg');const pi=centsOf(val('gPi')),pg=centsOf(val('gPg')),jug=e.t==='torneo'?intOrNull(val('gJug')):null;
 if(Number.isNaN(pi)||Number.isNaN(pg))return m.textContent='Los importes tienen que ser números positivos.';if(Number.isNaN(jug))return m.textContent='Los jugadores tienen que ser un número entero.';
 const row={origen:e.src,ref:e.ref,presupuesto_ingresos_cents:pi,presupuesto_gastos_cents:pg,cerrada:$('gCer').checked};if(e.t==='torneo'){row.modalidad=val('gMod');row.jugadores=jug}
 if(await write(sb=>sb.from('eventos_cuentas').upsert(row,{onConflict:'origen,ref'}).select('ref'),'Datos de gestión guardados')){st.form=null;draw()}}
async function delEvento(){const e=E.find(x=>x.id===st.form.id);if(!e||!confirm('¿Borrar «'+e.n+'» y todos sus apuntes? No se puede deshacer.'))return;
 if(await write(sb=>sb.from('eventos_cng').delete().eq('id',e.ref).select('id'),'Evento borrado')){st.form=null;st.sel=null;st.sheet=false;draw()}}
async function addApunte(){const e=E.find(x=>x.id===st.sel);if(!e)return;const v=centsOf($('gI').value.trim()),c=$('gC').value.trim(),g=$('gMsg');
 if(!(v>0))return g.textContent='Escribe un importe mayor que cero.';if(c.length<2)return g.textContent='Escribe el concepto.';
 await write(sb=>sb.from('eventos_apuntes').insert({origen:e.src,ref:e.ref,clase:$('gK').value==='i'?'ingreso':'gasto',concepto:c.slice(0,80),importe_cents:v}).select('id'),'Apunte guardado')}
async function delApunte(id){const e=E.find(x=>x.id===st.sel);const l=e&&e.eco.i.concat(e.eco.g).find(z=>z[3]===id);if(!l||!confirm('¿Quitar «'+l[0]+'» ('+eur(l[2])+')?'))return;
 await write(sb=>sb.from('eventos_apuntes').delete().eq('id',id).select('id'),'Apunte quitado')}

draw();start();

})();
