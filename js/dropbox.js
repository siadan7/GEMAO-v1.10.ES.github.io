/* GEMAO · Conexión Dropbox mediante OAuth 2.0 Authorization Code + PKCE.
   No contiene App Secret. El App Key es público y pertenece a la aplicación GEMAO. */
(() => {
  'use strict';
  const APP_KEY = 'z70yuvo0105k3cb';
  const REDIRECT_URI = 'https://siadan7.github.io/GEMAO-v1.10.ES.github.io/';
  const TOKEN_KEY = 'gemao_dropbox_refresh_token_v1';
  const VERIFIER_KEY = 'gemao_dropbox_pkce_verifier';
  const STATE_KEY = 'gemao_dropbox_oauth_state';
  const SCOPES = ['account_info.read','files.metadata.read','files.metadata.write','files.content.read','files.content.write'];
  let accessToken = '';
  let accessTokenExpires = 0;
  let account = null;

  const enc = (s) => new TextEncoder().encode(s);
  const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  async function challenge(verifier) {
    return b64url(await crypto.subtle.digest('SHA-256', enc(verifier)));
  }
  function randomString(bytes = 48) {
    const data = new Uint8Array(bytes); crypto.getRandomValues(data);
    return b64url(data);
  }
  function status(message, kind = 'info') {
    const node = document.getElementById('startupDropboxInfo');
    if (node) node.textContent = message;
    document.dispatchEvent(new CustomEvent('gemao:dropbox-status', {detail:{message,kind}}));
  }
  function button(label, disabled = false) {
    const node = document.getElementById('startupDropboxBtn');
    if (node) { node.textContent = label; node.disabled = disabled; }
  }
  function saveRefreshToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  }
  function getRefreshToken() { return localStorage.getItem(TOKEN_KEY) || ''; }

  async function exchangeToken(params) {
    const response = await fetch('https://api.dropboxapi.com/oauth2/token', {
      method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams(params)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error_description || data.error || `Dropbox OAuth: HTTP ${response.status}`);
    accessToken = data.access_token;
    accessTokenExpires = Date.now() + Math.max(60, Number(data.expires_in || 14400) - 60) * 1000;
    if (data.refresh_token) saveRefreshToken(data.refresh_token);
    return accessToken;
  }

  async function token(force = false) {
    if (!force && accessToken && Date.now() < accessTokenExpires) return accessToken;
    const refresh = getRefreshToken();
    if (!refresh) throw new Error('Dropbox no está conectado. Pulsa «Conectar Dropbox».');
    return exchangeToken({grant_type:'refresh_token',refresh_token:refresh,client_id:APP_KEY});
  }

  async function handleOAuthReturn() {
    const url = new URL(location.href);
    const code = url.searchParams.get('code');
    const error = url.searchParams.get('error_description') || url.searchParams.get('error');
    if (error) {
      history.replaceState({}, document.title, REDIRECT_URI);
      sessionStorage.removeItem(VERIFIER_KEY); sessionStorage.removeItem(STATE_KEY);
      throw new Error(decodeURIComponent(error.replace(/\+/g,' ')));
    }
    if (!code) return false;
    const expected = sessionStorage.getItem(STATE_KEY);
    const received = url.searchParams.get('state');
    const verifier = sessionStorage.getItem(VERIFIER_KEY);
    history.replaceState({}, document.title, REDIRECT_URI);
    sessionStorage.removeItem(VERIFIER_KEY); sessionStorage.removeItem(STATE_KEY);
    if (!expected || !received || expected !== received || !verifier) throw new Error('No se pudo validar la respuesta de Dropbox. Vuelve a conectar.');
    await exchangeToken({grant_type:'authorization_code',code,client_id:APP_KEY,redirect_uri:REDIRECT_URI,code_verifier:verifier});
    return true;
  }

  async function connect() {
    if (!window.crypto?.subtle) throw new Error('Este navegador no permite la conexión segura. Abre GEMAO mediante HTTPS en Chrome.');
    const verifier = randomString(64), state = randomString(24);
    sessionStorage.setItem(VERIFIER_KEY, verifier); sessionStorage.setItem(STATE_KEY, state);
    const params = new URLSearchParams({client_id:APP_KEY,response_type:'code',redirect_uri:REDIRECT_URI,code_challenge:await challenge(verifier),code_challenge_method:'S256',token_access_type:'offline',scope:SCOPES.join(' '),state});
    location.assign('https://www.dropbox.com/oauth2/authorize?' + params.toString());
  }

  async function api(path, args = {}, options = {}) {
    const bearer = await token();
    const headers = {'Authorization':`Bearer ${bearer}`,...(options.headers || {})};
    if (options.argHeader) headers['Dropbox-API-Arg'] = JSON.stringify(options.argHeader);
    // Dropbox API endpoints require JSON Content-Type even when the request body is the default args object.
    if (!options.rawBody) headers['Content-Type'] = 'application/json';
    const response = await fetch(`https://api.dropboxapi.com/2/${path}`, {method:options.method || 'POST',headers,body:options.body !== undefined ? options.body : JSON.stringify(args)});
    if (!response.ok) {
      const message = await response.text().catch(()=>'');
      if (response.status === 401 && !options.retried) { accessToken = ''; await token(true); return api(path,args,{...options,retried:true}); }
      throw new Error(`Dropbox ${path}: ${response.status} ${message.slice(0,350)}`);
    }
    return response.status === 204 ? null : response.json();
  }

  async function currentAccount() {
    account = await api('users/get_current_account', {}, {});
    return account;
  }
  async function listFolder(path = '') {
    let page = await api('files/list_folder', {path,recursive:false,include_deleted:false,include_non_downloadable_files:false});
    const entries = [...(page.entries || [])];
    while (page.has_more) { page = await api('files/list_folder/continue',{cursor:page.cursor}); entries.push(...(page.entries || [])); }
    return entries;
  }
  async function download(path) {
    const bearer = await token();
    const response = await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:`Bearer ${bearer}`,'Dropbox-API-Arg':JSON.stringify({path})}});
    if (!response.ok) throw new Error(`No se pudo descargar ${path} (${response.status}).`);
    return {blob:await response.blob(), metadata:JSON.parse(response.headers.get('Dropbox-API-Result') || '{}')};
  }

  // Prueba estrictamente de lectura: localiza y descarga en memoria el TXT de prueba.
  // No guarda nada en GEMAO ni modifica archivos de Dropbox.
  async function readTestFile() {
    const entries = await listFolder('');
    const file = entries.find(item => item['.tag'] === 'file' &&
      String(item.name || '').toLowerCase() === 'gemao_mantenimiento.txt');
    if (!file) throw new Error('No encuentro GEMAO_mantenimiento.txt en la carpeta de aplicaciones de GEMAO.');
    const path = file.path_lower || file.path_display || file.id;
    const result = await download(path);
    const content = await result.blob.text();
    const preview = content.length > 700 ? content.slice(0, 700) + '\n… (vista previa limitada)' : content;
    const output = document.getElementById('startupDropboxReadResult');
    if (output) {
      output.hidden = false;
      output.textContent = `Archivo encontrado: ${result.metadata.name || file.name}\n` +
        `Tamaño: ${Number(result.metadata.size ?? file.size ?? result.blob.size).toLocaleString('es-ES')} bytes\n` +
        `Modificado: ${result.metadata.server_modified || file.server_modified || 'fecha no disponible'}\n\n` +
        `Vista previa (solo lectura):\n${preview}`;
    }
    return {metadata:result.metadata, size:result.blob.size, preview};
  }
  async function upload(path, blob, mode = 'overwrite') {
    const bearer = await token();
    const response = await fetch('https://content.dropboxapi.com/2/files/upload',{method:'POST',headers:{Authorization:`Bearer ${bearer}`,'Content-Type':'application/octet-stream','Dropbox-API-Arg':JSON.stringify({path,mode,autorename:false,mute:true})},body:blob});
    const data = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(data.error_summary || `No se pudo subir el archivo (${response.status}).`);
    return data;
  }
  async function createFolder(path) {
    try { return await api('files/create_folder_v2',{path,autorename:false}); }
    catch (e) { if (/path\/conflict|already exists/i.test(e.message)) return null; throw e; }
  }
  async function disconnect() {
    const bearer = accessToken;
    localStorage.removeItem(TOKEN_KEY); accessToken = ''; accessTokenExpires = 0; account = null;
    if (bearer) fetch('https://api.dropboxapi.com/2/auth/token/revoke',{method:'POST',headers:{Authorization:`Bearer ${bearer}`}}).catch(()=>{});
    status('Dropbox desconectado de este navegador.'); updateUI();
  }
  function updateUI() {
    const connected = Boolean(getRefreshToken());
    button(connected ? 'Comprobar Dropbox' : 'Conectar Dropbox');
    const readBtn = document.getElementById('startupDropboxReadBtn');
    if (readBtn) readBtn.disabled = !connected;
    if (connected) status('Cuenta Dropbox autorizada en este dispositivo. Pulsa «Comprobar Dropbox» para verificar el acceso.');
    else status('Conecta tu cuenta Dropbox para continuar con la configuración.');
  }

  async function verify() {
    button('Comprobando…', true);
    try {
      const info = await currentAccount();
      const name = info.name?.display_name || info.email || 'tu cuenta';
      status(`Conexión correcta con Dropbox: ${name}. Aún no se ha modificado ni subido ningún archivo.`, 'success');
      button('Dropbox conectado');
      const readBtn = document.getElementById('startupDropboxReadBtn');
      if (readBtn) readBtn.disabled = false;
      document.dispatchEvent(new CustomEvent('gemao:dropbox-ready',{detail:{account:info}}));
      return info;
    } catch (e) {
      status(e.message,'error'); button('Conectar Dropbox'); throw e;
    }
  }

  async function init() {
    const btn = document.getElementById('startupDropboxBtn');
    if (btn) btn.addEventListener('click', async () => {
      try {
        if (getRefreshToken()) await verify();
        else { button('Abriendo Dropbox…',true); await connect(); }
      } catch (e) { status(e.message,'error'); button('Conectar Dropbox'); }
    });
    const readBtn = document.getElementById('startupDropboxReadBtn');
    if (readBtn) readBtn.addEventListener('click', async () => {
      const output = document.getElementById('startupDropboxReadResult');
      readBtn.disabled = true; readBtn.textContent = 'Leyendo…';
      if (output) { output.hidden = false; output.textContent = 'Buscando GEMAO_mantenimiento.txt en Dropbox…'; }
      try {
        await readTestFile();
      } catch (e) {
        if (output) output.textContent = `No se pudo leer el archivo: ${e.message}`;
      } finally {
        readBtn.disabled = false; readBtn.textContent = 'Leer copia de prueba';
      }
    });
    try {
      const returned = await handleOAuthReturn();
      if (returned) await verify(); else updateUI();
    } catch (e) { status(e.message,'error'); button('Conectar Dropbox'); }
  }

  window.GEMAODropbox = {connect,token,api,currentAccount,listFolder,download,readTestFile,upload,createFolder,disconnect,get connected(){return Boolean(getRefreshToken());},get account(){return account;}};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
