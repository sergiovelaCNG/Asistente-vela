/* Calendario de eventos del CNG · eventos-cng 3.0.3 (V14.4 · P230, 21/12/2026: en móvil sin recuadros de tipos ni caja de GolfDirecto; todo dentro de «Filtros». Antes 3.0.2 (V14.3: móvil como app —pestañas abajo, botón + flotante, leyenda bajo el día, ficha con acciones en rejilla—. Antes 3.0.1: presentación en móvil —filtros plegados, GolfDirecto en una línea, agenda sin panel duplicado—. Antes 3.0.0 (V14 · P230: diseño de la maqueta aprobada «Calendario-CNG-V14» sobre los datos reales de Supabase, sin almacenamiento local de eventos ni datos de ejemplo. Vistas año/mes/semana/agenda con panel lateral del día; alta de torneos sin la hoja (tor_crear, varias pruebas), duplicar y nueva edición (tor_duplicar), nombre/fechas/estado editables sin cambiar el identificador (tor_editar V2), cancelar y recuperar; tipologías Federativo, Abierto propio CNG, Abierto externo, Privado, Pool, Interclubes, Escuela y Otros; ocupación separada de la tipología; salidas con cálculo de capacidad e incompatibilidades; mantenimiento del campo como tipo propio; coincidencias; preparación del torneo por apartados con evidencia; GolfDirecto diario a las 06:30 con «Actualizar ahora» (tor_gd_pedir). «Cultura y ocio» desaparece: lo histórico se ve como Otros eventos.) Antes: eventos-cng 2.2.0 (V13.4 · P229, 19/12/2026: «Gestionar» edita cualquier apartado del torneo o del evento, cobros incluidos; lo corregido a mano manda sobre la hoja y GolfDirecto y ninguna sincronización lo pisa). Antes: eventos-cng 2.1.0 (V13.3 · P228, 19/12/2026: datos vivos de GolfDirecto —economico.golfdirecto y organizativo.sincronizacion—, antigüedad y fallos visibles). Antes: eventos-cng 2.0.0 (V13.1, 19/12/2026). Rediseño según la maqueta «Calendario-CNG-Propuesta».
   Base funcional: eventos-cng 1.0.1 + P224 (Agenda por defecto en el móvil). Se conservan datos, permisos, cálculos y escrituras.
   Torneos (hoja TORNEOS vía cal_compartido) + grupos de extranjeros, restaurante, mantenimiento del campo y otros eventos (cal_eventos).
   Lo que ve cada persona lo decide Supabase (cal_rol): Dirección todo y edita; Finanzas ve la economía; invitados solo lo público, sin importes.
   Sin datos embebidos, sin claves secretas, sin estilos ni scripts en línea (CSP) y sin modelos de IA: todo es determinista.
   Importes: control de gestión, no contabilidad oficial; sin IVA; restaurante sin importes (subcontrata). */
(function () {
'use strict';

/* ---------- tipos, modalidades y colores ---------- */
const TSN={torneo:'Torneos',grupo:'Grupos',rest:'Restaurante',mant:'Mantenim.',otro:'Otros'};
const T={torneo:{n:'Torneos de golf',c:'#1857ac',t:'#dfedff'},grupo:{n:'Grupos de extranjeros',c:'#076b72',t:'#d8f3f1'},rest:{n:'Restaurante',c:'#93500c',t:'#ffedcf'},mant:{n:'Mantenimiento',c:'#935c06',t:'#fff1ce'},otro:{n:'Otros eventos',c:'#664492',t:'#efe5ff'}};
const TK0=Object.keys(T);
const AP='Abierto · propio del CNG',AE='Abierto · de empresa externa',FE='Federativo',PV='Privado · cierra el campo',PO='Pool · entre amigos',IC='Interclubes',ES='Escuela',OT='Otros';
const SC='Sin clasificar';const MOD=[AP,AE,FE,PV,PO,IC,ES,OT,SC];
/* Colores de la maqueta: federativo azul, abierto propio verde, pool morado, abierto de empresa naranja, privado granate, sin clasificar gris. */
const MCC={[FE]:['#1857ac','#dfedff'],[AP]:['#026750','#d6f1e5'],[PO]:['#6542a1','#ede4fe'],[AE]:['#9b480c','#ffe6cc'],[PV]:['#8c3051','#fce0eb'],[IC]:['#156478','#dbf3fc'],[ES]:['#336688','#deeffc'],[OT]:['#5b5f86','#e8e9f6'],[SC]:['#53677d','#e9eff6']};
const MC=Object.fromEntries(MOD.map(m=>[m,MCC[m][0]]));
const MS={[AP]:'Abiertos propios',[AE]:'Abiertos de empresas',[FE]:'Federativos',[PV]:'Privados',[PO]:'Pools',[IC]:'Interclubes',[ES]:'Escuela',[OT]:'Otros torneos',[SC]:'Por clasificar'};
const MN={[AP]:'Abierto propio CNG',[AE]:'Abierto externo',[FE]:'Federativo',[PV]:'Privado',[PO]:'Pool',[IC]:'Interclubes',[ES]:'Escuela',[OT]:'Otros',[SC]:'Por clasificar'};
const MODORD=[FE,AP,AE,PV,PO,IC,ES,OT,SC];
const FIN=['torneo','grupo','mant','otro'];
const M=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const now=new Date(),TK=now.getFullYear()+'-'+p2(now.getMonth()+1)+'-'+p2(now.getDate());
const key=(y,m,d)=>y+'-'+p2(m+1)+'-'+p2(d);
const fd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const d=fd(k);d.setDate(d.getDate()+n);return key(d.getFullYear(),d.getMonth(),d.getDate())};
const TOM=addD(TK,1);
const wd=k=>fd(k).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
const sd=k=>fd(k).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
const MAB=k=>M[+k.slice(5,7)-1].slice(0,3).toUpperCase();
const eur=n=>(n<0?'−':'')+String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €';
const eur2=n=>(n<0?'−':'')+Math.abs(n).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €';
const pct=(a,b)=>b>0?Math.round((a-b)/b*100):null;
const sg=p=>p===null?'—':(p>=0?'+':'−')+Math.abs(p)+' %';
const sum=a=>a.reduce((s,x)=>s+x[2],0);
const ND='No disponible';
const GD='GolfDirecto · automático',MA='Apunte manual';
const MODK={AP,AE,FE,PV,PO,IC,ES,OT,SC},KMOD=Object.fromEntries(Object.entries(MODK).map(([k,v])=>[v,k]));
const TIPO={grupo:'grupo',restaurante:'rest',mantenimiento:'mant',ocio:'otro',otro:'otro'};/* «ocio» solo para filas históricas: se muestran como Otros eventos */
const TIPO_DB={grupo:'grupo',rest:'restaurante',mant:'mantenimiento',otro:'otro'};
/* V14 · estados de planificación (maqueta) y su equivalencia con los estados guardados */
const PLAN={planificacion:'En planificación',provisional:'Provisional',confirmado:'Confirmado',completo:'Completo',celebrado:'Celebrado',cancelado:'Cancelado'};
const PLAN_DE={propuesta:'planificacion',programado:'provisional',programada:'provisional',confirmado:'confirmado',confirmada:'confirmado',completo:'completo',completa:'completo',celebrado:'celebrado',celebrada:'celebrado',cancelado:'cancelado',cancelada:'cancelado'};
const planDe=s=>PLAN_DE[String(s||'').toLowerCase()]||'provisional';
const EV_DE_PLAN={planificacion:'propuesta',provisional:'programado',confirmado:'confirmado',completo:'completo',celebrado:'celebrado',cancelado:'cancelado'};
const MANT=['Pinchado','Micropinchado','Recebo','Tratamientos','Cierres','Obras','Mantenimiento extraordinario'];
const ESPACIOS=['Campo','Tee 1','Tee 10','Cancha de prácticas','Escuela','Restaurante','Sala','Otros'];
const OCUP={completa:'Ocupación completa',parcial:'Ocupación parcial',sin_bloqueo:'Sin bloqueo'};
const SALIDAS=['A tiro','Por el tee 1','Por los tees 1 y 10','Escalonada'];
const PREP=[['circular','Circular'],['reglamento','Reglamento'],['cartel','Cartel'],['golfdirecto','GolfDirecto'],['bloqueos_gm','Bloqueos GolfManager'],['inscripciones','Inscripciones'],['horarios','Horarios'],['tarjetas','Tarjetas'],['campo','Preparación del campo'],['caddy_master','Caddy Master'],['premios','Premios'],['restaurante','Restaurante'],['cierre_economico','Cierre económico']];
const PEST={completado:['Completado','ok'],pendiente:['Pendiente','pend'],en_riesgo:['En riesgo','risk'],no_aplica:['No aplicable','na'],sin_evaluar:['Sin evaluar','nd']};
const ESTADO={propuesta:'Propuesta',programado:'Programado',programada:'Programada',confirmado:'Confirmado',completo:'Completo',cancelado:'Cancelado',cancelada:'Cancelada',celebrado:'Celebrado'};
const urlOk=u=>typeof u==='string'&&/^https:\/\/[^\s<>"']+$/.test(u.trim())?u.trim():'';
const ic=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const I={fil:ic('M4 6h16M7 12h10M10 18h4'),r:ic('M9 5l7 7-7 7'),l:ic('M15 5l-7 7 7 7'),x:ic('M6 6l12 12M6 18L18 6'),up:ic('M7 17L17 7M8 7h9v9'),doc:ic('M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4'),clock:ic('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2'),ppl:ic('M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2'),flag:ic('M5 22V2l14 5-14 5M2 22h7'),bars:ic('M4 20V4h5v16zM15 20V8h5v12z'),pin:ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5'),user:ic('M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a7 7 0 0 1 7-6h2a7 7 0 0 1 7 6v1'),filt:ic('M3 5h18M6 12h12M10 19h4'),link:ic('M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'),glob:ic('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18'),plus:ic('M12 5v14M5 12h14'),copy:ic('M9 9h11v11H9zM5 15H4V4h11v1'),edit:ic('M4 20h4L19 9l-4-4L4 16zM13 7l4 4'),ref:ic('M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4'),golf:ic('M12 18V3l7 4-7 4M8 21h8'),group:ic('M16 11a3 3 0 1 0 0-6M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a6 6 0 0 1 12 0v1M17 14a5 5 0 0 1 5 5v2'),meal:ic('M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2 0-3 3-3 7h3'),maint:ic('M14 7l3-3 3 3-3 3M4 20l9-9M12 4l8 8'),other:ic('M4 5h16v16H4zM4 10h16M9 3v4M15 3v4'),dl:ic('M12 4v11M7 10l5 5 5-5M5 20h14'),prt:ic('M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z')};
/* Modalidad provisional a partir del código de la hoja TORNEOS (pendiente de la reclasificación de Dirección). Se puede cambiar por torneo. */
const modDe=c=>{const k=String(c.codigo||'').toUpperCase(),cat=String(c.categoria||'').toUpperCase();return k==='F'?FE:(k==='PO'||cat==='POOL')?PO:k==='PR'?PV:k==='P'?AP:k==='A'?AE:SC};
/* Colores de cada evento: los torneos por modalidad; el resto, por tipo. */
const col=e=>e.t==='torneo'?MCC[e.sub]||MCC[SC]:[T[e.t].c,T[e.t].t];
const sty=e=>{const c=col(e);return ' data-st="--c:'+c[0]+';--t:'+c[1]+'"'};
const styM=m=>' data-st="--c:'+MCC[m][0]+';--t:'+MCC[m][1]+'"';
const styT=k=>' data-st="--c:'+T[k].c+';--t:'+T[k].t+'"';
const tipoTxt=e=>e.t==='torneo'?MN[e.sub]||SC:e.t==='grupo'?'Grupo de extranjeros'+(e.pais?' · '+e.pais:''):T[e.t].n+(e.sub?' · '+e.sub:'');

/* ---------- nombre breve (reglas deterministas; nunca cambia el nombre guardado) ---------- */
const SIG=new Set(['FGM','RFGM','RFEG','CNG','MAJ','WAGC','COE','RM','II','III','IV','VI','VII','VIII','IX','XI','XII','PGA','LET','R&A','USGA','UE']);
const MIN=new Set(['de','del','la','las','el','los','y','e','en','por','a','vs','al','con','para','que']);
const ABR={TOR:'Torneo',CTO:'Cto.',CAT:'cat.',T:'Torneo',AM:'Amateur',FUND:'Fundación'};
function titulo(s){return s.split(/(\s+)/).map((w,i)=>{if(/^\s+$/.test(w)||!w)return w;const u=w.toUpperCase().replace(/[.,]$/,'');
  if(ABR[u]&&i>0)return ABR[u];if(ABR[u]&&i===0)return ABR[u];
  if(SIG.has(u))return w.toUpperCase();
  const letters=w.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g,'');
  const caps=letters&&(letters===letters.toUpperCase()||(/^[a-záéíóúüñ][A-ZÁÉÍÓÚÜÑ]+$/.test(letters)));
  const low=letters&&letters===letters.toLowerCase();
  if(!caps&&!low)return w;
  const lw=w.toLowerCase();if(i>0&&MIN.has(lw))return lw;
  return lw.charAt(0).toUpperCase()+lw.slice(1)}).join('')}
function corto(e){
 if(e.src!=='competicion')return e.n;
 let s=String(e.oficial||'').trim();
 if(s){s=s.replace(/^(?:[IVXLC]+|\d+\.?[ºª]?)\s+(?=\S)/,'').replace(/\s+by\s+.*$/i,'').replace(/^Torneo\s+(?=\S+\s+\S+)/i,'');return s.length>=3?s:e.n}
 s=String(e.hoja||e.n||'').trim().replace(/\s+/g,' ');
 s=s.replace(/^(?:F|P|PO|PR|A|AB|PB|POOL)\s+(?=\S)/i,'');
 s=s.replace(/^(?:[IVX]+)\s+(?=\S)/,'').replace(/\s+by\s+.*$/i,'');
 const L=s.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g,'');let t;
 if(L&&L===L.toLowerCase())t=s.charAt(0).toUpperCase()+s.slice(1);      // todo en minúsculas: solo la inicial
 else if(L&&L!==L.toUpperCase())t=s;                                      // escrito a mano con mayúsculas y minúsculas: tal cual
 else t=titulo(s);                                                        // todo en mayúsculas: tipo título
 return t.length>=2?t:e.n}

/* ---------- datos ---------- */
let E=[],ROL=null,ECO=false,EDIT=false,LOADED=null,LOADERR='',BUSY=false,YEARS=[],GDG=null,ISS=new Map(),GDBUSY=false;
const cents=v=>Number.isSafeInteger(v)?v/100:0;
function build(comp,ev){
 const cu=new Map((ev.cuentas||[]).map(c=>[c.origen+':'+c.ref,c]));
 const ap=new Map();(ev.apuntes||[]).forEach(a=>{const k=a.origen+':'+a.ref;if(!ap.has(k))ap.set(k,[]);ap.get(k).push(a)});
 const ctl=new Map();(comp.controles||[]).forEach(x=>{if(!x||!x.competicion_id)return;if(!ctl.has(x.competicion_id))ctl.set(x.competicion_id,[]);ctl.get(x.competicion_id).push(x)});
 const ecoOf=(k,extra)=>{const c=cu.get(k),l=ap.get(k)||[];const i=l.filter(a=>a.clase==='ingreso').map(a=>[a.concepto,MA+(a.nota?' · '+a.nota:''),cents(a.importe_cents),a.id]),g=l.filter(a=>a.clase==='gasto').map(a=>[a.concepto,MA+(a.nota?' · '+a.nota:''),cents(a.importe_cents),a.id]);
  if(extra)i.unshift(extra);return{i,g,pres:{i:c?cents(c.presupuesto_ingresos_cents):0,g:c?cents(c.presupuesto_gastos_cents):0},hasPres:!!(c&&(c.presupuesto_ingresos_cents||c.presupuesto_gastos_cents)),trk:!!(c||l.length||extra)}};
 const out=[];
 (comp.fichas||[]).forEach(c=>{if(!c||!c.id||!/^\d{4}-\d{2}-\d{2}$/.test(c.fecha_inicio||''))return;const k='competicion:'+c.id,cc=cu.get(k)||{};
  const Mc=c.organizativo&&c.organizativo.ficha_manual&&c.organizativo.ficha_manual.campos&&typeof c.organizativo.ficha_manual.campos==='object'?c.organizativo.ficha_manual.campos:{};/* P229: cobros corregidos a mano */
  const g2=c.economico&&c.economico.golfdirecto&&typeof c.economico.golfdirecto==='object'&&Number.isSafeInteger(c.economico.golfdirecto.neto_cents)?c.economico.golfdirecto:null;/* P228: lectura vigente de GolfDirecto */
  const gd=g2?{coverage:'complete',captured:g2.leido_at,paid_operations:g2.operaciones,is_final_balance:false,vat:g2.iva&&g2.iva!=='no determinado'?g2.iva:'unknown',finance_validated:!!g2.validado_finanzas,currency:'EUR',paid_amount_cents:g2.neto_cents,cobrado_cents:g2.cobrado_cents,devuelto_cents:g2.devuelto_cents,devoluciones:g2.devoluciones,vivo:1}:c.economico&&c.economico.golfdirecto_captura_parcial,gl=gd&&gd.currency==='EUR'&&Number.isSafeInteger(gd.paid_amount_cents)&&(gd.vivo||gd.paid_amount_cents>0)?[gd.vivo?'Inscripciones cobradas en GolfDirecto (neto de devoluciones)':'Inscripciones cobradas en GolfDirecto',GD+(gd.vivo&&gd.devuelto_cents?' · cobrado '+eur2(gd.cobrado_cents/100)+', devuelto '+eur2(gd.devuelto_cents/100):''),gd.paid_amount_cents/100,null]:null;
  const glM=Number.isSafeInteger(Mc.cobros_cents)?['Inscripciones cobradas (corregido a mano)',(Mc.cobros_nota?String(Mc.cobros_nota)+' · ':'')+(gl?'GolfDirecto: '+eur2(gd.paid_amount_cents/100):'GolfDirecto: sin lectura'),Mc.cobros_cents/100,null,1]:gl;
  const eco=ECO?ecoOf(k,glM):{i:[],g:[],pres:{i:0,g:0},none:1,hidden:1};const est=String(c.estado||'').toLowerCase();
  const org=c.organizativo&&typeof c.organizativo==='object'?c.organizativo:{};const fm=org.ficha_manual&&typeof org.ficha_manual==='object'?org.ficha_manual:{},M=fm.campos&&typeof fm.campos==='object'?fm.campos:{},hayM=Object.keys(M).length>0;const exp=org.calendario_expediente&&typeof org.calendario_expediente==='object'?org.calendario_expediente:{};
  const fa=/^\d{4}-\d{2}-\d{2}$/.test(M.fecha_inicio||'')?M.fecha_inicio:c.fecha_inicio,fb0=/^\d{4}-\d{2}-\d{2}$/.test(M.fecha_fin||'')?M.fecha_fin:(M.fecha_inicio&&!M.fecha_fin&&c.fecha_fin&&c.fecha_inicio?addD(fa,Math.round((fd(c.fecha_fin)-fd(c.fecha_inicio))/864e5)):c.fecha_fin),plan=M.estado_plan&&PLAN[M.estado_plan]?M.estado_plan:planDe(est);
  const fev=org.ficha_evento&&typeof org.ficha_evento==='object'?org.ficha_evento:{},izv=fev.inscripciones&&typeof fev.inscripciones==='object'?fev.inscripciones:{};
  out.push({id:'c:'+c.id,src:'competicion',ref:c.id,t:'torneo',n:M.nombre_oficial||c.nombre_oficial||M.nombre||c.nombre||'Competición',hoja:M.nombre||c.nombre||'',hojaOrig:c.nombre||'',hojaA:c.fecha_inicio,hojaB:c.fecha_fin&&c.fecha_fin>=c.fecha_inicio?c.fecha_fin:c.fecha_inicio,oficial:M.nombre_oficial||c.nombre_oficial||'',a:fa,b:fb0&&fb0>=fa?fb0:fa,h:M.salida_hora||c.salida||(fev.salida&&/^\d{2}:\d{2}/.test(fev.salida.hora||'')?fev.salida.hora.slice(0,5):''),hf:M.fin_ocupacion||'',l:M.espacio||'',ocup:M.ocupacion||'',fuente:c.fuente||'hoja',serie:c.serie||'',plan,
   cupoN:Number.isInteger(M.cupo)?M.cupo:Number.isInteger(fev.cupo)?fev.cupo:Number.isInteger(c.cupo)?c.cupo:null,insN:fev.inscritos&&Number.isInteger(fev.inscritos.n)?fev.inscritos.n:null,espera:Number.isInteger(izv.lista_espera)?izv.lista_espera:null,pagados:izv.pagos_confirmados&&Number.isInteger(izv.pagos_confirmados.jugadores)?izv.pagos_confirmados.jugadores:null,
   sub:cc.modalidad&&MODK[cc.modalidad]?MODK[cc.modalidad]:modDe(c),modProv:!cc.modalidad,codigo:c.codigo||'',categoria:c.categoria||'',pub:1,est:PLAN[plan],estado:est,can:plan==='cancelado',
   resp:M.responsable||c.responsable||'',cupo:(M.cupo||c.cupo)?(M.cupo||c.cupo)+' plazas':'',cap:M.cupo||c.cupo||undefined,jug:Number.isInteger(cc.jugadores)?cc.jugadores:undefined,cerr:!!cc.cerrada,eco,enlaces:c.enlaces&&typeof c.enlaces==='object'?c.enlaces:{},
   hoyos:M.hoyos||c.hoyos||null,organizador:M.organizador||c.organizador||'',inscCng:c.inscripcion_cng,apIns:M.apertura||c.apertura_inscripciones||'',ciIns:M.cierre||c.cierre_inscripciones||'',pubHor:c.publicacion_horarios||'',reprog:c.reprogramada_desde||'',edicion:M.edicion||c.edicion||'',
   exp,dop:org.despacho_operativa||null,fe:conManual(org.ficha_evento&&typeof org.ficha_evento==='object'?org.ficha_evento:null,M),feAuto:org.ficha_evento&&typeof org.ficha_evento==='object'?org.ficha_evento:null,man:M,manRev:Number.isInteger(fm.rev)?fm.rev:0,manAt:fm.editado_at||'',hojaHoyos:c.hoyos||null,hojaSalida:c.salida||'',hojaCupo:c.cupo||null,avisos:Array.isArray(c.avisos_dato)?c.avisos_dato:[],ctl:(ctl.get(c.id)||[]).sort((x,y)=>String(x.control_id).localeCompare(String(y.control_id))),gd:gd||null,sinc:org.sincronizacion&&typeof org.sincronizacion==='object'?org.sincronizacion:null,upd:c.updated_at||''})});
 (ev.eventos||[]).forEach(x=>{const t=TIPO[x.tipo];if(!t||!/^\d{4}-\d{2}-\d{2}$/.test(x.fecha_inicio||''))return;const k='evento:'+x.id,cc=cu.get(k)||{};
  const eco=!ECO?{i:[],g:[],pres:{i:0,g:0},none:1,hidden:1}:t==='rest'?{i:[],g:[],pres:{i:0,g:0},none:1}:ecoOf(k,null);
  out.push({id:'e:'+x.id,src:'evento',ref:x.id,t,n:x.nombre,a:x.fecha_inicio,b:x.fecha_fin&&x.fecha_fin>=x.fecha_inicio?x.fecha_fin:x.fecha_inicio,h:x.hora_inicio||'',hf:x.hora_fin||'',l:x.espacio||x.lugar||'',lugar:x.lugar||'',ocup:x.ocupacion||'',plan:planDe(x.estado),hist:x.tipo==='ocio',
   sub:x.tipo==='ocio'?'Cultura y ocio (histórico)'+(x.subtipo?' · '+x.subtipo:''):x.subtipo||(t==='grupo'?'Grupo':''),pais:x.pais||'',pub:x.publico?1:0,est:PLAN[planDe(x.estado)],estado:x.estado,can:x.estado==='cancelado',resp:x.responsable||'',
   cupo:x.cupo?x.cupo+(t==='grupo'?' jugadores':' plazas'):'',cupoN:Number.isInteger(x.cupo)?x.cupo:null,cap:x.cupo||undefined,pax:t==='rest'?x.asistentes:undefined,asis:t!=='rest'&&t!=='grupo'?x.asistentes:undefined,jug:t==='grupo'?x.asistentes:undefined,asisN:x.asistentes,
   cerr:!!cc.cerrada,eco,desc:x.descripcion||'',enlace:x.enlace||'',notas:x.notas_internas||'',raw:x,upd:x.updated_at||''})});
 out.forEach(e=>{e.short=corto(e)});
 return out}
async function load(){const api=window.CNGCalendarioCompartido;if(!api||!api.sb||BUSY)return;BUSY=true;LOADERR='';
 try{const [a,b]=await Promise.all([api.sb.rpc('cal_compartido'),api.sb.rpc('cal_eventos')]);
  if(a.error||b.error){const e=a.error||b.error;throw Error(e.code==='42501'?'Tu usuario no está autorizado para ver el calendario. Pide acceso a Dirección Deportiva.':'No se ha podido leer el calendario ('+(e.message||'error')+').')}
  const c=a.data,d=b.data;
  if(!c||!Array.isArray(c.fichas)||!c.recuento||c.recuento.fichas!==c.fichas.length)throw Error('Lectura incompleta de las competiciones: no se muestra como completa.');
  if(!d||!Array.isArray(d.eventos)||!Array.isArray(d.cuentas)||!Array.isArray(d.apuntes)||!d.recuento||d.recuento.eventos!==d.eventos.length||d.recuento.apuntes!==d.apuntes.length||d.recuento.cuentas!==d.cuentas.length)throw Error('Lectura incompleta de los eventos: no se muestra como completa.');
  ROL=d.rol;ECO=d.economia===true&&(ROL==='direccion'||ROL==='finanzas');EDIT=ROL==='direccion';E=build(c,d);GDG=c.golfdirecto&&typeof c.golfdirecto==='object'?c.golfdirecto:null;ISS=new Map();LOADED=new Date();
  YEARS=[...new Set(E.map(e=>+e.a.slice(0,4)).concat([now.getFullYear()]))].sort()}
 catch(err){LOADERR=err&&err.message?err.message:'No se ha podido leer el calendario.'}
 BUSY=false;document.body.classList.toggle('eco',ECO);document.body.classList.toggle('edit',EDIT);if(!ECO&&st.tab!=='cal'){st.tab='cal';history.replaceState(null,'','#'+st.v)}draw()}
const ym=e=>e.a.slice(0,7);
let st={tab:'cal',v:'mes',sd:TK,focus:null,est:'',y:now.getFullYear(),m:now.getMonth(),on:Object.fromEntries(TK0.map(k=>[k,true])),q:'',pub:'',mod:'',sel:null,ft:'res',day:null,form:null,rt:'actividad',rtm:'',rm:now.getMonth(),ry:now.getFullYear(),iq:'',io:'fecha',fut:false,fpop:false};
try{const s=JSON.parse(localStorage.getItem('cng-eventos')||'{}');if(s.on)st.on={...st.on,...s.on};if(s.v)st.v=s.v}catch(e){}
/* V13 (P224): en el móvil la vista por defecto es Agenda (lista legible); se recuerda aparte la elegida en el móvil. */
const MOVIL=window.matchMedia&&matchMedia('(max-width:600px)').matches;
if(MOVIL){try{const m=localStorage.getItem('cng-eventos-movil');st.v=m==='mes'||m==='ano'||m==='agenda'||m==='semana'?m:'agenda'}catch(e){st.v='agenda'}}
if(!['ano','mes','semana','agenda'].includes(st.v))st.v='mes';
if(MOVIL&&st.v==='agenda')st.fut=true;
const routes={ano:['cal','ano'],mes:['cal','mes'],semana:['cal','semana'],agenda:['cal','agenda'],finanzas:['fin'],informes:['inf']};
function route(){const h=routes[location.hash.slice(1)];if(h){st.tab=h[0];if(h[1])st.v=h[1]}
 if(st.tab!=='cal'&&ROL&&!ECO){st.tab='cal';history.replaceState(null,'','#'+st.v)}}  // sin permiso económico no se abren Finanzas ni Informes, tampoco cambiando el enlace
route();
const save=()=>{try{const prev=JSON.parse(localStorage.getItem('cng-eventos')||'{}');localStorage.setItem('cng-eventos',JSON.stringify({on:st.on,v:MOVIL?(prev.v||'mes'):st.v}));if(MOVIL)localStorage.setItem('cng-eventos-movil',st.v)}catch(e){}};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const vis=e=>st.on[e.t]&&(!st.q||norm(e.n+' '+(e.short||'')+' '+(e.hoja||'')+' '+e.l+' '+(e.sub||'')+' '+(e.t==='torneo'?MN[e.sub]||'':'')+' '+(e.pais||'')).includes(norm(st.q)))&&(!st.pub||(st.pub==='pub'?e.pub:!e.pub))&&(!st.est||(st.est==='revisar'?iss(e).length>0:e.plan===st.est))&&(!st.mod||e.t!=='torneo'||e.sub===st.mod||(st.mod==='ab'&&(e.sub===AP||e.sub===AE)));
const byStart=(x,y)=>x.a.localeCompare(y.a)||(x.h||'99').localeCompare(y.h||'99')||TK0.indexOf(x.t)-TK0.indexOf(y.t)||x.short.localeCompare(y.short);
const on=k=>E.filter(e=>vis(e)&&e.a<=k&&e.b>=k).sort((x,y)=>(x.h||'99').localeCompare(y.h||'99')||TK0.indexOf(x.t)-TK0.indexOf(y.t)||x.short.localeCompare(y.short));
const live=e=>!e.can;
const agg=L0=>{const list=L0.filter(e=>!e.eco.none);const I=list.reduce((s,e)=>s+sum(e.eco.i),0),G=list.reduce((s,e)=>s+sum(e.eco.g),0);return{n:list.length,I,G,R:I-G,prev:list.filter(e=>e.a>TK).reduce((s,e)=>s+sum(e.eco.i),0)}};
const inYear=(y,ty)=>E.filter(e=>live(e)&&e.a.startsWith(y+'-')&&ty.includes(e.t));
const inMonth=(y,m,ty)=>E.filter(e=>live(e)&&ym(e)===y+'-'+p2(m+1)&&ty.includes(e.t));
const onTypes=()=>TK0.filter(k=>st.on[k]);
const lastDay=(y,m)=>new Date(y,m+1,0).getDate();
const periodRange=()=>st.tab==='cal'&&st.v==='semana'?[lunes(st.sd),addD(lunes(st.sd),6)]:st.v==='ano'||st.tab!=='cal'?[st.y+'-01-01',st.y+'-12-31']:[key(st.y,st.m,1),key(st.y,st.m,lastDay(st.y,st.m))];
const periodTxt=()=>st.v==='semana'?'esta semana':st.v==='ano'?'en '+st.y:'en '+M[st.m].toLowerCase()+(st.y!==now.getFullYear()?' de '+st.y:'');
const overl=(e,a,b)=>e.a<=b&&e.b>=a;
const onlyTor=()=>onTypes().length===1&&st.on.torneo;
const nombreN=(n,tor)=>n+(tor?(n===1?' torneo':' torneos'):(n===1?' evento':' eventos'));

/* ---------- estado del evento (sin deducir «en curso» por coincidir con la fecha) ---------- */
function estado(e){
 if(e.can)return['Cancelado','can'];
 if(e.estado==='en_curso')return['En curso','live'];
 if(e.a<=TK&&e.b>=TK){if(e.a!==e.b){const n=Math.round((fd(e.b)-fd(e.a))/864e5)+1,k=Math.round((fd(TK)-fd(e.a))/864e5)+1;return['Hoy · jornada '+k+' de '+n,'hoy']}return['Hoy','hoy']}
 if(e.b<TK)return[e.plan==='celebrado'?'Celebrado':'Fecha pasada','fin'];
 return[PLAN[e.plan]||e.est||'Provisional',e.plan==='planificacion'?'pend':'prog']}
const badge=e=>{const s=estado(e);return '<span class="badge '+s[1]+'">'+esc(s[0])+'</span>'};
/* chip de fecha y fila de lista (agenda, Hoy y próximos, listados del día) */
function chipFecha(e,ctx){const ongoing=e.a<TK&&e.b>=TK;const k=ctx&&ctx>e.a&&ctx<=e.b?ctx:ongoing&&!ctx?TK:e.a;const hoy=k===TK;
 const dd=+k.slice(8,10),de=+e.b.slice(8,10),same=e.a.slice(0,7)===e.b.slice(0,7);
 return '<span class="date'+(hoy?' today':'')+'"><span>'+(hoy?'HOY':k===TOM?'MAÑ':MAB(k))+'</span><strong'+(e.a!==e.b&&k===e.a&&same?' class="rg">'+dd+'–'+de:'>'+dd)+'</strong></span>'}
function item(e,ctx){const k=ctx||(e.a<TK&&e.b>=TK?TK:e.a);const pre=k===TK?'Hoy · ':k===TOM?'Mañana · ':'';
 const wkd=!pre&&e.a===e.b?DS[(fd(e.a).getDay()+6)%7].replace(/^./,c=>c.toUpperCase())+' · ':'';
 const rng=e.a!==e.b?' · del '+sd(e.a)+' al '+sd(e.b):'';
 return '<button type="button" class="item'+(e.can?' can':'')+'" data-o="'+esc(e.id)+'"'+sty(e)+'>'+chipFecha(e,ctx)+'<span class="copy"><small>'+esc(pre+wkd+tipoTxt(e)+(e.h?' · '+e.h:'')+(e.l?' · '+e.l:'')+rng)+'</small><b>'+esc(e.short)+'</b></span>'+badge(e)+I.r+'</button>'}

/* ---------- V14 · utilidades de calendario ---------- */
const DSH=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const isoW=k=>(fd(k).getDay()+6)%7,lunes=k=>addD(k,-isoW(k));
const ld=k=>DS[isoW(k)].replace(/^./,c=>c.toUpperCase())+' '+(+k.slice(8,10))+' '+M[+k.slice(5,7)-1].slice(0,3).toLowerCase()+' '+k.slice(0,4);
const hm=s=>/^\d{2}:\d{2}/.test(s||'')?(+String(s).slice(0,2))*60+(+String(s).slice(3,5)):null;
const horaTxt=e=>e.h?e.h+(e.hf?'–'+e.hf:''):'';
const ocupTxt=e=>e.t==='rest'&&!e.l?'Restaurante':[e.l,e.ocup?OCUP[e.ocup]:''].filter(Boolean).join(' · ');
const iss=e=>{if(!ISS.has(e.id))ISS.set(e.id,issues(e));return ISS.get(e.id)};
const tagT=e=>'<span class="vbadge"'+sty(e)+'><i class="dot"></i>'+esc(e.t==='torneo'?MN[e.sub]||MN[SC]:e.t==='mant'?(e.sub||'Mantenimiento'):T[e.t].n)+'</span>';
const fmtM=iso=>{const t=Date.parse(iso);return Number.isFinite(t)?new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(t)):ND};
/* Capacidad de salidas: solo con datos suficientes (tipo de salida, jugadores por partido y horas o hoyos). */
function capacidad(e){const Mn=e.man||{},fe=e.fe||{},sl=fe.salida||{};const tipo=Mn.salida_tipo||({tiro:'A tiro',consecutivas:'Por el tee 1',dos_tees:'Por los tees 1 y 10',uno:'Por el tee 1'}[sl.tipo]||'');
 const pp=Number.isInteger(Mn.por_partido)?Mn.por_partido:null,iv=Number.isInteger(Mn.intervalo)?Mn.intervalo:null,h1=hm(Mn.salida_hora||e.h),h2=hm(Mn.ultima_salida),hoy=+(Mn.hoyos||(fe.juego&&fe.juego.hoyos)||e.hoyos||0);
 if(!tipo||!pp)return null;
 if(tipo==='A tiro'){if(!hoy)return null;return{cap:hoy*pp,partidos:hoy,txt:hoy+' partidos a tiro × '+pp+' jugadores'}}
 if(h1===null||h2===null||!iv||h2<h1)return null;const n=Math.floor((h2-h1)/iv)+1,t=tipo==='Por los tees 1 y 10'?2:1;
 return{cap:n*t*pp,partidos:n*t,txt:n*t+' partidos ('+(t===2?n+' por tee, ':'')+'cada '+iv+' min) × '+pp+' jugadores'}}
