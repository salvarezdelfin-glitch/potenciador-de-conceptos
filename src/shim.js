/* Fuga — capa para GitHub Pages.
   Da a la app las mismas piezas que tiene como artifact (db, assets, sample, downloads)
   usando Supabase: login, datos privados por RLS, imágenes en bucket privado y Claude vía Edge Function. */
(function(){
  const SUPA_URL='https://smjktuithhvfmexysvkf.supabase.co';
  const SUPA_KEY='sb_publishable_h7YxlJXIADT1827fFx6hyg_jtjmnmGZ';
  const BUCKET='potenciador';
  // Sesión guardada en dos lugares (localStorage + IndexedDB): el iPhone a veces vacía uno de los dos
  // en las apps web de pantalla de inicio; con esto no te vuelve a pedir la contraseña.
  const IDB=(()=>{let dbp;const open=()=>dbp=dbp||new Promise((ok,ko)=>{const r=indexedDB.open('pc-sesion',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
    const tx=async(modo,fn)=>{const db=await open();return new Promise((ok,ko)=>{const t=db.transaction('kv',modo),st=t.objectStore('kv'),req=fn(st);t.oncomplete=()=>ok(req?.result);t.onerror=()=>ko(t.error)})};
    return {get:k=>tx('readonly',st=>st.get(k)).catch(()=>null),set:(k,v)=>tx('readwrite',st=>st.put(v,k)).catch(()=>{}),del:k=>tx('readwrite',st=>st.delete(k)).catch(()=>{})}})();
  const almacen={
    async getItem(k){let v=null;try{v=localStorage.getItem(k)}catch{}if(v==null){v=await IDB.get(k);if(v!=null)try{localStorage.setItem(k,v)}catch{}}return v??null},
    async setItem(k,v){try{localStorage.setItem(k,v)}catch{}await IDB.set(k,v)},
    async removeItem(k){try{localStorage.removeItem(k)}catch{}await IDB.del(k)}
  };
  try{navigator.storage?.persist?.()}catch{}
  const sb=window.supabase.createClient(SUPA_URL,SUPA_KEY,{auth:{persistSession:true,autoRefreshToken:true,storage:almacen,storageKey:'pc-auth'}});
  let listo;const ready=new Promise(r=>listo=r);
  let tieneLlave=false;

  /* ---------- estilos de login y modales ---------- */
  const css=document.createElement('style');css.textContent=`
  .pcx{position:fixed;inset:0;z-index:80;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:24px 16px calc(24px + env(safe-area-inset-bottom,0px))}
  .pcx.modal{background:rgba(8,9,12,.6);align-items:flex-start;overflow:auto;padding-top:calc(24px + env(safe-area-inset-top,0px))}
  .pcx-card{background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:var(--shadow);padding:24px;width:100%;max-width:420px;display:flex;flex-direction:column;gap:14px}
  .pcx.modal .pcx-card{max-width:680px}
  .pcx-card h1{font-family:var(--display);font-weight:800;font-size:30px;line-height:1;letter-spacing:-.02em;margin:0}
  .pcx-card h2{font-family:var(--display);font-size:20px;margin:0}
  .pcx-card p{margin:0;color:var(--ink2);font-size:14px}
  .pcx-card input,.pcx-card textarea{width:100%;border:1px solid var(--line);background:var(--bg);border-radius:6px;padding:10px 12px;font-size:16px}
  .pcx-card textarea{min-height:140px;font-family:var(--mono);font-size:13px}
  .pcx-err{color:var(--warn);font-size:13px;min-height:18px}
  .pcx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .pcx-link{background:none;border:0;color:var(--accent);cursor:pointer;padding:0;font-size:13px}
  .pcx-thumbs{display:flex;gap:8px;flex-wrap:wrap}.pcx-thumbs img{width:90px;height:90px;object-fit:cover;border-radius:4px}`;
  document.head.append(css);
  const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
  const escH=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- login ---------- */
  function pantallaLogin(msg){
    document.querySelector('.pcx.login')?.remove();
    let recordado='';try{recordado=localStorage.getItem('pc-email')||''}catch{}
    const v=el(`<div class="pcx login"><form class="pcx-card" id="pcx-login" method="post" action="#" autocomplete="on">
      <h1>Sebas Concept Artist</h1><p>Tu sistema privado de concept art. Entra una vez: la sesión se queda abierta en este aparato.</p>
      <input type="email" id="pcx-email" name="email" autocomplete="username" inputmode="email" autocapitalize="off" placeholder="Correo" value="${escH(recordado)}" required>
      <input type="password" id="pcx-pass" name="password" autocomplete="current-password" placeholder="Contraseña" required>
      <div class="pcx-err" id="pcx-err">${escH(msg||'')}</div>
      <button class="btn pri" type="submit">Entrar</button>
      <button class="pcx-link" type="button" id="pcx-olvide">¿Olvidaste tu contraseña?</button></form></div>`);
    document.body.append(v);
    const err=t=>v.querySelector('#pcx-err').textContent=t;
    v.querySelector('form').addEventListener('submit',async e=>{
      e.preventDefault();err('Entrando…');
      const email=v.querySelector('#pcx-email').value.trim(),password=v.querySelector('#pcx-pass').value;
      const {error}=await sb.auth.signInWithPassword({email,password});
      if(error){err(error.message.includes('Invalid')?'Correo o contraseña incorrectos.':error.message);return}
      try{localStorage.setItem('pc-email',email)}catch{}
      // Ofrece guardar la contraseña en el llavero del aparato (navegadores que lo soportan)
      try{if(window.PasswordCredential&&navigator.credentials?.store)await navigator.credentials.store(new PasswordCredential({id:email,password,name:'Potenciador de Conceptos'}))}catch{}
      window.__pcDesbloq=1;await tras_login();
    });
    v.querySelector('#pcx-olvide').onclick=async()=>{
      const email=v.querySelector('#pcx-email').value.trim();if(!email){err('Escribe tu correo arriba primero.');return}
      const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
      err(error?error.message:'Te mandamos un correo para cambiar tu contraseña.');
    };
  }
  function pantallaNuevaPass(){
    document.querySelector('.pcx.login')?.remove();
    const v=el(`<div class="pcx login"><form class="pcx-card"><h2>Nueva contraseña</h2>
      <input type="password" id="pcx-np" autocomplete="new-password" placeholder="Nueva contraseña (mín. 8)" minlength="8" required>
      <div class="pcx-err" id="pcx-err"></div><button class="btn pri" type="submit">Guardar</button></form></div>`);
    document.body.append(v);
    v.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();
      const {error}=await sb.auth.updateUser({password:v.querySelector('#pcx-np').value});
      if(error){v.querySelector('#pcx-err').textContent=error.message;return}
      await tras_login();});
  }
  function pantallaSinRed(){
    document.querySelector('.pcx.login')?.remove();
    const v=el(`<div class="pcx login"><div class="pcx-card"><h2>Sin conexión con el servidor</h2><p>Tu sesión sigue abierta y los cambios que no se habían subido siguen en este aparato. En cuanto haya internet, entra solo.</p><button class="btn pri" type="button" id="pcx-re">Reintentar</button></div></div>`);
    document.body.append(v);
    const re=()=>{window.removeEventListener('online',re);tras_login()};v.querySelector('#pcx-re').onclick=re;window.addEventListener('online',re);
  }
  /* ---------- bloqueo con Face ID / Touch ID (WebAuthn del propio aparato) ----------
     Es un candado de pantalla: la sesión ya vive en el aparato, y esto exige tu huella o tu cara antes de mostrarla. */
  const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),deb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
  const bio={
    async soporta(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch{return false}},
    activo(){try{return !!localStorage.getItem('pc-bio')}catch{return false}},
    async activar(){const id=crypto.getRandomValues(new Uint8Array(16)),c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Sebas Concept Artist',id:location.hostname},user:{id,name:'fuga',displayName:'Fuga'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000}});localStorage.setItem('pc-bio',b64(c.rawId))},
    desactivar(){try{localStorage.removeItem('pc-bio')}catch{}},
    async verifica(){const raw=localStorage.getItem('pc-bio');if(!raw)return true;await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rpId:location.hostname,allowCredentials:[{type:'public-key',id:deb64(raw)}],userVerification:'required',timeout:60000}});return true}
  };
  function pantallaBloqueo(alDesbloquear,msg){
    if(document.querySelector('.pcx.bloqueo'))return;
    const v=el(`<div class="pcx bloqueo" style="z-index:200"><div class="pcx-card" style="text-align:center;align-items:center"><h1>Sebas Concept Artist</h1><p>Bloqueada. Desbloquea con Face ID o Touch ID.</p><div class="pcx-err" id="pcx-be">${escH(msg||'')}</div><button class="btn pri" type="button" id="pcx-bd" style="min-height:52px;width:100%">Desbloquear</button><button class="pcx-link" type="button" id="pcx-bp">Entrar con mi contraseña</button></div></div>`);
    document.body.append(v);
    const intenta=async()=>{try{await bio.verifica();v.remove();alDesbloquear()}catch(e){v.querySelector('#pcx-be').textContent=e&&e.name==='NotAllowedError'?'No se pudo verificar. Toca «Desbloquear» para intentarlo de nuevo.':'No pude usar Face ID / Touch ID: '+(e&&e.message||'')}};
    v.querySelector('#pcx-bd').onclick=intenta;
    v.querySelector('#pcx-bp').onclick=async()=>{bio.desactivar();v.remove();await sb.auth.signOut();pantallaLogin('Entra con tu contraseña; puedes volver a activar el bloqueo en Ajustes.')};
    setTimeout(intenta,350);
  }
  let _fuera=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')_fuera=Date.now();else if(bio.activo()&&_fuera&&Date.now()-_fuera>120000&&!document.querySelector('.pcx.login'))pantallaBloqueo(()=>{})});
  /* ---------- sin internet: se entra con la sesión ya abierta y se lee la última copia de este aparato ---------- */
  const sinRed=e=>navigator.onLine===false||/fetch|network|load failed/i.test(e?.message||''),yaEntro=()=>{try{return !!localStorage.getItem('pc-ok')}catch{return false}};
  async function tras_login(){
    const {data:ok,error}=await sb.rpc('pc_allowed');
    if(error){if(sinRed(error)&&yaEntro()){document.querySelector('.pcx.login')?.remove();listo()}else pantallaSinRed();return}/* sin conexión o servidor caído: NO se cierra la sesión */
    if(ok!==true){await sb.auth.signOut();pantallaLogin('Esta cuenta no tiene acceso a este sistema.');return}
    const {data:k}=await sb.rpc('pc_has_secret');tieneLlave=k===true;
    try{localStorage.setItem('pc-ok','1')}catch{}
    document.querySelector('.pcx.login')?.remove();listo();setTimeout(subePendientes,3000);
  }
  sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')pantallaNuevaPass();if(ev==='SIGNED_OUT')try{localStorage.removeItem('pc-ok')}catch{}});
  (async()=>{
    if(/type=recovery/.test(location.hash))return;// lo maneja onAuthStateChange
    if(navigator.onLine===false&&yaEntro()){const entra=()=>{document.querySelector('.pcx.login')?.remove();listo()};if(bio.activo()&&!window.__pcDesbloq)pantallaBloqueo(()=>{window.__pcDesbloq=1;entra()});else entra();return}
    const {data:{session}}=await sb.auth.getSession();
    if(session){if(bio.activo()&&!window.__pcDesbloq)pantallaBloqueo(()=>{window.__pcDesbloq=1;tras_login()});else await tras_login()}else pantallaLogin();
  })();

  /* ---------- db: documentos JSON en pc_docs ---------- */
  const fallo=(error)=>({code:error?.code==='42501'?'invalid_argument':'unavailable',message:error?.message||''});
  const vigilantes=new Set();
  const refrescar=()=>vigilantes.forEach(f=>f());
  window.addEventListener('focus',refrescar);
  window.addEventListener('online',()=>{refrescar();setTimeout(subePendientes,1500)});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refrescar()});
  function docRef(col,id){return{id,path:col+'/'+id,
    async get(){const k='doc:'+col+'/'+id;let {data,error}=await sb.from('pc_docs').select('data').match({col,id}).maybeSingle();
      if(error){const c=sinRed(error)?await IDB.get(k).catch(()=>null):null;if(!c)throw fallo(error);data=c.d}else IDB.set(k,{d:data||null}).catch(()=>{});return{id,exists:!!data,data:()=>data?.data,metadata:{fromCache:false,hasPendingWrites:false}}},
    async set(data){const {error}=await sb.from('pc_docs').upsert({col,id,data,updated_at:new Date().toISOString()});if(error)throw fallo(error)},
    async update(data){const s=await this.get();if(!s.exists)throw{code:'invalid_argument'};await this.set({...s.data(),...data})},
    async delete(){const {error}=await sb.from('pc_docs').delete().match({col,id});if(error)throw fallo(error)},
    onSnapshot(next,err){const f=async()=>{try{next(await this.get())}catch(e){}};vigilantes.add(f);f();return()=>vigilantes.delete(f)}
  }}
  const db={
    doc(path){const [c,i]=path.split('/');return docRef(c,i)},
    collection(col,filtro){return{path:col,doc:id=>docRef(col,id||crypto.randomUUID()),
      where(field,op,value){if(op!=='==')throw new TypeError('Solo == está soportado');return db.collection(col,[field,String(value)])},
      async get(){let q=sb.from('pc_docs').select('id,data').eq('col',col);if(filtro)q=q.eq('data->>'+filtro[0],filtro[1]);
        const k='col:'+col+'|'+(filtro||'');let {data,error}=await q;
        if(error){const c=sinRed(error)?await IDB.get(k).catch(()=>null):null;if(!c)throw fallo(error);data=c}else IDB.set(k,data).catch(()=>{});
        const docs=data.map(r=>({id:r.id,exists:true,data:()=>r.data,metadata:{fromCache:false,hasPendingWrites:false}}));
        return{docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}}},
      onSnapshot(next,err){let primera=true;const f=async()=>{try{next(await this.get());primera=false}catch(e){if(primera)err?.(e)}};vigilantes.add(f);f();return()=>vigilantes.delete(f)}
    }}
  };

  /* ---------- assets: bucket privado + URLs firmadas ---------- */
  const urls={};
  /* las imágenes se quedan en el aparato: no se vuelven a bajar y se ven sin internet; lo que se sube sin red se manda después */
  const clave=p=>new URL('__foto/'+p,location.href).href,caja=()=>window.caches?caches.open('pc-fotos'):Promise.resolve(null);
  const guardaFoto=async(p,b)=>{try{await (await caja())?.put(clave(p),new Response(b,{headers:{'Content-Type':b.type||'application/octet-stream'}}));return true}catch{return false}};
  const leeFoto=async p=>{try{const r=await (await caja())?.match(clave(p));return r?await r.blob():null}catch{return null}};
  const porSubir=()=>{try{return JSON.parse(localStorage.getItem('pc-subir')||'[]')}catch{return []}},anota=l=>{try{localStorage.setItem('pc-subir',JSON.stringify(l))}catch{}};
  let subiendo=false;
  async function subePendientes(){if(subiendo||navigator.onLine===false)return;subiendo=true;try{for(const p of porSubir()){const b=await leeFoto(p);if(b){const {error}=await sb.storage.from(BUCKET).upload(p,b,{contentType:b.type,cacheControl:'31536000',upsert:true});if(error)continue}anota(porSubir().filter(x=>x!==p))}}finally{subiendo=false}}
  const assets={
    async upload(blob){
      const ext=(blob.type.split('/')[1]||'jpg').replace('jpeg','jpg');
      const path=`${crypto.randomUUID()}.${ext}`;
      const {error}=await sb.storage.from(BUCKET).upload(path,blob,{contentType:blob.type,cacheControl:'31536000'});
      const local=await guardaFoto(path,blob);
      if(error){if(!(sinRed(error)&&local))throw{code:/size|large/i.test(error.message)?'too_large':'upstream_error',message:error.message};anota([...porSubir(),path])}
      urls[path]=URL.createObjectURL(blob);return{id:path,url:urls[path],sizeBytes:blob.size,contentType:blob.type};
    },
    async delete(id){await sb.storage.from(BUCKET).remove([id]);anota(porSubir().filter(x=>x!==id));try{await (await caja())?.delete(clave(id))}catch{}delete urls[id];return{deleted:true}},
    async list(){return{assets:[],usage:{}}},
    url:id=>urls[id]||'',
    async blob(id){const c=await leeFoto(id);if(c)return c;const {data,error}=await sb.storage.from(BUCKET).download(id);if(error)throw error;guardaFoto(id,data);return data},
    async hydrate(){
      const imgs=[...document.querySelectorAll('img[data-asset]')].filter(i=>!i.getAttribute('src'));
      let faltan=[...new Set(imgs.map(i=>i.dataset.asset))].filter(id=>!urls[id]);
      for(const id of faltan){const b=await leeFoto(id);if(b)urls[id]=URL.createObjectURL(b)}
      faltan=faltan.filter(id=>!urls[id]);
      if(faltan.length){const {data}=await sb.storage.from(BUCKET).createSignedUrls(faltan,60*60*12);const l=(data||[]).filter(d=>d.signedUrl&&d.path);
        /* de seis en seis: se guarda cada una; si no se pudiera, se muestra directo */
        for(let i=0;i<l.length;i+=6)await Promise.all(l.slice(i,i+6).map(async d=>{try{const r=await fetch(d.signedUrl);if(!r.ok)throw 0;const b=await r.blob();await guardaFoto(d.path,b);urls[d.path]=URL.createObjectURL(b)}catch{urls[d.path]=d.signedUrl}}))}
      document.querySelectorAll('img[data-asset]').forEach(i=>{if(!i.getAttribute('src')&&urls[i.dataset.asset])i.src=urls[i.dataset.asset]});
    }
  };

  /* ---------- downloads ---------- */
  const downloads={async save({filename,data}){
    const b=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(b);
    const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),30000);return{status:'saved'};
  }};

  /* ---------- sample: Claude vía Edge Function, o puente copiar/pegar ---------- */
  async function aBase64(blob){
    const im=await createImageBitmap(blob);const k=Math.min(1,1568/Math.max(im.width,im.height));
    const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    const url=c.toDataURL('image/jpeg',.88);return{media_type:'image/jpeg',data:url.split(',')[1]};
  }
  const aMensajes=input=>typeof input==='string'?[{role:'user',content:input}]:input;
  async function directo(input,opts={}){
    const {data:{session}}=await sb.auth.getSession();
    const images=opts.images?await Promise.all([...opts.images].slice(0,5).map(aBase64)):[];
    let r;
    try{r=await fetch(`${SUPA_URL}/functions/v1/pc-claude`,{method:'POST',signal:opts.signal,
      headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session?.access_token},
      body:JSON.stringify({messages:aMensajes(input),images,tier:opts.modelTier||'default'})})}
    catch(e){throw{code:e?.name==='AbortError'?'cancelled':'upstream_error',message:String(e)}}
    const out=await r.json().catch(()=>({}));
    if(!r.ok){if(out.code==='no_key'||out.code==='bad_key'){tieneLlave=false;throw {code:'pedir_claude',message:out.code}}
      throw{code:out.code==='rate_limited'?'rate_limited':'upstream_error',message:out.message||''}}
    return{text:out.text,truncated:!!out.truncated};
  }
  function puente(input,opts={},aviso=''){
    const ms=aMensajes(input);
    const prompt=ms.length===1?ms[0].content:ms[0].content+'\n\n--- Conversación hasta ahora ---\n'+ms.slice(2).map(m=>(m.role==='user'?'ARTISTA: ':'TÚ: ')+m.content).join('\n\n')+'\n\n--- Responde ahora como "TÚ" al último mensaje del artista (solo tu respuesta). ---';
    return new Promise((resolve,reject)=>{
      const v=el(`<div class="pcx modal"><div class="pcx-card">
        <h2>Pregúntale a Claude</h2>
        ${aviso?`<p class="pcx-err">${escH(aviso)}</p>`:''}
        <p>1. Copia la pregunta. 2. Pégala en Claude${opts.images?' y <b>adjunta la imagen</b> (descárgala abajo)':''}. 3. Pega aquí su respuesta completa.</p>
        ${opts.images?'<div class="pcx-thumbs" id="pcx-th"></div>':''}
        <div class="pcx-row"><button class="btn pri" id="pcx-copy">Copiar pregunta</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude ↗</a></div>
        <textarea id="pcx-resp" placeholder="Pega aquí la respuesta de Claude"></textarea>
        <div class="pcx-row"><button class="btn pri" id="pcx-ok">Usar respuesta</button><button class="btn ghost" id="pcx-cancel">Cancelar</button>
        <span style="flex:1"></span><button class="pcx-link" id="pcx-cfg">Conectar Claude directo</button></div></div></div>`);
      document.body.append(v);
      const cerrar=()=>{v.remove();opts.signal?.removeEventListener('abort',abort)};
      const abort=()=>{cerrar();reject({code:'cancelled'})};
      opts.signal?.addEventListener('abort',abort);
      if(opts.images){const th=v.querySelector('#pcx-th');[...opts.images].forEach((b,i)=>{const u=URL.createObjectURL(b);
        th.append(el(`<a href="${u}" download="pieza-${i+1}.${(b.type.split('/')[1]||'jpg').replace('jpeg','jpg')}" title="Descargar para adjuntar"><img src="${u}" alt=""></a>`))})}
      v.querySelector('#pcx-copy').onclick=async e=>{try{await navigator.clipboard.writeText(prompt);e.target.textContent='Copiada ✓'}catch{const t=v.querySelector('#pcx-resp');t.value=prompt;t.select();e.target.textContent='Selecciona y copia'}};
      v.querySelector('#pcx-ok').onclick=()=>{const t=v.querySelector('#pcx-resp').value.trim();if(!t)return;cerrar();resolve({text:t,truncated:false,modelTierApplied:'default'})};
      v.querySelector('#pcx-cancel').onclick=abort;
      v.querySelector('#pcx-cfg').onclick=()=>{abort();ajustes()};
    });
  }
  function parseJSON(t){
    try{return JSON.parse(t)}catch{}
    const f=/```(?:json)?\s*([\s\S]*?)```/.exec(t);if(f){try{return JSON.parse(f[1])}catch{}}
    const a=t.search(/[\[{]/),b=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));
    if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1))}catch{}}
    throw{code:'invalid_json',text:t};
  }
  async function sample(input,opts={}){
    // Sin conexión directa no mostramos la pregunta técnica: la app le dice qué pedirle a Claude en su chat
    if(!tieneLlave)throw {code:'pedir_claude',message:'Sin conexión directa con Claude'};
    const r=await directo(input,opts);
    opts.onText?.({text:r.text,delta:r.text});return r;
  }
  sample.json=async(input,opts={})=>{
    const extra='\n\nResponde únicamente con el JSON, sin texto antes ni después.';
    const i=typeof input==='string'?input+extra:input;
    return parseJSON((await sample(i,opts)).text);
  };
  sample.conectado=()=>tieneLlave;
  sample.limits=async()=>({maxPromptBytes:65536,images:{maxCount:5,maxInputBytes:20971520,mediaTypes:['image/png','image/jpeg','image/webp','image/gif']}});

  function ajustes(){
    const v=el(`<div class="pcx modal"><form class="pcx-card"><h2>Ajustes</h2><h2 style="font-size:16px">Conexión con Claude</h2>
      <p>${tieneLlave?'<b>Conectado.</b> Las preguntas al asesor y las críticas van directo a Claude.':'Sin conectar: el asesor funciona copiando y pegando en claude.ai.'}</p>
      <p>Para conectarlo directo (también desde el iPhone y con imágenes), pega una API key de Anthropic (<a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a>). Se guarda en tu servidor privado y nunca vuelve al navegador. El uso de la API se cobra aparte de tu plan de Claude.</p>
      <input type="password" id="pcx-key" autocomplete="off" placeholder="${tieneLlave?'Pega una nueva para reemplazarla':'sk-ant-…'}">
      <div class="pcx-err" id="pcx-kerr"></div>
      <div class="pcx-bio" id="pcx-bio" style="display:none;border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px"><h2>Bloqueo con Face ID / Touch ID</h2><p id="pcx-bio-t"></p><button class="btn" type="button" id="pcx-bio-b" style="min-height:48px"></button><div class="pcx-err" id="pcx-bio-e"></div></div>
      <div class="pcx-row"><button class="btn pri" type="submit">Guardar</button>${tieneLlave?'<button class="btn danger" type="button" id="pcx-quitar">Desconectar</button>':''}<button class="btn ghost" type="button" id="pcx-x">Cerrar</button></div></form></div>`);
    document.body.append(v);
    const err=t=>v.querySelector('#pcx-kerr').textContent=t;
    v.querySelector('#pcx-x').onclick=()=>v.remove();
    bio.soporta().then(ok=>{const bx=v.querySelector('#pcx-bio');if(!ok){bx.style.display="flex";bx.querySelector('#pcx-bio-t').textContent='Este aparato o navegador no tiene Face ID / Touch ID disponible (en iPad: abre Sebas desde Safari o desde el ícono de inicio, con un código o huella configurados).';bx.querySelector('#pcx-bio-b').remove();return}bx.style.display="flex";const t=bx.querySelector('#pcx-bio-t'),b=bx.querySelector('#pcx-bio-b'),pinta=()=>{t.textContent=bio.activo()?'Activado: la app pide tu huella o tu cara al abrirla y al volver después de 2 minutos.':'Desactivado. Actívalo para que nadie pueda abrir la app en este iPad sin tu huella o tu cara.';b.textContent=bio.activo()?'Desactivar el bloqueo':'Activar el bloqueo'};pinta();b.onclick=async()=>{const e=bx.querySelector('#pcx-bio-e');e.textContent='';try{if(bio.activo())bio.desactivar();else await bio.activar();pinta()}catch(x){e.textContent=x&&x.name==='NotAllowedError'?'Se canceló la verificación.':'No se pudo activar: '+(x&&x.message||'')}}});
    v.querySelector('#pcx-quitar')?.addEventListener('click',async()=>{await sb.rpc('pc_set_secret',{p_value:''});tieneLlave=false;v.remove()});
    v.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const k=v.querySelector('#pcx-key').value.trim();
      if(!/^sk-ant-/.test(k)){err('Esa no parece una API key de Anthropic (empieza con sk-ant-).');return}
      const {error}=await sb.rpc('pc_set_secret',{p_value:k});if(error){err(error.message);return}
      tieneLlave=true;v.remove();});
  }

  async function vacantes(){
    const {data:{session}}=await sb.auth.getSession();
    const r=await fetch(`${SUPA_URL}/functions/v1/pc-vacantes`,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session?.access_token},body:'{}'});
    if(!r.ok)throw new Error('vacantes '+r.status);return r.json();
  }

  async function llamar(fn,cuerpo){
    const {data:{session}}=await sb.auth.getSession();
    const r=await fetch(`${SUPA_URL}/functions/v1/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session?.access_token},body:JSON.stringify(cuerpo||{})});
    const out=await r.json().catch(()=>({}));if(!r.ok)throw out;return out;
  }

  /* Director de Arte: la función puede tardar minutos y manda espacios como latido; el resultado o el error llegan al final */
  async function director(cuerpo){
    const {data:{session}}=await sb.auth.getSession();let r;
    try{r=await fetch(`${SUPA_URL}/functions/v1/pc-director`,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session?.access_token},body:JSON.stringify(cuerpo||{})})}
    catch(e){throw{code:'sin_servicio',message:'Failed to fetch'}}
    const txt=(await r.text()).trim();let out={};try{out=txt?JSON.parse(txt):{}}catch{out={code:'respuesta_invalida',message:'La respuesta del servidor no se pudo leer.'}}
    if(r.status===404)throw{code:'sin_servicio',message:'Function not found'};
    if(!r.ok)throw out.code?out:{code:'error',message:'Error '+r.status};
    if(out.error)throw out.error;
    return out;
  }

  window.PC_SHIM={
    director,
    vacantes,
    async hasSecret(n){const {data}=await sb.rpc('pc_has_named_secret',{p_name:n});return data===true},
    async setSecret(n,v){const {error}=await sb.rpc('pc_set_named_secret',{p_name:n,p_value:v});if(error)throw error},
    recursos:()=>llamar('pc-recursos'),
    artistas:b=>llamar('pc-artistas',b),
    fotos:b=>llamar('pc-fotos',b),
    enlace:b=>llamar('pc-enlace',b),
    avisarAhora:()=>llamar('pc-avisos'),
    avisarMes:()=>llamar('pc-avisos',{tipo:'mensual'}),
    async use(n){await ready;return {db,assets,sample,downloads}[n]||null},
    async signOut(){await sb.auth.signOut();location.reload()},
    bio,
    openSettings:ajustes
  };
})();
