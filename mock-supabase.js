// BANCO Despacho (P190, ampliado en P218 con verificación en dos pasos) · Supabase simulado con DATOS FICTICIOS. Registra en window.__writes cada escritura.
(function(){
const hoy=new Date(); const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const add=n=>{const d=new Date(hoy);d.setDate(d.getDate()+n);return d};
const at=(h,m,n)=>{const d=add(n||0);d.setHours(h,m||0,0,0);return d.toISOString()};
const G='https://mail.google.com/mail/u/0/#all/';
window.__writes=[];
const D={
 asuntos:[
  {id:'a1',titulo:'Aprobar presupuesto de reparación del riego, hoyos 10 a 12',tipo:'tarea',ambito:'cng',prioridad:'alta',estado:'pendiente',fecha_limite:ymd(add(-2)),recomendacion:'Aprobar condicionado a plazo de 6 días.',novedad:'Llegó presupuesto actualizado.',origen:'informe',tema:'Campo',enlace:G+'f1',created_at:at(9,0,-5),updated_at:at(9,0,-1)},
  {id:'a2',titulo:'Confirmar sede del Interclubes 2027',tipo:'tarea',ambito:'cng',prioridad:'alta',estado:'pendiente',fecha_limite:ymd(add(1)),origen:'gmail',enlace:G+'f2',tema:'Competiciones',detalle:'La federación pide respuesta antes del viernes.',created_at:at(9,0,-1)},
  {id:'a3',titulo:'Elegir proveedor de señalética',tipo:'tarea',ambito:'cng',prioridad:'normal',estado:'pendiente',fecha_limite:ymd(add(0)),origen:'cleopoldo',extra:{cleo:{destino:{clave:'directores',etiqueta:'Directores'},vista_en:[]}},created_at:at(9,0,-3)},
  {id:'a4',titulo:'Seguimiento del pedido de bolas de prácticas',tipo:'seguimiento',ambito:'cng',prioridad:'normal',estado:'pendiente',persona:'Persona A',fecha_limite:ymd(add(-1)),origen:'equipo',enlace:G+'f4',created_at:at(9,0,-8)},
  {id:'a5',titulo:'Hablar con Escuela sobre calendario de enero',tipo:'hablar',ambito:'cng',prioridad:'normal',estado:'pendiente',persona:'Persona B',origen:'libreta',created_at:at(9,0,-1)},
  {id:'a6',titulo:'Revisar señalética del tee del 1',tipo:'idea',ambito:'cng',prioridad:'baja',estado:'pendiente',origen:'libreta',created_at:at(8,0,-2)},
  {id:'a7',titulo:'Fuga en arqueta del hoyo 11',tipo:'tarea',ambito:'cng',prioridad:'normal',estado:'pendiente',tema:'incidencia',origen:'libreta',created_at:at(8,30,0)},
  {id:'a8',titulo:'Renovar seguro del coche',tipo:'vencimiento',ambito:'personal',prioridad:'normal',estado:'pendiente',fecha_limite:ymd(add(12)),created_at:at(9,0,-10)},
  {id:'a9',titulo:'Contrato de mantenimiento de buggies',tipo:'tarea',ambito:'cng',prioridad:'normal',estado:'hecho',hecho_at:at(17,0,-1),created_at:at(9,0,-9)}],
 agenda:[{id:'e1',inicio:at(9,0),fin:at(9,45),dia:ymd(hoy),dia_fin:ymd(hoy),titulo:'Coordinación semanal',ubicacion:'Sala de dirección'},{id:'e2',inicio:at(16,30),fin:at(17,30),dia:ymd(hoy),dia_fin:ymd(hoy),titulo:'Comité de competición'},{id:'e3',inicio:at(9,30,1),fin:at(10,30,1),dia:ymd(add(1)),dia_fin:ymd(add(1)),titulo:'Reunión con Escuela'},{id:'e4',inicio:at(0,0,2),fin:at(23,0,2),dia:ymd(add(2)),dia_fin:ymd(add(2)),todo_el_dia:true,titulo:'P Trofeo de Invierno',torneo:true}],
 briefings:[{id:'b1',at:at(8,30),autor:'asistente',texto:'Campo abierto con riego manual en 10-12. Dos decisiones a tu firma. Ocupación por encima de la semana pasada.'},{id:'b0',at:at(8,30,-1),autor:'asistente',texto:'Campo abierto. Una decisión pendiente.'}],
 revisiones:[{id:'r1',at:at(new Date().getHours(),0),resumen:'Revisión ficticia',hilos_informe:42,fuente_informe:'08',novedades:[],
   pendientes_equipo:[{area:'Reclamaciones',asunto:'Cancelación y devolución',bandeja:'Sergio',dias:2,enlace:G+'t1',estado:'sin respuesta',thread_id:'t1'},{area:'Dirección',asunto:'Sede Interclubes 2027',bandeja:'Sergio',dias:3,enlace:G+'t2',estado:'sin respuesta',thread_id:'t2'},{area:'Internacional',asunto:'Grupo de 24 jugadores',bandeja:'Persona H',dias:3,enlace:G+'t3',estado:'sin respuesta',thread_id:'t3'},{area:'Reservas',asunto:'Salidas torneo social',bandeja:'Persona I',dias:1,enlace:G+'t4',estado:'sin respuesta',thread_id:'t4'},{area:'Licencias',asunto:'Consulta de hándicap',bandeja:'Licencias',dias:1,enlace:G+'t5',estado:'sin respuesta',thread_id:'t5'}],
   resueltos_equipo:[{asunto:'Factura de proveedor',como:'respondido',enlace:G+'t6',quien:'Persona C',thread_id:'t6'},{asunto:'Bono de green fees',como:'respondido',enlace:G+'t7',quien:'Persona D',thread_id:'t7'}]}],
 libreta:[{id:'l1',texto:'Revisar señalética del tee del 1',at:at(8,0,-2),estado:'ordenada',origen:'app'}],
 solicitudes:[{id:'s1',tipo:'borrador',asunto_id:'a2',estado:'pendiente',at:at(10,0),instrucciones:'Aceptar con salida a tiro el sábado'}],
 sync:[{id:'sy1',at:at(9,26),datos:{estado:'completo',nuevos:2,cerrados:3,actualizados:1,anexo:false,informe_hora:'09:26',clientes:{reclamaciones:[],reclamaciones_sin_respuesta:1,reclamaciones_meta:{disponible:true,total:1,leido_at:at(9,26)},dinero:[],dinero_pendiente:0,dinero_meta:{disponible:true,total:0}}}}],
 negocio_vivo:[{id:'reservas',at:at(11,30),datos:{fecha:ymd(hoy),fuente:'golfmanager',generado:at(11,30),comparativa:{hoy:{fecha_ref:ymd(add(-7)),unidades:{Golf:{actual:108,semana_pasada:96}}}},unidades:{completo:true,version:'1.9',hoy:{Golf:{reservas:108,personas:0},Escuela:{reservas:94,personas:374}},hoy_hechas:{Golf:{reservas:80,personas:0}},manana:{Golf:{reservas:112,personas:0}},d7:{Golf:{reservas:438,personas:0}},alquileres:{completo:true,hoy:{buggies:12,carros_electricos:6,carros_manuales:5,palos_sueltos:0,sets_palos:0},hoy_hechas:{buggies:10,carros_electricos:5,carros_manuales:5,palos_sueltos:0,sets_palos:0},importe:467,version:'1.6'},turnos:{version:'1.0',ausencias:true,hoy:{'Caddy Master':[{desde:'07:30',hasta:'15:30',nombre:'Persona E',rol:'Caddy'}],'Gestión de Juego':[{desde:'08:00',hasta:'16:00',nombre:'Persona F',rol:'Marshal'}]},manana:{'Caddy Master':[{desde:'07:30',hasta:'15:30',nombre:'Persona G',rol:'Caddy'}]}},ventas_hoy:{completo:true,fecha:ymd(hoy),total:2840.5,lineas:120,por_familia:{'GREEN FEES':1905,'ESCUELA':520,'TIENDA NUEVA':129.2,'SERVICIOS':286.3},version:'1.0'},torneos_gm:{hoy:[],manana:[],inscripciones:true,version:'1.0'}}}}],
 prep:[], chat:[], acciones:[], avisos:[], competicion_cambios:[], despacho_responsables:[{patron:'persona i',nombre:'Persona B'}], reservas_historico:[], vigilancias:[], vigilar_metricas:[], push_subs:[],
 competiciones:[{id:'c1',nombre:'Trofeo de Invierno',codigo:'P',cuenta_torneo:true,anio:hoy.getFullYear(),fecha_inicio:ymd(add(2)),fecha_fin:ymd(add(2)),estado:'confirmada',fase:4},{id:'c2',nombre:'Copa de Clubes',codigo:'F',cuenta_torneo:true,anio:hoy.getFullYear(),fecha_inicio:ymd(add(9)),fecha_fin:ymd(add(10)),estado:'confirmada',fase:2}],
 ajustes:[{clave:'chat_interruptores',valor:JSON.stringify({preguntar:true,ordenes:false,enviar:false,margen_s:10,extras:{voz:false}})}]
};
// P218: ?malo pone enlaces peligrosos en los datos para comprobar que no se pintan.
if(/malo/.test(location.search)){D.asuntos.forEach(a=>{a.enlace='javascript:alert(1)'});(D.revisiones[0].pendientes_equipo||[]).forEach(p=>{p.enlace='javascript:alert(2)'});}
function qb(t){let rows=(D[t]||[]).slice(),single=false,op=null,payload=null,filt=[];
 const rec=()=>{if(op)window.__writes.push({t,op,payload,filt:filt.slice()});};
 const b=new Proxy({},{get(_,k){
  if(k==='then')return(res,rej)=>{rec();let data=single?(rows[0]||null):rows;if(op==='insert'){const r=Object.assign({id:'n'+Date.now(),at:new Date().toISOString(),estado:'nuevo'},Array.isArray(payload)?payload[0]:payload);data=single?r:[r];}
    if(op==='update'){const r=rows.filter(x=>filt.every(([c,v])=>x[c]===v));r.forEach(x=>Object.assign(x,payload));data=r;}
    return Promise.resolve({data,error:null,count:Array.isArray(data)?data.length:1}).then(res,rej)};
  if(k==='single'||k==='maybeSingle')return()=>{single=true;return b};
  if(k==='insert'||k==='update'||k==='upsert'||k==='delete')return(p)=>{op=k;payload=p;return b};
  if(k==='eq')return(c,v)=>{filt.push([c,v]);if(!op)rows=rows.filter(x=>x[c]===v);return b};
  return()=>b;}});return b;}
// P218: modo de verificación en dos pasos con ?mfa=no (sin aplicaciones) · ?mfa=si (una aplicación, sesión sin código) · ?mfa=hecho
const MFA=(location.search.match(/mfa=(\w+)/)||[])[1]||'no'; const CODIGO='123456';
const b64=o=>btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const tok=aal=>b64({alg:'none'})+'.'+b64({aal,sub:'u'})+'.x';
window.__mfa={aal:MFA==='hecho'?'aal2':'aal1',factores:MFA==='no'?[]:[{id:'f1',factor_type:'totp',status:'verified',friendly_name:'Despacho prueba',created_at:new Date().toISOString()}],eventos:[]};
const session={access_token:tok(window.__mfa.aal),user:{email:'ficticio@example.com',id:'u'}};
let oyentes=[];const emitir=(ev,s)=>{window.__mfa.eventos.push(ev);oyentes.forEach(cb=>setTimeout(()=>cb(ev,s),0));};
window.supabase={createClient(){return{
 auth:{getSession:async()=>({data:{session}}),onAuthStateChange(cb){oyentes.push(cb);setTimeout(()=>cb('SIGNED_IN',session),0);return{data:{subscription:{unsubscribe(){}}}}},signInWithPassword:async()=>({error:null}),signOut:async()=>{emitir('SIGNED_OUT',null);return{}},refreshSession:async()=>({data:{session},error:null}),
  mfa:{getAuthenticatorAssuranceLevel:async()=>{const M=window.__mfa;return{data:{currentLevel:M.aal,nextLevel:M.factores.some(f=>f.status==='verified')?'aal2':'aal1'},error:null}},
   listFactors:async()=>{const M=window.__mfa;return{data:{all:M.factores.slice(),totp:M.factores.filter(f=>f.status==='verified')},error:null}},
   enroll:async(o)=>{const f={id:'f'+(window.__mfa.factores.length+2),factor_type:'totp',status:'unverified',friendly_name:o.friendlyName,created_at:new Date().toISOString()};window.__mfa.factores.push(f);return{data:{id:f.id,totp:{qr_code:'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>',secret:'SECRETOFICTICIO',uri:'otpauth://x'}},error:null}},
   challengeAndVerify:async({factorId,code})=>{const M=window.__mfa;const f=M.factores.find(x=>x.id===factorId);if(!f||code!==CODIGO)return{data:null,error:{message:'Invalid TOTP code entered'}};f.status='verified';M.aal='aal2';session.access_token=tok('aal2');emitir('MFA_CHALLENGE_VERIFIED',session);return{data:{},error:null}},
   unenroll:async({factorId})=>{const M=window.__mfa;const f=M.factores.find(x=>x.id===factorId);if(f&&f.status==='verified'&&M.aal!=='aal2')return{data:null,error:{message:'AAL2 required'}};M.factores=M.factores.filter(x=>x.id!==factorId);return{data:{},error:null}}}},
 from:qb, rpc:async(n)=>({data:n==='es_sergio'?true:(n==='correos_app'?{}:(n==='buzon_areas'?[]:null)),error:null}),
 channel(){const c={on(){return c},subscribe(){return c}};return c}, removeChannel(){} }}};
})();
