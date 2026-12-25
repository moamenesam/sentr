/* سنتر — offline cache */
var CACHE='sentr-v1';
var ASSETS=['./','./index.html','./manifest.json','./icon-512.png'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(ASSETS).catch(function(){return c.add('./index.html')});
  }).then(function(){return self.skipWaiting()}));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  if(req.mode==='navigate'){
    e.respondWith(
      fetch(req).then(function(res){
        var cp=res.clone();
        caches.open(CACHE).then(function(c){c.put('./index.html',cp)});
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(r){return r||caches.match('./')});
      })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function(hit){
      if(hit)return hit;
      return fetch(req).then(function(res){
        if(res&&(res.ok||res.type==='opaque')){
          var cp=res.clone();
          caches.open(CACHE).then(function(c){c.put(req,cp)});
        }
        return res;
      }).catch(function(){return hit});
    })
  );
});