/* Coincidencias de ocupación (misma idea que la maqueta): el campo choca con sus tees; «sin bloqueo» nunca choca. */
const ocupDe=e=>e.ocup||(e.t==='otro'?'sin_bloqueo':'');
const espDe=e=>e.l||(e.t==='rest'?'Restaurante':e.t==='otro'?'':'Campo');
function choca(x,z){if(x.id===z.id||x.can||z.can||!overl(x,z.a,z.b))return false;
 const ox=ocupDe(x),oz=ocupDe(z);if(ox==='sin_bloqueo'||oz==='sin_bloqueo')return false;
 const CAMPO=['Campo','Tee 1','Tee 10'],a=espDe(x),b=espDe(z);if(!a||!b)return false;
 if(a!==b&&!(CAMPO.includes(a)&&CAMPO.includes(b)&&(a==='Campo'||b==='Campo')))return false;
 const ix=hm(x.h),fx=hm(x.hf),iz=hm(z.h),fz=hm(z.hf);if(ix!==null&&fx!==null&&iz!==null&&fz!==null&&(fx<=iz||fz<=ix))return false;
 if(x.t==='torneo'&&z.t==='torneo'&&(!ox||!oz))return false; /* dos torneos de la hoja sin ocupación definida: no se avisa (la hoja ya los cuadra) */
 return true}
function issues(e){const out=[];if(e.can)return out;const Mn=e.man||{};
 if(e.t==='torneo'){const cp=e.cupoN,ins=e.insN;
  if(cp&&Number.isInteger(ins)&&ins>cp)out.push('Cupo superado: '+ins+' inscritos para '+cp+' plazas ('+(ins-cp)+' de más). Confirmar con Dirección.');
  if(Number.isInteger(ins)&&Number.isInteger(e.pagados)&&ins>e.pagados&&e.b>=TK)out.push((ins-e.pagados)+' inscritos sin pago en línea registrado en GolfDirecto.');
  const k=capacidad(e);if(k&&cp&&cp>k.cap)out.push('El cupo ('+cp+') supera la capacidad calculada de salidas ('+k.cap+').');
  const h1=hm(Mn.salida_hora||e.h),h2=hm(Mn.ultima_salida),hf=hm(Mn.fin_ocupacion);
  if(h1!==null&&h2!==null&&h2<h1)out.push('La última salida es anterior a la primera.');
  if(hf!==null&&(h2!==null?hf<=h2:h1!==null&&hf<=h1))out.push('El fin de ocupación es anterior o igual a las salidas.');
  if(Mn.salida_tipo==='Por los tees 1 y 10'&&String(Mn.hoyos||e.hoyos||'')==='9')out.push('Salida por los tees 1 y 10 en una prueba de 9 hoyos.');
  if(Mn.apertura&&Mn.cierre&&Mn.cierre<=Mn.apertura)out.push('El cierre de inscripciones es anterior a la apertura.');
  if(Mn.cierre&&String(Mn.cierre).slice(0,10)>e.a)out.push('El cierre de inscripciones es posterior al inicio del torneo.');
  if(e.sub===SC&&e.b>=TK)out.push('Tipología por clasificar.')}
 if(e.t==='grupo'&&e.cupoN&&Number.isInteger(e.asisN)&&e.asisN>e.cupoN)out.push('Más jugadores ('+e.asisN+') que cupo ('+e.cupoN+').');
 if(e.h&&e.hf&&e.a===e.b&&hm(e.hf)<=hm(e.h)&&e.t!=='torneo')out.push('La hora de fin es anterior a la de inicio.');
 const z=E.filter(x=>choca(e,x));if(z.length)out.push('Coincide con '+z.slice(0,3).map(x=>'«'+x.short+'»').join(', ')+(z.length>3?' y '+(z.length-3)+' más':'')+'. Revisar la ocupación.');
 return out}
/* Preparación del torneo: la evidencia verificable manda; lo declarado por Dirección se muestra como declarado; sin nada = «Sin evaluar». */
const CTL_PREP={circular:['C06','C07'],cartel:['C08'],golfdirecto:['C09'],bloqueos_gm:['C24'],inscripciones:['C10'],horarios:['C21'],tarjetas:['C23'],premios:['C11'],cierre_economico:['C20']};
const CTL_EST={hecho:'completado',pendiente:'pendiente',bloqueado:'en_riesgo',no_aplica:'no_aplica'};
function prepEstado(e){const Mp=(e.man&&e.man.prep&&typeof e.man.prep==='object')?e.man.prep:{};const L=links(e).map(o=>o.keys).flat(),doc=k=>L.includes(k);
 const dias=Math.round((fd(e.a)-fd(TK))/864e5);
 return PREP.map(([k,n])=>{let a=null;
  const cs=(CTL_PREP[k]||[]).map(c=>(e.ctl||[]).find(x=>x.control_id===c)).filter(Boolean);
  const hecho=cs.find(x=>x.estado==='hecho');
  if(k==='golfdirecto'&&e.sinc&&e.sinc.ultima_ok)a=['completado','Enlazado y leído en GolfDirecto · '+hace(e.sinc.ultima_ok)];
  else if(k==='inscripciones'&&e.cupoN&&Number.isInteger(e.insN)&&e.insN>e.cupoN)a=['en_riesgo','Cupo superado ('+e.insN+'/'+e.cupoN+')'];
  else if(k==='cierre_economico'&&e.cerr)a=['completado','Cuenta cerrada'];
  else if(hecho)a=['completado','Control '+hecho.control_id+' del Agente de Torneos'];
  else if((k==='circular'||k==='reglamento'||k==='cartel'||k==='horarios')&&(doc(k)||(k==='reglamento'&&doc('reglamento_general'))))a=['completado','Documento enlazado en la ficha'];
  else if(cs.length)a=[CTL_EST[cs[0].estado]||'pendiente','Control '+cs[0].control_id+(cs[0].vence?' · vence '+sd(String(cs[0].vence).slice(0,10)):'')];
  else if(k==='cierre_economico'&&e.b<TK)a=['pendiente','Torneo celebrado con la cuenta abierta'];
  let r=a&&(a[0]==='completado'||a[0]==='en_riesgo')?{s:a[0],f:a[1],auto:1}:Mp[k]?{s:Mp[k],f:'Declarado por Dirección',auto:0}:a?{s:a[0],f:a[1],auto:1}:{s:'sin_evaluar',f:'Sin evidencia ni declaración',auto:0};
  if(r.s==='pendiente'&&!e.can&&dias>=0&&dias<=7&&k!=='cierre_economico'){r={s:'en_riesgo',f:r.f+' · faltan '+dias+(dias===1?' día':' días'),auto:r.auto}}
  return Object.assign({k,n},r)})}
function prepHtml(e){if(e.t!=='torneo')return '';const P=prepEstado(e),c=s=>P.filter(x=>x.s===s).length;
 return '<div class="block"><h3>Preparación del torneo</h3><p class="cap">'+c('completado')+' completados · '+c('pendiente')+' pendientes · '+c('en_riesgo')+' en riesgo · '+c('no_aplica')+' no aplicables · '+c('sin_evaluar')+' sin evaluar. Solo se da por completado lo que tiene evidencia (controles del Agente de Torneos, documentos enlazados, GolfDirecto, cuenta cerrada) o lo declarado por Dirección, que se identifica como tal.</p>'+
  P.map(x=>'<div class="prep '+PEST[x.s][1]+'"><i></i><div><b>'+esc(x.n)+'</b><small>'+esc(x.f)+'</small></div><span>'+esc(PEST[x.s][0])+'</span></div>').join('')+
  (e.fuente==='calendario'?'<p class="cap">Torneo creado en el calendario: el Agente de Torneos todavía no lo evalúa, por eso sus controles salen «sin evaluar».</p>':'')+'</div>'}
/* GolfDirecto · una pasada diaria a las 06:30 (Madrid) + «Actualizar ahora» bajo demanda (solo Dirección) */
function gdLinea(){if(!LOADED||(!GDG&&!EDIT&&!ECO))return '';const g=GDG||{};const t=Date.parse(g.ultima_correcta||'');const h=Number.isFinite(t)?(Date.now()-t)/36e5:null;
 const cls=h===null?'nd':h<26?'ok':h<=50?'warn':'old';
 const txt=h===null?'GolfDirecto · sin sincronización correcta registrada':'GolfDirecto · última sincronización correcta: '+fmtM(g.ultima_correcta)+(h<26?'':h<=50?' · falta la pasada de hoy':' · datos antiguos');
 const pedido=g.manual_pedido_at&&(!Number.isFinite(t)||Date.parse(g.manual_pedido_at)>t)?'Actualización manual pedida '+hace(g.manual_pedido_at):'';
 const sub=[g.estado==='parcial'?'La última pasada quedó incompleta ('+(g.pendientes||0)+' fichas pendientes)':g.estado==='error'?'La última pasada falló: se muestran los últimos datos válidos':'',g.modo==='manual'&&h!==null?'Última pasada: manual':'','Automática: cada día a las 06:30'+(g.proxima?' · próxima '+fmtM(g.proxima):''),pedido].filter(Boolean).join(' · ');
 const corto=h===null?'GolfDirecto · sin sincronizar':'GolfDirecto · '+(h<26?'al día':h<=50?'falta la pasada de hoy':'datos antiguos')+' · '+fmtM(g.ultima_correcta)+(g.estado==='parcial'?' · incompleta':g.estado==='error'?' · falló':'');
 return '<div class="gdline '+cls+'" role="status"><i></i><span><b class="ln">'+esc(txt)+'</b><b class="sn">'+esc(corto)+'</b><small>'+esc(sub)+'</small></span>'+(EDIT?'<button type="button" class="btn" id="gdAhora"'+(GDBUSY?' disabled':'')+' aria-label="Actualizar ahora desde GolfDirecto">'+I.ref+'<span class="ln"> Actualizar ahora</span></button>':'')+'</div>'}
async function gdAhora(){if(!EDIT||GDBUSY)return;GDBUSY=true;draw();const sb=window.CNGCalendarioCompartido.sb;let msg='',ok=false;
 try{const r=await sb.rpc('tor_gd_pedir');if(r.error)msg=r.error.code==='42501'?'Sin permiso para pedir la actualización.':r.error.code==='55000'?'La actualización manual todavía no está configurada.':'No se ha podido pedir: '+(r.error.message||'error');
  else if(r.data&&r.data.ok===false)msg='Ya se pidió hace menos de 10 minutos. Podrás pedir otra a partir de las '+new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}).format(new Date(r.data.disponible_at))+'.';
  else{ok=true;msg='Actualización pedida a GolfDirecto. Tarda unos minutos; la página se refresca sola.'}}
 catch(e){msg='Sin conexión: no se ha pedido la actualización.'}
 GDBUSY=false;st.toast=msg;draw();if(ok){setTimeout(()=>{if(!busyUi())load()},3*60*1000);setTimeout(()=>{if(!busyUi())load()},8*60*1000)}}

/* ---------- barra de filtros (maqueta V14: tipo de evento con recuentos, tipo de torneo y estado) ---------- */
function soloTipo(){const o=TK0.filter(k=>st.on[k]);return o.length===1?o[0]:''}
function line(){if(st.tab!=='cal'){$('chips').innerHTML='';return}
 const [a,b]=periodRange(),all=E.filter(e=>overl(e,a,b)),kind=soloTipo();
 const chips=['',...TK0].map(t=>'<button type="button" class="vchip'+(kind===t?' active':'')+'" data-kind="'+t+'" aria-pressed="'+(kind===t)+'"'+(t?styT(t):'')+'>'+(t?'<i class="dot"></i><span class="ln">'+esc(T[t].n)+'</span><span class="sn">'+esc(TSN[t])+'</span>':'Todos')+' <em>'+(t?all.filter(e=>e.t===t).length:all.length)+'</em></button>').join('');
 const sel='<select class="bare" id="selMod" aria-label="Tipo de torneo"><option value="">Tipo de torneo</option>'+MODORD.map(m=>opt(KMOD[m],MN[m],st.mod===m)).join('')+opt('ab','Abiertos (propios y externos)',st.mod==='ab')+'</select>';
 const se='<select class="bare" id="selEst" aria-label="Estado"><option value="">Todos los estados</option>'+opt('revisar','Revisar',st.est==='revisar')+Object.keys(PLAN).map(k=>opt(k,PLAN[k],st.est===k)).join('')+'</select>';
 const pub=EDIT?'<select class="bare" id="pub" aria-label="Visibilidad">'+opt('','Público y solo equipo',!st.pub)+opt('pub','Solo lo público',st.pub==='pub')+opt('int','Solo equipo',st.pub==='int')+'</select>':'';
 const shown=all.filter(vis).length,f=st.q||st.mod||st.est||st.pub||kind,nf=[kind,st.mod,st.est,st.pub].filter(Boolean).length;
 const tog='<button type="button" class="vftog" data-ftog aria-expanded="'+!!st.ff+'" aria-controls="chips">'+I.fil+' Filtros'+(nf?' <em>'+nf+'</em>':'')+'</button>';
 $('chips').classList.toggle('ffon',!!st.ff);
 $('chips').innerHTML='<div class="vflex">'+tog+chips+'</div><div class="vflex">'+sel+se+pub+'</div>'+(f?'<div class="vstatus" role="status">'+shown+' de '+all.length+' '+(all.length===1?'evento':'eventos')+' '+esc(periodTxt())+' <button type="button" class="ghost" data-clear>Quitar filtros ×</button></div>':'')}

/* ---------- piezas de la maqueta: evento en celda, fila de lista, tarjeta del día, leyenda ---------- */
function evBtn(e,k,big){const info=big?[horaTxt(e)||'Hora por fijar',ocupTxt(e),e.t==='torneo'&&e.insN!=null?e.insN+(e.cupoN?' / '+e.cupoN:'')+' jug.':'',PLAN[e.plan]].filter(Boolean).join(' · '):[e.a===k?horaTxt(e):'',e.a<k?'continúa':''].filter(Boolean).join(' · ');
 return '<button type="button" class="vev'+(e.t==='mant'?' maint':'')+(e.can?' cancel':'')+(iss(e).length?' warn':'')+'" data-o="'+esc(e.id)+'" data-d="'+k+'"'+sty(e)+' title="'+esc(e.n+(iss(e).length?' · Revisar':''))+'" aria-label="'+esc(sd(k)+', '+e.short+' · '+tipoTxt(e)+(e.can?' · cancelado':''))+'"><span>'+esc(e.short)+'</span>'+(info?'<small>'+esc(info)+'</small>':'')+'</button>'}
function fila(e,compact,ctx){const k=ctx||(e.a<TK&&e.b>=TK?TK:e.a);
 const pers=e.t==='torneo'?(e.insN!=null?e.insN+(e.cupoN?' / '+e.cupoN:'')+' jug.':''):(Number.isInteger(e.asisN)?e.asisN+(e.cupoN?' / '+e.cupoN:'')+(e.t==='grupo'?' jug.':' pers.'):'');
 const tag=[horaTxt(e),e.pais,pers,e.can?'Cancelado':e.plan==='planificacion'?'En planificación':''].filter(Boolean).join(' · ');
 return '<button type="button" class="'+(compact?'vside':'vrow')+(e.can?' cancel':'')+'" data-o="'+esc(e.id)+'"><span class="vdate'+(k===TK?' today':'')+'">'+(+k.slice(8,10))+'<small>'+M[+k.slice(5,7)-1].slice(0,3)+'</small></span><span class="grow">'+esc(e.short)+'<small>'+esc((tag||tipoTxt(e))+(e.a!==e.b?' · hasta '+sd(e.b):''))+'</small></span>'+(compact?'':'<span class="vlab">'+tagT(e)+'</span><span class="vhour">'+esc(ocupTxt(e))+'</span>')+(iss(e).length?'<span class="vbadge alert" title="Revisar">!</span>':'')+I.r+'</button>'}
function focusCard(e){const n=e.t==='torneo'?e.insN:e.asisN,c=e.cupoN;
 return '<div class="vfocus">'+tagT(e)+'<h2>'+esc(e.short)+'</h2><p>'+esc([e.a===e.b?'':'Del '+sd(e.a)+' al '+sd(e.b),horaTxt(e)||'Hora por fijar',ocupTxt(e),e.hoyos?e.hoyos+' hoyos':''].filter(Boolean).join(' · '))+'</p>'+
  (c&&Number.isInteger(n)?'<div class="vspread"><b>'+n+' / '+c+'</b><span class="small">'+(Number.isInteger(e.espera)?e.espera+' en espera':'plazas')+'</span></div><div class="vfill"><i class="'+(n>c?'full':'')+'" data-st="width:'+Math.min(100,Math.round(n/c*100))+'%"></i></div>':
   '<div class="vspread"><span class="small">'+esc(e.can?'Cancelado':PLAN[e.plan]||'')+'</span><b>'+(Number.isInteger(n)?n+(e.t==='torneo'?' inscritos':' pers.'):'')+'</b></div>')+
  '<button type="button" class="btn" data-o="'+esc(e.id)+'">Abrir ficha '+I.r+'</button></div>'}
