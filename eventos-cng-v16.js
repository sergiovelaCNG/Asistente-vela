/* Calendario de eventos del CNG · eventos-cng-v16.js 4.0.0 (V16 «Astra» · 21/12/2026, versión candidata, NO publicada).
   Evolución de eventos-cng 3.0.4 (V14.5) con la estética y la experiencia de la maqueta Astra V15 (ChatGPT Codex), sobre el motor real:
   mismos datos de Supabase (cal_compartido, cal_eventos), mismas escrituras (tor_editar, tor_crear, tor_duplicar, tor_gd_pedir, eventos_cng,
   eventos_cuentas, eventos_apuntes), mismos permisos (cal_rol: Dirección edita; Finanzas ve la economía; lectura sin cifras).
   Novedades V16: fecha de Europe/Madrid; vistas Día y 90 días; centro de Avisos con cuatro niveles y acceso directo a su apartado;
   Planificación (calculadora de salidas, luz solar, fechas libres según el calendario, comparativa de temporadas); ficha por apartados
   con edición progresiva que conserva el resto de correcciones manuales; reprogramar arrastrando con confirmación y «Deshacer»;
   eventos que se repiten; exportación .ics; impresión; búsqueda global; filtros combinables; atajos de teclado.
   Lo que necesita base de datos nueva (tareas, ficha de grupos, cierre y evaluación, historial, plantillas guardadas) se activa solo si
   Supabase responde a cal_capacidades (migración V16 preparada, no aplicada). Sin ella, esos apartados se ven en modo lectura y avisan.
   Sin datos embebidos, sin claves secretas, sin estilos ni scripts en línea (CSP) y sin modelos de IA: todo es determinista.
   Importes: control de gestión, no contabilidad oficial; sin IVA; restaurante sin importes (subcontrata).
   Base histórica: 3.0.x (V14 · P230), 2.2.0 (V13.4 · P229), 2.1.0 (V13.3 · P228), 2.0.0 (V13.1). */
(function () {
'use strict';
const LZC=(a,b)=>window.__LUZ?'light-dark('+a+','+b+')':a; // P245 · dentro de Despacho, color según claro u oscuro
/* ---------- tipos, modalidades y colores ---------- */
const TSN={torneo:'Torneos',grupo:'Grupos',rest:'Restaurante',mant:'Mantenim.',otro:'Otros'};
/* V16.4 colores por tipo (Sr. Vela 23/12): torneos azul, mantenimiento verde, restaurante amarillo, grupos terracota, otros gris pizarra. */
const T={torneo:{n:'Torneos de golf',c:LZC('#1857ac','rgb(156,197,252)'),t:LZC('#dfedff','rgba(71,141,235,0.3)')},grupo:{n:'Grupos de extranjeros',c:LZC('#a8452a','rgb(252,176,156)'),t:LZC('#fde4da','rgba(235,106,71,0.3)')},rest:{n:'Restaurante',c:LZC('#7f5c00','rgb(252,226,156)'),t:LZC('#fff1b8','rgba(235,190,71,0.3)')},mant:{n:'Mantenimiento',c:LZC('#1b7337','rgb(156,252,186)'),t:LZC('#daf2e1','rgba(71,235,123,0.3)')},otro:{n:'Otros eventos',c:LZC('#4a5a6d','#dfe6f0'),t:LZC('#e6ebf1','rgba(255,255,255,.16)')}};
const TK0=Object.keys(T);
const AP='Abierto · propio del CNG',AE='Abierto · de empresa externa',FE='Federativo',PV='Privado · cierra el campo',PO='Pool · entre amigos',IC='Interclubes',ES='Escuela',OT='Otros';
const SC='Sin clasificar';const MOD=[AP,AE,FE,PV,PO,IC,ES,OT,SC];
/* Colores de la maqueta: federativo azul, abierto propio verde, pool morado, abierto de empresa naranja, privado granate, sin clasificar gris. */
const MCC={[FE]:[LZC('#1857ac','rgb(156,197,252)'),LZC('#dfedff','rgba(71,141,235,0.3)')],[AP]:[LZC('#026750','rgb(156,252,230)'),LZC('#d6f1e5','rgba(71,235,197,0.3)')],[PO]:[LZC('#6542a1','rgb(191,156,252)'),LZC('#ede4fe','rgba(132,71,235,0.3)')],[AE]:[LZC('#9b480c','rgb(252,196,156)'),LZC('#ffe6cc','rgba(235,140,71,0.3)')],[PV]:[LZC('#8c3051','rgb(252,156,190)'),LZC('#fce0eb','rgba(235,71,130,0.3)')],[IC]:[LZC('#156478','rgb(156,233,252)'),LZC('#dbf3fc','rgba(71,202,235,0.3)')],[ES]:[LZC('#336688','rgb(156,214,252)'),LZC('#deeffc','rgba(71,169,235,0.3)')],[OT]:[LZC('#5b5f86','#dfe6f0'),LZC('#e8e9f6','rgba(255,255,255,.16)')],[SC]:[LZC('#53677d','#dfe6f0'),LZC('#e9eff6','rgba(255,255,255,.16)')]};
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
/* V16 · «hoy» es el día civil de Madrid, aunque el navegador esté en otra zona horaria (Canarias, viajes, ordenadores mal configurados). */
const MADF=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
const hoyMadrid=(d)=>{const p=MADF.formatToParts(d||new Date()),g=t=>(p.find(x=>x.type===t)||{}).value;return g('year')+'-'+g('month')+'-'+g('day')};
let TK=hoyMadrid(),now=(()=>{const[y,m,d]=TK.split('-').map(Number);return new Date(y,m-1,d)})();
const key=(y,m,d)=>y+'-'+p2(m+1)+'-'+p2(d);
const fd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const d=fd(k);d.setDate(d.getDate()+n);return key(d.getFullYear(),d.getMonth(),d.getDate())};
let TOM=addD(TK,1);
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
const I={fil:ic('M4 6h16M7 12h10M10 18h4'),r:ic('M9 5l7 7-7 7'),l:ic('M15 5l-7 7 7 7'),x:ic('M6 6l12 12M6 18L18 6'),up:ic('M7 17L17 7M8 7h9v9'),doc:ic('M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4'),clock:ic('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2'),ppl:ic('M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2'),flag:ic('M5 22V2l14 5-14 5M2 22h7'),bars:ic('M4 20V4h5v16zM15 20V8h5v12z'),pin:ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5'),user:ic('M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a7 7 0 0 1 7-6h2a7 7 0 0 1 7 6v1'),filt:ic('M3 5h18M6 12h12M10 19h4'),link:ic('M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'),glob:ic('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18'),plus:ic('M12 5v14M5 12h14'),copy:ic('M9 9h11v11H9zM5 15H4V4h11v1'),edit:ic('M4 20h4L19 9l-4-4L4 16zM13 7l4 4'),ref:ic('M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4'),golf:ic('M12 18V3l7 4-7 4M8 21h8'),group:ic('M16 11a3 3 0 1 0 0-6M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a6 6 0 0 1 12 0v1M17 14a5 5 0 0 1 5 5v2'),meal:ic('M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2 0-3 3-3 7h3'),maint:ic('M14 7l3-3 3 3-3 3M4 20l9-9M12 4l8 8'),other:ic('M4 5h16v16H4zM4 10h16M9 3v4M15 3v4'),dl:ic('M12 4v11M7 10l5 5 5-5M5 20h14'),prt:ic('M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z'),cal:ic('M4 5h16v16H4zM4 10h16M9 3v4M15 3v4'),alert:ic('M12 3l10 18H2zM12 10v5M12 18h.01'),move:ic('M5 12h14M13 6l6 6-6 6'),check:ic('M5 12l5 5 9-11'),task:ic('M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2')};
/* Modalidad provisional a partir del código de la hoja TORNEOS (pendiente de la reclasificación de Dirección). Se puede cambiar por torneo. */
const modDe=c=>{const k=String(c.codigo||'').toUpperCase(),cat=String(c.categoria||'').toUpperCase();return k==='F'?FE:(k==='PO'||cat==='POOL')?PO:k==='PR'?PV:k==='P'?AP:k==='A'?AE:SC};
/* Colores de cada evento: los torneos por modalidad; el resto, por tipo. */
const col=e=>e.t==='torneo'&&st.colMod?MCC[e.sub]||MCC[SC]:[T[e.t].c,T[e.t].t];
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
let E=[],ROL=null,ECO=false,EDIT=false,DIR=false,ECOED=false,PT=[],LOADED=null,LOADERR='',BUSY=false,YEARS=[],GDG=null,ISS=new Map(),GDBUSY=false;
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
  const gd=g2?{coverage:'complete',captured:g2.leido_at,paid_operations:g2.operaciones,is_final_balance:false,vat:g2.iva&&g2.iva!=='no determinado'?g2.iva:'unknown',finance_validated:!!g2.validado_finanzas,currency:'EUR',paid_amount_cents:g2.neto_cents,tarjeta_neto_cents:g2.tarjeta_neto_cents,a_mano_cents:g2.a_mano_cents,a_mano_jugadores:g2.a_mano_jugadores,cobrado_cents:g2.cobrado_cents,devuelto_cents:g2.devuelto_cents,devoluciones:g2.devoluciones,vivo:1}:c.economico&&c.economico.golfdirecto_captura_parcial,gl=gd&&gd.currency==='EUR'&&Number.isSafeInteger(gd.paid_amount_cents)&&(gd.vivo||gd.paid_amount_cents>0)?[gd.vivo?'Inscripciones cobradas en GolfDirecto (neto de devoluciones)':'Inscripciones cobradas en GolfDirecto',GD+(gd.vivo&&gd.devuelto_cents?' · cobrado '+eur2(gd.cobrado_cents/100)+', devuelto '+eur2(gd.devuelto_cents/100):''),gd.paid_amount_cents/100,null]:null;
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
   cerr:!!cc.cerrada,eco,desc:x.descripcion||'',enlace:x.enlace||'',notas:x.notas_internas||'',det:x.detalle&&typeof x.detalle==='object'&&!Array.isArray(x.detalle)?x.detalle:{},raw:x,upd:x.updated_at||''})});
 out.forEach(e=>{e.short=corto(e)});
 return out}
/* V16.5 · permisos por área: Supabase dice qué puede editar cada uno (cal_capacidades.permisos.tipos) y lo vuelve a comprobar al guardar.
   Sin esa migración solo edita Dirección, como siempre. DIR = Dirección; ECOED = puede tocar importes; EDIT = puede editar algún tipo. */
const EVT=['torneo','grupo','restaurante','mantenimiento','otro'];
function permisosDe(){DIR=ROL==='direccion';const p=CAP.permisos&&Array.isArray(CAP.permisos.tipos)?CAP.permisos.tipos:[];PT=DIR?EVT.concat('economia'):p;EDIT=PT.some(x=>EVT.includes(x));ECOED=ECO&&PT.includes('economia')}
const edT=t=>PT.includes(t==='torneo'?'torneo':TIPO_DB[t]||'otro');
const edE=e=>!!e&&edT(e.t);
const edSel=()=>edE(E.find(x=>x.id===st.sel));
const evRpc=(sb,id,filas,visto)=>sb.rpc('cal_evento_guardar',{p_id:id,p_filas:filas,p_visto:visto||null});
const evUp=(sb,id,row,visto)=>CAP.permisos?evRpc(sb,id,row,visto):sb.from('eventos_cng').update(row).eq('id',id).select('id');
const evIn=(sb,rows)=>CAP.permisos?evRpc(sb,null,rows):sb.from('eventos_cng').insert(rows.length>1?rows:rows[0]).select('id');
/* V16 · capacidades del servidor. cal_capacidades solo existe tras la migración V16: si no responde, las funciones nuevas que
   necesitan guardar datos (tareas, ficha de grupos, cierre, historial, plantillas) quedan en modo lectura. Nunca se simulan. */
let CAP={};
/* V16 · registro de cambios que cal_compartido ya devuelve hoy (fecha, tipo y origen, sin valores): historial básico sin migración. */
let CHG=new Map();
/* V16.1 · avisos revisados por Dirección (cal_avisos): clave → {estado, nota, por, at}. */
let REV=new Map();
async function load(){const api=window.CNGCalendarioCompartido;if(!api||!api.sb||BUSY)return;BUSY=true;LOADERR='';
 try{const capP=Promise.resolve(api.sb.rpc('cal_capacidades')).then(r=>r&&!r.error&&r.data&&typeof r.data==='object'?r.data:{},()=>({}));
  const revP=Promise.resolve(api.sb.rpc('cal_avisos')).then(r=>r&&!r.error&&Array.isArray(r.data)?r.data:[],()=>[]);
  const [a,b,cp,rv]=await Promise.all([api.sb.rpc('cal_compartido'),api.sb.rpc('cal_eventos'),capP,revP]);
  if(a.error||b.error){const e=a.error||b.error;throw Error(e.code==='42501'?'Tu usuario no está autorizado para ver el calendario. Pide acceso a Dirección Deportiva.':'No se ha podido leer el calendario ('+(e.message||'error')+').')}
  const c=a.data,d=b.data;
  if(!c||!Array.isArray(c.fichas)||!c.recuento||c.recuento.fichas!==c.fichas.length)throw Error('Lectura incompleta de las competiciones: no se muestra como completa.');
  if(!d||!Array.isArray(d.eventos)||!Array.isArray(d.cuentas)||!Array.isArray(d.apuntes)||!d.recuento||d.recuento.eventos!==d.eventos.length||d.recuento.apuntes!==d.apuntes.length||d.recuento.cuentas!==d.cuentas.length)throw Error('Lectura incompleta de los eventos: no se muestra como completa.');
  CAP=cp||{};REV=new Map((rv||[]).filter(r=>r&&r.clave).map(r=>[r.clave,r]));CHG=new Map();(Array.isArray(c.cambios)?c.cambios:[]).forEach(x=>{if(!x||!x.competicion_id)return;const L=CHG.get(x.competicion_id)||[];L.push(x);CHG.set(x.competicion_id,L)});CHG.forEach(L=>L.sort((p,q)=>String(q.at).localeCompare(String(p.at))));ROL=d.rol;ECO=d.economia===true&&(ROL==='direccion'||ROL==='finanzas');permisosDe();E=build(c,d);GDG=c.golfdirecto&&typeof c.golfdirecto==='object'?c.golfdirecto:null;ISS=new Map();AV=null;LOADED=new Date();
  YEARS=[...new Set(E.map(e=>+e.a.slice(0,4)).concat([now.getFullYear()]))].sort()}
 catch(err){LOADERR=err&&err.message?err.message:'No se ha podido leer el calendario.'}
 BUSY=false;document.body.classList.toggle('eco',ECO);document.body.classList.toggle('edit',EDIT);document.body.classList.toggle('plan',PT.includes('grupo'));if((!ECO&&(st.tab==='fin'||st.tab==='inf'))||(!ECO&&!EDIT&&(st.tab==='av'||st.tab==='pl'))){st.tab='cal';history.replaceState(null,'','#'+st.v)}draw()}
const ym=e=>e.a.slice(0,7);
const VIEWS=['ano','mes','semana','dia','agenda','plan'];
let st={tab:'cal',v:'mes',sd:TK,focus:null,est:'',y:now.getFullYear(),m:now.getMonth(),on:Object.fromEntries(TK0.map(k=>[k,true])),q:'',pub:'',mod:'',resp:'',esp:'',colMod:false,sel:null,ft:'res',day:null,form:null,rt:'actividad',rtm:'',rm:now.getMonth(),ry:now.getFullYear(),iq:'',io:'fecha',fut:false,fpop:false,xpop:false,gpop:false,avn:'',avh:'30',avt:'',avc:'',pl:{jug:'',pp:'4',iv:'10',modo:'1',h1:'08:30',dur:'270',hoyos:'18',dobles:false,fecha:''},fl:{desde:'',hasta:'',dias:[5,6],nec:'campo',h1:'08:00',h2:'14:00'}};
try{const s=JSON.parse(localStorage.getItem('cng-eventos')||'{}');if(s.on)st.on={...st.on,...s.on};if(s.v)st.v=s.v;if(s.colMod)st.colMod=true}catch(e){}
/* V13 (P224): en el móvil la vista por defecto es Agenda (lista legible); se recuerda aparte la elegida en el móvil. */
const MOVIL=window.matchMedia&&matchMedia('(max-width:600px)').matches;
/* V14.5: en pantallas estrechas el mes solo pinta puntos; pulsar un día con eventos abre la ficha (si hay uno) o la lista del día (si hay varios) */
const ESTRECHO=()=>!!(window.matchMedia&&matchMedia('(max-width:730px)').matches);
function diaEstrecho(k){if(!ESTRECHO()||st.v!=='mes')return false;const es=on(k);if(!es.length)return false;st.form=null;if(es.length===1){st.day=null;st.focus=es[0].id;open(es[0].id);return true}st.day=k;st.sel=null;dlgOpen();return true}
if(MOVIL){try{const m=localStorage.getItem('cng-eventos-movil');st.v=VIEWS.includes(m)?m:'agenda'}catch(e){st.v='agenda'}}
if(!VIEWS.includes(st.v))st.v='mes';
if(MOVIL&&st.v==='agenda')st.fut=true;
/* Enlaces: se conservan los de V14 (#mes, #ano, #semana, #agenda, #finanzas, #informes) y se añaden #dia, #plan, #avisos y #planificacion. */
const routes={ano:['cal','ano'],mes:['cal','mes'],semana:['cal','semana'],dia:['cal','dia'],agenda:['cal','agenda'],plan:['cal','plan'],avisos:['av'],planificacion:['pl'],finanzas:['fin'],informes:['inf'],peticiones:['pet']};
const HASH={pet:'peticiones',av:'avisos',pl:'planificacion',fin:'finanzas',inf:'informes'};
function route(){const h=routes[location.hash.slice(1)];if(h){st.tab=h[0];if(h[1])st.v=h[1]}
 if(ROL&&!ECO&&(st.tab==='fin'||st.tab==='inf'||(!EDIT&&(st.tab==='av'||st.tab==='pl')))){st.tab='cal';history.replaceState(null,'','#'+st.v)}}  // sin permiso económico no se abren Finanzas ni Informes, tampoco cambiando el enlace
route();
const save=()=>{try{const prev=JSON.parse(localStorage.getItem('cng-eventos')||'{}');localStorage.setItem('cng-eventos',JSON.stringify({on:st.on,v:MOVIL?(prev.v||'mes'):st.v,colMod:st.colMod}));if(MOVIL)localStorage.setItem('cng-eventos-movil',st.v)}catch(e){}};/* solo preferencias de vista: ningún dato del calendario se guarda en el navegador */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const txtBusca=e=>norm(e.n+' '+(e.short||'')+' '+(e.hoja||'')+' '+e.l+' '+(e.sub||'')+' '+(e.t==='torneo'?MN[e.sub]||'':'')+' '+(e.pais||'')+' '+(e.resp||'')+' '+(e.organizador||'')+' '+((e.det&&e.det.agencia)||'')+' '+((e.det&&e.det.turoperador)||'')+' '+T[e.t].n);
const casa=e=>!st.q||txtBusca(e).includes(norm(st.q));
const visF=e=>(!st.pub||(st.pub==='pub'?e.pub:!e.pub))&&(!st.est||(st.est==='revisar'?iss(e).length>0:e.plan===st.est))&&(!st.mod||e.t!=='torneo'||e.sub===st.mod||(st.mod==='ab'&&(e.sub===AP||e.sub===AE)))&&(!st.resp||norm(e.resp)===norm(st.resp))&&(!st.esp||espDe(e)===st.esp);
const vis=e=>st.on[e.t]&&casa(e)&&visF(e);
const byStart=(x,y)=>x.a.localeCompare(y.a)||(x.h||'99').localeCompare(y.h||'99')||TK0.indexOf(x.t)-TK0.indexOf(y.t)||x.short.localeCompare(y.short);
const on=k=>E.filter(e=>vis(e)&&e.a<=k&&e.b>=k).sort((x,y)=>(x.h||'99').localeCompare(y.h||'99')||TK0.indexOf(x.t)-TK0.indexOf(y.t)||x.short.localeCompare(y.short));
const live=e=>!e.can;
const agg=L0=>{const list=L0.filter(e=>!e.eco.none);const I=list.reduce((s,e)=>s+sum(e.eco.i),0),G=list.reduce((s,e)=>s+sum(e.eco.g),0);return{n:list.length,I,G,R:I-G,prev:list.filter(e=>e.a>TK).reduce((s,e)=>s+sum(e.eco.i),0)}};
const inYear=(y,ty)=>E.filter(e=>live(e)&&e.a.startsWith(y+'-')&&ty.includes(e.t));
const inMonth=(y,m,ty)=>E.filter(e=>live(e)&&ym(e)===y+'-'+p2(m+1)&&ty.includes(e.t));
const onTypes=()=>TK0.filter(k=>st.on[k]);
const lastDay=(y,m)=>new Date(y,m+1,0).getDate();
const periodRange=()=>st.tab==='cal'&&st.v==='semana'?[lunes(st.sd),addD(lunes(st.sd),6)]:st.tab==='cal'&&st.v==='dia'?[st.sd,st.sd]:st.tab==='cal'&&st.v==='plan'?[st.sd,addD(st.sd,89)]:st.v==='ano'||st.tab!=='cal'?[st.y+'-01-01',st.y+'-12-31']:[key(st.y,st.m,1),key(st.y,st.m,lastDay(st.y,st.m))];
const periodTxt=()=>st.v==='semana'?'esta semana':st.v==='dia'?'este día':st.v==='plan'?'en 90 días':st.v==='ano'?'en '+st.y:'en '+M[st.m].toLowerCase()+(st.y!==now.getFullYear()?' de '+st.y:'');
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
const iss=e=>{if(!ISS.has(e.id))ISS.set(e.id,avisosDe(e).filter(x=>x.n<=1&&!x.rv).map(x=>x.txt));return ISS.get(e.id)};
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
function gdLinea(){if(!LOADED||(!GDG&&!DIR&&!ECO))return '';const g=GDG||{};const t=Date.parse(g.ultima_correcta||'');const h=Number.isFinite(t)?(Date.now()-t)/36e5:null;
 const cls=h===null?'nd':h<26?'ok':h<=50?'warn':'old';
 const txt=h===null?'GolfDirecto · sin sincronización correcta registrada':'GolfDirecto · última sincronización correcta: '+fmtM(g.ultima_correcta)+(h<26?'':h<=50?' · falta la pasada de hoy':' · datos antiguos');
 const pedido=g.manual_pedido_at&&(!Number.isFinite(t)||Date.parse(g.manual_pedido_at)>t)?'Actualización manual pedida '+hace(g.manual_pedido_at):'';
 const sub=[g.estado==='parcial'?'La última pasada quedó incompleta ('+(g.pendientes||0)+' fichas pendientes)':g.estado==='error'?'La última pasada falló: se muestran los últimos datos válidos':'',g.modo==='manual'&&h!==null?'Última pasada: manual':'','Automática: cada día a las 06:30'+(g.proxima?' · próxima '+fmtM(g.proxima):''),pedido].filter(Boolean).join(' · ');
 const corto=h===null?'GolfDirecto · sin sincronizar':'GolfDirecto · '+(h<26?'al día':h<=50?'falta la pasada de hoy':'datos antiguos')+' · '+fmtM(g.ultima_correcta)+(g.estado==='parcial'?' · incompleta':g.estado==='error'?' · falló':'');
 return '<div class="gdline '+cls+'" role="status"><i></i><span><b class="ln">'+esc(txt)+'</b><b class="sn">'+esc(corto)+'</b><small>'+esc(sub)+'</small></span>'+(DIR?'<button type="button" class="btn" id="gdAhora"'+(GDBUSY?' disabled':'')+' aria-label="Actualizar ahora desde GolfDirecto">'+I.ref+'<span class="ln"> Actualizar ahora</span></button>':'')+'</div>'}
async function gdAhora(){if(!DIR||GDBUSY)return;GDBUSY=true;draw();const sb=window.CNGCalendarioCompartido.sb;let msg='',ok=false;
 try{const r=await sb.rpc('tor_gd_pedir');if(r.error)msg=r.error.code==='42501'?'Sin permiso para pedir la actualización.':r.error.code==='55000'?'La actualización manual todavía no está configurada.':'No se ha podido pedir: '+(r.error.message||'error');
  else if(r.data&&r.data.ok===false)msg='Ya se pidió hace menos de 10 minutos. Podrás pedir otra a partir de las '+new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}).format(new Date(r.data.disponible_at))+'.';
  else{ok=true;msg='Actualización pedida a GolfDirecto. Tarda unos minutos; la página se refresca sola.'}}
 catch(e){msg='Sin conexión: no se ha pedido la actualización.'}
 GDBUSY=false;st.toast=msg;draw();if(ok){setTimeout(()=>{if(!busyUi())load()},3*60*1000);setTimeout(()=>{if(!busyUi())load()},8*60*1000)}}


/* ---------- V16 · centro de avisos: cuatro niveles, reglas deterministas, un aviso por problema y acceso a su apartado ---------- */
const NIV=['Crítico','Advertencia','Recordatorio','Información'],NIVC=['crit','warn','rem','inf'],NIVP=['Críticos','Advertencias','Recordatorios','Información'];
const dd=(a,b)=>Math.round((fd(b)-fd(a))/864e5);
const SECN={res:'Resumen',dep:'Deportivo',ins:'Inscripciones',op:'Operativa',tar:'Tareas',doc:'Documentos',fin:'Economía',cie:'Cierre',his:'Historial',grp:'Grupo'};
let AV=null;
const fechaIns=v=>v?String(v).slice(0,10):'';
function tareasDe(e){const L=e.src==='competicion'?(e.man&&e.man.tareas):(e.det&&e.det.tareas);return Array.isArray(L)?L.filter(t=>t&&typeof t==='object'&&t.t):[]}
/* 4.3.1: los avisos de gestión solo los ve quien puede resolverlos (edita ese tipo) o ve la economía */
function avisosDe(e){return ECO||edE(e)?marcaRev(avisosDe0(e)):[]}
function avisosDe0(e){const out=[];if(e.can||e.hist)return out;
 const dias=dd(TK,e.a),Mn=e.man||{},det=e.det||{},fe=e.fe||{},iz=fe.inscripciones||{};
 const P=(n,txt,sec,cod,rel)=>out.push({n,txt,sec,cod,e,rel});
 if(e.b<TK){if(ECO&&!e.eco.none&&!e.eco.hidden&&e.eco.trk&&!e.cerr&&dd(e.b,TK)<=60)P(2,'Celebrado con la cuenta abierta: faltan ingresos o gastos por confirmar.','fin','cuenta');
  tareasDe(e).filter(t=>!t.h&&t.v&&dd(e.b,TK)<=30).slice(0,1).forEach(()=>P(2,'Quedan tareas sin cerrar de un evento ya celebrado.','tar','tareas'));return out}
 /* coincidencias: con horario completo en los dos = crítico; si falta alguna hora = posible (advertencia). «Sin bloqueo» nunca choca. */
 E.forEach(z=>{if(!choca(e,z))return;const full=[e.h,e.hf,z.h,z.hf].every(v=>hm(v)!==null);
  P(full?0:1,(full?'Coincide con':'Posible coincidencia con')+' «'+z.short+'» ('+sd(z.a)+(z.h?' · '+horaTxt(z):'')+(espDe(z)?' · '+espDe(z):'')+')'+(full?'.':'. Falta el horario completo para confirmarlo.'),'op','cruce',z)});
 const falta=[];
 if(e.t==='torneo'){const cp=e.cupoN,ins=e.insN;
  if(cp&&Number.isInteger(ins)&&ins>cp)P(0,'Cupo superado: '+ins+' inscritos para '+cp+' plazas ('+(ins-cp)+' de más).','ins','cupo');
  if(Number.isInteger(ins)&&Number.isInteger(e.pagados)&&ins>e.pagados)P(1,(ins-e.pagados)+' inscritos sin pago en línea registrado en GolfDirecto.','ins','pago');
  const k=capacidad(e);if(k&&cp&&cp>k.cap)P(1,'El cupo ('+cp+') supera la capacidad calculada de salidas ('+k.cap+').','dep','capacidad');
  const h1=hm(Mn.salida_hora||e.h),h2=hm(Mn.ultima_salida),hf=hm(Mn.fin_ocupacion);
  if(h1!==null&&h2!==null&&h2<h1)P(1,'La última salida es anterior a la primera.','dep','horas');
  if(hf!==null&&(h2!==null?hf<=h2:h1!==null&&hf<=h1))P(1,'El fin de ocupación es anterior o igual a las salidas.','op','horas');
  if(Mn.salida_tipo==='Por los tees 1 y 10'&&String(Mn.hoyos||e.hoyos||'')==='9')P(1,'Salida por los tees 1 y 10 en una prueba de 9 hoyos.','dep','salida');
  const ap=fechaIns(Mn.apertura||e.apIns||iz.apertura),ci=fechaIns(Mn.cierre||e.ciIns||iz.cierre);
  if(ap&&ci&&ci<ap)P(1,'El cierre de inscripciones es anterior a la apertura.','ins','plazos');
  if(ci&&ci>e.a)P(1,'El cierre de inscripciones es posterior al inicio del torneo.','ins','plazos');
  if(ap&&ap>=TK&&dd(TK,ap)<=3)P(2,'Las inscripciones se abren '+(ap===TK?'hoy':ap===TOM?'mañana':'el '+sd(ap))+'.','ins','apertura');
  if(ci&&ci>=TK&&dd(TK,ci)<=3)P(2,'Las inscripciones se cierran '+(ci===TK?'hoy':ci===TOM?'mañana':'el '+sd(ci))+'.','ins','cierre');
  const ph=fechaIns(e.pubHor);if(ph&&ph>=TK&&dd(TK,ph)<=2)P(2,'Publicación de horarios '+(ph===TK?'hoy':'el '+sd(ph))+'.','ins','horarios');
  if(e.sub===SC)P(3,'Tipología por clasificar.','res','tipologia');
  if(dias<=21&&!ocupDe(e))falta.push(['ocupación del campo',dias<=14?1:3]);
  if(dias<=14&&!e.h)falta.push(['hora de salida',1]);
  if(dias<=30&&!e.resp)falta.push(['responsable',dias<=14?1:2]);
  if(dias<=14){const L=links(e).flatMap(o=>o.keys);if(!L.some(k=>/circular|reglamento/.test(k)))falta.push(['circular o reglamento',1])}
  if((edE(e)||ECO)&&dias<=30){const r=prepEstado(e).filter(x=>x.s==='en_riesgo'&&x.k!=='inscripciones');if(r.length)P(1,(r.length===1?'1 apartado':r.length+' apartados')+' de preparación en riesgo: '+r.map(x=>x.n).join(', ')+'.','tar','prep')}
  const s=e.sinc;if(s&&s.estado==='error')P(1,'Falló la última lectura de GolfDirecto de este torneo: se ven los últimos datos válidos.','ins','gd');
  if(s&&Array.isArray(s.avisos)&&s.avisos.length)P(1,'Discrepancia entre la circular y GolfDirecto: '+s.avisos.map(a=>a.campo).join(', ')+'.','ins','discrepancia')}
 if(e.t==='grupo'){if(e.cupoN&&Number.isInteger(e.asisN)&&e.asisN>e.cupoN)P(0,'Más jugadores ('+e.asisN+') que cupo ('+e.cupoN+').','grp','cupo');
  if(dias<=30&&!e.pais)falta.push(['país',1]);if(dias<=30&&!Number.isInteger(e.asisN))falta.push(['número de jugadores',1]);if(dias<=14&&!e.h)falta.push(['hora de salida',1]);if(dias<=30&&!e.resp)falta.push(['responsable',2])}
 if(e.t==='mant'&&dias<=14&&!ocupDe(e))falta.push(['ocupación (completa, parcial o sin bloqueo)',1]);
 if(e.t!=='torneo'&&e.h&&e.hf&&e.a===e.b&&hm(e.hf)<=hm(e.h))P(1,'La hora de fin es anterior a la de inicio.','res','horas');
 if(falta.length){const n=Math.min(...falta.map(x=>x[1]));P(n,'Faltan datos: '+falta.map(x=>x[0]).join(', ')+'.',e.t==='grupo'?'grp':falta.some(x=>/ocupaci/.test(x[0]))?'op':'res','faltan')}
 if(['planificacion','provisional'].includes(e.plan)&&dias<=7&&e.t!=='mant')P(2,'Sigue '+PLAN[e.plan].toLowerCase()+(dias===0?' y es hoy.':' a '+dias+(dias===1?' día.':' días.')),'res','estado');
 const TT=tareasDe(e).filter(t=>!t.h&&/^\d{4}-\d{2}-\d{2}$/.test(t.v||''));const venc=TT.filter(t=>t.v<TK),prox=TT.filter(t=>t.v>=TK&&dd(TK,t.v)<=3);
 if(venc.length)P(1,(venc.length===1?'1 tarea vencida':venc.length+' tareas vencidas')+': '+venc.slice(0,2).map(t=>t.t).join(' · ')+(venc.length>2?'…':''),'tar','tareas');
 else if(prox.length)P(2,(prox.length===1?'1 tarea vence':prox.length+' tareas vencen')+' en los próximos 3 días.','tar','tareas');
 const pn=Number.isInteger(det.personal_necesario)?det.personal_necesario:Number.isInteger(Mn.personal_n)?Mn.personal_n:null,pa=Number.isInteger(det.personal_asignado)?det.personal_asignado:Number.isInteger(Mn.personal_asig)?Mn.personal_asig:null;
 if(pn!==null&&dias<=14&&(pa===null||pa<pn))P(1,'Personal: '+(pa===null?'sin asignar':pa+' asignados')+' de '+pn+' necesarios.','op','personal');
 if(e.t==='torneo'||e.t==='grupo')E.forEach(z=>{if(z.id!==e.id&&!z.can&&z.t===e.t&&norm(z.short)===norm(e.short)&&Math.abs(dd(z.a,e.a))<=3)P(3,'Posible duplicado de «'+z.short+'» ('+sd(z.a)+').','res','duplicado',z)});
 return out}
function avisosGlobales(){const g=[];if(LOADERR)g.push({n:0,txt:LOADERR,cod:'carga'});
 if(GDG&&(DIR||ECO)){const t=Date.parse(GDG.ultima_correcta||''),h=Number.isFinite(t)?(Date.now()-t)/36e5:null;
  if(h===null)g.push({n:1,txt:'GolfDirecto: no hay ninguna sincronización correcta registrada.',cod:'gd'});
  else if(h>50)g.push({n:0,txt:'Datos de GolfDirecto antiguos: la última lectura correcta fue '+fmtM(GDG.ultima_correcta)+'. Inscritos y cobros pueden no estar al día.',cod:'gd'});
  else if(h>26)g.push({n:1,txt:'Falta la pasada de hoy de GolfDirecto (06:30). Última lectura correcta: '+fmtM(GDG.ultima_correcta)+'.',cod:'gd'});
  if(GDG.estado==='error')g.push({n:1,txt:'La última pasada de GolfDirecto falló; se muestran los últimos datos válidos.',cod:'gd'});
  else if(GDG.estado==='parcial')g.push({n:2,txt:'La última pasada de GolfDirecto quedó incompleta ('+(GDG.pendientes||0)+' fichas pendientes).',cod:'gd'})}
 return g}
function todosAvisos(){if(AV)return AV;const seen=new Set(),out=[];
 E.filter(e=>e.b>=addD(TK,-60)).forEach(e=>avisosDe(e).forEach(x=>{if(x.rel){const k=x.cod+':'+[x.e.id,x.rel.id].sort().join('|');if(seen.has(k))return;seen.add(k)}out.push(x)}));
 out.sort((x,y)=>x.n-y.n||x.e.a.localeCompare(y.e.a)||x.e.short.localeCompare(y.e.short));AV=out;return out}
const avisosVis=()=>todosAvisos().filter(x=>!x.rv&&(vis(x.e)||(x.rel&&vis(x.rel))));

/* ---------- V16 · luz solar en el CNG (Madrid, aprox. 40,45 N 3,70 O). Algoritmo astronómico estándar (NOAA simplificado), sin red. ---------- */
const MADH=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const minMad=ms=>{const p=MADH.formatToParts(new Date(ms)),g=t=>+((p.find(x=>x.type===t)||{}).value||0);return g('hour')*60+g('minute')};
const SOL=new Map();
function solDe(k){if(SOL.has(k))return SOL.get(k);const[y,m,d]=k.split('-').map(Number),lat=40.45,lng=-3.70,R=Math.PI/180;
 const n=Math.round(Date.UTC(y,m-1,d,12)/864e5+2440587.5-2451545.0),Js=n-lng/360,Mm=(357.5291+0.98560028*Js)%360,Mr=Mm*R;
 const C=1.9148*Math.sin(Mr)+0.02*Math.sin(2*Mr)+0.0003*Math.sin(3*Mr),lr=((Mm+C+180+102.9372)%360)*R;
 const Jt=2451545.0+Js+0.0053*Math.sin(Mr)-0.0069*Math.sin(2*lr),dec=Math.asin(Math.sin(lr)*Math.sin(23.4397*R));
 const w=Math.acos((Math.sin(-0.833*R)-Math.sin(lat*R)*Math.sin(dec))/(Math.cos(lat*R)*Math.cos(dec)))/R;
 const ms=J=>(J-2440587.5)*864e5,r={sale:minMad(ms(Jt-w/360)),pone:minMad(ms(Jt+w/360))};SOL.set(k,r);return r}
const hhmm=m=>m===null||m===undefined?'—':p2(Math.floor(m/60)%24)+':'+p2(Math.round(m%60))+(m>=1440?' (+1 d)':'');
const durTxt=m=>Math.floor(m/60)+' h'+(m%60?' '+(m%60)+' min':'');

/* ---------- V16 · ocupación estimada de los tees por los eventos del calendario (no es la disponibilidad de GolfManager) ----------
   Ventana del día: de la salida a la puesta de sol. Campo afecta a los dos tees. Ocupación completa = todo el día.
   Si falta la hora de inicio o de fin y la ocupación no es completa, el tee queda «sin verificar»: nunca se da por libre. */
const TEES=['Tee 1','Tee 10'];
function teesDe(e){const s=espDe(e);return s==='Campo'?TEES:s==='Tee 1'?['Tee 1']:s==='Tee 10'?['Tee 10']:[]}
function finBloqueo(e){const Mn=e.man||{};const hf=hm(e.hf||Mn.fin_ocupacion);if(hf!==null)return hf;const u=hm(Mn.ultima_salida);if(u!==null)return u+(Number.isInteger(Mn.intervalo)?Mn.intervalo:10);
 if(e.t==='grupo'&&hm(e.h)!==null&&Number.isInteger(e.asisN)){const iv=Number.isInteger((e.det||{}).intervalo)?e.det.intervalo:10;return hm(e.h)+Math.ceil(e.asisN/4)*iv}return null}
function ocupDia(k,L){const s=solDe(k),W0=s.sale,W1=s.pone,W=W1-W0,R={};TEES.forEach(t=>R[t]={set:new Set(),unk:[],ev:[],full:false});
 (L||E).forEach(e=>{if(e.can||e.hist||!(e.a<=k&&e.b>=k))return;const o=ocupDe(e);if(o==='sin_bloqueo')return;const ts=teesDe(e);if(!ts.length)return;
  const a=hm(e.h),b=finBloqueo(e);ts.forEach(t=>{const r=R[t];r.ev.push(e);
   if(o==='completa'&&(a===null||b===null)){r.full=true;for(let i=W0;i<W1;i++)r.set.add(i);return}
   if(a===null||b===null){r.unk.push(e);return}
   for(let i=Math.max(W0,a);i<Math.min(W1,b);i++)r.set.add(i)})});
 const out={k,W0,W1};TEES.forEach(t=>{const r=R[t];out[t]={pct:W>0?Math.round(r.set.size/W*100):0,min:r.set.size,unk:r.unk,ev:r.ev,full:r.full}});return out}

