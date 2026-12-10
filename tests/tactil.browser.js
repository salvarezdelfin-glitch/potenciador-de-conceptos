/* Capa táctil (iPad): pellizco de dos dedos → rueda, doble toque → doble clic, el mouse no se toca.
   Usa un contenedor de prueba agregado a TT_ZOOM. Uso: fetch('/tests/tactil.browser.js').then(r=>r.text()).then(t=>(0,eval)(t)) */
(async()=>{const out=[],ok=(n,c,d)=>out.push({n,ok:!!c,d:d===undefined?'':String(d)}),w=ms=>new Promise(r=>setTimeout(r,ms));
  const el=document.createElement('div');el.id='tt-test';el.style.cssText='position:fixed;left:0;top:0;width:400px;height:400px;z-index:2147483000';document.body.append(el);
  const pe=(tipo,id,x,y,pt='touch')=>el.dispatchEvent(new PointerEvent(tipo,{pointerId:id,pointerType:pt,clientX:x,clientY:y,bubbles:true,cancelable:true,isPrimary:id===1}));
  const grabar=()=>{const L={w:[],d:0};el.addEventListener('wheel',e=>L.w.push({dy:e.deltaY,ctrl:e.ctrlKey,x:e.clientX,y:e.clientY}));el.addEventListener('dblclick',()=>L.d++);return L};
  const pellizco=async(d0,d1,pasos=12)=>{pe('pointerdown',1,100,200);pe('pointerdown',2,100+d0,200);for(let i=1;i<=pasos;i++){const d=d0+(d1-d0)*i/pasos;pe('pointermove',2,100+d,200)}pe('pointerup',2,100+d1,200);pe('pointerup',1,100,200);await w(400)};
  try{
    TT_ZOOM['#tt-test']='exp';let L=grabar();
    await pellizco(100,150);const k=Math.exp(-L.w.reduce((a,e)=>a+e.dy,0)*.0015);
    ok('separar dos dedos hace zoom de acercar, proporcional (×1.5)',L.w.length>10&&L.w.every(e=>e.dy<0)&&Math.abs(k-1.5)<.08&&L.w.every(e=>!e.ctrl),L.w.length+' eventos, factor '+k.toFixed(3));
    ok('el zoom se centra entre los dos dedos',L.w.every(e=>Math.abs(e.x-(100+125)/1)<200&&e.y===200)&&L.w[0].x>100&&L.w[0].x<260);
    el.replaceWith(el.cloneNode());const el2=document.getElementById('tt-test');
    /* reiniciar escuchas con un elemento limpio */
    const nuevo=document.getElementById('tt-test');nuevo.id='tt-test';
    const L2={w:[],d:0};nuevo.addEventListener('wheel',e=>L2.w.push({dy:e.deltaY}));
    const pe2=(tipo,id,x,y,pt='touch')=>nuevo.dispatchEvent(new PointerEvent(tipo,{pointerId:id,pointerType:pt,clientX:x,clientY:y,bubbles:true,cancelable:true}));
    pe2('pointerdown',1,100,200);pe2('pointerdown',2,250,200);for(let i=1;i<=10;i++)pe2('pointermove',2,250-i*5,200);pe2('pointerup',2,200,200);pe2('pointerup',1,100,200);await w(300);
    const k2=Math.exp(-L2.w.reduce((a,e)=>a+e.dy,0)*.0015);ok('juntar los dedos aleja (×0.67)',L2.w.length>10&&L2.w.every(e=>e.dy>0)&&Math.abs(k2-100/150)<.06,k2.toFixed(3));
    /* modo por pasos (visores que hacen ×1.18 por evento) */
    TT_ZOOM['#tt-test']='paso';const L3={w:[]};nuevo.addEventListener('wheel',e=>L3.w.push(e.deltaY));
    pe2('pointerdown',1,100,200);pe2('pointerdown',2,200,200);for(let i=1;i<=12;i++)pe2('pointermove',2,200+i*10,200);pe2('pointerup',2,320,200);pe2('pointerup',1,100,200);await w(300);
    ok('visores de paso fijo: un pellizco de ×2.2 da 5 pasos de ×1.18 (≈×2.3), no decenas',L3.w.length===5&&L3.w.every(d=>d===-100),JSON.stringify(L3.w));
    /* ctrl para la cámara de perspectiva */
    TT_ZOOM['#tt-test']='fov';const L4=[];nuevo.addEventListener('wheel',e=>L4.push([e.deltaY,e.ctrlKey]));
    pe2('pointerdown',1,100,200);pe2('pointerdown',2,200,200);for(let i=1;i<=8;i++)pe2('pointermove',2,200+i*10,200);pe2('pointerup',2,280,200);pe2('pointerup',1,100,200);await w(300);
    ok('la cámara de perspectiva recibe ctrl + wheel (cambia el ángulo de visión)',L4.length>3&&L4.every(x=>x[1]===true&&x[0]<0));
    /* un dedo solo no hace zoom; el mouse tampoco */
    TT_ZOOM['#tt-test']='exp';const L5=[];nuevo.addEventListener('wheel',e=>L5.push(e.deltaY));
    pe2('pointerdown',1,100,200);for(let i=1;i<=10;i++)pe2('pointermove',1,100+i*10,200);pe2('pointerup',1,200,200);
    pe2('pointerdown',7,100,200,'mouse');pe2('pointerdown',8,200,200,'mouse');for(let i=1;i<=10;i++)pe2('pointermove',8,200+i*10,200,'mouse');pe2('pointerup',8,300,200,'mouse');pe2('pointerup',7,100,200,'mouse');await w(300);
    ok('un solo dedo (arrastrar) y el mouse no generan zoom',L5.length===0,L5.length);
    /* doble toque */
    const D=[];nuevo.addEventListener('dblclick',e=>D.push(e.isTrusted));
    pe2('pointerdown',1,50,50);pe2('pointerup',1,50,50);await w(120);pe2('pointerdown',1,52,51);pe2('pointerup',1,52,51);await w(100);
    ok('dos toques seguidos en el mismo lugar → un doble clic',D.length===1,D.length);
    D.length=0;pe2('pointerdown',1,50,50);pe2('pointerup',1,50,50);await w(500);pe2('pointerdown',1,50,50);pe2('pointerup',1,50,50);await w(100);ok('dos toques separados por medio segundo NO son doble clic',D.length===0);
    await w(500);D.length=0;pe2('pointerdown',1,50,50);pe2('pointerup',1,50,50);await w(100);pe2('pointerdown',1,300,300);pe2('pointerup',1,300,300);await w(100);ok('dos toques en lugares distintos NO son doble clic',D.length===0);
    /* los contenedores reales están registrados */
    ok('los 5 visores con zoom están cubiertos',['#rv-stage','#cmp-grid','#rm-wrap','#bd-wrap','#cam-cv'].every(k=>k in TT_ZOOM));
    /* CSS táctil presente */
    const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch{return []}}).map(r=>r.cssText).join('\n');
    ok('hay reglas para pantallas sin cursor y de toque grueso',/hover:\s*none/.test(css)&&/pointer:\s*coarse/.test(css)&&/touch-action:\s*manipulation/.test(css));
  }catch(err){ok('excepción',false,err.message+' '+(err.stack||'').split('\n')[1])}
  finally{delete TT_ZOOM['#tt-test'];document.querySelectorAll('#tt-test').forEach(x=>x.remove());tt.ptrs.clear()}
  return {todo:out.every(x=>x.ok),fallos:out.filter(x=>!x.ok),total:out.length}})()
