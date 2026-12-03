/* Xocial service worker — Web Push (خطوة 1: واجهة) */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
/* handler فارغ للـ fetch عشان شرط قابلية التثبيت — من غير تخزين كاش */
self.addEventListener('fetch',function(){});
self.addEventListener('push',function(e){
  var d={};
  try{d=e.data?e.data.json():{}}catch(x){try{d={body:e.data.text()}}catch(x2){}}
  var title=d.title||'Xocial';
  var opts={body:d.body||'عندك جديد على اكسوشيال',icon:'icons/icon-192.png',badge:'icons/icon-192.png',dir:'rtl',lang:'ar',tag:d.tag||'xocial',data:{url:d.url||'./'}};
  e.waitUntil(self.registration.showNotification(title,opts));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var u=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if('focus' in cs[i]){cs[i].navigate(u).catch(function(){});return cs[i].focus()}}
    return self.clients.openWindow(u);
  }));
});