const leyenda=()=>'<div class="vlegend" aria-label="Leyenda">'+MODORD.map(m=>'<span><i class="dot"'+styM(m)+'></i>'+esc(MN[m])+'</span>').join('')+'<span><i class="dot mt"></i>Mantenimiento</span></div>';
function lado(){const k=st.sd,A=on(k),e=A.find(x=>x.id===st.focus)||A[0],N=E.filter(x=>vis(x)&&!x.can&&x.a>k).sort(byStart).slice(0,4);
 let h='<aside class="vpaper vsidep" aria-label="Día seleccionado y próximos eventos"><div><div class="vspread"><b class="cap">'+esc(ld(k))+'</b>'+(EDIT?'<button type="button" class="ghost" data-new="'+k+'">'+I.plus+' Añadir</button>':'')+'</div>';
 if(e)h+=focusCard(e)+iss(e).slice(0,2).map(z=>'<div class="vissue">'+esc(z)+'</div>').join('')+A.filter(z=>z!==e).map(z=>fila(z,1,k)).join('');
 else h+='<div class="vnone vday0">Sin eventos visibles para este día.'+(EDIT?'<br><button type="button" class="btn" data-new="'+k+'">'+I.plus+' Crear evento este día</button>':'')+'</div>';
 return h+'</div><div><h3>Próximos eventos</h3>'+(N.map(x=>fila(x,1)).join('')||'<p class="muted">Sin próximos eventos en la selección.</p>')+'<button type="button" class="ghost" data-agfut>Ver agenda completa '+I.r+'</button></div></aside>'}

/* ---------- calendario: mes (celdas pulsables, también vacías) ---------- */
function mes(){const a=key(st.y,st.m,1),s=lunes(a),dim=lastDay(st.y,st.m),N=Math.ceil((isoW(a)+dim)/7)*7;let g='';
 for(let j=0;j<N;j++){const k=addD(s,j),D=on(k),out=+k.slice(5,7)-1!==st.m;
  g+='<div class="vcell'+(out?' out':j%7>4?' we':'')+(k===st.sd?' chosen':'')+'" data-cell="'+k+'"><button type="button" class="vnum'+(k===TK?' today':'')+'" data-sd="'+k+'" aria-label="'+esc(ld(k))+', '+D.length+(D.length===1?' evento':' eventos')+'">'+(+k.slice(8,10))+'</button>'+(EDIT?'<button type="button" class="vplus" data-new="'+k+'" aria-label="Nuevo evento el '+esc(ld(k))+'">+</button>':'')+
   D.slice(0,2).map(e=>evBtn(e,k)).join('')+(D.length>2?'<button type="button" class="vmore" data-sd="'+k+'">+'+(D.length-2)+' más</button>':'')+'<div class="vdots" aria-hidden="true">'+D.slice(0,4).map(e=>'<i class="dot'+(e.t==='mant'?' mt':'')+'"'+sty(e)+'></i>').join('')+'</div></div>'}
 const list=E.filter(e=>vis(e)&&overl(e,a,key(st.y,st.m,dim)));
 return '<div class="vlayout"><div><div class="vpaper vmonth"><div class="vgrid vwd">'+DSH.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="vgrid">'+g+'</div></div>'+(list.length?'':'<div class="vpaper vnone">'+emptyTxt()+'</div>')+leyenda()+'</div>'+lado()+leyenda().replace('class="vlegend"','class="vlegend vleg-m"')+'</div>'}
function emptyTxt(){const any=E.length>0;return (st.q||st.mod||st.est||TK0.some(k=>!st.on[k])||st.pub)?'Sin eventos para esta selección. <button type="button" class="ghost" data-clear>Quitar filtros</button>':any?'No hay eventos en este periodo.':'Todavía no hay eventos en el calendario.'}
/* ---------- calendario: semana ---------- */
function semana(){const s=lunes(st.sd);
 return '<div class="vlayout"><div><div class="vpaper vgrid vweek">'+DSH.map((d,i)=>{const k=addD(s,i),D=on(k);
  return '<div class="'+(i>4?'we':'')+(k===st.sd?' chosen':'')+'" data-cell="'+k+'"><div class="vspread"><button type="button" class="vwd2'+(k===TK?' today':'')+'" data-sd="'+k+'" aria-label="'+esc(ld(k))+'"><b>'+d+' '+(+k.slice(8,10))+'</b></button>'+(EDIT?'<button type="button" class="ghost" data-new="'+k+'" aria-label="Añadir el '+esc(ld(k))+'">'+I.plus+'</button>':'')+'</div>'+(D.map(e=>evBtn(e,k,1)).join('')||'<p class="small">Sin eventos</p>')+'</div>'}).join('')+'</div>'+leyenda()+'</div>'+lado()+leyenda().replace('class="vlegend"','class="vlegend vleg-m"')+'</div>'}
/* ---------- calendario: año ---------- */
function ano(){const all=E.filter(vis);
 return (all.some(e=>e.a<=st.y+'-12-31'&&e.b>=st.y+'-01-01')?'':'<div class="vpaper vnone">'+emptyTxt()+'</div>')+'<div class="vyear">'+M.map((mn,m)=>{const a=key(st.y,m,1),dim=lastDay(st.y,m),n=all.filter(e=>overl(e,a,key(st.y,m,dim))).length;
  let g='LMXJVSD'.split('').map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(isoW(a));
  for(let d=1;d<=dim;d++){const k=key(st.y,m,d),D=on(k);
   g+='<button type="button" data-yd="'+k+'" class="'+(D.length?'tin':'')+(D.length&&D.every(e=>e.t==='mant')?' maint':'')+(k===TK?' cur':'')+'"'+(D.length?sty(D[0]):'')+' title="'+esc(D.map(e=>e.short).join(' · ')||(EDIT?'Nuevo evento':''))+'" aria-label="'+esc(ld(k))+', '+D.length+(D.length===1?' evento':' eventos')+'">'+d+(D.length>1?'⁺':'')+'</button>'}
  return '<article class="vpaper vmini'+(st.y===now.getFullYear()&&m===now.getMonth()?' current':'')+'"><button type="button" class="vmhead" data-m="'+m+'" aria-label="Abrir '+mn.toLowerCase()+': '+n+(n===1?' evento':' eventos')+'"><b>'+mn+'</b><small>'+n+' '+I.r+'</small></button><div class="vgrid">'+g+'</div></article>'}).join('')+'</div>'+leyenda()}
/* ---------- calendario: agenda ---------- */
function agenda(){const a=key(st.y,st.m,1),b=key(st.y,st.m,lastDay(st.y,st.m)),cur=st.y===now.getFullYear()&&st.m===now.getMonth();
 const fut=st.fut&&cur&&!st.q;
 const rows=fut?E.filter(e=>vis(e)&&e.b>=TK).sort((x,y)=>(x.a<TK?TK:x.a).localeCompare(y.a<TK?TK:y.a)||byStart(x,y)).slice(0,30):E.filter(e=>vis(e)&&overl(e,a,b)).sort(byStart);
 const head=fut?'<div class="vspread vsub"><b>Hoy y próximos</b><button type="button" class="ghost" data-agall>Ver todo el mes '+I.r+'</button></div>':(cur&&!st.q?'<div class="vspread vsub"><b>'+esc(M[st.m])+' de '+st.y+'</b><button type="button" class="ghost" data-agfut>Hoy y próximos '+I.r+'</button></div>':'');
 return '<div class="vlayout vag"><div>'+head+'<div class="vpaper vlist">'+(rows.map(e=>fila(e,0,!fut&&e.a<a?a:undefined)).join('')||'<div class="vnone"><p>'+(fut?'No hay eventos próximos con los filtros elegidos.':emptyTxt())+'</p>'+(EDIT?'<button type="button" class="btn main" data-new="'+(cur?TK:a)+'">'+I.plus+' Crear evento</button>':'')+'</div>')+'</div></div>'+lado()+'</div>'}

/* ---------- exportación CSV (sin datos personales; protegida frente a fórmulas) ---------- */
function csv(){const [a,b]=periodRange(),L=E.filter(e=>vis(e)&&overl(e,a,b)).sort(byStart);
 const c=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const rows=[['Inicio','Fin','Tipo','Tipología','Nombre','Estado','Horario','Espacio y ocupación','Inscritos o asistentes','Cupo','Revisar']].concat(L.map(e=>[e.a,e.b,T[e.t].n,e.t==='torneo'?MN[e.sub]:e.sub||'',e.n,e.can?'Cancelado':PLAN[e.plan]||'',horaTxt(e),ocupTxt(e),e.t==='torneo'?(e.insN??''):(e.asisN??''),e.cupoN??'',iss(e).join(' | ')]));
 const blob=new Blob(['\ufeff'+rows.map(r=>r.map(c).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='calendario-cng-'+a+'_'+b+'.csv';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},0)}

/* ---------- ficha del evento (ventana central) ---------- */
const metric=(i,k,v,s,cls)=>'<div class="metric'+(cls?' '+cls:'')+'"><span>'+i+esc(k)+'</span><b>'+esc(v)+'</b><small>'+esc(s||'')+'</small></div>';
const block=(t,s,cls)=>s?'<div class="block'+(cls?' '+cls:'')+'"><h3>'+esc(t)+'</h3>'+s+'</div>':'';
const info=(k,v,cls)=>v===undefined||v===null||v===''?'':'<div class="infoRow'+(cls?' '+cls:'')+'"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
const slot=(t,n,s)=>'<div class="slot"><time>'+esc(t)+'</time><div><b>'+esc(n)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</div></div>';
const fdate=k=>/^\d{4}-\d{2}-\d{2}/.test(k||'')?wd(k.slice(0,10)).replace(/^./,c=>c.toUpperCase())+(k.length>10&&/T\d\d:\d\d/.test(k)?' · '+k.slice(11,16):''):String(k||'');
const LN={circular:'Circular',reglamento:'Reglamento',reglamento_general:'Reglamento general',reglas_locales:'Reglas locales',horarios:'Horarios',golfdirecto:'Torneo en GolfDirecto',inscripcion:'Inscripciones',inscripciones:'Inscripciones',resultados:'Resultados',cartel:'Cartel',microsite:'Microsite',clasificacion:'Clasificación',premios:'Premios'};
const LORD=['circular','inscripcion','inscripciones','horarios','golfdirecto','reglamento','reglamento_general','reglas_locales','resultados','cartel'];
function links(e){const out=[],seen=new Map();
 const add=(k,u,t)=>{u=urlOk(u);if(!u)return;if(seen.has(u)){const o=seen.get(u);if(t&&!o.titled){o.lab=t;o.titled=true}else if(!o.keys.includes(k)){o.keys.push(k);if(!o.titled)o.lab=o.keys.map(x=>LN[x]||x).join(' y ')}return}const o={u,keys:[k],lab:t||LN[k]||k.replace(/_/g,' ').replace(/^./,c=>c.toUpperCase()),titled:!!t};seen.set(u,o);out.push(o)};
 if(e.fe&&Array.isArray(e.fe.documentos))e.fe.documentos.forEach(d=>d&&add(String(d.tipo||'documento'),d.url,d.titulo?String(d.titulo):''));
 const docs=e.exp&&e.exp.documentos&&typeof e.exp.documentos==='object'?e.exp.documentos:{};
 Object.entries(docs).forEach(([k,d])=>{if(d&&d.url&&/localizad/.test(String(d.estado||'')))add(k,d.url,(LN[k]||k)+(d.version?' · v'+d.version:''))});
 if(e.t==='torneo')Object.entries(e.enlaces||{}).sort((x,y)=>(LORD.indexOf(x[0])+99)%99-(LORD.indexOf(y[0])+99)%99).forEach(([k,u])=>add(k,u));
 else if(e.enlace)add('mas','' +e.enlace,'Más información');
 return out}
const linkRow=o=>'<a class="rowLink" href="'+esc(o.u)+'" target="_blank" rel="noopener noreferrer"><span>'+(/golfdirecto/.test(o.u)?I.glob:I.doc)+esc(o.lab)+'</span>'+I.up+'</a>';
/* controles del Agente de Torneos (C01–C30): nombre, bloque operativo */
const CTRL={C01:['Tipología','A'],C02:['Disponibilidad de campo','A'],C03:['Reserva de campo','A'],C04:['Condiciones aprobadas','A'],C05:['Condiciones aprobadas','A'],C06:['Circular CNG','A'],C07:['Circular o reglamento de la federación','A'],C08:['Cartel','A'],C09:['Torneo creado en GolfDirecto','A'],C10:['Inscripción online','A'],C11:['Premios especiales y publicidad','B'],C12:['Microsite, Reglas Locales y plan de suspensión','B'],C15:['Invitados del CNG','C'],C19:['Comité de la Prueba','D'],C20:['Cierre y hándicaps','A'],C21:['Horarios','A'],C22:['Email de bienvenida','A'],C23:['Horarios, email y tarjetas publicados','A'],C24:['Reservas en GolfManager','C'],C25:['Instrucciones al equipo','C'],C26:['Posición de bandera y teléfono de incidencias','B'],C27:['Resultados validados','D']};
const CEST={hecho:'Hecho',pendiente:'Pendiente',no_aplica:'No aplica',bloqueado:'Bloqueado'};
const ctlRow=x=>{const c=CTRL[x.control_id]||[x.control_id,'A'];return '<div class="ctl '+esc(x.estado)+'"><i></i><div><b>'+esc(c[0])+'</b>'+(ECO&&x.evidencia&&x.estado!=='no_aplica'?'<small>'+esc(String(x.evidencia).slice(0,260))+'</small>':'')+'</div><span>'+esc(CEST[x.estado]||x.estado)+(x.vence?' · '+esc(sd(String(x.vence).slice(0,10))):'')+(x.critico&&x.estado!=='hecho'?' · crítico':'')+'</span></div>'};
function plazos(e){const L=[];const fe=e.fe||{};
 if(Array.isArray(fe.plazos))fe.plazos.forEach(p=>{if(p&&/^\d{4}-\d{2}-\d{2}/.test(p.fecha||''))L.push([String(p.fecha).slice(0,10),p.hora||'',String(p.que||'Plazo'),p.detalle||''])});
 if(e.apIns)L.push([e.apIns.slice(0,10),e.apIns.length>10?e.apIns.slice(11,16):'','Apertura de inscripciones','']);
 if(e.ciIns)L.push([e.ciIns.slice(0,10),e.ciIns.length>10?e.ciIns.slice(11,16):'','Cierre de inscripciones','']);
 if(e.pubHor)L.push([e.pubHor.slice(0,10),e.pubHor.length>10?e.pubHor.slice(11,16):'','Publicación de horarios','']);
 (e.ctl||[]).filter(x=>x.estado==='pendiente'&&x.vence).forEach(x=>L.push([String(x.vence).slice(0,10),'',(CTRL[x.control_id]||[x.control_id])[0]+' · pendiente','']));
 return L.sort((a,b)=>(a[0]+a[1]).localeCompare(b[0]+b[1]))}
const hace=iso=>{const t=Date.parse(iso);if(!Number.isFinite(t))return ND;const m=Math.round((Date.now()-t)/60000),f=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(t));return f+(m<1?' (ahora)':m<60?' (hace '+m+' min)':m<2880?' (hace '+Math.round(m/60)+' h)':' (hace '+Math.round(m/1440)+' días)')};
/* P229 · correcciones manuales (organizativo.ficha_manual.campos): mandan sobre la hoja y GolfDirecto; vacío = dato automático. */
const MAN_ET={cobros_cents:'cobros',cobros_nota:'motivo de la corrección de cobros',nombre_oficial:'nombre oficial',edicion:'edición',organizador:'organizador',responsable:'responsable',comite:'comité',formula:'fórmula',forma:'forma de juego',hoyos:'hoyos',salida_hora:'hora de salida',salida_tipo:'tipo de salida',barras_cab:'barras de caballeros',barras_sen:'barras de señoras',barras_otras:'otras barras',categorias:'categorías',hcp_limites:'límites de hándicap',valido_hcp:'validez para hándicap',reglas_locales:'reglas locales',premios:'premios',buggies:'buggies y carros',apertura:'apertura',cierre:'cierre',precio_cents:'precio',cupo:'cupo',invitaciones:'invitaciones',url_circular:'circular',url_cartel:'cartel',url_reglamento:'reglamento',url_microsite:'microsite',url_horarios:'horarios',url_resultados:'resultados',programa:'programa',preparacion:'preparación',pendientes:'pendientes',incidencias:'incidencias',notas:'notas'};
function conManual(fe0,M){if(!M||!Object.keys(M).length)return fe0;const fe=JSON.parse(JSON.stringify(fe0||{}));const has=k=>M[k]!==undefined&&M[k]!==null&&M[k]!=='';
 if(has('formula')||has('forma')||has('hoyos')){fe.juego=Object.assign({},fe.juego||{});if(has('formula'))fe.juego.formula=M.formula;if(has('forma'))fe.juego.forma=M.forma;if(has('hoyos'))fe.juego.hoyos=M.hoyos}
 if(has('salida_hora')||has('salida_tipo')){fe.salida=Object.assign({},fe.salida||{});if(has('salida_hora'))fe.salida.hora=M.salida_hora;if(has('salida_tipo'))fe.salida.tipo=M.salida_tipo}
 if(has('barras_cab')||has('barras_sen')||has('barras_otras')){const L=[];if(has('barras_cab'))L.push({categoria:'Caballeros',barra:String(M.barras_cab)});if(has('barras_sen'))L.push({categoria:'Señoras',barra:String(M.barras_sen)});
  if(has('barras_otras'))String(M.barras_otras).split(/\n|;/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const i=x.indexOf(':');L.push(i>0?{categoria:x.slice(0,i).trim(),barra:x.slice(i+1).trim()}:{categoria:'',barra:x})});fe.barras=L}
 if(has('cupo'))fe.cupo=M.cupo;
 if(has('precio_cents')||has('apertura')||has('cierre')){fe.inscripciones=Object.assign({},fe.inscripciones||{});if(has('precio_cents'))fe.inscripciones.precio_cents=M.precio_cents;if(has('apertura'))fe.inscripciones.apertura=M.apertura;if(has('cierre'))fe.inscripciones.cierre=M.cierre}
 if(has('programa')){const P=String(M.programa).split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(\d{1,2}[:.]\d{2})\s*[·\-–—]?\s*(.*)$/);return m?{hora:m[1].replace('.',':').padStart(5,'0'),acto:m[2]||'—'}:{hora:'',acto:x}});if(P.length)fe.programa=P}
 const U=[['url_circular','circular'],['url_cartel','cartel'],['url_reglamento','reglamento'],['url_microsite','microsite'],['url_horarios','horarios'],['url_resultados','resultados']].filter(([k])=>has(k));
 if(U.length){const tipos=U.map(x=>x[1]);fe.documentos=(Array.isArray(fe.documentos)?fe.documentos:[]).filter(d=>!(d&&tipos.includes(String(d.tipo||'').toLowerCase())));U.forEach(([k,t])=>fe.documentos.push({tipo:t,url:M[k],titulo:t.charAt(0).toUpperCase()+t.slice(1)}))}
 const op=fe.operativa=Object.assign({},fe.operativa||{});const add=(sec,k,v)=>{if(v===undefined||v===null||v==='')return;op[sec]=(Array.isArray(op[sec])?op[sec]:[]).filter(r=>!(Array.isArray(r)&&r[0]===k)).concat([[k,String(v)]])};
 add('deportiva','Categorías',M.categorias);add('deportiva','Límites de hándicap',M.hcp_limites);add('deportiva','Válido para hándicap',M.valido_hcp===true?'Sí':M.valido_hcp===false?'No':'');add('deportiva','Reglas locales',M.reglas_locales);add('deportiva','Premios',M.premios);add('deportiva','Comité de la prueba',M.comite);
 add('previa','Precio de inscripción',has('precio_cents')?eur2(M.precio_cents/100):'');add('previa','Invitaciones',has('invitaciones')?String(M.invitaciones):'');add('campo','Buggies y carros',M.buggies);
 add('internas','Estado de preparación',M.preparacion);add('internas','Pendientes',M.pendientes);add('internas','Incidencias',M.incidencias);add('internas','Notas',M.notas);
 return fe}
function manHtml(e){const k=Object.keys(e.man||{}).filter(x=>MAN_ET[x]&&(EDIT||!['notas','pendientes','incidencias'].includes(x))&&(ECO||!/^cobros/.test(x)));if(!k.length)return '';
 return '<div class="fine"><b>Corregido a mano</b> · '+esc(k.map(x=>MAN_ET[x]).join(', '))+(e.manAt?' · '+esc(hace(e.manAt)):'')+'. Manda sobre la hoja y GolfDirecto; las sincronizaciones no lo cambian.</div>'}
function sincHtml(e){const s=e.sinc;if(e.t!=='torneo')return '';if(!s)return '<div class="fine"><b>Fuente</b> · hoja TORNEOS. Aún no hay lectura automática de GolfDirecto para este torneo.</div>';
 const fm=Number(s.frecuencia_min)||1440,edad=s.ultima_ok?(Date.now()-Date.parse(s.ultima_ok))/6e4:null,viva=s.frecuencia_min!==null&&s.frecuencia_min!==undefined,vieja=viva&&edad!==null&&edad>(fm<=1440?50*60:fm*2),tarde=viva&&!vieja&&edad!==null&&edad>(fm<=1440?26*60:fm+12*60);/* V14: lectura diaria 06:30 → aviso a las 26 h, «antiguo» a las 50 h */
 const est=s.estado==='error'?'Fallo en la última lectura'+(s.error_at?' ('+hace(s.error_at)+')':'')+' · se muestran los últimos datos válidos':vieja?'Datos antiguos: faltan lecturas programadas':tarde?'Falta la lectura de hoy (06:30)':'Al día';
 const av=Array.isArray(s.avisos)&&s.avisos.length?'<br><b>Pendiente de verificar</b> · '+s.avisos.map(a=>esc(a.campo+': circular '+(a.circular??a.ficha??'—')+' / GolfDirecto '+(a.golfdirecto??'—'))).join(' · '):'';
 return '<div class="fine'+(s.estado==='error'||vieja||tarde?' warn':'')+'"><b>Fuente</b> · '+esc(s.fuente||'GolfDirecto')+' (lectura automática, sin IA) · <b>Última sincronización</b> '+esc(s.ultima_ok?hace(s.ultima_ok):ND)+' · <b>Estado</b> '+esc(est)+(s.frecuencia_min?' · cada '+(s.frecuencia_min===1440?'día (06:30)':s.frecuencia_min>=1440?Math.round(s.frecuencia_min/1440)+' días':s.frecuencia_min>=60?Math.round(s.frecuencia_min/60)+' h':s.frecuencia_min+' min'):'')+av+'</div>'}
function ecoState(e){const x=e.eco;if(e.cerr)return['Cuenta cerrada','ok'];if(e.gd&&e.gd.vivo&&!e.gd.finance_validated)return['Cobros de GolfDirecto al día · sin conciliar por Finanzas','warn'];if(e.gd&&e.gd.coverage==='partial')return['Captura parcial de GolfDirecto · pendiente de conciliación','warn'];if(e.a>TK)return['Evento no celebrado · importes provisionales','warn'];if(x.trk)return['Cuenta abierta · pendiente de cierre','warn'];return['Sin importes registrados','mut']}
function sumCard(e){if(!ECO||e.eco.hidden)return '';if(e.eco.none)return '<div class="block"><h3>Cuenta del evento</h3><p class="muted">Sin importes: el restaurante es una subcontrata. Aquí solo se registra el evento y sus comensales.</p></div>';
 const I0=sum(e.eco.i),G0=sum(e.eco.g),s=ecoState(e);
 return '<button type="button" class="sumCard" data-ft="fin"><span class="summary">Cuenta '+(e.cerr?'cerrada':'provisional')+(e.gd&&(!e.gd.vat||e.gd.vat==='unknown')?' · IVA de GolfDirecto sin confirmar ':' · Sin IVA ')+I.r+'</span><span class="summaryData"><span><small>Ingresos</small><b>'+(e.eco.trk?eur(I0):ND)+'</b></span><span><small>Gastos anotados</small><b>'+(e.eco.trk?eur(G0):ND)+'</b></span><span><small>'+(e.cerr?'Resultado':'Saldo provisional')+'</small><b>'+(e.eco.trk?eur(I0-G0):ND)+'</b></span></span><span class="sumState">'+esc(s[0])+'</span></button>'}
