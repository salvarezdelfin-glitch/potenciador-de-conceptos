/* Biblioteca de movimientos reales (necesita internet). Pegar en la consola con el visor 3D abierto. */
(async()=>{const R=[],ok=(n,c,d)=>R.push({n,ok:!!c,d});
 try{const rows=await mcIndice();ok('índice con más de 1,000 clips',rows.length>1000,rows.length);
  await mcBusca('patada');ok('busca en español',MC.res&&MC.res.length>5,MC.res&&MC.res.length);
  const antes=V3_MOVS.length;await mcCarga('10_02');const m=V3_MOVS[V3_MOVS.length-1];
  ok('agrega un movimiento',V3_MOVS.length===antes+1&&m[2]&&m[2].kf.length>=8,m&&m[2]&&m[2].kf.length);
  ok('cada cuadro trae los 28 ángulos y la altura',m[2].kf.every(p=>MC_K.every(k=>typeof p[k]==='number')&&typeof p.alt==='number'));
  ok('ángulos dentro de rango',m[2].kf.every(p=>Math.abs(p.aLs)<=180&&p.lLk>=0&&p.lLk<=150));
  ok('queda en el momento más fuerte',S.v3d.movT>0&&S.v3d.movT<100,S.v3d.movT);
  v3dMejorAngulo();ok('mejor ángulo no rompe la cámara',isFinite(V3.camera.position.x));
 }catch(e){ok('sin excepciones',false,e.message)}
 return {total:R.length,fallos:R.filter(r=>!r.ok),detalle:R}})()
