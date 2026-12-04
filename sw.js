// Guarda o app e as bibliotecas no aparelho para abrir sem internet.
var CACHE='abast-jr-v4';
var LOCAIS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
var EXTERNOS=[
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(LOCAIS).then(function(){
      return Promise.all(EXTERNOS.map(function(u){return fetch(u,{mode:'cors'}).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}))})}));
  self.skipWaiting()});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('abast-jr-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;
  var u=new URL(req.url);
  // Banco de dados e login: o próprio Firebase cuida do modo sem internet
  if(u.hostname.indexOf('googleapis.com')>=0&&u.hostname!=='fonts.googleapis.com')return;
  if(u.hostname.indexOf('firebaseapp.com')>=0||u.hostname.indexOf('firebaseio.com')>=0)return;
  // Bibliotecas e fontes: usa a cópia guardada primeiro
  if(u.origin!==self.location.origin){
    e.respondWith(caches.open(CACHE).then(function(ca){return ca.match(req)}).then(function(r){return r||fetch(req).then(function(n){var c=n.clone();caches.open(CACHE).then(function(ca){ca.put(req,c)});return n})}));
    return}
  // Arquivos do app: tenta a internet, se não tiver usa a cópia guardada
  e.respondWith(fetch(req).then(function(n){var c=n.clone();caches.open(CACHE).then(function(ca){ca.put(req,c)});return n})
    .catch(function(){return caches.open(CACHE).then(function(ca){return ca.match(req,{ignoreSearch:true}).then(function(r){return r||(req.mode==='navigate'?ca.match('index.html'):undefined)})})}))});