function resumen(e){const fe=e.fe||{},tor=e.t==='torneo',sal=fe.salida||{},jg=fe.juego||{};let m='';
 if(tor){const hora=sal.hora||e.h,cupoN=Number.isInteger(fe.cupo)?fe.cupo:e.cap,ins=fe.inscritos&&Number.isInteger(fe.inscritos.n)?fe.inscritos:null;
  const salTipo={tiro:'A tiro',consecutivas:'Consecutivas',dos_tees:'Por dos tees',uno:'Por el tee del 1'}[sal.tipo]||sal.tipo||'';
  m+=metric(I.clock,'Salida',hora||ND,hora?(salTipo||'Forma de salida pendiente de confirmar'):'Sin hora en la ficha',hora?'':'nd');
  let pv=ND,ps='Sin inscritos ni cupo en la ficha',pc='nd';
  if(ins){const iz=fe.inscripciones||{};pv=ins.n+' inscritos';ps=(cupoN?'Cupo '+cupoN+(cupoN>0?' · ocupación '+Math.round(ins.n/cupoN*100)+' %':''):'Cupo no registrado')+(Number.isInteger(iz.lista_espera)&&iz.lista_espera?' · '+iz.lista_espera+' en espera':'')+(ins.fuente?' · '+ins.fuente:'');pc=Number.isInteger(iz.exceso_cupo)&&iz.exceso_cupo>0?'warn':''}
  else if(Number.isInteger(e.jug)){pv=e.jug+' jugadores';ps=(cupoN?'Cupo '+cupoN+' · ocupación '+Math.round(e.jug/cupoN*100)+' %':'Cupo no registrado')+' · dato de gestión';pc=''}
  else if(cupoN){pv=cupoN+' plazas';ps='Cupo · inscritos no registrados';pc=''}
  m+=metric(I.ppl,'Participación',pv,ps,pc);
  const hy=jg.hoyos||e.hoyos;const jv=jg.formula||ND,js=[jg.forma,hy?hy+' hoyos':''].filter(Boolean).join(' · ');
  m+=metric(I.flag,'Modalidad de juego',jv,js||(jg.formula?'':'Sin fórmula de juego en la ficha'),jg.formula?'':'nd');
  const bg=fe.barras_gd||{},bars=Array.isArray(fe.barras)&&fe.barras.some(b=>b&&b.barra)?fe.barras.filter(b=>b&&b.barra):[bg.caballeros!=null?{categoria:'Caballeros',barra:String(bg.caballeros)}:null,bg.senoras!=null?{categoria:'Señoras',barra:String(bg.senoras)}:null].filter(Boolean);
  m+=metric(I.bars,'Barras de salida',bars.length?bars.map(b=>b.barra).join(' / '):ND,bars.length?bars.map(b=>b.categoria||'').join(' / ')+(Array.isArray(fe.barras)&&fe.barras.length?'':' · según GolfDirecto'):'Sin barras en la ficha',bars.length?'':'nd')}
 else{const hora=e.h;m+=metric(I.clock,e.t==='rest'?'Hora':'Horario',hora||ND,hora?(e.a!==e.b?'Del '+sd(e.a)+' al '+sd(e.b):''):'Sin hora registrada',hora?'':'nd');
  const n=e.t==='rest'?e.pax:e.t==='grupo'?e.jug:e.asis,lab=e.t==='rest'?'Comensales':e.t==='grupo'?'Jugadores':'Asistentes';
  m+=metric(I.ppl,lab,Number.isInteger(n)?String(n):ND,e.cap?'Cupo '+e.cap+(Number.isInteger(n)&&e.cap>0?' · ocupación '+Math.round(n/e.cap*100)+' %':''):'Cupo no registrado',Number.isInteger(n)?'':'nd');
  m+=metric(I.pin,'Lugar',e.l||ND,e.t==='grupo'&&e.pais?'Grupo de '+e.pais:'',e.l?'':'nd');
  m+=metric(I.user,'Responsable',e.resp||ND,'',e.resp?'':'nd')}
 const prog=[];
 if(Array.isArray(fe.programa))fe.programa.forEach(p=>{if(p&&p.acto)prog.push(slot(p.hora||'—',String(p.acto),p.detalle||''))});
 else if(e.h)prog.push(slot(e.h,tor?'Salida':'Inicio',tor?'':''));
 const progBlock=block((fe.programa?DS[(fd(e.a).getDay()+6)%7].replace(/^./,c=>c.toUpperCase())+' '+(+e.a.slice(8,10))+' · ':'')+'Programa',prog.join('')||'<p class="muted">El programa (registro, salida, cóctel, premios) no consta todavía en la ficha.</p>');
 const lk=links(e);
 const docBlock=block('Documentación y accesos',lk.map(linkRow).join('')||'<p class="muted">Sin documentos ni enlaces registrados.</p>');
 const desc=e.desc?block('Descripción','<p class="pre">'+esc(e.desc)+'</p>'):'';
 const pl=plazos(e).filter(p=>p[0]>=TK);const nx=pl[0];
 const aviso=nx?'<div class="fine"><b>Próximo plazo</b> · '+esc(fdate(nx[0])+(nx[1]?', '+nx[1]:''))+'. '+esc(nx[2])+(nx[3]?'. '+nx[3]:'')+'</div>':'';
 return '<div class="stats">'+m+'</div><div class="duo"><div class="vstack">'+progBlock+desc+'</div><div class="vstack">'+docBlock+sumCard(e)+'</div></div>'+aviso+sincHtml(e)+manHtml(e)}
function operativa(e){const fe=e.fe||{},op=fe.operativa&&typeof fe.operativa==='object'?fe.operativa:{},tor=e.t==='torneo';
 const kv=a=>Array.isArray(a)?a.filter(r=>Array.isArray(r)&&r[0]).map(r=>info(String(r[0]),String(r[1]??''))).join(''):'';
 const pend=(k,v)=>info(k,v||'Pendiente de confirmar',v?'':'pnd');
 let A='',B='',C='',D='',Ee='',F='';
 if(tor){const ct=e.ctl||[];const by=b=>ct.filter(x=>(CTRL[x.control_id]||['', 'A'])[1]===b).map(ctlRow).join('');
  const iz=fe.inscripciones||{},n0=v=>Number.isInteger(v)?String(v):'';const pj=iz.pagos_confirmados,bj=iz.bajas;
  A=pend('Apertura de inscripciones',(e.apIns&&fdate(e.apIns))||(iz.apertura&&fdate(String(iz.apertura).slice(0,10))))+pend('Cierre de inscripciones',(e.ciIns&&fdate(e.ciIns))||(iz.cierre&&fdate(String(iz.cierre).slice(0,10))))+info('Inscripción (GolfDirecto)',iz.estado||'')+info('Jugadores admitidos',n0(iz.jugadores_en_torneo))+info('Plazas libres',n0(iz.plazas_libres))+info('Lista de espera',n0(iz.lista_espera))+info('Pagos confirmados (jugadores)',pj&&n0(pj.jugadores))+info('Bajas con devolución',bj&&n0(bj.con_devolucion))+info('Bajas sin devolución',bj&&n0(bj.sin_devolucion))+info('Admitidos sin pago online',n0(iz.sin_pago_online))+(Array.isArray(fe.juegos_secundarios)?fe.juegos_secundarios.map(j=>info(j.nombre||'Prueba asociada',(Number.isInteger(j.jugadores)?j.jugadores+' jugadores':ND)+(j.hoyos?' · '+j.hoyos+' hoyos':''))).join(''):'')+info('Publicación de horarios',e.pubHor&&fdate(e.pubHor))+info('Inscripción en el CNG',e.inscCng===true?'Sí':e.inscCng===false?'No':'')+kv(op.previa)+(by('A')?'<p class="eyebrow">Preparación registrada por el Agente de Torneos</p>'+by('A'):'');
  B=info('Hoyos',e.hoyos||(fe.juego&&fe.juego.hoyos)||'')+info('Salida',e.h&&(e.h+(fe.salida&&fe.salida.tipo?' · '+fe.salida.tipo:'')))+(Array.isArray(fe.barras)?fe.barras.filter(b=>b&&b.barra).map(b=>info('Barras · '+(b.categoria||''),b.barra)).join(''):'')+kv(op.campo)+by('B');
  C=kv(op.recepcion)+by('C');
  D=info('Modalidad comercial',(MN[e.sub]||SC)+(e.modProv&&e.sub!==SC?' (provisional)':''))+info('Fórmula',fe.juego&&fe.juego.formula)+info('Forma de juego',fe.juego&&fe.juego.forma)+info('Organiza',e.organizador)+kv(op.deportiva)+by('D');
  Ee=kv(op.restauracion);
  if(EDIT){const pr=e.exp&&e.exp.preparacion;F=info('Responsable',e.resp)+(pr&&pr.texto?'<div class="note2"><b>Preparación declarada</b><p>'+esc(pr.texto)+'</p><small>'+esc([pr.fuente,pr.verificacion_documental?'verificación documental: '+pr.verificacion_documental:''].filter(Boolean).join(' · '))+'</small></div>':'')+(e.avisos.length?'<p class="eyebrow">Avisos del dato (hoja TORNEOS)</p>'+e.avisos.map(a=>'<p class="callout">'+esc(a)+'</p>').join(''):'')+kv(op.internas)}
  else F=info('Responsable',e.resp)}
 else{A=info('Estado',e.est)+info('Fechas',e.a===e.b?fdate(e.a):'Del '+sd(e.a)+' al '+sd(e.b))+info('Hora',e.h)+info('Lugar',e.l)+info(e.t==='grupo'?'País':'',e.pais)+info('Cupo',e.cupo)+info(e.t==='rest'?'Comensales':e.t==='grupo'?'Jugadores':'Asistentes',Number.isInteger(e.asisN)?String(e.asisN):'')+info('Visible',e.pub?'Público':'Solo equipo');
  C=e.desc?'<p class="pre">'+esc(e.desc)+'</p>':'';
  F=info('Responsable',e.resp)+(EDIT&&e.notas?'<div class="note2"><b>Nota interna</b><p>'+esc(e.notas)+'</p></div>':'')}
 const blocks=tor?[['A · Preparación previa',A],['B · Preparación del campo',B],['C · Caddy Master y recepción',C],['D · Información deportiva',D],['E · Restauración y entrega de premios',Ee],['F · Observaciones internas',F]]:[['Organización',A],['Servicios y necesidades',C],['Observaciones',F]];
 const shown=blocks.filter(b=>b[1]);const half=Math.ceil(shown.length/2);
 const miss=tor&&!e.fe&&!e.sinc?'<p class="callout">La ficha operativa completa (programa, barras, registro, premios) todavía no llega estructurada al calendario: solo se muestra lo que consta en la hoja TORNEOS y en los controles del Agente de Torneos.</p>':'';
 return miss+'<div class="duo"><div class="vstack">'+shown.slice(0,half).map(b=>block(b[0],b[1])).join('')+'</div><div class="vstack">'+shown.slice(half).map(b=>block(b[0],b[1])).join('')+'</div></div>'}
function finanzasEv(e){const x=e.eco,I0=sum(x.i),G0=sum(x.g),R=I0-G0,PR=x.pres.i-x.pres.g,s=ecoState(e);
 const ln=a=>a.map(l=>'<div class="ln"><div>'+esc(l[0])+'<small>'+esc(l[1])+'</small></div><b>'+eur2(l[2])+'</b>'+(!l[3]?'<span class="auto">'+(l[4]?'a mano':'auto')+'</span>':EDIT?'<button type="button" data-del="'+esc(l[3])+'" aria-label="Quitar '+esc(l[0])+'">'+I.x+'</button>':'<span></span>')+'</div>').join('')||'<p class="muted">Nada apuntado.</p>';
 const dup=x.i.some(l=>!l[3])&&x.i.some(l=>l[3]&&/inscrip/i.test(l[0]));
 const gd=e.gd?'<div class="infoRow"><span>GolfDirecto</span><b>'+esc((e.gd.vivo?'Lectura automática':e.gd.coverage==='partial'?'Captura parcial':'Captura')+(e.gd.captured?(e.gd.vivo?' · '+hace(e.gd.captured):' del '+sd(String(e.gd.captured).slice(0,10))):'')+(Number.isInteger(e.gd.paid_operations)?' · '+e.gd.paid_operations+' operaciones':''))+'</b></div><div class="infoRow"><span>Liquidación</span><b>'+(e.gd.is_final_balance?'Definitiva':'No definitiva')+'</b></div><div class="infoRow"><span>IVA</span><b>'+(e.gd.vat==='unknown'||!e.gd.vat?'No confirmado en la captura':esc(e.gd.vat))+'</b></div><div class="infoRow"><span>Validado por Finanzas</span><b>'+(e.gd.finance_validated?'Sí':'No')+'</b></div>':'';
 return '<div class="metricLine"><div class="paper"><small>Ingresos</small><b>'+eur(I0)+'</b></div><div class="paper"><small>Gastos</small><b>'+eur(G0)+'</b></div><div class="paper"><small>'+(e.cerr?'Resultado':'Resultado provisional')+'</small><b class="'+(R<0?'dw':'')+'">'+eur(R)+'</b></div></div>'+
 '<div class="duo"><div class="vstack">'+block('Ingresos',ln(x.i))+block('Gastos',ln(x.g)+(x.g.length?'':'<p class="callout">Sin gastos anotados: eso no demuestra que el evento no tenga costes.</p>'))+
 (EDIT?block('Añadir apunte','<form class="add" id="gF"><select id="gK" aria-label="Tipo de apunte"><option value="g">Gasto</option><option value="i">Ingreso</option></select><input id="gI" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Importe en euros" aria-label="Importe"><input id="gC" type="text" maxlength="80" list="dlCon" placeholder="Concepto: premios, catering…" aria-label="Concepto"><button type="submit">Apuntar</button></form><p class="msg" id="gMsg" role="alert"></p><datalist id="dlCon">'+CONC.map(v=>'<option value="'+esc(v)+'">').join('')+'</datalist>'):'')+'</div><div class="vstack">'+
 block('Presupuesto',x.hasPres?info('Ingresos presupuestados',eur(x.pres.i))+info('Gastos presupuestados',eur(x.pres.g))+info('Resultado presupuestado',eur(PR))+info('Desviación',(R-PR>=0?'+':'')+eur(R-PR)+(e.a>TK?' · evento no celebrado':'')):'<p class="muted">Sin presupuesto registrado.</p>')+
 block('Estado de la cuenta',info('Situación',s[0])+info('Cierre',e.cerr?'Cerrada':'Abierta')+gd+(dup?'<p class="callout warn">Hay ingresos automáticos de GolfDirecto y un apunte manual de inscripciones: revisa que no estén duplicados.</p>':''))+
 (EDIT&&e.t!=='rest'?'<button type="button" class="key" data-ges="'+esc(e.id)+'">'+(e.t==='torneo'?'Modalidad, jugadores y presupuesto':'Presupuesto y cierre')+' '+I.r+'</button>':'')+'</div></div>'+
 '<div class="fine">Dirección y Finanzas · Control de gestión, sin IVA y por fecha del evento. La contabilidad oficial corresponde a Finanzas.</div>'}
const CONC=['Inscripciones','Green fees','Patrocinio','Servicios contratados','Compensación de la federación','Cierre de campo','Entradas','Alquiler de espacios','Premios y trofeos','Catering','Árbitro','Personal de apoyo','Preparación del campo','Cartelería y comunicación','Comisión de agencia','Obsequios','Músicos','Sonido','Licencia de proyección','Material'];
const closeB='<button type="button" class="close" data-close aria-label="Cerrar">'+I.x+'</button>';
function fichaHtml(){
 if(st.form){const f=st.form,e=f.id?E.find(x=>x.id===f.id):null;if(f.kind==='dup'&&e)return formDup(e);if(f.kind==='ges'&&e)return e.t==='torneo'?formTorneo(e):formEvento(e,true);if(f.kind==='nuevo')return f.tipo==='torneo'?formNuevoTorneo():formEvento(null);return formEvento(e)}
 if(st.day&&!st.sel){const es=on(st.day);return '<div class="smallDlg">'+closeB+'<p class="eyebrow">'+nombreN(es.length,es.every(e=>e.t==='torneo'))+'</p><h2 id="fichaTit">'+esc(wd(st.day).replace(/^./,c=>c.toUpperCase()))+'</h2><div class="list">'+es.map(e=>item(e,st.day)).join('')+'</div>'+(st.tab==='cal'&&st.v!=='agenda'?'<button type="button" class="jump" data-goag="'+st.day+'">Ver en la agenda '+I.r+'</button>':'')+'</div>'}
 const e=E.find(x=>x.id===st.sel);if(!e)return '<div class="smallDlg">'+closeB+'<h2 id="fichaTit">Evento no disponible</h2><p class="muted">Puede haberse borrado o ya no estar visible con tu usuario.</p></div>';
 const tabs=[['res','Resumen'],['op','Operativa']].concat(e.t==='torneo'&&(EDIT||ECO)?[['prep','Preparación']]:[]).concat(ECO&&!e.eco.hidden&&!e.eco.none?[['fin','Finanzas']]:[]);if(!tabs.some(t=>t[0]===st.ft))st.ft='res';
 const s=estado(e);
 const sub=(e.a===e.b?wd(e.a):'Del '+wd(e.a)+' al '+wd(e.b))+(e.h?' · '+e.h:'')+' · '+tipoTxt(e);
 const sec=[e.oficial&&e.oficial!==e.short?'Nombre oficial: '+e.oficial:'',e.fuente==='calendario'?'Creado en el calendario'+(e.serie?' · forma parte de una serie de pruebas':''):e.hojaOrig&&e.hojaOrig!==e.oficial&&e.hojaOrig!==e.short?'En la hoja TORNEOS: «'+e.hojaOrig+'»':'',e.codigo?'Código '+e.codigo:'',e.modProv&&e.t==='torneo'&&e.sub!==SC?'Modalidad provisional por código':'',e.src==='evento'?(e.pub?'Visible para invitados':'Solo equipo'):''].filter(Boolean).join(' · ');
 const acts=EDIT?'<div class="acts"><button type="button" class="btn pri" data-ges="'+esc(e.id)+'">'+I.edit+'Gestionar</button><button type="button" class="btn" data-dup="'+esc(e.id)+'">'+I.copy+'Duplicar</button>'+(e.t==='torneo'?'<button type="button" class="btn" data-ned="'+esc(e.id)+'">Nueva edición</button>':'')+(e.can?'<button type="button" class="btn" data-rec="'+esc(e.id)+'">Recuperar</button>':'<button type="button" class="btn dng" data-can="'+esc(e.id)+'">Cancelar</button>')+'</div>':'';
 return '<div class="modalhead"'+sty(e)+'>'+(st.day?'<button type="button" class="back" data-dia aria-label="Volver a los eventos del '+esc(sd(st.day))+'">'+I.l+'</button>':'')+'<div class="bigday"><span>'+MAB(e.a)+'</span><b>'+(+e.a.slice(8,10))+'</b></div><div class="intro"><h2 id="fichaTit">'+esc(e.short)+'</h2><div class="subline">'+esc(sub.replace(/^./,c=>c.toUpperCase()))+'</div></div><span class="badge '+s[1]+'">'+esc(s[0])+'</span>'+closeB+'</div>'+
 '<div class="tabs2" role="tablist">'+tabs.map(([k,n])=>'<button type="button" role="tab" data-ft="'+k+'" class="'+(st.ft===k?'on':'')+'" aria-selected="'+(st.ft===k)+'">'+n+'</button>').join('')+acts+'</div>'+
 '<div class="inside" role="tabpanel">'+iss(e).map(z=>'<div class="vissue">'+esc(z)+'</div>').join('')+(st.ft==='prep'?prepHtml(e):st.ft==='op'?operativa(e):st.ft==='fin'?finanzasEv(e):resumen(e))+(sec?'<div class="fine sec">'+esc(sec)+'</div>':'')+'</div>'}
let opener=null;
function dlgOpen(){const d=$('ficha');if(!d)return;if(!d.open){opener=document.activeElement;try{d.showModal()}catch(e){d.setAttribute('open','')}}d.classList.toggle('sm',!!(st.day&&!st.sel&&!st.form));d.innerHTML=fichaHtml();fixSt();d.scrollTop=0;const ins=d.querySelector('.inside');if(ins)ins.scrollTop=0;const f=d.querySelector('.tabs2 .on,.close');if(f&&!st.form)f.focus({preventScroll:true});else{const i=d.querySelector('input:not([type=hidden]),select');if(i)i.focus({preventScroll:true})}}
function dlgRefresh(){const d=$('ficha');if(d&&d.open&&!st.form){const y=d.scrollTop;d.innerHTML=fichaHtml();fixSt();d.scrollTop=y}}
function dlgClose(){const d=$('ficha');st.sel=null;st.day=null;st.form=null;st.ft='res';if(d&&d.open)d.close();if(d)d.innerHTML='';if(opener&&document.contains(opener)){try{opener.focus({preventScroll:true})}catch(e){}}opener=null}
function open(id,ft){st.sel=id;st.form=null;st.ft=ft||'res';dlgOpen()}

/* ---------- finanzas ---------- */
const NA='<span class="na">'+ND+'</span>';
const delta=(a,b,y)=>{const p=pct(a,b);return p===null?'<em>Sin dato de '+(y-1)+'</em>':'<em class="'+(p>=0?'up':'dw')+'">'+sg(p)+' frente a '+(y-1)+'</em>'};
const hb=(rows,max)=>rows.map(([lab,v,c,cls,extra])=>'<div class="hb '+(cls||'')+'"><span>'+esc(lab)+'</span><div class="tr"><i data-st="--c:'+c+';width:'+(max?Math.max(0,v)/max*100:0)+'%"></i></div><b>'+(extra!==undefined?v+' <small>('+extra+')</small>':eur(v))+'</b></div>').join('');
function modRows(y){const L=E.filter(e=>e.t==='torneo'&&!e.can&&e.a.startsWith(y+'-')),L0=E.filter(e=>e.t==='torneo'&&!e.can&&e.a.startsWith((y-1)+'-'));const c=(l,f)=>l.filter(f).length;
 const ab=c(L,e=>e.sub===AP||e.sub===AE),ab0=c(L0,e=>e.sub===AP||e.sub===AE);const rows=[['Abiertos',ab,MC[AP],'tot',ab0],['Propios del CNG',c(L,e=>e.sub===AP),MC[AP],'in',c(L0,e=>e.sub===AP)],['De empresas externas',c(L,e=>e.sub===AE),MC[AE],'in',c(L0,e=>e.sub===AE)],[FE,c(L,e=>e.sub===FE),MC[FE],'',c(L0,e=>e.sub===FE)],[PO,c(L,e=>e.sub===PO),MC[PO],'',c(L0,e=>e.sub===PO)],[PV,c(L,e=>e.sub===PV),MC[PV],'',c(L0,e=>e.sub===PV)]];
 return{rows,n:L.length,can:E.filter(e=>e.t==='torneo'&&e.can&&e.a.startsWith(y+'-')).length}}
