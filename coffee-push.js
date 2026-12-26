(()=> {
const base='https://qhzlyccjrinwjrhhvpit.supabase.co/functions/v1/coffee-subscribe';
const key='sb_publishable_PgTmKJO13JbvPoohszCyYQ_aITyNAdS';
const box=document.createElement('section');
box.style.cssText='max-width:680px;margin:20px auto;padding:16px;background:#0a0807;color:#e9cf93;border:1px solid #98743b;border-radius:12px;text-align:center';
box.innerHTML='<h3>☕ Pause café / وقت القهوة</h3><p>Rappels facultatifs / تذكيرات اختيارية</p><label>Langue / اللغة <select><option value="fr">Français</option><option value="ar">العربية</option></select></label> <button type="button">Activer / تفعيل</button> <button type="button">Désactiver / إلغاء</button><p role="status" aria-live="polite"></p>';
document.body.append(box);
const [on,off]=box.querySelectorAll('button'),lang=box.querySelector('select'),status=box.querySelector('[role=status]');
async function call(action,data={}) {
 const r=await fetch(base,{method:'POST',headers:{'Content-Type':'application/json',apikey:key},body:JSON.stringify({action,...data})});
 if(!r.ok) throw Error('Service indisponible / الخدمة غير متاحة');
 return r.json();
}
async function reg(){
 if(!('serviceWorker'in navigator)||!('PushManager'in window)) throw Error('Sur iPhone, ajouter à l’écran d’accueil / أضف إلى الشاشة الرئيسية');
 await navigator.serviceWorker.register('./sw.js');
 return navigator.serviceWorker.ready;
}
async function run(fn){on.disabled=off.disabled=true;try{await fn()}catch(e){status.textContent=e.message}finally{on.disabled=off.disabled=false}}
on.onclick=()=>run(async()=>{
 if(!('Notification'in window))throw Error('Notifications indisponibles / الإشعارات غير متاحة');
 if(await Notification.requestPermission()!=='granted')throw Error('Permission refusée / الإذن مرفوض');
 const r=await reg(),{publicKey}=await call('key');
 const k=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(publicKey.length/4)*4,'=')),c=>c.charCodeAt(0));
 const s=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
 await call('subscribe',{subscription:s.toJSON(),language:lang.value});
 status.textContent='✓ Activé / تم التفعيل';
});
off.onclick=()=>run(async()=>{
 const r=await reg(),s=await r.pushManager.getSubscription();
 if(s){await call('unsubscribe',{subscription:s.toJSON()});/* Shared subscription retained for admin notifications. */}
 status.textContent='✓ Désactivé / تم الإلغاء';
});
})();
