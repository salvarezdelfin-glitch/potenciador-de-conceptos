/* Asistente «Crear un proyecto»: pasos, validación, borrador, ayuda de Claude (copiar y pegar, sin llave) y proyecto creado.
   Uso: fetch('/tests/asistente.browser.js').then(r=>r.text()).then(t=>(0,eval)(t)) */
(async()=>{const out=[],ok=(n,c,d)=>out.push({n,ok:!!c,d:d===undefined?'':String(d)}),w=ms=>new Promise(r=>setTimeout(r,ms));
  const dbA=S.db,PA=S.P,curA=S.cur,copy0=navigator.clipboard.writeText;let copiado='';
  const q=s=>document.querySelector('#main '+s),qa=s=>[...document.querySelectorAll('#main '+s)],clic=s=>{const e=q(s);if(!e)throw new Error('no existe '+s);e.click()};
  const pon=(s,v,ev='input')=>{const e=q(s);if(!e)throw new Error('no existe '+s);e.value=v;e.dispatchEvent(new Event(ev,{bubbles:true}))};
  const ET={fundamento:['Historia','Premisa','Temática','Narrativa','Universo','Dirección artística'],investigacion:['Referencias culturales','Arquitectura','Anatomía','Fauna','Vestimenta','Materiales','Texturas','Fotografía'],diseno:['Personajes','Criaturas','Escenarios','Props','Armas','Vestuario'],exploracion:['Thumbnails','Siluetas','Variaciones','Pruebas de color','Composición','Exploración visual'],produccion:['Model sheets','Orthos','Expresiones','Turnarounds','Keyframes','Ilustraciones','Renders'],presentacion:['Selección de piezas','Desarrollo del proyecto','Presentación visual','Artbook','Portafolio']};
  const resp=(extra={})=>({logline:'IA: logline que no debe pisar el tuyo',premisa:'Un mundo donde los caminos solo existen mientras alguien los pisa.',tema:'¿Se puede guiar sin ver?',regla_central:'Los caminos solo existen mientras alguien los pisa',tono:'Íntimo y emotivo',pilares:[1,2,3].map(i=>({nombre:'Pilar IA '+i,significa:'significa '+i,no_es:'no es '+i})),forma_dominante:'Círculos para la aldea, diagonales para el bosque',estilizacion:'Exagerar manos y orejas',color_y_luz:'Azul grisáceo con acento ámbar; luz baja y dura',referencias_a_analizar:[{titulo:'Obra de prueba',que_estudiar:'uso del color'}],riesgos:['Verse como cualquier fantasía de bosque'],preguntas_abiertas:['¿Quién guía al final?'],...extra});
  try{
    ok('el núcleo está disponible con 8 producciones',typeof IA==='object'&&Object.keys(IA.PRODUCCIONES).length===8);
    S.db=null;S.P={};S.asp=null;try{localStorage.removeItem('taller.asp')}catch{}navigator.clipboard.writeText=async t=>{copiado=t};
    S.vista='inicio';render();await w(400);ok('el botón «Nuevo proyecto» del Estudio abre el asistente',!!q('[data-act="asp-abre"]'));clic('[data-act="asp-abre"]');await w(300);
    ok('paso 1: ocho tipos de producción con su explicación',S.vista==='asistente'&&qa('.asp-pc').length===8&&qa('.asp-pc').every(b=>b.textContent.length>80));
    clic('[data-act="asp-sig"]');await w(150);ok('no deja avanzar sin elegir producción',/Elige el tipo/.test(q('.mesa-err').textContent)&&S.asp.paso===0);
    clic('.asp-pc[data-k="entorno"]');await w(200);clic('[data-act="asp-sig"]');await w(150);ok('ni sin título',/título/.test(q('.mesa-err').textContent)&&S.asp.paso===0);
    pon('#asp-nombre','Templo hundido');clic('[data-act="asp-sig"]');await w(250);ok('con producción y título avanza al paso 2',S.asp.paso===1&&!!q('#asp-logline'));
    pon('#asp-logline','Mi propio logline');pon('#asp-tema','');pon('#asp-tono','Oscuro y de tensión');
    ok('el borrador se guarda en este aparato mientras escribes',JSON.parse(localStorage.getItem('taller.asp')).logline==='Mi propio logline');
    /* «recargar»: se descarta el estado en memoria y se vuelve a abrir; debe recuperar el borrador guardado */
    S.asp=null;S.vista='inicio';render();await w(300);clic('[data-act="asp-abre"]');await w(300);
    ok('al volver, recupera el borrador (producción, título y logline)',S.asp.d.produccion==='entorno'&&S.asp.d.nombre==='Templo hundido'&&S.asp.d.logline==='Mi propio logline');
    clic('[data-act="asp-ir"][data-p="1"]');await w(250);
    clic('[data-act="asp-ia-manual"]');await w(200);
    ok('la petición para claude.ai lleva el tipo de producción, tu borrador y el esquema',/pieza de entorno|Environment y Keyframe/i.test(copiado)&&/Mi propio logline/.test(copiado)&&/Templo hundido/.test(copiado)&&/"pilares"/.test(copiado)&&/EXACTAMENTE 3/.test(copiado));
    pon('#asp-ia-resp','Qué buen proyecto, me encantó la idea y creo que va a quedar genial');clic('[data-act="asp-ia-usa"]');await w(200);ok('texto sin JSON se rechaza',/No pude leer un JSON/.test(q('.asp-ia .mesa-err').textContent));
    pon('#asp-ia-resp','```json\n'+JSON.stringify(resp({pilares:[resp().pilares[0]]}))+'\n```');clic('[data-act="asp-ia-usa"]');await w(200);ok('dos pilares de menos se rechaza',/exactamente 3 pilares/.test(q('.asp-ia .mesa-err').textContent));
    pon('#asp-ia-resp','Aquí tienes:\n```json\n'+JSON.stringify(resp())+'\n```');clic('[data-act="asp-ia-usa"]');await w(300);
    ok('Claude llena lo vacío y NO pisa lo que escribiste',S.asp.d.logline==='Mi propio logline'&&S.asp.d.tono==='Oscuro y de tensión'&&S.asp.d.tema==='¿Se puede guiar sin ver?'&&S.asp.d.premisa.length>10&&S.asp.d.regla.length>5,JSON.stringify([S.asp.d.logline,S.asp.d.tono,S.asp.d.tema]));
    ok('y muestra qué rellenó, los riesgos y lo que falta decidir',/Rellené:.*tema/.test(q('.asp-ia-res .lbl').textContent)&&/cualquier fantasía/.test(q('.asp-ia-res').textContent)&&/Quién guía/.test(q('.asp-ia-res').textContent));
    clic('[data-act="asp-sig"]');await w(250);ok('paso 3: los pilares quedaron cargados y editables',q('#asp-pilares-0-t').value==='Pilar IA 1'&&S.asp.d.formaNota.includes('Círculos'));
    pon('#asp-pilares-1-t','Mi pilar propio');pon('#asp-forma','Triángulos y diagonales: peligro, energía','change');pon('#asp-estil','Realista estilizado','change');
    clic('[data-act="asp-sig"]');await w(300);
    const total=Object.values(IA.PRODUCCIONES.entorno.entregables).flat().length,marcados=()=>qa('input[data-asp-ent]:checked').length;
    ok('paso 4: el flujo de la producción elegida, con cada entregable explicado',marcados()===total&&qa('.asp-ent small').every(s=>s.textContent.length>40)&&qa('.asp-et').length===6,marcados()+'/'+total);
    ok('es el flujo de entorno: no pide model sheets y sí estudio de valores',!/Model sheets/.test(q('.asp-cuerpo').textContent)&&/Estudio de valores/.test(q('.asp-cuerpo').textContent));
    q('input[data-asp-ent]').click();await w(250);ok('desmarcar uno lo quita del plan',marcados()===total-1);
    pon('#asp-propio','Sheet de props del mercado');clic('[data-act="asp-ent-mas"]');await w(250);ok('agregar uno propio',marcados()===total&&/Sheet de props del mercado/.test(q('.asp-cuerpo').textContent));
    clic('[data-act="asp-sig"]');await w(250);ok('paso 5: con todo definido dice que tienes las bases',/Tienes las bases completas/.test(q('.asp-cuerpo').textContent)&&!q('.alerta'));
    {const keep=S.asp.d.color;S.asp.d.color='';S.asp.d.tema='';renderMain();await w(150);ok('y si falta algo, lo nombra sin bloquear la creación',/Te falta definir:.*tema.*color y luz/.test(q('.alerta').textContent)&&!q('[data-act="asp-crea"]').disabled);S.asp.d.color=keep;S.asp.d.tema='¿Se puede guiar sin ver?';renderMain();await w(150)}
    clic('[data-act="asp-crea"]');await w(500);
    const id=S.cur,p=S.P[id];
    ok('crea el proyecto y abre sus etapas',S.vista==='proyecto'&&S.tab==='seisfases'&&p&&p.nombre==='Templo hundido');
    ok('con los entregables elegidos, cada uno en una categoría real de su etapa',entregas(p).length===total&&entregas(p).every(e=>e.estado==='por'&&e.etapa in ET&&(e.cat===''||ET[e.etapa].includes(e.cat))&&e.nota.length>20),entregas(p).length+'/'+total);
    ok('y NO incluye el que desmarqué, e incluye el que agregué',entregas(p).some(e=>e.titulo==='Sheet de props del mercado')&&entregas(p).length===total);
    ok('la ficha lleva la idea, los pilares, las formas y la estilización',p.concepto.frase==='Mi propio logline'&&p.pilares[0].t==='Pilar IA 1'&&p.pilares[1].t==='Mi pilar propio'&&/Triángulos/.test(p.guia.formas)&&/Realista estilizado/.test(p.guia.estilizacion)&&p.que.tema.length>5&&p.tipo==='Entorno');
    ok('y deja los riesgos y lo que hay que decidir en las notas',/cualquier fantasía/.test(p.notas)&&/Quién guía/.test(p.notas));
    ok('el borrador se borra al crear',!localStorage.getItem('taller.asp')&&S.asp===null);
    ok('la pantalla de etapas muestra la idea guardada',/Un mundo donde los caminos/.test(document.querySelector('#main').innerText)||/Un mundo donde los caminos/.test(p.ficha.descripcion));
    S.vista='asistente';S.asp=null;aspEstado();S.asp.d.produccion='largo';S.asp.d.nombre='X';const L=aspPlan();ok('largometraje: seis etapas, con color script y pitch',['fundamento','investigacion','diseno','exploracion','produccion','presentacion'].every(e=>L.some(x=>x.e===e))&&L.some(x=>/Color script/.test(x.t))&&L.some(x=>/Pitch/.test(x.t)),L.length);
    S.asp.d.produccion='juego';ok('videojuego: legibilidad de cámara y entrega a 3D',aspPlan().some(x=>/cámara/.test(x.t))&&aspPlan().some(x=>/entrega a 3D/.test(x.t)));
    S.asp=null;S.vista='inicio';render();await w(300);clic('[data-act="nuevo"]');await w(300);ok('«En blanco» sigue creando un proyecto vacío',S.vista==='proyecto'&&entregas(S.P[S.cur]).length===0);
    S.vista='asistente';S.asp=null;render();await w(300);const m=document.querySelector('#main');ok('sin desborde horizontal',m.scrollWidth<=m.clientWidth+2,m.scrollWidth+'/'+m.clientWidth);
  }catch(err){ok('excepción',false,err.message+' '+(err.stack||'').split('\n')[1])}
  finally{S.db=dbA;S.P=PA;S.cur=curA;S.asp=null;try{localStorage.removeItem('taller.asp')}catch{}navigator.clipboard.writeText=copy0;S.vista='inicio';render()}
  return {todo:out.every(x=>x.ok),fallos:out.filter(x=>!x.ok),total:out.length}})()