/* ---------- V16 · calculadora de salidas (determinista). Partidas redondeadas hacia arriba; dos tees equilibrados; a tiro todas a la vez. ---------- */
function salidas(o){const jug=+o.jug,pp=+o.pp,iv=+o.iv,dur=+o.dur,h1=hm(o.h1),hoyos=+o.hoyos||18;
 if(!(jug>0&&Number.isInteger(jug))||!(pp>=1&&pp<=4)||!(dur>0)||h1===null)return null;
 const partidas=Math.ceil(jug/pp),r={partidas,pp,jug,h1,dur,hoyos,modo:o.modo,avisos:[]};
 if(o.modo==='tiro'){const pos=hoyos*(o.dobles?2:1);r.pos=pos;r.porTee=null;r.intervalos=0;r.span=0;r.ultima=h1;r.fin=h1+dur;
  if(partidas>pos)r.avisos.push('Hacen falta '+partidas+' posiciones de salida y solo hay '+pos+(o.dobles?' (con dobles).':'. Valorar partidas dobles (A y B) en algunos hoyos o reducir el cupo.'));
  else if(partidas>hoyos)r.avisos.push((partidas-hoyos)+' hoyos con partida doble (A y B).')}
 else{if(!(iv>=5&&iv<=30))return null;const t=o.modo==='2'?2:1,olas=Math.ceil(partidas/t);r.porTee=t===2?[Math.ceil(partidas/2),Math.floor(partidas/2)]:[partidas];
  r.intervalos=olas-1;r.span=r.intervalos*iv;r.ultima=h1+r.span;r.fin=r.ultima+dur;
  if(t===2&&hoyos===18){const cruce=h1+Math.round(dur/2);r.cruce=cruce;if(r.ultima>=cruce)r.avisos.push('Cruce en la vuelta: la primera partida que sale por el 10 llega al tee 1 hacia las '+hhmm(cruce)+' y la última salida es a las '+hhmm(r.ultima)+'. Habrá esperas en el 1 y el 10.')}
  if(t===2&&hoyos===9)r.avisos.push('Con 9 hoyos no se sale por el 10: usar un solo tee o a tiro.')}
 if(o.fecha&&/^\d{4}-\d{2}-\d{2}$/.test(o.fecha)){const s=solDe(o.fecha);r.sol=s;if(r.fin>s.pone)r.avisos.push('La última partida terminaría hacia las '+hhmm(r.fin)+', después de la puesta de sol ('+hhmm(s.pone)+').');if(h1<s.sale)r.avisos.push('La primera salida ('+hhmm(h1)+') es antes de la salida del sol ('+hhmm(s.sale)+').')}
 return r}


/* ---------- V16 · barra de filtros (Astra): tipos con recuento, filtros combinables en un panel, exportar ---------- */
function soloTipo(){const o=TK0.filter(k=>st.on[k]);return o.length===1?o[0]:''}
const nFiltros=()=>[st.mod,st.est,st.pub,st.resp,st.esp].filter(Boolean).length;
function line(){const box=$('chips');if(st.tab!=='cal'){box.innerHTML='';return}
 const [a,b]=periodRange(),all=E.filter(e=>overl(e,a,b)),kind=soloTipo(),nf=nFiltros();
 const chips=['',...TK0].map(t=>'<button type="button" class="vchip'+((t?st.on[t]&&!kind?'':kind===t?' active':' off':!kind?' active':''))+'" data-kind="'+t+'" aria-pressed="'+(t?kind===t:!kind)+'"'+(t?styT(t):'')+' title="'+(t?'Ver solo '+esc(T[t].n.toLowerCase())+' (pulsa otra vez para ver todo)':'Ver todos los tipos')+'">'+(t?'<i class="dot"></i>'+esc(TSN[t]):'Todos')+' <em>'+(t?all.filter(e=>e.t===t&&casa(e)&&visF(e)).length:all.filter(e=>casa(e)&&visF(e)).length)+'</em></button>').join('');
 const shown=all.filter(vis).length,f=st.q||nf||kind;
 const resps=[...new Set(E.map(e=>e.resp).filter(Boolean))].sort((x,y)=>x.localeCompare(y,'es'));
 const pop='<div class="fpop" id="fPop"'+(st.fpop?'':' hidden')+' role="dialog" aria-label="Filtros"><div class="fgrid">'+
  fld('Tipo de torneo','<select id="selMod">'+opt('','Todos',!st.mod)+MODORD.map(m=>opt(KMOD[m],MN[m],st.mod===m)).join('')+opt('ab','Abiertos (propios y externos)',st.mod==='ab')+'</select>')+
  fld('Estado','<select id="selEst">'+opt('','Todos',!st.est)+opt('revisar','Con avisos por revisar',st.est==='revisar')+Object.keys(PLAN).map(k=>opt(k,PLAN[k],st.est===k)).join('')+'</select>')+
  fld('Responsable','<select id="selResp">'+opt('','Todos',!st.resp)+resps.map(r=>opt(r,r,st.resp===r)).join('')+'</select>')+
  fld('Espacio','<select id="selEsp">'+opt('','Todos',!st.esp)+ESPACIOS.map(r=>opt(r,r,st.esp===r)).join('')+'</select>')+
  (EDIT?fld('Visibilidad','<select id="pub">'+opt('','Público y solo equipo',!st.pub)+opt('pub','Solo lo público',st.pub==='pub')+opt('int','Solo equipo',st.pub==='int')+'</select>'):'')+
  fld('Color de los torneos','<select id="selCol">'+opt('fam','Por tipo de evento (5 colores)',!st.colMod)+opt('mod','Por tipología del torneo',st.colMod)+'</select>')+
  '</div><div class="facts"><button type="button" class="ghost" id="fClear">Quitar filtros</button><button type="button" class="btn pri" data-fclose>Hecho</button></div></div>';
 const xpop='<div class="fpop xpop" id="xPop"'+(st.xpop?'':' hidden')+' role="menu" aria-label="Exportar"><button type="button" role="menuitem" id="csv">'+I.dl+'Hoja de cálculo (CSV)</button><button type="button" role="menuitem" id="ics">'+I.cal+'Calendario (.ics)</button><button type="button" role="menuitem" id="imp">'+I.prt+'Imprimir el periodo</button><p class="cap">Sin datos personales ni importes. Periodo: '+esc(sd(a)+' – '+sd(b)+' '+b.slice(0,4))+'.</p></div>';
 box.innerHTML='<div class="vflex legend">'+chips+'</div><div class="vflex right"><span class="fwrap"><button type="button" class="tbtn'+(nf?' on':'')+'" id="fBtn" aria-haspopup="dialog" aria-expanded="'+st.fpop+'" aria-controls="fPop">'+I.fil+'<span>Filtros</span>'+(nf?' <em>'+nf+'</em>':'')+'</button>'+pop+'</span>'+(f?'<button type="button" class="tbtn" data-clear>Limpiar</button>':'')+'<span class="fwrap"><button type="button" class="tbtn icon" id="xBtn" aria-haspopup="menu" aria-expanded="'+st.xpop+'" aria-label="Exportar e imprimir" title="Exportar e imprimir">'+I.dl+'</button>'+xpop+'</span><small class="count">'+shown+(shown===1?' evento':' eventos')+(f&&shown!==all.length?' de '+all.length:'')+'</small></div>'}

/* ---------- piezas: evento en celda, fila de lista, tarjeta del día, leyenda ---------- */
function evBtn(e,k,big){const t=e.a===k?horaTxt(e):'';const info=big?[ocupTxt(e),e.t==='torneo'&&e.insN!=null?e.insN+(e.cupoN?' / '+e.cupoN:'')+' jug.':Number.isInteger(e.asisN)&&e.t!=='mant'?e.asisN+(e.t==='grupo'?' jug.':' pers.'):'',e.plan!=='confirmado'&&e.plan!=='celebrado'?PLAN[e.plan]:''].filter(Boolean).join(' · '):'';
 const drag=edE(e)&&!e.can&&!e.hist?' draggable="true"':'';
 return '<button type="button" class="vev'+(e.t==='mant'?' maint':'')+(e.can?' cancel':'')+(iss(e).length?' warn':'')+(e.plan==='planificacion'&&!e.can?' tent':'')+'" data-o="'+esc(e.id)+'" data-d="'+k+'"'+drag+sty(e)+' title="'+esc(e.n+(horaTxt(e)?' · '+horaTxt(e):'')+(ocupTxt(e)?' · '+ocupTxt(e):'')+(iss(e).length?' · Revisar: '+iss(e)[0]:''))+'" aria-label="'+esc(sd(k)+', '+e.short+' · '+tipoTxt(e)+(e.can?' · cancelado':''))+'"><span>'+(e.a<k?'<i class="cont" aria-hidden="true">↳</i>':'')+(t&&!big?'<time>'+esc(e.h)+'</time>':'')+esc(e.short)+'</span>'+(big?'<small>'+esc([t||'Hora por fijar',info].filter(Boolean).join(' · '))+'</small>':'')+'</button>'}
function fila(e,compact,ctx,sub){const k=ctx||(e.a<TK&&e.b>=TK?TK:e.a);
 const pers=e.t==='torneo'?(e.insN!=null?e.insN+(e.cupoN?' / '+e.cupoN:'')+' jug.':''):(Number.isInteger(e.asisN)?e.asisN+(e.cupoN?' / '+e.cupoN:'')+(e.t==='grupo'?' jug.':' pers.'):'');
 const tag=sub||[horaTxt(e),ocupTxt(e),e.pais,pers,e.can?'Cancelado':e.plan==='planificacion'?'En planificación':''].filter(Boolean).join(' · ');
 return '<button type="button" class="'+(compact?'vside':'vrow')+(e.can?' cancel':'')+'" data-o="'+esc(e.id)+'"'+sty(e)+'><span class="vdate'+(k===TK?' today':'')+'">'+(+k.slice(8,10))+'<small>'+M[+k.slice(5,7)-1].slice(0,3)+'</small></span><span class="grow"><b><i class="dot"></i>'+esc(e.short)+'</b><small>'+esc((tag||tipoTxt(e))+(e.a!==e.b&&!sub?' · hasta '+sd(e.b):''))+'</small></span>'+(compact?'':'<span class="vlab">'+tagT(e)+'</span>')+(iss(e).length&&!sub?'<span class="vbadge alert" title="'+esc(iss(e)[0])+'">!</span>':'')+I.r+'</button>'}
const TSAL={tiro:'A tiro',consecutivas:'Consecutivas',dos_tees:'Por dos tees',uno:'Por el tee del 1'};
const salidaTxt=e=>{const s=(e.fe||{}).salida||{},t=TSAL[s.tipo]||s.tipo||'';return [t,s.hora||e.h].filter(Boolean).join(' · ')};
const oficinaTxt=e=>[(e.man||{}).oficina,(e.man||{}).oficina_horario].filter(Boolean).join(' · ');
function focusCard(e){const n=e.t==='torneo'?e.insN:e.asisN,c=e.cupoN;
 return '<button type="button" class="vfocus" data-o="'+esc(e.id)+'"'+sty(e)+'><small class="kick">'+esc(tipoTxt(e))+' · '+esc(estado(e)[0])+'</small><b class="nm">'+esc(e.short)+'</b><span class="ln1">'+esc([e.a===e.b?'':'Del '+sd(e.a)+' al '+sd(e.b),e.t==='torneo'?'':horaTxt(e)||'Hora por fijar',ocupTxt(e)].filter(Boolean).join(' · '))+'</span>'+(e.t==='torneo'?'<span class="pdl"><small>Salida</small><b>'+esc(salidaTxt(e)||'Por confirmar')+'</b><small>Oficina</small><b>'+esc(oficinaTxt(e)||'Por confirmar')+'</b></span>':'')+
  (c&&Number.isInteger(n)?'<span class="vspread"><span>'+n+' / '+c+(e.t==='torneo'?' jugadores':' personas')+'</span><span>'+(Number.isInteger(e.espera)&&e.espera?e.espera+' en espera':'')+'</span></span><span class="vfill"><i class="'+(n>c?'full':'')+'" data-st="width:'+Math.min(100,Math.round(n/c*100))+'%"></i></span>':
   '<span class="ln2">'+esc([Number.isInteger(n)?n+(e.t==='torneo'?' inscritos':' personas'):'',e.resp].filter(Boolean).join(' · ')||'Abrir ficha')+'</span>')+'</button>'}
const leyenda=()=>st.colMod?'<div class="vlegend" aria-label="Leyenda">'+MODORD.map(m=>'<span><i class="dot"'+styM(m)+'></i>'+esc(MN[m])+'</span>').join('')+'<span><i class="dot mt"></i>Mantenimiento</span></div>':'';

/* ---------- V16 · panel lateral: el día elegido, hoy (si es otro día), lo que requiere atención, próximos y lo que falta. Sin repetir. ---------- */
function lado(){const k=st.sd,A=on(k),e=A.find(x=>x.id===st.focus)||A[0],ya=new Set(A.map(x=>x.id));
 const tit=(k===TK?'Hoy':DS[isoW(k)].replace(/^./,c=>c.toUpperCase()))+', '+(+k.slice(8,10))+' de '+M[+k.slice(5,7)-1].toLowerCase()+(k.slice(0,4)!==TK.slice(0,4)?' de '+k.slice(0,4):'');
 let h='<aside class="vpaper vsidep" aria-label="Día seleccionado, avisos y próximos eventos"><section><div class="vspread"><h3>'+esc(tit)+'</h3>'+(EDIT?'<button type="button" class="ibtn" data-new="'+k+'" aria-label="Nuevo evento el '+esc(ld(k))+'" title="Nuevo evento este día">'+I.plus+'</button>':'')+'</div>';
 if(e)h+=focusCard(e)+A.filter(z=>z!==e).map(z=>fila(z,1,k)).join('');
 else h+='<p class="vnone vday0">Sin eventos'+(nFiltros()||st.q||soloTipo()?' con los filtros elegidos':'')+'.</p>';
 h+='</section>';
 if(k!==TK){const H=on(TK).filter(x=>!ya.has(x.id));H.forEach(x=>ya.add(x.id));h+='<section><h3>Hoy</h3>'+(H.length?H.slice(0,3).map(x=>fila(x,1,TK)).join('')+(H.length>3?'<button type="button" class="ghost" data-sd="'+TK+'">Ver los '+H.length+' de hoy '+I.r+'</button>':''):'<p class="muted">Nada más hoy.</p>')+'</section>'}
 const lim=addD(TK,14),AT=avisosVis().filter(x=>x.n<=1&&x.e.a<=lim&&x.e.b>=TK),top=AT.slice(0,3);
 if(EDIT||ECO)h+='<section><div class="vspread"><h3>Requiere atención</h3><button type="button" class="ghost" data-tabgo="av">Ver todo'+(AT.length?' ('+AT.length+')':'')+'</button></div>'+(top.length?top.map(x=>avRow(x,1)).join(''):'<p class="muted">Nada urgente en los próximos 14 días.</p>')+'</section>';
 const N=E.filter(x=>vis(x)&&!x.can&&!ya.has(x.id)&&x.a>(k>TK?k:TK)&&x.a<=addD(k>TK?k:TK,7)).sort(byStart).slice(0,5);
 h+='<section><h3>Próximos 7 días</h3>'+(N.map(x=>fila(x,1)).join('')||'<p class="muted">Sin más eventos en los próximos 7 días.</p>')+'</section>';
 const F=todosAvisos().filter(x=>!x.rv&&x.cod==='faltan'&&x.e.a<=addD(TK,30)).length,C=todosAvisos().filter(x=>!x.rv&&x.cod==='cruce'&&x.e.a<=addD(TK,30)).length;
 if(F||C)h+='<section class="sfoot">'+(C?'<button type="button" class="ghost" data-avcod="cruce">'+C+(C===1?' coincidencia':' coincidencias')+' de ocupación en 30 días</button>':'')+(F?'<button type="button" class="ghost" data-avcod="faltan">'+F+(F===1?' evento':' eventos')+' con datos por completar</button>':'')+'</section>';
 return h+'</aside>'}
function avRow(x,compact){const e=x.e;return '<button type="button" class="avrow n'+x.n+(compact?' c':'')+'" data-avo="'+esc(e.id)+'" data-avs="'+x.sec+'"'+sty(e)+'><span class="vdate'+(e.a<=TK&&e.b>=TK?' today':'')+'">'+(+(e.a<TK&&e.b>=TK?TK:e.a).slice(8,10))+'<small>'+M[+(e.a<TK&&e.b>=TK?TK:e.a).slice(5,7)-1].slice(0,3)+'</small></span><span class="grow"><b><i class="dot"></i>'+esc(e.short)+'</b><small><em class="lv">'+NIV[x.n]+'</em> · '+esc(x.txt)+'</small></span>'+(compact?'':'<span class="go">'+esc(SECN[x.sec]||'Ficha')+'</span>')+I.r+'</button>'}

/* ---------- calendario: mes (celdas pulsables; arrastrar para reprogramar, con confirmación) ---------- */
function mes(){const a=key(st.y,st.m,1),s=lunes(a),dim=lastDay(st.y,st.m),N=Math.ceil((isoW(a)+dim)/7)*7,MAX=ESTRECHO()?0:3;let g='';
 for(let j=0;j<N;j++){const k=addD(s,j),D=on(k),out=+k.slice(5,7)-1!==st.m,lim=D.length>MAX?MAX-1:MAX;
  g+='<div class="vcell'+(out?' out':j%7>4?' we':'')+(k===st.sd?' chosen':'')+(k===TK?' istoday':'')+'" data-cell="'+k+'"><div class="vhead"><button type="button" class="vnum'+(k===TK?' today':'')+'" data-sd="'+k+'" aria-label="'+esc(ld(k))+', '+D.length+(D.length===1?' evento':' eventos')+'">'+(+k.slice(8,10))+'</button>'+(EDIT?'<button type="button" class="vplus" data-new="'+k+'" aria-label="Nuevo evento el '+esc(ld(k))+'">+</button>':'')+'</div>'+
   D.slice(0,lim).map(e=>evBtn(e,k)).join('')+(D.length>lim?'<button type="button" class="vmore" data-goday="'+k+'">+'+(D.length-lim)+' más</button>':'')+'<div class="vdots" aria-hidden="true">'+D.slice(0,4).map(e=>'<i class="dot'+(e.t==='mant'?' mt':'')+'"'+sty(e)+'></i>').join('')+'</div></div>'}
 const list=E.filter(e=>vis(e)&&overl(e,a,key(st.y,st.m,dim)));
 return '<div class="vlayout"><div><div class="vpaper vmonth"><div class="vgrid vwd">'+DSH.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="vgrid vdays" data-st="--weeks:'+(N/7)+'">'+g+'</div></div>'+(list.length?'':'<div class="vpaper vnone">'+emptyTxt()+'</div>')+leyenda()+'</div>'+lado()+'</div>'}
function emptyTxt(){const any=E.length>0;return (st.q||nFiltros()||TK0.some(k=>!st.on[k]))?'Sin eventos para esta selección. <button type="button" class="ghost" data-clear>Quitar filtros</button>':any?'No hay eventos en este periodo.':'Todavía no hay eventos en el calendario.'}
/* ---------- calendario: semana ---------- */
function semana(){const s=lunes(st.sd);
 return '<div class="vlayout"><div><div class="vpaper vgrid vweek">'+DSH.map((d,i)=>{const k=addD(s,i),D=on(k);
  return '<div class="'+(i>4?'we':'')+(k===st.sd?' chosen':'')+'" data-cell="'+k+'"><div class="vspread"><button type="button" class="vwd2'+(k===TK?' today':'')+'" data-goday="'+k+'" aria-label="Ver el '+esc(ld(k))+'"><small>'+d+'</small><b>'+(+k.slice(8,10))+'</b></button>'+(EDIT?'<button type="button" class="vplus" data-new="'+k+'" aria-label="Añadir el '+esc(ld(k))+'">+</button>':'')+'</div>'+(D.map(e=>evBtn(e,k,1)).join('')||'<p class="small">—</p>')+'</div>'}).join('')+'</div>'+leyenda()+'</div>'+lado()+'</div>'}
/* ---------- V16 · calendario: día (franja horaria con la luz del día y la ocupación de cada tee) ---------- */
function dia(){const k=st.sd,D=on(k),s=solDe(k),H0=360,H1=1320,W=H1-H0,x=m=>Math.max(0,Math.min(100,(m-H0)/W*100));
 const oc=ocupDia(k,E.filter(vis));
 const teeTxt=t=>{const o=oc[t];return o.full?'Cerrado todo el día':o.pct+' % ocupado'+(o.unk.length?' · '+o.unk.length+' sin horario':'')};
 const axis='<div class="tl-axis" aria-hidden="true">'+[6,8,10,12,14,16,18,20,22].map(hh=>'<span data-st="left:'+x(hh*60)+'%">'+p2(hh)+'</span>').join('')+'</div>';
 const night='<i class="tl-night" data-st="left:0;width:'+x(s.sale)+'%"></i><i class="tl-night" data-st="left:'+x(s.pone)+'%;right:0"></i>'+(k===TK?'<i class="tl-now" data-st="left:'+x(minMad(Date.now()))+'%"></i>':'');
 const bar=e=>{const a=hm(e.h),b=finBloqueo(e)||(hm(e.hf));if(a===null)return '<span class="tl-nohour">Sin hora</span>';const end=b!==null&&b>a?b:a+60;return '<i class="tl-bar'+(e.t==='mant'?' maint':'')+(b===null||b<=a?' open':'')+'"'+sty(e)+' data-st="left:'+x(a)+'%;width:'+Math.max(1.2,x(end)-x(a))+'%"></i>'};
 const rows=D.map(e=>'<button type="button" class="tl-row" data-o="'+esc(e.id)+'"'+sty(e)+'><span class="tl-name"><b><i class="dot"></i>'+esc(e.short)+'</b><small>'+esc([horaTxt(e)||'Hora por fijar',ocupTxt(e),tipoTxt(e)].filter(Boolean).join(' · '))+'</small></span><span class="tl-track">'+night+bar(e)+'</span></button>').join('');
 return '<div class="vlayout"><div><div class="vpaper vday"><div class="vday-h"><div><h2>'+esc(ld(k))+'</h2><p class="small">Sol: sale a las '+hhmm(s.sale)+' y se pone a las '+hhmm(s.pone)+' (Madrid, cálculo astronómico) · '+D.length+(D.length===1?' evento':' eventos')+'</p></div>'+(EDIT?'<button type="button" class="btn" data-new="'+k+'">'+I.plus+' Añadir</button>':'')+'</div>'+
  '<div class="tees">'+TEES.map(t=>'<div class="tee'+(oc[t].full?' full':oc[t].unk.length?' unk':'')+'"><b>'+t+'</b><span class="track"><i data-st="width:'+(oc[t].full?100:oc[t].pct)+'%"></i></span><small>'+esc(teeTxt(t))+'</small></div>').join('')+'</div>'+
  '<div class="tl">'+axis+(rows||'<p class="vnone">'+(EDIT?'Día sin eventos. <button type="button" class="ghost" data-new="'+k+'">Crear uno</button>':'Día sin eventos.')+'</p>')+'</div>'+
  '<p class="fine">Ocupación estimada con los eventos del calendario entre la salida y la puesta de sol. No es la disponibilidad de reservas de GolfManager: confirmar allí antes de comprometer una fecha. Un tee «sin horario» no se da por libre.</p></div></div>'+lado()+'</div>'}
/* ---------- calendario: año ---------- */
function ano(){const all=E.filter(vis);
 return (all.some(e=>e.a<=st.y+'-12-31'&&e.b>=st.y+'-01-01')?'':'<div class="vpaper vnone">'+emptyTxt()+'</div>')+'<div class="vyear">'+M.map((mn,m)=>{const a=key(st.y,m,1),dim=lastDay(st.y,m),n=all.filter(e=>overl(e,a,key(st.y,m,dim))).length;
  let g='LMXJVSD'.split('').map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(isoW(a));
  for(let d=1;d<=dim;d++){const k=key(st.y,m,d),D=on(k),A=D.filter(e=>!e.can);
   g+='<button type="button" data-yd="'+k+'" class="'+(A.length>1?'tin many':A.length?'tin':'')+(A.length&&A.every(e=>e.t==='mant')?' maint':'')+(k===TK?' cur':'')+'"'+(A.length?sty(A[0]):'')+' title="'+esc(D.map(e=>e.short).join(' · ')||(EDIT?'Nuevo evento':''))+'" aria-label="'+esc(ld(k))+', '+A.length+(A.length===1?' evento':' eventos')+'">'+d+'</button>'}
  return '<article class="vpaper vmini'+(st.y===now.getFullYear()&&m===now.getMonth()?' current':'')+'"><button type="button" class="vmhead" data-m="'+m+'" aria-label="Abrir '+mn.toLowerCase()+': '+n+(n===1?' evento':' eventos')+'"><b>'+mn+'</b><small>'+n+' '+I.r+'</small></button><div class="vgrid">'+g+'</div></article>'}).join('')+'</div><p class="ylegend small"><span class="sw one"></span>Un evento <span class="sw many"></span>Varios <span class="sw mt"></span>Solo mantenimiento</p>'}
/* ---------- calendario: agenda ---------- */
function agenda(){const a=key(st.y,st.m,1),b=key(st.y,st.m,lastDay(st.y,st.m)),cur=st.y===now.getFullYear()&&st.m===now.getMonth();
 const fut=st.fut&&cur&&!st.q;
 const rows=fut?E.filter(e=>vis(e)&&e.b>=TK).sort((x,y)=>(x.a<TK?TK:x.a).localeCompare(y.a<TK?TK:y.a)||byStart(x,y)).slice(0,40):E.filter(e=>vis(e)&&overl(e,a,b)).sort(byStart);
 const head=fut?'<div class="vspread vsub"><b>Hoy y próximos</b><button type="button" class="ghost" data-agall>Ver todo el mes '+I.r+'</button></div>':(cur&&!st.q?'<div class="vspread vsub"><b>'+esc(M[st.m])+' de '+st.y+'</b><button type="button" class="ghost" data-agfut>Hoy y próximos '+I.r+'</button></div>':'');
 let last='',body='';rows.forEach(e=>{const k=fut?(e.a<TK?TK:e.a):(e.a<a?a:e.a);if(k!==last){body+='<p class="aghead'+(k===TK?' today':'')+'">'+esc(k===TK?'Hoy · '+ld(k):k===TOM?'Mañana · '+ld(k):ld(k))+'</p>';last=k}body+=fila(e,0,k)});
 return '<div class="vlayout vag"><div>'+head+'<div class="vpaper vlist">'+(body||'<div class="vnone"><p>'+(fut?'No hay eventos próximos con los filtros elegidos.':emptyTxt())+'</p>'+(EDIT?'<button type="button" class="btn pri" data-new="'+(cur?TK:a)+'">'+I.plus+' Crear evento</button>':'')+'</div>')+'</div></div>'+lado()+'</div>'}
/* ---------- V16 · calendario: próximos 90 días (ocupación estimada por tee; lo desconocido se marca, no se da por libre) ---------- */
function plan90(){const L=E.filter(vis),a=st.sd;let rows='';
 for(let i=0;i<90;i++){const k=addD(a,i),o=ocupDia(k,L),D=on(k).filter(e=>!e.can),we=isoW(k)>4;
  const cell=t=>{const x=o[t];const cls=x.full?'full':x.unk.length?'unk':x.pct>=60?'hi':x.pct>0?'lo':'';return '<span class="pt '+cls+'" title="'+esc(t+': '+(x.full?'cerrado todo el día':x.pct+' %')+(x.unk.length?' · sin horario: '+x.unk.map(e=>e.short).join(', '):''))+'"><span class="track"><i data-st="width:'+(x.full?100:x.pct)+'%"></i></span><em>'+(x.full?'Cerrado':x.unk.length?'Sin verificar':x.pct?x.pct+' %':'Libre*')+'</em></span>'};
  rows+='<button type="button" class="prow'+(we?' we':'')+(k===TK?' today':'')+(isoW(k)===0&&i?' mon':'')+'" data-goday="'+k+'"><span class="pd"><b>'+(+k.slice(8,10))+' '+M[+k.slice(5,7)-1].slice(0,3).toLowerCase()+'</b><small>'+DSH[isoW(k)]+'</small></span>'+cell('Tee 1')+cell('Tee 10')+'<span class="pe">'+D.slice(0,3).map(e=>'<span class="pchip"'+sty(e)+'><i class="dot"></i>'+esc(e.short)+'</span>').join('')+(D.length>3?'<small>+'+(D.length-3)+'</small>':'')+'</span></button>'}
 return '<div class="vpaper vplan"><div class="vday-h"><div><h2>Próximos 90 días desde el '+esc(sd(a))+'</h2><p class="small">Ocupación estimada de cada tee por los eventos del calendario (filtros incluidos), entre la salida y la puesta de sol.</p></div></div><div class="phead"><span>Día</span><span>Tee 1</span><span>Tee 10</span><span>Eventos</span></div>'+rows+'<p class="fine">* «Libre» solo significa que ningún evento del calendario lo bloquea. No es la disponibilidad de reservas de GolfManager: confírmala allí antes de comprometer una fecha. «Sin verificar»: hay un evento en el campo sin horario completo.</p></div>'}

/* ---------- exportación CSV (sin datos personales; protegida frente a fórmulas) ---------- */
function filtrados(){const [a,b]=periodRange();return E.filter(e=>vis(e)&&overl(e,a,b)).sort(byStart)}
function descarga(txt,tipo,nombre){const blob=new Blob([txt],{type:tipo}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=nombre;document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},0)}
function csv(){const [a,b]=periodRange(),L=filtrados();
 const c=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const rows=[['Inicio','Fin','Tipo','Tipología','Nombre','Estado','Horario','Espacio y ocupación','Inscritos o asistentes','Cupo','Revisar']].concat(L.map(e=>[e.a,e.b,T[e.t].n,e.t==='torneo'?MN[e.sub]:e.sub||'',e.n,e.can?'Cancelado':PLAN[e.plan]||'',horaTxt(e),ocupTxt(e),e.t==='torneo'?(e.insN??''):(e.asisN??''),e.cupoN??'',iss(e).join(' | ')]));
 descarga('\ufeff'+rows.map(r=>r.map(c).join(';')).join('\r\n'),'text/csv;charset=utf-8','calendario-cng-'+a+'_'+b+'.csv')}
/* V16 · .ics (RFC 5545) del periodo filtrado: nombre, fechas, horas, lugar y estado. Sin notas, importes ni personas. */
function ics(lista,nombre){const L=lista||filtrados(),[a,b]=periodRange();const X=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
 const fold=l=>{let o='',s=l;while(s.length>73){o+=s.slice(0,73)+'\r\n ';s=s.slice(73)}return o+s};const D=k=>k.replace(/-/g,'');const st0=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const V=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Centro Nacional de Golf//Calendario de eventos V16//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VTIMEZONE','TZID:Europe/Madrid','BEGIN:DAYLIGHT','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','DTSTART:19700329T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','DTSTART:19701025T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','END:STANDARD','END:VTIMEZONE'];
 L.forEach(e=>{const h1=hm(e.h),h2=finBloqueo(e)??hm(e.hf);V.push('BEGIN:VEVENT','UID:'+e.id.replace(/[^\w.-]/g,'-')+'@calendario.cngolf','DTSTAMP:'+st0);
  if(h1!==null&&e.a===e.b){V.push('DTSTART;TZID=Europe/Madrid:'+D(e.a)+'T'+p2(Math.floor(h1/60))+p2(h1%60)+'00');const f=h2!==null&&h2>h1?h2:h1+60;V.push('DTEND;TZID=Europe/Madrid:'+D(e.a)+'T'+p2(Math.floor(f/60)%24)+p2(f%60)+'00')}
  else{V.push('DTSTART;VALUE=DATE:'+D(e.a),'DTEND;VALUE=DATE:'+D(addD(e.b,1)))}
  V.push(fold('SUMMARY:'+X((e.can?'[Cancelado] ':'')+e.short)),fold('LOCATION:'+X(['Centro Nacional de Golf',ocupTxt(e)].filter(Boolean).join(' · '))),fold('DESCRIPTION:'+X(tipoTxt(e)+' · '+(e.can?'Cancelado':PLAN[e.plan]||'')+(h1!==null&&e.a!==e.b?' · '+horaTxt(e):''))),'STATUS:'+(e.can?'CANCELLED':e.plan==='confirmado'||e.plan==='completo'||e.plan==='celebrado'?'CONFIRMED':'TENTATIVE'),'END:VEVENT')});
 V.push('END:VCALENDAR');descarga(V.join('\r\n')+'\r\n','text/calendar;charset=utf-8',nombre||'calendario-cng-'+a+'_'+b+'.ics')}
