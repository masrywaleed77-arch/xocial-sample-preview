/* Xocial service worker — Web Push v114 (رنين المكالمات + أزرار الرد والرفض) */
function xTarget(u){
  var base=self.registration.scope;
  try{
    u=String(u||'./');
    var bp=new URL(base).pathname;
    if(u.indexOf(bp)===0)u=new URL(u,base).href;
    else if(u.charAt(0)==='/'&&u.charAt(1)!=='/')u='./'+u.replace(/^\/+/,'');
    var t=new URL(u,base);
    if(t.origin!==new URL(base).origin)return base;
    return t.href;
  }catch(x){return base}
}
function b64u(s){
  var b=new TextEncoder().encode(s),t='';
  for(var i=0;i<b.length;i++)t+=String.fromCharCode(b[i]);
  return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
/* handler فارغ للـ fetch عشان شرط قابلية التثبيت — من غير تخزين كاش */
self.addEventListener('fetch',function(){});
self.addEventListener('push',function(e){
  var d={};
  try{d=e.data?e.data.json():{}}catch(x){try{d={body:e.data.text()}}catch(x2){}}
  var call=d.type==='call';
  var pl={t:d.type||'',f:d.from||'',c:d.cid||'',p:d.pid||'',m:d.cmid||''};
  var url='./#n='+b64u(JSON.stringify(pl));
  var opts={
    body:d.body||'عندك جديد على اكسوشيال',
    icon:'icons/icon-192.png',
    badge:'icons/icon-192.png',
    dir:'rtl',lang:'ar',
    tag:d.tag||(call?'call-x':'xocial'),
    renotify:true,
    requireInteraction:!!call,
    silent:false,
    vibrate:call?[1000,600,1000,600,1000,600,1000,600,1000]:[150,90,150],
    data:{url:url,act:'',cid:d.cid||'',from:d.from||''}
  };
  if(call){
    opts.actions=[{action:'answer',title:'رد',icon:'icons/icon-192.png'},{action:'decline',title:'رفض',icon:'icons/icon-192.png'}];
  }
  e.waitUntil(self.registration.showNotification(d.title||'Xocial',opts));
});
function openCall(act,from,cid){
  var pl={t:'call',f:from||'',c:cid||'',a:act||''};
  var u='./#n='+b64u(JSON.stringify(pl));
  return self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){
      if('focus' in cs[i]){
        try{cs[i].navigate(u).catch(function(){})}catch(x){}
        return cs[i].focus();
      }
    }
    return self.clients.openWindow(u);
  });
}
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var dd=(e.notification.data||{}),act=e.action||'';
  if(act==='answer'||act==='decline'){
    e.waitUntil(openCall(act,dd.from,dd.cid));
    return;
  }
  var u=xTarget(dd.url);
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){
      if('focus' in cs[i]){
        try{cs[i].navigate(u).catch(function(){})}catch(x){}
        return cs[i].focus();
      }
    }
    return self.clients.openWindow(u);
  }));
});
/* لو المتصفح جدّد الاشتراك لوحده، نطلب من الصفحة تحفظه من جديد */
self.addEventListener('pushsubscriptionchange',function(e){
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    cs.forEach(function(c){try{c.postMessage({xpush:'resub'})}catch(x){}});
  }));
});