const torL=(y,m)=>E.filter(e=>e.t==='torneo'&&live(e)&&e.a.startsWith(m===undefined||m===''?y+'-':y+'-'+p2(+m+1)));
function tstat(L){const a=agg(L),jug=L.reduce((s,e)=>s+(e.jug||0),0),cap=L.reduce((s,e)=>s+(e.cap||0),0),jc=L.filter(e=>e.cap&&Number.isInteger(e.jug)).reduce((s,e)=>s+e.jug,0),cc=L.filter(e=>e.cap&&Number.isInteger(e.jug)).reduce((s,e)=>s+e.cap,0);return{...a,jug,cap,pj:jug?a.I/jug:0,cj:jug?a.G/jug:0,oc:cc?Math.round(jc/cc*100):null,mg:a.I?Math.round(a.R/a.I*100):null}}
const mgT=v=>v===null?'—':v+' %';
const GROUPS=[['Abiertos',[AP,AE],1],['· propios del CNG',[AP]],['· de empresas externas',[AE]],['Federativos',[FE]],['Privados',[PV]],['Pools',[PO]],['Interclubes',[IC]],['Escuela',[ES]],['Otros',[OT]],['Por clasificar',[SC]]];
function modTable(L,L0,lab0){const row=(n,subs,b)=>{const a=tstat(L.filter(e=>subs.includes(e.sub))),z=tstat(L0.filter(e=>subs.includes(e.sub))),p=pct(a.R,z.R);return '<tr'+(b?' class="b"':'')+'><td>'+n+'</td><td>'+a.n+'</td><td>'+a.jug+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td class="'+(a.R<0?'dw':'')+'">'+eur(a.R)+'</td><td>'+mgT(a.mg)+'</td><td>'+(a.jug?eur(a.pj):'—')+'</td><td>'+mgT(a.oc)+'</td><td>'+eur(z.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'};
 const t=tstat(L),t0=tstat(L0),p=pct(t.R,t0.R);
 return '<div class="scroll"><table class="mt"><thead><tr><th>Modalidad</th><th>Torneos</th><th>Jugadores</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Margen</th><th>€ por jugador</th><th>Ocupación</th><th>Resultado '+lab0+'</th><th>Var.</th></tr></thead><tbody>'+GROUPS.map(g=>row(g[0],g[1],g[2])).join('')+'</tbody><tfoot><tr><td>Total torneos</td><td>'+t.n+'</td><td>'+t.jug+'</td><td>'+eur(t.I)+'</td><td>'+eur(t.G)+'</td><td>'+eur(t.R)+'</td><td>'+mgT(t.mg)+'</td><td>'+(t.jug?eur(t.pj):'—')+'</td><td>'+mgT(t.oc)+'</td><td>'+eur(t0.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr></tfoot></table></div>'}
function concepts(L){return '<div class="cgrid">'+MOD.map(md=>{const l=L.filter(e=>e.sub===md);if(!l.length)return '';const ci={},cg={};l.forEach(e=>{e.eco.i.forEach(x=>ci[x[0]]=(ci[x[0]]||0)+x[2]);e.eco.g.forEach(x=>cg[x[0]]=(cg[x[0]]||0)+x[2])});const s=tstat(l);
  const ls=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+eur(v)+'</b></div>').join('');
  return '<article class="cc" data-st="--c:'+MC[md]+'"><h4>'+esc(MS[md])+'<span>'+s.n+' torneos · '+eur(s.R)+'</span></h4><p class="cap">Ingresos '+eur(s.I)+'</p>'+ls(ci)+'<p class="cap">Gastos '+eur(s.G)+'</p>'+ls(cg)+'</article>'}).join('')+'</div>'}
function alerts(y){const L=E.filter(e=>!e.eco.none&&live(e)&&e.a.startsWith(y+'-'));const out=[];
 L.forEach(e=>{const I0=sum(e.eco.i),G0=sum(e.eco.g),R=I0-G0,PR=e.eco.pres.i-e.eco.pres.g;
  if(e.b<TK&&!e.cerr&&e.eco.trk)out.push([e,'Cuenta sin cerrar','Faltan gastos o ingresos por confirmar',3,'Sin cerrar']);
  if(R<0&&e.t==='torneo')out.push([e,'Torneo con pérdidas',eur(R),1,'Pérdidas']);
  if(e.b<TK&&PR>0&&R-PR<-.2*PR)out.push([e,'Por debajo del presupuesto',eur(R-PR)+' frente a lo previsto',2,'Presupuesto']);
  if(e.t==='torneo'&&e.cap&&e.jug/e.cap<.6&&e.sub!==PO)out.push([e,'Ocupación baja',e.jug+' de '+e.cap+' plazas',4,'Ocupación'])});
 return out.sort((a,b)=>a[3]-b[3]||b[0].a.localeCompare(a[0].a))}
const kpi=(l,v,extra)=>'<div><small>'+l+'</small><b>'+v+'</b>'+(extra||'')+'</div>';
function torSection(y){const L=torL(y),L0=torL(y-1),t=tstat(L),t0=tstat(L0);
 const months=M.map((_,m)=>{const l=L.filter(e=>+e.a.slice(5,7)===m+1);return{by:MOD.map(md=>[md,agg(l.filter(e=>e.sub===md)).I]),G:agg(l).G}});const max=Math.max(1,...months.map(x=>Math.max(x.by.reduce((s,z)=>s+z[1],0),x.G)));
 const cols='<div class="cols" role="img" aria-label="Ingresos de torneos por mes y modalidad">'+months.map((x,i)=>'<div title="'+M[i]+'">'+x.by.slice().reverse().map(([md,v])=>v?'<i data-st="--c:'+MC[md]+';height:'+(v/max*100)+'%"></i>':'').join('')+(x.G?'<span class="g" data-st="bottom:'+(x.G/max*100)+'%"></span>':'')+'</div>').join('')+'</div><div class="xl">'+M.map(m=>'<span>'+m.slice(0,3)+'</span>').join('')+'</div><div class="leg">'+MOD.map(md=>'<span><i data-st="--c:'+MC[md]+'"></i>'+MS[md]+'</span>').join('')+'<span><i data-st="--c:var(--ink);border-radius:2px;height:3px;vertical-align:3px"></i>Gastos</span></div>';
 const share=MOD.map(md=>[MS[md],agg(L.filter(e=>e.sub===md)).R,MC[md]]);const smax=Math.max(1,...share.map(x=>x[1]));
 const al=alerts(y);
 return '<section class="paper pan"><div class="sh2"><h2>Torneos '+y+'</h2><p>'+t.n+' torneos y '+t.jug+' jugadores con dato'+(t.prev?' · incluye '+eur(t.prev)+' de eventos aún no celebrados':'')+'</p></div>'+
 '<div class="kpi">'+kpi('Ingresos',eur(t.I),delta(t.I,t0.I,y))+kpi('Gastos',eur(t.G),delta(t.G,t0.G,y))+kpi('Resultado',eur(t.R),delta(t.R,t0.R,y))+kpi('Margen',t.mg===null?NA:t.mg+' %','<em>'+(t0.mg===null?'Sin dato de '+(y-1):t0.mg+' % en '+(y-1))+'</em>')+kpi('Ingreso por jugador',t.jug?eur(t.pj):NA,t.jug?delta(t.pj,t0.pj,y):'<em>Sin jugadores registrados</em>')+kpi('Coste por jugador',t.jug?eur(t.cj):NA,t.jug?delta(t.cj,t0.cj,y):'<em>Sin jugadores registrados</em>')+kpi('Ocupación media',t.oc===null?NA:t.oc+' %','<em>'+(t.oc===null?'Sin cupo válido registrado':'Solo torneos con cupo y jugadores')+'</em>')+kpi('Torneos',String(t.n),'<em class="'+(t.n>=t0.n?'up':'dw')+'">'+(t.n-t0.n>=0?'+':'−')+Math.abs(t.n-t0.n)+' frente a '+(y-1)+'</em>')+'</div>'+
 '<h3 class="h3">Por modalidad</h3>'+modTable(L,L0,y-1)+
 '<div class="split"><div><h3 class="h3">Mes a mes</h3>'+cols+'</div><div><h3 class="h3">De dónde sale el resultado</h3>'+hb(share,smax)+'</div></div>'+
 '<h3 class="h3">Conceptos por modalidad</h3>'+concepts(L)+'</section>'+
 '<section class="paper pan"><div class="sh2"><h2>Lo que necesita tu atención</h2><p>'+[['Pérdidas','con pérdidas'],['Presupuesto','bajo presupuesto'],['Sin cerrar','cuentas sin cerrar'],['Ocupación','con ocupación baja']].map(([k,n])=>al.filter(a=>a[4]===k).length+' '+n).join(' · ')+'</p></div>'+(al.length?'<div class="list">'+al.slice(0,12).map(([e,k,d,,tg])=>'<button type="button" class="item" data-o="'+esc(e.id)+'"'+sty(e)+'>'+chipFecha(e)+'<span class="copy"><small>'+esc(k)+' · '+esc(d)+'</small><b>'+esc(e.short)+'</b></span><span class="badge warn">'+esc(tg)+'</span>'+I.r+'</button>').join('')+'</div>'+(al.length>12?'<p class="cap">Y '+(al.length-12)+' más.</p>':''):'<p class="cap">Nada pendiente.</p>')+'</section>'}
/* desglose genérico: grupos y eventos */
const PAL=['#1d4f9c','#0f7c78','#9a7a3c','#7b3f98','#6f9de4','#b0781c','#66707d'];
const per=(y,m)=>e=>e.a.startsWith(m===''?y+'-':y+'-'+p2(+m+1));
const dstat=L=>{const a=agg(L),as=L.reduce((s,e)=>s+(e.jug||e.asis||0),0);return{...a,as,pp:as?a.I/as:0,mg:a.I?Math.round(a.R/a.I*100):null}};
function genRep(kind,y,m){
 const base=e=>live(e)&&!e.eco.none&&(kind==='grupos'?e.t==='grupo':(e.t==='otro'||e.t==='mant'));
 const L=E.filter(e=>base(e)&&per(y,m)(e)),L0=E.filter(e=>base(e)&&per(y-1,m)(e));
 const keyOf=kind==='grupos'?e=>e.pais||'Sin país':e=>e.sub||'Sin subtipo';
 const ks=[...new Set(L.concat(L0).map(keyOf))].sort();const colk=Object.fromEntries(ks.map((k,i)=>[k,PAL[i%PAL.length]]));
 const unit=kind==='grupos'?'jugadores':'asistentes',perl=m===''?String(y):M[+m]+' de '+y,per0=m===''?String(y-1):M[+m].slice(0,3)+' '+(y-1);
 const t=dstat(L),t0=dstat(L0),p=pct(t.R,t0.R);
 const gs=ks.map(k=>{const a=dstat(L.filter(e=>keyOf(e)===k)),z=dstat(L0.filter(e=>keyOf(e)===k));return{k,a,z,p:pct(a.R,z.R)}});
 const best=gs.slice().sort((a,b)=>b.a.R-a.a.R)[0],up=gs.filter(x=>x.p!==null&&x.a.n).sort((a,b)=>b.p-a.p),low=gs.filter(x=>x.a.n&&x.a.I).sort((a,b)=>(a.a.mg??0)-(b.a.mg??0))[0];
 const neg=L.filter(e=>sum(e.eco.i)-sum(e.eco.g)<0).length,open=L.filter(e=>e.b<TK&&!e.cerr).length;
 const losers=gs.filter(x=>x.a.n&&x.a.R<0);
 const claves=[best&&best.a.R>0?(losers.length||best.a.R>t.R?'La mayor aportación es '+best.k.toLowerCase()+', con '+eur(best.a.R)+' de resultado.':best.k+' aporta el '+Math.round(best.a.R/t.R*100)+' % del resultado ('+eur(best.a.R)+').'):'',
  losers.length?'Pierden dinero: '+losers.map(x=>x.k.toLowerCase()+' ('+eur(x.a.R)+')').join(', ')+'.':'',
  up.length>1?'Lo que más crece: '+up[0].k.toLowerCase()+' ('+sg(up[0].p)+'). '+(up[up.length-1].p<0?'Lo que más cae: ':'Lo que menos crece: ')+up[up.length-1].k.toLowerCase()+' ('+sg(up[up.length-1].p)+').':'',
  low&&t.mg!==null?'El margen más bajo es el de '+low.k.toLowerCase()+': '+(low.a.mg??0)+' %, frente al '+t.mg+' % del conjunto.':'',
  t.as?'Cada persona deja '+eur(t.pp)+' de ingreso'+(t0.as?' (en '+per0+': '+eur(t0.pp)+').':'.'):'',
  (neg?neg+(neg===1?' evento con pérdidas':' eventos con pérdidas'):'Ningún evento con pérdidas')+' y '+(open?open+(open===1?' cuenta sin cerrar.':' cuentas sin cerrar.'):'ninguna cuenta sin cerrar.')].filter(Boolean);
 const mx=Math.max(1,...gs.map(x=>x.a.I));
 const row=(lab,a,z,q,b)=>'<tr'+(b?' class="b"':'')+'><td>'+esc(lab)+'</td><td>'+a.n+'</td><td>'+a.as+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td class="'+(a.R<0?'dw':'')+'">'+eur(a.R)+'</td><td>'+mgT(a.mg)+'</td><td>'+(a.as?eur(a.pp):'—')+'</td><td>'+eur(z.R)+'</td><td class="'+(q>=0?'up':'dw')+'">'+sg(q)+'</td></tr>';
 let body=claves.length?'<div class="claves"><h3>Claves</h3><ul>'+claves.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'';
 body+='<h3>'+(kind==='grupos'?'Por país':'Por tipo de evento')+'</h3>'+(gs.some(x=>x.a.n)?'<div class="mcards">'+gs.filter(x=>x.a.n).map(x=>'<article data-st="--c:'+colk[x.k]+'"><h4><span class="dot"></span>'+esc(x.k)+'</h4><b>'+eur(x.a.R)+'</b><em class="'+(x.p>=0?'up':'dw')+'">'+sg(x.p)+' frente a '+per0+'</em><div class="ig"><i data-st="width:'+(x.a.I/mx*100)+'%"></i><i class="gg" data-st="width:'+(x.a.G/mx*100)+'%"></i></div><p>'+x.a.n+(x.a.n===1?' evento':' eventos')+' · '+x.a.as+' '+unit+' · margen '+mgT(x.a.mg)+'</p></article>').join('')+'</div><p class="cap">Barra de color: ingresos; barra gris: gastos.</p>':'<p class="cap">Sin '+(kind==='grupos'?'grupos':'eventos')+' con cuenta en este periodo.</p>');
 body+='<h3>Tabla completa</h3><div class="scroll"><table class="mt"><thead><tr><th>'+(kind==='grupos'?'País':'Tipo')+'</th><th>Nº</th><th>'+unit[0].toUpperCase()+unit.slice(1)+'</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Margen</th><th>€ por persona</th><th>Resultado '+per0+'</th><th>Var.</th></tr></thead><tbody>'+gs.map(x=>row(x.k,x.a,x.z,x.p)).join('')+'</tbody><tfoot>'+row('Total',t,t0,p,1).replace(/<tr class="b">/,'<tr>')+'</tfoot></table></div>';
 body+='<h3>Detalle por evento</h3>'+gs.filter(x=>x.a.n).map(x=>{const l=L.filter(e=>keyOf(e)===x.k).sort((a,b)=>a.a.localeCompare(b.a));return '<details class="dt"><summary><span class="dot" data-st="--c:'+colk[x.k]+'"></span><b>'+esc(x.k)+'</b><span>'+x.a.n+(x.a.n===1?' evento':' eventos')+'</span><span>'+eur(x.a.I)+' ingresos</span><strong>'+eur(x.a.R)+'</strong></summary><div class="scroll"><table><thead><tr><th>Evento</th><th>Fecha</th><th>'+unit[0].toUpperCase()+unit.slice(1)+'</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Cuenta</th></tr></thead><tbody>'+l.map(e=>{const I0=sum(e.eco.i),G0=sum(e.eco.g);return '<tr class="click" data-o="'+esc(e.id)+'"><td>'+esc(e.short)+'</td><td>'+esc(sd(e.a))+'</td><td>'+(e.jug||e.asis||'—')+'</td><td>'+eur(I0)+'</td><td>'+eur(G0)+'</td><td class="'+(I0-G0<0?'dw':'')+'">'+eur(I0-G0)+'</td><td>'+(e.a>TK?'Prevista':e.cerr?'Cerrada':'<span class="dw">Pendiente</span>')+'</td></tr>'}).join('')+'</tbody></table></div></details>'}).join('');
 if(kind==='eventos'){const R=E.filter(e=>e.t==='rest'&&live(e)&&per(y,m)(e)),R0=E.filter(e=>e.t==='rest'&&live(e)&&per(y-1,m)(e)),pax=l=>l.reduce((s,e)=>s+(e.pax||0),0);const rs=[...new Set(R.concat(R0).map(e=>e.sub||'Sin subtipo'))].sort();
  body+='<h3>Restaurante · solo actividad</h3><p class="cap">Subcontrata: se cuentan eventos y comensales, sin importes.</p><div class="kstrip"><div><small>Eventos</small><b>'+R.length+'</b><em class="'+(R.length>=R0.length?'up':'dw')+'">'+(R.length-R0.length>=0?'+':'−')+Math.abs(R.length-R0.length)+' frente a '+per0+'</em></div><div><small>Comensales</small><b>'+pax(R)+'</b><em class="'+(pax(R)>=pax(R0)?'up':'dw')+'">'+sg(pct(pax(R),pax(R0)))+'</em></div><div><small>Media por evento</small><b>'+(R.length?Math.round(pax(R)/R.length):'—')+'</b><em>comensales</em></div></div><div class="scroll"><table><thead><tr><th>Tipo</th><th>Eventos</th><th>Comensales</th><th>Eventos '+per0+'</th><th>Comensales '+per0+'</th></tr></thead><tbody>'+rs.map(s=>{const a=R.filter(e=>(e.sub||'Sin subtipo')===s),b=R0.filter(e=>(e.sub||'Sin subtipo')===s);return '<tr><td>'+esc(s)+'</td><td>'+a.length+'</td><td>'+pax(a)+'</td><td>'+b.length+'</td><td>'+pax(b)+'</td></tr>'}).join('')+'</tbody></table></div>'}
 body+='<h3>Conceptos de ingreso y gasto</h3><div class="cgrid">'+gs.filter(x=>x.a.n).map(x=>{const l=L.filter(e=>keyOf(e)===x.k),ci={},cg={};l.forEach(e=>{e.eco.i.forEach(z=>ci[z[0]]=(ci[z[0]]||0)+z[2]);e.eco.g.forEach(z=>cg[z[0]]=(cg[z[0]]||0)+z[2])});const ls=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+eur(v)+'</b></div>').join('')||'<p class="cap">—</p>';return '<article class="cc" data-st="--c:'+colk[x.k]+'"><h4>'+esc(x.k)+'<span>'+x.a.n+(x.a.n===1?' evento':' eventos')+' · '+eur(x.a.R)+'</span></h4><p class="cap">Ingresos '+eur(x.a.I)+'</p>'+ls(ci)+'<p class="cap">Gastos '+eur(x.a.G)+'</p>'+ls(cg)+'</article>'}).join('')+'</div>';
 const lab=kind==='grupos'?'grupos de extranjeros':'eventos';
 return{body,title:eur(t.R)+' de resultado en '+t.n+' '+lab+(p===null?'':', '+sg(p)+' frente a '+per0),kick:'Informe de '+lab+' · '+perl,kp:[['Resultado',eur(t.R),p],['Ingresos',eur(t.I),pct(t.I,t0.I)],['Gastos',eur(t.G),pct(t.G,t0.G)],[kind==='grupos'?'Grupos':'Eventos',String(t.n),pct(t.n,t0.n)],[unit[0].toUpperCase()+unit.slice(1),String(t.as),pct(t.as,t0.as)]],copy:(kind==='grupos'?'Grupos de extranjeros':'Eventos')+', '+perl+': '+eur(t.R)+' de resultado. Ingresos '+eur(t.I)+', gastos '+eur(t.G)+'. '+claves.join(' ')}}