/* V16 · impresión profesional: listado del periodo con cabecera institucional (sin importes ni notas internas). */
function imprimir(){const [a,b]=periodRange(),L=filtrados(),P=$('printv');if(!P)return window.print();
 const f=[soloTipo()?T[soloTipo()].n:'',st.mod?MN[st.mod]||'Abiertos':'',st.est?(st.est==='revisar'?'Con avisos':PLAN[st.est]):'',st.resp,st.esp,st.q?'«'+st.q+'»':''].filter(Boolean).join(' · ');
 let last='';P.innerHTML='<header><img src="escudo.png" alt="" width="46" height="46"><div><b>Centro Nacional de Golf</b><span>Calendario de eventos · '+esc(ld(a)+' – '+ld(b))+'</span>'+(f?'<small>Filtros: '+esc(f)+'</small>':'')+'</div><small class="r">Impreso el '+esc(new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',dateStyle:'long',timeStyle:'short'}).format(new Date()))+'</small></header><table><thead><tr><th>Fecha</th><th>Horario</th><th>Evento</th><th>Tipo</th><th>Espacio y ocupación</th><th>Estado</th></tr></thead><tbody>'+
  L.map(e=>{const fe=e.a===e.b?ld(e.a):ld(e.a)+' – '+sd(e.b);const r='<tr class="'+(e.can?'can':'')+(fe!==last?' nd':'')+'"><td>'+(fe!==last?esc(fe):'')+'</td><td>'+esc(horaTxt(e)||'—')+'</td><td><b>'+esc(e.short)+'</b>'+(iss(e).length?'<small>Revisar: '+esc(iss(e)[0])+'</small>':'')+'</td><td>'+esc(tipoTxt(e))+'</td><td>'+esc(ocupTxt(e)||'—')+'</td><td>'+esc(e.can?'Cancelado':PLAN[e.plan]||'')+'</td></tr>';last=fe;return r}).join('')+'</tbody></table><p class="pf">'+L.length+(L.length===1?' evento':' eventos')+'. Información interna del Centro Nacional de Golf. Ocupación y horarios según el calendario; la disponibilidad real se confirma en GolfManager.</p>';
 document.body.classList.add('printlist');const fin=()=>{document.body.classList.remove('printlist');P.innerHTML='';removeEventListener('afterprint',fin)};addEventListener('afterprint',fin);window.print();setTimeout(()=>{if(document.body.classList.contains('printlist')&&!matchMedia('print').matches)fin()},1500)}


/* ---------- V16 · pestaña Avisos ---------- */
function avisosTab(){const G=avisosGlobales(),hz=st.avh,lim=hz==='todo'?'9999-12-31':addD(TK,+hz||30);
 let L=avisosVis().filter(x=>x.e.b>=TK||x.cod==='cuenta'||x.cod==='tareas').filter(x=>x.e.a<=lim);
 if(st.avt)L=L.filter(x=>x.e.t===st.avt);if(st.avc)L=L.filter(x=>x.cod===st.avc);
 const cnt=[0,1,2,3].map(n=>L.filter(x=>x.n===n).length),S=st.avn===''?L:L.filter(x=>x.n===+st.avn);
 const ctl='<div class="avctl"><div class="seg" role="group" aria-label="Nivel">'+[['','Todos',L.length]].concat([0,1,2,3].map(n=>[String(n),NIVP[n],cnt[n]])).map(([k,n,c])=>'<button type="button" data-avn="'+k+'" aria-pressed="'+(st.avn===k)+'" class="'+(k!==''?'lv'+k:'')+'">'+n+' <em>'+c+'</em></button>').join('')+'</div>'+
  '<select id="avH" aria-label="Horizonte">'+[['14','Próximos 14 días'],['30','Próximos 30 días'],['90','Próximos 90 días'],['todo','Todos los futuros']].map(([k,n])=>opt(k,n,hz===k)).join('')+'</select><select id="avT" aria-label="Tipo de evento">'+opt('','Todos los tipos',!st.avt)+TK0.map(t=>opt(t,T[t].n,st.avt===t)).join('')+'</select>'+(st.avc?'<button type="button" class="tbtn on" data-avcod="">'+esc(st.avc==='cruce'?'Solo coincidencias':st.avc==='faltan'?'Solo datos por completar':st.avc)+' ×</button>':'')+'</div>';
 const grupos=[0,1,2,3].filter(n=>st.avn===''||+st.avn===n).map(n=>{const l=S.filter(x=>x.n===n);if(!l.length)return '';return '<section class="avgrp"><h3 class="lv'+n+'"><i></i>'+NIVP[n]+' <span>'+l.length+'</span></h3>'+l.slice(0,120).map(avItem).join('')+(l.length>120?'<p class="cap">Y '+(l.length-120)+' más: acota el horizonte o el tipo.</p>':'')+'</section>'}).join('');
 return '<div class="heading"><h1>Avisos</h1><span class="small">Reglas fijas, sin IA · se recalculan con cada lectura de datos</span></div>'+
  (G.length?'<div class="vpaper avglob">'+G.map(g=>'<div class="avg n'+g.n+'"><em class="lv">'+NIV[g.n]+'</em><span>'+esc(g.txt)+'</span>'+(g.cod==='gd'&&DIR?'<button type="button" class="btn" data-sync>Ver sincronización</button>':g.cod==='carga'?'<button type="button" class="btn" id="recargar">Reintentar</button>':'')+'</div>').join('')+'</div>':'')+
  '<div class="vpaper avpanel">'+ctl+(grupos||'<p class="vnone">Sin avisos con estos criterios. Eso no garantiza que todo esté completo: solo se avisa de lo que el calendario puede comprobar.</p>')+'</div>'+revBloque(lim)+
  '<details class="vpaper avrules"><summary>Cómo se calculan los avisos</summary><ul>'+
  ['<b>Crítico</b>: coincidencia de ocupación con el horario completo de los dos eventos; cupo superado; GolfDirecto sin lectura correcta en más de 50 horas; error al leer el calendario.',
   '<b>Advertencia</b>: posible coincidencia cuando falta alguna hora; datos que faltan a 14 días o menos (ocupación, hora de salida, circular o reglamento); horas o plazos incoherentes; inscritos sin pago en línea; cupo mayor que la capacidad de salidas; preparación en riesgo; tareas vencidas; personal sin cubrir; discrepancias entre la circular y GolfDirecto.',
   '<b>Recordatorio</b>: apertura o cierre de inscripciones en 3 días; publicación de horarios; eventos que siguen provisionales a una semana; tareas que vencen pronto; cuentas abiertas de eventos ya celebrados (solo Dirección y Finanzas).',
   '<b>Información</b>: tipología por clasificar; ocupación sin definir a más de 14 días; posibles duplicados (mismo nombre y tipo con 3 días o menos de diferencia).',
   'Un evento cancelado no genera avisos. «Sin bloqueo» nunca choca. Dos torneos de la hoja sin ocupación definida no se marcan como coincidencia (la hoja ya los cuadra). La falta de un dato nunca se interpreta como disponibilidad.'].map(x=>'<li>'+x+'</li>').join('')+'</ul></details>'}

/* ---------- V16 · pestaña Planificación: calculadora de salidas, fechas libres según el calendario y comparativa de temporadas ---------- */
function planTab(){const p=st.pl,r=salidas(p),f=st.fl;
 const inp2=(id,v,ex)=>'<input id="'+id+'" value="'+esc(v??'')+'" '+ex+'>';
 const calc='<section class="vpaper pan calc"><h2>Calculadora de salidas</h2><p class="small">Partidas redondeadas hacia arriba. Con dos tees se reparten por igual. A tiro salen todas a la vez. La duración de la vuelta es un supuesto editable.</p><form id="plF" class="fgrid" novalidate>'+
  fld('Jugadores',inp2('plJug',p.jug,'type="number" min="1" max="400" step="1" inputmode="numeric" placeholder="180"'))+
  fld('Por partida','<select id="plPp">'+['4','3','2'].map(v=>opt(v,v+' jugadores',p.pp===v)).join('')+'</select>')+
  fld('Salida','<select id="plModo">'+opt('1','Un tee (tee del 1)',p.modo==='1')+opt('2','Dos tees (1 y 10)',p.modo==='2')+opt('tiro','A tiro',p.modo==='tiro')+'</select>')+
  fld('Intervalo (min)',inp2('plIv',p.iv,'type="number" min="5" max="30" step="1" inputmode="numeric"'+(p.modo==='tiro'?' disabled':'')))+
  fld('Primera salida',inp2('plH1',p.h1,'type="time"'))+
  fld('Hoyos','<select id="plHoy">'+opt('18','18',p.hoyos==='18')+opt('9','9',p.hoyos==='9')+'</select>')+
  fld('Duración de la vuelta (min)',inp2('plDur',p.dur,'type="number" min="60" max="420" step="5" inputmode="numeric"'))+
  fld('Fecha (para la luz)',inp2('plFec',p.fecha,'type="date"'))+
  (p.modo==='tiro'?'<label class="chk"><input id="plDob" type="checkbox"'+(p.dobles?' checked':'')+'> Permitir partidas dobles (A y B)</label>':'')+'</form>';
 let res='';
 if(r){const span=r.span;res='<div class="cres">'+
   '<div><small>Partidas</small><b>'+r.partidas+'</b><em>'+r.jug+' jugadores de '+r.pp+' en '+r.pp+(r.jug%r.pp?' · la última con '+(r.jug%r.pp):'')+'</em></div>'+
   (r.modo==='tiro'?'<div><small>Posiciones</small><b>'+r.pos+'</b><em>'+r.hoyos+' hoyos'+(p.dobles?' con dobles':'')+'</em></div><div><small>Salida</small><b>'+hhmm(r.h1)+'</b><em>Todas a la vez</em></div>':
    '<div><small>'+(r.porTee.length===2?'Por tee':'Intervalos')+'</small><b>'+(r.porTee.length===2?r.porTee[0]+' + '+r.porTee[1]:r.intervalos)+'</b><em>'+(r.porTee.length===2?r.intervalos+' intervalos por tee':'de '+p.iv+' minutos')+'</em></div><div><small>Entre primera y última</small><b>'+durTxt(span)+'</b><em>'+span+' minutos · última a las '+hhmm(r.ultima)+'</em></div>')+
   '<div><small>Fin estimado</small><b>'+hhmm(r.fin)+'</b><em>última partida + '+durTxt(r.dur)+(r.sol?' · sol hasta las '+hhmm(r.sol.pone):'')+'</em></div></div>'+r.avisos.map(a=>'<div class="vissue">'+esc(a)+(/Cruce/.test(a)?' Para evitarlo: salir en dos tandas o a tiro.':'')+'</div>').join('')+(r.avisos.length?'':'<div class="vok">Sin incompatibilidades con estos datos.</div>');
  if(p.fecha&&/^\d{4}-\d{2}-\d{2}$/.test(p.fecha)){const o=ocupDia(p.fecha),D=E.filter(e=>!e.can&&e.a<=p.fecha&&e.b>=p.fecha&&teesDe(e).length);res+='<p class="eyebrow sp">Ese día en el calendario</p>'+(D.length?D.map(e=>fila(e,1,p.fecha)).join(''):'<p class="muted">Ningún evento del calendario ocupa el campo ese día.</p>')+'<p class="small">Tee 1: '+(o['Tee 1'].full?'cerrado':o['Tee 1'].pct+' %')+(o['Tee 1'].unk.length?' (sin verificar)':'')+' · Tee 10: '+(o['Tee 10'].full?'cerrado':o['Tee 10'].pct+' %')+(o['Tee 10'].unk.length?' (sin verificar)':'')+'. Confirmar reservas en GolfManager.</p>'}}
 else res='<p class="muted">Escribe los jugadores (y el intervalo si no es a tiro) para calcular.</p>';
 const ex='<p class="small chk">Comprobación: 180 jugadores, 4 por partida, 10 min → un tee: 45 partidas, 44 intervalos, 440 min (7 h 20 min); dos tees: 23 + 22 partidas, 220 min (3 h 40 min).</p>';
 /* fechas libres según el calendario */
 const desde=f.desde||TK,hasta=f.hasta||addD(desde,90);let libres=[],dudosas=[],nd=0;
 if(hasta>=desde&&dd(desde,hasta)<=366){const h1=hm(f.h1),h2=hm(f.h2),need=f.nec==='campo'?TEES:f.nec==='uno'?['Tee 1']:['Tee 1','Tee 10'];
  for(let k=desde;k<=hasta;k=addD(k,1)){if(!f.dias.includes(isoW(k)))continue;nd++;const o=ocupDia(k),L=E.filter(e=>!e.can&&!e.hist&&e.a<=k&&e.b>=k&&teesDe(e).length&&ocupDe(e)!=='sin_bloqueo');
   const ocupado=t=>{const x=o[t];if(x.full)return true;return L.filter(e=>teesDe(e).includes(t)).some(e=>{const a=hm(e.h),b=finBloqueo(e);return a!==null&&b!==null&&h1!==null&&h2!==null&&a<h2&&h1<b})},dud=t=>o[t].unk.length>0;
   const okT=f.nec==='uno'?TEES.filter(t=>!ocupado(t)&&!dud(t)):need.filter(t=>!ocupado(t)&&!dud(t));
   if(f.nec==='uno'?okT.length>0:okT.length===need.length)libres.push(k);else if(need.some(t=>dud(t))&&!need.some(t=>ocupado(t)))dudosas.push(k)}}
 const fl='<section class="vpaper pan"><h2>Fechas libres según el calendario</h2><p class="small">Busca días sin eventos que bloqueen el campo en la franja indicada. No consulta GolfManager: es un primer filtro antes de comprobar allí las reservas.</p><form id="flF" class="fgrid" novalidate>'+
  fld('Desde',inp2('flD',desde,'type="date"'))+fld('Hasta',inp2('flH',hasta,'type="date"'))+fld('Necesito','<select id="flN">'+opt('campo','Los dos tees',f.nec==='campo')+opt('uno','Al menos un tee',f.nec==='uno')+'</select>')+fld('Franja desde',inp2('flH1',f.h1,'type="time"'))+fld('Franja hasta',inp2('flH2',f.h2,'type="time"'))+
  '<div class="f dias"><span>Días</span><div class="seg">'+DSH.map((d,i)=>'<button type="button" data-fld="'+i+'" aria-pressed="'+f.dias.includes(i)+'">'+d+'</button>').join('')+'</div></div></form>'+
  (dd(desde,hasta)>366||hasta<desde?'<p class="vissue">Elige un periodo de un año como máximo.</p>':'<p class="small"><b>'+libres.length+'</b> de '+nd+' días posibles libres según el calendario'+(dudosas.length?' · <b>'+dudosas.length+'</b> sin verificar (eventos sin horario)':'')+'.</p><div class="fechas">'+libres.slice(0,60).map(k=>'<button type="button" class="fchip" data-goday="'+k+'">'+esc(DSH[isoW(k)]+' '+sd(k))+'</button>').join('')+(libres.length>60?'<small>+'+(libres.length-60)+'</small>':'')+'</div>'+(dudosas.length?'<p class="eyebrow sp">Sin verificar</p><div class="fechas">'+dudosas.slice(0,30).map(k=>'<button type="button" class="fchip unk" data-goday="'+k+'">'+esc(DSH[isoW(k)]+' '+sd(k))+'</button>').join('')+'</div>':''))+'</section>';
 /* comparativa de temporadas */
 const ys=YEARS.filter(y=>y>=now.getFullYear()-2&&y<=now.getFullYear()+1);
 const cmp='<section class="vpaper pan"><h2>Comparativa de temporadas</h2><p class="small">Torneos (sin cancelados) y días con el campo ocupado por algún evento, por mes de inicio.</p><div class="scroll"><table class="mt"><thead><tr><th>Mes</th>'+ys.map(y=>'<th>Torneos '+y+'</th><th>Días ocupados '+y+'</th>').join('')+'</tr></thead><tbody>'+M.map((mn,m)=>'<tr><td>'+mn+'</td>'+ys.map(y=>{const a=key(y,m,1),b=key(y,m,lastDay(y,m)),t=E.filter(e=>e.t==='torneo'&&!e.can&&e.a>=a&&e.a<=b).length;const dset=new Set();E.filter(e=>!e.can&&!e.hist&&teesDe(e).length&&ocupDe(e)!=='sin_bloqueo'&&overl(e,a,b)).forEach(e=>{for(let k=e.a<a?a:e.a;k<=e.b&&k<=b;k=addD(k,1))dset.add(k)});return '<td>'+t+'</td><td>'+dset.size+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div><p class="cap">Los años sin datos completos (por ejemplo, el próximo) salen incompletos por definición.</p></section>';
 return '<div class="heading"><h1>Planificación</h1><span class="small">Ocupación estimada con los eventos del calendario · no sustituye a la disponibilidad de GolfManager</span></div><div class="plgrid">'+calc+res+ex+'</section>'+fl+'</div>'+cmp}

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
const MAN_ET={factura_estado:'estado de la factura',factura_destinatario:'destinatario de la factura',url_factura_correo:'correo de la factura',url_factura:'factura',url_certificado_donacion:'certificado de donación',docs_cierre:'documentos del cierre',cobros_cents:'cobros',cobros_nota:'motivo de la corrección de cobros',oficina:'oficina de torneo',oficina_horario:'horario de la oficina',nombre_oficial:'nombre oficial',edicion:'edición',organizador:'organizador',responsable:'responsable',comite:'comité',formula:'fórmula',forma:'forma de juego',hoyos:'hoyos',salida_hora:'hora de salida',salida_tipo:'tipo de salida',barras_cab:'barras de caballeros',barras_sen:'barras de señoras',barras_otras:'otras barras',categorias:'categorías',hcp_limites:'límites de hándicap',valido_hcp:'validez para hándicap',reglas_locales:'reglas locales',premios:'premios',buggies:'buggies y carros',apertura:'apertura',cierre:'cierre',precio_cents:'precio',cupo:'cupo',invitaciones:'invitaciones',url_circular:'circular',url_cartel:'cartel',url_reglamento:'reglamento',url_microsite:'microsite',url_horarios:'horarios',url_resultados:'resultados',programa:'programa',preparacion:'preparación',pendientes:'pendientes',incidencias:'incidencias',notas:'notas'};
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
function manHtml(e){const k=Object.keys(e.man||{}).filter(x=>MAN_ET[x]&&(DIR||!['notas','pendientes','incidencias'].includes(x))&&(ECO||!/^cobros/.test(x)));if(!k.length)return '';
 return '<div class="fine"><b>Corregido a mano</b> · '+esc(k.map(x=>MAN_ET[x]).join(', '))+(e.manAt?' · '+esc(hace(e.manAt)):'')+'. Manda sobre la hoja y GolfDirecto; las sincronizaciones no lo cambian.</div>'}
function sincHtml(e){const s=e.sinc;if(e.t!=='torneo')return '';if(!s)return '<div class="fine"><b>Fuente</b> · hoja TORNEOS. Aún no hay lectura automática de GolfDirecto para este torneo.</div>';
 const fm=Number(s.frecuencia_min)||1440,edad=s.ultima_ok?(Date.now()-Date.parse(s.ultima_ok))/6e4:null,viva=s.frecuencia_min!==null&&s.frecuencia_min!==undefined,vieja=viva&&edad!==null&&edad>(fm<=1440?50*60:fm*2),tarde=viva&&!vieja&&edad!==null&&edad>(fm<=1440?26*60:fm+12*60);/* V14: lectura diaria 06:30 → aviso a las 26 h, «antiguo» a las 50 h */
 const est=s.estado==='error'?'Fallo en la última lectura'+(s.error_at?' ('+hace(s.error_at)+')':'')+' · se muestran los últimos datos válidos':vieja?'Datos antiguos: faltan lecturas programadas':tarde?'Falta la lectura de hoy (06:30)':'Al día';
 const av=Array.isArray(s.avisos)&&s.avisos.length?'<br><b>Pendiente de verificar</b> · '+s.avisos.map(a=>esc(a.campo+': circular '+(a.circular??a.ficha??'—')+' / GolfDirecto '+(a.golfdirecto??'—'))).join(' · '):'';
 return '<div class="fine'+(s.estado==='error'||vieja||tarde?' warn':'')+'"><b>Fuente</b> · '+esc(s.fuente||'GolfDirecto')+' (lectura automática, sin IA) · <b>Última sincronización</b> '+esc(s.ultima_ok?hace(s.ultima_ok):ND)+' · <b>Estado</b> '+esc(est)+(s.frecuencia_min?' · cada '+(s.frecuencia_min===1440?'día (06:30)':s.frecuencia_min>=1440?Math.round(s.frecuencia_min/1440)+' días':s.frecuencia_min>=60?Math.round(s.frecuencia_min/60)+' h':s.frecuencia_min+' min'):'')+av+'</div>'}
function ecoState(e){const x=e.eco;if(e.cerr)return['Cuenta cerrada','ok'];if(e.gd&&e.gd.vivo&&!e.gd.finance_validated)return['Cobros de GolfDirecto al día · sin conciliar por Finanzas','warn'];if(e.gd&&e.gd.coverage==='partial')return['Captura parcial de GolfDirecto · pendiente de conciliación','warn'];if(e.a>TK)return['Evento no celebrado · importes provisionales','warn'];if(x.trk)return['Cuenta abierta · pendiente de cierre','warn'];return['Sin importes registrados','mut']}
function sumCard(e){if(!ECO||e.eco.hidden)return '';if(e.eco.none)return '<div class="block"><h3>Cuenta del evento</h3><p class="muted">Sin importes: el restaurante es una subcontrata. Aquí solo se registra el evento y sus comensales.</p></div>';
 const I0=sum(e.eco.i),G0=sum(e.eco.g),s=ecoState(e);
 return '<button type="button" class="sumCard" data-ft="fin"><span class="summary">Cuenta '+(e.cerr?'cerrada':'provisional')+(e.gd&&(!e.gd.vat||e.gd.vat==='unknown')?' · IVA de GolfDirecto sin confirmar ':' · Sin IVA ')+I.r+'</span><span class="summaryData"><span><small>Ingresos</small><b>'+(e.eco.trk?eur(I0):'<i class="ndsm">'+ND+'</i>')+'</b></span><span><small>Gastos anotados</small><b>'+(e.eco.trk?eur(G0):'<i class="ndsm">'+ND+'</i>')+'</b></span><span><small>'+(e.cerr?'Resultado':'Saldo provisional')+'</small><b>'+(e.eco.trk?eur(I0-G0):'<i class="ndsm">'+ND+'</i>')+'</b></span></span><span class="sumState">'+esc(s[0])+'</span></button>'}
function resumen(e,soloStats){const fe=e.fe||{},tor=e.t==='torneo',sal=fe.salida||{},jg=fe.juego||{};let m='';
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
  m+=metric(I.bars,'Barras de salida',bars.length?bars.map(b=>b.barra).join(' / '):ND,bars.length?bars.map(b=>b.categoria||'').join(' / ')+(Array.isArray(fe.barras)&&fe.barras.length?'':' · según GolfDirecto'):'Sin barras en la ficha',bars.length?'':'nd');
  const mo=e.man||{},of=mo.oficina,bgy=mo.buggies;m+=metric(I.pin,'Oficina de torneo',of||'Por confirmar',mo.oficina_horario||(of?'Horario por confirmar':''),of?'':'nd');
  if(bgy)m+=metric(I.flag,'Buggies y carros',bgy,'')}
 else{const hora=e.h;m+=metric(I.clock,e.t==='rest'?'Hora':'Horario',hora||ND,hora?(e.a!==e.b?'Del '+sd(e.a)+' al '+sd(e.b):''):'Sin hora registrada',hora?'':'nd');
  const n=e.t==='rest'?e.pax:e.t==='grupo'?e.jug:e.asis,lab=e.t==='rest'?'Comensales':e.t==='grupo'?'Jugadores':'Asistentes';
  m+=metric(I.ppl,lab,Number.isInteger(n)?String(n):ND,e.cap?'Cupo '+e.cap+(Number.isInteger(n)&&e.cap>0?' · ocupación '+Math.round(n/e.cap*100)+' %':''):'Cupo no registrado',Number.isInteger(n)?'':'nd');
  m+=metric(I.pin,'Lugar',e.l||ND,e.t==='grupo'&&e.pais?'Grupo de '+e.pais:'',e.l?'':'nd');
  m+=metric(I.user,'Responsable',e.resp||ND,'',e.resp?'':'nd')}
 if(soloStats)return '<div class="stats">'+m+'</div>';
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
function operativa(e,omit){const fe=e.fe||{},op=fe.operativa&&typeof fe.operativa==='object'?fe.operativa:{},tor=e.t==='torneo';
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
  if(DIR){const pr=e.exp&&e.exp.preparacion;F=info('Responsable',e.resp)+(pr&&pr.texto?'<div class="note2"><b>Preparación declarada</b><p>'+esc(pr.texto)+'</p><small>'+esc([pr.fuente,pr.verificacion_documental?'verificación documental: '+pr.verificacion_documental:''].filter(Boolean).join(' · '))+'</small></div>':'')+(e.avisos.length?'<p class="eyebrow">Avisos del dato (hoja TORNEOS)</p>'+e.avisos.map(a=>'<p class="callout">'+esc(a)+'</p>').join(''):'')+kv(op.internas)}
  else F=info('Responsable',e.resp)}
 else{A=info('Estado',e.est)+info('Fechas',e.a===e.b?fdate(e.a):'Del '+sd(e.a)+' al '+sd(e.b))+info('Hora',e.h)+info('Lugar',e.l)+info(e.t==='grupo'?'País':'',e.pais)+info('Cupo',e.cupo)+info(e.t==='rest'?'Comensales':e.t==='grupo'?'Jugadores':'Asistentes',Number.isInteger(e.asisN)?String(e.asisN):'')+info('Visible',e.pub?'Público':'Solo equipo');
  C=e.desc?'<p class="pre">'+esc(e.desc)+'</p>':'';
  F=info('Responsable',e.resp)+(DIR&&e.notas?'<div class="note2"><b>Nota interna</b><p>'+esc(e.notas)+'</p></div>':'')}
 const blocks=tor?[['A · Preparación previa',A],['B · Preparación del campo',B],['C · Caddy Master y recepción',C],['D · Información deportiva',D],['E · Restauración y entrega de premios',Ee],['F · Observaciones internas',F]]:[['Organización',A],['Servicios y necesidades',C],['Observaciones',F]];
 if(omit==='blocks')return blocks;
 const shown=blocks.filter(b=>b[1]&&!(Array.isArray(omit)&&tor&&omit.includes(b[0][0])));const half=Math.ceil(shown.length/2);
 const miss=tor&&!e.fe&&!e.sinc?'<p class="callout">La ficha operativa completa (programa, barras, registro, premios) todavía no llega estructurada al calendario: solo se muestra lo que consta en la hoja TORNEOS y en los controles del Agente de Torneos.</p>':'';
 return miss+'<div class="duo"><div class="vstack">'+shown.slice(0,half).map(b=>block(b[0],b[1])).join('')+'</div><div class="vstack">'+shown.slice(half).map(b=>block(b[0],b[1])).join('')+'</div></div>'}
const CONC=['Inscripciones','Green fees','Patrocinio','Servicios contratados','Compensación de la federación','Cierre de campo','Entradas','Alquiler de espacios','Premios y trofeos','Catering','Árbitro','Personal de apoyo','Preparación del campo','Cartelería y comunicación','Comisión de agencia','Obsequios','Músicos','Sonido','Licencia de proyección','Material'];
const closeB='<button type="button" class="close" data-close aria-label="Cerrar">'+I.x+'</button>';
/* ---------- V16 · ficha por apartados (torneos: 9 apartados; resto de eventos: los que aplican) ---------- */
const capF=()=>!!(CAP&&CAP.ficha_v16);         // campos nuevos de la ficha del torneo (operativa ampliada, tareas, cierre y evaluación)
const capD=()=>!!(CAP&&CAP.detalle_evento);    // eventos_cng.detalle (ficha de grupos, personal, tareas de eventos)
const capH=()=>!!(CAP&&CAP.historial);         // cal_historial (lectura del historial de cambios)
const F16=new Set(['personal','personal_n','personal_asig','arbitros','restauracion','avituallamiento','carros','recursos','preparacion_campo','participacion_final','eval_funciono','eval_mejoras','eval_aprendizajes','eval_decision','tareas']);
const SIN16='Necesita la migración V16 de Supabase (preparada, sin aplicar). Hasta entonces se ve, pero no se guarda.';
const SEC_T=[['res','Resumen'],['ins','Inscripciones'],['op','Preparación'],['fin','Economía'],['cie','Cierre']];
const SEC_E=[['res','Resumen'],['grp','Grupo'],['op','Operativa'],['tar','Tareas'],['fin','Economía'],['his','Historial']];
function secsDe(e){const L=e.t==='torneo'?SEC_T:SEC_E.filter(s=>s[0]!=='grp'||e.t==='grupo');
 return L.filter(([k])=>(k!=='fin'||(ECO&&!e.eco.hidden&&!e.eco.none))&&(k!=='his'||DIR||ECO)&&(k!=='tar'||edE(e)||ECO)&&(k!=='cie'||edE(e)||ECO))}
const secOk=(e,k)=>{k=secDe(e,k);return secsDe(e).some(s=>s[0]===k)?k:'res'};
const DEC=['Repetir','Repetir con cambios','No repetir','Pendiente de decidir'];
/* Campos por apartado: [clave, etiqueta, tipo, opciones|mín, máx]. Vacío = dato automático (hoja o GolfDirecto). */
/* V17 · facturación y documentos del cierre (30/12/2026) */
const FACT=['No hace falta','Pendiente de emitir','Emitida','Enviada','Cobrada'];const FACTL={'No hace falta':'Propio, sin factura'};
function docsCierre(e){const t=String((e.man||{}).docs_cierre||'');const out=[];t.split(/\n+/).forEach(l=>{const m=l.match(/https:\/\/[^\s<>"']+/);if(!m)return;const tit=l.slice(0,m.index).replace(/[\s:·\-–—]+$/,'').trim()||m[0].replace(/^https:\/\/(www\.)?/,'').slice(0,40);out.push([tit,m[0]])});return out}
function docsCierreHtml(e){const L=docsCierre(e);return (edE(e)&&!(e.man||{}).factura_estado?'<button type="button" class="btn sm" data-facpropio>'+I.check+'Propio, sin factura</button>':'')+(L.length?'<div class="docscie">'+L.map(([t,u])=>linkRow({u,lab:t})).join('')+'</div>':'')+(edE(e)?'<p class="cap">Otros documentos: uno por línea, «Título: https://…». Por ejemplo, el certificado de donación de un torneo benéfico.</p>':'')}
const SPEC={
 res:[['nombre','Nombre','t'],['nombre_oficial','Nombre oficial','t'],['edicion','Edición','t'],['estado_plan','Estado','sel',Object.keys(PLAN).map(k=>[k,PLAN[k]])],['fecha_inicio','Fecha de inicio','date'],['fecha_fin','Último día','date'],['organizador','Organiza','t'],['responsable','Responsable','t'],['espacio','Espacio','sel',ESPACIOS.map(x=>[x,x])],['ocupacion','Ocupación del campo','sel',Object.entries(OCUP)]],
 dep:[['formula','Fórmula','sel',['Stableford','Medal Play','Match Play','Scramble','Fourball','Foursome','Greensome','Texas Scramble'].map(x=>[x,x])],['forma','Forma de juego','sel',['Individual','Parejas','Equipos'].map(x=>[x,x])],['hoyos','Hoyos','sel',[['9','9'],['18','18']]],['salida_hora','Primera salida','time'],['salida_tipo','Tipo de salida','sel',SALIDAS.map(x=>[x,x])],['oficina','Oficina de torneo (dónde está)','t'],['oficina_horario','Horario de la oficina','t'],['ultima_salida','Última salida','time'],['fin_ocupacion','Fin previsto de ocupación','time'],['intervalo','Intervalo (min)','int',5,30],['por_partido','Jugadores por partida','int',1,4],['valido_hcp','Válido para hándicap','bool'],['barras_cab','Barras de caballeros','t'],['barras_sen','Barras de señoras','t'],['barras_otras','Otras barras («Categoría: barra», una por línea)','a'],['categorias','Categorías','a'],['hcp_limites','Límites de hándicap','a'],['reglas_locales','Reglas locales','a'],['comite','Comité de la prueba','t'],['premios','Premios','a'],['programa','Programa («08:30 Registro», una línea por acto)','a']],
 ins:[['apertura','Apertura de inscripciones','dt'],['cierre','Cierre de inscripciones','dt'],['precio_cents','Precio por jugador (€)','eur'],['cupo','Cupo','int',1,9999],['invitaciones','Invitaciones','int',0,9999],['precios','Precios (detalle)','a'],['inscripciones_nota','Cómo y dónde inscribirse','a']],
 op:[['buggies','Buggies y carros','a'],['personal','Personal y funciones','a'],['personal_n','Personas necesarias','int',0,500],['personal_asig','Personas asignadas','int',0,500],['arbitros','Árbitros y comité en el campo','a'],['restauracion','Restauración','a'],['avituallamiento','Avituallamiento','a'],['carros','Carros y material','a'],['recursos','Otros recursos','a'],['preparacion_campo','Preparación del campo','a'],['pendientes','Pendientes','a'],['incidencias','Incidencias','a'],['notas','Notas internas (solo Dirección)','a']],
 doc:[['url_circular','Circular','url'],['url_reglamento','Reglamento','url'],['url_cartel','Cartel','url'],['url_microsite','Microsite','url'],['url_horarios','Horarios','url'],['url_resultados','Resultados y clasificaciones','url'],['documentacion','Otra documentación','a']],
 fin:[['cobros_cents','Cobros netos corregidos a mano (€)','eur'],['cobros_nota','Motivo de la corrección','t']],
 cie:[['participacion_final','Participación final (jugadores)','int',0,9999],['eval_funciono','Qué funcionó','a'],['eval_mejoras','Qué mejorar','a'],['eval_aprendizajes','Aprendizajes para la próxima edición','a'],['eval_decision','Decisión para la próxima edición','sel',DEC.map(x=>[x,x])]],
 fac:[['factura_estado','Factura','sel',FACT.map(x=>[x,FACTL[x]||x])],['factura_destinatario','Enviar la factura a','t'],['url_factura_correo','Correo de la factura (enlace)','url'],['url_factura','Factura (documento)','url'],['url_certificado_donacion','Certificado de donación','url'],['docs_cierre','Otros documentos','a']],
 tar:[['preparacion','Estado general de preparación','sel',[['sin empezar','Sin empezar'],['en curso','En curso'],['lista','Lista']]]]
};
/* Lo automático de cada campo (se ve en gris; si el campo se deja vacío, manda esto) */
function autoDe(e,k){const a=e.feAuto||{},jg=a.juego||{},sl=a.salida||{},iz=a.inscripciones||{},bg=a.barras_gd||{},d=Array.isArray(a.documentos)?a.documentos:[];
 const du=t=>{const x=d.find(z=>z&&String(z.tipo||'').toLowerCase()===t);return x&&x.url?x.url:(e.enlaces&&urlOk(e.enlaces[t]))||''};
 const v={nombre:e.fuente==='calendario'?'':e.hojaOrig,nombre_oficial:e.hoja,fecha_inicio:e.fuente==='calendario'?'':e.hojaA,fecha_fin:e.fuente==='calendario'?'':e.hojaB,estado_plan:e.fuente==='calendario'?'':PLAN[planDe(e.estado)],
  formula:jg.formula,forma:jg.forma,hoyos:jg.hoyos||e.hojaHoyos,salida_hora:sl.hora||e.hojaSalida,salida_tipo:{tiro:'A tiro',consecutivas:'Por el tee 1',dos_tees:'Por los tees 1 y 10',uno:'Por el tee 1'}[sl.tipo]||sl.tipo,barras_cab:bg.caballeros,barras_sen:bg.senoras,
  apertura:iz.apertura&&String(iz.apertura).slice(0,16),cierre:iz.cierre&&String(iz.cierre).slice(0,16),precio_cents:iz.precio_cents!=null?String(iz.precio_cents/100):'',cupo:a.cupo!=null?a.cupo:e.hojaCupo,
  url_circular:du('circular'),url_reglamento:du('reglamento'),url_cartel:du('cartel'),url_microsite:du('microsite'),url_horarios:du('horarios'),url_resultados:du('resultados'),cobros_cents:e.gd&&Number.isSafeInteger(e.gd.paid_amount_cents)?String(e.gd.paid_amount_cents/100):''}[k];
 return v===undefined||v===null?'':String(v)}
/* Valor actual del campo para el formulario (en los torneos creados en el calendario, nombre y fechas viven en sus columnas) */
function valDe(e,k){const M=e.man||{};if(e.fuente==='calendario'){if(k==='nombre')return e.hoja||e.n;if(k==='fecha_inicio')return e.a;if(k==='fecha_fin')return e.b;if(k==='estado_plan')return M.estado_plan||e.plan}
 const v=M[k];if(v===undefined||v===null)return '';if(k==='precio_cents'||k==='cobros_cents')return String(v/100);if(k==='valido_hcp')return v===true?'si':v===false?'no':'';return String(v)}

/* Apartados en modo lectura */
const pend2=(k,v)=>info(k,v||'Sin datos',v?'':'pnd');
function datosGen(e){const M=e.man||{};
 return block('Datos generales',info('Nombre',e.n)+(e.oficial&&e.oficial!==e.n?info('Nombre oficial',e.oficial):'')+info('Edición',e.edicion)+info('Fechas',e.a===e.b?fdate(e.a):'Del '+sd(e.a)+' al '+sd(e.b)+' de '+e.b.slice(0,4))+info('Estado',estado(e)[0])+info('Tipología',(MN[e.sub]||SC)+(e.modProv&&e.sub!==SC?' (provisional, por código)':''))+pend2('Organiza',e.organizador)+pend2('Responsable',e.resp)+pend2('Espacio',espDe(e))+pend2('Ocupación',ocupDe(e)?OCUP[ocupDe(e)]:'')+info('Origen',e.fuente==='calendario'?'Creado en el calendario':'Hoja TORNEOS'+(e.codigo?' · código '+e.codigo:''))+(M.estado_plan&&e.fuente!=='calendario'?'<p class="cap">Estado fijado a mano: manda sobre el de la hoja.</p>':''))}
function serieHtml(e){if(!e.serie)return '';const L=E.filter(x=>x.serie===e.serie||x.ref===e.serie).sort(byStart);if(L.length<2)return '';
 return block('Serie, liga o circuito · '+L.length+' pruebas',L.map(x=>'<button type="button" class="srow'+(x.id===e.id?' on':'')+'" data-o="'+esc(x.id)+'"'+(x.id===e.id?' aria-current="true"':'')+'><span>'+esc(sd(x.a)+' '+x.a.slice(0,4))+'</span><b>'+esc(x.short)+'</b><em>'+esc(estado(x)[0])+'</em></button>').join(''))}
function depHtml(e){const fe=e.fe||{},jg=fe.juego||{},sl=fe.salida||{},M=e.man||{},k=capacidad(e);const bl=operativa(e,'blocks').find(b=>b[0][0]==='D');
 const sal=info('Oficina de torneo',oficinaTxt(e))+info('Primera salida',M.salida_hora||sl.hora||e.h)+info('Tipo de salida',M.salida_tipo||({tiro:'A tiro',consecutivas:'Por el tee 1',dos_tees:'Por los tees 1 y 10',uno:'Por el tee 1'}[sl.tipo]||''))+info('Última salida',M.ultima_salida)+info('Fin previsto de ocupación',M.fin_ocupacion)+info('Intervalo',M.intervalo?M.intervalo+' min':'')+info('Jugadores por partida',M.por_partido)+info('Hoyos',M.hoyos||jg.hoyos||e.hoyos)+info('Válido para hándicap',M.valido_hcp===true?'Sí':M.valido_hcp===false?'No':'')+(Array.isArray(fe.barras)?fe.barras.filter(b=>b&&b.barra).map(b=>info('Barras · '+(b.categoria||''),b.barra)).join(''):'');
 const prog=Array.isArray(fe.programa)?fe.programa.filter(p=>p&&p.acto).map(p=>slot(p.hora||'—',String(p.acto),p.detalle||'')).join(''):'';
 return '<div class="duo"><div class="vstack">'+block('Salidas',sal||'<p class="muted">Sin datos de salida.</p>')+(k?'<div class="vok">Capacidad calculada: '+esc(k.txt)+' = '+k.cap+' jugadores.</div>':'')+'<button type="button" class="btn" data-plcalc="'+esc(e.id)+'">'+I.clock+'Calcular salidas y luz del día</button></div><div class="vstack">'+(bl?block('Información deportiva',bl[1]):'')+block('Programa',prog||'<p class="muted">Sin programa en la ficha.</p>')+'</div></div>'}
function insHtml(e){const bl=operativa(e,'blocks').find(b=>b[0][0]==='A'),n=e.insN,c=e.cupoN;
 const bar=c&&Number.isInteger(n)?'<div class="vpaper insbar"><div class="vspread"><b>'+n+' inscritos de '+c+' plazas</b><span>'+Math.round(n/c*100)+' %'+(Number.isInteger(e.espera)&&e.espera?' · '+e.espera+' en espera':'')+'</span></div><span class="vfill"><i class="'+(n>c?'full':'')+'" data-st="width:'+Math.min(100,Math.round(n/c*100))+'%"></i></span><p class="cap">Fuente: GolfDirecto'+(e.sinc&&e.sinc.ultima_ok?' · '+esc(hace(e.sinc.ultima_ok)):'')+'. Inscritos, pagos y bajas se corrigen allí: el calendario no escribe en GolfDirecto.</p></div>':'<p class="callout">Sin inscritos o sin cupo registrados: no se calcula la ocupación'+(e.gd||e.sinc?'':' (torneo sin enlace con GolfDirecto)')+'.</p>';
 const pl=plazos(e);
 return bar+'<div class="duo"><div class="vstack">'+(bl?block('Inscripciones',bl[1]):'')+'</div><div class="vstack">'+block('Plazos',pl.map(p=>'<div class="plz'+(p[0]<TK?' past':'')+'"><time>'+esc(sd(p[0])+(p[1]?' · '+p[1]:''))+'</time><span>'+esc(p[2]+(p[3]?' · '+p[3]:''))+'</span></div>').join('')||'<p class="muted">Sin plazos registrados.</p>')+info('Precio',e.man&&Number.isSafeInteger(e.man.precio_cents)?eur2(e.man.precio_cents/100):'')+info('Invitaciones',e.man&&e.man.invitaciones)+'</div></div>'}
function opHtml(e){const M=e.man||{},D=e.det||{};
 const x16=e.t==='torneo'?info('Personal',M.personal)+info('Personas',Number.isInteger(M.personal_n)?(Number.isInteger(M.personal_asig)?M.personal_asig:0)+' asignadas de '+M.personal_n+' necesarias':'')+info('Árbitros',M.arbitros)+info('Restauración',M.restauracion)+info('Avituallamiento',M.avituallamiento)+info('Carros y material',M.carros)+info('Otros recursos',M.recursos)+info('Preparación del campo',M.preparacion_campo)
  :info('Personas',Number.isInteger(D.personal_necesario)?(Number.isInteger(D.personal_asignado)?D.personal_asignado:0)+' asignadas de '+D.personal_necesario+' necesarias':'')+info('Necesidades',D.necesidades);
 const base=e.t==='torneo'?operativa(e,['A','D']):operativa(e);
 return (x16?block('Recursos y personal',x16):(edE(e)&&(e.t==='torneo'?capF():capD())?'<p class="muted">Sin personal ni recursos registrados.</p>':''))+base+impactoHtml(e)}
function impactoHtml(e){const ts=teesDe(e);if(!ts.length||e.can)return '';const a=hm(e.h),b=finBloqueo(e),o=ocupDe(e);
 if(o==='sin_bloqueo')return '<div class="fine">Ocupación: sin bloqueo del campo.</div>';
 const s=solDe(e.a),W=s.pone-s.sale;let t;
 if(o==='completa'&&(a===null||b===null))t='Ocupa '+ts.join(' y ')+' todo el día.';
 else if(a===null||b===null)t='Ocupa '+ts.join(' y ')+', sin horario completo: no se puede estimar el impacto (no se da por libre).';
 else{const m=Math.max(0,Math.min(s.pone,b)-Math.max(s.sale,a));t='Ocupa '+ts.join(' y ')+' de '+hhmm(a)+' a '+hhmm(b)+' ≈ '+Math.round(m/W*100)+' % de la luz del día ('+hhmm(s.sale)+'–'+hhmm(s.pone)+')'+(e.t==='grupo'&&Number.isInteger(e.asisN)?' · '+Math.ceil(e.asisN/4)+' partidas de 4':'')+'.'}
 return '<div class="fine"><b>Impacto estimado en el campo</b> · '+esc(t)+' Estimación con los datos del calendario; las reservas reales están en GolfManager.</div>'}
function grpHtml(e){const D=e.det||{},n=e.asisN;
 const r=info('País',e.pais)+info('Agencia',D.agencia)+info('Turoperador',D.turoperador)+info('Responsable',e.resp)+info('Fechas',e.a===e.b?fdate(e.a):'Del '+sd(e.a)+' al '+sd(e.b))+info('Jugadores',Number.isInteger(n)?String(n)+(e.cupoN?' de '+e.cupoN:''):'')+info('Horario',horaTxt(e))+info('Salidas',D.salidas)+info('Green fees',D.green_fees)+info('Buggies',D.buggies)+info('Alquileres',D.alquileres)+info('Restaurante',D.restaurante)+info('Necesidades',D.necesidades)+info('Estado',estado(e)[0]);
 const cr=avisosDe0(e).filter(x=>x.cod==='cruce');
 return '<div class="duo"><div class="vstack">'+block('Ficha del grupo',r)+(capD()?'':'<p class="cap">Agencia, turoperador, salidas, green fees, buggies, alquileres, restaurante y necesidades: '+esc(SIN16)+'</p>')+'</div><div class="vstack">'+impactoHtml(e)+block('Coincidencias en el campo',cr.length?cr.map(x=>'<div class="vissue">'+esc(x.txt)+'</div>').join(''):'<p class="muted">Sin coincidencias detectadas con los datos actuales.</p>')+(ECO?'<p class="cap">Importes del grupo (green fees, comisiones, previsto y real): apartado Economía.</p>':'')+'</div></div>'}
function tarHtml(e){const L=tareasDe(e),puede=edE(e)&&(e.src==='competicion'?capF():capD());
 const fila3=(t,i)=>'<div class="tarea'+(t.h?' done':t.v&&t.v<TK?' late':'')+'"><button type="button" class="tck" data-tdone="'+i+'" aria-pressed="'+!!t.h+'" aria-label="'+(t.h?'Marcar como pendiente':'Marcar como hecha')+': '+esc(t.t)+'"'+(puede?'':' disabled')+'>'+(t.h?I.check:'')+'</button><span><b>'+esc(t.t)+'</b><small>'+esc([t.a,t.v?'vence '+sd(t.v)+(t.v<TK&&!t.h?' (vencida)':''):'sin fecha',t.h&&t.at?'hecha '+hace(t.at):''].filter(Boolean).join(' · '))+'</small></span></div>';
 const hechas=L.filter(t=>t.h).length;
 return '<div class="duo"><div class="vstack"><div class="block"><div class="vspread"><h3>Tareas · '+hechas+' de '+L.length+' hechas</h3>'+(puede?'<button type="button" class="btn" data-tform="'+esc(e.id)+'">'+I.edit+'Editar tareas</button>':'')+'</div>'+(L.length?L.map(fila3).join(''):'<p class="muted">Sin tareas registradas.</p>')+(edE(e)&&!puede?'<p class="cap">'+esc(SIN16)+'</p>':'')+'</div></div><div class="vstack">'+(e.t==='torneo'?prepHtml(e):'')+'</div></div>'}
function docHtml(e){const L=links(e),tiene=k=>L.some(o=>o.keys.includes(k)||(k==='reglamento'&&o.keys.includes('reglamento_general')));
 const falt=['circular','reglamento','cartel','horarios','resultados'].filter(k=>!tiene(k)&&!(k==='resultados'&&e.b>=TK)&&!(k==='horarios'&&dd(TK,e.a)>7));
 return '<div class="duo"><div class="vstack">'+block('Documentos y enlaces',L.map(linkRow).join('')||'<p class="muted">Sin documentos ni enlaces registrados.</p>')+'</div><div class="vstack">'+block('Lo que falta',falt.length?falt.map(k=>'<div class="infoRow pnd"><span>'+esc(LN[k]||k)+'</span><b>Sin enlace</b></div>').join(''):'<p class="muted">Están los documentos habituales para esta fase.</p>')+info('Otra documentación',e.man&&e.man.documentacion)+'<p class="cap">Solo enlaces https. Los documentos se guardan en Drive o en la web; el calendario no almacena archivos.</p></div></div>'}
function cieHtml(e){const M=e.man||{},pas=e.b<TK,L=links(e),res=L.some(o=>o.keys.includes('resultados')),tt=tareasDe(e),abiertas=tt.filter(t=>!t.h).length;
 const chk=(ok,t,s)=>'<div class="prep '+(ok===null?'na':ok?'ok':'pend')+'"><i></i><div><b>'+esc(t)+'</b><small>'+esc(s||'')+'</small></div><span>'+(ok===null?'No aplica':ok?'Hecho':'Pendiente')+'</span></div>';
 const lista=chk(pas?true:null,'Torneo celebrado',pas?'Terminó el '+sd(e.b):'Todavía no se ha celebrado')+chk(res,'Resultados publicados',res?'Enlace en Documentos':'Sin enlace de resultados')+chk(tt.length?abiertas===0:null,'Tareas cerradas',tt.length?abiertas+' abiertas':'Sin tareas')+(ECO?chk(e.cerr,'Cuenta cerrada',e.cerr?'Ya están todos los ingresos y gastos':'Pendiente de cierre en Economía'):'')+((DIR||ECO)&&M.factura_estado?chk(['Enviada','Cobrada','No hace falta'].includes(M.factura_estado),'Factura',M.factura_estado==='No hace falta'?'Torneo propio, sin factura':M.factura_estado+(M.factura_destinatario?' · '+M.factura_destinatario:'')):'')+chk(!!M.eval_decision,'Evaluación hecha',M.eval_decision||'Sin decisión para la próxima edición');
 const ev=info('Participación final',Number.isInteger(M.participacion_final)?M.participacion_final+' jugadores'+(Number.isInteger(e.insN)?' · inscritos en GolfDirecto: '+e.insN:''):'')+info('Qué funcionó',M.eval_funciono)+info('Qué mejorar',M.eval_mejoras)+info('Aprendizajes',M.eval_aprendizajes)+info('Decisión',M.eval_decision);
 return '<div class="duo"><div class="vstack">'+block('Cierre',lista)+'</div><div class="vstack">'+block('Evaluación',ev||'<p class="muted">Sin evaluación registrada.</p>')+(edE(e)&&!capF()?'<p class="cap">'+esc(SIN16)+'</p>':'')+(edE(e)?'<button type="button" class="btn" data-ned="'+esc(e.id)+'">'+I.copy+'Crear la próxima edición</button>':'')+'</div></div>'}
const HIST=new Map();
async function cargaHist(e){if(!capH()||HIST.has(e.id))return;HIST.set(e.id,'cargando');
 try{const r=await window.CNGCalendarioCompartido.sb.rpc('cal_historial',{p_origen:e.src,p_ref:e.ref});HIST.set(e.id,r&&!r.error&&Array.isArray(r.data)?r.data:'error')}catch(x){HIST.set(e.id,'error')}
 if(st.sel===e.id&&(st.ft==='his'||st.ft==='cie'))dlgRefresh()}
function hisHtml(e){const conoc=info('Última actualización',e.upd?hace(e.upd):'')+info('Última corrección manual',e.manAt?hace(e.manAt)+(e.manRev?' · revisión '+e.manRev:''):'')+info('Origen',e.src==='evento'?'Calendario (eventos)':e.fuente==='calendario'?'Creado en el calendario':'Hoja TORNEOS')+info('Reprogramado desde',e.reprog)+info('GolfDirecto',e.sinc&&e.sinc.ultima_ok?'Leído '+hace(e.sinc.ultima_ok):'');
 const TIPOH={nueva:'Alta',modificada:'Modificada',sustituida:'Sustituida',desaparecida:'Desaparecida',reprogramada:'Reprogramada',cancelada:'Cancelada'};
 let h;if(!capH()){const B=e.src==='competicion'?(CHG.get(e.ref)||[]):[];
  h=(B.length?B.slice(0,80).map(x=>'<div class="hrow"><time>'+esc(fmtM(x.at))+'</time><span><b>'+esc(TIPOH[x.tipo]||x.tipo||'cambio')+'</b><small>'+esc([x.origen,x.material?'cambio material':''].filter(Boolean).join(' · '))+'</small></span></div>').join(''):(e.src==='competicion'?'<p class="muted">Sin cambios registrados.</p>':''))+
   '<p class="cap">'+(e.src==='competicion'?'Registro de cambios de la ficha (fecha, tipo y origen). Qué campos cambiaron se verá con la migración V16.':'El registro de cambios de los eventos llega con la migración V16. Hoy se muestra lo que consta en la ficha.')+'</p>'}
 else{const H=HIST.get(e.id);if(!H||H==='cargando'){cargaHist(e);h='<p class="muted"><span class="spin" aria-hidden="true"></span>Cargando historial…</p>'}else if(H==='error')h='<p class="callout">No se ha podido leer el historial. Eso no significa que no haya cambios.</p>';
  else h=H.length?H.slice(0,80).map(x=>'<div class="hrow"><time>'+esc(fmtM(x.at))+'</time><span><b>'+esc(x.tipo||'cambio')+'</b><small>'+esc([x.origen,Array.isArray(x.campos)?x.campos.map(c=>MAN_ET[c]||c.replace(/_/g,' ')).join(', '):'',x.antes&&x.antes.fecha_inicio?'antes '+x.antes.fecha_inicio:'',x.ahora&&x.ahora.fecha_inicio?'ahora '+x.ahora.fecha_inicio:''].filter(Boolean).join(' · '))+'</small></span></div>').join(''):'<p class="muted">Sin cambios registrados.</p>'}
 return '<div class="duo"><div class="vstack">'+block('Historial de cambios',h)+'</div><div class="vstack">'+block('Lo que consta',conoc)+manHtml(e)+'</div></div>'}
function secHtml(e,k){if(e.t==='torneo'){k=secDe(e,k);switch(k){case 'res':return resTor(e);case 'ins':return insTor(e);case 'op':return prepTor(e);case 'fin':return finHtml(e);case 'cie':return cieTor(e)}}switch(k){
 case 'res':return e.t==='torneo'?resumen(e,1)+'<div class="duo"><div class="vstack">'+datosGen(e)+'</div><div class="vstack">'+serieHtml(e)+sumCard(e)+'</div></div>'+sincHtml(e)+manHtml(e):resumen(e);
 case 'dep':return depHtml(e);case 'ins':return insHtml(e);case 'op':return opHtml(e);case 'tar':return tarHtml(e);case 'doc':return docHtml(e);
 case 'fin':return finHtml(e);case 'cie':return cieHtml(e);case 'his':return hisHtml(e);case 'grp':return grpHtml(e);default:return resumen(e)}}
/* ---------- V16.3 · ficha del torneo en 5 apartados y edición sobre la misma página ---------- */
const SECMAP={dep:'res',tar:'op',doc:'op',his:'cie'};
const secDe=(e,k)=>e&&e.t==='torneo'?(SECMAP[k]||k):k;
const OPINT=['pendientes','incidencias','notas'];
const GSPEC={
 res:[['Datos generales',()=>SPEC.res],['Juego, salidas y oficina',()=>SPEC.dep.filter(s=>/^oficina/.test(s[0])).concat(SPEC.dep.filter(s=>!/^oficina/.test(s[0])))]],
 ins:[['Inscripciones',()=>SPEC.ins]],
 op:[['Personal y recursos',()=>SPEC.op.filter(s=>!OPINT.includes(s[0]))],['Documentos y enlaces',()=>SPEC.doc],['Estado general de preparación',()=>SPEC.tar],['Seguimiento interno',()=>SPEC.op.filter(s=>OPINT.includes(s[0]))]],
 fin:[['Total cobrado del torneo',()=>SPEC.fin.map(x=>x[0]==='cobros_cents'?['cobros_cents','Total cobrado (€) · tarjeta y otras vías','eur']:x)]],
 cie:[['Cierre y evaluación',()=>SPEC.cie],['Facturación y documentos',()=>SPEC.fac]]};
const FLD=k=>GSPEC[k]?GSPEC[k].flatMap(g=>g[1]()):(SPEC[k]||[]);
const fNum=v=>Number.isInteger(v)?String(v):'';
function fHead(e,edit){const s=estado(e);const sub=(e.a===e.b?wd(e.a):'Del '+wd(e.a)+' al '+wd(e.b))+(e.h?' · '+horaTxt(e):'')+' · '+tipoTxt(e);
 return '<div class="modalhead"'+sty(e)+'>'+(edit?'':(st.day?'<button type="button" class="back" data-dia aria-label="Volver a los eventos del '+esc(sd(st.day))+'">'+I.l+'</button>':''))+'<div class="bigday"><span>'+MAB(e.a)+'</span><b>'+(+e.a.slice(8,10))+'</b></div><div class="intro"><h2 id="fichaTit">'+esc(e.short)+'</h2><div class="subline">'+esc(sub.replace(/^./,c=>c.toUpperCase()))+'</div></div><span class="badge '+s[1]+'">'+esc(s[0])+'</span>'+closeB+'</div>'}
function resTor(e){const ro=info('Tipología',(MN[e.sub]||SC)+(e.modProv&&e.sub!==SC?' (provisional, por código)':''))+info('Origen',e.fuente==='calendario'?'Creado en el calendario':'Hoja TORNEOS'+(e.codigo?' · código '+e.codigo:''));
 const bl=operativa(e,'blocks').find(b=>b[0][0]==='D'),fe=e.fe||{};
 const prog=Array.isArray(fe.programa)?fe.programa.filter(p=>p&&p.acto).map(p=>slot(p.hora||'—',String(p.acto),p.detalle||'')).join(''):'';const k=capacidad(e);
 return resumen(e,1)+'<div class="duo"><div class="vstack">'+ifGroup(e,'res',0,'<div class="ifro">'+ro+'</div>')+serieHtml(e)+'</div><div class="vstack">'+ifGroup(e,'res',1,(k?'<p class="cap">Capacidad calculada: '+esc(k.txt)+' = '+k.cap+' jugadores.</p>':'')+'<button type="button" class="btn sm ghost" data-plcalc="'+esc(e.id)+'">'+I.clock+'Calcular salidas y luz del día</button>')+'</div></div>'+
  '<div class="duo"><div class="vstack">'+(bl?block('Información deportiva (GolfDirecto y hoja)',bl[1]):'')+'</div><div class="vstack">'+block('Programa',prog||'<p class="muted">Sin programa en la ficha.</p>')+sumCard(e)+'</div></div>'+sincHtml(e)+manHtml(e)}
function insTor(e){const fe=e.fe||{},iz=fe.inscripciones||{},M=e.man||{},n=e.insN,c=e.cupoN,pj=iz.pagos_confirmados||{},bj=iz.bajas||{};const manoJ=e.gd&&Number.isInteger(e.gd.a_mano_jugadores)?e.gd.a_mano_jugadores:null;
 const adm=Number.isInteger(iz.jugadores_en_torneo)?iz.jugadores_en_torneo:n;
 const bar=c&&Number.isInteger(adm)?'<div class="vpaper insbar"><div class="vspread"><b>'+adm+' inscritos de '+c+' plazas</b><span>'+Math.round(adm/c*100)+' %'+(Number.isInteger(iz.lista_espera)&&iz.lista_espera?' · '+iz.lista_espera+' en espera':'')+'</span></div><span class="vfill"><i class="'+(adm>c?'full':'')+'" data-st="width:'+Math.min(100,Math.round(adm/c*100))+'%"></i></span></div>':'';
 const bajas=(Number.isInteger(bj.con_devolucion)?bj.con_devolucion:0)+(Number.isInteger(bj.sin_devolucion)?bj.sin_devolucion:0);
 const k=metric(I.ppl,'Inscritos',Number.isInteger(adm)?String(adm):ND,c?'Cupo '+c:'Cupo no registrado',Number.isInteger(adm)?'':'nd')+
  (manoJ!==null&&Number.isInteger(pj.jugadores)?metric(I.check,'Pagados',String(pj.jugadores+manoJ),pj.jugadores+' con tarjeta · '+manoJ+' a mano en GolfDirecto',''):
  metric(I.check,'Pagados con tarjeta',Number.isInteger(pj.jugadores)?String(pj.jugadores):ND,Number.isInteger(pj.reservas)?pj.reservas+' reservas en GolfDirecto':Number.isInteger(pj.jugadores)?'GolfDirecto':'Sin lectura de pagos',Number.isInteger(pj.jugadores)?'':'nd'))+
  metric(I.user,manoJ!==null?'Sin pago registrado':'Sin pago online',Number.isInteger(iz.sin_pago_online)?String(iz.sin_pago_online):ND,manoJ!==null?'Ni tarjeta ni importe a mano':'Altas manuales o invitaciones',Number.isInteger(iz.sin_pago_online)?(iz.sin_pago_online?'warn':''):'nd')+
  metric(I.clock,'Lista de espera · bajas',(Number.isInteger(iz.lista_espera)?iz.lista_espera:'—')+' · '+bajas,Number.isInteger(bj.con_devolucion)?bj.con_devolucion+' bajas con devolución':'',Number.isInteger(iz.lista_espera)?'':'nd');
 const nota=manoJ!==null?(Number.isInteger(iz.sin_pago_online)&&iz.sin_pago_online>0?'<p class="callout">'+iz.sin_pago_online+(iz.sin_pago_online===1?' jugador figura':' jugadores figuran')+' en el torneo sin pago con tarjeta ni importe apuntado a mano en GolfDirecto (invitaciones u otros).</p>':''):Number.isInteger(iz.sin_pago_online)&&iz.sin_pago_online>0?'<p class="callout">'+iz.sin_pago_online+(iz.sin_pago_online===1?' jugador figura':' jugadores figuran')+' en el torneo sin pago con tarjeta en GolfDirecto (altas manuales, invitaciones o pagos por otra vía). Los importes apuntados a mano en GolfDirecto no constan en esta lectura.</p>':'';
 const pl=plazos(e);
 const datos=info('Estado de la inscripción',iz.estado||'')+info('Precio en GolfDirecto',Number.isSafeInteger(iz.precio_cents)?eur2(iz.precio_cents/100):'')+info('Plazas libres',fNum(iz.plazas_libres))+info('Publicación de horarios',e.pubHor&&fdate(e.pubHor))+info('Inscripción en el CNG',e.inscCng===true?'Sí':e.inscCng===false?'No':'')+
  (Array.isArray(fe.juegos_secundarios)?fe.juegos_secundarios.map(j=>info(j.nombre||'Prueba asociada',(Number.isInteger(j.jugadores)?j.jugadores+' jugadores':ND)+(j.hoyos?' · '+j.hoyos+' hoyos':''))).join(''):'');
 const txt=(M.inscripciones_nota?'<div class="note2"><b>Cómo y dónde inscribirse</b><p>'+esc(M.inscripciones_nota)+'</p></div>':'')+(M.precios?'<div class="note2"><b>Precios</b><p>'+esc(M.precios)+'</p></div>':'');
 return '<div class="stats">'+k+'</div>'+bar+nota+'<div class="duo"><div class="vstack">'+ifGroup(e,'ins',0)+block('Lectura de GolfDirecto',datos||'<p class="muted">Sin datos de inscripción.</p>')+'</div><div class="vstack">'+block('Plazos',pl.map(p=>'<div class="plz'+(p[0]<TK?' past':'')+'"><time>'+esc(sd(p[0])+(p[1]?' · '+p[1]:''))+'</time><span>'+esc(p[2]+(p[3]?' · '+p[3]:''))+'</span></div>').join('')||'<p class="muted">Sin plazos registrados.</p>')+'</div></div>'+
  '<p class="cap">Fuente: GolfDirecto'+(e.sinc&&e.sinc.ultima_ok?' · leído '+esc(hace(e.sinc.ultima_ok)):'')+'. Inscritos, pagos y bajas se corrigen allí: el calendario no escribe en GolfDirecto.</p>'}
function prepTor(e){const B=operativa(e,'blocks'),pick=l=>(B.find(b=>b[0][0]===l)||['',''])[1];
 const sinDup=h=>h.replace(/<div class="infoRow"><span>(Hoyos|Salida|Barras[^<]*)<\/span><b>[^<]*<\/b><\/div>/g,'');
 const otros=[['Campo',sinDup(pick('B'))],['Caddy Master y recepción',pick('C')],['Restauración y entrega de premios',pick('E')]].filter(b=>b[1]);
 const L=links(e),tiene=k=>L.some(o=>o.keys.includes(k)||(k==='reglamento'&&o.keys.includes('reglamento_general')));
 const falt=['circular','reglamento','cartel','horarios','resultados'].filter(k=>!tiene(k)&&!(k==='resultados'&&e.b>=TK)&&!(k==='horarios'&&dd(TK,e.a)>7));
 const otrosDoc=L.filter(o=>!['circular','reglamento','reglamento_general','cartel','microsite','horarios','resultados'].some(k=>o.keys.includes(k)));
 const docx=(falt.length&&(edE(e)||ECO)?'<p class="pndline">Faltan para esta fase: '+esc(falt.map(k=>(LN[k]||k).toLowerCase()).join(', '))+'.</p>':'')+(otrosDoc.length?'<p class="eyebrow">Otros enlaces</p>'+otrosDoc.map(linkRow).join(''):'');
 return ((edE(e)||ECO)?tarTor(e):'')+'<div class="duo"><div class="vstack">'+ifGroup(e,'op',0)+'</div><div class="vstack">'+ifGroup(e,'op',1,docx)+'</div></div>'+prepGrid(e)+
  (otros.length?'<div class="duo"><div class="vstack">'+otros.filter((b,i)=>i%2===0).map(b=>block(b[0],b[1])).join('')+'</div><div class="vstack">'+otros.filter((b,i)=>i%2===1).map(b=>block(b[0],b[1])).join('')+'</div></div>':'')+impactoHtml(e)+(edE(e)?ifGroup(e,'op',3,pick('F')?'<div class="ifro">'+pick('F')+'</div>':''):'')}
function cieTor(e){const h=cieHtml(e),b=h.indexOf('</div><div class="vstack">');
 return h.slice(0,b+6)+'<div class="vstack">'+ifGroup(e,'cie',0)+((DIR||ECO)?ifGroup(e,'cie',1,docsCierreHtml(e)):'')+(edE(e)?'<button type="button" class="btn sm ghost" data-ned="'+esc(e.id)+'">'+I.copy+'Crear la próxima edición</button>':'')+'</div></div>'+((DIR||ECO)?hisHtml(e):'')}
function finanzasEv(e){const x=e.eco,I0=sum(x.i),G0=sum(x.g),R=I0-G0,s=ecoState(e),pre=x.hasPres,conf=sum(x.i)||sum(x.g),conc=!!(e.cerr||(e.gd&&e.gd.finance_validated));
 const ln=a=>a.map(l=>'<div class="ln"><div>'+esc(l[0])+'<small>'+esc(l[1])+'</small></div><b>'+eur2(l[2])+'</b>'+(!l[3]?'<span class="auto">'+(l[4]?'a mano':'auto')+'</span>':ECOED?'<button type="button" data-del="'+esc(l[3])+'" aria-label="Quitar '+esc(l[0])+'">'+I.x+'</button>':'<span></span>')+'</div>').join('')||'<p class="muted">Nada apuntado.</p>';
 const dup=x.i.some(l=>!l[3])&&x.i.some(l=>l[3]&&/inscrip/i.test(l[0]));
 const V=v=>x.trk?eur(v):ND;const kp=metric('','Ingresos',V(I0),x.i.length?x.i.length+(x.i.length===1?' línea':' líneas'):'Sin ingresos','')+metric('','Gastos',V(G0),x.g.length?x.g.length+(x.g.length===1?' apunte':' apuntes'):'Sin gastos anotados','')+metric('',e.cerr?'Resultado':'Resultado provisional',V(R),pre?'Presupuesto '+eur(x.pres.i-x.pres.g):'Sin presupuesto',!x.trk?'nd':R<0?'warn':'');
 const paso=(on,t,sub)=>'<li class="'+(on?'on':'')+'"><i>'+(on?I.check:'')+'</i><b>'+esc(t)+'</b><small>'+esc(sub)+'</small></li>';
 const estado='<div class="ecoSt '+s[1]+'"><p><b>'+esc(s[0])+'</b></p><ol class="steps">'+paso(pre,'Previsto',pre?'Presupuesto registrado':'Sin presupuesto')+paso(conf,'Confirmado',conf?'Apuntes y GolfDirecto':'Sin importes')+paso(conc,'Conciliado',e.cerr?'Cuenta cerrada':e.gd&&e.gd.finance_validated?'Validado por Finanzas':'Pendiente de Finanzas')+'</ol></div>';
 const fila=(t,p,r,inv)=>{const d=r-p;return '<tr><th scope="row">'+esc(t)+'</th><td>'+eur(p)+'</td><td>'+eur(r)+'</td><td class="'+((inv?-d:d)<0?'dw':'up')+'">'+(d>=0?'+':'')+eur(d)+'</td></tr>'};
 const presu=pre?'<table class="cmp"><thead><tr><th></th><th scope="col">Previsto</th><th scope="col">Real</th><th scope="col">Diferencia</th></tr></thead><tbody>'+fila('Ingresos',x.pres.i,I0)+fila('Gastos',x.pres.g,G0,1)+fila('Resultado',x.pres.i-x.pres.g,R)+'</tbody></table>'+(e.a>TK?'<p class="cap">Evento no celebrado: la diferencia es provisional.</p>':''):'<p class="muted">Sin presupuesto registrado.</p>';
 const iz=(e.fe||{}).inscripciones||{};
 const gd=e.gd?'<div class="chips">'+[(e.gd.vivo?'Lectura automática':e.gd.coverage==='partial'?'Captura parcial':'Captura')+(e.gd.captured?(e.gd.vivo?' · '+hace(e.gd.captured):' del '+sd(String(e.gd.captured).slice(0,10))):''),Number.isInteger(e.gd.paid_operations)?e.gd.paid_operations+' operaciones':'',e.gd.is_final_balance?'Liquidación definitiva':'Liquidación no definitiva',e.gd.vat==='unknown'||!e.gd.vat?'IVA sin confirmar':'IVA: '+e.gd.vat,e.gd.finance_validated?'Validado por Finanzas':'Sin validar por Finanzas'].filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><p class="cap">'+(Number.isSafeInteger(e.gd.a_mano_cents)?'Tarjeta '+eur2((e.gd.tarjeta_neto_cents||0)/100)+' + a mano '+eur2(e.gd.a_mano_cents/100)+' ('+e.gd.a_mano_jugadores+' jugadores, importe apuntado en la lista de jugadores de GolfDirecto). No incluye invitaciones ni cobros no apuntados en GolfDirecto.':'Solo cobros con tarjeta en la inscripción online de GolfDirecto.'+(Number.isInteger(iz.sin_pago_online)&&iz.sin_pago_online>0?' No incluye a los '+iz.sin_pago_online+' jugadores sin pago online: si han pagado por otra vía (comprobado en GolfManager), corrige la cifra en «Editar economía».':' No incluye altas manuales ni cobros fuera de GolfDirecto.'))+'</p>':'';
 return '<div class="stats eco3">'+kp+'</div>'+estado+
 '<div class="duo"><div class="vstack">'+block('Ingresos',ln(x.i))+block('Gastos',ln(x.g)+(x.g.length?'':'<p class="callout">Sin gastos anotados: eso no demuestra que el evento no tenga costes.</p>'))+
 (ECOED?block('Añadir apunte','<form class="add" id="gF"><select id="gK" aria-label="Tipo de apunte"><option value="g">Gasto</option><option value="i">Ingreso</option></select><input id="gI" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Importe en euros" aria-label="Importe"><input id="gC" type="text" maxlength="80" list="dlCon" placeholder="Concepto: premios, catering…" aria-label="Concepto"><button type="submit">Apuntar</button></form><p class="msg" id="gMsg" role="alert"></p><datalist id="dlCon">'+CONC.map(v=>'<option value="'+esc(v)+'">').join('')+'</datalist>'):'')+'</div><div class="vstack">'+
 block('Presupuesto frente a real',presu)+(e.t==='torneo'?ifGroup(e,'fin',0,'<p class="cap">Lo que ha generado el torneo en total: tarjeta en GolfDirecto más lo cobrado por otras vías (comprobado en GolfManager). Manda sobre GolfDirecto; vacío = cifra de GolfDirecto.</p>'+(edE(e)?'<button type="button" class="btn sm ghost" data-sec="fin">Modalidad, jugadores y presupuesto '+I.r+'</button>':'')):'')+(gd?block('Cobros de GolfDirecto',gd):'')+(dup?'<p class="callout warn">Hay ingresos automáticos de GolfDirecto y un apunte manual de inscripciones: revisa que no estén duplicados.</p>':'')+
 (ECOED&&edE(e)&&e.t!=='rest'&&e.t!=='torneo'?'<button type="button" class="key" data-ges="'+esc(e.id)+'">Presupuesto y cierre '+I.r+'</button>':'')+'</div></div>'+
 '<div class="fine">Control de gestión, sin IVA y por fecha del evento. Un importe que no consta se muestra como «'+ND+'», nunca como cero, y los cobros nunca se calculan como inscritos × precio. La contabilidad oficial corresponde a Finanzas.</div>'}
function finHtml(e){return finanzasEv(e)}
function formSec(e,k){k=secDe(e,k);if(!GSPEC[k])k='res';const nom=(SEC_T.find(x=>x[0]===k)||['','Ficha'])[1];
 const ok=s=>(DIR||!/^notas$/.test(s[0]))&&(ECO||!/^cobros/.test(s[0]));
 const nota=k==='res'?(e.fuente==='calendario'?'<p class="cap">Torneo creado en el calendario: nombre, fechas y estado son suyos y ninguna sincronización los cambia.</p>':'<p class="cap">Vacío = lo que diga la hoja TORNEOS («'+esc(e.hojaOrig)+'», '+esc(e.hojaA===e.hojaB?sd(e.hojaA):sd(e.hojaA)+' – '+sd(e.hojaB))+'). Lo que escribas manda sobre la hoja y conserva el identificador.</p>'):k==='ins'?'<p class="cap">Inscritos, pagos, bajas y lista de espera son lectura de GolfDirecto: se corrigen allí.</p>':k==='fin'?'<p class="cap">Vacío = se usa lo que lee GolfDirecto. Si lo rellenas (por ejemplo, con los pagos comprobados en GolfManager), la ficha y Finanzas usan tu cifra y muestran la de GolfDirecto al lado.</p>':'';
 const grupos=GSPEC[k].map(([t,f],i)=>{const L=f().filter(ok);if(!L.length)return '';
  const extra=k==='op'&&t==='Estado general de preparación'?'<p class="cap">Preparación por apartados (declarado por Dirección). Vacío = sin evaluar; lo comprobado automáticamente manda y se ve aparte.</p><div class="fgrid">'+PREP.map(([pk,n])=>selKV('tPx_'+pk,n,[['','Sin evaluar'],['completado','Completado'],['pendiente','Pendiente'],['en_riesgo','En riesgo'],['no_aplica','No aplicable']],((e.man||{}).prep||{})[pk]||'')).join('')+'</div>':'';
  const cap=k==='res'&&i===1&&capacidad(e)?'<p class="cap">Capacidad calculada ahora: '+esc(capacidad(e).txt)+' = '+capacidad(e).cap+' jugadores.</p>':'';
  return '<div class="block"><h3>'+esc(t)+'</h3>'+(i===0?nota:'')+'<div class="fgrid">'+L.map(s=>campoHtml(e,s)).join('')+'</div>'+cap+extra+'</div>'}).join('');
 const gc=ECOED&&(k==='fin'||k==='res')?gesCampos(e):'';
 const tabs=secsDe(e);
 const bar=x=>'<div class="editbar'+(x?' bot':'')+'"><span>'+(x?'':'<b>Editando · '+esc(nom)+'</b><small>Vacío = dato automático (en gris). Lo que escribas manda sobre la hoja y GolfDirecto.</small>')+'</span><button type="button" class="btn" data-back>Cancelar</button><button class="btn pri" type="submit">Guardar</button></div>';
 return '<form class="frm" id="fSec" novalidate>'+fHead(e,1)+'<div class="tabs2 off" aria-hidden="true">'+tabs.map(([kk,n])=>'<span class="'+(kk===k?'on':'')+'">'+esc(n)+'</span>').join('')+'</div>'+bar(0)+'<div class="inside">'+grupos+(FLD(k).some(s=>F16.has(s[0]))&&!capF()?'<p class="cap">Los campos marcados V16: '+esc(SIN16)+'</p>':'')+(gc?'<div class="block"><h3>Cuenta del torneo</h3>'+gc+'</div>':'')+
  '<div id="conflicts" aria-live="polite"></div><p class="msg" id="fMsg" role="alert"></p>'+bar(1)+'</div></form>'}

function tarTor(e){const L=tareasDe(e),puede=edE(e)&&capF();
 const fila3=(t,i)=>'<div class="tarea'+(t.h?' done':t.v&&t.v<TK?' late':'')+'"><button type="button" class="tck" data-tdone="'+i+'" aria-pressed="'+!!t.h+'" aria-label="'+(t.h?'Marcar como pendiente':'Marcar como hecha')+': '+esc(t.t)+'"'+(puede?'':' disabled')+'>'+(t.h?I.check:'')+'</button><span><b>'+esc(t.t)+'</b><small>'+esc([t.a,t.v?'vence '+sd(t.v)+(t.v<TK&&!t.h?' (vencida)':''):'sin fecha',t.h&&t.at?'hecha '+hace(t.at):''].filter(Boolean).join(' · '))+'</small></span></div>';
 const hechas=L.filter(t=>t.h).length;
 return '<div class="block"><div class="vspread"><h3>Tareas · '+hechas+' de '+L.length+' hechas</h3>'+(puede?'<button type="button" class="btn sm" data-tform="'+esc(e.id)+'">'+I.edit+'Editar tareas</button>':'')+'</div>'+(L.length?'<div class="tgrid">'+L.map(fila3).join('')+'</div>':'<p class="muted">Sin tareas registradas.</p>')+'</div>'}
function prepGrid(e){const P=prepEstado(e),c=s=>P.filter(x=>x.s===s).length;
 const res=[['completado','completados'],['pendiente','pendientes'],['en_riesgo','en riesgo'],['sin_evaluar','sin evaluar'],['no_aplica','no aplicables']].filter(([k])=>c(k)).map(([k,t])=>'<span class="'+PEST[k][1]+'">'+c(k)+' '+t+'</span>').join('');
 return '<div class="block"><h3>Preparación por apartados</h3><div class="chips pc">'+res+'</div><div class="pgrid">'+P.map(x=>{const pk=(PREP.find(p=>p[1]===x.n)||[''])[0],cur=((e.man||{}).prep||{})[pk]||'';
  if(st.iprep===pk&&pk)return '<div class="pitem edit"><span><b>'+esc(x.n)+'</b><small>'+esc(x.f)+'</small></span><select id="ipSel" aria-label="Estado de '+esc(x.n)+'">'+[['','Sin evaluar'],['completado','Completado'],['pendiente','Pendiente'],['en_riesgo','En riesgo'],['no_aplica','No aplicable']].map(([a,b])=>opt(a,b,a===cur)).join('')+'</select></div>';
  const ed=edE(e)&&capF()&&pk;return '<'+(ed?'button type="button" data-iprep="'+pk+'"':'div')+' class="pitem '+PEST[x.s][1]+'" title="'+esc(x.f)+'"><i></i><span><b>'+esc(x.n)+'</b><small>'+esc(x.f)+'</small></span><em>'+esc(PEST[x.s][0])+'</em></'+(ed?'button':'div')+'>'}).join('')+'</div><p class="cap">Completado solo con evidencia (Agente de Torneos, documentos enlazados, GolfDirecto, cuenta cerrada) o declarado por Dirección.'+(e.fuente==='calendario'?' Torneo creado en el calendario: el Agente de Torneos todavía no lo evalúa.':'')+'</p></div>'}


/* ---------- V16.3 · edición en línea: clic en el dato, se edita ahí mismo y se guarda solo ---------- */
const IFSIEMPRE=new Set(['oficina','oficina_horario','organizador','responsable','salida_hora','salida_tipo','cupo','precio_cents','apertura','cierre','personal','personal_n','arbitros','url_circular','url_reglamento','url_horarios','cobros_cents','participacion_final','eval_decision']);
const ifSpec=(e,k)=>{for(const g of Object.keys(GSPEC)){const s=FLD(g).find(x=>x[0]===k);if(s)return [g,s]}return null};
function ifTxt(e,s,v){const [k,,kind,o1]=s;if(v==='')return '';
 if(kind==='eur')return eur2(+v);if(kind==='sel'){const o=(o1||[]).find(x=>String(x[0])===String(v));return o?o[1]:v}
 if(kind==='bool')return v==='si'?'Sí':'No';if(kind==='date')return fdate(v);if(kind==='dt')return fdate(v.slice(0,10))+(v.length>10?' · '+v.slice(11,16):'');
 if(kind==='int'&&k==='intervalo')return v+' min';if(kind==='url')return v.replace(/^https:\/\/(www\.)?/,'').slice(0,48);return v}
function ifRow(e,s){const [k,lab,kind]=s,v=valDe(e,k),au=autoDe(e,k),off=F16.has(k)&&!capF(),ed=edE(e)&&!off&&!(e.hist&&e.src!=='evento');
 if(st.ied&&st.ied.id===e.id&&st.ied.k===k)return ifEdit(e,s);
 const t=ifTxt(e,s,v),ta=t?'':ifTxt(e,s,au);
 const val=t?'<span class="ifv'+(kind==='a'?' long':kind==='url'?' url':'')+'">'+esc(t)+'</span>':ta?'<span class="ifv auto">'+esc(ta)+'<em>automático</em></span>':'<span class="ifv none">'+(ed?'Añadir':'—')+'</span>';
 const link=kind==='url'&&(v||au)?'<a class="ifa" href="'+esc(v||au)+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir '+esc(lab)+'">'+I.up+'</a>':'';
 const und=st.ifu&&st.ifu.id===e.id&&st.ifu.k===k&&Date.now()<st.ifu.until?'<button type="button" class="ifundo" data-ifundo="'+esc(k)+'">Deshacer</button>':'';
 return '<div class="ifr'+(kind==='a'?' long':'')+'">'+(ed?'<button type="button" class="ifb" data-if="'+esc(k)+'" aria-label="Editar '+esc(lab)+'">':'<div class="ifb ro">')+'<span class="ifl">'+esc(lab)+'</span>'+val+(ed?'<i class="ifp" aria-hidden="true">'+I.edit+'</i></button>':'</div>')+link+und+'</div>'}
function ifEdit(e,s){const [k,lab,kind]=s;let h=campoHtml(e,s);
 if(e.fuente==='calendario'&&['res'].includes(ifSpec(e,k)[0]))['nombre','fecha_inicio','fecha_fin'].filter(x=>x!==k).forEach(x=>h+='<input type="hidden" id="s_'+x+'" value="'+esc(valDe(e,x))+'">');
 return '<form class="ifr ed" id="fIf" data-ifk="'+esc(k)+'" novalidate>'+h+'<div class="ifacts"><span class="msg" id="fMsg" role="alert"></span><small>'+(kind==='a'?'Ctrl+Intro guarda':'Intro guarda')+' · Esc cancela</small><button type="button" class="btn" data-ifx>Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>'}
function ifGroup(e,k,i,extra){const g=GSPEC[k][i];const L=g[1]().filter(s=>(DIR||!/^notas$/.test(s[0]))&&(ECO||!/^cobros/.test(s[0])));if(!L.length&&!extra)return '';
 const gk=k+i,abierto=st.ifall&&st.ifall.has(gk),lleno=s=>IFSIEMPRE.has(s[0])||valDe(e,s[0])!==''||autoDe(e,s[0])!==''||(st.ied&&st.ied.k===s[0]);
 const A=L.filter(lleno),V=L.filter(s=>!lleno(s));
 const vis=abierto||A.length===0&&V.length<=4?L:A;const resto=L.length-vis.length;
 return '<div class="block ifg"><h3>'+esc(g[0])+'</h3>'+vis.map(s=>ifRow(e,s)).join('')+(resto&&edE(e)?'<button type="button" class="ifmore" data-ifall="'+gk+'">'+I.plus+'<span>Más datos <small>('+resto+')</small></span></button>':'')+(!vis.length&&!edE(e)?'<p class="muted">Sin datos.</p>':'')+(abierto&&V.length&&edE(e)?'<button type="button" class="ifmore less" data-ifall="'+gk+'">Ocultar los vacíos</button>':'')+(extra||'')+'</div>'}
async function saveIf(k,prevVal){const e=E.find(x=>x.id===st.sel);if(!e)return;const sp=ifSpec(e,k);if(!sp)return;const m=$('fMsg');
 const before=valDe(e,k);let C,err;
 if(prevVal!==undefined){const box=document.createElement('div');box.hidden=true;box.innerHTML=campoHtml(e,sp[1]);document.body.appendChild(box);const n=$('s_'+k);if(n)n.value=prevVal;
  if(e.fuente==='calendario'&&sp[0]==='res')['nombre','fecha_inicio','fecha_fin'].filter(x=>x!==k).forEach(x=>{const h=document.createElement('input');h.id='s_'+x;h.value=valDe(e,x);box.appendChild(h)});
  ({C,err}=leeSec(e,sp[0]));box.remove()}
 else ({C,err}=leeSec(e,sp[0]));
 if(err){if(m)m.textContent=err;else{st.toast=err;draw()}return}
 const igual=JSON.stringify(C[k]??null)===JSON.stringify((e.man||{})[k]??null)&&!(e.fuente==='calendario'&&['nombre','fecha_inicio','fecha_fin'].includes(k)&&String(C[k]||'')!==before);
 if(igual){st.ied=null;return dlgRefresh()}
 const ok=await write(sb=>sb.rpc('tor_editar',{p_id:e.ref,p_campos:C,p_rev:e.manRev||0}),prevVal!==undefined&&!st.ifdirecto?'Deshecho: '+sp[1][1].toLowerCase():'Guardado: '+sp[1][1].toLowerCase());
 if(ok){st.ied=null;st.ifu=prevVal!==undefined?null:{id:e.id,k,prev:before,until:Date.now()+12000};dlgRefresh();if(st.ifu)setTimeout(()=>{if(st.ifu&&Date.now()>=st.ifu.until){st.ifu=null;dlgRefresh()}},12500)}}
async function savePrep(pk,v){const e=E.find(x=>x.id===st.sel);if(!e)return;const C=Object.assign({},e.man||{}),PX=Object.assign({},(e.man||{}).prep||{});if(v)PX[pk]=v;else delete PX[pk];delete C.prep;if(Object.keys(PX).length)C.prep=PX;
 const ok=await write(sb=>sb.rpc('tor_editar',{p_id:e.ref,p_campos:C,p_rev:e.manRev||0}),'Guardado: '+((PREP.find(x=>x[0]===pk)||['',pk])[1]).toLowerCase());if(ok){st.iprep=null;dlgRefresh()}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-if],[data-ifx],[data-ifundo],[data-iprep],[data-ifall],[data-facpropio]');if(!b||!b.closest('#ficha'))return;  if(b.hasAttribute('data-facpropio')){if(!edSel())return;st.ifdirecto=true;Promise.resolve(saveIf('factura_estado','No hace falta')).finally(()=>{st.ifdirecto=false});return}
 if(b.dataset.if!==undefined){if(!edSel())return;st.ied={id:st.sel,k:b.dataset.if};st.iprep=null;dlgRefresh();const n=$('s_'+b.dataset.if);if(n){n.focus();if(n.select&&n.tagName==='INPUT'&&n.type==='text')n.select()}return}
 if(b.dataset.ifall){st.ifall=st.ifall||new Set();const g=b.dataset.ifall;st.ifall.has(g)?st.ifall.delete(g):st.ifall.add(g);return dlgRefresh()}
 if(b.hasAttribute('data-ifx')){st.ied=null;return dlgRefresh()}
 if(b.dataset.ifundo){const u=st.ifu;if(u&&u.k===b.dataset.ifundo){st.ifu=null;saveIf(u.k,u.prev)}return}
 if(b.dataset.iprep){if(!edSel()||!capF())return;st.iprep=b.dataset.iprep;st.ied=null;dlgRefresh();const n=$('ipSel');if(n)n.focus()}});
document.addEventListener('submit',ev=>{if(ev.target.id!=='fIf')return;ev.preventDefault();if(edSel())saveIf(ev.target.dataset.ifk)});
document.addEventListener('change',ev=>{if(ev.target.id==='ipSel'&&st.iprep){const pk=st.iprep;savePrep(pk,ev.target.value)}});
document.addEventListener('keydown',ev=>{const f=ev.target.closest&&ev.target.closest('#fIf');if(f){if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();st.ied=null;dlgRefresh();const b=document.querySelector('#ficha [data-if="'+f.dataset.ifk+'"]');if(b)b.focus()}else if(ev.key==='Enter'&&ev.target.tagName==='TEXTAREA'&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault();saveIf(f.dataset.ifk)}return}
 if(ev.target.id==='ipSel'&&ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();st.iprep=null;dlgRefresh()}},true);

/* Qué se puede editar en cada apartado */
function secEditable(e,k){if(!edE(e)||e.hist&&e.src!=='evento')return false;if(e.t==='torneo')return false;return ['res','grp','op','fin'].includes(k)}

function fichaHtml(){
 if(st.form){const f=st.form,e=f.id?E.find(x=>x.id===f.id):null;
  if(f.kind==='sync')return formSync();
  if(f.kind==='avrev')return formAvRev();
  if(f.kind==='mover'&&e)return formMover(e);
  if(f.kind==='sec'&&e)return e.t==='torneo'?formSec(e,f.sec):formEvento(e,true);
  if(f.kind==='tareas'&&e)return formTareas(e);
  if(f.kind==='dup'&&e)return formDup(e);if(f.kind==='ges'&&e)return e.t==='torneo'?formSec(e,'res'):formEvento(e,true);if(f.kind==='nuevo')return f.tipo==='torneo'?formNuevoTorneo():formEvento(null);return formEvento(e)}
 if(st.day&&!st.sel){const es=on(st.day);return '<div class="smallDlg">'+closeB+'<p class="eyebrow">'+nombreN(es.length,es.every(e=>e.t==='torneo'))+'</p><h2 id="fichaTit">'+esc(wd(st.day).replace(/^./,c=>c.toUpperCase()))+'</h2><div class="list">'+es.map(e=>item(e,st.day)).join('')+'</div>'+(st.tab==='cal'&&st.v!=='dia'?'<button type="button" class="jump" data-goday="'+st.day+'">Ver el día '+I.r+'</button>':'')+'</div>'}
 const e=E.find(x=>x.id===st.sel);if(!e)return '<div class="smallDlg">'+closeB+'<h2 id="fichaTit">Evento no disponible</h2><p class="muted">Puede haberse borrado o ya no estar visible con tu usuario.</p></div>';
 if(st.ft==='prep')st.ft='tar';st.ft=secOk(e,st.ft);
 const tabs=secsDe(e),s=estado(e),AV0=avisosDe(e);
 const sub=(e.a===e.b?wd(e.a):'Del '+wd(e.a)+' al '+wd(e.b))+(e.h?' · '+horaTxt(e):'')+' · '+tipoTxt(e);
 const cnt=k=>AV0.filter(x=>!x.rv&&(secDe(e,x.sec)===k||(!tabs.some(t=>t[0]===secDe(e,x.sec))&&k==='res'))&&x.n<=1).length;
 const acts=edE(e)?'<div class="acts">'+(secEditable(e,st.ft)?'<button type="button" class="btn pri" data-sec="'+st.ft+'">'+I.edit+'Editar '+esc((tabs.find(t=>t[0]===st.ft)||['','ficha'])[1].toLowerCase())+'</button>':'')+(e.hist?'':'<button type="button" class="btn" data-mover="'+esc(e.id)+'">'+I.move+'Reprogramar</button>')+'<button type="button" class="btn" data-dup="'+esc(e.id)+'">'+I.copy+'Duplicar</button>'+(e.t==='torneo'?'<button type="button" class="btn" data-ned="'+esc(e.id)+'">Nueva edición</button>':'')+(e.can?'<button type="button" class="btn" data-rec="'+esc(e.id)+'">Recuperar</button>':'<button type="button" class="btn dng" data-can="'+esc(e.id)+'">Cancelar</button>')+'<button type="button" class="btn icon" data-ics1="'+esc(e.id)+'" aria-label="Añadir a mi calendario (.ics)" title="Añadir a mi calendario (.ics)">'+I.cal+'</button></div>':'<div class="acts"><button type="button" class="btn" data-ics1="'+esc(e.id)+'">'+I.cal+'Añadir a mi calendario</button></div>';
 const avs=AV0.filter(x=>secDe(e,x.sec)===st.ft||(st.ft==='res'&&!tabs.some(t=>t[0]===secDe(e,x.sec))));
 return '<div class="modalhead"'+sty(e)+'>'+(st.day?'<button type="button" class="back" data-dia aria-label="Volver a los eventos del '+esc(sd(st.day))+'">'+I.l+'</button>':'')+'<div class="bigday"><span>'+MAB(e.a)+'</span><b>'+(+e.a.slice(8,10))+'</b></div><div class="intro"><h2 id="fichaTit">'+esc(e.short)+'</h2><div class="subline">'+esc(sub.replace(/^./,c=>c.toUpperCase()))+'</div></div><span class="badge '+s[1]+'">'+esc(s[0])+'</span>'+closeB+'</div>'+
 '<div class="tabs2" role="tablist" aria-label="Apartados de la ficha">'+tabs.map(([k,n])=>{const c=cnt(k);return '<button type="button" role="tab" data-ft="'+k+'" class="'+(st.ft===k?'on':'')+'" aria-selected="'+(st.ft===k)+'">'+n+(c?' <em class="tcount" aria-label="'+c+(c===1?' aviso':' avisos')+'">'+c+'</em>':'')+'</button>'}).join('')+'</div>'+acts+
 '<div class="inside" role="tabpanel">'+avs.map(z=>z.rv?'<div class="vissue rv"><em>'+esc(REVEST[z.rv.estado]||'Revisado')+'</em> '+esc(z.txt)+'<small>'+esc((z.rv.por||'Dirección')+' · '+fmtM(z.rv.at)+' · '+(z.rv.nota||''))+'</small>'+(DIR&&capA()?'<button type="button" class="btn sm" data-avreab="'+esc(z.k)+'">Reabrir</button>':'')+'</div>':'<div class="vissue n'+z.n+'"><em>'+NIV[z.n]+'</em> '+esc(z.txt)+(DIR&&capA()&&z.n<=1?'<button type="button" class="btn sm" data-avrev="'+esc(z.k)+'">'+I.check+'Revisar</button>':'')+'</div>').join('')+secHtml(e,st.ft)+'</div>'}

/* ---------- V16 · editar un apartado del torneo: solo cambia lo de ese apartado; el resto de correcciones manuales se conserva ---------- */
function campoHtml(e,s){const [k,lab,kind,o1,o2]=s,id='s_'+k,v=valDe(e,k),au=autoDe(e,k),off=F16.has(k)&&!capF(),dis=off?' disabled':'';
 const ph=au?' placeholder="'+esc(au)+'"':'';let h;
 if(kind==='a')h='<textarea id="'+id+'" rows="2" maxlength="2000"'+ph+dis+'>'+esc(v)+'</textarea>';
 else if(kind==='sel'||kind==='bool'){const ops=kind==='bool'?[['si','Sí'],['no','No']]:o1;h='<select id="'+id+'"'+dis+'>'+(k==='estado_plan'&&e.fuente==='calendario'?'':opt('',au?'Automático: '+au:'Sin indicar',v===''))+ops.map(([a,b])=>opt(a,b,v===a)).join('')+'</select>'}
 else{const ty={t:'type="text" maxlength="200"',time:'type="time"',date:'type="date"',dt:'type="datetime-local"',int:'type="number" step="1" inputmode="numeric" min="'+o1+'" max="'+o2+'"',eur:'type="number" min="0" step="0.01" inputmode="decimal"',url:'type="url" maxlength="500"'}[kind];h=inp(id,kind==='dt'?v.slice(0,16):v,ty+ph+dis)}
 return fld(esc(lab)+(off?' <small class="nd16">V16</small>':''),h,kind==='a'?'wide':'')}
function leeSec(e,k){k=secDe(e,k);const C=Object.assign({},e.man||{}),L=FLD(k);let err='';
 if(e.fuente==='calendario'&&k==='res'){delete C.nombre;delete C.fecha_inicio;delete C.fecha_fin}
 L.forEach(([key,lab,kind,o1,o2])=>{if(F16.has(key)&&!capF())return;const n=$('s_'+key);if(!n)return;const v=n.value.trim();delete C[key];if(v===''||(kind==='url'&&v==='https://'))return;
  if(kind==='time'){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))err='Revisa la hora: '+lab.toLowerCase()+'.';else C[key]=v}
  else if(kind==='date'){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))err='Revisa la fecha: '+lab.toLowerCase()+'.';else C[key]=v}
  else if(kind==='dt'){if(!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(v))err='Revisa la fecha: '+lab.toLowerCase()+'.';else C[key]=v.slice(0,16)}
  else if(kind==='int'){const x=+v;if(!Number.isInteger(x)||x<o1||x>o2)err=lab+': número entero entre '+o1+' y '+o2+'.';else C[key]=x}
  else if(kind==='eur'){const c=centsOf(v);if(Number.isNaN(c)||c===null)err=lab+': tiene que ser un número positivo.';else C[key]=c}
  else if(kind==='url'){if(!/^https:\/\/[^\s<>"']+$/.test(v))err='Los enlaces tienen que empezar por https://';else C[key]=v}
  else if(kind==='bool')C[key]=v==='si';
  else if(key==='hoyos')C[key]=+v;
  else C[key]=v});
 if($('tPx_'+PREP[0][0])){const PX={};PREP.forEach(([pk])=>{const v=val('tPx_'+pk);if(v)PX[pk]=v});delete C.prep;if(Object.keys(PX).length)C.prep=PX}
 if(e.fuente==='calendario'&&k==='res'&&!C.nombre)err='El nombre no puede quedar vacío en un torneo creado en el calendario.';
 if(C.nombre&&C.nombre.length<2)err='El nombre necesita al menos 2 caracteres.';
 if(e.fuente!=='calendario'&&k==='res'){if(C.fecha_inicio&&!C.fecha_fin)C.fecha_fin=addD(C.fecha_inicio,dd(e.hojaA,e.hojaB));if(C.fecha_fin&&!C.fecha_inicio)C.fecha_inicio=e.hojaA}
 if(C.fecha_inicio&&C.fecha_fin&&C.fecha_fin<C.fecha_inicio)err='El último día es anterior al primero.';
 const h1=C.salida_hora||null;if(h1&&C.ultima_salida&&C.ultima_salida<h1)err='La última salida es anterior a la primera.';
 if(C.fin_ocupacion&&(C.ultima_salida||h1)&&C.fin_ocupacion<=(C.ultima_salida||h1))err='El fin de ocupación tiene que ser posterior a las salidas.';
 if(C.apertura&&C.cierre&&C.cierre<=C.apertura)err='El cierre de inscripciones tiene que ser posterior a la apertura.';
 if(C.salida_tipo==='Por los tees 1 y 10'&&C.hoyos===9)err='Con 9 hoyos no se sale por los tees 1 y 10.';
 if(Number.isInteger(C.personal_asig)&&Number.isInteger(C.personal_n)&&C.personal_asig>C.personal_n&&!err)C.personal_asig=C.personal_asig; // permitido: más personal del necesario
 if(!capF())F16.forEach(x=>delete C[x]);
 return{C,err}}
async function saveSec(){const f=st.form,e=E.find(x=>x.id===f.id);if(!e)return;const m=$('fMsg');const {C,err}=leeSec(e,f.sec);if(err)return m.textContent=err;
 const row=$('gPi')&&gesTocado()?gesFila(e):undefined;if(row===null)return;
 const igual=JSON.stringify(Object.keys(C).sort().map(k=>[k,C[k]]))===JSON.stringify(Object.keys(e.man||{}).filter(k=>!(e.fuente==='calendario'&&['nombre','fecha_inicio','fecha_fin'].includes(k))).sort().map(k=>[k,e.man[k]]));
 if(igual&&!row&&!(e.fuente==='calendario'&&f.sec==='res'))return m.textContent='No has cambiado nada.';
 const ok=await write(async sb=>{let r=null;if(!igual||(e.fuente==='calendario'&&f.sec==='res')){r=await sb.rpc('tor_editar',{p_id:e.ref,p_campos:C,p_rev:e.manRev||0});if(r&&r.error){if(r.error.code==='40001')r.error.message='Alguien ha cambiado la ficha mientras la editabas. Vuelve a abrirla.';if(r.error.code==='22023'&&/no editable/.test(r.error.message||''))r.error.message='Este dato necesita la migración V16 de Supabase.';return r}}
  if(!row)return r;return sb.from('eventos_cuentas').upsert(row,{onConflict:'origen,ref'}).select('ref')},'Guardado: '+((SEC_T.find(x=>x[0]===f.sec)||['','ficha'])[1]).toLowerCase());
 if(ok){const sec=f.sec;st.form=null;st.sel=e.id;st.ft=sec;if(E.find(x=>x.id===e.id))dlgOpen();else dlgClose()}}

/* ---------- V16 · tareas (torneos en ficha_manual.campos.tareas; eventos en eventos_cng.detalle.tareas) ---------- */
const uid=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)};
function formTareas(e){const f=st.form;if(!f.L)f.L=JSON.parse(JSON.stringify(tareasDe(e)));
 const row=(t,i)=>'<div class="trow"><label class="chk"><input type="checkbox" id="tt'+i+'h"'+(t.h?' checked':'')+' aria-label="Hecha"></label>'+inp('tt'+i+'t',t.t,'type="text" maxlength="200" aria-label="Tarea"')+inp('tt'+i+'a',t.a,'type="text" maxlength="80" placeholder="Responsable o área" aria-label="Responsable"')+inp('tt'+i+'v',t.v,'type="date" aria-label="Vence"')+'<button type="button" class="btn icon" data-trm="'+i+'" aria-label="Quitar la tarea">'+I.x+'</button></div>';
 const sug=e.t==='torneo'?['Circular publicada','Torneo creado en GolfDirecto','Bloqueos en GolfManager','Horarios publicados','Tarjetas impresas','Premios comprados','Instrucciones a Caddy Master','Cierre económico']:e.t==='grupo'?['Confirmar salidas con la agencia','Reservar buggies','Menú del restaurante','Factura a la agencia']:['Confirmar con el responsable'];
 return '<form class="frm" id="fTa" novalidate><div class="modalhead slim"><button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button><div class="intro"><p class="cap">'+esc(e.short)+'</p><h2 id="fichaTit">Tareas</h2><div class="subline">Responsable, vencimiento y estado. Una tarea vencida sale en Avisos.</div></div>'+closeB+'</div><div class="inside"><div class="block">'+
  (f.L.length?f.L.map(row).join(''):'<p class="muted">Sin tareas.</p>')+'<p class="eyebrow">Añadir</p><div class="trow add">'+inp('tNt','','type="text" maxlength="200" list="dlTar" placeholder="Nueva tarea" aria-label="Nueva tarea"')+inp('tNa','','type="text" maxlength="80" placeholder="Responsable o área" aria-label="Responsable"')+inp('tNv','','type="date" aria-label="Vence"')+'<button type="button" class="btn" id="tAdd">'+I.plus+'Añadir</button></div><datalist id="dlTar">'+sug.map(s=>'<option value="'+esc(s)+'">').join('')+'</datalist>'+
  '<p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit">Guardar tareas</button><button type="button" class="btn" data-back>Volver a la ficha</button></div></div></div></form>'}
function leeTareas(){const f=st.form;f.L=f.L.map((t,i)=>{const n=$('tt'+i+'t');if(!n)return t;const h=$('tt'+i+'h').checked;return{id:t.id||uid(),t:n.value.trim(),a:val('tt'+i+'a'),v:val('tt'+i+'v'),h,at:h?(t.at||new Date().toISOString()):''}}).filter(t=>t.t)}
function addTarea(){leeTareas();const t=val('tNt');if(t.length<2){const m=$('fMsg');if(m)m.textContent='Escribe la tarea.';return}if(st.form.L.length>=60)return;st.form.L.push({id:uid(),t,a:val('tNa'),v:val('tNv'),h:false,at:''});dlgOpen();const n=$('tNt');if(n)n.focus()}
function limpiaT(L){return L.slice(0,60).map(t=>{const o={id:t.id||uid(),t:String(t.t).slice(0,200)};if(t.a)o.a=String(t.a).slice(0,80);if(/^\d{4}-\d{2}-\d{2}$/.test(t.v||''))o.v=t.v;if(t.h){o.h=true;if(t.at)o.at=t.at}return o})}
async function guardaTareas(e,L,msg){L=limpiaT(L);
 if(e.src==='competicion'){if(!capF())return false;const C=Object.assign({},e.man||{});if(e.fuente==='calendario'){delete C.nombre;delete C.fecha_inicio;delete C.fecha_fin}if(L.length)C.tareas=L;else delete C.tareas;
  return write(sb=>sb.rpc('tor_editar',{p_id:e.ref,p_campos:C,p_rev:e.manRev||0}),msg)}
 if(!capD())return false;const det=Object.assign({},e.det||{});if(L.length)det.tareas=L;else delete det.tareas;
 return write(sb=>evUp(sb,e.ref,{detalle:det},e.upd),msg)}
async function saveTareas(){const e=E.find(x=>x.id===st.form.id);if(!e)return;leeTareas();const bad=st.form.L.find(t=>t.t.length<2);if(bad)return $('fMsg').textContent='Cada tarea necesita un texto.';
 if(await guardaTareas(e,st.form.L,'Tareas guardadas')){st.form=null;st.sel=e.id;st.ft='tar';E.find(x=>x.id===e.id)?dlgOpen():dlgClose()}}
async function toggleTarea(i){const e=E.find(x=>x.id===st.sel);if(!e||!edE(e))return;const L=JSON.parse(JSON.stringify(tareasDe(e)));const t=L[+i];if(!t)return;t.h=!t.h;t.at=t.h?new Date().toISOString():'';
 if(await guardaTareas(e,L,t.h?'Tarea hecha':'Tarea pendiente')){st.ft='tar';dlgRefresh()}}

/* ---------- V16 · reprogramar (arrastrando o desde la ficha), con confirmación, coincidencias y «Deshacer» ---------- */
function formMover(e){const f=st.form,dur=dd(e.a,e.b),to=f.to||e.a,nb=addD(to,dur);
 const clone=Object.assign({},e,{a:to,b:nb});const cr=to!==e.a?avisosDe(clone).filter(x=>x.cod==='cruce'):[];
 const hoja=e.src==='competicion'&&e.fuente!=='calendario';
 return '<form class="frm" id="fMv" novalidate><div class="modalhead slim"'+sty(e)+'><button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button><div class="intro"><p class="cap">Reprogramar</p><h2 id="fichaTit">'+esc(e.short)+'</h2><div class="subline">Ahora: '+esc(e.a===e.b?ld(e.a):ld(e.a)+' – '+ld(e.b))+'</div></div>'+closeB+'</div><div class="inside"><div class="block">'+
  '<div class="f2">'+fld('Nueva fecha de inicio',inp('mvIni',to,'type="date" required'))+'<div class="f"><span>Último día</span><b class="mvfin">'+esc(ld(nb))+(dur?' · '+(dur+1)+' días':'')+'</b></div></div>'+
  (to===e.a?'<p class="cap">Elige otra fecha.</p>':'<div class="mvto"><span>'+esc(sd(e.a))+'</span>'+I.r+'<b>'+esc(sd(to)+' '+to.slice(0,4))+'</b></div>')+
  (cr.length?cr.map(x=>'<div class="vissue n'+x.n+'"><em>'+NIV[x.n]+'</em> '+esc(x.txt)+'</div>').join(''):to!==e.a?'<div class="vok">Sin coincidencias de ocupación en la nueva fecha con los datos del calendario.</div>':'')+
  (hoja?'<p class="callout warn">Torneo de la hoja TORNEOS: la nueva fecha queda como corrección manual y manda sobre la hoja. Conviene cambiarla también en la hoja.</p>':'')+
  (e.t==='torneo'&&(e.gd||e.sinc)?'<p class="callout">GolfDirecto no se cambia desde aquí: si el torneo está publicado, cambia allí la fecha y avisa a los inscritos.</p>':'')+
  '<p class="cap">La disponibilidad real se comprueba en GolfManager. Podrás deshacer el cambio durante unos segundos.</p><p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit"'+(to===e.a?' disabled':'')+'>Confirmar el cambio</button><button type="button" class="btn" data-back>Cancelar</button></div></div></div></form>'}
async function fechaA(e,a,b,undoMsg){if(e.src==='competicion'){const C=Object.assign({},e.man||{});if(e.fuente==='calendario'){delete C.nombre;delete C.fecha_inicio;delete C.fecha_fin}
  if(a===null){delete C.fecha_inicio;delete C.fecha_fin}else{C.fecha_inicio=a;C.fecha_fin=b}
  return write(sb=>sb.rpc('tor_editar',{p_id:e.ref,p_campos:C,p_rev:e.manRev||0}),undoMsg)}
 return write(sb=>evUp(sb,e.ref,{fecha_inicio:a,fecha_fin:b===a?null:b}),undoMsg)}
async function saveMover(){const f=st.form,e=E.find(x=>x.id===f.id);if(!e)return;const to=val('mvIni');if(!/^\d{4}-\d{2}-\d{2}$/.test(to))return $('fMsg').textContent='Elige una fecha válida.';if(to===e.a)return $('fMsg').textContent='Es la misma fecha.';
 const dur=dd(e.a,e.b),prev={id:e.id,a:e.a,b:e.b,manA:e.man&&e.man.fecha_inicio?e.man.fecha_inicio:null,manB:e.man&&e.man.fecha_fin?e.man.fecha_fin:null,cal:e.fuente==='calendario',src:e.src,n:e.short};
 if(await fechaA(e,to,addD(to,dur),'')){st.undo=Object.assign(prev,{until:Date.now()+15000,to});st.toast='«'+e.short+'» pasa al '+sd(to)+'.';st.form=null;st.sel=null;st.sd=to;st.y=+to.slice(0,4);st.m=+to.slice(5,7)-1;dlgClose();draw()}}
async function deshacer(){const u=st.undo;if(!u)return;st.undo=null;const e=E.find(x=>x.id===u.id);if(!e){st.toast='No se ha podido deshacer: el evento ya no está.';return draw()}
 const ok=e.src==='competicion'&&!u.cal?await fechaA(e,u.manA,u.manA?u.manB:null,'Cambio deshecho'):await fechaA(e,u.a,u.b,'Cambio deshecho');
 if(ok){st.sd=u.a;st.y=+u.a.slice(0,4);st.m=+u.a.slice(5,7)-1;draw()}}
let DRAG=null;

/* ---------- V16 · estado de las sincronizaciones (sustituye a la caja de GolfDirecto: un botón en la cabecera) ---------- */
function syncEstado(){const g=GDG||{},t=Date.parse(g.ultima_correcta||''),h=Number.isFinite(t)?(Date.now()-t)/36e5:null;return LOADERR?'err':h===null?(DIR||ECO?'nd':'ok'):h<26&&g.estado!=='error'?'ok':h<=50?'warn':'old'}
function formSync(){const g=GDG||{};const t=Date.parse(g.ultima_correcta||'');const h=Number.isFinite(t)?(Date.now()-t)/36e5:null;
 const cls=h===null?'nd':h<26?'ok':h<=50?'warn':'old';
 const est=h===null?'Sin sincronización correcta registrada':h<26?'Al día':h<=50?'Falta la pasada de hoy':'Datos antiguos';
 const extra=g.estado==='parcial'?'La última pasada quedó incompleta ('+(g.pendientes||0)+' fichas pendientes).':g.estado==='error'?'La última pasada falló: se muestran los últimos datos válidos.':'';
 const pedido=g.manual_pedido_at&&(!Number.isFinite(t)||Date.parse(g.manual_pedido_at)>t)?'Actualización pedida '+hace(g.manual_pedido_at)+'. Tarda unos minutos.':'';
 const leido=LOADED?LOADED.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):ND;
 const fila=(k,v)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>';
 return '<div class="smallDlg syncDlg">'+closeB+'<p class="sdEye">Datos y sincronización</p><h2 id="fichaTit">GolfDirecto</h2>'+
  (GDG||DIR||ECO?'<section class="sdCard '+cls+'" role="status"><p class="sdEst"><i></i>'+esc(est)+'</p><dl class="sdDl">'+
   fila('Última lectura correcta',h===null?ND:fmtM(g.ultima_correcta)+(g.modo==='manual'?' · manual':''))+
   fila('Próxima automática',g.proxima?fmtM(g.proxima):'Cada día a las 06:30')+'</dl>'+
   (extra?'<p class="sdNota">'+esc(extra)+'</p>':'')+(pedido?'<p class="sdNota">'+esc(pedido)+'</p>':'')+
   (DIR?'<button type="button" class="btn pri sdMain" id="gdAhora"'+(GDBUSY?' disabled':'')+'>'+I.ref+'<span>'+(GDBUSY?'Pidiendo…':'Actualizar ahora')+'</span></button><p class="sdAyuda">Pide a GolfDirecto inscritos, pagos y cobros. Una vez cada 10 minutos.</p>':'')+
  '</section>':'')+
  '<div class="sdPag"><span>Página leída a las '+esc(leido)+' · se refresca sola cada 5 minutos</span><button type="button" class="btn sm" id="recargar">'+I.ref+'<span>Volver a leer</span></button></div>'+
  '<details class="sdSrc"><summary>De dónde sale cada dato</summary><dl>'+
   fila('Hoja TORNEOS','Cada día a las 06:00. Nombre, fechas y estado; lo corregido a mano en el calendario manda.')+
   fila('GolfDirecto','Cada día a las 06:30 y cuando se pide. Inscritos, pagos, bajas y cobros.')+
   fila('Calendario','Eventos, grupos, mantenimiento y correcciones manuales: se guardan al momento. Sin IA y sin coste por uso.')+
   fila('GolfManager','No se consulta desde el calendario: la disponibilidad de reservas se confirma allí.')+
  '</dl></details></div>'}
let opener=null;
function dlgOpen(){const d=$('ficha');if(!d)return;if(!d.open){opener=document.activeElement;try{d.showModal()}catch(e){d.setAttribute('open','')}}d.classList.toggle('sm',!!(st.day&&!st.sel&&!st.form));d.innerHTML=fichaHtml();fixSt();d.scrollTop=0;const ins=d.querySelector('.inside');if(ins)ins.scrollTop=0;const f=d.querySelector('.tabs2 .on,.close');if(f&&!st.form)f.focus({preventScroll:true});else{const i=d.querySelector('input:not([type=hidden]),select');if(i)i.focus({preventScroll:true})}}
function dlgRefresh(){const d=$('ficha');if(d&&d.open&&!st.form){const y=d.scrollTop;d.innerHTML=fichaHtml();fixSt();d.scrollTop=y}}
function dlgClose(){const d=$('ficha');st.sel=null;st.day=null;st.form=null;st.ft='res';if(d&&d.open)d.close();if(d)d.innerHTML='';if(opener&&document.contains(opener)){try{opener.focus({preventScroll:true})}catch(e){}}opener=null}
function open(id,ft){st.sel=id;st.form=null;st.ft=ft||'res';dlgOpen()}

/* ---------- finanzas ---------- */
const NA='<span class="na">'+ND+'</span>';
/* P264 · comparación a la misma fecha, como la pantalla principal de Finanzas (fzComp). 0 periodo cerrado, 1 en curso, 2 por empezar. */
const cpE=(y,m)=>{const a=+TK.slice(0,4),q=+TK.slice(5,7)-1,s=m===undefined||m===null||m==='';return y>a||(y===a&&!s&&+m>q)?2:y===a&&(s||+m===q)?1:0};
const cpA=(L,y,m)=>{const k=cpE(y,m);return k===1?L.filter(e=>e.a<=TK):k===2?[]:L},cpB=(L,y,m)=>cpE(y,m)===1?L.filter(e=>e.a.slice(5)<=TK.slice(5)):L;
const cpT=(y,m)=>cpE(y,m)===1?' hasta el '+sd(TK):'';
const cpN=(y,m)=>cpE(y,m)===1?'<p class="muted">Periodo en curso: las variaciones comparan solo lo celebrado hasta hoy con lo celebrado hasta el '+sd(TK)+' de '+(y-1)+'.</p>':cpE(y,m)===2?'<p class="muted">Periodo por empezar: todavía no se calculan variaciones.</p>':'';
const cpD=(a,b,y)=>cpE(y)===2?'<em>Aún no celebrado</em>':'<em class="'+(a>=b?'up':'dw')+'">'+(a>=b?'+':'−')+Math.abs(a-b)+' frente a '+(y-1)+cpT(y)+'</em>';
const delta=(a,b,y)=>{const p=pct(a,b);return cpE(y)===2?'<em>Aún no celebrado</em>':p===null?'<em>Sin dato de '+(y-1)+cpT(y)+'</em>':'<em class="'+(p>=0?'up':'dw')+'">'+sg(p)+' frente a '+(y-1)+cpT(y)+'</em>'};
const hb=(rows,max)=>rows.map(([lab,v,c,cls,extra])=>'<div class="hb '+(cls||'')+'"><span>'+esc(lab)+'</span><div class="tr"><i data-st="--c:'+c+';width:'+(max?Math.max(0,v)/max*100:0)+'%"></i></div><b>'+(extra!==undefined?v+' <small>('+extra+')</small>':eur(v))+'</b></div>').join('');
function modRows(y){const L=E.filter(e=>e.t==='torneo'&&!e.can&&e.a.startsWith(y+'-')),L0=E.filter(e=>e.t==='torneo'&&!e.can&&e.a.startsWith((y-1)+'-'));const c=(l,f)=>l.filter(f).length;
 const ab=c(L,e=>e.sub===AP||e.sub===AE),ab0=c(L0,e=>e.sub===AP||e.sub===AE);const rows=[['Abiertos',ab,MC[AP],'tot',ab0],['Propios del CNG',c(L,e=>e.sub===AP),MC[AP],'in',c(L0,e=>e.sub===AP)],['De empresas externas',c(L,e=>e.sub===AE),MC[AE],'in',c(L0,e=>e.sub===AE)],[FE,c(L,e=>e.sub===FE),MC[FE],'',c(L0,e=>e.sub===FE)],[PO,c(L,e=>e.sub===PO),MC[PO],'',c(L0,e=>e.sub===PO)],[PV,c(L,e=>e.sub===PV),MC[PV],'',c(L0,e=>e.sub===PV)]];
 return{rows,n:L.length,can:E.filter(e=>e.t==='torneo'&&e.can&&e.a.startsWith(y+'-')).length}}
const torL=(y,m)=>E.filter(e=>e.t==='torneo'&&live(e)&&e.a.startsWith(m===undefined||m===''?y+'-':y+'-'+p2(+m+1)));
function tstat(L){const a=agg(L),jug=L.reduce((s,e)=>s+(e.jug||0),0),cap=L.reduce((s,e)=>s+(e.cap||0),0),jc=L.filter(e=>e.cap&&Number.isInteger(e.jug)).reduce((s,e)=>s+e.jug,0),cc=L.filter(e=>e.cap&&Number.isInteger(e.jug)).reduce((s,e)=>s+e.cap,0);return{...a,jug,cap,pj:jug?a.I/jug:0,cj:jug?a.G/jug:0,oc:cc?Math.round(jc/cc*100):null,mg:a.I?Math.round(a.R/a.I*100):null}}
const mgT=v=>v===null?'—':v+' %';
const GROUPS=[['Abiertos',[AP,AE],1],['· propios del CNG',[AP]],['· de empresas externas',[AE]],['Federativos',[FE]],['Privados',[PV]],['Pools',[PO]],['Interclubes',[IC]],['Escuela',[ES]],['Otros',[OT]],['Por clasificar',[SC]]];
function modTable(L,L0,lab0,y,m){const row=(n,subs,b)=>{const a=tstat(L.filter(e=>subs.includes(e.sub))),z=tstat(L0.filter(e=>subs.includes(e.sub))),p=pct(tstat(cpA(L,y,m).filter(e=>subs.includes(e.sub))).R,z.R);return '<tr'+(b?' class="b"':'')+'><td>'+n+'</td><td>'+a.n+'</td><td>'+a.jug+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td class="'+(a.R<0?'dw':'')+'">'+eur(a.R)+'</td><td>'+mgT(a.mg)+'</td><td>'+(a.jug?eur(a.pj):'—')+'</td><td>'+mgT(a.oc)+'</td><td>'+eur(z.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'};
 const t=tstat(L),t0=tstat(L0),p=pct(tstat(cpA(L,y,m)).R,t0.R);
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
function torSection(y){const L=torL(y),L0=cpB(torL(y-1),y),t=tstat(L),t0=tstat(L0),c=tstat(cpA(L,y));
 const months=M.map((_,m)=>{const l=L.filter(e=>+e.a.slice(5,7)===m+1);return{by:MOD.map(md=>[md,agg(l.filter(e=>e.sub===md)).I]),G:agg(l).G}});const max=Math.max(1,...months.map(x=>Math.max(x.by.reduce((s,z)=>s+z[1],0),x.G)));
 const cols='<div class="cols" role="img" aria-label="Ingresos de torneos por mes y modalidad">'+months.map((x,i)=>'<div title="'+M[i]+'">'+x.by.slice().reverse().map(([md,v])=>v?'<i data-st="--c:'+MC[md]+';height:'+(v/max*100)+'%"></i>':'').join('')+(x.G?'<span class="g" data-st="bottom:'+(x.G/max*100)+'%"></span>':'')+'</div>').join('')+'</div><div class="xl">'+M.map(m=>'<span>'+m.slice(0,3)+'</span>').join('')+'</div><div class="leg">'+MOD.map(md=>'<span><i data-st="--c:'+MC[md]+'"></i>'+MS[md]+'</span>').join('')+'<span><i data-st="--c:var(--ink);border-radius:2px;height:3px;vertical-align:3px"></i>Gastos</span></div>';
 const share=MOD.map(md=>[MS[md],agg(L.filter(e=>e.sub===md)).R,MC[md]]);const smax=Math.max(1,...share.map(x=>x[1]));
 const al=alerts(y);
 return '<section class="paper pan"><div class="sh2"><h2>Torneos '+y+'</h2><p>'+t.n+' torneos y '+t.jug+' jugadores con dato'+(t.prev?' · incluye '+eur(t.prev)+' de eventos aún no celebrados':'')+'</p></div>'+
 '<div class="kpi">'+kpi('Ingresos',eur(t.I),delta(c.I,t0.I,y))+kpi('Gastos',eur(t.G),delta(c.G,t0.G,y))+kpi('Resultado',eur(t.R),delta(c.R,t0.R,y))+kpi('Margen',t.mg===null?NA:t.mg+' %','<em>'+(t0.mg===null?'Sin dato de '+(y-1)+cpT(y):t0.mg+' % en '+(y-1)+cpT(y))+'</em>')+kpi('Ingreso por jugador',t.jug?eur(t.pj):NA,t.jug?delta(c.pj,t0.pj,y):'<em>Sin jugadores registrados</em>')+kpi('Coste por jugador',t.jug?eur(t.cj):NA,t.jug?delta(c.cj,t0.cj,y):'<em>Sin jugadores registrados</em>')+kpi('Ocupación media',t.oc===null?NA:t.oc+' %','<em>'+(t.oc===null?'Sin cupo válido registrado':'Solo torneos con cupo y jugadores')+'</em>')+kpi('Torneos',String(t.n),cpD(c.n,t0.n,y))+'</div>'+
 '<h3 class="h3">Por modalidad</h3>'+modTable(L,L0,(y-1)+cpT(y),y)+cpN(y)+
 '<div class="split"><div><h3 class="h3">Mes a mes</h3>'+cols+'</div><div><h3 class="h3">De dónde sale el resultado</h3>'+hb(share,smax)+'</div></div>'+
 '<h3 class="h3">Conceptos por modalidad</h3>'+concepts(L)+'</section>'+
 '<section class="paper pan"><div class="sh2"><h2>Lo que necesita tu atención</h2><p>'+[['Pérdidas','con pérdidas'],['Presupuesto','bajo presupuesto'],['Sin cerrar','cuentas sin cerrar'],['Ocupación','con ocupación baja']].map(([k,n])=>al.filter(a=>a[4]===k).length+' '+n).join(' · ')+'</p></div>'+(al.length?'<div class="list">'+al.slice(0,12).map(([e,k,d,,tg])=>'<button type="button" class="item" data-o="'+esc(e.id)+'"'+sty(e)+'>'+chipFecha(e)+'<span class="copy"><small>'+esc(k)+' · '+esc(d)+'</small><b>'+esc(e.short)+'</b></span><span class="badge warn">'+esc(tg)+'</span>'+I.r+'</button>').join('')+'</div>'+(al.length>12?'<p class="cap">Y '+(al.length-12)+' más.</p>':''):'<p class="cap">Nada pendiente.</p>')+'</section>'}
/* desglose genérico: grupos y eventos */
const PAL=['#1d4f9c','#0f7c78','#9a7a3c','#7b3f98','#6f9de4','#b0781c','#66707d'];
const per=(y,m)=>e=>e.a.startsWith(m===''?y+'-':y+'-'+p2(+m+1));
const dstat=L=>{const a=agg(L),as=L.reduce((s,e)=>s+(e.jug||e.asis||0),0);return{...a,as,pp:as?a.I/as:0,mg:a.I?Math.round(a.R/a.I*100):null}};
function genRep(kind,y,m){
 const base=e=>live(e)&&!e.eco.none&&(kind==='grupos'?e.t==='grupo':(e.t==='otro'||e.t==='mant'));
 const L=E.filter(e=>base(e)&&per(y,m)(e)),L0=cpB(E.filter(e=>base(e)&&per(y-1,m)(e)),y,m),C=cpA(L,y,m);
 const keyOf=kind==='grupos'?e=>e.pais||'Sin país':e=>e.sub||'Sin subtipo';
 const ks=[...new Set(L.concat(L0).map(keyOf))].sort();const colk=Object.fromEntries(ks.map((k,i)=>[k,PAL[i%PAL.length]]));
 const unit=kind==='grupos'?'jugadores':'asistentes',perl=m===''?String(y):M[+m]+' de '+y,per0=(m===''?String(y-1):M[+m].slice(0,3)+' '+(y-1))+cpT(y,m);
 const t=dstat(L),t0=dstat(L0),c=dstat(C),p=pct(c.R,t0.R);
 const gs=ks.map(k=>{const a=dstat(L.filter(e=>keyOf(e)===k)),z=dstat(L0.filter(e=>keyOf(e)===k));return{k,a,z,p:pct(dstat(C.filter(e=>keyOf(e)===k)).R,z.R)}});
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
 let body=cpN(y,m)+(claves.length?'<div class="claves"><h3>Claves</h3><ul>'+claves.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'');
 body+='<h3>'+(kind==='grupos'?'Por país':'Por tipo de evento')+'</h3>'+(gs.some(x=>x.a.n)?'<div class="mcards">'+gs.filter(x=>x.a.n).map(x=>'<article data-st="--c:'+colk[x.k]+'"><h4><span class="dot"></span>'+esc(x.k)+'</h4><b>'+eur(x.a.R)+'</b><em class="'+(x.p>=0?'up':'dw')+'">'+sg(x.p)+' frente a '+per0+'</em><div class="ig"><i data-st="width:'+(x.a.I/mx*100)+'%"></i><i class="gg" data-st="width:'+(x.a.G/mx*100)+'%"></i></div><p>'+x.a.n+(x.a.n===1?' evento':' eventos')+' · '+x.a.as+' '+unit+' · margen '+mgT(x.a.mg)+'</p></article>').join('')+'</div><p class="cap">Barra de color: ingresos; barra gris: gastos.</p>':'<p class="cap">Sin '+(kind==='grupos'?'grupos':'eventos')+' con cuenta en este periodo.</p>');
 body+='<h3>Tabla completa</h3><div class="scroll"><table class="mt"><thead><tr><th>'+(kind==='grupos'?'País':'Tipo')+'</th><th>Nº</th><th>'+unit[0].toUpperCase()+unit.slice(1)+'</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Margen</th><th>€ por persona</th><th>Resultado '+per0+'</th><th>Var.</th></tr></thead><tbody>'+gs.map(x=>row(x.k,x.a,x.z,x.p)).join('')+'</tbody><tfoot>'+row('Total',t,t0,p,1).replace(/<tr class="b">/,'<tr>')+'</tfoot></table></div>';
 body+='<h3>Detalle por evento</h3>'+gs.filter(x=>x.a.n).map(x=>{const l=L.filter(e=>keyOf(e)===x.k).sort((a,b)=>a.a.localeCompare(b.a));return '<details class="dt"><summary><span class="dot" data-st="--c:'+colk[x.k]+'"></span><b>'+esc(x.k)+'</b><span>'+x.a.n+(x.a.n===1?' evento':' eventos')+'</span><span>'+eur(x.a.I)+' ingresos</span><strong>'+eur(x.a.R)+'</strong></summary><div class="scroll"><table><thead><tr><th>Evento</th><th>Fecha</th><th>'+unit[0].toUpperCase()+unit.slice(1)+'</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Cuenta</th></tr></thead><tbody>'+l.map(e=>{const I0=sum(e.eco.i),G0=sum(e.eco.g);return '<tr class="click" data-o="'+esc(e.id)+'"><td>'+esc(e.short)+'</td><td>'+esc(sd(e.a))+'</td><td>'+(e.jug||e.asis||'—')+'</td><td>'+eur(I0)+'</td><td>'+eur(G0)+'</td><td class="'+(I0-G0<0?'dw':'')+'">'+eur(I0-G0)+'</td><td>'+(e.a>TK?'Prevista':e.cerr?'Cerrada':'<span class="dw">Pendiente</span>')+'</td></tr>'}).join('')+'</tbody></table></div></details>'}).join('');
 if(kind==='eventos'){const R=E.filter(e=>e.t==='rest'&&live(e)&&per(y,m)(e)),R0=cpB(E.filter(e=>e.t==='rest'&&live(e)&&per(y-1,m)(e)),y,m),RC=cpA(R,y,m),pax=l=>l.reduce((s,e)=>s+(e.pax||0),0);const rs=[...new Set(R.concat(R0).map(e=>e.sub||'Sin subtipo'))].sort();
  body+='<h3>Restaurante · solo actividad</h3><p class="cap">Subcontrata: se cuentan eventos y comensales, sin importes.</p><div class="kstrip"><div><small>Eventos</small><b>'+R.length+'</b>'+(cpE(y,m)===2?'<em>Aún no celebrado</em>':'<em class="'+(RC.length>=R0.length?'up':'dw')+'">'+(RC.length-R0.length>=0?'+':'−')+Math.abs(RC.length-R0.length)+' frente a '+per0+'</em>')+'</div><div><small>Comensales</small><b>'+pax(R)+'</b><em class="'+(pax(RC)>=pax(R0)?'up':'dw')+'">'+sg(cpE(y,m)===2?null:pct(pax(RC),pax(R0)))+'</em></div><div><small>Media por evento</small><b>'+(R.length?Math.round(pax(R)/R.length):'—')+'</b><em>comensales</em></div></div><div class="scroll"><table><thead><tr><th>Tipo</th><th>Eventos</th><th>Comensales</th><th>Eventos '+per0+'</th><th>Comensales '+per0+'</th></tr></thead><tbody>'+rs.map(s=>{const a=R.filter(e=>(e.sub||'Sin subtipo')===s),b=R0.filter(e=>(e.sub||'Sin subtipo')===s);return '<tr><td>'+esc(s)+'</td><td>'+a.length+'</td><td>'+pax(a)+'</td><td>'+b.length+'</td><td>'+pax(b)+'</td></tr>'}).join('')+'</tbody></table></div>'}
 body+='<h3>Conceptos de ingreso y gasto</h3><div class="cgrid">'+gs.filter(x=>x.a.n).map(x=>{const l=L.filter(e=>keyOf(e)===x.k),ci={},cg={};l.forEach(e=>{e.eco.i.forEach(z=>ci[z[0]]=(ci[z[0]]||0)+z[2]);e.eco.g.forEach(z=>cg[z[0]]=(cg[z[0]]||0)+z[2])});const ls=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+eur(v)+'</b></div>').join('')||'<p class="cap">—</p>';return '<article class="cc" data-st="--c:'+colk[x.k]+'"><h4>'+esc(x.k)+'<span>'+x.a.n+(x.a.n===1?' evento':' eventos')+' · '+eur(x.a.R)+'</span></h4><p class="cap">Ingresos '+eur(x.a.I)+'</p>'+ls(ci)+'<p class="cap">Gastos '+eur(x.a.G)+'</p>'+ls(cg)+'</article>'}).join('')+'</div>';
 const lab=kind==='grupos'?'grupos de extranjeros':'eventos';
 return{body,title:eur(t.R)+' de resultado en '+t.n+' '+lab+(p===null?'':', '+sg(p)+' frente a '+per0),kick:'Informe de '+lab+' · '+perl,kp:[['Resultado',eur(t.R),p],['Ingresos',eur(t.I),pct(c.I,t0.I)],['Gastos',eur(t.G),pct(c.G,t0.G)],[kind==='grupos'?'Grupos':'Eventos',String(t.n),pct(c.n,t0.n)],[unit[0].toUpperCase()+unit.slice(1),String(t.as),pct(c.as,t0.as)]],copy:(kind==='grupos'?'Grupos de extranjeros':'Eventos')+', '+perl+': '+eur(t.R)+' de resultado. Ingresos '+eur(t.I)+', gastos '+eur(t.G)+'. '+claves.join(' ')}}
function finTablas(){const ty=fzTy(),y=st.y,A=agg(inYear(y,ty)),C=agg(cpA(inYear(y,ty),y)),B=agg(cpB(inYear(y-1,ty),y));
 const months=M.map((_,m)=>{const by=ty.map(t=>[t,agg(inMonth(y,m,[t])).I]);return{by,I:by.reduce((s,x)=>s+x[1],0),G:agg(inMonth(y,m,ty)).G}});
 const max=Math.max(1,...months.map(x=>Math.max(x.I,x.G)));
 const cols='<div class="cols" role="img" aria-label="Ingresos por mes y tipo, con la marca de gastos">'+months.map((x,i)=>'<div title="'+M[i]+': ingresos '+eur(x.I)+', gastos '+eur(x.G)+'">'+x.by.slice().reverse().map(([t,v])=>v?'<i data-st="--c:'+T[t].c+';height:'+(v/max*100)+'%"></i>':'').join('')+(x.G?'<span class="g" data-st="bottom:'+(x.G/max*100)+'%"></span>':'')+'</div>').join('')+'</div><div class="xl">'+M.map(m=>'<span>'+m.slice(0,3)+'</span>').join('')+'</div><div class="leg">'+ty.map(t=>'<span><i data-st="--c:'+T[t].c+'"></i>'+T[t].n+'</span>').join('')+'<span><i data-st="--c:var(--ink);border-radius:2px;height:3px;vertical-align:3px"></i>Gastos del mes</span></div>';
 const byT=ty.map(t=>({t,a:agg(inYear(y,[t])),c:agg(cpA(inYear(y,[t]),y)),b:agg(cpB(inYear(y-1,[t]),y))}));
 const maxR=Math.max(1,...byT.map(x=>x.a.R));
 const conc={};inYear(y,ty).forEach(e=>e.eco.g.forEach(l=>{conc[l[0]]=(conc[l[0]]||0)+l[2]}));const cg=Object.entries(conc).sort((a,b)=>b[1]-a[1]).slice(0,7);
 const cnt=(FZ.t?[FZ.t]:TK0).map(t=>{const l=E.filter(e=>e.t===t&&live(e)&&e.a.startsWith(y+'-')),a=l.length,b=cpB(E.filter(e=>e.t===t&&live(e)&&e.a.startsWith((y-1)+'-')),y).length;return kpi(T[t].n,String(a),cpD(cpA(l,y).length,b,y)+(t==='rest'?'<em>'+l.reduce((s,e)=>s+(e.pax||0),0)+' comensales</em>':''))}).join('');
 let ind=inYear(y,ty).filter(e=>!e.eco.none).filter(e=>!st.iq||norm(e.n+' '+e.short).includes(norm(st.iq)));ind=ind.map(e=>({e,I:sum(e.eco.i),G:sum(e.eco.g)})).map(o=>({...o,R:o.I-o.G,D:o.I-o.G-(o.e.eco.pres.i-o.e.eco.pres.g)}));
 ind.sort(st.io==='res'?(a,b)=>b.R-a.R:st.io==='desv'?(a,b)=>a.D-b.D:(a,b)=>a.e.a.localeCompare(b.e.a));
 return '<div class="fin fztb">'+
 '<section class="paper pan"><div class="sh2"><h2>Contabilidad común</h2><p>Todos los eventos con cuenta de '+y+' (el restaurante no lleva importes)'+(A.prev?' · incluye '+eur(A.prev)+' de eventos aún no celebrados':'')+'</p></div><div class="kpi">'+kpi('Ingresos',eur(A.I),delta(C.I,B.I,y))+kpi('Gastos',eur(A.G),delta(C.G,B.G,y))+kpi('Resultado','<span class="'+(A.R<0?'dw':'')+'">'+eur(A.R)+'</span>',delta(C.R,B.R,y))+kpi('Margen',A.I?Math.round(A.R/A.I*100)+' %':NA,'<em>'+A.n+' eventos con cuenta</em>')+'</div>'+
 cpN(y)+'<h3 class="h3">Mes a mes</h3>'+cols+'</section>'+(ty.includes('torneo')?torSection(y):'')+
 '<section class="paper pan"><div class="sh2"><h2>Cuántos eventos</h2><p>'+y+' frente a '+(y-1)+'</p></div><div class="kpi">'+cnt+'</div><h3 class="h3">Resultado por tipo</h3>'+hb(byT.map(x=>[T[x.t].n,x.a.R,T[x.t].c]),maxR)+'</section>'+
 '<div class="split"><section class="paper pan"><h3 class="h3 first">En qué se gasta</h3>'+(cg.length?hb(cg.map(([k,v])=>[k,v,'var(--blue)']),cg[0][1]):'<p class="cap">Sin gastos anotados en '+y+'. Eso no demuestra que los eventos no tengan costes.</p>')+'</section><section class="paper pan"><h3 class="h3 first">Desglose por tipo</h3><div class="scroll"><table><thead><tr><th>Tipo</th><th>Ingresos</th><th>Resultado</th><th>Margen</th><th>Var.</th></tr></thead><tbody>'+byT.map(x=>{const p=pct(x.c.R,x.b.R);return '<tr><td>'+T[x.t].n+'</td><td>'+eur(x.a.I)+'</td><td>'+eur(x.a.R)+'</td><td>'+(x.a.I?Math.round(x.a.R/x.a.I*100)+' %':'—')+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'}).join('')+'</tbody></table></div></section></div>'+
 '<section class="paper pan"><div class="sh2"><h2>Contabilidad individual</h2><div class="tool2"><input id="iq" type="search" placeholder="Buscar evento" aria-label="Buscar evento" value="'+esc(st.iq)+'"><div class="seg" role="group" aria-label="Ordenar">'+[['fecha','Fecha'],['res','Resultado'],['desv','Desviación']].map(([k,n])=>'<button type="button" data-io="'+k+'" aria-pressed="'+(st.io===k)+'">'+n+'</button>').join('')+'</div></div></div><div class="scroll"><table><thead><tr><th>Evento</th><th>Fecha</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Frente a presupuesto</th></tr></thead><tbody>'+ind.map(o=>'<tr class="click" data-o="'+esc(o.e.id)+'"><td><span class="kind"'+sty(o.e)+'><i></i></span> '+esc(o.e.short)+'</td><td>'+esc(sd(o.e.a))+'</td><td>'+eur(o.I)+'</td><td>'+eur(o.G)+'</td><td class="'+(o.R<0?'dw':'')+'">'+eur(o.R)+'</td><td class="'+(o.e.eco.hasPres?(o.D<0?'dw':'up'):'')+'">'+(o.e.eco.hasPres?(o.D>=0?'+':'')+eur(o.D):'Sin presupuesto')+'</td></tr>').join('')+'</tbody></table></div><p class="cap">Pulsa una fila para abrir la ficha del evento y su cuenta.</p></section></div>'}
/* ---------- finanzas · panel con gráficos (V17) ----------
   Mismos datos y permisos que antes: solo cambia cómo se enseñan. Las tablas y listas anteriores siguen completas en «Todas las tablas» (finTablas).
   Reglas: lo que no consta no se dibuja como cero; el año en curso se compara a la misma fecha; el margen no se da si faltan los gastos. */
const FZ={t:'',m:'',q:'I',v:'mes',d:'tip',c:'',tab:false};
const FC={now:'#2f6fc4',prev:'#b4c0cc',gas:'#b0561f',neg:'#b3372f',resto:'#8795a5'};
const FCT={torneo:'#2f6fc4',grupo:'#d9772b',mant:'#1a8a6d',otro:FC.resto};
const FCM={[AP]:'#1a8a6d',[AE]:'#d9772b',[FE]:'#2f6fc4',[PV]:'#c2487a',[PO]:'#8a63cf'};
const FQ={I:['Ingresos','ingresos'],G:['Gastos','gastos'],R:['Resultado','resultado']};
const fzI=e=>sum(e.eco.i),fzG=e=>sum(e.eco.g),fzV={I:fzI,G:fzG,R:e=>fzI(e)-fzG(e)};
const fzS=(L,q)=>L.reduce((s,e)=>s+fzV[q](e),0);
const fzTy=()=>FZ.t?[FZ.t]:FIN;
const fzYear=y=>inYear(y,fzTy()).filter(e=>!e.eco.none);
const fzMes=L=>FZ.m===''?L:L.filter(e=>+e.a.slice(5,7)===+FZ.m+1);
const fzHay=L=>L.some(e=>fzI(e)||fzG(e));
const fzK=n=>{const a=Math.abs(n),s=n<0?'−':'';return a>=1e6?s+(a/1e6).toFixed(1).replace('.',',').replace(',0','')+' M':a>=1000?s+String(Math.round(a/100)/10).replace('.',',')+' mil':s+Math.round(a)};
/* escala con marcas redondas; incluye siempre el cero */
function fzEsc(lo,hi){lo=Math.min(0,lo);hi=Math.max(0,hi);if(hi===lo)hi=1;const raw=(hi-lo)/4,p=Math.pow(10,Math.floor(Math.log10(raw))),st0=[1,2,2.5,5,10].find(k=>k*p>=raw)*p,a=Math.floor(lo/st0)*st0,b=Math.ceil(hi/st0)*st0,t=[];for(let v=a;v<=b+st0/2;v+=st0)t.push(Math.round(v));return{a,b,t,p:v=>(v-a)/(b-a)*100}}
const fzSeg=(k,cur,ops,lab)=>'<div class="seg" role="group" aria-label="'+esc(lab)+'">'+ops.map(([v,n])=>'<button type="button" data-fz="'+k+'" data-fv="'+v+'" aria-pressed="'+(String(cur)===String(v))+'">'+esc(n)+'</button>').join('')+'</div>';
const fzLeg=L=>'<div class="fzleg">'+L.map(([c,n])=>'<span><i data-st="--c:'+c+'"></i>'+esc(n)+'</span>').join('')+'</div>';
const fzCard=(cls,h,tool,body,sub)=>'<section class="paper fzc '+cls+'"><header><div><h2>'+h+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+(tool||'')+'</header>'+body+'</section>';
/* comparación: el año en curso (y su mes en curso) se mide a la misma fecha del año anterior */
function fzComp(y){const act=y===+TK.slice(0,4),corte=TK.slice(5),L=fzMes(fzYear(y)),P=fzMes(fzYear(y-1));const mAct=+TK.slice(5,7)-1;
 const parcial=act&&(FZ.m===''||+FZ.m===mAct),futuro=y>+TK.slice(0,4)||(act&&FZ.m!==''&&+FZ.m>mAct);
 return{L,P,parcial,futuro,hayP:fzHay(P),A:parcial?L.filter(e=>e.a<=TK):L,B:parcial?P.filter(e=>e.a.slice(5)<=corte):P}}
const fzFalta=e=>e.b<TK&&!e.cerr&&fzI(e)>0&&!fzG(e);
function fzEstado(L){const c=L.filter(e=>e.b<TK),r={cel:c.length,ok:[],abi:[],sg:[],nada:[]};c.forEach(e=>(e.cerr?r.ok:fzG(e)?r.abi:fzI(e)?r.sg:r.nada).push(e));const con=c.filter(e=>fzI(e)>0);r.fiable=con.length?con.filter(e=>e.cerr||fzG(e)>0).length/con.length>=.8:false;return r}
function fzTile(l,v,sub,cls,nota){return '<div class="fzt '+(cls||'')+'"><small>'+l+(nota?' <span class="fzprov">'+nota+'</span>':'')+'</small><b>'+v+'</b>'+sub+'</div>'}
function fzDelta(q,C,y){const per=FZ.m===''?String(y-1):M[+FZ.m].toLowerCase()+' de '+(y-1);if(C.futuro)return '<em>Aún no celebrado</em>';if(!C.hayP)return '<em>Sin datos de '+per+'</em>';const a=fzS(C.A,q),b=fzS(C.B,q);if(!(b>0))return '<em>'+per+': '+eur(b)+'</em>';const p=pct(a,b),bien=q==='G'?p<=0:p>=0;return '<em><span class="fzp '+(p===0?'':bien?'up':'dw')+'">'+(p>=0?'▲':'▼')+' '+Math.abs(p)+' %</span> '+(C.parcial?'que a estas alturas de '+per:'que en '+per)+'</em>'}
function fzMeses(y){const q=FZ.q,L=fzYear(y),P=fzYear(y-1),hayP=fzHay(P),de=(l,m)=>l.filter(e=>+e.a.slice(5,7)===m+1);
 let A=M.map((_,m)=>fzS(de(L,m),q)),B=M.map((_,m)=>fzS(de(P,m),q));const acu=FZ.v==='acu';const mAct=y===+TK.slice(0,4)?+TK.slice(5,7)-1:y>+TK.slice(0,4)?-1:11;
 if(acu){let s=0;A=A.map(v=>s+=v);s=0;B=B.map(v=>s+=v)}
 const vis0=acu&&mAct>=0?A.filter((_,i)=>i<=mAct):A,E0=fzEsc(Math.min(...vis0,...(hayP?B:[0])),Math.max(...vis0,...(hayP?B:[0])));
 const grid=E0.t.map(v=>'<span class="fzg'+(v===0?' z':'')+'" data-st="bottom:'+E0.p(v)+'%"><u>'+fzK(v)+'</u></span>').join('');
 const bar=(v,c,k)=>v?'<i class="'+k+(v<0?' n':'')+'" data-st="--c:'+c+';bottom:'+E0.p(Math.min(0,v))+'%;height:'+Math.max(.6,Math.abs(E0.p(v)-E0.p(0)))+'%"></i>':'';
 const noHay=!fzHay(L)&&!hayP;if(noHay)return '<p class="fznada">Todavía no hay importes en '+y+' ni en '+(y-1)+'.</p>';
 const col=M.map((n,i)=>{const fut=i>mAct,tip=n+' de '+y+'|'+FQ[q][0]+(acu?' acumulado':'')+': '+(acu&&fut?'todavía no':eur(A[i]))+(hayP?'|'+(y-1)+': '+eur(B[i])+(!fut&&B[i]>0?' ('+sg(pct(A[i],B[i]))+')':''):'')+(!acu?'|'+de(L,i).length+(de(L,i).length===1?' evento':' eventos')+' con cuenta':'');
  return '<button type="button" class="fzm'+(fut?' fut':'')+(FZ.m!==''&&+FZ.m!==i?' off':'')+'" data-fz="m" data-fv="'+(String(FZ.m)===String(i)?'':i)+'" aria-pressed="'+(String(FZ.m)===String(i))+'" data-tip="'+esc(tip)+'" aria-label="'+esc(tip.replace(/\|/g,'. '))+'"><span class="fzb">'+(acu?'':(hayP?bar(B[i],FC.prev,'p'):'')+bar(A[i],FC.now,'a'))+'</span><small>'+n.slice(0,3)+'</small></button>'}).join('');
 let ln='';if(acu){const pt=(a,n)=>a.slice(0,n).map((v,i)=>((i+.5)/12*1200).toFixed(1)+','+(240-E0.p(v)*2.4).toFixed(1)).join(' ');const n=mAct+1;ln='<svg class="fzl" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true">'+(hayP?'<polyline points="'+pt(B,12)+'" stroke="'+FC.prev+'"/>':'')+(n>0?'<polyline points="'+pt(A,n)+'" stroke="'+FC.now+'"/>':'')+'</svg>'+(n>0?'<span class="fzdot" data-st="--c:'+FC.now+';left:'+((n-.5)/12*100)+'%;bottom:'+E0.p(A[n-1])+'%"><b class="'+(n>10?'izq':'')+'">'+eur(A[n-1])+'</b></span>':'')}
 return '<div class="fzplot"><div class="fzgrid" aria-hidden="true">'+grid+ln+'</div><div class="fzcols">'+col+'</div></div><div class="fzpie">'+fzLeg([[FC.now,String(y)]].concat(hayP?[[FC.prev,String(y-1)]]:[]))+'<p>'+(hayP?'':'Sin datos de '+(y-1)+' para comparar. ')+'Pulse un mes para verlo todo de ese mes.</p></div>'}
/* reparto en círculo: como mucho cinco partes con color propio; lo demás, «Resto» */
function fzGrupos(L){if(FZ.t==='grupo')return L.map(e=>[e.pais||'Sin país',e]);if(FZ.t==='mant'||FZ.t==='otro')return L.map(e=>[e.sub||'Sin subtipo',e]);if(FZ.t==='torneo'||FZ.d==='mod')return L.filter(e=>e.t==='torneo').map(e=>[e.sub,e]);return L.map(e=>[e.t,e])}
const fzEsMod=()=>FZ.t==='torneo'||(!FZ.t&&FZ.d==='mod'),fzEsTip=()=>!FZ.t&&FZ.d==='tip';
const fzNom=k=>fzEsTip()?T[k].n:fzEsMod()?MS[k]:k;
function fzColores(y){const ks=[...new Set(fzGrupos(fzYear(y).concat(fzYear(y-1))).map(x=>x[0]))].sort(),pal=['#2f6fc4','#d9772b','#1a8a6d','#c2487a','#8a63cf'];return k=>fzEsTip()?FCT[k]:fzEsMod()?(FCM[k]||FC.resto):ks.length<=5||ks.indexOf(k)<5?pal[ks.indexOf(k)]:FC.resto}
function fzDonut(y,C){const col=fzColores(y),m=new Map();fzGrupos(C.L).forEach(([k,e])=>m.set(k,(m.get(k)||0)+fzI(e)));let R=[...m].filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[fzNom(k),v,col(k)]);
 const rs=R.filter(x=>x[2]===FC.resto);if(rs.length>1){R=R.filter(x=>x[2]!==FC.resto);R.push(['Resto ('+rs.map(x=>x[0].toLowerCase()).join(', ')+')',rs.reduce((s,x)=>s+x[1],0),FC.resto])}
 const t=R.reduce((s,x)=>s+x[1],0);if(!t)return '<p class="fznada">Sin ingresos anotados en este periodo.</p>';
 const r=80,cc=2*Math.PI*r;let o=0;const seg=R.map(([n,v,c])=>{const l=v/t*cc,g=R.length>1?Math.min(3,l*.4):0,x='<circle cx="110" cy="110" r="'+r+'" stroke="'+c+'" stroke-dasharray="'+Math.max(.5,l-g).toFixed(2)+' '+(cc-Math.max(.5,l-g)).toFixed(2)+'" stroke-dashoffset="'+(-o).toFixed(2)+'" data-tip="'+esc(n+'|'+eur(v)+' · '+fzPc(v,t))+'"/>';o+=l;return x}).join('');
 return '<div class="fzdon"><div class="fzring"><svg viewBox="0 0 220 220" role="img" aria-label="'+esc('Reparto de ingresos: '+R.map(x=>x[0]+' '+fzPc(x[1],t)).join(', '))+'"><g transform="rotate(-90 110 110)">'+seg+'</g></svg><div><b>'+eur(t)+'</b><small>ingresos</small></div></div><ul>'+R.map(([n,v,c])=>'<li><i data-st="--c:'+c+'"></i><span>'+esc(n)+'</span><b>'+fzPc(v,t)+'</b><small>'+eur(v)+'</small></li>').join('')+'</ul></div>'}
const fzPc=(v,t)=>{const p=v/t*100;return p<1?'menos del 1 %':Math.round(p)+' %'};
/* comparativa por tipo o modalidad: este año y el anterior, uno debajo del otro */
function fzCompara(y,C){const q=FZ.q,a=new Map(),b=new Map();fzGrupos(C.A).forEach(([k,e])=>a.set(k,(a.get(k)||0)+fzV[q](e)));if(C.hayP)fzGrupos(C.B).forEach(([k,e])=>b.set(k,(b.get(k)||0)+fzV[q](e)));
 const ks=[...new Set([...a.keys(),...b.keys()])].filter(k=>a.get(k)||b.get(k)).sort((x,z)=>(a.get(z)||0)-(a.get(x)||0)).slice(0,8);if(!ks.length)return '<p class="fznada">Sin '+FQ[q][1]+' en este periodo.</p>';
 const mx=Math.max(1,...ks.map(k=>Math.max(Math.abs(a.get(k)||0),Math.abs(b.get(k)||0))));
 const f=(v,c,cls)=>'<div class="'+cls+'"><span><i data-st="--c:'+(v<0?(cls==='p'?'#dfa9a4':FC.neg):c)+';width:'+(Math.abs(v)/mx*100)+'%"></i></span><b class="'+(v<0?'dw':'')+'">'+eur(v)+'</b></div>';
 return '<div class="fzcmp">'+ks.map(k=>{const x=a.get(k)||0,z=b.get(k)||0,p=C.hayP&&z>0?pct(x,z):null,bien=q==='G'?p<=0:p>=0;return '<div class="r"><p><span>'+esc(fzNom(k))+'</span>'+(p===null?'':'<em class="fzp '+(bien?'up':'dw')+'">'+(p>=0?'▲':'▼')+' '+Math.abs(p)+' %</em>')+'</p>'+f(x,FC.now,'a')+(C.hayP?f(z,FC.prev,'p'):'')+'</div>'}).join('')+'</div>'+fzLeg([[FC.now,y+(C.parcial?' hasta hoy':'')]].concat(C.hayP?[[FC.prev,(y-1)+(C.parcial?' a la misma fecha':'')]]:[]))}
const fzRank=(R,c,tope)=>{const mx=tope||Math.max(1,...R.map(x=>Math.abs(x[1])));return '<div class="fzrk">'+R.map(([n,v,id,s])=>{const h='<span>'+esc(n)+(s?' <small>'+esc(s)+'</small>':'')+'</span><b class="'+(v<0?'dw':'')+'">'+eur(v)+'</b><u><i data-st="--c:'+(v<0?FC.neg:c)+';width:'+(Math.abs(v)/mx*100)+'%"></i></u>';return id?'<button type="button" data-o="'+esc(id)+'">'+h+'</button>':'<div>'+h+'</div>'}).join('')+'</div>'};
function fzGastos(C){const m={};C.L.forEach(e=>e.eco.g.forEach(l=>m[l[0]]=(m[l[0]]||0)+l[2]));let R=Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!R.length)return '<p class="fznada">Sin gastos anotados. Eso no significa que no los haya.</p>';if(R.length>7)R=R.slice(0,6).concat([['Otros conceptos',R.slice(6).reduce((s,x)=>s+x[1],0)]]);return fzRank(R,FC.gas)}
function fzTop(C){const F=C.L.filter(e=>fzI(e)>0&&(fzG(e)>0||e.cerr)&&e.b<TK).map(e=>[e.short,fzV.R(e),e.id,sd(e.a)]).sort((a,b)=>b[1]-a[1]);
 if(F.length>=4){const n=Math.min(5,Math.ceil(F.length/2)),w=F.slice(Math.max(n,F.length-5)).reverse(),mx=Math.max(1,...F.map(x=>Math.abs(x[1])));return['Los que más y los que menos dejan','Resultado de los '+F.length+' eventos con ingresos y gastos anotados','<div class="fzdos"><div><p class="fzh">Más dejan</p>'+fzRank(F.slice(0,n),FC.now,mx)+'</div><div><p class="fzh">Menos dejan</p>'+fzRank(w,FC.now,mx)+'</div></div>']}
 const I1=C.L.filter(e=>fzI(e)>0).map(e=>[e.short,fzI(e),e.id,sd(e.a)]).sort((a,b)=>b[1]-a[1]).slice(0,8);return['Los que más ingresan','Todavía faltan gastos para saber cuáles dejan más',I1.length?fzRank(I1,FC.now):'<p class="fznada">Sin ingresos anotados en este periodo.</p>']}
function fzPres(C){const L=C.L.filter(e=>e.eco.hasPres&&e.b<TK);if(!L.length)return '<p class="fznada">Ningún evento celebrado tiene presupuesto anotado. Se anota en la ficha del evento, en «Economía».</p>';
 const R=[['Ingresos',L.reduce((s,e)=>s+e.eco.pres.i,0),fzS(L,'I'),1],['Gastos',L.reduce((s,e)=>s+e.eco.pres.g,0),fzS(L,'G'),0]];R.push(['Resultado',R[0][1]-R[1][1],R[0][2]-R[1][2],1]);const mx=Math.max(1,...R.map(x=>Math.max(Math.abs(x[1]),Math.abs(x[2]))));
 return '<div class="fzpre">'+R.map(([n,p,v,mas])=>{const d=v-p,bien=mas?d>=0:d<=0;return '<div data-tip="'+esc(n+'|Real: '+eur(v)+'|Previsto: '+eur(p))+'" tabindex="0"><p><span>'+n+'</span><b>'+eur(v)+'</b></p><span class="tr"><i data-st="--c:'+(v<0?FC.neg:n==='Gastos'?FC.gas:FC.now)+';width:'+(Math.abs(v)/mx*100)+'%"></i><u data-st="left:'+(Math.max(0,p)/mx*100)+'%"></u></span><small>Previsto '+eur(p)+' · <em class="fzp '+(bien?'up':'dw')+'">'+(d>=0?'+':'')+eur(d)+'</em></small></div>'}).join('')+'</div><p class="fzn">La raya marca lo previsto. Solo cuentan los '+L.length+' eventos celebrados con presupuesto.</p>'}
function fzCuentas(S){const P=[['ok','Cerradas','#1a7f4b'],['abi','Con gastos, sin cerrar','#e0a100'],['sg','Faltan los gastos','#d9632b'],['nada','Sin ningún importe','#9aa7b4']];if(!S.cel)return '<p class="fznada">Todavía no se ha celebrado ningún evento de este periodo.</p>';
 const L=FZ.c&&S[FZ.c]?S[FZ.c]:[];
 return '<div class="fzcov" aria-hidden="true">'+P.filter(p=>S[p[0]].length).map(p=>'<i data-st="--c:'+p[2]+';flex-grow:'+S[p[0]].length+'"></i>').join('')+'</div><div class="fzcl">'+P.map(p=>'<button type="button" data-fz="c" data-fv="'+(FZ.c===p[0]?'':p[0])+'" aria-expanded="'+(FZ.c===p[0])+'"'+(S[p[0]].length?'':' disabled')+'><i data-st="--c:'+p[2]+'"></i><span>'+p[1]+'</span><b>'+S[p[0]].length+'</b></button>').join('')+'</div>'+(L.length?'<div class="fzls">'+L.slice().sort((a,b)=>b.a.localeCompare(a.a)).slice(0,8).map(e=>'<button type="button" data-o="'+esc(e.id)+'"><span>'+esc(e.short)+'</span><small>'+esc(sd(e.a))+'</small></button>').join('')+(L.length>8?'<p class="fzn">Y '+(L.length-8)+' más. Están todos en las tablas, abajo.</p>':'')+'</div>':'<p class="fzn">Pulse un grupo para ver qué eventos son.</p>')}
function fin(){const y=st.y,C=fzComp(y),S=fzEstado(C.L),I1=fzS(C.L,'I'),G1=fzS(C.L,'G'),R1=I1-G1,prev=C.L.filter(e=>e.a>TK).reduce((s,e)=>s+fzI(e),0),per=FZ.m===''?String(y):M[+FZ.m]+' de '+y;
 const falta=S.sg.length,hay=fzHay(C.L),top=fzTop(C),mg=S.fiable&&I1>0?Math.round(R1/I1*100):null;
 const cab='<div class="heading"><h1>Finanzas <span>'+y+'</span></h1><span class="eyebrow">Dirección y Finanzas · importes sin IVA</span></div>';
 const filt='<div class="fzf">'+fzSeg('t',FZ.t,[['','Todo'],['torneo','Torneos'],['grupo','Extranjeros'],['mant','Mantenimiento'],['otro','Otros']],'Tipo de evento')+'<label>Periodo <select data-fzm aria-label="Periodo"><option value="">Todo '+y+'</option>'+M.map((n,i)=>'<option value="'+i+'"'+(String(FZ.m)===String(i)?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+fzSeg('q',FZ.q,[['I','Ingresos'],['G','Gastos'],['R','Resultado']],'Qué comparar en las barras')+'</div>';
 const tiles='<div class="fzts">'+fzTile('Ingresos',hay?eur(I1):ND,fzDelta('I',C,y)+(prev?'<em>Incluye '+eur(prev)+' de eventos por celebrar</em>':''),'hero')+
  fzTile('Gastos',G1?eur(G1):ND,G1?fzDelta('G',C,y):'<em>Sin gastos anotados</em>')+
  fzTile('Resultado',hay?'<span class="'+(R1<0?'dw':'')+'">'+eur(R1)+'</span>':ND,falta&&!S.fiable?'<em>Faltan los gastos de '+falta+(falta===1?' evento':' eventos')+'</em>':fzDelta('R',C,y),'',falta&&!S.fiable?'Provisional':'')+
  fzTile('Margen',mg===null?'—':mg+' %',mg===null?'<em>'+(hay?'No se calcula hasta tener los gastos':'Sin importes')+'</em>':'<em>De cada 100 € ingresados quedan '+mg+' €</em>')+'</div>';
 return cab+'<div class="fin fz">'+filt+tiles+'<div class="fzgr">'+
  fzCard('w2',FQ[FZ.q][0]+(FZ.v==='acu'?' acumulados':' mes a mes').replace('acumulados',FZ.q==='R'?'acumulado':'acumulados'),fzSeg('v',FZ.v,[['mes','Por meses'],['acu','Acumulado']],'Vista del gráfico'),fzMeses(y))+
  fzCard('','De dónde vienen los ingresos',FZ.t?'':fzSeg('d',FZ.d,[['tip','Tipo'],['mod','Torneos']],'Repartir por'),fzDonut(y,C),esc(per))+
  fzCard('',FQ[FZ.q][0]+(fzEsTip()?' por tipo':fzEsMod()?' por modalidad':FZ.t==='grupo'?' por país':' por clase'),FZ.t?'':fzSeg('d',FZ.d,[['tip','Tipo'],['mod','Torneos']],'Comparar por'),fzCompara(y,C),esc(per)+(C.hayP?' frente a '+(y-1):''))+
  fzCard('','En qué se gasta','',fzGastos(C),esc(per))+
  fzCard('','Real frente a presupuesto','',fzPres(C),esc(per))+
  fzCard('w2',top[0],'',top[2],top[1])+
  fzCard('w2','Cómo están las cuentas','',fzCuentas(S),S.cel+(S.cel===1?' evento celebrado':' eventos celebrados')+' con cuenta')+
  '</div><details class="fztab" id="fzTab"'+(FZ.tab?' open':'')+'><summary>Todas las tablas<span>Modalidades, conceptos, avisos y contabilidad evento a evento</span></summary>'+(FZ.tab?finTablas():'')+'</details></div>'}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-fz]');if(!b||b.disabled)return;const k=b.dataset.fz,v=b.dataset.fv;FZ[k]=v;if(k!=='c')FZ.c='';fzTipOff();draw();const n=[...document.querySelectorAll('[data-fz="'+k+'"]')].find(x=>k==='m'||k==='c'?x.getAttribute('aria-pressed')==='true'||x.getAttribute('aria-expanded')==='true':x.dataset.fv===v);if(n)n.focus({preventScroll:true})});
document.addEventListener('change',ev=>{if(ev.target.matches&&ev.target.matches('[data-fzm]')){FZ.m=ev.target.value;FZ.c='';draw()}});
document.addEventListener('toggle',ev=>{const d=ev.target;if(d.id==='fzTab'&&d.open!==FZ.tab){FZ.tab=d.open;if(d.open&&!d.querySelector('.fztb')){d.insertAdjacentHTML('beforeend',finTablas());fixSt()}}},true);
let fzT=null;const fzTipOff=()=>{if(fzT)fzT.hidden=true};
function fzTip(n,x,y){if(!fzT){fzT=document.createElement('div');fzT.className='fztip';fzT.setAttribute('aria-hidden','true');document.body.appendChild(fzT)}fzT.textContent='';n.getAttribute('data-tip').split('|').forEach((t,i)=>{const p=document.createElement(i?'span':'b');p.textContent=t;fzT.appendChild(p)});fzT.hidden=false;const w=fzT.offsetWidth,h=fzT.offsetHeight;fzT.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';fzT.style.top=(y-h-14<8?y+18:y-h-14)+'px'}
document.addEventListener('pointermove',ev=>{if(st.tab!=='fin')return fzTipOff();const n=ev.pointerType==='mouse'&&ev.target.closest&&ev.target.closest('.fz [data-tip]');n?fzTip(n,ev.clientX,ev.clientY):fzTipOff()});
document.addEventListener('focusin',ev=>{const n=ev.target.closest&&ev.target.closest('.fz [data-tip]');if(!n||!n.matches(':focus-visible'))return fzTipOff();const r=n.getBoundingClientRect();fzTip(n,r.left+r.width/2,r.top+20)});
document.addEventListener('scroll',fzTipOff,true);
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
 const rowT=(L,L0,C)=>ty.map(t=>[t,agg(L.filter(e=>e.t===t)),agg(L0.filter(e=>e.t===t)),agg(C.filter(e=>e.t===t))]);
 const tbl=(rows,lab0)=>'<div class="scroll"><table><thead><tr><th>Tipo</th><th>Eventos</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>'+lab0+'</th><th>Var.</th></tr></thead><tbody>'+rows.map(([t,a,b,c])=>{const p=pct(c.R,b.R);return '<tr><td><span class="kind"'+styT(t)+'><i></i>'+T[t].n+'</span></td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td>'+eur(a.R)+'</td><td>'+eur(b.R)+'</td><td class="'+(p>=0?'up':'dw')+'">'+sg(p)+'</td></tr>'}).join('')+'</tbody></table></div>';
 if(st.rt==='actividad'){const g=actividad(y);body=g.body;title=g.title;kick=g.kick;kp=g.kp;copy=g.copy}
 else if(st.rt==='torneos'){const L=torL(y,st.rtm),L0=cpB(torL(y-1,st.rtm),y,st.rtm),C=cpA(L,y,st.rtm),t=tstat(L),t0=tstat(L0),c=tstat(C),p=pct(c.R,t0.R),pe=st.rtm===''?String(y):M[+st.rtm]+' de '+y,per0=(st.rtm===''?String(y-1):M[+st.rtm].slice(0,3)+' '+(y-1))+cpT(y,st.rtm);
  const ms=MOD.map(md=>{const a=tstat(L.filter(e=>e.sub===md)),z=tstat(L0.filter(e=>e.sub===md));return{md,a,z,p:pct(tstat(C.filter(e=>e.sub===md)).R,z.R)}}).filter(x=>x.a.n||x.z.n);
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
  kp=[['Resultado',eur(t.R),p],['Ingresos',eur(t.I),pct(c.I,t0.I)],['Gastos',eur(t.G),pct(c.G,t0.G)],['Torneos',String(t.n),pct(c.n,t0.n)],['Jugadores',String(t.jug),pct(c.jug,t0.jug)]];
  const mx=Math.max(1,...ms.map(x=>Math.max(x.a.I,x.z.I)));
  body=cpN(y,st.rtm)+clv(claves)+'<h3>Por modalidad</h3><div class="mcards">'+ms.map(x=>'<article data-st="--c:'+MC[x.md]+'"><h4><span class="dot"></span>'+esc(MS[x.md])+'</h4><b>'+eur(x.a.R)+'</b><em class="'+(x.p>=0?'up':'dw')+'">'+sg(x.p)+' frente a '+per0+'</em><div class="ig"><i data-st="width:'+(x.a.I/mx*100)+'%"></i><i class="gg" data-st="width:'+(x.a.G/mx*100)+'%"></i></div><p>'+x.a.n+' torneos · '+x.a.jug+' jugadores · margen '+mgT(x.a.mg)+'</p><p>Ingresos '+eur(x.a.I)+' · gastos '+eur(x.a.G)+'</p></article>').join('')+'</div><p class="cap">Barra de color: ingresos; barra gris: gastos.</p>'+
   '<h3>Tabla completa</h3>'+modTable(L,L0,per0,y,st.rtm)+
   '<h3>Detalle por torneo</h3>'+MOD.map(md=>{const l=L.filter(e=>e.sub===md).sort((a,b)=>a.a.localeCompare(b.a));if(!l.length)return '';const s=tstat(l);return '<details class="dt"><summary><span class="dot" data-st="--c:'+MC[md]+'"></span><b>'+esc(MS[md])+'</b><span>'+s.n+' torneos</span><span>'+eur(s.I)+' ingresos</span><strong>'+eur(s.R)+'</strong></summary><div class="scroll"><table><thead><tr><th>Torneo</th><th>Fecha</th><th>Jugadores</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Cuenta</th></tr></thead><tbody>'+l.map(e=>{const I0=sum(e.eco.i),G0=sum(e.eco.g);return '<tr class="click" data-o="'+esc(e.id)+'"><td>'+esc(e.short)+'</td><td>'+esc(sd(e.a))+'</td><td>'+(e.jug||'—')+'</td><td>'+eur(I0)+'</td><td>'+eur(G0)+'</td><td class="'+(I0-G0<0?'dw':'')+'">'+eur(I0-G0)+'</td><td>'+(e.a>TK?'Prevista':e.cerr?'Cerrada':'<span class="dw">Pendiente</span>')+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>Subtotal</td><td></td><td>'+s.jug+'</td><td>'+eur(s.I)+'</td><td>'+eur(s.G)+'</td><td>'+eur(s.R)+'</td><td></td></tr></tfoot></table></div></details>'}).join('')+
   '<h3>Conceptos de ingreso y gasto</h3>'+concepts(L)}
 else if(st.rt==='grupos'||st.rt==='eventos'){const g=genRep(st.rt,y,st.rtm);body=g.body;title=g.title;kick=g.kick;kp=g.kp;copy=g.copy}
 else if(st.rt==='mensual'){const L=inMonth(y,m,ty),L0=cpB(inMonth(y-1,m,ty),y,m),C=cpA(L,y,m),A=agg(L),B=agg(L0),c=agg(C),h=cpT(y,m),p=pct(c.R,B.R);
  title=eur(A.R)+' de resultado con '+A.n+' eventos con cuenta';kick='Informe mensual · '+M[m]+' de '+y;kp=[['Resultado',eur(A.R),p],['Ingresos',eur(A.I),pct(c.I,B.I)],['Gastos',eur(A.G),pct(c.G,B.G)],['Eventos',String(E.filter(e=>live(e)&&ym(e)===y+'-'+p2(m+1)).length),null]];copy=title+'. Ingresos '+eur(A.I)+', gastos '+eur(A.G)+'. '+M[m]+' de '+(y-1)+h+': '+eur(B.R)+(p===null?'':' ('+sg(p)+')')+'.';
  body='<p class="lead">Ingresos de '+eur(A.I)+' y gastos de '+eur(A.G)+'. En '+M[m].toLowerCase()+' de '+(y-1)+h+' el resultado fue '+eur(B.R)+(p===null?'.':' ('+sg(p)+').')+'</p>'+cpN(y,m)+tbl(rowT(L,L0,C),M[m].slice(0,3)+' '+(y-1)+h)+modT(L,L0,M[m].slice(0,3)+' '+(y-1)+h)+'<h3>Eventos del mes</h3><div class="list">'+L.sort((a,b)=>a.a.localeCompare(b.a)).map(e=>'<button type="button" class="item" data-o="'+esc(e.id)+'"'+sty(e)+'>'+chipFecha(e)+'<span class="copy"><small>'+esc(tipoTxt(e))+(e.eco.none?' · sin importes':' · ingresos '+eur(sum(e.eco.i))+' · gastos '+eur(sum(e.eco.g)))+'</small><b>'+esc(e.short)+'</b></span><span class="amt">'+(e.eco.none?'—':eur(sum(e.eco.i)-sum(e.eco.g)))+'</span>'+I.r+'</button>').join('')+'</div>'}
 else if(st.rt==='anual'){const L=inYear(y,ty),L0=cpB(inYear(y-1,ty),y),C=cpA(L,y),A=agg(L),B=agg(L0),c=agg(C),p=pct(c.R,B.R);
  title=eur(A.R)+' de resultado'+(p===null?'':', '+sg(p)+' frente a '+(y-1)+cpT(y));kick='Informe anual · '+y;kp=[['Resultado',eur(A.R),p],['Ingresos',eur(A.I),pct(c.I,B.I)],['Gastos',eur(A.G),pct(c.G,B.G)],['Eventos con cuenta',String(A.n),pct(c.n,B.n)]];copy=title+'. Ingresos '+eur(A.I)+', gastos '+eur(A.G)+', '+A.n+' eventos.';
  body='<p class="lead">Ingresos de '+eur(A.I)+', gastos de '+eur(A.G)+' y '+A.n+' eventos con cuenta.'+(A.prev?' Incluye '+eur(A.prev)+' de eventos aún no celebrados.':'')+'</p>'+cpN(y)+tbl(rowT(L,L0,C),'Res. '+(y-1)+cpT(y))+modT(L,L0,(y-1)+cpT(y))+'<h3>Por meses</h3><div class="scroll"><table><thead><tr><th>Mes</th><th>Eventos</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th></tr></thead><tbody>'+M.map((mn,i)=>{const a=agg(inMonth(y,i,ty));return '<tr class="click" data-am="'+i+'" data-ay="'+y+'"><td>'+mn+'</td><td>'+a.n+'</td><td>'+eur(a.I)+'</td><td>'+eur(a.G)+'</td><td>'+eur(a.R)+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>Total</td><td>'+A.n+'</td><td>'+eur(A.I)+'</td><td>'+eur(A.G)+'</td><td>'+eur(A.R)+'</td></tr></tfoot></table></div>'}
 else{const mx=Math.max(1,...M.flatMap((_,i)=>[agg(inMonth(y,i,ty)).I,agg(inMonth(y-1,i,ty)).I]));const LY=inYear(y,ty),LC=cpA(LY,y),LP=cpB(inYear(y-1,ty),y),A=agg(LY),B=agg(LP),c=agg(LC),h=cpT(y),p=pct(c.I,B.I);
  title='Ingresos '+(p===null?'sin comparación':sg(p))+' frente a '+(y-1)+h;kick='Comparativo · '+y+' y '+(y-1);kp=[['Ingresos '+y,eur(A.I),p],['Ingresos '+(y-1)+h,eur(B.I),null],['Resultado '+y,eur(A.R),pct(c.R,B.R)],['Resultado '+(y-1)+h,eur(B.R),null]];copy=title+'. '+y+': '+eur(A.I)+'; '+(y-1)+h+': '+eur(B.I)+'.';
  body='<p class="lead">Ingresos de cada mes: '+y+' en azul y '+(y-1)+' en gris.'+(agg(inYear(y-1,ty)).n?'':' No hay importes registrados de '+(y-1)+': la comparación no es concluyente.')+'</p>'+cpN(y)+'<div class="pairs">'+M.map((mn,i)=>{const a=agg(inMonth(y,i,ty)).I,b=agg(inMonth(y-1,i,ty)).I,q=pct(agg(cpA(inMonth(y,i,ty),y,i)).I,agg(cpB(inMonth(y-1,i,ty),y,i)).I);return '<div><h4>'+mn+'<span class="'+(q>=0?'up':'dw')+'">'+(q===null||cpE(y,i)===2?'':sg(q))+'</span></h4><div class="pair a"><span>'+y+'</span><div class="tr"><i data-st="width:'+(a/mx*100)+'%"></i></div></div><div class="pair b"><span>'+(y-1)+'</span><div class="tr"><i data-st="width:'+(b/mx*100)+'%"></i></div></div></div>'}).join('')+'</div><h3>Por tipo</h3>'+tbl(rowT(LY,LP,LC),'Res. '+(y-1)+h)+modT(LY,LP,(y-1)+h)}
 st.copy=copy;
 const yrs=YEARS.length?YEARS:[y];
 const RT=[['actividad','Actividad'],['torneos','Torneos'],['grupos','Grupos'],['eventos','Eventos'],['mensual','Mensual'],['anual','Anual'],['comparativo','Comparativo']];
 return '<div class="heading"><h1>Informes <span>'+y+'</span></h1><span class="eyebrow">Dirección y Finanzas</span></div><section class="paper pan rep"><div class="ctl"><div class="seg modes" role="group" aria-label="Informe">'+RT.map(([k,n])=>'<button type="button" data-rt="'+k+'" aria-pressed="'+(st.rt===k)+'">'+n+'</button>').join('')+'</div>'+(['torneos','grupos','eventos'].includes(st.rt)?'<select class="sel" id="rTM" aria-label="Periodo"><option value="">Todo el año</option>'+M.map((n,i)=>'<option value="'+i+'"'+(String(i)===st.rtm?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+(st.rt==='mensual'?'<select class="sel" id="rM" aria-label="Mes">'+M.map((n,i)=>'<option value="'+i+'"'+(i===m?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+'<select class="sel" id="rY" aria-label="Año">'+yrs.map(v=>'<option'+(v===y?' selected':'')+'>'+v+'</option>').join('')+'</select><button class="cp" id="cp" type="button">Copiar resumen</button><button class="cp2" id="pr" type="button">Imprimir</button></div><p class="kick">'+esc(kick)+'</p><h2>'+esc(title)+'</h2>'+(kp.length?'<div class="kstrip">'+kp.map(([l,v,q])=>'<div><small>'+esc(l)+'</small><b>'+esc(v)+'</b>'+(q===null||q===undefined?'':'<em class="'+(q>=0?'up':'dw')+'">'+sg(q)+'</em>')+'</div>').join('')+'</div>':'')+body+'<p class="cap foot">Importes sin IVA, por fecha del evento. Control de gestión, no contabilidad oficial. El restaurante no lleva importes.</p></section>'}

/* ---------- V16 · búsqueda global (sin acentos, en todo el calendario, no solo en el periodo visible) ---------- */
function buscaHtml(){const q=norm(st.q);const L=E.filter(e=>st.on[e.t]&&visF(e)&&txtBusca(e).includes(q)).sort((x,y)=>{const fx=x.b>=TK?0:1,fy=y.b>=TK?0:1;return fx-fy||(fx?y.a.localeCompare(x.a):x.a.localeCompare(y.a))});
 return '<div class="vpaper vsearch" role="region" aria-label="Resultados de la búsqueda"><div class="vspread"><b>'+L.length+(L.length===1?' resultado':' resultados')+' para «'+esc(st.q)+'» en todo el calendario</b><button type="button" class="ghost" data-clear>Quitar la búsqueda</button></div>'+(L.length?L.slice(0,8).map(e=>fila(e,0)).join(''):'<p class="muted">Sin coincidencias. La búsqueda no distingue acentos ni mayúsculas.</p>')+(L.length>8?'<p class="cap">Y '+(L.length-8)+' más: sigue escribiendo para afinar. Los primeros son los próximos.</p>':'')+'</div>'}

/* ---------- pintar ---------- */
function draw(){const B=document.body;if(st.tab==='cal'){if(['semana','dia','plan'].includes(st.v)){st.y=+st.sd.slice(0,4);st.m=+st.sd.slice(5,7)-1}else if(st.v!=='ano'&&st.sd.slice(0,7)!==key(st.y,st.m,1).slice(0,7))st.sd=st.y===now.getFullYear()&&st.m===now.getMonth()?TK:key(st.y,st.m,1)}
 B.dataset.tab=st.tab;B.dataset.v=st.v;
 const W=$('aviso');if(W){const u=st.undo&&Date.now()<st.undo.until?st.undo:null;W.hidden=!LOADERR&&!st.toast&&!u;W.className='aviso'+(LOADERR?' err':'');
  W.innerHTML=LOADERR?esc(LOADERR)+(LOADED?' Se muestran los datos leídos a las '+esc(LOADED.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}))+'.':'')+' <button type="button" id="recargar">Reintentar</button>':esc(st.toast||'')+(u?' <button type="button" id="deshacer">Deshacer</button>':'');
  if(st.toast||u){const t=st.toast,uu=u;setTimeout(()=>{if(st.toast===t&&st.undo===uu){st.toast='';if(uu)st.undo=null;const w=$('aviso');if(w&&!LOADERR)w.hidden=true}},u?Math.max(1000,u.until-Date.now()):3500)}}
 const sy=$('syncBtn');if(sy){const s=syncEstado();sy.className='sync '+s;sy.title={ok:'Datos al día',warn:'Falta la pasada de hoy de GolfDirecto',old:'Datos de GolfDirecto antiguos',nd:'Sin sincronización registrada',err:'Error al leer el calendario'}[s];sy.setAttribute('aria-label','Estado de los datos: '+sy.title)}
 document.querySelectorAll('[data-tab]').forEach(b=>{if(b.tagName==='BUTTON'){b.setAttribute('aria-current',b.dataset.tab===st.tab?'page':'false');b.classList.toggle('on',b.dataset.tab===st.tab)}});
 if(!LOADED){$('view').innerHTML='<div class="empty vpaper">'+(LOADERR?'No se ha podido cargar el calendario. Esto no significa que no haya eventos.':'<span class="spin" aria-hidden="true"></span>Cargando el calendario…')+'</div>';$('chips').innerHTML='';return}
 document.querySelectorAll('#vseg [data-v]').forEach(n=>{n.setAttribute('aria-pressed',n.dataset.v===st.v);n.classList.toggle('active',n.dataset.v===st.v)});
 const cal=st.tab==='cal',nav=cal||st.tab==='fin';$('vseg').hidden=!cal;$('find').hidden=!cal;$('hoy').hidden=!nav;$('prev').hidden=$('nxt').hidden=!nav;$('chips').hidden=!cal;const gd0=$('goDate');if(gd0){gd0.hidden=!cal;gd0.value=st.sd}
 const per=cal&&st.v==='semana'?['Semana anterior','Semana siguiente']:cal&&st.v==='dia'?['Día anterior','Día siguiente']:cal&&st.v==='plan'?['30 días antes','30 días después']:cal&&st.v!=='ano'?['Mes anterior','Mes siguiente']:['Año anterior','Año siguiente'];$('prev').setAttribute('aria-label',per[0]);$('nxt').setAttribute('aria-label',per[1]);
 const ab=$('avBadge');if(ab){const n=todosAvisos().filter(x=>x.n===0&&!x.rv&&x.e.b>=TK).length+avisosGlobales().filter(g=>g.n===0).length;ab.textContent=n?String(n):'';ab.hidden=!n}
 $('lbl').innerHTML=st.tab==='inf'?'Informes <span>'+(st.ry||st.y)+'</span>':st.tab==='fin'?'Finanzas <span>'+st.y+'</span>':st.tab==='av'?'Avisos':st.tab==='pl'?'Planificación':st.tab==='pet'?'Peticiones':st.v==='ano'?'Temporada <span>'+st.y+'</span>':st.v==='semana'?(()=>{const a=lunes(st.sd),b=addD(a,6);return esc(sd(a)+' – '+sd(b))+' <span>'+b.slice(0,4)+'</span>'})():st.v==='dia'?esc(ld(st.sd).replace(/ \d{4}$/,''))+' <span>'+st.sd.slice(0,4)+'</span>':st.v==='plan'?'90 días <span>desde '+esc(sd(st.sd))+'</span>':esc(M[st.m])+' <span>'+st.y+'</span>';
 $('view').innerHTML=st.tab==='fin'?fin():st.tab==='inf'?inf():st.tab==='av'?avisosTab():st.tab==='pl'?planTab():st.tab==='pet'?'':(st.q?buscaHtml():'')+(st.v==='ano'?ano():st.v==='mes'?mes():st.v==='semana'?semana():st.v==='dia'?dia():st.v==='plan'?plan90():agenda());
 line();save();fixSt();dlgRefresh();if(AlCargar)AlCargar()}
let AlCargar=null;
function redraw(){const a=document.activeElement,id=a&&a.id,s=a&&('selectionStart' in a)?a.selectionStart:null;draw();if(id){const n=$(id);if(n&&n!==document.activeElement){n.focus({preventScroll:true});try{if(s!==null&&n.setSelectionRange)n.setSelectionRange(s,s)}catch(e){}}}}
function shift(n){if(st.tab==='cal'&&st.v==='semana')st.sd=addD(st.sd,7*n);
 else if(st.tab==='cal'&&st.v==='dia')st.sd=addD(st.sd,n);
 else if(st.tab==='cal'&&st.v==='plan')st.sd=addD(st.sd,30*n);
 else if(st.v==='ano'||st.tab!=='cal')st.y+=n;
 else{st.m+=n;if(st.m<0){st.m=11;st.y--}if(st.m>11){st.m=0;st.y++}st.fut=false;st.sd=key(st.y,st.m,Math.min(+st.sd.slice(8,10),lastDay(st.y,st.m)))}
 if(st.tab==='cal'&&['semana','dia','plan'].includes(st.v)){st.y=+st.sd.slice(0,4);st.m=+st.sd.slice(5,7)-1}
 st.focus=null;draw()}
function hoy(){st.y=now.getFullYear();st.m=now.getMonth();st.sd=TK;st.focus=null;st.fut=st.v==='agenda';draw()}
function go(h){history.replaceState(null,'','#'+h);route();draw()}
const goTab=t=>go(t==='cal'?st.v:HASH[t]||st.v);
function closePop(){let c=false;if(st.fpop){st.fpop=false;c=true;const p=$('fPop'),b=$('fBtn');if(p)p.hidden=true;if(b)b.setAttribute('aria-expanded','false')}if(st.xpop){st.xpop=false;c=true;const p=$('xPop'),b=$('xBtn');if(p)p.hidden=true;if(b)b.setAttribute('aria-expanded','false')}return c}
function closeMenu(){const m=$('umMenu'),b=$('umBtn');if(m&&!m.hidden){m.hidden=true;if(b)b.setAttribute('aria-expanded','false')}}
function clearFilters(){st.q='';st.mod='';st.pub='';st.est='';st.resp='';st.esp='';TK0.forEach(k=>st.on[k]=true);const q=$('q');if(q)q.value=''}
function irDia(k){st.sd=k;st.y=+k.slice(0,4);st.m=+k.slice(5,7)-1;st.focus=null;dlgClose();go('dia')}
function plDesde(e){const M=e.man||{},fe=e.fe||{},sl=fe.salida||{};const tipo=M.salida_tipo||({tiro:'A tiro',dos_tees:'Por los tees 1 y 10'}[sl.tipo]||'');
 st.pl={jug:String(e.cupoN||e.insN||''),pp:String(M.por_partido||4),iv:String(M.intervalo||10),modo:tipo==='A tiro'?'tiro':tipo==='Por los tees 1 y 10'?'2':'1',h1:M.salida_hora||sl.hora||e.h||'08:30',dur:'270',hoyos:String(M.hoyos||(fe.juego&&fe.juego.hoyos)||e.hoyos||18),dobles:false,fecha:e.a};dlgClose();go('planificacion')}
function leePl(){const p=st.pl;p.jug=val('plJug');p.pp=val('plPp')||p.pp;p.modo=val('plModo')||p.modo;if($('plIv'))p.iv=val('plIv');p.h1=val('plH1');p.hoyos=val('plHoy')||p.hoyos;p.dur=val('plDur');p.fecha=val('plFec');p.dobles=!!($('plDob')&&$('plDob').checked)}
function leeFl(){const f=st.fl;f.desde=val('flD');f.hasta=val('flH');f.nec=val('flN')||f.nec;f.h1=val('flH1');f.h2=val('flH2')}

document.addEventListener('click',ev=>{const t=ev.target;
 const D=$('ficha');
 if(D&&t===D){const r=D.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom){dlgClose();return}}
 if(!t.closest('#umBtn,#umMenu'))closeMenu();
 if(!t.closest('.fwrap'))closePop();
 const tr=t.closest('tr[data-o]');if(tr){st.day=null;return open(tr.dataset.o)}
 const trm=t.closest('tr[data-am]');if(trm){st.y=+trm.dataset.ay;st.m=+trm.dataset.am;st.fut=false;return go('mes')}
 const b=t.closest('button');if(!b){const c=t.closest('[data-cell]');if(c&&!t.closest('#ficha')){st.sd=c.dataset.cell;st.focus=null;if(diaEstrecho(st.sd))return;draw()}return}if(b.disabled)return;
 if(b.id==='umBtn'){const m=$('umMenu');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));return}
 if(b.id==='ccPwdOpen'){closeMenu();setTimeout(()=>window.scrollTo(0,0),0);return}
 if(b.id==='fBtn'){const o=!st.fpop;closePop();st.fpop=o;const p=$('fPop');if(p)p.hidden=!o;b.setAttribute('aria-expanded',String(o));return}
 if(b.id==='xBtn'){const o=!st.xpop;closePop();st.xpop=o;const p=$('xPop');if(p)p.hidden=!o;b.setAttribute('aria-expanded',String(o));return}
 if(b.hasAttribute('data-fclose')){closePop();return}
 if(b.id==='fClear'||b.hasAttribute('data-clear')){clearFilters();st.fpop=false;return draw()}
 if(b.hasAttribute('data-close'))return dlgClose();
 if(b.id==='deshacer')return deshacer();
 if(b.id==='syncBtn'||b.hasAttribute('data-sync')){st.form={kind:'sync'};st.sel=null;st.day=null;return dlgOpen()}
 if(b.dataset.tab){dlgClose();return goTab(b.dataset.tab)}
 if(b.dataset.tabgo){dlgClose();return goTab(b.dataset.tabgo)}
 if(b.dataset.avcod!==undefined){st.avc=b.dataset.avcod;if(st.avc)st.avh='90';dlgClose();return st.tab==='av'?draw():go('avisos')}
 if(b.dataset.avrev){if(!DIR||!capA())return;st.form={kind:'avrev',k:b.dataset.avrev};st.sel=null;st.day=null;return dlgOpen()}
 if(b.dataset.avreab){return reabrir(b.dataset.avreab)}
 if(b.dataset.avn!==undefined){st.avn=b.dataset.avn;return draw()}
 if(b.dataset.avo){const e=E.find(x=>x.id===b.dataset.avo);if(!e)return;st.day=null;st.focus=e.id;return open(e.id,secOk(e,b.dataset.avs||'res'))}
 if(b.dataset.rt){st.rt=b.dataset.rt;return draw()}
 if(b.dataset.io){st.io=b.dataset.io;return draw()}
 if(b.dataset.ft){if(b.closest('#ficha')){st.ft=b.dataset.ft;return dlgOpen()}return}
 if(b.dataset.sec){if(!st.sel||!edSel())return;st.form={kind:'sec',id:st.sel,sec:b.dataset.sec,back:1};return dlgOpen()}
 if(b.dataset.tform){st.form={kind:'tareas',id:b.dataset.tform,back:1};return dlgOpen()}
 if(b.dataset.tdone!==undefined)return toggleTarea(b.dataset.tdone);
 if(b.dataset.trm!==undefined){leeTareas();st.form.L.splice(+b.dataset.trm,1);return dlgOpen()}
 if(b.id==='tAdd')return addTarea();
 if(b.dataset.mover){const e=E.find(x=>x.id===b.dataset.mover);if(!e)return;st.form={kind:'mover',id:e.id,to:e.a,back:1};st.sel=e.id;return dlgOpen()}
 if(b.dataset.plcalc){const e=E.find(x=>x.id===b.dataset.plcalc);if(e)plDesde(e);return}
 if(b.dataset.fld!==undefined){leeFl();const i=+b.dataset.fld,L=st.fl.dias;st.fl.dias=L.includes(i)?L.filter(x=>x!==i):L.concat(i).sort();return draw()}
 if(b.dataset.ics1){const e=E.find(x=>x.id===b.dataset.ics1);if(e)ics([e],'evento-cng-'+e.a+'.ics');return}
 if(b.id==='cp'){const done=x=>{b.textContent=x;setTimeout(()=>{b.textContent='Copiar resumen'},2500)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(st.copy||'').then(()=>done('Copiado'),()=>done('No se pudo copiar'));else done('No se pudo copiar');return}
 if(b.id==='pr'){window.print();return}
 if(b.dataset.del)return delApunte(b.dataset.del);
 if(b.id==='nuevo')return nuevo(st.tab==='cal'&&st.sd?st.sd:TK);
 if(b.id==='gdAhora')return gdAhora();
 if(b.id==='csv'){closePop();return csv()}
 if(b.id==='ics'){closePop();return ics()}
 if(b.id==='imp'){closePop();return imprimir()}
 if(b.dataset.kind!==undefined){const k=b.dataset.kind,only=soloTipo();TK0.forEach(t=>st.on[t]=!k||k===only?true:t===k);return draw()}
 if(b.dataset.kind2){const f=st.form;if(!f)return;f.draft={nombre:val('fNom')||val('nNom'),ini:val('fIni')||val('nIni'),fin:val('fFin')||val('nFin')};f.tipo=b.dataset.kind2;return dlgOpen()}
 if(b.dataset.new)return nuevo(b.dataset.new);
 if(b.dataset.goday){const k=b.dataset.goday;if(b.closest('#ficha')){st.sel=null;st.day=null}return irDia(k)}
 if(b.dataset.sd){st.sd=b.dataset.sd;st.focus=null;if(!b.closest('#ficha')&&diaEstrecho(st.sd))return;return draw()}
 if(b.dataset.yd){const k=b.dataset.yd,es=on(k);st.sd=k;st.y=+k.slice(0,4);st.m=+k.slice(5,7)-1;if(!es.length){if(EDIT)return nuevo(k);return go('dia')}st.form=null;if(es.length===1){st.day=null;return open(es[0].id)}st.day=k;st.sel=null;return dlgOpen()}
 if(b.dataset.dup){const e=E.find(x=>x.id===b.dataset.dup);if(!e)return;st.form=e.t==='torneo'?{kind:'dup',id:e.id,modo:'copia',back:1}:{kind:'nuevo',tipo:e.t,from:e.id,fecha:e.a,back:1};return dlgOpen()}
 if(b.dataset.ned){st.form={kind:'dup',id:b.dataset.ned,modo:'edicion',back:1};return dlgOpen()}
 if(b.dataset.can)return cambiaCancel(b.dataset.can,true);
 if(b.dataset.rec)return cambiaCancel(b.dataset.rec,false);
 if(b.id==='nAdd'){const v=val('nExtra'),f=st.form;if(f&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!f.extra.includes(v)&&v!==val('nIni')&&f.extra.length<19){f.extra.push(v);f.extra.sort();$('nExtra').value='';pintaExtra()}return}
 if(b.dataset.rmx){const f=st.form;if(f){f.extra=f.extra.filter(x=>x!==b.dataset.rmx);pintaExtra()}return}
 if(b.dataset.edit){st.form={kind:'ev',id:b.dataset.edit,back:1};return dlgOpen()}
 if(b.dataset.ges){const e=E.find(x=>x.id===b.dataset.ges);st.form=e&&e.t==='torneo'?{kind:'sec',id:b.dataset.ges,sec:'fin',back:1}:{kind:'ges',id:b.dataset.ges,back:1,ft:st.ft};return dlgOpen()}
 if(b.hasAttribute('data-back')){st.form=null;return st.sel?dlgOpen():dlgClose()}
 if(b.id==='fDel')return delEvento();
 if(b.id==='recargar')return load();
 if(b.dataset.v){st.fut=MOVIL&&b.dataset.v==='agenda';if(b.dataset.v==='plan'&&st.sd<TK)st.sd=TK;return go(b.dataset.v)}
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
 if(b.id==='hoy')return hoy();
});
document.addEventListener('submit',ev=>{const id=ev.target.id;if(!['gF','fEv','fGe','fSec','fNT','fDu','fTa','fMv','fAv','plF','flF'].includes(id))return;ev.preventDefault();if(id==='plF'||id==='flF')return;if(!EDIT)return;
 if(id==='gF')addApunte();if(id==='fEv')saveEvento();if(id==='fGe')saveGestion();if(id==='fSec')saveSec();if(id==='fNT')saveNT();if(id==='fDu')saveDup();if(id==='fTa')saveTareas();if(id==='fMv')saveMover();if(id==='fAv')saveAvRev()});
document.addEventListener('change',ev=>{const t=ev.target,i=t.id;
 if(i==='goDate'){const v=t.value;if(/^\d{4}-\d{2}-\d{2}$/.test(v)){st.sd=v;st.y=+v.slice(0,4);st.m=+v.slice(5,7)-1;st.fut=false;st.focus=null;draw()}return}
 if(i==='selEst'){st.est=t.value;st.fpop=true;return draw()}
 if(i==='selResp'){st.resp=t.value;st.fpop=true;return draw()}
 if(i==='selEsp'){st.esp=t.value;st.fpop=true;return draw()}
 if(i==='selCol'){st.colMod=t.value==='mod';st.fpop=true;return draw()}
 if(i==='avH'){st.avh=t.value;return draw()}if(i==='avT'){st.avt=t.value;return draw()}
 if(t.closest&&t.closest('#plF')){leePl();return redraw()}
 if(t.closest&&t.closest('#flF')){leeFl();return redraw()}
 if(i==='mvIni'&&st.form&&st.form.kind==='mover'){if(/^\d{4}-\d{2}-\d{2}$/.test(t.value)){st.form.to=t.value;dlgOpen();const n=$('mvIni');if(n)n.focus()}return}
 if(i==='nTpl'&&st.form){const f=st.form;f.draft={nombre:val('nNom'),ini:val('nIni'),fin:val('nFin')};f.tpl=t.value;return dlgOpen()}
 if(i==='fTipo'&&t.tagName==='SELECT'){const mt=t.value==='mantenimiento',a=$('fSubWrap'),b2=$('fSubMWrap'),p=$('fPaisWrap'),g=$('fGrpWrap');if(a)a.hidden=mt;if(b2)b2.hidden=!mt;if(p)p.hidden=t.value!=='grupo';if(g)g.hidden=t.value!=='grupo'}
 if(t.closest&&t.closest('#fNT'))previewNT();if(t.closest&&t.closest('#fEv'))previewEv();
 if(i==='rM'){st.rm=+t.value;draw()}if(i==='rTM'){st.rtm=t.value;draw()}if(i==='rY'){st.ry=+t.value;draw()}if(i==='pub'){st.pub=t.value;st.fpop=true;draw()}
 if(i==='selMod'||i==='selMod2'){const v=t.value;st.mod=v===''?'':v==='ab'?'ab':MODK[v]||'';if(st.mod)st.on.torneo=true;st.fpop=true;draw()}});
document.addEventListener('input',ev=>{const t=ev.target;if(t.closest&&t.closest('#fNT'))previewNT();if(t.closest&&t.closest('#fEv'))previewEv();
 if(t.id==='q'){st.q=t.value.trim();st.fut=false;draw()}
 if(t.closest&&t.closest('#plF')&&t.type!=='date'&&t.type!=='checkbox'&&t.tagName!=='SELECT'){leePl();redraw()}
 if(t.id==='iq'){st.iq=t.value.trim();const p=t.selectionStart;draw();const n=$('iq');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener('keydown',e=>{const D=$('ficha');
 if(e.key==='Escape'){if(closePop())return;const m=$('umMenu');if(m&&!m.hidden){closeMenu();$('umBtn').focus();return}if(st.q&&document.activeElement===$('q')){clearFilters();draw();return}}
 if(D&&D.open)return;
 if(e.target.matches('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='/'){e.preventDefault();const q=$('q');if(q&&!q.hidden){if(st.tab!=='cal')goTab('cal');q.focus()}return}
 if(st.tab==='inf'||st.tab==='av'||st.tab==='pl')return;
 if(e.key==='t'||e.key==='T'){hoy();return}
 if((e.key==='n'||e.key==='N')&&EDIT){e.preventDefault();nuevo(st.tab==='cal'?st.sd:TK);return}
 const n='123456'.indexOf(e.key);if(n>=0&&st.tab==='cal'){go(VIEWS[n]);return}
 if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1)});
/* V16 · arrastrar para reprogramar (solo Dirección; siempre con confirmación) */
const limpiaDrop=()=>document.querySelectorAll('.dropto,.dragging').forEach(n=>n.classList.remove('dropto','dragging'));
document.addEventListener('dragstart',ev=>{const b=ev.target.closest&&ev.target.closest('.vev[draggable="true"]');if(!b||!EDIT)return;DRAG={id:b.dataset.o,d:b.dataset.d};try{ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',b.dataset.o)}catch(x){}b.classList.add('dragging')});
document.addEventListener('dragover',ev=>{if(!DRAG)return;const c=ev.target.closest&&ev.target.closest('[data-cell]');if(!c)return;ev.preventDefault();try{ev.dataTransfer.dropEffect='move'}catch(x){}document.querySelectorAll('.dropto').forEach(n=>{if(n!==c)n.classList.remove('dropto')});c.classList.add('dropto')});
document.addEventListener('drop',ev=>{if(!DRAG)return;const c=ev.target.closest&&ev.target.closest('[data-cell]');ev.preventDefault();const g=DRAG;DRAG=null;limpiaDrop();if(!c)return;const k=c.dataset.cell,e=E.find(x=>x.id===g.id);if(!e||!k||k===g.d)return;
 st.form={kind:'mover',id:e.id,to:addD(e.a,dd(g.d,k)),back:0};st.sel=e.id;st.day=null;dlgOpen()});
document.addEventListener('dragend',()=>{DRAG=null;limpiaDrop()});
(()=>{const D=$('ficha');if(!D)return;D.addEventListener('cancel',ev=>{ev.preventDefault();if(st.form&&st.form.back&&st.sel){st.form=null;return dlgOpen()}if(st.sel&&st.day){st.sel=null;return dlgOpen()}dlgClose()});D.addEventListener('close',()=>{if(st.sel||st.day||st.form){st.sel=null;st.day=null;st.form=null}})})();
addEventListener('hashchange',()=>{route();draw()});
let rz,lw=innerWidth;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!==lw){lw=innerWidth;draw()}},150)});
function fixSt(){document.querySelectorAll('[data-st]').forEach(n=>{n.getAttribute('data-st').split(';').forEach(d=>{const k=d.indexOf(':');if(k>0)n.style.setProperty(d.slice(0,k).trim(),d.slice(k+1).trim())});n.removeAttribute('data-st')})}
let watch=null;
const busyUi=()=>{const D=$('ficha');return (D&&D.open)||st.form||st.fpop||st.xpop||DRAG||(document.activeElement&&document.activeElement.matches('input,select,textarea'))};
/* V16 · cambio de día con la página abierta (medianoche de Madrid): «hoy», avisos y plazos se recalculan sin recargar */
function cambioDia(){const k=hoyMadrid();if(k===TK)return false;const era=TK;TK=k;now=fd(k);TOM=addD(k,1);ISS=new Map();AV=null;if(st.sd===era)st.sd=k;if(!busyUi())draw();return true}
/* 4.3.1: las cuentas de fuera del CNG y de la RFEG no fichan en GolfManager */
function externo(s){const m=String(s&&s.user&&s.user.email||'').toLowerCase();document.body.classList.toggle('externo',!!m&&!/@(cngolf|rfegolf)\.es$/.test(m))}
function start(){const api=window.CNGCalendarioCompartido;if(!api||!api.sb)return;
 api.sb.auth.onAuthStateChange((ev,s)=>{externo(s);document.body.classList.toggle('in',!!s);if(s){if(!LOADED&&!BUSY)setTimeout(load,0)}else{E=[];LOADED=null;ROL=null;ECO=false;EDIT=DIR=ECOED=false;PT=[];CAP={};document.body.classList.remove('eco','edit');dlgClose()}});
 api.sb.auth.getSession().then(r=>{const ok=!!(r&&r.data&&r.data.session);externo(ok?r.data.session:null);document.body.classList.toggle('in',ok);if(ok)load()}).catch(()=>{});
 /* Actualización automática cada 5 minutos con la página visible, sin ficha ni formulario abiertos y sin estar escribiendo. */
 clearInterval(watch);watch=setInterval(()=>{cambioDia();if(LOADED&&document.visibilityState==='visible'&&!busyUi())load()},5*60*1000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cambioDia()})}
/* ---------- alta y edición (solo Dirección; Supabase lo vuelve a comprobar con es_sergio) ---------- */
const opt=(v,l,s)=>'<option value="'+esc(v)+'"'+(s?' selected':'')+'>'+esc(l)+'</option>';
const fld=(lab,html,cls)=>'<label class="f'+(cls?' '+cls:'')+'"><span>'+lab+'</span>'+html+'</label>';
const inp=(id,v,extra)=>'<input id="'+id+'" value="'+esc(v??'')+'" '+(extra||'type="text"')+'>';
const selKV=(id,lab,ops,v)=>fld(lab,'<select id="'+id+'">'+ops.map(([k,n])=>opt(k,n,String(v??'')===k)).join('')+'</select>');
function kindsBar(cur){if(!st.form||st.form.kind!=='nuevo'||st.form.from||EVT.filter(x=>PT.includes(x)).length<2)return '';
 return '<div class="kinds" role="group" aria-label="Qué quieres crear">'+[['torneo','Torneo',I.golf],['grupo','Extranjeros',I.group],['rest','Restaurante',I.meal],['mant','Mantenimiento',I.maint],['otro','Otro evento',I.other]].filter(x=>edT(x[0])).map(([k,n,i])=>'<button type="button" data-kind2="'+k+'" class="'+(k===cur?'active':'')+'"'+styT(k)+' aria-pressed="'+(k===cur)+'">'+i+'<span>'+n+'</span></button>').join('')+'</div>'}
function gesCampos(e){const p=e.eco.pres||{i:0,g:0};
 return '<p class="eyebrow">Gestión económica</p>'+(e.t==='torneo'?'<div class="f2">'+fld('Modalidad comercial','<select id="gMod">'+MOD.map(m=>opt(KMOD[m],m,e.sub===m)).join('')+'</select>')+fld('Jugadores (participación real)',inp('gJug',e.jug,'type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+(e.modProv?'<p class="cap">Ahora está con la clasificación provisional por código'+(e.codigo?' ('+esc(e.codigo)+')':'')+'. Al guardar queda fijada.</p>':''):'')+
 '<div class="f2">'+fld('Ingresos previstos (€)',inp('gPi',p.i||'','type="number" min="0" step="0.01" inputmode="decimal"'))+fld('Gastos previstos (€)',inp('gPg',p.g||'','type="number" min="0" step="0.01" inputmode="decimal"'))+'</div>'+
 '<label class="chk"><input id="gCer" type="checkbox"'+(e.cerr?' checked':'')+'> Cuenta cerrada: ya están todos los ingresos y gastos</label>'}
function gesTocado(){return ['gJug','gPi','gPg'].some(i=>$(i)&&$(i).value!==$(i).defaultValue)||($('gCer')&&$('gCer').checked!==$('gCer').defaultChecked)||($('gMod')&&[...$('gMod').options].some(o=>o.selected!==o.defaultSelected))}
function gesFila(e){const m=$('fMsg');const pi=centsOf(val('gPi')),pg=centsOf(val('gPg')),jug=e.t==='torneo'?intOrNull(val('gJug')):null;
 if(Number.isNaN(pi)||Number.isNaN(pg)){m.textContent='Los importes tienen que ser números positivos.';return null}if(Number.isNaN(jug)){m.textContent='Los jugadores tienen que ser un número entero.';return null}
 const row={origen:e.src,ref:e.ref,presupuesto_ingresos_cents:pi,presupuesto_gastos_cents:pg,cerrada:$('gCer').checked};if(e.t==='torneo'){row.modalidad=val('gMod');row.jugadores=jug}return row}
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
function nuevo(k,tipo){if(!EDIT)return;tipo=tipo||'torneo';if(!edT(tipo))tipo=['torneo','grupo','mant','rest','otro'].find(edT);if(!tipo)return;st.form={kind:'nuevo',tipo,fecha:/^\d{4}-\d{2}-\d{2}$/.test(k||'')?k:TK,extra:[]};st.sel=null;st.day=null;dlgOpen()}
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
async function cambiaCancel(id,cancel){const e=E.find(x=>x.id===id);if(!e||!edE(e))return;
 if(!confirm(cancel?'¿Cancelar «'+e.short+'»? Sigue en el calendario, tachado, y se puede recuperar.':'¿Recuperar «'+e.short+'»?'))return;
 const ok=e.src==='competicion'?await write(sb=>sb.rpc('tor_editar',{p_id:e.ref,p_campos:Object.assign({},e.man||{},{estado_plan:cancel?'cancelado':'provisional'}),p_rev:e.manRev||0}),cancel?'Torneo cancelado':'Torneo recuperado')
  :await write(sb=>evUp(sb,e.ref,{estado:cancel?'cancelado':'programado'}),cancel?'Evento cancelado':'Evento recuperado');
 if(ok&&E.find(x=>x.id===id)){st.sel=id;st.form=null;dlgOpen()}}

/* ---------- V16 · alta y edición de eventos: ficha del grupo (si existe eventos_cng.detalle), personal y repetición ---------- */
const REP={'':'No se repite',semanal:'Cada semana',quincenal:'Cada 2 semanas',mensual:'Cada mes (mismo día)'};
function repeticiones(ini,rep,hasta){if(!rep||!/^\d{4}-\d{2}-\d{2}$/.test(ini))return[ini];const out=[ini];if(!/^\d{4}-\d{2}-\d{2}$/.test(hasta||'')||hasta<=ini)return out;const[y,m,d]=ini.split('-').map(Number);
 for(let i=1;i<=400&&out.length<52;i++){let k;if(rep==='mensual'){const dt=new Date(y,m-1+i,d);if(dt.getDate()!==d)continue;k=key(dt.getFullYear(),dt.getMonth(),d)}else k=addD(ini,(rep==='semanal'?7:14)*i);if(k>hasta)break;out.push(k)}return out}
function formEvento(e,ges){const f=st.form||{};const src=!e&&f.from?E.find(x=>x.id===f.from):null;
 if(e&&f.visto===undefined)f.visto=e.upd||null;
 const x=e?Object.assign({},e.raw):src?Object.assign({},src.raw,{id:undefined,estado:'propuesta',nombre:String(src.raw.nombre||'')+' (copia)'}):{tipo:TIPO_DB[f.tipo]||'otro',estado:'propuesta',publico:!DIR&&!ECO,fecha_inicio:f.fecha||TK};
 if(src&&x.detalle&&typeof x.detalle==='object'){x.detalle=Object.assign({},x.detalle);delete x.detalle.tareas}/* al duplicar no se copian tareas */
 if(!e&&f.draft){if(f.draft.nombre)x.nombre=f.draft.nombre;if(f.draft.ini)x.fecha_inicio=f.draft.ini;if(f.draft.fin)x.fecha_fin=f.draft.fin}
 if(x.tipo==='ocio')x.tipo='otro';const tk=TIPO[x.tipo]||'otro',mant=x.tipo==='mantenimiento',nuevoK=!e&&!src,D=x.detalle&&typeof x.detalle==='object'?x.detalle:{},cd=capD();
 const tit=e?(ges?'Editar ':'Editar ')+(tk==='grupo'?'grupo':tk==='mant'?'mantenimiento':'evento'):src?'Duplicar evento':{grupo:'Nuevo grupo de extranjeros',rest:'Nuevo evento del restaurante',mant:'Nuevo mantenimiento del campo',otro:'Nuevo evento'}[tk];
 const dis=cd?'':' disabled';
 const grp='<div id="fGrpWrap"'+(x.tipo==='grupo'?'':' hidden')+'><p class="eyebrow">Ficha del grupo'+(cd?'':' <small class="nd16">V16</small>')+'</p><div class="f3">'+fld('Agencia',inp('gdAg',D.agencia,'type="text" maxlength="120"'+dis))+fld('Turoperador',inp('gdTo',D.turoperador,'type="text" maxlength="120"'+dis))+fld('Intervalo de salidas (min)',inp('gdIv',D.intervalo,'type="number" min="5" max="30" step="1" inputmode="numeric"'+dis))+'</div>'+
  '<div class="f3">'+fld('Green fees',inp('gdGf',D.green_fees,'type="number" min="0" max="999" step="1" inputmode="numeric"'+dis))+fld('Buggies',inp('gdBu',D.buggies,'type="number" min="0" max="99" step="1" inputmode="numeric"'+dis))+fld('Alquileres',inp('gdAl',D.alquileres,'type="text" maxlength="200" placeholder="Palos, carros…"'+dis))+'</div>'+
  fld('Salidas (días y horas)','<textarea id="gdSa" rows="2" maxlength="1000"'+dis+'>'+esc(D.salidas||'')+'</textarea>','wide')+fld('Restaurante','<textarea id="gdRe" rows="1" maxlength="500"'+dis+'>'+esc(D.restaurante||'')+'</textarea>','wide')+'</div>';
 const per='<p class="eyebrow">Personal y necesidades'+(cd?'':' <small class="nd16">V16</small>')+'</p><div class="f3">'+fld('Personas necesarias',inp('gdPn',D.personal_necesario,'type="number" min="0" max="500" step="1" inputmode="numeric"'+dis))+fld('Personas asignadas',inp('gdPa',D.personal_asignado,'type="number" min="0" max="500" step="1" inputmode="numeric"'+dis))+'</div>'+fld('Necesidades','<textarea id="gdNe" rows="2" maxlength="1000"'+dis+'>'+esc(D.necesidades||'')+'</textarea>','wide')+(cd?'':'<p class="cap">'+esc(SIN16)+'</p>');
 const rep=nuevoK||src?'<details'+(f.rep?' open':'')+'><summary>Se repite <small>opcional</small></summary><div class="f2">'+fld('Repetición','<select id="fRep">'+Object.entries(REP).map(([k,n])=>opt(k,n,(f.rep||'')===k)).join('')+'</select>')+fld('Hasta',inp('fRepH',f.repH||'','type="date"'))+'</div><p class="cap">Crea un evento por fecha (máximo 52), cada uno independiente: se pueden mover o cancelar por separado.</p></details>':'';
 return '<form class="frm" id="fEv" novalidate><div class="modalhead slim">'+(e||src?'<button type="button" class="back" data-back aria-label="Volver a la ficha">'+I.l+'</button>':'')+'<div class="intro"><p class="cap">Calendario de eventos</p><h2 id="fichaTit">'+esc(tit)+'</h2>'+(e&&e.hist?'<div class="subline">Evento histórico de «Cultura y ocio»: al guardar queda como Otros eventos, sin perder nada.</div>':'')+'</div>'+closeB+'</div><div class="inside">'+kindsBar(tk)+'<div class="block">'+
 (nuevoK?'<input type="hidden" id="fTipo" value="'+esc(x.tipo)+'">':'<div class="f2">'+fld('Tipo','<select id="fTipo">'+[['grupo','Grupo de extranjeros'],['restaurante','Restaurante'],['mantenimiento','Mantenimiento del campo'],['otro','Otro evento']].filter(([v])=>PT.includes(v)||x.tipo===v).map(([v,l])=>opt(v,l,x.tipo===v)).join('')+'</select>')+'</div>')+
 fld(tk==='grupo'?'Nombre del grupo *':'Nombre *',inp('fNom',x.nombre,'type="text" maxlength="160" required placeholder="Escribe el nombre"'))+
 '<div class="f2">'+fld('Fecha de inicio *',inp('fIni',x.fecha_inicio,'type="date" required'))+fld('Último día',inp('fFin',x.fecha_fin,'type="date"'))+'</div>'+
 '<div class="f3">'+fld('Hora de inicio',inp('fHora',x.hora_inicio,'type="time"'))+fld(mant?'Fin de los trabajos':'Hora de fin',inp('fHf',x.hora_fin,'type="time"'))+fld('Estado','<select id="fEst">'+Object.keys(PLAN).map(k=>opt(EV_DE_PLAN[k],PLAN[k],x.estado===EV_DE_PLAN[k])).join('')+'</select>')+'</div>'+
 '<div class="f3"><label class="f" id="fSubMWrap"'+(mant?'':' hidden')+'><span>Tipo de trabajo *</span><select id="fSubM">'+opt('','Elige…',!MANT.includes(x.subtipo))+MANT.map(v=>opt(v,v,x.subtipo===v)).join('')+'</select></label><label class="f" id="fSubWrap"'+(mant?' hidden':'')+'><span>Clase o subtipo</span>'+inp('fSub',mant?'':x.subtipo,'type="text" maxlength="60" list="dlSub" placeholder="Cena, formación, agencia…"')+'</label>'+
  selKV('fEsp','Espacio',[['','Por definir']].concat(ESPACIOS.map(v=>[v,v])),x.espacio||(nuevoK?(tk==='rest'?'Restaurante':tk==='otro'?'':'Campo'):''))+selKV('fOcu','Ocupación',[['','Por definir'],['completa','Completa'],['parcial','Parcial'],['sin_bloqueo','Sin bloqueo']],x.ocupacion||(nuevoK&&tk==='mant'?'completa':''))+'</div>'+
 '<div class="f2"><label class="f" id="fPaisWrap"'+(x.tipo==='grupo'?'':' hidden')+'><span>País del grupo</span>'+inp('fPais',x.pais,'type="text" maxlength="60"')+'</label>'+fld('Lugar o detalle',inp('fLug',x.lugar,'type="text" maxlength="120"'))+'</div>'+
 '<div class="f3">'+fld('Responsable',inp('fResp',x.responsable,'type="text" maxlength="80" placeholder="Área o persona"'))+fld('Cupo',inp('fCupo',x.cupo,'type="number" min="1" step="1" inputmode="numeric"'))+fld(tk==='grupo'?'Jugadores':tk==='rest'?'Comensales':'Asistentes',inp('fAsis',x.asistentes,'type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+
 (tk!=='rest'?grp+per:'')+
 fld('Enlace (https)',inp('fEnl',x.enlace,'type="url" maxlength="500" placeholder="https://"'))+
 fld('Descripción','<textarea id="fDesc" maxlength="2000" rows="2">'+esc(x.descripcion||'')+'</textarea>')+
 (DIR?fld('Notas internas (solo Dirección)','<textarea id="fNot" maxlength="2000" rows="2">'+esc(x.notas_internas||'')+'</textarea>'):'')+
 '<label class="chk"><input id="fPub" type="checkbox"'+(x.publico?' checked':'')+'> Visible para los invitados del calendario</label>'+rep+(ges&&e&&e.t!=='rest'&&ECOED?gesCampos(e):'')+
 '<div id="conflicts" aria-live="polite"></div><p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit" id="fSubmit">'+(e?'Guardar cambios':'Crear '+(tk==='grupo'?'grupo':tk==='mant'?'mantenimiento':'evento'))+'</button>'+(e?(DIR?'<button type="button" id="fDel" class="btn dng">Borrar evento</button>':''):'<button type="button" class="btn" data-close>Cancelar</button>')+'</div></div></div>'+
 '<datalist id="dlSub">'+['Cine','Música','Cena','Menú especial','Brunch','Cata','Evento de empresa','Formación','Institucional','Grupo de agencia'].map(v=>'<option value="'+v+'">').join('')+'</datalist></form>'}
function leeDetalle(base,tipo){const d=Object.assign({},base||{});const n=(id,k,a,b)=>{const v=val(id);delete d[k];if(v==='')return '';const x=+v;if(!Number.isInteger(x)||x<a||x>b)return 'Revisa: '+k.replace(/_/g,' ')+' (entre '+a+' y '+b+').';d[k]=x;return ''};const t=(id,k)=>{const v=val(id);delete d[k];if(v)d[k]=v};
 let err='';if(tipo==='grupo'){t('gdAg','agencia');t('gdTo','turoperador');t('gdAl','alquileres');t('gdSa','salidas');t('gdRe','restaurante');err=n('gdIv','intervalo',5,30)||n('gdGf','green_fees',0,999)||n('gdBu','buggies',0,99)}
 else['agencia','turoperador','alquileres','salidas','restaurante','intervalo','green_fees','buggies'].forEach(k=>delete d[k]);
 if(tipo!=='restaurante'){err=err||n('gdPn','personal_necesario',0,500)||n('gdPa','personal_asignado',0,500);t('gdNe','necesidades')}
 return{d,err}}
async function saveEvento(){const tipo=val('fTipo'),nombre=val('fNom'),ini=val('fIni'),fin=val('fFin'),enl=val('fEnl'),cupo=intOrNull(val('fCupo')),asis=intOrNull(val('fAsis')),m=$('fMsg');
 if(nombre.length<2)return m.textContent='Escribe el nombre del evento.';if(!/^\d{4}-\d{2}-\d{2}$/.test(ini))return m.textContent='Falta la fecha de inicio.';if(fin&&fin<ini)return m.textContent='La fecha de fin es anterior a la de inicio.';
 if(enl&&!/^https:\/\/[^\s<>"']+$/.test(enl))return m.textContent='El enlace tiene que empezar por https://';if(Number.isNaN(cupo)||cupo===0)return m.textContent='El cupo tiene que ser un número entero mayor que cero.';if(Number.isNaN(asis))return m.textContent='Los asistentes tienen que ser un número entero.';
 if(tipo==='mantenimiento'&&!MANT.includes(val('fSubM')))return m.textContent='Elige el tipo de trabajo de mantenimiento.';const hi=val('fHora'),hf2=val('fHf');if(hi&&hf2&&(!fin||fin===ini)&&hf2<=hi)return m.textContent='La hora de fin tiene que ser posterior a la de inicio.';
 const row={tipo,nombre,fecha_inicio:ini,fecha_fin:fin||null,hora_inicio:hi||null,hora_fin:hf2||null,espacio:val('fEsp')||null,ocupacion:val('fOcu')||null,estado:val('fEst'),subtipo:(tipo==='mantenimiento'?val('fSubM'):val('fSub'))||null,pais:tipo==='grupo'?(val('fPais')||null):null,lugar:val('fLug')||null,responsable:val('fResp')||null,cupo,asistentes:asis,enlace:enl||null,descripcion:val('fDesc')||null,notas_internas:val('fNot')||null,publico:$('fPub').checked};
 if(!$('fNot'))delete row.notas_internas;const ex=st.form.id?E.find(x=>x.id===st.form.id):null,id=ex?ex.ref:null;
 if(capD()){const src=!ex&&st.form.from?E.find(x=>x.id===st.form.from):null;const {d,err}=leeDetalle(ex?ex.det:src?Object.assign({},src.det,{tareas:undefined}):{},tipo);if(err)return m.textContent=err;delete d.tareas;if(ex&&ex.det&&Array.isArray(ex.det.tareas))d.tareas=ex.det.tareas;row.detalle=d}
 const rep=!id?val('fRep'):'',F=rep?repeticiones(ini,rep,val('fRepH')):[ini];if(rep&&F.length<2)return m.textContent='Elige hasta qué fecha se repite (posterior a la de inicio).';
 const dur=fin?dd(ini,fin):0;const rows=F.map(k=>Object.assign({},row,{fecha_inicio:k,fecha_fin:fin?addD(k,dur):null}));
 const gr=ex&&$('gPi')&&gesTocado()?gesFila(ex):undefined;if(gr===null)return;
 const ok=await write(async sb=>{const r=await (id?evUp(sb,id,row,st.form.visto):evIn(sb,rows));if(r&&r.error||!gr)return r;return sb.from('eventos_cuentas').upsert(gr,{onConflict:'origen,ref'}).select('ref')},id?'Evento guardado':rows.length>1?rows.length+' eventos creados':'Evento creado');
 if(ok){st.sd=ini;st.y=+ini.slice(0,4);st.m=+ini.slice(5,7)-1;if(id){const ft=st.form.ft;st.form=null;st.sel=ex.id;if(ft)st.ft=ft;if(E.find(x=>x.id===ex.id))dlgOpen();else dlgClose()}else dlgClose()}}
function previewEv(){const box=$('conflicts');if(!box||!$('fEv'))return;const ini=val('fIni'),fin=val('fFin');if(!/^\d{4}-\d{2}-\d{2}$/.test(ini)){box.innerHTML='';return}
 const f=st.form||{};f.rep=val('fRep');f.repH=val('fRepH');const F=f.rep&&!f.id?repeticiones(ini,f.rep,f.repH):[ini],dur=fin&&fin>=ini?dd(ini,fin):0;
 const id=f.id||'nuevo',tipo=TIPO[val('fTipo')]||'otro';const out=[];
 F.forEach(k=>{const p={id,t:tipo,a:k,b:addD(k,dur),h:val('fHora'),hf:val('fHf'),l:val('fEsp'),ocup:val('fOcu'),cupoN:+val('fCupo')||null,asisN:val('fAsis')===''?null:+val('fAsis'),can:val('fEst')==='cancelado'};issues(p).forEach(z=>out.push((F.length>1?sd(k)+' · ':'')+z))});
 const s=$('fSubmit');if(s&&!f.id)s.textContent=F.length>1?'Crear '+F.length+' eventos':'Crear '+(tipo==='grupo'?'grupo':tipo==='mant'?'mantenimiento':'evento');
 box.innerHTML=(F.length>1?'<div class="vok">Se crearán '+F.length+' eventos: '+esc(F.slice(0,6).map(sd).join(', ')+(F.length>6?'…':''))+'.</div>':'')+out.map(z=>'<div class="vissue">'+esc(z)+'</div>').join('')}

/* ---------- V16 · nuevo torneo, con plantilla: partir de un torneo anterior copia la configuración, nunca inscritos, cobros, documentos, resultados ni tareas ---------- */
const TPL_K=['organizador','responsable','salida_tipo','formula','forma','barras_cab','barras_sen','categorias','hcp_limites','precios','inscripciones_nota','ocupacion','espacio','salida_hora','ultima_salida','fin_ocupacion','intervalo','por_partido','hoyos','cupo','precio_cents','invitaciones'];
function plantillas(){const by=new Map();E.filter(e=>e.t==='torneo'&&!e.can).forEach(e=>{const k=norm(e.short).replace(/\b(19|20)\d\d\b/g,'').replace(/\s+/g,' ').trim();const o=by.get(k);if(!o||e.a>o.a)by.set(k,e)});return [...by.values()].sort((x,y)=>x.short.localeCompare(y.short,'es'))}
function tplDe(e){if(!e)return{};const M=e.man||{},fe=e.feAuto||{},jg=fe.juego||{},sl=fe.salida||{},iz=fe.inscripciones||{},bg=fe.barras_gd||{};
 const P={organizador:e.organizador,responsable:e.resp,formula:jg.formula,forma:jg.forma,hoyos:e.hoyos||jg.hoyos,salida_hora:e.h||sl.hora,barras_cab:bg.caballeros,barras_sen:bg.senoras,cupo:e.cupoN,precio_cents:iz.precio_cents,espacio:e.l,ocupacion:e.ocup};
 TPL_K.forEach(k=>{if(M[k]!==undefined&&M[k]!==null&&M[k]!=='')P[k]=M[k]});P.tipologia=KMOD[e.sub]||'SC';return P}
function formNuevoTorneo(){const f=st.form,d=f.draft||{};f.extra=f.extra||[];const ini=d.ini||f.fecha||TK;
 const T0=f.tpl?E.find(x=>x.id===f.tpl):null,P=tplDe(T0),v=k=>P[k]===undefined||P[k]===null?'':String(P[k]);
 const S0=[['','Sin indicar']],L=a=>a.map(x=>[x,x]);
 const tpl='<div class="tplbar">'+fld('Partir de un torneo anterior <small>opcional</small>','<select id="nTpl"><option value="">Torneo en blanco</option>'+plantillas().map(e=>opt(e.id,e.short+' · '+sd(e.a)+' '+e.a.slice(0,4),f.tpl===e.id)).join('')+'</select>')+(T0?'<p class="cap">Se copian organización, salidas, juego, barras, cupo y precio de «'+esc(T0.short)+'». No se copian inscritos, cobros, devoluciones, resultados, enlaces, documentos ni tareas.</p>':'<p class="cap">Elige un torneo para reutilizar su configuración como plantilla.</p>')+'</div>';
 return '<form class="frm" id="fNT" novalidate><div class="modalhead slim"><div class="intro"><p class="cap">Calendario de eventos</p><h2 id="fichaTit">Nuevo torneo</h2><div class="subline">Se crea con identificador propio, sin la hoja TORNEOS. No crea nada en GolfDirecto ni en GolfManager.</div></div>'+closeB+'</div><div class="inside">'+kindsBar('torneo')+'<div class="block">'+tpl+
 fld('Nombre del torneo *',inp('nNom',d.nombre||(T0?T0.hoja||T0.n:''),'type="text" maxlength="160" required placeholder="Escribe el nombre"'))+
 '<div class="f3">'+fld('Fecha de inicio *',inp('nIni',ini,'type="date" required'))+fld('Último día',inp('nFin',d.fin||'','type="date"'))+selKV('nEst','Estado',Object.keys(PLAN).filter(k=>k!=='celebrado'&&k!=='cancelado').map(k=>[k,PLAN[k]]),'planificacion')+'</div>'+
 '<div class="f3">'+selKV('nTip','Tipo de torneo *',MODORD.map(m=>[KMOD[m],MN[m]]),P.tipologia||'SC')+selKV('nOcu','Ocupación del campo',[['','Por definir'],['completa','Completa'],['parcial','Parcial'],['sin_bloqueo','Sin bloqueo']],v('ocupacion'))+selKV('nEsp','Espacio',[['','Por definir']].concat(L(ESPACIOS)),v('espacio')||'Campo')+'</div>'+
 '<div class="f3">'+fld('Primera salida',inp('nH1',v('salida_hora'),'type="time"'))+fld('Última salida',inp('nH2',v('ultima_salida'),'type="time"'))+fld('Fin previsto de ocupación',inp('nHf',v('fin_ocupacion'),'type="time"'))+'</div>'+
 '<div class="f2">'+fld('Responsable',inp('nRes',v('responsable'),'type="text" maxlength="200" placeholder="Persona o área"'))+fld('Organizador',inp('nOrg',v('organizador'),'type="text" maxlength="200" placeholder="CNG, empresa, federación…"'))+'</div>'+
 '<details'+(T0?' open':'')+'><summary>Datos deportivos y salidas</summary><div class="f3">'+selKV('nSal','Tipo de salida',S0.concat(L(SALIDAS)),v('salida_tipo'))+fld('Intervalo (min)',inp('nInt',v('intervalo'),'type="number" min="5" max="30" step="1" inputmode="numeric"'))+fld('Jugadores por partida',inp('nPp',v('por_partido'),'type="number" min="1" max="4" step="1" inputmode="numeric"'))+'</div>'+
  '<div class="f3">'+selKV('nHoy','Hoyos',S0.concat([['9','9'],['18','18']]),v('hoyos'))+selKV('nFor','Fórmula',S0.concat(L(['Stableford','Medal Play','Match Play','Scramble','Fourball','Foursome','Greensome','Texas Scramble'])),v('formula'))+selKV('nFma','Modalidad',S0.concat(L(['Individual','Parejas','Equipos'])),v('forma'))+'</div>'+
  '<div class="f2">'+fld('Barras de caballeros',inp('nBc',v('barras_cab'),'type="text" maxlength="40"'))+fld('Barras de señoras',inp('nBs',v('barras_sen'),'type="text" maxlength="40"'))+'</div>'+fld('Categorías','<textarea id="nCat" rows="2" maxlength="2000">'+esc(v('categorias'))+'</textarea>')+fld('Hándicap','<textarea id="nHcp" rows="1" maxlength="2000" placeholder="Hándicap de juego máximo…">'+esc(v('hcp_limites'))+'</textarea>')+'</details>'+
 '<details'+(T0?' open':'')+'><summary>Inscripciones, precios y documentación</summary><div class="f3">'+fld('Cupo',inp('nCu',v('cupo'),'type="number" min="1" step="1" inputmode="numeric"'))+fld('Precio por jugador (€)',inp('nPr',P.precio_cents!=null&&P.precio_cents!==''?String(P.precio_cents/100):'','type="number" min="0" step="0.01" inputmode="decimal"'))+fld('Invitaciones',inp('nInv',v('invitaciones'),'type="number" min="0" step="1" inputmode="numeric"'))+'</div>'+
  '<div class="f2">'+fld('Apertura de inscripciones',inp('nAp','','type="datetime-local"'))+fld('Cierre de inscripciones',inp('nCi','','type="datetime-local"'))+'</div>'+fld('Precios (detalle)','<textarea id="nPrs" rows="1" maxlength="2000">'+esc(v('precios'))+'</textarea>')+fld('Inscripciones (cómo y dónde)','<textarea id="nIns" rows="1" maxlength="2000">'+esc(v('inscripciones_nota'))+'</textarea>')+
  '<div class="f2">'+fld('Circular (https)',inp('nUc','','type="url" maxlength="500" placeholder="https://"'))+fld('Reglamento (https)',inp('nUr','','type="url" maxlength="500" placeholder="https://"'))+'</div>'+fld('Otra documentación','<textarea id="nDoc" rows="1" maxlength="2000"></textarea>')+'</details>'+
 '<details'+(f.extra.length?' open':'')+'><summary>Varias pruebas: liga, circuito o serie <small>opcional</small></summary><p class="cap">Cada fecha crea una prueba con su propio identificador dentro de la misma serie, con la misma configuración. Inscritos, cobros y documentos van por prueba.</p><div class="f2">'+fld('Otra fecha de inicio',inp('nExtra','','type="date"'))+'<div class="f"><span>&nbsp;</span><button type="button" class="btn" id="nAdd">'+I.plus+'Añadir fecha</button></div></div><div class="tagrow" id="nX">'+f.extra.map(k=>'<button type="button" class="btn" data-rmx="'+k+'">'+esc(ld(k))+' ×</button>').join('')+'</div></details>'+
 (DIR?fld('Observaciones (solo Dirección)','<textarea id="nNot" rows="2" maxlength="2000"></textarea>'):'')+
 '<div id="conflicts" aria-live="polite"></div><p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit" id="nSubmit">'+(f.extra.length?'Crear '+(f.extra.length+1)+' pruebas':'Crear torneo')+'</button><button type="button" class="btn" data-close>Cancelar</button></div></div></div></form>'}
/* ---------- V16.1 · revisar avisos: Dirección marca un crítico o una advertencia como solucionado o asumido, con explicación.
   Se guarda en Supabase (cal_aviso_revisar) y lo ve todo el que entra. La clave lleva una huella del texto del aviso: si cambian
   los datos que lo provocan (otro cupo, otra hora, otra tarea vencida), el aviso vuelve a abrirse solo. Recordatorios e
   informaciones no se cierran: desaparecen al pasar la fecha o al completar el dato. ---------- */
const capA=()=>!!CAP.avisos;
const hs=t=>{let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)};
const avClave=x=>x.cod+':'+(x.rel?[x.e.id,x.rel.id].sort().join('|'):x.e.id)+':'+hs(x.txt);
const REVEST={solucionado:'Solucionado',asumido:'Revisado · se asume'};
function marcaRev(L){L.forEach(x=>{if(x.n>1)return;x.k=avClave(x);x.rv=REV.get(x.k)||null});return L}
const avisosRev=()=>todosAvisos().filter(x=>x.rv&&(vis(x.e)||(x.rel&&vis(x.rel))));
function rvTxt(r){return (REVEST[r.estado]||'Revisado')+' · '+(r.por||'Dirección')+' · '+fmtM(r.at)}
function avItem(x){const b=DIR&&capA()&&x.n<=1&&x.e.src;
 return '<div class="avitem">'+avRow(x)+(b?'<button type="button" class="btn sm avbtn" data-avrev="'+esc(x.k)+'">'+I.check+'Revisar</button>':'')+'</div>'}
function avItemRv(x){const r=x.rv;
 return '<div class="avitem rv">'+avRow(x)+'<div class="rvnote"><b>'+esc(rvTxt(r))+'</b><span>'+esc(r.nota||'')+'</span></div>'+(DIR&&capA()?'<button type="button" class="btn sm avbtn" data-avreab="'+esc(x.k)+'">Reabrir</button>':'')+'</div>'}
function revBloque(lim){const R=avisosRev().filter(x=>x.e.b>=TK&&x.e.a<=lim);if(!R.length)return '';
 return '<details class="vpaper avrev"><summary>Revisados <em>'+R.length+'</em> <span class="small">Avisos que Dirección ha dado por solucionados o asumidos. Vuelven solos si cambian los datos.</span></summary>'+R.map(avItemRv).join('')+'</details>'}
const avPorClave=k=>todosAvisos().find(x=>x.k===k)||E.map(e=>avisosDe(e)).flat().find(x=>x.k===k)||null;
function formAvRev(){const f=st.form,x=avPorClave(f.k);
 if(!x)return '<div class="smallDlg">'+closeB+'<h2 id="fichaTit">Aviso no disponible</h2><p class="muted">Ya no se cumple con los datos actuales: no hace falta revisarlo.</p></div>';
 const e=x.e;return '<form class="frm" id="fAv" novalidate><div class="modalhead slim"'+sty(e)+'><div class="intro"><p class="cap">Revisar aviso · lo verá todo el que entre en el calendario</p><h2 id="fichaTit">'+esc(e.short)+'</h2><div class="subline">'+esc(NIV[x.n]+' · '+x.txt)+'</div></div>'+closeB+'</div><div class="inside"><div class="block">'+
  '<fieldset class="rvopts"><legend>Situación</legend><label><input type="radio" name="avEst" value="solucionado"'+(f.est!=='asumido'?' checked':'')+'> <b>Solucionado</b> <small>Ya está resuelto fuera del calendario (por ejemplo, se habló con la agencia o se cambió en GolfManager).</small></label>'+
  '<label><input type="radio" name="avEst" value="asumido"'+(f.est==='asumido'?' checked':'')+'> <b>Revisado, se asume</b> <small>Es correcto así o se acepta el riesgo; no hay que hacer nada.</small></label></fieldset>'+
  '<label class="fld wide"><span>Explicación <small>obligatoria, de 5 a 500 caracteres</small></span><textarea id="avNota" rows="3" maxlength="500" required>'+esc(f.nota||'')+'</textarea></label>'+
  '<p class="cap">Si cambian los datos que provocan el aviso, se volverá a abrir solo. Queda registrado quién lo revisó y cuándo.</p>'+
  '<p class="msg" id="fMsg" role="alert"></p><div class="acts form"><button class="btn pri" type="submit">Guardar revisión</button><button type="button" class="btn" data-close>Cancelar</button></div></div></div></form>'}
async function saveAvRev(){const f=st.form,x=avPorClave(f.k),m=$('fMsg');if(!x){dlgClose();draw();return}
 const est=(document.querySelector('input[name="avEst"]:checked')||{}).value||'solucionado',nota=val('avNota');
 if(nota.length<5){if(m)m.textContent='Explica en una frase por qué está solucionado o se asume.';return}
 if(nota.length>500){if(m)m.textContent='Máximo 500 caracteres.';return}
 const ok=await write(sb=>sb.rpc('cal_aviso_revisar',{p_clave:x.k,p_ref:x.e.id,p_cod:x.cod,p_nivel:x.n,p_estado:est,p_nota:nota,p_texto:x.txt.slice(0,300)}),'Aviso marcado como '+(REVEST[est]||'revisado').toLowerCase()+'.');
 if(ok){dlgClose();draw()}}
async function reabrir(k){if(!DIR||!capA())return;await write(sb=>sb.rpc('cal_aviso_reabrir',{p_clave:k}),'Aviso reabierto.');draw()}

/* Para el banco de pruebas: funciones puras, sin datos. */
window.CNGEventos={VERSION:'4.5.0',capacidad:x=>capacidad(x),corto:(n,o)=>corto({src:'competicion',n:o||n,hoja:n,oficial:o||''}),salidas:o=>salidas(o),solDe:k=>solDe(k),hoy:()=>TK,repeticiones:(a,r,h)=>repeticiones(a,r,h),
 /* Peticiones al equipo (peticiones.js) */
 /* Para la portada de equipo.html: lo mismo que pinta el calendario, sin volver a leerlo */
 agenda:()=>LOADED?E.filter(e=>!e.can&&!e.hist).map(e=>({f:e.a,ff:e.b,n:e.short||e.n,h:String(((e.fe||{}).salida||{}).hora||e.h||'').slice(0,5),tipo:{rest:'restaurante',mant:'mantenimiento'}[e.t]||e.t})):null,
 ir:t=>goTab(t),tab:()=>st.tab,abrir:id=>open(id),alCargar:f=>{AlCargar=f},torneosHoy:()=>LOADED?E.filter(e=>e.t==='torneo'&&!e.can&&e.a<=TK&&e.b>=TK).map(e=>({id:e.id,nombre:e.short||e.n,salida:salidaTxt(e)||'Salida por confirmar',oficina:oficinaTxt(e)})):[]};
draw();start();

})();
