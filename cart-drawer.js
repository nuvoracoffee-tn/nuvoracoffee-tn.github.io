(()=>{
const TX={de:['Warenkorb','Dein Warenkorb ist leer.','Name','Telefonnummer','Abholung im Laden','Lieferung','Abholzeit oder Lieferadresse','Bestellung senden','Bitte melde dich an. Dein Warenkorb bleibt gespeichert.','Zur Anmeldung','Danke! Deine Bestellung wurde gesendet.','Preis auf Anfrage','Bohnen','Gemahlen','Gesamt, ca.','Bohnen werden von NUVORA bestätigt. Bar bezahlen.','Bitte Name und Telefon ausfüllen.','Entfernen'],
fr:['Panier','Votre panier est vide.','Nom','Téléphone','Retrait en magasin','Livraison','Heure de retrait ou adresse','Envoyer la commande','Veuillez vous connecter. Votre panier reste enregistré.','Se connecter','Merci ! Votre commande est envoyée.','Prix sur demande','Grains','Moulu','Total env.','NUVORA confirme la commande. Paiement en espèces.','Nom et téléphone requis.','Retirer'],
ar:['سلة الطلب','السلة فارغة.','الاسم','الهاتف','استلام من المحل','توصيل','وقت الاستلام أو العنوان','إرسال الطلب','سجّل الدخول. تبقى سلتك محفوظة.','تسجيل الدخول','شكراً! تم إرسال طلبك.','السعر عند الطلب','حبوب','مطحون','المجموع التقريبي','تؤكد NUVORA الطلب. الدفع نقداً.','الاسم والهاتف مطلوبان.','حذف']};
const extra={
 de:{service:'Der Bestelldienst ist gerade nicht erreichbar. Bitte lade die Seite neu.',goods:'Produktanfrage gesendet. NUVORA bestätigt Preis und Abholung oder Lieferung. Bar bezahlen.',goodsNote:'Für Bohnen und Kapseln vereinbart NUVORA Abholung oder Lieferung mit dir nach der Anfrage. Bar bezahlen.',drinkNote:'Getränke werden zur gewählten Zeit/Adresse bestellt. Bar bezahlen.',address:'Lieferadresse',time:'Abholzeit',missing:'Bitte gib die Abholzeit oder Lieferadresse an.',unavailable:'Ein Artikel ist nicht mehr verfügbar. Bitte entferne ihn aus dem Warenkorb.',partial:'Die Produktanfrage wurde bereits gesendet. Nur die Getränke sind noch im Warenkorb.'},
 fr:{service:'Service de commande indisponible. Veuillez actualiser la page.',goods:'Demande de produits envoyée. NUVORA confirmera le prix et le retrait ou la livraison. Paiement en espèces.',goodsNote:'Pour le café et les capsules, NUVORA conviendra du retrait ou de la livraison après la demande. Paiement en espèces.',drinkNote:'Commande de boissons à l’heure ou à l’adresse choisie. Paiement en espèces.',address:'Adresse de livraison',time:'Heure de retrait',missing:'Indiquez l’heure de retrait ou l’adresse de livraison.',unavailable:'Un article est indisponible. Veuillez le retirer du panier.',partial:'La demande de produits a déjà été envoyée. Seules les boissons restent dans le panier.'},
 ar:{service:'خدمة الطلب غير متاحة حالياً. يرجى تحديث الصفحة.',goods:'تم إرسال طلب المنتجات. ستؤكد NUVORA السعر والاستلام أو التوصيل. الدفع نقداً.',goodsNote:'بالنسبة للقهوة والكبسولات، تتفق معك NUVORA على الاستلام أو التوصيل بعد الطلب. الدفع نقداً.',drinkNote:'طلب المشروبات في الوقت أو العنوان المحدد. الدفع نقداً.',address:'عنوان التوصيل',time:'وقت الاستلام',missing:'يرجى تحديد وقت الاستلام أو عنوان التوصيل.',unavailable:'أحد المنتجات غير متاح. يرجى حذفه من السلة.',partial:'تم إرسال طلب المنتجات بالفعل. بقيت المشروبات فقط في السلة.'},
 en:{service:'Ordering is unavailable right now. Please reload the page.',goods:'Product request sent. NUVORA will confirm the price and pickup or delivery. Cash payment.',goodsNote:'For coffee and capsules, NUVORA will arrange pickup or delivery with you after the request. Cash payment.',drinkNote:'Drinks are ordered for the selected time or address. Cash payment.',address:'Delivery address',time:'Pickup time',missing:'Enter a pickup time or delivery address.',unavailable:'An item is unavailable. Please remove it from the cart.',partial:'The product request has already been sent. Only drinks remain in the cart.'},
 it:{service:'Il servizio ordini non è disponibile. Ricarica la pagina.',goods:'Richiesta prodotti inviata. NUVORA confermerà il prezzo e il ritiro o la consegna. Pagamento in contanti.',goodsNote:'Per caffè e capsule, NUVORA concorderà con te il ritiro o la consegna dopo la richiesta. Pagamento in contanti.',drinkNote:'Bevande ordinate per l’ora o l’indirizzo scelto. Pagamento in contanti.',address:'Indirizzo di consegna',time:'Ora del ritiro',missing:'Indica l’ora di ritiro o l’indirizzo di consegna.',unavailable:'Un articolo non è disponibile. Rimuovilo dal carrello.',partial:'La richiesta prodotti è già stata inviata. Nel carrello restano solo le bevande.'}
};
TX.en=['Cart','Your cart is empty.','Name','Phone','Pickup in store','Delivery','Pickup time or delivery address','Send order','Please sign in. Your cart is saved.','Sign in','Thank you! Your order was sent.','Price on request','Beans','Ground','Estimated total','Cash payment.','Enter your name and phone number.','Remove'];
TX.it=['Carrello','Il carrello è vuoto.','Nome','Telefono','Ritiro in negozio','Consegna','Ora di ritiro o indirizzo','Invia ordine','Accedi. Il carrello resta salvato.','Accedi','Grazie! Il tuo ordine è stato inviato.','Prezzo su richiesta','Chicchi','Macinato','Totale stimato','Pagamento in contanti.','Inserisci nome e telefono.','Rimuovi'];
const E=()=>extra[lang]||extra.fr;
const SIZES=['100 g','125 g','250 g','500 g','1 kg'],KG={'100 g':.1,'125 g':.125,'250 g':.25,'500 g':.5,'1 kg':1};
const L=()=>TX[lang]||TX[lang==='ar'?'ar':'fr'],$=i=>document.getElementById(i);
let cart=[];try{const saved=JSON.parse(localStorage.getItem('nvCart'));if(Array.isArray(saved))cart=saved.filter(c=>c&&typeof c.id==='string'&&/^(?:[1-9][0-9]*|[kl][1-9][0-9]*)$/.test(c.id)&&Number.isInteger(c.q)&&c.q>0).map(c=>({...c,q:Math.min(c.id==='k5'?50:100,c.q),z:SIZES.includes(c.z)?c.z:'250 g',f:c.f==='ground'||c.id==='5'?'ground':'beans'}))}catch{}
const item=id=>allItems().find(x=>String(x.id)===String(id==='k5'?'k3':id));
const kind=id=>/^l\d/.test(id)?'drink':/^k/.test(id)?'caps':'coffee';
const title=c=>{const p=item(c.id);return (p?nm(p):c.id)+(c.id==='k5'?' × 10':'')};
const css=document.createElement('style');css.textContent=`
#orderform{display:none!important}#cartpill{display:none!important}
body.admin-mode #nvFab,body.admin-mode #nvDrawer,body.admin-mode #nvCartLink,body.nv-role-pending #nvFab,body.nv-role-pending #nvDrawer,body.nv-role-pending #nvCartLink{display:none!important}
#nvFab{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:60;box-shadow:0 6px 20px #000a}
#nvDrawer{position:fixed;top:0;bottom:0;right:0;width:min(400px,100%);z-index:70;background:#0c0a09;color:#f4ead2;border-left:1px solid #6d5424;transform:translateX(105%);visibility:hidden;transition:transform .25s,visibility .25s;overflow-y:auto;padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px))}
#nvDrawer.open{transform:none;visibility:visible}#nvDrawer h2{margin:0;font-size:1.5rem}
#nvDrawer .top,#nvDrawer .r{display:flex;gap:8px;align-items:center;justify-content:space-between}
#nvDrawer .it{border:1px solid #4e3e1e;border-radius:14px;padding:12px;margin:10px 0}#nvDrawer .r{margin-top:8px;justify-content:flex-start;flex-wrap:wrap}
#nvDrawer input,#nvDrawer select{font:inherit;background:#141110;color:#f4ead2;border:1px solid #6d5424;border-radius:10px;padding:9px}
#nvDrawer .f{width:100%;margin:5px 0}#nvDrawer .s{padding:6px 14px}
#nvDrawer .hd{display:flex;gap:12px;align-items:center}#nvDrawer .hd img{width:60px;height:60px;object-fit:cover;border-radius:10px}#nvDrawer .hd strong{flex:1}#nvDrawer .pr{white-space:nowrap;color:#e8c56a}
#nvDrawer .tot{display:flex;justify-content:center;font-size:1.5rem;border-top:1px solid #6d5424;padding-top:14px}`;document.head.append(css);
const fab=document.createElement('button');fab.id='nvFab';fab.type='button';
const box=document.createElement('aside');box.id='nvDrawer';document.body.append(fab,box);
let msg='',login=false,busy=false;const who={n:'',p:'',m:'Abholung im Laden',address:'',time:''};
const save=()=>{try{localStorage.setItem('nvCart',JSON.stringify(cart))}catch{}};
const cartBlocked=()=>document.body.classList.contains('admin-mode')||document.body.classList.contains('nv-role-pending');
const open=v=>{if(cartBlocked())v=false;box.classList.toggle('open',v);if(v){const n=$('custname'),p=$('phone');who.n=n?.readOnly?n.value:who.n||n?.value||'';who.p=p?.readOnly?p.value:who.p||p?.value||'';draw()}};
function el(tag,text,parent,attr){const e=document.createElement(tag);if(text!=null)e.textContent=text;Object.assign(e,attr||{});parent.append(e);return e}
function select(parent,list,value,fn){const s=el('select',null,parent);for(const [v,t] of list)el('option',t,s,{value:v});s.value=value;s.disabled=busy;s.onchange=()=>fn(s.value);return s}
function draw(){
 const t=L(),x=E(),n=cart.reduce((a,c)=>a+c.q,0);fab.textContent='🛒 '+n;box.replaceChildren();box.dir=lang==='ar'?'rtl':'ltr';
 const top=el('div',null,box,{className:'top'});el('h2',t[0],top);el('button','✕',top,{type:'button',className:'s',onclick:()=>open(false)});
 if(!cart.length)el('p',msg||t[1],box).setAttribute('role','status');
 let total=0,req=false;
 cart.forEach((c,i)=>{const p=item(c.id),k=kind(c.id),d=el('div',null,box,{className:'it'});const h=el('div',null,d,{className:'hd'});el('img',null,h,{alt:'',src:k==='caps'?'kapseln.jpg':k==='drink'?'eis1.jpg':'media/bean-arabica.png'});el('strong',title(c),h);
  const sum=p&&p.price!=null&&k!=='caps'?p.price*(k==='coffee'?KG[c.z]:1)*c.q:null;if(sum==null)req=true;else total+=sum;
  el('span',sum==null?t[11]:sum.toFixed(3)+' TND',h,{className:'pr'});
  const r=el('div',null,d,{className:'r'}),set=x=>{c.q=Math.max(1,Math.min(c.id==='k5'?50:100,x));save();draw()};
  el('button','−',r,{type:'button',className:'s',disabled:busy,onclick:()=>set(c.q-1)});el('span',c.q,r);el('button','+',r,{type:'button',className:'s',disabled:busy,onclick:()=>set(c.q+1)});
  if(k==='coffee'){select(r,SIZES.map(z=>[z,z]),c.z,v=>{c.z=v;save();draw()});if(c.id!=='5')select(r,[['beans',t[12]],['ground',t[13]]],c.f,v=>{c.f=v;save()})}
  el('button',t[17],r,{type:'button',className:'secondary s',disabled:busy,onclick:()=>{cart.splice(i,1);save();draw()}});});
 if(!cart.length)return;
 el('p',t[14]+': '+total.toFixed(3)+' TND'+(req?' + '+t[11]:''),box,{className:'price tot'});
 const inp=(key,ph,type='text')=>el('input',null,box,{className:'f',type,placeholder:ph,disabled:busy,value:who[key],oninput:e=>who[key]=e.target.value});
 inp('n',t[2]);inp('p',t[3],'tel');
 const hasDrinks=cart.some(c=>kind(c.id)==='drink'),hasGoods=cart.some(c=>kind(c.id)!=='drink');
 if(hasDrinks){
  select(box,[['Abholung im Laden',t[4]],['Lieferung',t[5]]],who.m,v=>{who.m=v;if(v==='Lieferung'&&!who.address){who.address=window.nvCheckoutSavedAddress?.()||'';}draw()}).className='f';
  if(who.m==='Lieferung'){inp('address',x.address);}else{el('label',x.time,box);inp('time',x.time,'time');}
  el('small',x.drinkNote,box);
 }
 if(hasGoods)el('p',x.goodsNote,box,{className:'small'});
 if(msg)el('p',msg,box).setAttribute('role','status');
 el('button',t[7],box,{type:'button',className:'f',disabled:busy,onclick:send});
 if(login)el('button',t[9],box,{type:'button',className:'f secondary',disabled:busy,onclick:()=>{open(false);document.querySelector('.nv-tab[data-tab="konto"]')?.click();$('nuvoraAccount')?.scrollIntoView()}});
}
async function send(){
 if(busy||!cart.length||cartBlocked())return;
 const t=L(),x=E();login=false;busy=true;msg='…';draw();
 let productsSent=false;const batchId=crypto.randomUUID();
 try{
  const goods=cart.filter(c=>kind(c.id)!=='drink'),drinks=cart.filter(c=>kind(c.id)==='drink');
  if((goods.length&&typeof window.nvProductRequest!=='function')||(drinks.length&&typeof window.nvDrinkOrder!=='function'))throw Error(x.service);
  if(typeof window.nvRequireOrderLogin==='function')await window.nvRequireOrderLogin();
  if(!who.n.trim()||!who.p.trim())throw Error(t[16]);
  if(cart.some(c=>!item(c.id)||item(c.id).override?.active===false||item(c.id).stock===0))throw Error(x.unavailable);
  const delivery=who.m==='Lieferung',where=delivery?who.address.trim():who.time.trim();
  if(drinks.length&&!where)throw Error(x.missing);
  const note=[who.n,who.p,who.m,where].join(' · ');
  if(drinks.length&&note.length>500)throw Error('Informations trop longues / المعلومات طويلة جداً');
  $('custname').value=who.n.trim();$('phone').value=who.p.trim();
  if(drinks.length){$('method').value=who.m;$('when').type=delivery?'text':'time';$('when').value=where;}
  if(goods.length){
   await window.nvProductRequest(goods.map(c=>({catalog_id:String(item(c.id).id),format:kind(c.id)==='caps'?'capsules':c.id==='5'?'ground':c.f,package:kind(c.id)==='caps'?'10 capsules':c.z,quantity:c.id==='k5'?c.q*10:c.q})),{name:who.n.trim(),phone:who.p.trim(),address:drinks.length&&delivery?where:''},batchId);
   productsSent=true;cart=cart.filter(c=>kind(c.id)==='drink');save();
  }
  if(drinks.length){
   await window.nvDrinkOrder(drinks.map(c=>({drink_id:c.id,quantity:c.q,note})),batchId);cart=[];save();
  }
  await window.nvFinalizeOrderPush?.(batchId);
  msg=(goods.length?x.goods:'')+(goods.length&&drinks.length?' · ':'')+(drinks.length?t[10]:'');
 }catch(e){if(productsSent)await window.nvFinalizeOrderPush?.(batchId);login=e?.code==='NV_LOGIN'||/connect|سجل/i.test(e?.message||'');msg=(productsSent?x.partial+' ':'')+(login?t[8]:e?.message||x.service)}
 finally{busy=false;draw()}
}
window.addEventListener('click',e=>{
 const b=e.target.closest('[data-add],[onclick^="addToCart"]');
 if(b){e.preventDefault();e.stopImmediatePropagation();if(busy||cartBlocked())return;const id=b.dataset.add||b.getAttribute('onclick').match(/\d+/)[0];if(!item(id)||item(id).override?.active===false||item(id).stock===0)return;
  const have=cart.find(c=>c.id===id);if(have)have.q=Math.min(id==='k5'?50:100,have.q+1);else cart.push({id,q:1,z:'250 g',f:id==='5'?'ground':'beans'});
  msg='';save();open(true);return}
 if(e.target.closest('.cartbtn,#cartpill')){e.preventDefault();e.stopImmediatePropagation();open(true)}
},true);
fab.onclick=()=>open(true);
new MutationObserver(()=>{if(cartBlocked())box.classList.remove('open')}).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
$('language')?.addEventListener('change',()=>setTimeout(draw,50));
const of=$('orderform');if(of){const b=document.createElement('button');b.type='button';b.id='nvCartLink';b.textContent='🛒 Panier / سلة الطلب';b.onclick=()=>open(true);of.after(b)}
draw();
})();