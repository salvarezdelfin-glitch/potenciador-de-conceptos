/* Analizador de diseño contra TUS láminas reales (tests/_real/*.webp, que no se sube a GitHub). Si no están, la prueba se salta.
   Comprueba lo que fallaba: que todo recibiera el mismo puntaje, que una postura rígida de hoja de personaje se juzgara por su «línea de acción»,
   y que piezas sueltas (ojos, armas, estudios) se puntuaran como poses.  Uso: fetch('/tests/analizador-real.browser.js').then(r=>r.text()).then(t=>(0,eval)(t)) */
(async()=>{const out=[],ok=(n,c,d)=>out.push({n,ok:!!c,d:d===undefined?'':String(d)});
  const analiza=async id=>{const r=await fetch('/tests/_real/'+id+'.webp');if(!r.ok)return null;const bm=await createImageBitmap(await r.blob());S.es=Object.assign(esPreparar(bm,.5),{orig:bm,crops:[],foco:null});const cajas=esDetecta();S.es.crops=cajas;for(const c of cajas)await esAnaliza(c);return cajas.map(c=>({c,crit:esCrit(c)}))};
  const A96=await analiza('96');if(!A96)return {saltada:true,motivo:'no hay láminas reales en tests/_real'};
  const A98=await analiza('98'),A95=await analiza('95');
  const tot=L=>L.filter(x=>x.crit).map(x=>x.crit.total);
  ok('lámina 96: los resultados ya no son todos iguales',new Set(tot(A96)).size>=5,[...new Set(tot(A96))].join(','));
  ok('lámina 98: los resultados ya no son todos iguales',new Set(tot(A98)).size>=7,[...new Set(tot(A98))].join(','));
  ok('lámina 95: los resultados ya no son todos iguales',new Set(tot(A95)).size>=5,[...new Set(tot(A95))].join(','));
  ok('ningún puntaje se repite en todos los recortes (el fallo original: 9.2 en todos)',![A95,A96,A98].some(L=>{const t=tot(L);return t.length>3&&t.every(v=>v===t[0])}));
  ok('figuras de pie de frente se reconocen como hoja de personaje (postura neutra)',A96.filter(x=>x.crit&&x.crit.neutra).length>=3&&A98.filter(x=>x.crit&&x.crit.neutra).length>=2,A96.filter(x=>x.crit&&x.crit.neutra).length+' y '+A98.filter(x=>x.crit&&x.crit.neutra).length);
  ok('a una postura neutra no se le pide «línea de acción» y sí variedad frente a los demás',A96.filter(x=>x.crit&&x.crit.neutra).every(x=>x.crit.items.some(i=>i.id==='variedad')&&!x.crit.items.some(i=>i.id==='accion'&&i.s!=null)));
  ok('piezas sueltas (más de 16 cabezas de alto) no se puntúan como pose',A96.every(x=>!(x.c.PM&&x.c.PM.cabezas>16&&x.crit)));
  ok('el eje robusto no inventa una «S» donde el trazo bruto sí',A96.filter(x=>x.c.PM).some(x=>x.c.PM.crucesBruto>=2&&x.c.PM.cruces===0));
  let errs=[];for(const L of [A95,A96,A98])for(const x of L)try{S.es.foco=x.c.id;esCriticaHTML(x.c)}catch(e){errs.push(e.message)}
  ok('la crítica se dibuja sin errores en los 29 recortes',!errs.length,errs[0]||'');
  S.es=null;
  return {todo:out.every(x=>x.ok),fallos:out.filter(x=>!x.ok),total:out.length}})()