function fin(){const ty=onTypes().filter(t=>FIN.includes(t)),y=st.y,A=agg(inYear(y,ty)),B=agg(inYear(y-1,ty));
 const months=M.map((_,m)=>{const by=ty.map(t=>[t,agg(inMonth(y,m,[t])).I]);return{by,I:by.reduce((s,x)=>s+x[1],0),G:agg(inMonth(y,m,ty)).G}});
 const max=Math.max(1,...months.map(x=>Math.max(x.I,x.G)));
 const cols='<div class="cols" role="img" aria-label="Ingresos por mes y tipo, con la marca de gastos">'+months.map((x,i)=>'<div title="'+M[i]+': ingresos '+eur(x.I)+', gastos '+eur(x.G)+'">'+x.by.slice().reverse().map(([t,v])=>v?'<i data-st="--c:'+T[t].c+';height:'+(v/max*100)+'%"></i>':'').join('')+(x.G?'<span class="g" data-st="bottom:'+(x.G/max*100)+'%"></span>':'')+'</div>').join('')+'</div><div class="xl">'+M.map(m=>'<span>'+m.slice(0,3)+'</span>').join('')+'</div><div class="leg">'+ty.map(t=>'<span><i data-st="--c:'+T[t].c+'"></i>'+T[t].n+'</span>').join('')+'<span><i data-st="--c:var(--ink);border-radius:2px;height:3px;vertical-align:3px"></i>Gastos del mes</span></div>';
 const byT=ty.map(t=>({t,a:agg(inYear(y,[t])),b:agg(inYear(y-1,[t]))}));
 const maxR=Math.max(1,...byT.map(x=>x.a.R));
 const conc={};inYear(y,ty).forEach(e=>e.eco.g.forEach(l=>{conc[l[0]]=(conc[l[0]]||0)+l[2]}));const cg=Object.entries(conc).sort((a,b)=>b[1]-a[1]).slice(0,7);
 const cnt=onTypes().map(t=>{const l=E.filter(e=>e.t===t&&live(e)&&e.a.startsWith(y+'-')),a=l.length,b=E.filter(e=>e.t===t&&live(e)&&e.a.startsWith((y-1)+'-')).length;return kpi(T[t].n,String(a),'<em class="'+(a>=b?'up':'dw')+'">'+(a-b>=0?'+':'−')+Math.abs(a-b)+' frente a '+(y-1)+(t==='rest'?' · '+l.reduce((s,e)=>s+(e.pax||0),0)+' comensales':'')+'</em>')}).join('');
 let ind=inYear(y,ty).filter(e=>!e.eco.none).filter(e=>!st.iq||norm(e.n+' '+e.short).includes(norm(st.iq)));ind=ind.map(e=>({e,I:sum(e.eco.i),G:sum(e.eco.g)})).map(o=>({...o,R:o.I-o.G,D:o.I-o.G-(o.e.eco.pres.i-o.e.eco.pres.g)}));
 ind.sort(st.io==='res'?(a,b)=>b.R-a.R:st.io==='desv'?(a,b)=>a.D-b.D:(a,b)=>a.e.a.localeCompare(b.e.a));
 return '<div class="heading"><h1>Finanzas <span>'+y+'</span></h1><span class="eyebrow">Dirección y Finanzas · importes sin IVA</span></div><div class="fin">'+
 '<section class="paper pan"><div class="sh2"><h2>Contabilidad común</h2><p>Todos los eventos con cuenta de '+y+' (el restaurante no lleva importes)'+(A.prev?' · incluye '+eur(A.prev)+' de eventos aún no celebrados':'')+'</p></div><div class="kpi">'+kpi('Ingresos',eur(A.I),delta(A.I,B.I,y))+kpi('Gastos',eur(A.G),delta(A.G,B.G,y))+kpi('Resultado','<span class="'+(A.R<0?'dw':'')+'">'+eur(A.R)+'</span>',delta(A.R,B.R,y))+kpi('Margen',A.I?Math.round(A.R/A.I*100)+' %':NA,'<em>'+A.n+' eventos con cuenta</em>')+'</div>'+
 '<h3 class="h3">Mes a mes</h3>'+cols+'</section>'+torSection(y)+
 '<section class="paper pan"><div class="sh2"><h2>Cuántos eventos</h2><p>'+y+' frente a '+(y-1)+'</p></div><div class="kpi">'+cnt+'</div><h3 class="h3">Resultado por tipo</h3>'+hb(byT.map(x=>[T[x.t].n,x.a.R,T[x.t].c]),maxR)+'</section>'+
 '<div class="split"><section class="paper pan"><h3 class="h3 first">En qué se gasta</h3>'+(cg.length?hb(cg.map(([k,v])=>[k,v,'var(--blue)']),cg[0][1]):'<p class="cap">Sin gastos anotados en '+y+'. Eso no demuestra que los eventos no tengan costes.</p>')+'</section><section class="paper pan"><h3 class="h3 first">Desglose por tipo</h3><div class="scroll"><table><thead><tr><th>Tipo</th><th>Ingresos</th><th>Resultado</th><th>Margen</th><th>Var.</th></tr></thead><tbody>'+byT.map(x=>{const p=pct(x.a.R,x.b.R);return '<tr><td>'+T[x.t].n+'</td><td>'+eur(x.a.I)+'</td><td>'+eur(x.a.R)+'</td><td>'+(x.a.I?Math.round(x.a.R/x.a.I*100)+' %':'—')+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'}).join('')+'</tbody></table></div></section></div>'+
 '<section class="paper pan"><div class="sh2"><h2>Contabilidad individual</h2><div class="tool2"><input id="iq" type="search" placeholder="Buscar evento" aria-label="Buscar evento" value="'+esc(st.iq)+'"><div class="seg" role="group" aria-label="Ordenar">'+[['fecha','Fecha'],['res','Resultado'],['desv','Desviación']].map(([k,n])=>'<button type="button" data-io="'+k+'" aria-pressed="'+(st.io===k)+'">'+n+'</button>').join('')+'</div></div></div><div class="scroll"><table><thead><tr><th>Evento</th><th>Fecha</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Frente a presupuesto</th></tr></thead><tbody>'+ind.map(o=>'<tr class="click" data-o="'+esc(o.e.id)+'"><td><span class="kind"'+sty(o.e)+'><i></i></span> '+esc(o.e.short)+'</td><td>'+esc(sd(o.e.a))+'</td><td>'+eur(o.I)+'</td><td>'+eur(o.G)+'</td><td class="'+(o.R<0?'dw':'')+'">'+eur(o.R)+'</td><td class="'+(o.e.eco.hasPres?(o.D<0?'dw':'up'):'')+'">'+(o.e.eco.hasPres?(o.D>=0?'+':'')+eur(o.D):'Sin presupuesto')+'</td></tr>').join('')+'</tbody></table></div><p class="cap">Pulsa una fila para abrir la ficha del evento y su cuenta.</p></section></div>'}
/* informes */
function actividad(y){const ty=onTypes(),L=E.filter(e=>live(e)&&ty.includes(e.t)&&overl(e,y+'-01-01',y+'-12-31')),tor=ty.length===1&&ty[0]==='torneo';
 const days=new Set();L.forEach(e=>{for(let k=e.a<y+'-01-01'?y+'-01-01':e.a;k<=e.b&&k<=y+'-12-31';k=addD(k,1))days.add(k)});
 const byM=M.map((_,m)=>L.filter(e=>overl(e,key(y,m,1),key(y,m,lastDay(y,m)))).length),mx=Math.max(...byM),best=byM.indexOf(mx),multi=L.filter(e=>e.b>e.a).length;
 const can=E.filter(e=>e.can&&ty.includes(e.t)&&overl(e,y+'-01-01',y+'-12-31')).length;
 const torn=L.filter(e=>e.t==='torneo'),mods=MODORD.map(m=>[m,torn.filter(e=>e.sub===m).length]).filter(x=>x[1]),types=ty.map(t=>[t,L.filter(e=>e.t===t).length]).filter(x=>x[1]);
 const bar=(lab,c,v,max,attr)=>'<button type="button" class="barRow" '+attr+'><span>'+esc(lab)+'</span><i><em data-st="width:'+(max?v/max*100:0)+'%;background:'+c+'"></em></i><strong>'+v+'</strong></button>';
 const title=nombreN(L.length,tor)+' en '+y+' · '+days.size+(days.size===1?' día':' días')+' con actividad';
 const copy='Actividad '+y+': '+L.length+(tor?' torneos':' eventos')+', '+days.size+' días con actividad, '+multi+' de varias jornadas'+(mx?', mes con más: '+M[best].toLowerCase()+' ('+mx+')':'')+(can?'; '+can+' cancelados no incluidos':'')+'.';
 const body='<div class="metricLine">'+[[tor?'Torneos':'Eventos',L.length],['Días con actividad',days.size],['Mes con más '+(tor?'torneos':'eventos'),mx?M[best]+' · '+mx:'—'],['Varias jornadas',multi]].map(([k,v])=>'<div class="paper"><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('')+'</div>'+
  '<div class="monthlyList"><section class="paper pan"><h2>'+(tor?'Torneos':'Eventos')+' por mes</h2>'+byM.map((v,i)=>bar(M[i],'#225582',v,mx,'data-am="'+i+'" data-ay="'+y+'"')).join('')+'</section><section class="paper pan"><h2>Por tipo y modalidad</h2>'+(types.length>1?types.map(([t,v])=>bar(T[t].n,T[t].c,v,L.length,'data-at="'+t+'" data-ay="'+y+'"')).join('')+'<p class="eyebrow sp">Torneos por modalidad</p>':'')+mods.map(([m,v])=>bar(MN[m],MCC[m][0],v,torn.length,'data-amod="'+esc(KMOD[m])+'" data-ay="'+y+'"')).join('')+'<div class="callout">Cada '+(tor?'prueba':'evento')+' cuenta una vez aunque dure varios días'+(can?'; no se cuentan '+can+' cancelados':'')+'. Las modalidades proceden del código de la hoja TORNEOS y pueden ser provisionales.</div></section></div>';
 return{body,title,kick:'Actividad · '+y,kp:[],copy}}
function inf(){const ty=TK0,y=st.ry,m=st.rm;let body='',title='',copy='',kick='',kp=[];
 const clv=c=>'<div class="claves"><h3>Claves</h3><ul>'+c.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
 const modT=(L,L0,lab)=>{const c=(l,f)=>agg(l.filter(e=>e.t==='torneo'&&f(e)));const rows=[['Abiertos',e=>e.sub===AP||e.sub===AE,1],['· propios del CNG',e=>e.sub===AP],['· de empresas externas',e=>e.sub===AE],[FE,e=>e.sub===FE],[PO,e=>e.sub===PO],[PV,e=>e.sub===PV]];
  return '<h3>Torneos por modalidad</h3><div class="scroll"><table><thead><tr><th>Modalidad</th><th>Torneos</th><th>Ingresos</th><th>Resultado</th><th>'+lab+'</th></tr></thead><tbody>'+rows.map(([n,f,b])=>{const a=c(L,f),z=c(L0,f);return '<tr'+(b?' class="b"':'')+'><td>'+n+'</td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.R)+'</td><td>'+z.n+(z.n===1?' torneo':' torneos')+'</td></tr>'}).join('')+'</tbody></table></div>'};
 const rowT=(L,L0)=>ty.map(t=>[t,agg(L.filter(e=>e.t===t)),agg(L0.filter(e=>e.t===t))]);
 const tbl=(rows,lab0)=>'<div class="scroll"><table><thead><tr><th>Tipo</th><th>Eventos</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>'+lab0+'</th><th>Var.</th></tr></thead><tbody>'+rows.map(([t,a,b])=>{const p=pct(a.R,b.R);return '<tr><td><span class="kind"'+styT(t)+'><i></i>'+T[t].n+'</span></td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td>'+eur(a.R)+'</td><td>'+eur(b.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'}).join('')+'</tbody></table></div>';
 if(st.rt==='actividad'){const g=actividad(y);body=g.body;title=g.title;kick=g.kick;kp=g.kp;copy=g.copy}
 else if(st.rt==='torneos'){const L=torL(y,st.rtm),L0=torL(y-1,st.rtm),t=tstat(L),t0=tstat(L0),p=pct(t.R,t0.R),pe=st.rtm===''?String(y):M[+st.rtm]+' de '+y,per0=st.rtm===''?String(y-1):M[+st.rtm].slice(0,3)+' '+(y-1);
  const ms=MOD.map(md=>{const a=tstat(L.filter(e=>e.sub===md)),z=tstat(L0.filter(e=>e.sub===md));return{md,a,z,p:pct(a.R,z.R)}}).filter(x=>x.a.n||x.z.n);
  const best=ms.slice().sort((a,b)=>b.a.R-a.a.R)[0],low=ms.filter(x=>x.a.n&&x.a.I).sort((a,b)=>(a.a.mg??0)-(b.a.mg??0))[0],up=ms.filter(x=>x.p!==null).sort((a,b)=>b.p-a.p),al=alerts(y).filter(a=>a[0].t==='torneo'&&(st.rtm===''||+a[0].a.slice(5,7)===+st.rtm+1));
  const tl=ms.filter(x=>x.a.n&&x.a.R<0);
  const claves=[best&&best.a.R>0?(tl.length||best.a.R>t.R?'La mayor aportación es la de '+MS[best.md].toLowerCase()+', con '+eur(best.a.R)+'.':MS[best.md]+' aportan el '+Math.round(best.a.R/t.R*100)+' % del resultado ('+eur(best.a.R)+').'):'',
   tl.length?'Pierden dinero: '+tl.map(x=>MS[x.md].toLowerCase()+' ('+eur(x.a.R)+')').join(', ')+'.':'',
   up.length>1?'Lo que más crece: '+MS[up[0].md].toLowerCase()+' ('+sg(up[0].p)+'). '+(up[up.length-1].p<0?'Lo que más cae: ':'Lo que menos crece: ')+MS[up[up.length-1].md].toLowerCase()+' ('+sg(up[up.length-1].p)+').':'',
   low&&t.mg!==null?'El margen más bajo es el de '+MS[low.md].toLowerCase()+': '+(low.a.mg??0)+' %, frente al '+t.mg+' % del conjunto.':'',
   t.jug?'Cada jugador deja '+eur(t.pj)+' de ingreso y cuesta '+eur(t.cj)+(t0.jug?' (en '+per0+': '+eur(t0.pj)+' y '+eur(t0.cj)+').':'.'):'Sin jugadores registrados: no se calcula el ingreso ni el coste por jugador.',
   (()=>{const f=(k,s)=>{const c=al.filter(a=>a[4]===k).length;return (c===0?'ningún torneo':c===1?'1 torneo':c+' torneos')+' '+s};const x=f('Pérdidas','con pérdidas')+', '+f('Presupuesto','por debajo del presupuesto')+' y '+f('Sin cerrar','con la cuenta sin cerrar')+'.';return x[0].toUpperCase()+x.slice(1)})()].filter(Boolean);
  title=eur(t.R)+' de resultado en '+t.n+' torneos'+(p===null?'':', '+sg(p)+' frente a '+per0);
  copy='Torneos, '+pe+': '+title+'. Ingresos '+eur(t.I)+', gastos '+eur(t.G)+', '+t.jug+' jugadores. '+claves.join(' ');
  kick='Informe de torneos · '+pe;
  kp=[['Resultado',eur(t.R),p],['Ingresos',eur(t.I),pct(t.I,t0.I)],['Gastos',eur(t.G),pct(t.G,t0.G)],['Torneos',String(t.n),pct(t.n,t0.n)],['Jugadores',String(t.jug),pct(t.jug,t0.jug)]];
  const mx=Math.max(1,...ms.map(x=>Math.max(x.a.I,x.z.I)));
  body=clv(claves)+'<h3>Por modalidad</h3><div class="mcards">'+ms.map(x=>'<article data-st="--c:'+MC[x.md]+'"><h4><span class="dot"></span>'+esc(MS[x.md])+'</h4><b>'+eur(x.a.R)+'</b><em class="'+(x.p>=0?'up':'dw')+'">'+sg(x.p)+' frente a '+per0+'</em><div class="ig"><i data-st="width:'+(x.a.I/mx*100)+'%"></i><i class="gg" data-st="width:'+(x.a.G/mx*100)+'%"></i></div><p>'+x.a.n+' torneos · '+x.a.jug+' jugadores · margen '+mgT(x.a.mg)+'</p><p>Ingresos '+eur(x.a.I)+' · gastos '+eur(x.a.G)+'</p></article>').join('')+'</div><p class="cap">Barra de color: ingresos; barra gris: gastos.</p>'+
   '<h3>Tabla completa</h3>'+modTable(L,L0,per0)+
   '<h3>Detalle por torneo</h3>'+MOD.map(md=>{const l=L.filter(e=>e.sub===md).sort((a,b)=>a.a.localeCompare(b.a));if(!l.length)return '';const s=tstat(l);return '<details class="dt"><summary><span class="dot" data-st="--c:'+MC[md]+'"></span><b>'+esc(MS[md])+'</b><span>'+s.n+' torneos</span><span>'+eur(s.I)+' ingresos</span><strong>'+eur(s.R)+'</strong></summary><div class="scroll"><table><thead><tr><th>Torneo</th><th>Fecha</th><th>Jugadores</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Cuenta</th></tr></thead><tbody>'+l.map(e=>{const I0=sum(e.eco.i),G0=sum(e.eco.g);return '<tr class="click" data-o="'+esc(e.id)+'"><td>'+esc(e.short)+'</td><td>'+esc(sd(e.a))+'</td><td>'+(e.jug||'—')+'</td><td>'+eur(I0)+'</td><td>'+eur(G0)+'</td><td class="'+(I0-G0<0?'dw':'')+'">'+eur(I0-G0)+'</td><td>'+(e.a>TK?'Prevista':e.cerr?'Cerrada':'<span class="dw">Pendiente</span>')+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>Subtotal</td><td></td><td>'+s.jug+'</td><td>'+eur(s.I)+'</td><td>'+eur(s.G)+'</td><td>'+eur(s.R)+'</td><td></td></tr></tfoot></table></div></details>'}).join('')+
   '<h3>Conceptos de ingreso y gasto</h3>'+concepts(L)}
 else if(st.rt==='grupos'||st.rt==='eventos'){const g=genRep(st.rt,y,st.rtm);body=g.body;title=g.title;kick=g.kick;kp=g.kp;copy=g.copy}
 else if(st.rt==='mensual'){const L=inMonth(y,m,ty),L0=inMonth(y-1,m,ty),A=agg(L),B=agg(L0),p=pct(A.R,B.R);
  title=eur(A.R)+' de resultado con '+A.n+' eventos con cuenta';kick='Informe mensual · '+M[m]+' de '+y;kp=[['Resultado',eur(A.R),p],['Ingresos',eur(A.I),pct(A.I,B.I)],['Gastos',eur(A.G),pct(A.G,B.G)],['Eventos',String(E.filter(e=>live(e)&&ym(e)===y+'-'+p2(m+1)).length),null]];copy=title+'. Ingresos '+eur(A.I)+', gastos '+eur(A.G)+'. '+M[m]+' de '+(y-1)+': '+eur(B.R)+(p===null?'':' ('+sg(p)+')')+'.';
  body='<p class="lead">Ingresos de '+eur(A.I)+' y gastos de '+eur(A.G)+'. En '+M[m].toLowerCase()+' de '+(y-1)+' el resultado fue '+eur(B.R)+(p===null?'.':' ('+sg(p)+').')+'</p>'+tbl(rowT(L,L0),M[m].slice(0,3)+' '+(y-1))+modT(L,L0,M[m].slice(0,3)+' '+(y-1))+'<h3>Eventos del mes</h3><div class="list">'+L.sort((a,b)=>a.a.localeCompare(b.a)).map(e=>'<button type="button" class="item" data-o="'+esc(e.id)+'"'+sty(e)+'>'+chipFecha(e)+'<span class="copy"><small>'+esc(tipoTxt(e))+(e.eco.none?' · sin importes':' · ingresos '+eur(sum(e.eco.i))+' · gastos '+eur(sum(e.eco.g)))+'</small><b>'+esc(e.short)+'</b></span><span class="amt">'+(e.eco.none?'—':eur(sum(e.eco.i)-sum(e.eco.g)))+'</span>'+I.r+'</button>').join('')+'</div>'}
 else if(st.rt==='anual'){const L=inYear(y,ty),L0=inYear(y-1,ty),A=agg(L),B=agg(L0),p=pct(A.R,B.R);
  title=eur(A.R)+' de resultado'+(p===null?'':', '+sg(p)+' frente a '+(y-1));kick='Informe anual · '+y;kp=[['Resultado',eur(A.R),p],['Ingresos',eur(A.I),pct(A.I,B.I)],['Gastos',eur(A.G),pct(A.G,B.G)],['Eventos con cuenta',String(A.n),pct(A.n,B.n)]];copy=title+'. Ingresos '+eur(A.I)+', gastos '+eur(A.G)+', '+A.n+' eventos.';
  body='<p class="lead">Ingresos de '+eur(A.I)+', gastos de '+eur(A.G)+' y '+A.n+' eventos con cuenta.'+(A.prev?' Incluye '+eur(A.prev)+' de eventos aún no celebrados.':'')+'</p>'+tbl(rowT(L,L0),'Res. '+(y-1))+modT(L,L0,y-1)+'<h3>Por meses</h3><div class="scroll"><table><thead><tr><th>Mes</th><th>Eventos</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th></tr></thead><tbody>'+M.map((mn,i)=>{const a=agg(inMonth(y,i,ty));return '<tr class="click" data-am="'+i+'" data-ay="'+y+'"><td>'+mn+'</td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td>'+eur(a.R)+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>Total</td><td>'+A.n+'</td><td>'+eur(A.I)+'</td><td>'+eur(A.G)+'</td><td>'+eur(A.R)+'</td></tr></tfoot></table></div>'}
 else{const mx=Math.max(1,...M.flatMap((_,i)=>[agg(inMonth(y,i,ty)).I,agg(inMonth(y-1,i,ty)).I]));const A=agg(inYear(y,ty)),B=agg(inYear(y-1,ty)),p=pct(A.I,B.I);
  title='Ingresos '+(p===null?'sin comparación':sg(p))+' frente a '+(y-1);kick='Comparativo · '+y+' y '+(y-1);kp=[['Ingresos '+y,eur(A.I),p],['Ingresos '+(y-1),eur(B.I),null],['Resultado '+y,eur(A.R),pct(A.R,B.R)],['Resultado '+(y-1),eur(B.R),null]];copy=title+'. '+y+': '+eur(A.I)+'; '+(y-1)+': '+eur(B.I)+'.';
  body='<p class="lead">Ingresos de cada mes: '+y+' en azul y '+(y-1)+' en gris.'+(B.n?'':' No hay importes registrados de '+(y-1)+': la comparación no es concluyente.')+'</p><div class="pairs">'+M.map((mn,i)=>{const a=agg(inMonth(y,i,ty)).I,b=agg(inMonth(y-1,i,ty)).I,q=pct(a,b);return '<div><h4>'+mn+'<span class="'+(q>=0?'up':'dw')+'">'+(q===null?'':sg(q))+'</span></h4><div class="pair a"><span>'+y+'</span><div class="tr"><i data-st="width:'+(a/mx*100)+'%"></i></div></div><div class="pair b"><span>'+(y-1)+'</span><div class="tr"><i data-st="width:'+(b/mx*100)+'%"></i></div></div></div>'}).join('')+'</div><h3>Por tipo</h3>'+tbl(rowT(inYear(y,ty),inYear(y-1,ty)),'Res. '+(y-1))+modT(inYear(y,ty),inYear(y-1,ty),y-1)}
 st.copy=copy;
 const yrs=YEARS.length?YEARS:[y];
 const RT=[['actividad','Actividad'],['torneos','Torneos'],['grupos','Grupos'],['eventos','Eventos'],['mensual','Mensual'],['anual','Anual'],['comparativo','Comparativo']];
 return '<div class="heading"><h1>Informes <span>'+y+'</span></h1><span class="eyebrow">Dirección y Finanzas</span></div><section class="paper pan rep"><div class="ctl"><div class="seg modes" role="group" aria-label="Informe">'+RT.map(([k,n])=>'<button type="button" data-rt="'+k+'" aria-pressed="'+(st.rt===k)+'">'+n+'</button>').join('')+'</div>'+(['torneos','grupos','eventos'].includes(st.rt)?'<select class="sel" id="rTM" aria-label="Periodo"><option value="">Todo el año</option>'+M.map((n,i)=>'<option value="'+i+'"'+(String(i)===st.rtm?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+(st.rt==='mensual'?'<select class="sel" id="rM" aria-label="Mes">'+M.map((n,i)=>'<option value="'+i+'"'+(i===m?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+'<select class="sel" id="rY" aria-label="Año">'+yrs.map(v=>'<option'+(v===y?' selected':'')+'>'+v+'</option>').join('')+'</select><button class="cp" id="cp" type="button">Copiar resumen</button><button class="cp2" id="pr" type="button">Imprimir</button></div><p class="kick">'+esc(kick)+'</p><h2>'+esc(title)+'</h2>'+(kp.length?'<div class="kstrip">'+kp.map(([l,v,q])=>'<div><small>'+esc(l)+'</small><b>'+esc(v)+'</b>'+(q===null||q===undefined?'':'<em class="'+(q>=0?'up':'dw')+'">'+sg(q)+'</em>')+'</div>').join('')+'</div>':'')+body+'<p class="cap foot">Importes sin IVA, por fecha del evento. Control de gestión, no contabilidad oficial. El restaurante no lleva importes.</p></section>'}

/* ---------- pintar ---------- */
function draw(){const B=document.body;if(st.tab==='cal'){if(st.v==='semana'){st.y=+st.sd.slice(0,4);st.m=+st.sd.slice(5,7)-1}else if(st.v!=='ano'&&st.sd.slice(0,7)!==key(st.y,st.m,1).slice(0,7))st.sd=st.y===now.getFullYear()&&st.m===now.getMonth()?TK:key(st.y,st.m,1)}B.dataset.tab=st.tab;B.dataset.v=st.v;const W=$('aviso');if(W){W.hidden=!LOADERR&&!st.toast;W.className='aviso'+(LOADERR?' err':'');W.innerHTML=LOADERR?esc(LOADERR)+(LOADED?' Se muestran los datos leídos a las '+esc(LOADED.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}))+'.':'')+' <button type="button" id="recargar">Reintentar</button>':esc(st.toast||'');if(st.toast){const t=st.toast;setTimeout(()=>{if(st.toast===t){st.toast='';const w=$('aviso');if(w&&!LOADERR)w.hidden=true}},3500)}}
 if(!LOADED){$('view').innerHTML='<div class="empty paper">'+(LOADERR?'No se ha podido cargar el calendario. Esto no significa que no haya eventos.':'<span class="spin" aria-hidden="true"></span>Cargando el calendario…')+'</div>';$('side').innerHTML='';$('chips').innerHTML='';return}
 document.querySelectorAll('[data-tab]').forEach(b=>{if(b.tagName==='BUTTON'){b.setAttribute('aria-pressed',b.dataset.tab===st.tab);b.classList.toggle('on',b.dataset.tab===st.tab)}});
 ['vAno','vMes','vSem','vAg'].forEach(i=>{const n=$(i);if(n){n.setAttribute('aria-pressed',n.dataset.v===st.v);n.classList.toggle('active',n.dataset.v===st.v)}});
 const cal=st.tab==='cal';$('vseg').hidden=!cal;$('find').hidden=!cal;$('hoy').hidden=!cal;$('prev').hidden=$('nxt').hidden=st.tab==='inf';$('chips').hidden=!cal;
 const per=cal&&st.v==='semana'?['Semana anterior','Semana siguiente']:cal&&st.v!=='ano'?['Mes anterior','Mes siguiente']:['Año anterior','Año siguiente'];$('prev').setAttribute('aria-label',per[0]);$('nxt').setAttribute('aria-label',per[1]);const G=$('gdl');if(G)G.innerHTML=cal?gdLinea():'';const ex=$('vfoot');if(ex)ex.hidden=!cal;
 $('lbl').innerHTML=st.tab==='inf'?'Informes <span>'+(st.ry||st.y)+'</span>':st.tab==='fin'?'Finanzas <span>'+st.y+'</span>':st.v==='ano'?'Temporada <span>'+st.y+'</span>':st.v==='semana'?(()=>{const a=lunes(st.sd),b=addD(a,6);return esc(sd(a)+' – '+sd(b))+' <span>'+b.slice(0,4)+'</span>'})():esc(M[st.m])+' <span>'+st.y+'</span>';
 $('view').innerHTML=st.tab==='fin'?fin():st.tab==='inf'?inf():st.v==='ano'?ano():st.v==='mes'?mes():st.v==='semana'?semana():agenda();
 $('side').innerHTML='';
 line();save();fixSt();dlgRefresh()}
function shift(n){if(st.tab==='cal'&&st.v==='semana'){st.sd=addD(st.sd,7*n);st.y=+st.sd.slice(0,4);st.m=+st.sd.slice(5,7)-1}
 else if(st.v==='ano'||st.tab!=='cal')st.y+=n;
 else{st.m+=n;if(st.m<0){st.m=11;st.y--}if(st.m>11){st.m=0;st.y++}st.fut=false;st.sd=key(st.y,st.m,Math.min(+st.sd.slice(8,10),lastDay(st.y,st.m)))}
 st.focus=null;draw()}
function go(h){history.replaceState(null,'','#'+h);route();draw()}
function closePop(){if(st.fpop){st.fpop=false;const p=$('fPop'),b=$('fBtn');if(p)p.hidden=true;if(b)b.setAttribute('aria-expanded','false')}}
function closeMenu(){const m=$('umMenu'),b=$('umBtn');if(m&&!m.hidden){m.hidden=true;if(b)b.setAttribute('aria-expanded','false')}}
function clearFilters(){st.q='';st.mod='';st.pub='';st.est='';TK0.forEach(k=>st.on[k]=true);const q=$('q');if(q)q.value=''}
document.addEventListener('click',ev=>{const t=ev.target;
 const D=$('ficha');
 if(D&&t===D){const r=D.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom){dlgClose();return}}
 if(!t.closest('#umBtn,#umMenu'))closeMenu();
 if(!t.closest('.fwrap'))closePop();
 const tr=t.closest('tr[data-o]');if(tr){st.day=null;return open(tr.dataset.o)}
 const trm=t.closest('tr[data-am]');if(trm){st.y=+trm.dataset.ay;st.m=+trm.dataset.am;st.fut=false;return go('mes')}
 const b=t.closest('button');if(!b){const c=t.closest('[data-cell]');if(c&&!t.closest('#ficha')){st.sd=c.dataset.cell;st.focus=null;draw()}return}if(b.disabled)return;
 if(b.id==='umBtn'){const m=$('umMenu');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));return}
 if(b.id==='ccPwdOpen'){closeMenu();setTimeout(()=>window.scrollTo(0,0),0);return}
 if(b.id==='fBtn'){st.fpop=!st.fpop;const p=$('fPop');if(p)p.hidden=!st.fpop;b.setAttribute('aria-expanded',String(st.fpop));return}
 if(b.hasAttribute('data-ftog')){st.ff=!st.ff;return draw()}
 if(b.id==='fClear'||b.hasAttribute('data-clear')){clearFilters();st.fpop=false;return draw()}
 if(b.hasAttribute('data-close'))return dlgClose();
 if(b.dataset.tab){dlgClose();return go(b.dataset.tab==='cal'?st.v:b.dataset.tab==='fin'?'finanzas':'informes')}
 if(b.dataset.rt){st.rt=b.dataset.rt;return draw()}
 if(b.dataset.io){st.io=b.dataset.io;return draw()}
 if(b.dataset.ft){if(b.closest('#ficha')){st.ft=b.dataset.ft;return dlgOpen()}return}
 if(b.id==='cp'){const done=x=>{b.textContent=x;setTimeout(()=>{b.textContent='Copiar resumen'},2500)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(st.copy||'').then(()=>done('Copiado'),()=>done('No se pudo copiar'));else done('No se pudo copiar');return}
 if(b.id==='pr'){window.print();return}
 if(b.dataset.del)return delApunte(b.dataset.del);
 if(b.id==='nuevo')return nuevo(st.tab==='cal'&&st.sd?st.sd:TK);
 if(b.id==='gdAhora')return gdAhora();
 if(b.id==='csv')return csv();
 if(b.id==='imp'){window.print();return}
 if(b.dataset.kind!==undefined){const k=b.dataset.kind,only=soloTipo();TK0.forEach(t=>st.on[t]=!k||k===only?true:t===k);return draw()}
 if(b.dataset.kind2){const f=st.form;if(!f)return;f.draft={nombre:val('fNom')||val('nNom'),ini:val('fIni')||val('nIni'),fin:val('fFin')||val('nFin')};f.tipo=b.dataset.kind2;return dlgOpen()}
 if(b.dataset.new)return nuevo(b.dataset.new);
 if(b.dataset.sd){st.sd=b.dataset.sd;st.focus=null;return draw()}
 if(b.dataset.yd){const k=b.dataset.yd,es=on(k);st.sd=k;st.y=+k.slice(0,4);st.m=+k.slice(5,7)-1;if(!es.length){if(EDIT)return nuevo(k);return go('mes')}st.form=null;if(es.length===1){st.day=null;return open(es[0].id)}st.day=k;st.sel=null;return dlgOpen()}
 if(b.dataset.dup){const e=E.find(x=>x.id===b.dataset.dup);if(!e)return;st.form=e.t==='torneo'?{kind:'dup',id:e.id,modo:'copia',back:1}:{kind:'nuevo',tipo:e.t,from:e.id,fecha:e.a,back:1};return dlgOpen()}
 if(b.dataset.ned){st.form={kind:'dup',id:b.dataset.ned,modo:'edicion',back:1};return dlgOpen()}
 if(b.dataset.can)return cambiaCancel(b.dataset.can,true);
 if(b.dataset.rec)return cambiaCancel(b.dataset.rec,false);
 if(b.id==='nAdd'){const v=val('nExtra'),f=st.form;if(f&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!f.extra.includes(v)&&v!==val('nIni')&&f.extra.length<19){f.extra.push(v);f.extra.sort();$('nExtra').value='';pintaExtra()}return}
 if(b.dataset.rmx){const f=st.form;if(f){f.extra=f.extra.filter(x=>x!==b.dataset.rmx);pintaExtra()}return}
 if(b.dataset.edit){st.form={kind:'ev',id:b.dataset.edit,back:1};return dlgOpen()}
 if(b.dataset.ges){st.form={kind:'ges',id:b.dataset.ges,back:1,ft:st.ft};return dlgOpen()}
 if(b.hasAttribute('data-back')){st.form=null;return dlgOpen()}
 if(b.id==='fDel')return delEvento();
 if(b.id==='recargar')return load();
 if(b.dataset.v){st.fut=MOVIL&&b.dataset.v==='agenda';return go(b.dataset.v)}
 if(b.dataset.mod!==undefined){const v=b.dataset.mod;const m=v===''?'':v==='ab'?'ab':MODK[v]||'';st.mod=st.mod===m?'':m;st.on.torneo=true;return draw()}
 if(b.hasAttribute('data-agfut')){dlgClose();st.y=now.getFullYear();st.m=now.getMonth();st.fut=true;return go('agenda')}
 if(b.hasAttribute('data-agall')){st.fut=false;return draw()}
 if(b.dataset.goag){const d=fd(b.dataset.goag);dlgClose();st.y=d.getFullYear();st.m=d.getMonth();st.fut=false;go('agenda');return}
 if(b.dataset.am!==undefined&&b.dataset.ay){st.y=+b.dataset.ay;st.m=+b.dataset.am;st.fut=false;clearFilters();return go('mes')}
 if(b.dataset.amod!==undefined&&b.dataset.ay){clearFilters();st.y=+b.dataset.ay;st.mod=MODK[b.dataset.amod]||'';TK0.forEach(k=>st.on[k]=k==='torneo');return go('ano')}
 if(b.dataset.at&&b.dataset.ay){clearFilters();st.y=+b.dataset.ay;TK0.forEach(k=>st.on[k]=k===b.dataset.at);return go('ano')}
 if(b.dataset.o){const inDlg=!!b.closest('#ficha');if(!inDlg){st.day=null;st.focus=b.dataset.o;if(b.dataset.d)st.sd=b.dataset.d}return open(b.dataset.o)}
 if(b.dataset.day){const es=on(b.dataset.day);if(!es.length)return;st.form=null;if(es.length===1){st.day=null;return open(es[0].id)}st.day=b.dataset.day;st.sel=null;return dlgOpen()}
 if(b.hasAttribute('data-dia')){st.sel=null;st.ft='res';return dlgOpen()}
 if(b.dataset.m){st.m=+b.dataset.m;st.fut=false;return go('mes')}
 if(b.id==='prev')return shift(-1);if(b.id==='nxt')return shift(1);
 if(b.id==='hoy'){st.y=now.getFullYear();st.m=now.getMonth();st.sd=TK;st.focus=null;st.fut=st.v==='agenda';return draw()}
});
document.addEventListener('submit',ev=>{const id=ev.target.id;if(!['gF','fEv','fGe','fTo','fNT','fDu'].includes(id))return;ev.preventDefault();if(!EDIT)return;if(id==='gF')addApunte();if(id==='fEv')saveEvento();if(id==='fGe')saveGestion();if(id==='fTo')saveTorneo();if(id==='fNT')saveNT();if(id==='fDu')saveDup()});
document.addEventListener('change',ev=>{const t=ev.target,i=t.id;if(i==='selEst'){st.est=t.value;return draw()}if(i==='fTipo'&&t.tagName==='SELECT'){const mt=t.value==='mantenimiento',a=$('fSubWrap'),b2=$('fSubMWrap'),p=$('fPaisWrap');if(a)a.hidden=mt;if(b2)b2.hidden=!mt;if(p)p.hidden=t.value!=='grupo'}if(t.closest&&t.closest('#fNT'))previewNT();if(t.closest&&t.closest('#fEv'))previewEv();if(i==='rM'){st.rm=+t.value;draw()}if(i==='rTM'){st.rtm=t.value;draw()}if(i==='rY'){st.ry=+t.value;draw()}if(i==='pub'){st.pub=t.value;st.fpop=true;draw()}
 if(i==='selMod'||i==='selMod2'){const v=t.value;st.mod=v===''?'':v==='ab'?'ab':MODK[v]||'';if(st.mod)st.on.torneo=true;st.fpop=i==='selMod2';draw()}
 if(t.dataset&&t.dataset.t&&t.closest('#fPop')){st.on[t.dataset.t]=t.checked;st.fpop=true;draw()}});
document.addEventListener('input',ev=>{if(ev.target.closest&&ev.target.closest('#fNT'))previewNT();if(ev.target.closest&&ev.target.closest('#fEv'))previewEv();if(ev.target.id==='q'){st.q=ev.target.value.trim();st.fut=false;draw()}if(ev.target.id==='iq'){st.iq=ev.target.value.trim();const p=ev.target.selectionStart;draw();const n=$('iq');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener('keydown',e=>{const D=$('ficha');
 if(e.key==='Escape'){if(st.fpop){closePop();return}const m=$('umMenu');if(m&&!m.hidden){closeMenu();$('umBtn').focus();return}}
 if(D&&D.open)return;
 if(e.target.matches('input,select,textarea')||st.tab==='inf'||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1)});
(()=>{const D=$('ficha');if(!D)return;D.addEventListener('cancel',ev=>{ev.preventDefault();if(st.form&&st.form.back&&st.sel){st.form=null;return dlgOpen()}if(st.sel&&st.day){st.sel=null;return dlgOpen()}dlgClose()});D.addEventListener('close',()=>{if(st.sel||st.day||st.form){st.sel=null;st.day=null;st.form=null}})})();
addEventListener('hashchange',()=>{route();draw()});
let rz,lw=innerWidth;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!==lw){lw=innerWidth;draw()}},150)});
function fixSt(){document.querySelectorAll('[data-st]').forEach(n=>{n.getAttribute('data-st').split(';').forEach(d=>{const k=d.indexOf(':');if(k>0)n.style.setProperty(d.slice(0,k).trim(),d.slice(k+1).trim())});n.removeAttribute('data-st')})}
let watch=null;
const busyUi=()=>{const D=$('ficha');return (D&&D.open)||st.form||st.fpop||(document.activeElement&&document.activeElement.matches('input,select,textarea'))};
function start(){const api=window.CNGCalendarioCompartido;if(!api||!api.sb)return;
 api.sb.auth.onAuthStateChange((ev,s)=>{document.body.classList.toggle('in',!!s);if(s){if(!LOADED&&!BUSY)setTimeout(load,0)}else{E=[];LOADED=null;ROL=null;ECO=false;EDIT=false;document.body.classList.remove('eco','edit');dlgClose()}});
 api.sb.auth.getSession().then(r=>{const ok=!!(r&&r.data&&r.data.session);document.body.classList.toggle('in',ok);if(ok)load()}).catch(()=>{});
 /* Actualización automática cada 5 minutos con la página visible, sin ficha ni formulario abiertos y sin estar escribiendo. */
 clearInterval(watch);watch=setInterval(()=>{if(LOADED&&document.visibilityState==='visible'&&!busyUi())load()},5*60*1000)}
/* ---------- alta y edición (solo Dirección; Supabase lo vuelve a comprobar con es_sergio) ---------- */
const opt=(v,l,s)=>'<option value="'+esc(v)+'"'+(s?' selected':'')+'>'+esc(l)+'</option>';
const fld=(lab,html,cls)=>'<label class="f'+(cls?' '+cls:'')+'"><span>'+lab+'</span>'+html+'</label>';
const inp=(id,v,extra)=>'<input id="'+id+'" value="'+esc(v??'')+'" '+(extra||'type="text"')+'>';
const selKV=(id,lab,ops,v)=>fld(lab,'<select id="'+id+'">'+ops.map(([k,n])=>opt(k,n,String(v??'')===k)).join('')+'</select>');
function kindsBar(cur){if(!st.form||st.form.kind!=='nuevo'||st.form.from)return '';
 return '<div class="kinds" role="group" aria-label="Qué quieres crear">'+[['torneo','Torneo',I.golf],['grupo','Extranjeros',I.group],['rest','Restaurante',I.meal],['mant','Mantenimiento',I.maint],['otro','Otro evento',I.other]].map(([k,n,i])=>'<button type="button" data-kind2="'+k+'" class="'+(k===cur?'active':'')+'"'+styT(k)+' aria-pressed="'+(k===cur)+'">'+i+'<span>'+n+'</span></button>').join('')+'</div>'}
function formEvento(e,ges){const f=st.form||{};const src=!e&&f.from?E.find(x=>x.id===f.from):null;
 const x=e?Object.assign({},e.raw):src?Object.assign({},src.raw,{id:undefined,estado:'propuesta',nombre:String(src.raw.nombre||'')+' (copia)'}):{tipo:TIPO_DB[f.tipo]||'otro',estado:'propuesta',publico:false,fecha_inicio:f.fecha||TK};
 if(!e&&f.draft){if(f.draft.nombre)x.nombre=f.draft.nombre;if(f.draft.ini)x.fecha_inicio=f.draft.ini;if(f.draft.fin)x.fecha_fin=f.draft.fin}
 if(x.tipo==='ocio')x.tipo='otro';const tk=TIPO[x.tipo]||'otro',mant=x.tipo==='mantenimiento',nuevoK=!e&&!src;
 const tit=e?(ges?'Gestionar ':'Editar ')+(tk==='grupo'?'grupo':tk==='mant'?'mantenimiento':'evento'):src?'Duplicar evento':{grupo:'Nuevo grupo de extranjeros',rest:'Nuevo evento del restaurante',mant:'Nuevo mantenimiento del campo',otro:'Nuevo evento'}[tk];
 return '<form class="frm" id="fEv" novalidate><div class="modalhead slim">'+(e||src?'<button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button>':'')+'<div class="intro"><p class="cap">Calendario de eventos'+(e?'':' · se guarda en Supabase')+'</p><h2 id="fichaTit">'+esc(tit)+'</h2>'+(e&&e.hist?'<div class="subline">Evento histórico de «Cultura y ocio»: al guardar queda como Otros eventos, sin perder nada.</div>':'')+'</div>'+closeB+'</div><div class="inside">'+kindsBar(tk)+'<div class="block">'+
 (nuevoK?'<input type="hidden" id="fTipo" value="'+esc(x.tipo)+'">':'<div class="f2">'+fld('Tipo','<select id="fTipo">'+[['grupo','Grupo de extranjeros'],['restaurante','Restaurante'],['mantenimiento','Mantenimiento del campo'],['otro','Otro evento']].map(([v,l])=>opt(v,l,x.tipo===v)).join('')+'</select>')+'</div>')+
 fld(tk==='grupo'?'Nombre del grupo *':'Nombre *',inp('fNom',x.nombre,'type="text" maxlength="160" required placeholder="Escribe el nombre"'))+
 '<div class="f2">'+fld('Fecha de inicio *',inp('fIni',x.fecha_inicio,'type="date" required'))+fld('Último día',inp('fFin',x.fecha_fin,'type="date"'))+'</div>'+
 '<div class="f3">'+fld('Hora de inicio',inp('fHora',x.hora_inicio,'type="time"'))+fld(mant?'Fin de los trabajos':'Hora de fin',inp('fHf',x.hora_fin,'type="time"'))+fld('Estado','<select id="fEst">'+Object.keys(PLAN).map(k=>opt(EV_DE_PLAN[k],PLAN[k],x.estado===EV_DE_PLAN[k])).join('')+'</select>')+'</div>'+
 '<div class="f3"><label class="f" id="fSubMWrap"'+(mant?'':' hidden')+'><span>Tipo de trabajo *</span><select id="fSubM">'+opt('','Elige…',!MANT.includes(x.subtipo))+MANT.map(v=>opt(v,v,x.subtipo===v)).join('')+'</select></label><label class="f" id="fSubWrap"'+(mant?' hidden':'')+'><span>Clase o subtipo</span>'+inp('fSub',mant?'':x.subtipo,'type="text" maxlength="60" list="dlSub" placeholder="Cena, formación, agencia…"')+'</label>'+
  selKV('fEsp','Espacio',[['','Por definir']].concat(ESPACIOS.map(v=>[v,v])),x.espacio||(nuevoK?(tk==='rest'?'Restaurante':tk==='otro'?'':'Campo'):''))+selKV('fOcu','Ocupación',[['','Por definir'],['completa','Completa'],['parcial','Parcial'],['sin_bloqueo','Sin bloqueo']],x.ocupacion||(nuevoK&&tk==='mant'?'completa':''))+'</div>'+
 '<div class="f2"><label class="f" id="fPaisWrap"'+(x.tipo==='grupo'?'':' hidden')+'><span>País del grupo</span>'+inp('fPais',x.pais,'type="text" maxlength="60"')+'</label>'+fld('Lugar o detalle',inp('fLug',x.lugar,'type="text" maxlength="120"'))+'</div>'+
 '<div class="f3">'+fld('Responsable',inp('fResp',x.responsable,'type="text" maxlength="80" placeholder="Área o persona"'))+fld('Cupo',inp('fCupo',x.cupo,'type="number" min="1" step="1" inputmode="numeric"'))+fld(tk==='grupo'?'Jugadores':tk==='rest'?'Comensales':'Asistentes',inp('fAsis',x.asistentes,'type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+
 fld('Enlace (https)',inp('fEnl',x.enlace,'type="url" maxlength="500" placeholder="https://"'))+
 fld('Descripción','<textarea id="fDesc" maxlength="2000" rows="2">'+esc(x.descripcion||'')+'</textarea>')+
 fld('Notas internas (solo Dirección)','<textarea id="fNot" maxlength="2000" rows="2">'+esc(x.notas_internas||'')+'</textarea>')+
 '<label class="chk"><input id="fPub" type="checkbox"'+(x.publico?' checked':'')+'> Visible para los invitados del calendario</label>'+(ges&&e&&e.t!=='rest'?gesCampos(e):'')+
 '<div id="conflicts" aria-live="polite"></div><p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit">'+(e?'Guardar cambios':'Crear '+(tk==='grupo'?'grupo':tk==='mant'?'mantenimiento':'evento'))+'</button>'+(e?'<button type="button" id="fDel" class="btn dng">Borrar evento</button>':'<button type="button" class="btn" data-close>Cancelar</button>')+'</div></div></div>'+
 '<datalist id="dlSub">'+['Cine','Música','Cena','Menú especial','Brunch','Cata','Evento de empresa','Formación','Institucional','Grupo de agencia'].map(v=>'<option value="'+v+'">').join('')+'</datalist></form>'}
function gesCampos(e){const p=e.eco.pres||{i:0,g:0};
 return '<p class="eyebrow">Gestión económica</p>'+(e.t==='torneo'?'<div class="f2">'+fld('Modalidad comercial','<select id="gMod">'+MOD.map(m=>opt(KMOD[m],m,e.sub===m)).join('')+'</select>')+fld('Jugadores (participación real)',inp('gJug',e.jug,'type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+(e.modProv?'<p class="cap">Ahora está con la clasificación provisional por código'+(e.codigo?' ('+esc(e.codigo)+')':'')+'. Al guardar queda fijada.</p>':''):'')+
 '<div class="f2">'+fld('Ingresos previstos (€)',inp('gPi',p.i||'','type="number" min="0" step="0.01" inputmode="decimal"'))+fld('Gastos previstos (€)',inp('gPg',p.g||'','type="number" min="0" step="0.01" inputmode="decimal"'))+'</div>'+
 '<label class="chk"><input id="gCer" type="checkbox"'+(e.cerr?' checked':'')+'> Cuenta cerrada: ya están todos los ingresos y gastos</label>'}
function gesTocado(){return ['gJug','gPi','gPg'].some(i=>$(i)&&$(i).value!==$(i).defaultValue)||($('gCer')&&$('gCer').checked!==$('gCer').defaultChecked)||($('gMod')&&[...$('gMod').options].some(o=>o.selected!==o.defaultSelected))}
function gesFila(e){const m=$('fMsg');const pi=centsOf(val('gPi')),pg=centsOf(val('gPg')),jug=e.t==='torneo'?intOrNull(val('gJug')):null;
 if(Number.isNaN(pi)||Number.isNaN(pg)){m.textContent='Los importes tienen que ser números positivos.';return null}if(Number.isNaN(jug)){m.textContent='Los jugadores tienen que ser un número entero.';return null}
 const row={origen:e.src,ref:e.ref,presupuesto_ingresos_cents:pi,presupuesto_gastos_cents:pg,cerrada:$('gCer').checked};if(e.t==='torneo'){row.modalidad=val('gMod');row.jugadores=jug}return row}
/* Ficha completa del torneo. Vacío = se usa el dato automático (el que se ve en gris). */
function formTorneo(e){const M=e.man||{},a=e.feAuto||{},jg=a.juego||{},sl=a.salida||{},iz=a.inscripciones||{},bg=a.barras_gd||{},gd=v=>v===undefined||v===null||v===''?'':String(v);
 const T=(id,k,lab,auto,extra)=>fld(lab,inp(id,M[k]??'',(extra||'type="text" maxlength="200"')+(auto!==''&&auto!==undefined?' placeholder="'+esc(auto)+'"':'')));
 const A=(id,k,lab,rows,ph)=>fld(lab,'<textarea id="'+id+'" maxlength="2000" rows="'+(rows||2)+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>'+esc(M[k]??'')+'</textarea>');
 const MV=Object.assign({},M,{valido_hcp:M.valido_hcp===true?'Sí':M.valido_hcp===false?'No':undefined});const S=(id,k,lab,ops,auto)=>fld(lab,'<select id="'+id+'">'+opt('',auto?'Automático: '+auto:'Sin indicar',MV[k]===undefined||MV[k]===null||MV[k]==='')+ops.map(o=>opt(o,o,String(MV[k]??'')===o)).join('')+'</select>');
 const docUrl=t=>{const d=(Array.isArray(a.documentos)?a.documentos:[]).find(x=>x&&String(x.tipo||'').toLowerCase()===t);return d&&d.url?d.url:'https://'};
 const ins=a.inscritos&&Number.isInteger(a.inscritos.n)?a.inscritos.n:null,ec=e.gd;
 const cal=e.fuente==='calendario',planAct=M.estado_plan||'';
 const fijo='<p class="eyebrow">Nombre, fechas y estado</p><div class="f2">'+fld('Nombre',inp('tNom',cal?e.hoja:(M.nombre||''),'type="text" maxlength="160"'+(cal?'':' placeholder="'+esc(e.hojaOrig)+'"')))+fld('Estado','<select id="tEst">'+(cal?'':opt('','Automático (hoja): '+PLAN[planDe(e.estado)],!planAct))+Object.keys(PLAN).map(k=>opt(k,PLAN[k],cal?(planAct||planDe(e.estado))===k:planAct===k)).join('')+'</select>')+'</div>'+
  '<div class="f2">'+fld('Fecha de inicio',inp('tIni',cal?e.a:(M.fecha_inicio||''),'type="date"'))+fld('Último día',inp('tFin',cal?e.b:(M.fecha_fin||''),'type="date"'))+'</div>'+
  (cal?'<p class="cap">Torneo creado en el calendario: estos datos son suyos y ninguna sincronización los cambia. Cambiar el nombre o las fechas no crea otra ficha: queda en el historial con el mismo identificador.</p>':'<p class="cap">Vacío = lo que diga la hoja TORNEOS («'+esc(e.hojaOrig)+'», '+esc(e.hojaA===e.hojaB?sd(e.hojaA):sd(e.hojaA)+' – '+sd(e.hojaB))+'). Lo que escribas aquí manda sobre la hoja, conserva el identificador y queda en el historial.</p>')+
  '<div class="block">'+info('Inscritos (GolfDirecto)',ins===null?'':String(ins))+info('Pagos, bajas y lista de espera','Los lee GolfDirecto'+(e.sinc&&e.sinc.ultima_ok?' · '+hace(e.sinc.ultima_ok):''))+(ec&&ECO?info('Cobros (GolfDirecto)',eur2(ec.paid_amount_cents/100)+' netos'):'')+'<p class="cap">Inscritos, pagos y lista de espera se corrigen en GolfDirecto. Desde aquí no se crea ni se cambia nada en GolfDirecto ni en GolfManager.</p></div>';
  info('Inscritos (GolfDirecto)',ins===null?'':String(ins))+info('Pagos, bajas y lista de espera','Los lee GolfDirecto'+(e.sinc&&e.sinc.ultima_ok?' · '+hace(e.sinc.ultima_ok):''))+(ec&&ECO?info('Cobros (GolfDirecto)',eur2(ec.paid_amount_cents/100)+' netos'):'')+
  '<p class="cap">El nombre, las fechas y el estado se cambian en la hoja CALENDARIO TORNEOS (si se cambian aquí, la hoja los devolvería a su valor cada mañana). Los inscritos son lectura de GolfDirecto: se corrigen allí. Los cobros puedes corregirlos más abajo; la cifra de GolfDirecto seguirá a la vista.</p></div>';
 const cob=ECO?'<p class="eyebrow">Cobros (corrección manual)</p><div class="f2">'+T('tCob','cobros_cents','Cobros netos del torneo (€)',ec?String(ec.paid_amount_cents/100):'','type="number" min="0" step="0.01" inputmode="decimal"')+T('tCobN','cobros_nota','Motivo de la corrección','','type="text" maxlength="200" placeholder="Pagos en tienda, invitaciones, ajuste de Finanzas…"')+'</div><p class="cap">Vacío = se usa lo que lee GolfDirecto'+(ec?' ('+eur2(ec.paid_amount_cents/100)+' netos)':'')+'. Si lo rellenas, la ficha y Finanzas usan tu cifra y muestran al lado la de GolfDirecto. No cambia nada en GolfDirecto.</p>':'';
 return '<form class="frm" id="fTo" novalidate><div class="modalhead slim"><button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button><div class="intro"><h2 id="fichaTit">Gestionar torneo</h2><div class="subline">'+esc(e.short)+' · '+esc(sd(e.a))+' · lo que escribas aquí manda sobre la hoja y GolfDirecto; deja vacío para usar el dato automático (en gris)</div></div>'+closeB+'</div><div class="inside"><div class="block">'+fijo+
 '<p class="eyebrow">Organización</p><div class="f2">'+T('tNof','nombre_oficial','Nombre oficial',gd(e.hoja),'type="text" maxlength="200"')+T('tEdi','edicion','Edición','', 'type="text" maxlength="60" placeholder="XXI, 2027…"')+'</div>'+
 '<div class="f2">'+T('tOrg','organizador','Organiza','','type="text" maxlength="200" placeholder="CNG, empresa, federación…"')+T('tRes','responsable','Responsable','','type="text" maxlength="200" placeholder="Persona o área"')+'</div>'+
 '<p class="eyebrow">Ocupación del campo y salidas</p><div class="f3">'+selKV('tOcu','Ocupación',[['','Por definir'],['completa','Completa'],['parcial','Parcial'],['sin_bloqueo','Sin bloqueo']],M.ocupacion||'')+selKV('tEsp','Espacio',[['','Por definir']].concat(ESPACIOS.map(x=>[x,x])),M.espacio||'')+T('tUlt','ultima_salida','Última salida','','type="time"')+'</div><div class="f3">'+T('tFo','fin_ocupacion','Fin previsto de ocupación','','type="time"')+T('tInt','intervalo','Intervalo de salidas (min)','','type="number" min="5" max="30" step="1" inputmode="numeric"')+T('tPp','por_partido','Jugadores por partido','','type="number" min="1" max="4" step="1" inputmode="numeric"')+'</div>'+(capacidad(e)?'<p class="cap">Capacidad calculada: '+esc(capacidad(e).txt)+' = '+capacidad(e).cap+' jugadores.</p>':'<p class="cap">La capacidad se calcula sola con el tipo de salida, los jugadores por partido y las horas (o los hoyos si es a tiro).</p>')+
 '<p class="eyebrow">Información deportiva</p><div class="f3">'+S('tFor','formula','Fórmula',['Stableford','Medal Play','Match Play','Scramble','Fourball','Foursome','Greensome','Texas Scramble'],gd(jg.formula))+S('tFma','forma','Forma de juego',['Individual','Parejas','Equipos'],gd(jg.forma))+S('tHoy','hoyos','Hoyos',['9','18'],gd(jg.hoyos||e.hojaHoyos))+'</div>'+
 '<div class="f3">'+T('tHor','salida_hora','Hora de salida',gd(sl.hora||e.hojaSalida),'type="time"')+S('tTsa','salida_tipo','Tipo de salida',['A tiro','Por el tee 1','Por los tees 1 y 10','Escalonada'],gd(sl.tipo))+S('tVal','valido_hcp','Válido para hándicap',['Sí','No'],'')+'</div>'+
 '<div class="f3">'+T('tBc','barras_cab','Barras caballeros',gd(bg.caballeros),'type="text" maxlength="40"')+T('tBs','barras_sen','Barras señoras',gd(bg.senoras),'type="text" maxlength="40"')+T('tCom','comite','Comité de la prueba','','type="text" maxlength="200"')+'</div>'+
 A('tBo','barras_otras','Otras barras (una por línea, «Categoría: barra»)',2,'Júnior: 49')+A('tCat','categorias','Categorías',2,'Scratch, hándicap caballeros, hándicap señoras…')+A('tHcp','hcp_limites','Límites de hándicap',1,'Hándicap de juego máximo 30')+A('tRl','reglas_locales','Reglas locales',2)+A('tPre','premios','Premios',2)+A('tBug','buggies','Buggies y carros',1)+
 '<p class="eyebrow">Inscripciones</p><div class="f3">'+T('tAp','apertura','Apertura',gd(iz.apertura&&String(iz.apertura).slice(0,16)),'type="datetime-local"')+T('tCi','cierre','Cierre',gd(iz.cierre&&String(iz.cierre).slice(0,16)),'type="datetime-local"')+T('tPr','precio_cents','Precio (€)',iz.precio_cents!=null?String(iz.precio_cents/100):'','type="number" min="0" step="0.01" inputmode="decimal"')+'</div>'+
 '<div class="f2">'+T('tCu','cupo','Cupo',a.cupo!=null?String(a.cupo):(e.hojaCupo?String(e.hojaCupo):''),'type="number" min="1" step="1" inputmode="numeric"')+T('tInv','invitaciones','Invitaciones','','type="number" min="0" step="1" inputmode="numeric"')+'</div>'+
 A('tPrs','precios','Precios (detalle)',1)+A('tInsN','inscripciones_nota','Inscripciones (cómo y dónde)',1)+A('tDoc','documentacion','Otra documentación',1)+'<p class="eyebrow">Documentación (enlaces https)</p><div class="f2">'+T('tUc','url_circular','Circular',docUrl('circular'),'type="url" maxlength="500"')+T('tUa','url_cartel','Cartel',docUrl('cartel'),'type="url" maxlength="500"')+'</div><div class="f2">'+T('tUr','url_reglamento','Reglamento',docUrl('reglamento'),'type="url" maxlength="500"')+T('tUm','url_microsite','Microsite',docUrl('microsite'),'type="url" maxlength="500"')+'</div><div class="f2">'+T('tUh','url_horarios','Horarios',docUrl('horarios'),'type="url" maxlength="500"')+T('tUx','url_resultados','Resultados y clasificaciones',docUrl('resultados'),'type="url" maxlength="500"')+'</div>'+
 '<p class="eyebrow">Programa del día</p>'+A('tProg','programa','Una línea por acto: «08:30 Registro»',4,(Array.isArray(a.programa)?a.programa.map(p=>(p.hora||'')+' '+(p.acto||'')).join('\n'):'08:30 Registro\n09:30 Salida a tiro\n14:30 Entrega de premios'))+
 '<p class="eyebrow">Preparación por apartados (declarado por Dirección)</p><p class="cap">Solo para lo que no tiene evidencia automática. Vacío = sin evaluar. Lo comprobado automáticamente (controles del Agente de Torneos, documentos, GolfDirecto, cuenta cerrada) se muestra siempre aparte y manda.</p><div class="f3">'+PREP.map(([k,n])=>selKV('tPx_'+k,n,[['','Sin evaluar'],['completado','Completado'],['pendiente','Pendiente'],['en_riesgo','En riesgo'],['no_aplica','No aplicable']],(M.prep||{})[k]||'')).join('')+'</div>'+'<p class="eyebrow">Preparación y pendientes (solo Dirección)</p>'+S('tPrep','preparacion','Estado de preparación',['sin empezar','en curso','lista'],'')+A('tPen','pendientes','Tareas pendientes',3)+A('tInc','incidencias','Incidencias',2)+A('tNot','notas','Notas internas',2)+
 cob+gesCampos(e)+'<p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit">Guardar</button><button type="button" class="btn" data-back>Volver a la ficha</button></div></div></div></form>'}
async function saveTorneo(){const e=E.find(x=>x.id===st.form.id);if(!e)return;const m=$('fMsg');const C={};let err='';
 const t=(id,k)=>{const v=val(id);if(v!=='')C[k]=v};
 [['tNof','nombre_oficial'],['tEdi','edicion'],['tOrg','organizador'],['tRes','responsable'],['tFor','formula'],['tFma','forma'],['tTsa','salida_tipo'],['tBc','barras_cab'],['tBs','barras_sen'],['tCom','comite'],['tBo','barras_otras'],['tCat','categorias'],['tHcp','hcp_limites'],['tRl','reglas_locales'],['tPre','premios'],['tBug','buggies'],['tProg','programa'],['tPrep','preparacion'],['tPen','pendientes'],['tInc','incidencias'],['tNot','notas']].forEach(([i,k])=>t(i,k));
 const h=val('tHoy');if(h)C.hoyos=+h;const vh=val('tVal');if(vh)C.valido_hcp=vh==='Sí';
 const hr=val('tHor');if(hr){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(hr))err='La hora de salida no es válida.';else C.salida_hora=hr}
 ['tAp','tCi'].forEach((i,n)=>{const v=val(i);if(v){if(!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(v))err='Revisa la fecha de '+(n?'cierre':'apertura')+'.';else C[n?'cierre':'apertura']=v.slice(0,16)}});
 const cb=$('tCob')?val('tCob'):'';if(cb){const c2=centsOf(cb);if(Number.isNaN(c2)||c2===null)err='Los cobros tienen que ser un número positivo.';else C.cobros_cents=c2}if($('tCobN')){const cn=val('tCobN');if(cn)C.cobros_nota=cn}
 const pr=val('tPr');if(pr){const c=centsOf(pr);if(Number.isNaN(c))err='El precio tiene que ser un número positivo.';else C.precio_cents=c}
 const cu=intOrNull(val('tCu'));if(Number.isNaN(cu)||cu===0)err='El cupo tiene que ser un número entero mayor que cero.';else if(cu)C.cupo=cu;
 const iv=intOrNull(val('tInv'));if(Number.isNaN(iv))err='Las invitaciones tienen que ser un número entero.';else if(iv!==null)C.invitaciones=iv;
 [['tUc','url_circular'],['tUa','url_cartel'],['tUr','url_reglamento'],['tUm','url_microsite'],['tUh','url_horarios'],['tUx','url_resultados']].forEach(([i,k])=>{const v=val(i);if(v&&v!=='https://'){if(!/^https:\/\/[^\s<>"']+$/.test(v))err='Los enlaces tienen que empezar por https://';else C[k]=v}});
 const nm=val('tNom');if(nm){if(nm.length<2)err='El nombre necesita al menos 2 caracteres.';else C.nombre=nm}
 const es2=val('tEst');if(es2)C.estado_plan=es2;
 let i1=val('tIni'),i2=val('tFin');if(i1&&!i2&&e.fuente!=='calendario')i2=addD(i1,Math.round((fd(e.hojaB)-fd(e.hojaA))/864e5));if(i2&&!i1)i1=e.fuente==='calendario'?e.a:e.hojaA;
 if(i1)C.fecha_inicio=i1;if(i2)C.fecha_fin=i2;if(i1&&i2&&i2<i1)err='El último día es anterior al primero.';
 [['tOcu','ocupacion'],['tEsp','espacio'],['tPrs','precios'],['tInsN','inscripciones_nota'],['tDoc','documentacion']].forEach(([i,k])=>t(i,k));
 [['tUlt','ultima_salida'],['tFo','fin_ocupacion']].forEach(([i,k])=>{const v=val(i);if(v){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))err='Revisa las horas de salida y ocupación.';else C[k]=v}});
 [['tInt','intervalo',5,30,'El intervalo'],['tPp','por_partido',1,4,'Los jugadores por partido']].forEach(([i,k,a,b,l])=>{const v=val(i);if(v){const x=+v;if(!Number.isInteger(x)||x<a||x>b)err=l+' tiene que estar entre '+a+' y '+b+'.';else C[k]=x}});
 const PX={};PREP.forEach(([k])=>{const v=val('tPx_'+k);if(v)PX[k]=v});if(Object.keys(PX).length)C.prep=PX;
 if(C.salida_hora&&C.ultima_salida&&C.ultima_salida<C.salida_hora)err='La última salida es anterior a la primera.';
 if(err)return m.textContent=err;const row=gesTocado()?gesFila(e):undefined;if(row===null)return;
 const ok=await write(async sb=>{const r=await sb.rpc('tor_editar',{p_id:e.ref,p_campos:C,p_rev:e.manRev||0});if(r&&r.error){if(r.error.code==='40001')r.error.message='Alguien ha cambiado la ficha mientras la editabas. Cierra y vuelve a abrir «Gestionar».';return r}
  if(!row)return r;return sb.from('eventos_cuentas').upsert(row,{onConflict:'origen,ref'}).select('ref')},'Torneo guardado');
 if(ok){const ft=st.form.ft||'res';st.form=null;st.sel=e.id;st.ft=ft;if(E.find(x=>x.id===e.id))dlgOpen();else dlgClose()}}
function formGestion(e){const p=e.eco.pres||{i:0,g:0};
 return '<form class="frm" id="fGe" novalidate><div class="modalhead slim"><button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button><div class="intro"><h2 id="fichaTit">Datos de gestión</h2><div class="subline">'+esc(e.short)+' · '+esc(sd(e.a))+'</div></div>'+closeB+'</div><div class="inside"><div class="block">'+
 (e.t==='torneo'?'<div class="f2">'+fld('Modalidad','<select id="gMod">'+MOD.map(m=>opt(KMOD[m],m,e.sub===m)).join('')+'</select>')+fld('Jugadores',inp('gJug',e.jug,'type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+(e.modProv?'<p class="cap">Ahora está con la clasificación provisional por código'+(e.codigo?' ('+esc(e.codigo)+')':'')+'. Al guardar queda fijada.</p>':''):'')+
 '<div class="f2">'+fld('Ingresos previstos (€)',inp('gPi',p.i||'','type="number" min="0" step="0.01" inputmode="decimal"'))+fld('Gastos previstos (€)',inp('gPg',p.g||'','type="number" min="0" step="0.01" inputmode="decimal"'))+'</div>'+
 '<label class="chk"><input id="gCer" type="checkbox"'+(e.cerr?' checked':'')+'> Cuenta cerrada: ya están todos los ingresos y gastos</label>'+
 '<p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit">Guardar</button><button type="button" class="btn" data-back>Volver a la ficha</button></div></div></div></form>'}
const val=id=>{const n=$(id);return n?n.value.trim():''};
const intOrNull=v=>v===''?null:(Number.isInteger(+v)&&+v>=0?+v:NaN);
const centsOf=v=>{if(v==='')return null;const n=Math.round(parseFloat(String(v).replace(',','.'))*100);return Number.isSafeInteger(n)&&n>=0?n:NaN};
let WRITING=false;
async function write(fn,okMsg){const m=$('fMsg')||$('gMsg');if(WRITING)return false;WRITING=true;const btns=[...document.querySelectorAll('#ficha button[type=submit],#fDel')];btns.forEach(b=>b.disabled=true);if(m)m.textContent='Guardando…';const sb=window.CNGCalendarioCompartido.sb;
 const avisa=x=>{if(m)m.textContent=x;else{st.toast=x;draw()}};
 try{const r=await fn(sb);if(r&&r.error){avisa(r.error.code==='42501'?'Sin permiso para guardar.':r.error.code==='40001'?'Alguien ha cambiado la ficha mientras tanto. Ciérrala y vuelve a abrirla.':'No se ha guardado: '+(r.error.message||'error'));return false}}
 catch(e){avisa('Sin conexión: no se ha guardado.');return false}
 finally{WRITING=false;btns.forEach(b=>{if(document.contains(b))b.disabled=false})}
 if(okMsg)st.toast=okMsg;await load();return true}
async function saveEvento(){const tipo=val('fTipo'),nombre=val('fNom'),ini=val('fIni'),fin=val('fFin'),enl=val('fEnl'),cupo=intOrNull(val('fCupo')),asis=intOrNull(val('fAsis')),m=$('fMsg');
 if(nombre.length<2)return m.textContent='Escribe el nombre del evento.';if(!/^\d{4}-\d{2}-\d{2}$/.test(ini))return m.textContent='Falta la fecha de inicio.';if(fin&&fin<ini)return m.textContent='La fecha de fin es anterior a la de inicio.';
 if(enl&&!/^https:\/\/[^\s<>"']+$/.test(enl))return m.textContent='El enlace tiene que empezar por https://';if(Number.isNaN(cupo)||cupo===0)return m.textContent='El cupo tiene que ser un número entero mayor que cero.';if(Number.isNaN(asis))return m.textContent='Los asistentes tienen que ser un número entero.';
 if(tipo==='mantenimiento'&&!MANT.includes(val('fSubM')))return m.textContent='Elige el tipo de trabajo de mantenimiento.';const hi=val('fHora'),hf2=val('fHf');if(hi&&hf2&&(!fin||fin===ini)&&hf2<=hi)return m.textContent='La hora de fin tiene que ser posterior a la de inicio.';
 const row={tipo,nombre,fecha_inicio:ini,fecha_fin:fin||null,hora_inicio:hi||null,hora_fin:hf2||null,espacio:val('fEsp')||null,ocupacion:val('fOcu')||null,estado:val('fEst'),subtipo:(tipo==='mantenimiento'?val('fSubM'):val('fSub'))||null,pais:tipo==='grupo'?(val('fPais')||null):null,lugar:val('fLug')||null,responsable:val('fResp')||null,cupo,asistentes:asis,enlace:enl||null,descripcion:val('fDesc')||null,notas_internas:val('fNot')||null,publico:$('fPub').checked};
 const ex=st.form.id?E.find(x=>x.id===st.form.id):null,id=ex?ex.ref:null;const gr=ex&&$('gPi')&&gesTocado()?gesFila(ex):undefined;if(gr===null)return;
 const ok=await write(async sb=>{const r=await (id?sb.from('eventos_cng').update(row).eq('id',id).select('id'):sb.from('eventos_cng').insert(row).select('id'));if(r&&r.error||!gr)return r;return sb.from('eventos_cuentas').upsert(gr,{onConflict:'origen,ref'}).select('ref')},id?'Evento guardado':'Evento creado');
 if(ok){st.sd=ini;st.y=+ini.slice(0,4);st.m=+ini.slice(5,7)-1;if(id){const ft=st.form.ft;st.form=null;st.sel=ex.id;if(ft)st.ft=ft;if(E.find(x=>x.id===ex.id))dlgOpen();else dlgClose()}else dlgClose()}}
async function saveGestion(){const e=E.find(x=>x.id===st.form.id);if(!e)return;const m=$('fMsg');const pi=centsOf(val('gPi')),pg=centsOf(val('gPg')),jug=e.t==='torneo'?intOrNull(val('gJug')):null;
 if(Number.isNaN(pi)||Number.isNaN(pg))return m.textContent='Los importes tienen que ser números positivos.';if(Number.isNaN(jug))return m.textContent='Los jugadores tienen que ser un número entero.';
 const row={origen:e.src,ref:e.ref,presupuesto_ingresos_cents:pi,presupuesto_gastos_cents:pg,cerrada:$('gCer').checked};if(e.t==='torneo'){row.modalidad=val('gMod');row.jugadores=jug}
 if(await write(sb=>sb.from('eventos_cuentas').upsert(row,{onConflict:'origen,ref'}).select('ref'),'Datos de gestión guardados')){st.form=null;st.sel=e.id;st.ft='fin';dlgOpen()}}
async function delEvento(){const e=E.find(x=>x.id===st.form.id);if(!e||!confirm('¿Borrar «'+e.n+'» y todos sus apuntes? No se puede deshacer.'))return;
 if(await write(sb=>sb.from('eventos_cng').delete().eq('id',e.ref).select('id'),'Evento borrado')){dlgClose()}}
async function addApunte(){const e=E.find(x=>x.id===st.sel);if(!e)return;const v=centsOf($('gI').value.trim()),c=$('gC').value.trim(),g=$('gMsg');
 if(!(v>0))return g.textContent='Escribe un importe mayor que cero.';if(c.length<2)return g.textContent='Escribe el concepto.';
 if(await write(sb=>sb.from('eventos_apuntes').insert({origen:e.src,ref:e.ref,clase:$('gK').value==='i'?'ingreso':'gasto',concepto:c.slice(0,80),importe_cents:v}).select('id'),'Apunte guardado')){st.ft='fin';dlgRefresh()}}
async function delApunte(id){const e=E.find(x=>x.id===st.sel);const l=e&&e.eco.i.concat(e.eco.g).find(z=>z[3]===id);if(!l||!confirm('¿Quitar «'+l[0]+'» ('+eur2(l[2])+')?'))return;
 if(await write(sb=>sb.from('eventos_apuntes').delete().eq('id',id).select('id'),'Apunte quitado'))dlgRefresh()}

/* ---------- V14 · alta de eventos y torneos, duplicar, nueva edición, cancelar y recuperar (solo Dirección; Supabase lo vuelve a comprobar con cal_rol) ---------- */
function nuevo(k,tipo){if(!EDIT)return;st.form={kind:'nuevo',tipo:tipo||'torneo',fecha:/^\d{4}-\d{2}-\d{2}$/.test(k||'')?k:TK,extra:[]};st.sel=null;st.day=null;dlgOpen()}
function formNuevoTorneo(){const f=st.form,d=f.draft||{};f.extra=f.extra||[];const ini=d.ini||f.fecha||TK;
 const S0=[['','Sin indicar']],L=a=>a.map(x=>[x,x]);
 return '<form class="frm" id="fNT" novalidate><div class="modalhead slim"><div class="intro"><p class="cap">Calendario de eventos · se guarda en Supabase</p><h2 id="fichaTit">Nuevo torneo</h2><div class="subline">Se crea con identificador propio, sin la hoja TORNEOS. No crea nada en GolfDirecto ni en GolfManager.</div></div>'+closeB+'</div><div class="inside">'+kindsBar('torneo')+'<div class="block">'+
 fld('Nombre del torneo *',inp('nNom',d.nombre||'','type="text" maxlength="160" required placeholder="Escribe el nombre"'))+
 '<div class="f3">'+fld('Fecha de inicio *',inp('nIni',ini,'type="date" required'))+fld('Último día',inp('nFin',d.fin||'','type="date"'))+selKV('nEst','Estado',Object.keys(PLAN).filter(k=>k!=='celebrado'&&k!=='cancelado').map(k=>[k,PLAN[k]]),'planificacion')+'</div>'+
 '<div class="f3">'+selKV('nTip','Tipo de torneo *',MODORD.map(m=>[KMOD[m],MN[m]]),'SC')+selKV('nOcu','Ocupación del campo',[['','Por definir'],['completa','Completa'],['parcial','Parcial'],['sin_bloqueo','Sin bloqueo']],'')+selKV('nEsp','Espacio',[['','Por definir']].concat(L(ESPACIOS)),'Campo')+'</div>'+
 '<div class="f3">'+fld('Primera salida',inp('nH1','','type="time"'))+fld('Última salida',inp('nH2','','type="time"'))+fld('Fin previsto de ocupación',inp('nHf','','type="time"'))+'</div>'+
 '<div class="f2">'+fld('Responsable',inp('nRes','','type="text" maxlength="200" placeholder="Persona o área"'))+fld('Organizador',inp('nOrg','','type="text" maxlength="200" placeholder="CNG, empresa, federación…"'))+'</div>'+
 '<details><summary>Datos deportivos y salidas</summary><div class="f3">'+selKV('nSal','Tipo de salida',S0.concat(L(SALIDAS)),'')+fld('Intervalo (min)',inp('nInt','','type="number" min="5" max="30" step="1" inputmode="numeric"'))+fld('Jugadores por partido',inp('nPp','','type="number" min="1" max="4" step="1" inputmode="numeric"'))+'</div>'+
  '<div class="f3">'+selKV('nHoy','Hoyos',S0.concat([['9','9'],['18','18']]),'')+selKV('nFor','Fórmula',S0.concat(L(['Stableford','Medal Play','Match Play','Scramble','Fourball','Foursome','Greensome','Texas Scramble'])),'')+selKV('nFma','Modalidad',S0.concat(L(['Individual','Parejas','Equipos'])),'')+'</div>'+
  '<div class="f2">'+fld('Barras de caballeros',inp('nBc','','type="text" maxlength="40"'))+fld('Barras de señoras',inp('nBs','','type="text" maxlength="40"'))+'</div>'+fld('Categorías','<textarea id="nCat" rows="2" maxlength="2000"></textarea>')+fld('Hándicap','<textarea id="nHcp" rows="1" maxlength="2000" placeholder="Hándicap de juego máximo…"></textarea>')+'</details>'+
 '<details><summary>Inscripciones, precios y documentación</summary><div class="f3">'+fld('Cupo',inp('nCu','','type="number" min="1" step="1" inputmode="numeric"'))+fld('Precio por jugador (€)',inp('nPr','','type="number" min="0" step="0.01" inputmode="decimal"'))+fld('Invitaciones',inp('nInv','','type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+
  '<div class="f2">'+fld('Apertura de inscripciones',inp('nAp','','type="datetime-local"'))+fld('Cierre de inscripciones',inp('nCi','','type="datetime-local"'))+'</div>'+fld('Precios (detalle)','<textarea id="nPrs" rows="1" maxlength="2000"></textarea>')+fld('Inscripciones (cómo y dónde)','<textarea id="nIns" rows="1" maxlength="2000"></textarea>')+
  '<div class="f2">'+fld('Circular (https)',inp('nUc','','type="url" maxlength="500" placeholder="https://"'))+fld('Reglamento (https)',inp('nUr','','type="url" maxlength="500" placeholder="https://"'))+'</div>'+fld('Otra documentación','<textarea id="nDoc" rows="1" maxlength="2000"></textarea>')+'</details>'+
 '<details'+(f.extra.length?' open':'')+'><summary>Varias pruebas de la misma competición <small>opcional</small></summary><p class="cap">Cada fecha crea una prueba con su propio identificador dentro de la misma serie, con la misma configuración. Inscritos, cobros y documentos van por prueba.</p><div class="f2">'+fld('Otra fecha de inicio',inp('nExtra','','type="date"'))+'<div class="f"><span>&nbsp;</span><button type="button" class="btn" id="nAdd">'+I.plus+'Añadir fecha</button></div></div><div class="tagrow" id="nX">'+f.extra.map(k=>'<button type="button" class="btn" data-rmx="'+k+'">'+esc(ld(k))+' ×</button>').join('')+'</div></details>'+
 fld('Observaciones (solo Dirección)','<textarea id="nNot" rows="2" maxlength="2000"></textarea>')+
 '<div id="conflicts" aria-live="polite"></div><p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit" id="nSubmit">'+(f.extra.length?'Crear '+(f.extra.length+1)+' pruebas':'Crear torneo')+'</button><button type="button" class="btn" data-close>Cancelar</button></div></div></div></form>'}
function camposNT(){const C={};let err='';const t=(id,k)=>{const v=val(id);if(v!=='')C[k]=v};
 [['nRes','responsable'],['nOrg','organizador'],['nSal','salida_tipo'],['nFor','formula'],['nFma','forma'],['nBc','barras_cab'],['nBs','barras_sen'],['nCat','categorias'],['nHcp','hcp_limites'],['nPrs','precios'],['nIns','inscripciones_nota'],['nDoc','documentacion'],['nNot','notas'],['nOcu','ocupacion'],['nEsp','espacio'],['nEst','estado_plan']].forEach(([i,k])=>t(i,k));
 const hh=(id,k,l)=>{const v=val(id);if(v){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))err='Revisa la hora de '+l+'.';else C[k]=v}};hh('nH1','salida_hora','primera salida');hh('nH2','ultima_salida','última salida');hh('nHf','fin_ocupacion','fin de ocupación');
 const n=(id,k,a,b,l)=>{const v=val(id);if(v==='')return;const x=+v;if(!Number.isInteger(x)||x<a||x>b)err=l+': entre '+a+' y '+b+'.';else C[k]=x};
 n('nInt','intervalo',5,30,'Intervalo de salidas');n('nPp','por_partido',1,4,'Jugadores por partido');n('nCu','cupo',1,9999,'Cupo');n('nInv','invitaciones',0,9999,'Invitaciones');
 const h=val('nHoy');if(h)C.hoyos=+h;const pr=val('nPr');if(pr){const c=centsOf(pr);if(Number.isNaN(c)||c===null)err='El precio tiene que ser un número positivo.';else C.precio_cents=c}
 ['nAp','nCi'].forEach((i,j)=>{const v=val(i);if(v)C[j?'cierre':'apertura']=v.slice(0,16)});
 [['nUc','url_circular'],['nUr','url_reglamento']].forEach(([i,k])=>{const v=val(i);if(v&&v!=='https://'){if(!/^https:\/\/[^\s<>"']+$/.test(v))err='Los enlaces tienen que empezar por https://';else C[k]=v}});
 return{C,err}}
function validaNT(nom,ini,fin,C,extra){if(nom.length<2)return 'Escribe el nombre del torneo.';if(!/^\d{4}-\d{2}-\d{2}$/.test(ini))return 'Falta la fecha de inicio.';if(fin&&fin<ini)return 'El último día es anterior al primero.';
 if(C.salida_hora&&C.ultima_salida&&C.ultima_salida<C.salida_hora)return 'La última salida es anterior a la primera.';
 if(C.salida_hora&&C.fin_ocupacion&&C.fin_ocupacion<=(C.ultima_salida||C.salida_hora))return 'El fin de ocupación tiene que ser posterior a las salidas.';
 if(C.apertura&&C.cierre&&C.cierre<=C.apertura)return 'El cierre de inscripciones tiene que ser posterior a la apertura.';
 if(C.cierre&&C.cierre.slice(0,10)>ini)return 'El cierre de inscripciones tiene que ser anterior al torneo.';
 const dur=fin?Math.round((fd(fin)-fd(ini))/864e5):0,F=[ini].concat(extra).sort();
 if(new Set(F).size!==F.length)return 'Hay una fecha repetida entre las pruebas.';
 for(let i=1;i<F.length;i++)if(F[i]<=addD(F[i-1],dur))return 'Dos pruebas de la serie se solapan. Revisa las fechas.';
 if(F.some(k=>E.some(x=>x.t==='torneo'&&!x.can&&x.a===k&&(norm(x.n)===norm(nom)||norm(x.short)===norm(nom)))))return 'Ya existe un torneo con ese nombre en esa fecha. Ábrelo y usa «Duplicar» si quieres otra ficha.';
 return ''}
function previewNT(){const box=$('conflicts');if(!box||!$('fNT'))return;const f=st.form||{},nom=val('nNom'),ini=val('nIni'),fin=val('nFin');const {C,err}=camposNT();
 const out=[],e0=validaNT(nom.length>=2?nom:'··',ini,fin,C,f.extra||[]);if(err||e0)out.push(err||e0);
 if(/^\d{4}-\d{2}-\d{2}$/.test(ini)&&!(fin&&fin<ini)){const dur=fin?Math.round((fd(fin)-fd(ini))/864e5):0;
  [ini].concat(f.extra||[]).forEach(k=>{const p={id:'nuevo',t:'torneo',sub:MODK[val('nTip')]||SC,a:k,b:addD(k,dur),h:C.salida_hora||'',hf:C.fin_ocupacion||'',l:C.espacio||'',ocup:C.ocupacion||'',man:C,fe:{},hoyos:C.hoyos,cupoN:C.cupo||null,insN:null,can:false};
   issues(p).filter(z=>!/^Tipología/.test(z)).forEach(z=>out.push(sd(k)+' · '+z))})}
 const k=capacidad({man:C,fe:{},h:C.salida_hora||'',hoyos:C.hoyos});
 box.innerHTML=(k?'<div class="vok">Capacidad calculada: '+esc(k.txt)+' = '+k.cap+' jugadores.</div>':'')+out.map(z=>'<div class="vissue">'+esc(z)+'</div>').join('')}
function previewEv(){const box=$('conflicts');if(!box||!$('fEv'))return;const ini=val('fIni'),fin=val('fFin');if(!/^\d{4}-\d{2}-\d{2}$/.test(ini)){box.innerHTML='';return}
 const id=st.form&&st.form.id||'nuevo',tipo=TIPO[val('fTipo')]||'otro';const p={id,t:tipo,a:ini,b:fin&&fin>=ini?fin:ini,h:val('fHora'),hf:val('fHf'),l:val('fEsp'),ocup:val('fOcu'),cupoN:+val('fCupo')||null,asisN:val('fAsis')===''?null:+val('fAsis'),can:val('fEst')==='cancelado'};
 box.innerHTML=issues(p).map(z=>'<div class="vissue">'+esc(z)+'</div>').join('')}
function pintaExtra(){const f=st.form,x=$('nX'),s2=$('nSubmit');if(!f)return;if(x)x.innerHTML=f.extra.map(k=>'<button type="button" class="btn" data-rmx="'+k+'">'+esc(ld(k))+' ×</button>').join('');if(s2)s2.textContent=f.extra.length?'Crear '+(f.extra.length+1)+' pruebas':'Crear torneo';previewNT()}
async function saveNT(){const m=$('fMsg'),f=st.form,nom=val('nNom'),ini=val('nIni'),fin=val('nFin');const {C,err}=camposNT();
 const e0=err||validaNT(nom,ini,fin,C,f.extra||[]);if(e0)return m.textContent=e0;
 const dur=fin?Math.round((fd(fin)-fd(ini))/864e5):0,F=[ini].concat(f.extra||[]).sort();
 const p={nombre:nom,tipologia:val('nTip')||'SC',campos:C,organizador:C.organizador||null,responsable:C.responsable||null,hoyos:C.hoyos||null,cupo:C.cupo||null,pruebas:F.map(k=>({fecha_inicio:k,fecha_fin:addD(k,dur)}))};
 let ids=null;const ok=await write(async sb=>{const r=await sb.rpc('tor_crear',{p});if(r&&!r.error&&r.data)ids=r.data.ids;return r},F.length>1?F.length+' pruebas creadas':'Torneo creado');
 if(ok){st.sd=F[0];st.y=+F[0].slice(0,4);st.m=+F[0].slice(5,7)-1;st.form=null;const nid=ids&&ids[0]?'c:'+ids[0]:null;if(nid&&E.find(x=>x.id===nid)){st.sel=nid;st.ft='res';dlgOpen()}else dlgClose();draw()}}
function formDup(e){const ed=st.form.modo==='edicion',dias=Math.round((fd(e.b)-fd(e.a))/864e5)+1;
 return '<form class="frm" id="fDu" novalidate><div class="modalhead slim"><button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button><div class="intro"><h2 id="fichaTit">'+(ed?'Nueva edición':'Duplicar torneo')+'</h2><div class="subline">'+esc(e.short)+' · '+esc(sd(e.a))+(ed?' · suma 1 a la edición y conserva la serie':' · ficha nueva con identificador propio')+'. No se copian inscritos, cobros, notas, preparación ni el enlace con GolfDirecto.</div></div>'+closeB+'</div><div class="inside"><div class="block">'+
 fld('Nombre',inp('dNom',ed?(e.hoja||e.n):(e.hoja||e.n)+' (copia)','type="text" maxlength="160" required'))+'<div class="f2">'+fld('Fecha de inicio',inp('dIni',ed?addD(e.a,364):e.a,'type="date" required'))+fld('Último día',inp('dFin','','type="date"'))+'</div><p class="cap">Último día vacío = misma duración que el original ('+dias+(dias===1?' día':' días')+'). En una nueva edición se propone el mismo día de la semana del año siguiente.</p>'+
 '<p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit">'+(ed?'Crear nueva edición':'Duplicar')+'</button><button type="button" class="btn" data-back>Volver a la ficha</button></div></div></div></form>'}
async function saveDup(){const e=E.find(x=>x.id===st.form.id);if(!e)return;const m=$('fMsg'),nom=val('dNom'),ini=val('dIni'),fin=val('dFin'),modo=st.form.modo;
 if(nom.length<2)return m.textContent='Escribe el nombre.';if(!/^\d{4}-\d{2}-\d{2}$/.test(ini))return m.textContent='Falta la fecha de inicio.';if(fin&&fin<ini)return m.textContent='El último día es anterior al primero.';
 let nid=null;const ok=await write(async sb=>{const r=await sb.rpc('tor_duplicar',{p_id:e.ref,p:{modo,nombre:nom,fecha_inicio:ini,fecha_fin:fin||null}});if(r&&!r.error&&r.data)nid=r.data.id;return r},modo==='edicion'?'Nueva edición creada':'Torneo duplicado');
 if(ok){st.form=null;st.sd=ini;st.y=+ini.slice(0,4);st.m=+ini.slice(5,7)-1;if(nid&&E.find(x=>x.id==='c:'+nid)){st.sel='c:'+nid;st.ft='res';dlgOpen()}else dlgClose();draw()}}
async function cambiaCancel(id,cancel){const e=E.find(x=>x.id===id);if(!e||!EDIT)return;
 if(!confirm(cancel?'¿Cancelar «'+e.short+'»? Sigue en el calendario, tachado, y se puede recuperar.':'¿Recuperar «'+e.short+'»?'))return;
 const ok=e.src==='competicion'?await write(sb=>sb.rpc('tor_editar',{p_id:e.ref,p_campos:Object.assign({},e.man||{},{estado_plan:cancel?'cancelado':'provisional'}),p_rev:e.manRev||0}),cancel?'Torneo cancelado':'Torneo recuperado')
  :await write(sb=>sb.from('eventos_cng').update({estado:cancel?'cancelado':'programado'}).eq('id',e.ref).select('id'),cancel?'Evento cancelado':'Evento recuperado');
 if(ok&&E.find(x=>x.id===id)){st.sel=id;st.form=null;dlgOpen()}}

/* Para el banco de pruebas: funciones puras, sin datos. */
window.CNGEventos={VERSION:'3.0.3',capacidad:x=>capacidad(x),corto:(n,o)=>corto({src:'competicion',n:o||n,hoja:n,oficial:o||''})};
draw();start();

})();
