/* «Ideas con criterio»: estados, camino manual con validación real y guardado. La respuesta de la API va simulada (no hay llave en las pruebas).
   Uso: fetch('/tests/ideas.browser.js').then(r=>r.text()).then(t=>(0,eval)(t)) */
(async()=>{const out=[],ok=(n,c,d)=>out.push({n,ok:!!c,d:d===undefined?'':String(d)}),w=ms=>new Promise(r=>setTimeout(r,ms));
  const dbA=S.db,PA=S.P,dir0=window.PC_SHIM&&window.PC_SHIM.director,copy0=navigator.clipboard.writeText;let copiado='';
  const q=s=>document.querySelector('#main '+s),pon=(s,v,ev='input')=>{const e=q(s);e.value=v;e.dispatchEvent(new Event(ev,{bubbles:true}))},clic=s=>q(s).click();
  const dd=n=>({titulo:'Dirección '+n,concepto:'Un altar que es una herida en la roca '+n,intencion:'Que se lea como sacrificio',caracteristicas_visuales:['grietas rojas'],conservar:['la escala'],modificar:['el material'],ventajas:['se lee rápido'],desventajas:['difícil de dibujar'],referencias_a_buscar:[{buscar:'obsidiana pulida',para_que:'reflejos'}],ejercicios:[{instrucciones:'3 thumbnails de silueta',minutos:15}]});
  const bueno={lectura_del_bloqueo:'No hay una regla del mundo que el altar exprese',pregunta_clave:'¿Qué cobra el altar?',direcciones:[dd(1),dd(2),dd(3)],como_elegir:'Elige la que cuente el costo del pacto'};
  try{
    ok('el núcleo está incrustado con las 9 rúbricas',typeof IA==='object'&&Object.keys(IA.ESPECIALIDADES).length===9);
    S.db=null;S.P={};const p=nuevoProyecto('El Ocaso del Jaguar');p.concepto.frase='Un humano que acepta transformarse para detener a un dios';S.P.dios=p;S.cur='dios';navigator.clipboard.writeText=async t=>{copiado=t};
    window.PC_SHIM.director=async()=>{throw{code:'sin_servicio',message:'Function not found'}};S.iaI=null;S.vista='generador';render();await w(700);
    ok('sin servicio desplegado lo dice claro',/todavía no está activo/.test(q('.iai .alerta').textContent));
    window.PC_SHIM.director=async c=>{if(c.accion==='estado')return{conectado:false,modelo:'claude-opus-5-5',limites:{porDia:40},consumo:{dia:0,mesUSD:0}};throw{code:'sin_llave',message:'x'}};S.iaI=null;render();await w(800);
    ok('sin llave: explica cómo conectar, deshabilita el botón y abre el camino manual',/Falta conectar Claude/.test(q('.iai .alerta').textContent)&&q('[data-act="ia-ideas"]').disabled&&q('.iai-man').open);
    pon('#iai-pid','dios','change');await w(200);pon('#iai-prob','El altar del templo se ve genérico');clic('[data-act="ia-man-copia"]');await w(200);
    ok('la petición copiada lleva proyecto, problema, estándar y esquema',/El Ocaso del Jaguar/.test(copiado)&&/El altar del templo/.test(copiado)&&/Disney/.test(copiado)&&/"direcciones"/.test(copiado));
    pon('#iai-resp','Qué buenas ideas, ¡me encantó! Creo que la tercera es la mejor de todas');clic('[data-act="ia-man-usa"]');await w(200);ok('texto sin JSON se rechaza con instrucción',/No pude leer un JSON/.test(q('.mesa-err').textContent)&&!q('.iai-dir'));
    pon('#iai-resp','```json\n'+JSON.stringify({...bueno,direcciones:[dd(1),dd(2)]})+'\n```');clic('[data-act="ia-man-usa"]');await w(200);ok('dos direcciones en vez de tres se rechaza',/exactamente 3/.test(q('.mesa-err').textContent)&&!q('.iai-dir'));
    pon('#iai-resp','Aquí tienes:\n```json\n'+JSON.stringify(bueno)+'\n```');clic('[data-act="ia-man-usa"]');await w(400);ok('JSON válido (aun dentro de un bloque de código) muestra 3 direcciones',q('.iai-dir:nth-child(3)')&&document.querySelectorAll('#main .iai-dir').length===3&&/pegada a mano/.test(q('.iai-res .lbl').textContent));
    clic('[data-act="ia-guarda-dir"][data-i="1"]');await w(250);const e=(S.P.dios.entregables||[]).find(x=>x.titulo==='Dirección 2');ok('guardar una dirección crea un entregable de Exploración con su intención y su historial',e&&e.etapa==='exploracion'&&/Intención: Que se lea como sacrificio/.test(e.nota)&&e.hist.some(h=>/Ideas con criterio/.test(h.t)));
    clic('[data-act="ia-copia-dir"][data-i="0"]');await w(150);ok('copiar una dirección',/Dirección 1/.test(copiado)&&/Ejercicios/.test(copiado));
    window.PC_SHIM.director=async c=>c.accion==='estado'?{conectado:true,modelo:'claude-opus-5-5',limites:{porDia:40},consumo:{dia:1,mesUSD:0.2}}:{reutilizado:false,analisis:{id:'x',pid:'dios',ts:Date.now(),tarea:'desatorar',origen:'api',modelo:'claude-opus-5-5',uso:{usd:0.09},resultado:bueno}};
    S.iaI=null;render();await w(800);pon('#iai-pid','dios','change');pon('#iai-prob','otro problema');ok('con llave el botón está activo',!q('[data-act="ia-ideas"]').disabled);clic('[data-act="ia-ideas"]');await w(500);
    ok('con llave: muestra las 3 direcciones del servicio y su costo estimado',document.querySelectorAll('#main .iai-dir').length===3&&/≈ \$0.09/.test(q('.iai-res .lbl').textContent));
    window.PC_SHIM.director=async c=>c.accion==='estado'?{conectado:true,modelo:'x',limites:{porDia:40},consumo:{dia:40,mesUSD:1}}:(()=>{throw{code:'limite',message:'Llegaste al límite de 40 análisis por día.'}})();
    S.iaI=null;render();await w(800);pon('#iai-prob','otro');clic('[data-act="ia-ideas"]');await w(400);ok('límite: muestra el mensaje y no rompe',/límite de 40/.test(q('.mesa-err').textContent));
    ok('sin desborde horizontal',document.documentElement.scrollWidth-innerWidth<=0||document.documentElement.scrollWidth-innerWidth===-15||document.documentElement.scrollWidth<=innerWidth+1);
  }catch(err){ok('excepción',false,err.message+' '+(err.stack||'').split('\n')[1])}
  finally{S.db=dbA;S.P=PA;S.iaI=null;navigator.clipboard.writeText=copy0;if(window.PC_SHIM)window.PC_SHIM.director=dir0;S.vista='inicio';render()}
  return {todo:out.every(x=>x.ok),fallos:out.filter(x=>!x.ok),total:out.length}})()
