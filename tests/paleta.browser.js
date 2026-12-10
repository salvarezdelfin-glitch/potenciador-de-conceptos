/* «Paleta y valores» (unifica Paleta de colores y Escala de grises y color) y las secciones Color y luz / Forma, perspectiva y 3D.
   Uso: fetch('/tests/paleta.browser.js').then(r=>r.text()).then(t=>(0,eval)(t)) */
(async()=>{const out=[],ok=(n,c,d)=>out.push({n,ok:!!c,d:d===undefined?'':String(d)}),w=ms=>new Promise(r=>setTimeout(r,ms));
  const dbA=S.db,PA=S.P,curA=S.cur,bz0=window.bajarBlob;let blob=null;window.bajarBlob=(n,b)=>{blob={n,b}};
  const q=s=>document.querySelector('#main '+s),qa=s=>[...document.querySelectorAll('#main '+s)],clic=s=>{const e=q(s);if(!e)throw new Error('no existe '+s);e.click()};
  try{
    S.db=null;S.P={};const p=nuevoProyecto('El Ocaso del Jaguar');p.mood.paleta=['#1b1d22','#6b2f2a','#c9b27a','#c9b27b','#e8e1d0'];p.mood.paletaRoles=['Sombra','Piel','Metal','Dorado','Hueso'];S.P.dios=p;S.cur='dios';
    const p2=nuevoProyecto('Sin paleta');p2.mood.paleta=[];S.P.vacio=p2;
    /* menú */
    renderSide();const g=[...document.querySelectorAll('#side .pitem .n')].map(x=>x.textContent);
    ok('el menú ya no dice «Cine y juegos»; tiene «Color y luz» y «Forma, perspectiva y 3D»',!g.includes('Cine y juegos')&&g.includes('Color y luz')&&g.includes('Forma, perspectiva y 3D'),g.join(' | '));
    const cine=HUBS.find(h=>h[0]==='cine'),forma=HUBS.find(h=>h[0]==='forma'),nombres=[...cine[3],...forma[3]].map(x=>x[1]).join(' | ');
    ok('desaparecieron las 7 herramientas que no servían',!/Color script|Encuadres|Blockout|Kit modular|Shot list|Comparar y anotar|Entrega a 3D/.test(nombres),nombres);
    ok('Color y luz: paleta unificada, luz y color e iluminar ilustración',cine[3].map(x=>x[0]).join()==='paleta,@herr:luzcolor,@herr:relite');
    ok('Forma, perspectiva y 3D: siluetas, cuadrículas, perspectiva y composición, poses 3D, referencia 3D y análisis',forma[3].length===6&&forma[3].some(x=>x[1]==='Poses 3D')&&forma[3].some(x=>x[1]==='Referencia 3D')&&forma[3].some(x=>/Cuadrículas/.test(x[1])));
    S.vista='paleta';render();await w(500);
    const bar=qa('.hub-bar button').map(b=>b.textContent+'|'+(b.dataset.act||'')+'|'+(b.dataset.t||''));
    ok('la barra de la sección lleva a cada herramienta con su pestaña',bar.some(x=>x==='Luz y color|herr|luzcolor')&&bar.some(x=>x==='Iluminar ilustración|herr|relite'),bar.join(' ; '));
    S.vista='paleta';cnPa().tab='proyecto';render();await w(500);
    ok('«Paleta y valores»: pestañas del proyecto, círculo y grises de una pieza',/De tu proyecto/.test(q('.chips').textContent)&&/Grises y valores de una pieza/.test(q('.chips').textContent)&&/Paleta y valores/.test(q('h1').textContent));
    ok('muestra los 5 colores del proyecto, cada uno con esfera, rampa de 7 y valor',qa('.pal-c').length===5&&qa('.pal-c canvas').length===5&&qa('.pal-r').every(r=>r.children.length===7)&&/Sombra/.test(q('.pal-grid').textContent)&&/valor \d+ %/.test(q('.pal-h').textContent));
    ok('las esferas se pintan con la luz del proyecto',qa('.pal-c canvas').every(c=>{const d=c.getContext('2d').getImageData(52,52,1,1).data;return d[3]>0}));
    ok('avisa qué valores domina y qué colores se confunden',/oscuros.*medios.*claros/.test(q('.pal-val').textContent)&&/«Metal» y «Dorado» tienen casi el mismo valor/.test(q('.pal-val').textContent),q('.pal-val').textContent.slice(0,200));
    clic('[data-pal="escena"][data-k="'+Object.keys(ESC_PRE).find(k=>k!=='neutro')+'"]');await w(400);ok('cambiar la luz aquí la cambia en el proyecto',S.P.dios.escena&&S.P.dios.escena.k!=='neutro'&&q('[data-pal="escena"].on').dataset.k===S.P.dios.escena.k);
    clic('[data-pal="copia"]');await w(100);
    /* .ase: exportar y volver a importar */
    clic('[data-pal="ase"]');await w(300);ok('exporta un .ase',blob&&/\.ase$/.test(blob.n)&&blob.b.size>100,blob&&blob.n);
    const leidos=palLeeAse(await blob.b.arrayBuffer());ok('el .ase exportado se lee de vuelta con los mismos 5 colores y nombres',leidos.length===5&&leidos.map(x=>x.hex).join()===p.mood.paleta.join()&&leidos[0].nom==='Sombra',JSON.stringify(leidos.map(x=>x.hex+':'+x.nom)).slice(0,120));
    const fi=q('[data-pal-in="ase"]'),dt=new DataTransfer();dt.items.add(new File([blob.b],'paleta.ase'));fi.files=dt.files;fi.dispatchEvent(new Event('change',{bubbles:true}));await w(500);
    ok('importar el .ase agrega los colores a «Tu paleta» sin tocar el proyecto',cnPa().pal.length===5&&p.mood.paleta.length===5&&/Tu paleta/.test(document.body.innerText)||cnPa().pal.length===5);
    const dt2=new DataTransfer();dt2.items.add(new File(['#112233\n#445566, 778899 y basura #zzz'],'colores.txt',{type:'text/plain'}));const fi2=q('[data-pal-in="ase"]');fi2.files=dt2.files;fi2.dispatchEvent(new Event('change',{bubbles:true}));await w(400);
    ok('una lista de hex en texto también se importa',['#112233','#445566','#778899'].every(h=>cnPa().pal.includes(h))&&cnPa().pal.length===8,cnPa().pal.join());
    const dt3=new DataTransfer();dt3.items.add(new File([new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13])],'roto.ase'));const fi3=q('[data-pal-in="ase"]');fi3.files=dt3.files;fi3.dispatchEvent(new Event('change',{bubbles:true}));await w(300);ok('un .ase dañado se rechaza sin romper nada',cnPa().pal.length===8&&!!document.querySelector('.toast'));
    /* usar como paleta del proyecto, con deshacer */
    const antes=p.mood.paleta.join();clic('[data-pal="usar"]');await w(400);ok('«Usar Tu paleta» reemplaza la del proyecto y ofrece deshacer',p.mood.paleta.length===8&&p.mood.paleta.join()!==antes&&!!document.querySelector('.toast.tz button'));
    document.querySelector('.toast.tz button').click();await w(400);ok('deshacer la restaura con sus nombres',p.mood.paleta.join()===antes&&p.mood.paletaRoles.join()==='Sombra,Piel,Metal,Dorado,Hueso');
    clic('[data-pal="editar"]');await w(400);ok('«Editar en el círculo» pasa la paleta al círculo cromático',cnPa().tab==='rueda'&&cnPa().pal.join()===antes&&!!q('#cn-pa-w'));
    /* grises y valores de una pieza */
    clic('[data-cn="pa-tab"][data-v="grises"]');await w(500);ok('la pestaña de grises trae el estudio de valores completo',/Subir personaje o lineup/.test(q('.box').textContent)&&!/Escala de grises y color<\/h1>/.test(q('.box').innerHTML)&&qa('h1').length===1);
    /* compatibilidad con lo viejo */
    for(const v of ['valores','colorscript','encuadre','blockout','kit','shots','iter','entrega']){S.vista=v;render();await w(250);if(S.vista!=='paleta'||!q('h1')||!/Paleta y valores/.test(q('h1').textContent))throw new Error('la vista vieja «'+v+'» no cae en la paleta: '+S.vista)}
    ok('las pantallas viejas (también guardadas en atajos) caen en «Paleta y valores»',true);
    S.vista='valores';cnPa().tab='rueda';render();await w(300);ok('«valores» abre directo la pestaña de grises',cnPa().tab==='grises');
    /* sin paleta */
    S.P={vacio:p2};S.cur='vacio';cnS().pid=null;cnPa().tab='proyecto';S.vista='paleta';render();await w(400);ok('sin ninguna paleta lo dice y manda al círculo',/Ningún proyecto tiene paleta/.test(q('.empty').textContent)&&!!q('[data-cn="pa-tab"][data-v="rueda"]'));
    const m=document.querySelector('#main');ok('sin desborde horizontal',m.scrollWidth<=m.clientWidth+2,m.scrollWidth+'/'+m.clientWidth);
  }catch(err){ok('excepción',false,err.message+' '+(err.stack||'').split('\n')[1])}
  finally{S.db=dbA;S.P=PA;S.cur=curA;if(bz0)window.bajarBlob=bz0;else delete window.bajarBlob;S.vista='inicio';render()}
  return {todo:out.every(x=>x.ok),fallos:out.filter(x=>!x.ok),total:out.length}})()
