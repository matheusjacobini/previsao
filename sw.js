/* Previsão — cópia offline (sw.js v1.0.0)
   Fica na mesma pasta do index.html, sempre com este nome.
   Com internet: busca a versão mais nova e atualiza a cópia.
   Sem internet, ou se a rede demorar mais de 3 s: abre a cópia guardada. */
'use strict';
var CACHE='previsao-offline-v1', PAGINA='./', ESPERA=3000;

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.add(new Request(PAGINA,{cache:'reload'}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  /* Apaga só cópias antigas deste app: outros apps no mesmo endereço não são tocados */
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf('previsao-offline-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.mode!=='navigate')return;
  var rede=fetch(PAGINA,{cache:'no-cache'}).then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    var copia=r.clone();
    return caches.open(CACHE).then(function(c){return c.put(PAGINA,copia)}).catch(function(){}).then(function(){return r});
  });
  e.waitUntil(rede.catch(function(){}));
  var guardada=function(){return caches.open(CACHE).then(function(c){return c.match(PAGINA)})};
  var demora=new Promise(function(ok){setTimeout(ok,ESPERA)}).then(guardada).then(function(r){return r||rede});
  e.respondWith(Promise.race([rede,demora]).catch(function(){return guardada().then(function(r){return r||Response.error()})}));
});
