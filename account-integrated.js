
async function nvDialog(message, informational=false){
  const d=document.createElement('dialog');
  d.setAttribute('aria-label','NUVORA COFFEE');
  d.style.cssText='position:fixed;inset:0;margin:auto;width:min(440px,calc(100% - 32px));max-height:90vh;overflow:auto;box-sizing:border-box;background:#0a0807;color:#f3ead9;border:1px solid #a68a49;border-radius:20px;padding:26px;box-shadow:0 20px 90px #000b;text-align:center;font-family:inherit;';
  const style=document.createElement('style');style.textContent='dialog.nv-premium::backdrop{background:rgba(0,0,0,.76)} dialog.nv-premium button:focus-visible{outline:2px solid #fff;outline-offset:3px}';d.className='nv-premium';d.append(style);
  const add=(tag,text,css)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;d.append(e);return e;};
  add('div','N U V O R A  C O F F E E','color:#d4af37;font-size:12px;letter-spacing:2px;margin-bottom:20px');
  add('div',informational?'!':'☕','border:1px solid #a68a49;border-radius:50%;width:58px;height:58px;line-height:58px;margin:0 auto 18px;font-size:26px;color:#d4af37');
  add('h2',informational?'Information / معلومات':'Confirmation / تأكيد','color:#d4af37;font-size:21px;margin:0 0 16px');
  for(const part of String(message).split(' / ')){const p=add('p',part,'font-size:16px;line-height:1.6;margin:8px 0;overflow-wrap:anywhere');p.dir='auto';}
  if(!informational && /retrait définitif|utilisation définitive/.test(message))add('p','Action définitive / لا يمكن التراجع بعد التأكيد','color:#c5b69d;font-size:13px;border-top:1px solid #4e3e1e;padding-top:15px;margin-top:18px');
  const actions=add('div','','display:flex;gap:10px;justify-content:center;margin-top:24px;flex-wrap:wrap');
  return new Promise(resolve=>{let result=false;const finish=()=>{d.remove();resolve(result)};d.addEventListener('close',finish,{once:true});
    const button=(label,yes)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='flex:1;min-width:120px;padding:13px;border-radius:10px;border:1px solid #92723b;font-weight:700;cursor:pointer;background:'+(yes?'#d4af37;color:#0a0807':'#110f0e;color:#f3ead9');b.onclick=()=>{result=yes;d.close()};actions.append(b);return b;};
    const cancel=informational?null:button('Annuler / إلغاء',false);const ok=button(informational?'OK / حسناً':'Confirmer / تأكيد',true);document.body.append(d);d.showModal();(cancel||ok).focus();
  });
}

(()=>{
async function catalogAdmin(root){
 const box=document.createElement('details');root.prepend(box);const summary=document.createElement('summary');summary.textContent='Produits et prix / المنتجات والأسعار';box.append(summary);
 const entries=[];const buttons=[];const statuses=[];
 const report=(message,error=false)=>{for(const s of statuses){s.textContent=message;s.style.color=error?'#ff8585':'#7be39c'}};
 const toolbar=()=>{const bar=document.createElement('div');bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0';const b=document.createElement('button');b.type='button';b.textContent='Tout enregistrer / حفظ جميع التغييرات';b.onclick=()=>persist(entries);buttons.push(b);const s=document.createElement('span');s.setAttribute('role','status');s.setAttribute('aria-live','polite');statuses.push(s);bar.append(b,s);box.append(bar)};
 let busy=false;
 async function persist(list){if(busy)return;const changed=list.filter(x=>x.dirty());if(!changed.length){report('Aucune modification / لا توجد تغييرات');return}for(const x of changed){if(!x.form.reportValidity()||!x.read().name_fr||!x.read().name_ar){report('Champs invalides / بيانات غير صالحة',true);return}}busy=true;const payload=changed.map(x=>x.read());if(payload.some(x=>!x.active)&&!await nvDialog("Désactiver le produit ? / تعطيل المنتج؟")){busy=false;return;}for(const b of buttons)b.disabled=true;for(const x of entries)for(const i of x.form.elements)i.disabled=true;report('Enregistrement… / جارٍ الحفظ');try{check(await db.from('catalog_overrides').upsert(payload));changed.forEach((x,i)=>{x.baseline=JSON.stringify(payload[i]);x.mark.textContent='✓';x.mark.style.color='#7be39c'});report('✓ Enregistré / تم الحفظ ('+changed.length+')')}catch(e){report('Erreur / خطأ : '+e.message,true)}finally{busy=false;for(const b of buttons)b.disabled=false;for(const x of entries)for(const i of x.form.elements)i.disabled=false}}
 const nf=document.createElement('form');box.append(nf);nf.innerHTML='<h3>Ajouter un produit / إضافة منتج</h3><select name="category"><option value="coffee">Café / قهوة</option><option value="capsules">Capsules / كبسولات</option><option value="drink">Boisson / مشروب</option></select><input name="fr" placeholder="Français" required maxlength="150"><input name="ar" placeholder="العربية" required maxlength="150"><input name="price" type="number" min="0" step=".001" placeholder="TND" required><button>Ajouter / إضافة</button>';nf.onsubmit=async e=>{e.preventDefault();const b=nf.querySelector('button');b.disabled=true;try{const v=new FormData(nf),category=v.get('category'),rows=check(await db.from('catalog_overrides').select('id')),prefix=category==='drink'?'l':category==='capsules'?'k':'',id=prefix+String(Math.max(10,...rows.map(r=>r.id.match(new RegExp('^'+prefix+'([0-9]+)$'))?.[1]||0).map(Number))+1);check(await db.from('catalog_overrides').insert({id,category,name_fr:v.get('fr').trim(),name_ar:v.get('ar').trim(),price:Number(v.get('price')),active:true}));await refresh();}catch(e){report(e.message,true)}finally{b.disabled=false}};toolbar();try{const rows=check(await db.from('catalog_overrides').select('*'));const catalog=NVCatalog.concat(rows.filter(r=>!NVCatalog.some(x=>x[0]===r.id)).map(r=>[r.id,r.name_fr,r.name_ar,r.price]));for(const group of [true,false]){const h=document.createElement('h3');h.textContent=group?'Boissons / المشروبات':'Produits café / منتجات القهوة';box.append(h);for(const [id,fr,ar,price] of catalog.filter(x=>x[0].startsWith('l')===group)){const r=rows.find(x=>x.id===id)||{name_fr:fr,name_ar:ar,price,active:true};const f=document.createElement('form');f.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:5px;margin:5px 0;padding:7px';box.append(f);const field=(label,type,value)=>{const l=document.createElement('label');l.textContent=label;f.append(l);const i=document.createElement('input');i.type=type;i.value=value??'';l.append(i);return i};const a=field('Français','text',r.name_fr),b=field('العربية','text',r.name_ar),p=field(id.match(/^\d$/)?'TND/kg':'TND','number',r.price);p.min='0';p.step='.001';p.required=a.required=b.required=true;a.maxLength=b.maxLength=150;const active=field('Actif / متاح','checkbox','');active.checked=r.active;const mark=document.createElement('span');mark.setAttribute('role','status');f.append(mark);const save=document.createElement('button');save.textContent='Enregistrer / حفظ';f.append(save);const x={form:f,mark,read:()=>({id,name_fr:a.value.trim(),name_ar:b.value.trim(),price:Number(p.value),active:active.checked,category:r.category||(id.startsWith("l")?"drink":id.startsWith("k")?"capsules":"coffee")}),dirty:()=>JSON.stringify(x.read())!==x.baseline};x.baseline=JSON.stringify(x.read());entries.push(x);f.oninput=()=>{mark.textContent=x.dirty()?'•':'';mark.style.color='#e8c477';report('Modifications non enregistrées / تغييرات غير محفوظة')};f.onsubmit=e=>{e.preventDefault();persist([x])}}}toolbar()}catch(e){report('Migration v10 requise / تحديث قاعدة البيانات مطلوب : '+e.message,true);for(const b of buttons)b.disabled=true}
}

'use strict';

const luckyDay = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Tunis',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())
    .filter(p => ['year','month','day'].includes(p.type))
    .reduce((a,p) => (a[p.type]=p.value,a), {});

const luckyDate = () => {
  const d = luckyDay();
  return `${d.year}-${d.month}-${d.day}`;
};

function luckyNode(parent, tag, text='') {
  const e = document.createElement(tag);
  e.textContent = text;
  parent.append(e);
  return e;
}

function luckyMessage(status, text, success=true) {
  status.textContent = (success ? '✓ ' : '✕ ') + text;
  status.style.color = success ? '#22c55e' : '#ef4444';
  status.style.fontWeight = 'bold';
  status.style.fontSize = '17px';
  status.style.padding = '10px';
  status.style.margin = '8px 0';
  status.style.borderRadius = '8px';
  status.style.border = success
    ? '1px solid #22c55e'
    : '1px solid #ef4444';
  status.style.background = success
    ? 'rgba(34,197,94,0.10)'
    : 'rgba(239,68,68,0.10)';
}

function luckyButton(parent,text,fn,status) {
  const b = luckyNode(parent,'button',text);
  b.type = 'button';

  const feedback = luckyNode(parent,'div');
  feedback.setAttribute('role','status');
  feedback.setAttribute('aria-live','polite');
  feedback.hidden = true;

  b.onclick = async () => {
    if(busy) return;

    busy = true;
    b.disabled = true;
    feedback.hidden = true;
    status.textContent = '';

    try {
      await fn(b,feedback);
    } catch(e) {
      feedback.hidden = false;
      luckyMessage(
        feedback,
        'Erreur / خطأ : ' + e.message,
        false
      );
    } finally {
      busy = false;
      b.disabled = false;
    }
  };

  return b;
}

function luckySaved(feedback) {
  feedback.hidden = false;
  luckyMessage(
    feedback,
    'Enregistré avec succès / تم الحفظ بنجاح'
  );
}

async function luckyCustomer(root,session) {

  const box = luckyNode(root,'section');
  box.className = 'lucky-box';
  box.hidden = true;

  try {

    if(!check(await db.rpc('lucky_wheel_is_open')))
      return;

    box.hidden = false;

    luckyNode(
      box,'h2',
      'Roue de la chance / عجلة الحظ'
    );

    luckyNode(
      box,'p',
      'Une participation par jour · gratuit / مشاركة مجانية واحدة يومياً'
    );

    const stage = luckyNode(box,'div');
    stage.className = 'lucky-stage';

    const pointer = luckyNode(stage,'div','▼');
    pointer.className = 'lucky-pointer';

    const wheel = luckyNode(stage,'div');
    wheel.className = 'lucky-wheel';

    const labels = ['5%','10%','20%','☕','—'];

    labels.forEach((s,i) => {
      const n = luckyNode(wheel,'span',s);
      n.style.transform =
        `rotate(${i*72}deg) translateY(-105px) rotate(${-i*72}deg)`;
    });

    const center = luckyNode(wheel,'strong','N');
    center.className = 'lucky-center';

    luckyNode(
      box,'p',
      'Illustration : les secteurs ne représentent pas les probabilités. / الرسم لا يمثل نسب الفوز.'
    );

    const status = luckyNode(box,'p');
    status.setAttribute('role','status');

    const result = luckyNode(box,'div');

    let done = false;

    const show = p => {

      done = true;
      result.replaceChildren();

      luckyNode(
        result,'h3',
        `${p.prize_name_fr} / ${p.prize_name_ar}`
      );

      if(p.coupon_code) {

        luckyNode(
          result,'p',
          p.redeemed_at
            ? 'Coupon utilisé / تم استعمال القسيمة'
            : 'Votre coupon / قسيمتك'
        );

        const code = luckyNode(
          result,'code',p.coupon_code
        );

        code.style.overflowWrap = 'anywhere';

        luckyButton(
          result,
          'Copier / نسخ',
          async (b,feedback) => {

            await navigator.clipboard.writeText(
              p.coupon_code
            );

            feedback.hidden = false;

            luckyMessage(
              feedback,
              'Copié / تم النسخ'
            );

          },
          status
        );
      }

      status.textContent =
        '✓ Participation enregistrée / تم تسجيل المشاركة';

      status.style.color = '#22c55e';
      status.style.fontWeight = 'bold';
    };

    const spin = luckyButton(
      box,
      'Tourner / أدر العجلة',
      async b => {

        if(done) return;

        const p = check(
          await db.rpc('spin_lucky_wheel')
        );

        const idx =
          p.prize_type === 'drink' ? 3 :
          p.prize_type === 'none' ? 4 :
          Math.max(
            0,
            [5,10,20].indexOf(p.discount_percent)
          );

        wheel.style.transform =
          `rotate(${1800-idx*72}deg)`;

        await new Promise(r =>
          setTimeout(
            r,
            matchMedia(
              '(prefers-reduced-motion: reduce)'
            ).matches ? 0 : 3200
          )
        );

        show(p);
        b.hidden = true;

      },
      status
    );

    const old = check(
      await db.from('lucky_wheel_plays')
        .select('*')
        .eq('user_id',session.user.id)
        .eq('play_date',luckyDate())
        .maybeSingle()
    );

    if(old) {
      show(old);
      spin.hidden = true;
    }

  } catch(e) {

    box.hidden = false;

    const error = luckyNode(box,'p');

    luckyMessage(
      error,
      'Erreur / خطأ : ' + e.message,
      false
    );
  }
}

async function luckyAdmin(root) {

  const box = luckyNode(root,'details');
  box.className = 'lucky-admin';

  luckyNode(
    box,'summary',
    '🎁 Roue de la chance / عجلة الحظ'
  );

  const status = luckyNode(box,'p');
  status.setAttribute('role','status');

  try {

    const settings = check(
      await db.from('lucky_wheel_settings')
        .select('*')
        .eq('id',1)
        .single()
    );

    const prizes = check(
      await db.from('lucky_wheel_prizes')
        .select('*')
        .order('id')
    );

    const field = (parent,label,type,value) => {

      const l = luckyNode(parent,'label',label);
      const e = luckyNode(l,'input');

      e.type = type;
      e.value = value;

      return e;
    };

    const limit = field(
      box,
      'Cafés gratuits par jour / عدد القهوة المجانية يومياً',
      'number',
      settings.daily_drink_limit
    );

    limit.min = 0;
    limit.step = 1;

    const state = luckyNode(box,'h3');

    const updateState = async () => {

      const active = check(
        await db.rpc('lucky_wheel_is_open')
      );

      state.textContent = active
        ? '✓ Actif aujourd’hui / مفعّلة اليوم'
        : 'Inactif / غير مفعّلة';

      state.style.color = active
        ? '#22c55e'
        : '#ef4444';
    };

    await updateState();

    const saveSettings = async (
      enabled,feedback
    ) => {

      if(
        !limit.value ||
        !Number.isInteger(+limit.value) ||
        +limit.value < 0
      ) {
        throw Error(
          'Limite invalide / حد غير صالح'
        );
      }

      const patch = {
        daily_drink_limit: +limit.value
      };

      if(enabled !== undefined) {

        patch.enabled = enabled;

        if(enabled)
          patch.active_date = luckyDate();
      }

      check(
        await db.from('lucky_wheel_settings')
          .update(patch)
          .eq('id',1)
          .select('id')
          .single()
      );

      await updateState();

      feedback.hidden = false;

      if(enabled === true) {

        luckyMessage(
          feedback,
          'Roue activée avec succès / تم تفعيل العجلة بنجاح'
        );

      } else if(enabled === false) {

        luckyMessage(
          feedback,
          'Roue désactivée avec succès / تم إيقاف العجلة بنجاح'
        );

      } else {

        luckySaved(feedback);
      }
    };

    luckyButton(
      box,
      'Activer aujourd’hui / تفعيل اليوم',
      (b,f) => saveSettings(true,f),
      status
    );

    luckyButton(
      box,
      'Désactiver / إيقاف',
      (b,f) => saveSettings(false,f),
      status
    );

    luckyButton(
      box,
      'Enregistrer la limite / حفظ الحد',
      (b,f) => saveSettings(undefined,f),
      status
    );

    luckyNode(
      box,'h3',
      'Poids des gains / أوزان الجوائز'
    );

    luckyNode(
      box,'p',
      'Les poids sont relatifs, pas des pourcentages fixes. / الأوزان نسبية وليست نسباً ثابتة.'
    );

    const rows = prizes.map(p => {

      const row = luckyNode(box,'div');
      row.className = 'lucky-prize';

      const w = field(
        row,
        `${p.name_fr} / ${p.name_ar}`,
        'number',
        p.weight
      );

      w.min = 0;
      w.max = 100;
      w.step = 1;

      const on = field(
        row,
        'Actif / مفعّل',
        'checkbox',
        ''
      );

      on.checked = p.enabled;

      return {p,w,on};
    });

    luckyButton(
      box,
      'Enregistrer les gains / حفظ الجوائز',
      async (b,feedback) => {

        if(
          rows.some(({w}) =>
            !w.value ||
            !Number.isInteger(+w.value) ||
            +w.value < 0 ||
            +w.value > 100
          ) ||
          !rows.some(({p,w,on}) =>
            p.prize_type !== 'drink' &&
            on.checked &&
            +w.value > 0
          )
        ) {
          throw Error(
            'Poids invalides / أوزان غير صالحة'
          );
        }

        if(
          check(await db.rpc('lucky_wheel_is_open'))
        ) {
          throw Error(
            'Désactivez la roue avant modification / أوقف العجلة قبل التعديل'
          );
        }

        for(const {p,w,on} of rows) {

          check(
            await db.from('lucky_wheel_prizes')
              .update({
                weight: +w.value,
                enabled: on.checked
              })
              .eq('id',p.id)
              .select('id')
              .single()
          );
        }

        luckySaved(feedback);

      },
      status
    );

    luckyNode(
      box,'h3',
      'Valider un coupon / استعمال قسيمة'
    );

    const code = field(
      box,
      'Code UUID / رمز القسيمة',
      'text',
      ''
    );

    luckyButton(
      box,
      'Valider / تأكيد',
      async (b,feedback) => {

        if(!await nvDialog(
          'Confirmer l’utilisation définitive ? / تأكيد الاستعمال النهائي؟'
        )) return;

        const p = check(
          await db.rpc(
            'redeem_lucky_coupon',
            {
              p_coupon_code: code.value.trim()
            }
          )
        );

        feedback.hidden = false;

        luckyMessage(
          feedback,
          `Coupon validé / تم استعمال القسيمة : ${p.prize_name_fr} / ${p.prize_name_ar}`
        );

        code.value = '';

        try {
          await history();
        } catch(e) {
          status.textContent =
            'Coupon validé. Actualisation impossible / تم استعمال القسيمة، تعذر التحديث';
          status.style.color = '#ef4444';
        }

      },
      status
    );

    const list = luckyNode(box,'div');

    async function history() {

      const rows = check(
        await db.from('lucky_wheel_plays')
          .select('*')
          .eq('play_date',luckyDate())
          .order(
            'created_at',
            {ascending:false}
          )
          .limit(100)
      );

      list.replaceChildren();

      luckyNode(
        list,'h3',
        'Aujourd’hui · 100 dernières participations / اليوم · آخر 100 مشاركة'
      );

      for(const p of rows) {

        const r = luckyNode(
          list,'p',
          `${p.prize_name_fr} / ${p.prize_name_ar} · ${p.redeemed_at ? 'Utilisé / مستعمل' : '—'} · ${p.coupon_code || ''}`
        );

        r.style.overflowWrap = 'anywhere';
      }
    }

    luckyButton(
      box,
      'Actualiser / تحديث',
      async (b,feedback) => {

        await history();

        feedback.hidden = false;

        luckyMessage(
          feedback,
          'Actualisé / تم التحديث'
        );

      },
      status
    );

    await history();

  } catch(e) {

    luckyMessage(
      status,
      'Erreur / خطأ : ' + e.message,
      false
    );
  }
}

'use strict';
const $=id=>document.getElementById(id), msg=s=>$('msg').textContent=s;
if(!window.supabase){msg('Supabase indisponible. Vérifiez Internet / تحقق من الإنترنت');throw Error('Supabase unavailable')}
const db=supabase.createClient('https://qhzlyccjrinwjrhhvpit.supabase.co','sb_publishable_PgTmKJO13JbvPoohszCyYQ_aITyNAdS');

/* NUVORA Simulator: exchange a single-use ticket, not the shop session. */
(function initNuvoraSimulator(){
 const nav=document.querySelector('.nv-main'), account=document.getElementById('nuvoraAccount');
 if(!nav||!account||document.getElementById('nvSimulatorLaunch'))return;
 const captions={de:'Simulator spielen',fr:'Jouer au simulateur',ar:'لعبة محاكاة القهوة',en:'Play simulator',it:'Gioca al simulatore'};
 const instructions={de:'Bitte melde dich zuerst bei NUVORA an und drücke dann erneut auf Simulator spielen.',fr:'Connectez-vous à NUVORA, puis appuyez de nouveau sur le simulateur.',ar:'سجّل دخولك إلى NUVORA ثم اضغط مرة أخرى على المحاكي.',en:'Sign in to NUVORA first, then press Play simulator again.',it:'Accedi a NUVORA, poi premi di nuovo il simulatore.'};
 const errors={de:'Simulator-Anmeldung fehlgeschlagen. Prüfe, ob deine E-Mail bestätigt ist, und versuche es erneut.',fr:'Connexion au simulateur impossible. Vérifiez votre e-mail et réessayez.',ar:'تعذر الدخول للمحاكي. تأكد من بريدك الإلكتروني وحاول مجدداً.',en:'Simulator login failed. Confirm your email and try again.',it:'Accesso non riuscito. Verifica la tua e-mail e riprova.'};
 const language=()=>document.getElementById('language')?.value||'fr';
 const t=dict=>dict[language()]||dict.fr;
 let busy=false;
 const buttons=[];
 async function launch(){
  if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);
  try{
   const {data,error}=await db.auth.getSession();
   if(error)throw error;
   if(!data.session){document.querySelector('[data-tab="konto"]')?.click();account.scrollIntoView({block:'start',behavior:'smooth'});msg(t(instructions));return;}
   const result=await db.rpc('nv_simulator_ticket');
   if(result.error||typeof result.data!=='string'||!/^[a-f0-9]{64}$/.test(result.data))throw Error('Simulator ticket unavailable');
   const form=document.createElement('form');form.method='POST';form.action='https://nuvora-coffee-business-simulator.newkookaburra64.chatgpt.site/api/nuvora-login';form.target='_top';form.style.display='none';
   const field=document.createElement('input');field.type='hidden';field.name='ticket';field.value=result.data;form.append(field);document.body.append(form);form.submit();
   setTimeout(()=>form.remove(),1000);
  }catch(e){await nvDialog(t(errors),true);}
  finally{busy=false;buttons.forEach(b=>b.disabled=false);}
 }
 const css=document.createElement('style');css.textContent='.nv-simulator-tab{padding:10px 15px;border:1px solid #78b7e7;border-radius:999px;color:#e3f2ff;background:#183c5b;font:600 14px/1.2 system-ui,sans-serif;cursor:pointer}.nv-simulator-tab:disabled{opacity:.6}@media(max-width:760px){.nv-simulator-tab{flex:1;padding:9px 3px;font-size:12px}}.nv-simulator-account{margin:12px 0 18px;display:block;width:100%;max-width:380px;padding:13px;border-radius:12px}';document.head.append(css);
 function button(id,accountButton){let b=document.createElement('button');b.id=id;b.type='button';b.className='nv-simulator-tab'+(accountButton?' nv-simulator-account':'');b.textContent=t(captions);b.addEventListener('click',launch);buttons.push(b);return b;}
 nav.append(button('nvSimulatorLaunch',false));
 account.querySelector('.sectionhead')?.after(button('nvSimulatorAccount',true));
 document.getElementById('language')?.addEventListener('change',()=>buttons.forEach(b=>b.textContent=t(captions)));
 if(new URLSearchParams(location.search).get('simulator')==='1'){setTimeout(()=>{document.querySelector('[data-tab="konto"]')?.click();document.getElementById('nvSimulatorAccount')?.scrollIntoView({block:'center',behavior:'smooth'});},200);}
})();

let nvSavedAddress='';
function nvMethodFields(){const m=$('method'),w=$('when');if(!m||!w)return;const delivery=m.value==='Lieferung';w.type=delivery?'text':'time';w.value=delivery?nvSavedAddress:'';const label=w.previousElementSibling;label.removeAttribute('data-i');label.removeAttribute('data-g');label.textContent=delivery?'Adresse de livraison / عنوان التوصيل':'Heure de retrait / وقت الاستلام';}
async function nvFillProfile(session){const n=$('custname'),p=$('phone'),m=$('method');if(!n||!p||!m)return;n.value='';p.value='';nvSavedAddress='';n.readOnly=false;p.readOnly=false;m.onchange=nvMethodFields;nvMethodFields();if(!session)return;try{const rows=check(await db.from('customers').select('full_name,phone,address').eq('user_id',session.user.id).limit(2));if(rows.length!==1)return;const c=rows[0];n.value=c.full_name||'';p.value=c.phone||'';nvSavedAddress=c.address||'';n.readOnly=!!n.value;p.readOnly=!!p.value;nvMethodFields();}catch(e){console.warn('Profil / profile',e.message);}}
async function nvReadProfile(session){const rows=check(await db.from('customers').select('full_name,phone,address').eq('user_id',session.user.id).limit(2));if(rows.length>1)throw Error('Profil en double / ملف مكرر');return rows[0]||null;}
async function nvSaveProfile(name,phone,address){if(!name.trim()||!phone.trim())throw Error('Nom et téléphone requis / الاسم والهاتف مطلوبان');check(await db.rpc('update_my_profile',{p_full_name:name.trim(),p_phone:phone.trim(),p_address:address.trim()}));}
async function nvProfilePanel(root,session){const box=document.createElement('section');root.append(box);const h=document.createElement('h2');h.textContent='Mon profil / ملفي الشخصي';box.append(h);const f=document.createElement('form');box.append(f);const status=document.createElement('p');status.setAttribute('role','status');box.append(status);let c;try{c=await nvReadProfile(session);}catch(e){status.textContent=e.message;return;}const field=(label,value,type)=>{const l=document.createElement('label');l.textContent=label;f.append(l);const i=document.createElement('input');i.type=type;i.value=value||'';l.append(i);return i;};const n=field('Nom / الاسم',c?.full_name,'text'),p=field('Téléphone / الهاتف',c?.phone,'tel'),a=field('Adresse (livraison) / عنوان التوصيل',c?.address,'text');n.required=p.required=true;const b=document.createElement('button');b.type='submit';b.textContent='Enregistrer / حفظ';f.append(b);f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;try{const current=check(await db.auth.getSession()).session;if(current?.user.id!==session.user.id)throw Error('Reconnectez-vous / سجل الدخول مجدداً');await nvSaveProfile(n.value,p.value,a.value);await nvFillProfile(current);status.textContent='✓ Profil enregistré / تم حفظ البيانات';}catch(e){status.textContent='Erreur / خطأ : '+e.message;}finally{b.disabled=false;}};}
// Use the same authenticated product-request table as the existing account form.
async function nvCheckoutSession(){
 const session=check(await db.auth.getSession()).session;
 if(!session||reset){const error=new Error('Connectez-vous / سجل الدخول');error.code='NV_LOGIN';throw error;}
 return session;
}
window.nvRequireOrderLogin=async()=>{await nvCheckoutSession();};
window.nvCheckoutSavedAddress=()=>nvSavedAddress;
window.nvProductRequest=async (rows,contact,batchId=crypto.randomUUID())=>{
 const session=await nvCheckoutSession();
 if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error('Vérifiez votre panier / تحقق من سلة الطلب');
 const ids=rows.map(r=>String(r.catalog_id||''));
 if(ids.some(id=>!(/^(?:[1-9][0-9]*|k[1-9][0-9]*)$/).test(id)))throw Error('Produit indisponible / المنتج غير متاح');
 const catalog=check(await db.from('catalog_overrides').select('id,name_fr,category,active').in('id',[...new Set(ids)]));
 const payload=rows.map((r,i)=>{
  const p=catalog.find(c=>String(c.id)===ids[i]&&c.active===true);
  if(!p||!['coffee','capsules'].includes(p.category))throw Error('Produit indisponible / المنتج غير متاح');
  const caps=p.category==='capsules',quantity=Number(r.quantity);
  if(!Number.isInteger(quantity)||quantity<1||quantity>500||
     (caps?(r.format!=='capsules'||r.package!=='10 capsules'):
     (!['beans','ground'].includes(r.format)||!['100 g','125 g','250 g','500 g','1 kg'].includes(r.package))))
   throw Error('Quantité ou conditionnement invalide / كمية أو عبوة غير صالحة');
  return {catalog_id:p.id,product:p.name_fr,format:caps?'capsules':ids[i]==='5'?'ground':r.format,package:r.package,quantity};
 });
 const name=String(contact?.name||'').trim(),phone=String(contact?.phone||'').trim();
 if(!name||!phone)throw Error('Nom et téléphone requis / الاسم والهاتف مطلوبان');
 const c=await nvReadProfile(session),address=String(contact?.address||c?.address||'').trim();
 if((await nvCheckoutSession()).user.id!==session.user.id)throw Error('Reconnectez-vous / سجل الدخول مجدداً');
 if(!c||name!==c.full_name||phone!==c.phone||address!==(c.address||'')){
  await nvSaveProfile(name,phone,address);nvSavedAddress=address;
 }
 if((await nvCheckoutSession()).user.id!==session.user.id)throw Error('Reconnectez-vous / سجل الدخول مجدداً');
 // One insert for the whole product batch; no client-supplied prices or elevated permissions.
 check(await db.from('product_requests_v8').insert(payload.map(r=>({...r,batch_id:batchId}))));
 // The unified customer history reflects the newly recorded product request.
 if(nvHistoryReload)nvHistoryReload().catch(console.warn);
 return payload.length;
};
window.nvDrinkOrder=async (rows,batchId=crypto.randomUUID())=>{const {data:{session},error}=await db.auth.getSession();if(error)throw error;if(!session){document.getElementById('nuvoraAccount').scrollIntoView();throw Error('Connectez-vous / سجل الدخول');}const c=await nvReadProfile(session);const n=$('custname').value.trim(),p=$('phone').value.trim(),delivery=$('method').value==='Lieferung',a=delivery?$('when').value.trim():(c?.address||'');if(delivery&&!a)throw Error('Adresse requise / العنوان مطلوب');if(!n||!p)throw Error('Nom et téléphone requis / الاسم والهاتف مطلوبان');if(!c||n!==c.full_name||p!==c.phone||a!==(c.address||'')){await nvSaveProfile(n,p,a);nvSavedAddress=a;$('custname').readOnly=true;$('phone').readOnly=true;}const saved=check(await db.from('drink_orders').insert(rows.map(r=>({...r,batch_id:batchId}))).select('id,total_amount'));if(nvHistoryReload)nvHistoryReload().catch(console.warn);return saved;};
async function drinkOrderPanel(root,admin){
 const section=document.createElement('details');section.className='nv-drinks';const title=document.createElement('summary');title.textContent='Commandes boissons / طلبات المشروبات';section.append(title);root.prepend(section);const body=document.createElement('div');body.className='nv-table-scroll';section.append(body);
 const labels={pending:'En attente / قيد الانتظار',confirmed:'Confirmée / مؤكدة',preparing:'En préparation / قيد التحضير',ready_for_pickup:'Prête / جاهزة',picked_up:'Retirée / تم الاستلام',cancelled:'Annulée / ملغاة',rejected:'Refusée / مرفوضة'};
 const add=(parent,tag,value)=>{const e=document.createElement(tag);e.textContent=value??'—';parent.append(e);return e};
 const load=async()=>{body.replaceChildren();try{const rows=check(await db.from('drink_orders').select('*').order('created_at',{ascending:false}).limit(100));const catalog=check(await db.from('catalog_overrides').select('id,name_fr,name_ar'));const clients=admin?await nvReadAll('customers'):[];if(!rows.length){body.textContent='Aucune commande / لا توجد طلبات';return;}const table=add(body,'table','');const head=add(add(table,'thead',''),'tr','');for(const h of ['Boisson / المشروب','Qté / العدد','Total (TND)','Date / التاريخ','Détails / التفاصيل','Statut / الحالة'])add(head,'th',h);const tbody=add(table,'tbody','');for(const r of rows){const row=add(tbody,'tr','');row.dataset.nvOrderKey='drink:'+r.id;const item=catalog.find(x=>x.id===r.drink_id);const drinkCell=add(row,'td',item?item.name_fr+' / '+item.name_ar:r.drink_id);if(r.is_reward){const gift=add(drinkCell,'div','🎁 Offerte / مجاني');gift.style.color='#d4af37';}add(row,'td',r.quantity);add(row,'td',r.total_amount==null?'—':Number(r.total_amount).toLocaleString('fr-TN',{minimumFractionDigits:3,maximumFractionDigits:3}));add(row,'td',new Date(r.created_at).toLocaleString('fr-TN',{timeZone:'Africa/Tunis'}));add(row,'td',[admin?(clients.find(c=>String(c.user_id)===String(r.user_id))?.full_name||r.user_id):'',r.note].filter(Boolean).join(' · '));const cell=add(row,'td','');if(r.status==='picked_up'){const done=add(cell,'strong','✓ Retirée / تم الاستلام');done.style.color='#65c98a';add(cell,'div',r.picked_up_at?new Date(r.picked_up_at).toLocaleString('fr-TN',{timeZone:'Africa/Tunis'}):'Heure non enregistrée / الوقت غير مسجل');add(cell,'small','🔒 Terminée / مغلقة');}else if(r.is_reward&&['cancelled','rejected'].includes(r.status)){add(cell,'strong',labels[r.status]);add(cell,'small','🔒 Récompense libérée / تم تحرير الهدية');}else if(admin&&r.batch_id){const b=add(cell,'button','Commande groupée / طلب مجمع');b.onclick=()=>window.nvOpenBatch?.({...r,k:'drink'});}else if(admin){const sel=add(cell,'select','');for(const [status,label] of Object.entries(labels))sel.add(new Option(label,status));sel.value=r.status;sel.onchange=async()=>{if(sel.value==='picked_up'&&!await nvDialog('Confirmer le retrait définitif ? / تأكيد الاستلام النهائي؟')){sel.value=r.status;return;}sel.disabled=true;try{check(await db.from('drink_orders').update({status:sel.value}).eq('id',r.id).select('id').single());await load();if(nvAdminSourcesReload)nvAdminSourcesReload().catch(console.warn);}catch(e){await nvDialog(e.message,true);sel.value=r.status;sel.disabled=false;}};}else{const badge=add(cell,'span',labels[r.status]||r.status);badge.className='nv-status';}}}catch(e){body.textContent=e.message;}};section.addEventListener('toggle',()=>{if(section.open)load();});}

const url='https://nuvoracoffee-tn.github.io/';
const params=new URLSearchParams(location.hash.slice(1));
let reset=['invite','recovery'].includes(params.get('type'));
const check=r=>{if(r.error)throw r.error;return r.data};
let busy=false;
const bind=(id,fn)=>$(id).onclick=async()=>{if(busy)return;busy=true;try{await fn()}catch(e){msg('Erreur / خطأ : '+e.message)}finally{busy=false}};
const email=()=>{if(!$('email').value||!$('email').checkValidity())throw Error('E-mail invalide / بريد غير صالح');return $('email').value.trim()};
const pass=id=>{const p=$(id).value;if(p.length<12)throw Error('12 caractères minimum / 12 حرفا على الأقل');return p};
function reportRole(admin){const link=document.getElementById("nuvoraPortalLink");const title=document.getElementById("nvAccountTitle");const signed=!$("logout").hidden;const label=admin?"Administration / الإدارة":signed?"Mon compte / حسابي":"Espace client / فضاء الحريف";if(link)link.textContent=label;if(title)title.textContent=label;if(window.parent!==window)window.parent.postMessage({type:"nuvora-role",admin},location.origin=== "null"?"*":location.origin);}
async function loyaltyCustomer(root,session){
 const box=document.createElement('section');box.className='nv-loyalty';box.style.cssText='border:1px solid #b8944d;border-radius:16px;padding:18px;margin:12px 0;background:#0a0807;color:#f5d38a;text-align:center';root.append(box);
 const title=document.createElement('h2');title.textContent='Carte de fidélité / بطاقة الوفاء';box.append(title);
 const hint=document.createElement('p');hint.textContent='⭐ 1 étoile par commande de boissons terminée, quel que soit le nombre de boissons. / نجمة واحدة لكل طلب مشروبات مكتمل مهما كان عدد المشروبات.';box.append(hint);
 const stars=document.createElement('div');stars.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:8px;font-size:30px';box.append(stars);
 const status=document.createElement('p');status.setAttribute('role','status');box.append(status);
 const b=document.createElement('button');b.type='button';b.textContent='Actualiser / تحديث';box.append(b);
 const reward=document.createElement('div');reward.style.cssText='margin:16px 0;display:grid;gap:12px';box.append(reward);
 let loading=false,ordering=false;
 async function load(){if(loading||ordering||!box.isConnected)return;loading=true;b.disabled=true;status.textContent='Chargement… / جارٍ التحميل';stars.replaceChildren();reward.replaceChildren();try{
 const current=check(await db.auth.getSession()).session;if(current?.user.id!==session.user.id)return;
 let total=0;for(let i=0;;i+=500){const rows=check(await db.from('loyalty_stamps').select('order_id,stamps').eq('user_id',session.user.id).order('order_id').range(i,i+499));for(const r of rows)total+=Number(r.stamps)||0;if(rows.length<500)break;}
 let redeemed=0,reserved=0;for(let i=0;;i+=500){const rows=check(await db.from('loyalty_rewards').select('order_id,stars_used,status').eq('user_id',session.user.id).order('order_id').range(i,i+499));for(const r of rows){if(r.status==='redeemed')redeemed+=Number(r.stars_used);if(r.status==='reserved')reserved+=Number(r.stars_used);}if(rows.length<500)break;}
 const balance=Math.max(0,total-redeemed),available=Math.max(0,balance-reserved);
 if(!box.isConnected)return;
 for(let i=0;i<8;i++){const star=document.createElement('span');star.textContent=i<balance?'★':'☆';star.style.color=i<balance?'#e8bd60':'#8c8170';stars.append(star);}
 status.textContent=balance+' étoile(s) / '+balance+' نجمة';
 const text=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;reward.append(e);return e;};
 if(reserved)text('p','🎁 Récompense réservée : '+reserved/8+' / هدية محجوزة — retrait en attente / في انتظار الاستلام');
 if(available>=8){
 text('h3','🎁 Félicitations ! / مبروك!');text('p','Votre boisson offerte vous attend / مشروبك المجاني في انتظارك');text('strong','0.000 TND');
 const catalog=check(await db.from('catalog_overrides').select('id,name_fr,name_ar').eq('active',true).order('name_fr'));
 const select=document.createElement('select');select.setAttribute('aria-label','Boisson offerte / المشروب المجاني');select.add(new Option('Choisir une boisson / اختر مشروباً',''));for(const item of catalog.filter(x=>/^l[1-9][0-9]{0,5}$/.test(x.id)))select.add(new Option(item.name_fr+' / '+item.name_ar,item.id));reward.append(select);
 const time=document.createElement('input');time.type='time';time.setAttribute('aria-label','Heure de retrait / وقت الاستلام');text('label','Heure de retrait / وقت الاستلام').append(time);
 const button=text('button','Commander gratuitement / اطلب مجاناً');button.type='button';button.style.cssText='background:#d4af37;color:#0a0807;font-weight:700;padding:12px;border-radius:10px';
 button.onclick=async()=>{if(ordering||loading)return;if(!select.value||!time.value){await nvDialog('Choisissez une boisson et une heure / اختر مشروباً ووقت الاستلام',true);return;}ordering=true;button.disabled=true;b.disabled=true;select.disabled=true;time.disabled=true;try{const current=check(await db.auth.getSession()).session;if(current?.user.id!==session.user.id)throw Error('Reconnectez-vous / سجل الدخول مجدداً');const profile=await nvReadProfile(current);if(!profile?.full_name||!profile?.phone)throw Error('Complétez votre profil / أكمل بيانات ملفك');if(!await nvDialog('Commander cette boisson offerte ? / هل تريد طلب هذا المشروب مجاناً؟'))return;const note=[profile.full_name,profile.phone,'Abholung',time.value,'Récompense / هدية'].join(' · ');if(note.length>500)throw Error('Informations trop longues / البيانات طويلة جداً');const saved=check(await db.from('drink_orders').insert({drink_id:select.value,quantity:1,note,is_reward:true}).select('id,total_amount').single());await nvDialog('Récompense réservée : '+Number(saved.total_amount).toFixed(3)+' TND / تم حجز الهدية',true);await refresh();}catch(e){await nvDialog(e.message,true);}finally{ordering=false;button.disabled=false;b.disabled=false;select.disabled=false;time.disabled=false;if(box.isConnected)await load();}};
 }
 }catch(e){status.textContent='Erreur de chargement / خطأ في التحميل : '+e.message;}finally{loading=false;b.disabled=false;}}
 b.onclick=load;await load();
 const timer=setInterval(()=>{if(!box.isConnected){clearInterval(timer);return;}if(!document.hidden)load();},30000);
}

// Customer history and invoice printing. Existing RLS is retained; queries are
// additionally scoped to the signed-in user and that user's own records.
const nvText={
 orders:['Meine Bestellungen','Mes commandes','طلباتي','My orders','I miei ordini'],
 invoices:['Meine Rechnungen','Mes factures','فواتيري','My invoices','Le mie fatture'],
 payments:['Zahlungen','Paiements','الدفوعات','Payments','Pagamenti'],
 reversals:['Stornierungen','Annulations','الإلغاءات','Reversals','Annullamenti'],
 products:['Kaffeebohnen & Kapseln','Café et capsules','القهوة والكبسولات','Coffee & capsules','Caffè e capsule'],
 drinks:['Getränke','Boissons','المشروبات','Drinks','Bevande'],
 other:['Weitere Bestellungen','Autres commandes','طلبات أخرى','Other orders','Altri ordini'],
 empty:['Noch keine Einträge.','Aucun enregistrement.','لا توجد بيانات بعد.','No records yet.','Nessun dato.'],
 loading:['Wird geladen…','Chargement…','جارٍ التحميل…','Loading…','Caricamento…'],
 error:['Daten konnten nicht geladen werden:','Chargement impossible :','تعذر تحميل البيانات:','Could not load data:','Impossibile caricare i dati:'],
 noInvoice:['Noch keine Rechnung ausgestellt.','Aucune facture émise.','لم تصدر فاتورة بعد.','No invoice issued yet.','Nessuna fattura emessa.'],
 pendingPrice:['Preis wird bestätigt','Prix à confirmer','السعر عند التأكيد','Price to be confirmed','Prezzo da confermare'],
 pending:['Wartet auf Bestätigung','En attente','قيد الانتظار','Pending confirmation','In attesa'],
 confirmed:['Bestätigt','Confirmée','مؤكدة','Confirmed','Confermato'],
 preparing:['In Vorbereitung','En préparation','قيد التحضير','Preparing','In preparazione'],
 ready:['Abholbereit','Prête','جاهزة','Ready for pickup','Pronto per il ritiro'],
 picked_up:['Abgeholt','Retirée','تم الاستلام','Picked up','Ritirato'],
 out_for_delivery:['In Zustellung','En livraison','في التوصيل','Out for delivery','In consegna'],
 delivered:['Geliefert','Livrée','تم التسليم','Delivered','Consegnato'],
 cancelled:['Storniert','Annulée','ملغاة','Cancelled','Annullato'],
 rejected:['Abgelehnt','Refusée','مرفوضة','Rejected','Rifiutato'],
 beans:['Bohnen','Grains','حبوب','Beans','Chicchi'],
 ground:['Gemahlen','Moulu','مطحون','Ground','Macinato'],
 capsules:['Kapseln','Capsules','كبسولات','Capsules','Capsule'],
 reward:['Gratisgetränk','Boisson offerte','مشروب مجاني','Free drink','Bevanda omaggio'],
 order:['Bestellung','Commande','الطلب','Order','Ordine'],
 invoice:['Rechnung','Facture','فاتورة','Invoice','Fattura'],
 date:['Datum','Date','التاريخ','Date','Data'],
 quantity:['Menge','Quantité','الكمية','Quantity','Quantità'],
 name:['Kunde','Client','الحريف','Customer','Cliente'],
 phone:['Telefon','Téléphone','الهاتف','Phone','Telefono'],
 address:['Adresse','Adresse','العنوان','Address','Indirizzo'],
 description:['Beschreibung','Description','الوصف','Description','Descrizione'],
 total:['Gesamt','Total','المجموع','Total','Totale'],
 paid:['Bezahlt','Payé','المدفوع','Paid','Pagato'],
 remaining:['Offen','Reste','المتبقي','Remaining','Residuo'],
 status:['Status','Statut','الحالة','Status','Stato'],
 print:['Rechnung drucken / PDF','Imprimer la facture / PDF','طباعة الفاتورة / PDF','Print invoice / PDF','Stampa fattura / PDF'],
 receipt:['Bestellbeleg drucken','Imprimer le bon de commande','طباعة وصل الطلب','Print order confirmation','Stampa conferma ordine'],
 receiptTitle:['Bestellbeleg – keine Rechnung','Bon de commande – pas une facture','وصل طلب – ليس فاتورة','Order confirmation – not an invoice','Conferma ordine – non è una fattura'],
 printAction:['Drucken / Als PDF speichern','Imprimer / Enregistrer en PDF','طباعة / حفظ PDF','Print / Save as PDF','Stampa / Salva PDF'],
 popup:['Bitte Pop-ups erlauben.','Autorisez les fenêtres contextuelles.','اسمح بالنوافذ المنبثقة.','Please allow pop-ups.','Consenti le finestre popup.'],
 unknown:['Nicht verfügbar','Indisponible','غير متاح','Unavailable','Non disponibile'],
 note:['Details','Détails','التفاصيل','Details','Dettagli'],
 refresh:['Aktualisieren','Actualiser','تحديث','Refresh','Aggiorna'],
 issue:['Bestätigen & Rechnung erstellen','Confirmer et créer la facture','تأكيد وإنشاء الفاتورة','Confirm & issue invoice','Conferma e crea fattura'],
 issueDrink:['Rechnung erstellen','Créer la facture','إنشاء الفاتورة','Issue invoice','Crea fattura'],
 amount:['Bestätigter Gesamtpreis (TND)','Total confirmé (TND)','المبلغ الإجمالي المؤكد (TND)','Confirmed total (TND)','Totale confermato (TND)'],
 issueConfirm:['Rechnung mit diesem Gesamtbetrag verbindlich erstellen?','Émettre la facture avec ce montant total ?','هل تريد إصدار الفاتورة بهذا المبلغ؟','Issue the invoice for this total?','Emettere la fattura per questo totale?'],
 issued:['Rechnung erstellt','Facture créée','تم إصدار الفاتورة','Invoice issued','Fattura emessa'],
 invalidAmount:['Bitte einen gültigen positiven Betrag eingeben.','Montant positif valide requis.','أدخل مبلغاً موجباً صالحاً.','Enter a valid positive amount.','Inserisci un importo positivo valido.'],
 migrate:['Für das Erstellen verknüpfter Rechnungen ist das einmalige SQL-Update erforderlich.','La mise à jour SQL est requise pour créer les factures liées.','يلزم تحديث SQL مرة واحدة لإنشاء الفواتير المرتبطة.','Run the one-time SQL update to issue linked invoices.','Esegui l’aggiornamento SQL per creare fatture collegate.'],
 checkLegacy:['Vor dem Ausstellen prüfen, ob diese Anfrage bereits manuell fakturiert wurde.','Vérifiez que la demande n’a pas déjà été facturée manuellement.','تحقق من عدم إصدار فاتورة يدوية مسبقاً.','Check that this request has not already been manually invoiced.','Verifica che la richiesta non sia già stata fatturata manualmente.'],
 completedDrinks:['Abgeholte Getränke ohne Rechnung','Boissons retirées sans facture','مشروبات مستلمة بدون فاتورة','Collected drinks without invoice','Bevande ritirate senza fattura']
};
const nvLang=()=>{const l=$('language')?.value||'fr';return ['de','fr','ar','en','it'].includes(l)?l:'fr'};
const nvT=k=>nvText[k]?.[['de','fr','ar','en','it'].indexOf(nvLang())]||k;
const nvStatus=s=>nvT(s==='ready_for_pickup'?'ready':s||'pending');
const nvMoney=n=>n==null||n===''||!Number.isFinite(Number(n))?nvT('unknown'):Number(n).toFixed(3)+' TND';
const nvDate=v=>{const d=new Date(v||'');return Number.isFinite(+d)?d.toLocaleString(nvLang()==='ar'?'ar-TN':nvLang(),{timeZone:'Africa/Tunis',dateStyle:'short',timeStyle:'short'}):'—'};
const nvNode=(parent,tag,text='',cls)=>{const e=document.createElement(tag);e.textContent=text==null?'':String(text);if(cls)e.className=cls;parent.append(e);return e};
const nvButton=(parent,label,fn)=>{const b=nvNode(parent,'button',label);b.type='button';b.onclick=fn;return b};
const nvKey=(kind,id)=>kind+':'+String(id);
const nvLinkMap=orders=>new Map(orders.filter(o=>o.nv_source_kind&&o.nv_source_id!=null).map(o=>[nvKey(o.nv_source_kind,o.nv_source_id),o]));
const nvProductDescription=r=>[r.product,nvT(r.format),r.package,'× '+r.quantity].filter(Boolean).join(' · ');
const nvDrinkDescription=(r,catalog)=>{const p=catalog.find(c=>String(c.id)===String(r.drink_id));return (p?(nvLang()==='ar'?p.name_ar:p.name_fr):r.drink_id)+' × '+r.quantity+(r.is_reward?' · '+nvT('reward'):'')};
const nvById=(rows,id)=>rows.find(r=>String(r.id)===String(id));
const nvCompareDate=(a,b)=>String(b.date||'').localeCompare(String(a.date||''));
let nvHistoryReload=null,nvAdminSourcesReload=null;
async function nvReadAll(table,filterColumn,ids,sort='id'){
 if(ids&&ids.length===0)return [];
 const out=[],chunks=ids?Array.from({length:Math.ceil(ids.length/80)},(_,i)=>ids.slice(i*80,i*80+80)):[null];
 for(const group of chunks)for(let start=0;;start+=300){
  let q=db.from(table).select('*');if(group)q=q.in(filterColumn,group);
  const rows=check(await q.order(sort,{ascending:true}).range(start,start+299));
  out.push(...rows);if(rows.length<300)break;
 }
 return out;
}
function nvPrint(title,lines,rows){
 const w=window.open('','_blank');if(!w){msg(nvT('popup'));return;}
 try{w.opener=null}catch{}
 const d=w.document;d.title=title;d.documentElement.lang=nvLang();d.documentElement.dir=nvLang()==='ar'?'rtl':'ltr';
 const style=d.createElement('style');style.textContent='@page{size:A4;margin:16mm}body{font:15px Arial,sans-serif;color:#211b14;margin:30px;line-height:1.55;border-top:5px solid #ad873e;padding-top:20px}h1{text-align:center;font-size:23px;color:#664b1e;border-bottom:1px solid #ceb68a;padding-bottom:15px}img{display:block;width:130px;max-height:110px;object-fit:contain;margin:0 auto}p{margin:5px 0;overflow-wrap:anywhere;white-space:pre-wrap}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{text-align:start;border-bottom:1px solid #ddd;padding:10px;overflow-wrap:anywhere}th{background:#eee}button{padding:10px 20px;font:inherit;cursor:pointer}@media print{button{display:none}body{margin:0}}';d.head.append(style);
 const add=(parent,tag,text='')=>{const e=d.createElement(tag);e.textContent=String(text??'');parent.append(e);return e};
 const img=add(d.body,'img');img.src=new URL('nuvora-logo-gold.png',location.href).href;img.alt='NUVORA COFFEE';
 add(d.body,'h1',title);for(const [k,v] of lines)add(d.body,'p',k+': '+String(v??'—'));
 const table=add(d.body,'table'),hr=add(add(table,'thead'),'tr');add(hr,'th',nvT('description'));add(hr,'th',nvT('total'));
 const tbody=add(table,'tbody');for(const [desc,value] of rows){const row=add(tbody,'tr');add(row,'td',desc);add(row,'td',value);}
 const b=add(d.body,'button',nvT('printAction'));b.type='button';b.onclick=()=>w.print();w.focus();
 // The button also works if a browser blocks automatic print dialogs.
}
function nvCustomerInvoice(i,orders,customers,totals){
 const o=nvById(orders,i.order_id),c=o&&nvById(customers,o.customer_id);
 if(!o||!c)return; // Only print an invoice joined to this customer's own order.
 const n=totals.find(p=>String(p.invoice_id)===String(i.id))?.paid_amount;
 const paid=n==null?null:Number(n),amount=Number(i.total_amount);
 nvPrint(nvT('invoice')+' #'+i.invoice_number,[[nvT('date'),nvDate(i.issued_at||i.created_at)],[nvT('name'),c.full_name],[nvT('phone'),c.phone||'—'],[nvT('address'),c.address||'—'],['E-mail',c.email||'—'],[nvT('order'),o.order_number||'—'],[nvT('total'),nvMoney(i.total_amount)],[nvT('paid'),nvMoney(paid)],[nvT('remaining'),nvMoney(paid===null?null:amount-paid)]],[[o.description||'—',nvMoney(i.total_amount)]]);
}
async function nvCustomerHistory(root,session){
 const wrap=document.createElement('section');wrap.className='nv-history';root.prepend(wrap);
 const nav=nvNode(wrap,'nav','','record-tabs'),panel=nvNode(wrap,'div','','nv-history-panel');
 let selected='orders',data={},errors={},loading=true,serial=0;
 const keys=['orders','invoices'];
 const invoiceFor=(o)=>o&&data.invoices.find(i=>String(i.order_id)===String(o.id));
 const invoiceButton=(card,i)=>nvButton(card,nvT('print'),()=>nvCustomerInvoice(i,data.orders,data.customers,data.payment_totals));
 function render(){
  if(!wrap.isConnected)return;
  nav.replaceChildren();panel.replaceChildren();for(const k of keys){const b=nvButton(nav,nvT(k),()=>{selected=k;render()});b.setAttribute('aria-pressed',String(selected===k));}
  nvNode(panel,'h2',nvT(selected));if(loading){nvNode(panel,'p',nvT('loading'));return;}
  const error=k=>{if(errors[k])nvNode(panel,'p',nvT('error')+' '+errors[k],'nv-history-error')};
  function card(title,summary,details,actions){
   const el=nvNode(panel,'article','','nv-order-card');const head=nvNode(el,'div','','nv-order-head');
   nvNode(head,'strong',title);nvNode(head,'span',summary||'','nv-order-badge');
   const dl=nvNode(el,'dl','','nv-order-details');
   for(const [label,value] of details){if(value==null||value==='')continue;const line=nvNode(dl,'div');nvNode(line,'dt',label);nvNode(line,'dd',value);}
   if(actions)actions(el);return el;
  }
  if(selected==='orders'){
   for(const k of ['product_requests_v8','drink_orders','orders','customers','invoices'])error(k);
   const links=nvLinkMap(data.orders),linked=new Set(),entries=[];
   for(const r of data.product_requests_v8){
    const o=links.get(r.batch_id?nvKey('batch',r.batch_id):nvKey('product',r.id));if(o)linked.add(String(o.id));entries.push({kind:'product',date:r.created_at,r,o,description:nvProductDescription(r),status:nvStatus(o?.status||r.status||'pending'),amount:o?.total_amount});
   }
   for(const r of data.drink_orders){
    const o=links.get(r.batch_id?nvKey('batch',r.batch_id):nvKey('drink',r.id));if(o)linked.add(String(o.id));entries.push({kind:'drink',date:r.created_at,r,o,description:nvDrinkDescription(r,data.catalog_overrides),status:nvStatus(r.status),amount:r.total_amount});
   }
   for(const o of data.orders)if(!linked.has(String(o.id)))entries.push({kind:'other',date:o.created_at||o.order_date,r:o,o,description:o.description||'—',status:nvStatus(o.status),amount:o.total_amount});
   const grouped=new Map();for(const e of entries.slice()){if(!e.r.batch_id)continue;const key=e.r.batch_id;if(!grouped.has(key)){grouped.set(key,e);e.kind='other';e.amount=e.o?.total_amount??e.amount;}else{const first=grouped.get(key);first.description+=' · '+e.description;if(!first.o)first.amount=first.amount==null||e.amount==null?null:Number(first.amount)+Number(e.amount);entries.splice(entries.indexOf(e),1);}}
   if(!entries.length)nvNode(panel,'p',nvT('empty'));
   for(const e of entries.sort(nvCompareDate)){
    const i=invoiceFor(e.o),c=e.o?nvById(data.customers,e.o.customer_id):data.customers[0],label=e.kind==='product'?nvT('products'):e.kind==='drink'?nvT('drinks'):nvT('other');
    const orderNo=e.o?.order_number,amount=e.amount==null?nvT('pendingPrice'):nvMoney(e.amount);
    const details=[[nvT('date'),nvDate(e.date)],[nvT('description'),e.description],[nvT('total'),amount],[nvT('order'),orderNo?'#'+orderNo:e.r.batch_id||null],[nvT('invoice'),i?'#'+i.invoice_number:nvT('noInvoice')],[nvT('note'),e.kind==='drink'?e.r.note:null]];
    card(label,e.status,details,el=>{
     if(i)invoiceButton(el,i);
     
    });
   }
  }else if(selected==='invoices'){
   for(const k of ['customers','orders','invoices','payment_totals'])error(k);
   const rows=data.invoices.slice().sort((a,b)=>nvCompareDate({date:a.issued_at||a.created_at},{date:b.issued_at||b.created_at}));
   if(!rows.length)nvNode(panel,'p',nvT('noInvoice'));
   for(const i of rows){
    const o=nvById(data.orders,i.order_id),paid=data.payment_totals.find(p=>String(p.invoice_id)===String(i.id))?.paid_amount;
    card(nvT('invoice')+' #'+i.invoice_number,'',[[nvT('date'),nvDate(i.issued_at||i.created_at)],[nvT('order'),o?.order_number?'#'+o.order_number:'—'],[nvT('description'),o?.description||'—'],[nvT('total'),nvMoney(i.total_amount)],[nvT('paid'),nvMoney(paid)],[nvT('remaining'),nvMoney(paid==null?null:Number(i.total_amount)-Number(paid))]],el=>invoiceButton(el,i));
   }
  }else{
   const isPayment=selected==='payments',k=isPayment?'payments':'payment_reversals';error(k);
   if(!data[k].length)nvNode(panel,'p',nvT('empty'));
   for(const r of data[k].slice().reverse())card(nvT(selected),'',[[nvT('date'),nvDate(r.created_at)],[nvT('total'),r.amount==null?'—':nvMoney(r.amount)],[nvT('note'),r.note||r.reason||'—']]);
  }
 }
 async function load(){
  const my=++serial;if(!wrap.isConnected)return;loading=true;render();const e={},v={};
  const get=async(k,fn)=>{try{v[k]=await fn()}catch(err){v[k]=[];e[k]=err?.message||String(err)}};
  await Promise.all([get('customers',()=>nvReadAll('customers','user_id',[session.user.id])),get('product_requests_v8',()=>nvReadAll('product_requests_v8','user_id',[session.user.id])),get('drink_orders',()=>nvReadAll('drink_orders','user_id',[session.user.id])),get('catalog_overrides',()=>nvReadAll('catalog_overrides'))]);
  await get('orders',()=>nvReadAll('orders','customer_id',v.customers.map(c=>c.id)));
  await get('invoices',()=>nvReadAll('invoices','order_id',v.orders.map(o=>o.id)));
  await Promise.all([get('payments',()=>nvReadAll('payments','invoice_id',v.invoices.map(i=>i.id))),get('payment_totals',()=>nvReadAll('payment_totals','invoice_id',v.invoices.map(i=>i.id),'invoice_id'))]);
  await get('payment_reversals',()=>nvReadAll('payment_reversals','payment_id',v.payments.map(p=>p.id)));
  if(my!==serial||!wrap.isConnected)return;data=v;errors=e;loading=false;render();
 }
 nvHistoryReload=load;
 const language=$('language');const onLang=()=>{if(!wrap.isConnected){language?.removeEventListener('change',onLang);return}render()};language?.addEventListener('change',onLang);
 await load();
}
// Administrator: turn existing requests into official order/invoice records using
// the optional, separately installed transactional RPC. Never issue an invoice
// from a customer session or merely from a browser-side estimate.
async function nvAdminShopSources(parent){
 const wrap=document.createElement('section');wrap.className='nv-admin-sources';parent.prepend(wrap);nvNode(wrap,'h3','Demandes produits / طلبات المنتجات');
 const controls=nvNode(wrap,'div');const view=nvNode(wrap,'div');
 const refreshButton=nvButton(controls,nvT('refresh'),()=>load());
 let loading=false,processing=false;const stats={pendingProducts:null,openDrinks:null};
 async function load(){
  if(loading||processing||!wrap.isConnected)return;loading=true;refreshButton.disabled=true;view.replaceChildren();nvNode(view,'p',nvT('loading'));
  try{
   const [products,drinks,customers,catalog,orders,invoices]=await Promise.all(['product_requests_v8','drink_orders','customers','catalog_overrides','orders','invoices'].map(t=>nvReadAll(t)));
   let ready=false;try{check(await db.from('orders').select('nv_source_kind,nv_source_id').limit(1));ready=true}catch{}
   if(!wrap.isConnected)return;view.replaceChildren();
   if(!ready)nvNode(view,'p',nvT('migrate'),'nv-history-error');
   else nvNode(view,'small',nvT('checkLegacy'));
   const links=nvLinkMap(orders);
   stats.pendingProducts=products.filter(r=>!links.has(nvKey('product',r.id))).length;
   stats.openDrinks=drinks.filter(r=>['pending','confirmed','preparing','ready_for_pickup'].includes(r.status)).length;
   const customerOf=r=>customers.find(c=>String(c.user_id)===String(r.user_id));
   const findInvoice=o=>o&&invoices.find(i=>String(i.order_id)===String(o.id));
   function build(r,kind){
    if(r.batch_id){if(!['pending','confirmed','preparing','ready_for_pickup'].includes(r.status))return; if(view.querySelector('[data-batch="'+r.batch_id+'"]'))return;const card=nvNode(view,'article','','nv-order-card');card.dataset.batch=r.batch_id;nvNode(card,'strong',customerOf(r)?.full_name||'Client');nvButton(card,'Commande groupée / طلب مجمع',()=>window.nvOpenBatch?.({...r,k:kind}));return;}
    const o=links.get(nvKey(kind,r.id)),i=findInvoice(o),c=customerOf(r),desc=kind==='product'?nvProductDescription(r):nvDrinkDescription(r,catalog);
    const card=nvNode(view,'article','','nv-order-card');card.dataset.nvOrderKey=kind+':'+r.id;nvNode(card,'strong',desc);nvNode(card,'p',nvDate(r.created_at)+' · '+(c?.full_name||r.user_id||'—')+(c?.phone?' · '+c.phone:''));
    if(i){nvNode(card,'p',nvStatus(o.status)+' · '+nvT('invoice')+' #'+i.invoice_number+' · '+nvMoney(i.total_amount));
     if(kind==='product'&&['confirmed','preparing','ready_for_pickup','out_for_delivery'].includes(o.status)){
      const next=o.status==='confirmed'?'preparing':o.status==='preparing'?'ready_for_pickup':'delivered';
      const b=nvButton(card,nvStatus(next),async()=>{b.disabled=true;try{if(!await nvDialog(nvStatus(next)+' ?'))return;check(await db.from('orders').update({status:next}).eq('id',o.id).eq('status',o.status).select('id').single());await refresh();}catch(e){await nvDialog(e.message,true)}finally{b.disabled=false}});
     }
     const pay=nvButton(card,'Paiement / دفع',async()=>{pay.disabled=true;try{const t=check(await db.from('payment_totals').select('paid_amount').eq('invoice_id',i.id).single());const remaining=Math.round((Number(i.total_amount)-Number(t.paid_amount))*1000)/1000;if(!(remaining>0)){await nvDialog('✓ Payé / مدفوع',true);return;}const raw=prompt('Montant reçu / المبلغ المستلم (TND)',remaining.toFixed(3));if(raw===null)return;const n=Number(raw.replace(',','.'));if(!Number.isFinite(n)||n<=0||n>remaining||Math.abs(n*1000-Math.round(n*1000))>0.00001)throw Error(nvT('invalidAmount'));check(await db.rpc('record_payment',{p_invoice_id:i.id,p_amount:n,p_note:null}));await refresh();}catch(e){await nvDialog(e.message,true)}finally{pay.disabled=false}});return;}
    if(o)nvNode(card,'p',nvT('order')+' #'+o.order_number+' · '+nvMoney(o.total_amount));
    else nvNode(card,'p',nvStatus(kind==='product'?'pending':r.status));
    if(!c)nvNode(card,'p',nvT('name')+': '+nvT('unknown'),'nv-history-error');
    let input=null;
    if(kind==='product'){
     const p=catalog.find(x=>String(x.id)===String(r.catalog_id)),kg={'100 g':.1,'125 g':.125,'250 g':.25,'500 g':.5,'1 kg':1}[r.package];
     const estimate=p?.price!=null?(r.format==='capsules'?Number(p.price)*Number(r.quantity):kg?Number(p.price)*kg*Number(r.quantity):null):null;
     const l=nvNode(card,'label',nvT('amount'));input=nvNode(l,'input');input.type='number';input.min='0.001';input.step='0.001';input.value=o?Number(o.total_amount).toFixed(3):estimate>0?estimate.toFixed(3):'';input.disabled=!ready||!!o;
    }else nvNode(card,'p',nvT('total')+': '+nvMoney(r.total_amount));
    const b=nvButton(card,kind==='product'?nvT('issue'):nvT('issueDrink'),async()=>{
     if(processing||!ready)return;const amount=kind==='drink'?null:o?Number(o.total_amount):Number(input.value);
     if(kind==='product'&&(!(amount>0)||!Number.isFinite(amount)||Math.abs(amount*1000-Math.round(amount*1000))>0.00001)){await nvDialog(nvT('invalidAmount'),true);return;}
     processing=true;b.disabled=true;refreshButton.disabled=true;
     try{
      const total=kind==='drink'?r.total_amount:amount;
      if(!await nvDialog(nvT('issueConfirm')+' '+nvMoney(total)))return;
      check(await db.rpc('nv_issue_shop_invoice',{p_source_kind:kind,p_source_id:String(r.id),p_total:amount}));
      await nvDialog('✓ '+nvT('issued'),true);await refresh();
     }catch(err){await nvDialog(err?.message||String(err),true);}
     finally{processing=false;b.disabled=!ready;refreshButton.disabled=false;}
    });b.disabled=!ready||!c||r.id==null;
   }
   const sorted=products.filter(r=>{const o=links.get(nvKey('product',r.id));return !o||!['delivered','cancelled','rejected','picked_up'].includes(o.status)}).sort((a,b)=>nvCompareDate({date:a.created_at},{date:b.created_at}));
   if(!sorted.length)nvNode(view,'p',nvT('empty'));for(const r of sorted)build(r,'product');
   nvNode(view,'h3',nvT('completedDrinks'));
   const eligible=drinks.filter(r=>r.status==='picked_up'&&!r.is_reward&&Number(r.total_amount)>0&&!findInvoice(links.get(nvKey('drink',r.id))));
   if(!eligible.length)nvNode(view,'p',nvT('empty'));for(const r of eligible)build(r,'drink');
  }catch(e){if(wrap.isConnected){view.replaceChildren();nvNode(view,'p',nvT('error')+' '+(e?.message||e),'nv-history-error')}}
  finally{loading=false;refreshButton.disabled=false;}
 }
 nvAdminSourcesReload=load;const language=$('language');const onLang=()=>{if(!wrap.isConnected){language?.removeEventListener('change',onLang);return}load()};language?.addEventListener('change',onLang);await load();return stats;
}

async function refresh(){
 document.body.classList.add('nv-role-pending');
 nvHistoryReload=null;nvAdminSourcesReload=null;
 try{
  const session=check(await db.auth.getSession()).session;
  $('data').replaceChildren();$('login').hidden=!!session;$('logout').hidden=!session;$('reset').hidden=!(session&&reset);$('account').hidden=!session||reset;
  await nvFillProfile(reset?null:session);
  if(!session||reset){document.body.classList.remove('admin-mode');reportRole(false);return;}
  const admin=check(await db.rpc('is_admin'))===true;
  document.body.classList.toggle('admin-mode',admin);reportRole(admin);$('role').textContent=admin?'Administration / الإدارة':'Mon compte / حسابي';
  if(admin){try{await adminPanel();msg('Connecté / متصل');}catch(e){msg('Administration: '+e.message);}return;}
  await nvCustomerHistory($('data'),session);
  await loyaltyCustomer($('data'),session);
  $('data').prepend($('data').querySelector('.nv-loyalty'));
  const profile=nvNode($('data'),'details');nvNode(profile,'summary','Mon profil / ملفي الشخصي');await nvProfilePanel(profile,session);
  const extras=nvNode($('data'),'details');nvNode(extras,'summary','Roue de la chance / عجلة الحظ');await luckyCustomer(extras,session);
  msg('Connecté / متصل');
 }finally{document.body.classList.remove('nv-role-pending');}
}
bind('signin',async()=>{check(await db.auth.signInWithPassword({email:email(),password:$('password').value}));$('password').value='';reset=false;await refresh()});
bind('signup',async()=>{check(await db.auth.signUp({email:email(),password:pass('password'),options:{emailRedirectTo:url}}));$('password').value='';await refresh();msg('Vérifiez votre e-mail / تحقق من بريدك الإلكتروني')});
bind('forgot',async()=>{check(await db.auth.resetPasswordForEmail(email(),{redirectTo:url}));msg('Vérifiez votre e-mail / تحقق من بريدك الإلكتروني')});
bind('save',async()=>{const p=pass('newpass');if(p!==$('repeat').value)throw Error('Mots de passe différents / كلمتا المرور مختلفتان');check(await db.auth.updateUser({password:p}));$('newpass').value=$('repeat').value='';reset=false;await refresh()});
bind('change',async()=>{reset=true;await refresh()});bind('reload',refresh);bind('logout',async()=>{check(await db.auth.signOut());reset=false;await refresh()});
refresh().catch(e=>msg('Erreur / خطأ : '+e.message));

async function adminPanel(){
 const root=document.createElement('section'); root.className='admin-dashboard'; $('data').prepend(root); await coffeeTimeAdmin(root); await luckyAdmin(root); await catalogAdmin(root); await drinkOrderPanel(root,true); const shopStats=await nvAdminShopSources(root); const staff=document.createElement('a');staff.href='staff.html';staff.target='_blank';staff.rel='noopener';staff.textContent='Scanner QR · Fidélité / مسح رمز بطاقة الوفاء';staff.className='staff-link';root.prepend(staff);
 const languages=['fr','ar']; let lang='fr'; try{lang=localStorage.getItem('nuvora-admin-lang')||'fr'}catch(e){}
 if(!languages.includes(lang))lang='fr'; root.dir=lang==='ar'?'rtl':'ltr'; const tr=(...a)=>a[Math.max(0,languages.indexOf(lang))];
 const node=(tag,t,parent=root)=>{const e=document.createElement(tag);e.textContent=t;parent.append(e);return e};
 const sel=node('select','');for(const l of languages){const o=node('option',l==='fr'?'Français':'العربية',sel);o.value=l}sel.value=lang;sel.onchange=()=>{try{localStorage.setItem('nuvora-admin-lang',sel.value)}catch(e){}refresh().catch(e=>msg(e.message))};
 const failed=new Set(); const tables={}; for(const t of ['customers','orders','invoices','payments','payment_reversals','payment_totals']){tables[t]=[];try{for(let i=0;;i+=500){const rows=check(await db.from(t).select('*').range(i,i+499));tables[t].push(...rows);if(rows.length<500)break}}catch(e){failed.add(t);node('p',t+': '+e.message)}}
 const money=n=>new Intl.NumberFormat(lang==='ar'?'ar-TN':'fr-TN',{minimumFractionDigits:3,maximumFractionDigits:3}).format(Number(n))+' TND';const paid=i=>Number(tables.payment_totals.find(b=>b.invoice_id===i.id)?.paid_amount||0);
 const overview=node('header','');overview.className='dashboard-overview';root.prepend(overview);node('h2',tr('Tableau de bord','لوحة التحكم'),overview);node('p',tr('Vue générale de votre activité','نظرة عامة على نشاطك'),overview);overview.append(sel);
 const metrics=node('div','',overview);metrics.className='metrics';
 const known=!(failed.has('invoices')||failed.has('payment_totals'))&&tables.invoices.every(i=>tables.payment_totals.some(b=>b.invoice_id===i.id&&b.paid_amount!=null));
 const outstanding=known?tables.invoices.reduce((n,i)=>n+Math.max(0,Number(i.total_amount)-paid(i)),0):null;
 const openAccounting=tables.orders.filter(o=>['pending','confirmed','preparing','ready_for_pickup','out_for_delivery'].includes(o.status)).length;
 const openTotal=failed.has('orders')||shopStats.pendingProducts==null||shopStats.openDrinks==null?'—':openAccounting+shopStats.pendingProducts+shopStats.openDrinks;
 const tiles=[
 [nvLang()==='de'?'Kunden':tr('Clients','الحرفاء'),failed.has('customers')?'—':tables.customers.length,'customers','all'],
 [nvLang()==='de'?'Offene Bestellungen':tr('Commandes ouvertes','الطلبات المفتوحة'),openTotal,'shop','all'],
 [nvLang()==='de'?'Offene Rechnungen':tr('Factures à régler','الفواتير غير المسددة'),known?tables.invoices.filter(i=>Number(i.total_amount)>paid(i)).length:'—','invoices','unpaid'],
 [nvLang()==='de'?'Offener Betrag':tr('Reste à payer','المبلغ المتبقي'),known?money(outstanding):'—','invoices','unpaid'],
 [nvLang()==='de'?'Gesamt fakturiert':tr('Total facturé','إجمالي الفواتير'),failed.has('invoices')?'—':money(tables.invoices.reduce((n,i)=>n+Number(i.total_amount),0)),'invoices','all']
 ];
 for(const [label,value,target,filter] of tiles){const tile=node('button','',metrics);tile.type='button';tile.className='nv-metric-button';tile.setAttribute('aria-label',label+': '+value);node('small',label,tile);node('strong',String(value),tile);tile.onclick=()=>jump(target,filter);}
 node('h2',tr('Actions rapides','إجراءات سريعة'));
 const actions=node('div','');actions.className='action-grid'; function form(title,fields,action,success){const detail=node('details','',actions);node('summary',title,detail);detail.addEventListener('toggle',()=>{if(detail.open)for(const other of actions.children)if(other!==detail)other.open=false});const f=node('form','',detail);const inputs={};for(const [key,label,options] of fields){const l=node('label',label,f);const e=node(options?'select':'input','',l);inputs[key]=e;if(options){for(const [v,t] of options){const o=node('option',t,e);o.value=v}}else e.maxLength=500;}const b=node('button',tr('Enregistrer','حفظ','Salva','Save','Speichern'),f);b.type='submit';const status=node('p','',f);status.setAttribute('role','status');status.style.cssText='margin:12px 0 0;border-radius:8px';f.addEventListener('input',()=>{status.textContent='';msg('');});f.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;b.disabled=true;try{status.textContent='';msg('');const result=await action(Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value.trim()])));if(result===false)return;const notice=success||tr('Enregistré','تم الحفظ','Salvato','Saved','Gespeichert');try{await refresh()}catch(e){msg(notice+' — '+e.message)}const toast=document.createElement('div');toast.setAttribute('role','status');toast.textContent='✓ '+notice;toast.style.cssText='position:fixed;bottom:20px;right:20px;max-width:85vw;background:#142b20;color:#a9efb9;border:1px solid #548b64;padding:16px 22px;border-radius:12px;z-index:99999;box-shadow:0 8px 24px #0008';document.body.append(toast);setTimeout(()=>toast.remove(),6000);}catch(e){const detail=[e.message,e.details,e.hint,e.code].filter(Boolean).join(' | ');status.textContent=detail;status.style.color='#ffb4a9';msg(detail)}finally{busy=false;b.disabled=false}}}
 function confirmReverse(){return new Promise(resolve=>{const d=document.createElement('dialog');d.style.cssText='background:#191919;color:#fff;border:1px solid #d4af67;border-radius:16px;padding:24px;width:min(420px,85vw);box-shadow:0 12px 60px #000a';node('h3',tr('Annuler le paiement ?','إلغاء الدفعة؟','Annullare il pagamento?','Reverse payment?','Zahlung wirklich stornieren?'),d);const row=node('div','',d);row.style.cssText='display:flex;gap:12px;flex-wrap:wrap';const cancel=node('button',tr('Retour','رجوع','Indietro','Cancel','Abbrechen'),row),ok=node('button',tr('Confirmer','تأكيد','Conferma','Confirm','Stornieren'),row);const finish=value=>{d.close();d.remove();resolve(value)};cancel.onclick=()=>finish(false);ok.onclick=()=>finish(true);d.oncancel=e=>{e.preventDefault();finish(false)};document.body.append(d);d.showModal();cancel.focus()})}
 const opts=(t,fn)=>[['','—'],...tables[t].map(x=>[x.id,fn(x)])];const required=v=>{if(!v)throw Error(tr('Veuillez remplir le champ obligatoire','يرجى ملء الحقل المطلوب','Compila il campo obbligatorio','Please fill in the required field','Bitte das Pflichtfeld ausfüllen'));return v};const amount=v=>{v=v.trim().replace(',','.');if(!/^\d+(\.\d{1,3})?$/.test(v)||!Number.isFinite(Number(v))||Number(v)<=0)throw Error(tr('Montant invalide','مبلغ غير صالح','Importo non valido','Invalid amount','Ungültiger Betrag (z.B. 10,500)'));return Number(v)};
 const name=tr('Nom','الاسم','Nome','Name','Name'), phone=tr('Téléphone','الهاتف','Telefono','Phone','Telefon'), address=tr('Adresse','العنوان','Indirizzo','Address','Adresse'), customer=tr('Client','الحريف','Cliente','Customer','Kunde'), order=tr('Commande','طلب','Ordine','Order','Bestellung'), invoice=tr('Facture','فاتورة','Fattura','Invoice','Rechnung'), payment=tr('Paiement','دفعة','Pagamento','Payment','Zahlung'), total=tr('Montant TND','المبلغ','Importo TND','Amount TND','Betrag TND');
 form(tr('Nouveau client','حريف جديد','Nuovo cliente','New customer','Neuer Kunde'),[['full_name',name],['phone',phone],['address',address],['email','E-mail']],async v=>check(await db.from('customers').insert({...v,full_name:required(v.full_name)})));
 form(tr('Nouvelle commande','طلب جديد','Nuovo ordine','New order','Neue Bestellung'),[['customer_id',customer,opts('customers',x=>x.full_name)],['description',tr('Description','التفاصيل','Descrizione','Description','Beschreibung')],['total_amount',total]],async v=>check(await db.from('orders').insert({...v,customer_id:required(v.customer_id),description:required(v.description),total_amount:amount(v.total_amount)})));
 form(tr('Créer une facture','إنشاء فاتورة','Crea fattura','Create invoice','Rechnung erstellen'),[['id',order,[['','—'],...tables.orders.filter(o=>!tables.invoices.some(i=>i.order_id===o.id)).map(x=>[x.id,'#'+x.order_number+' · '+money(x.total_amount)])]]],async v=>{const o=tables.orders.find(x=>x.id===required(v.id));if(!o||tables.invoices.some(i=>i.order_id===o.id))throw Error('Facture déjà émise / الفاتورة موجودة');check(await db.from('invoices').insert({order_id:o.id,total_amount:o.total_amount,currency:'TND'}))});
 form(payment,[['id',invoice,opts('invoices',x=>'#'+x.invoice_number+' · '+money(Number(x.total_amount)-paid(x)))],['amount',total],['note','Note']],async v=>check(await db.rpc('record_payment',{p_invoice_id:required(v.id),p_amount:amount(v.amount),p_note:v.note||null})));
 form(tr('Annuler un paiement','إلغاء دفعة','Annulla pagamento','Reverse payment','Zahlung stornieren'),[['id',payment,opts('payments',x=>money(x.amount)+' · '+x.created_at)],['reason',tr('Motif','السبب','Motivo','Reason','Grund')]],async v=>{const id=required(v.id),reason=required(v.reason);if(!await confirmReverse())return false;check(await db.rpc('reverse_payment',{p_payment_id:id,p_reason:reason}))},tr('Paiement annulé','تم إلغاء الدفعة','Pagamento annullato','Payment reversed','Zahlung erfolgreich storniert'));
 node('h2',tr('Dossiers et rapports','السجلات والتقارير')); const tabs=node('nav','');tabs.className='record-tabs'; const view=node('div','');view.className='records';
 const date=v=>v?new Date(v).toLocaleString(lang==='ar'?'ar-TN':'fr-TN',{dateStyle:'short',timeStyle:'short'}):'—';
 const find=(t,id)=>tables[t].find(x=>x.id===id);const invOrder=i=>find('orders',i?.order_id);const client=o=>find('customers',o?.customer_id)?.full_name||'—';
 const field=(parent,label,value)=>{const d=node('div','',parent);node('small',label,d);node('span',String(value??'—'),d)};
 const financial=(parent,i)=>{const b=tables.payment_totals.find(x=>x.invoice_id===i.id);const n=b?.paid_amount==null?null:Number(b.paid_amount);const a=Number(i.total_amount);field(parent,tr('Total','الإجمالي'),money(a));field(parent,tr('Payé','المدفوع'),n===null?'—':money(n));field(parent,tr('Reste','المتبقي'),n===null?'—':money(a-n));const badge=node('strong',n===null?tr('À vérifier','للتحقق'):n>=a?tr('Payé','مدفوع'):n>0?tr('Partiel','جزئي'):tr('Impayé','غير مدفوع'),parent);badge.className='pay-status '+(n===null?'unknown':n>=a?'paid':n>0?'partial':'unpaid');};
 const orderFields=(d,o)=>{field(d,tr('Commande','الطلب'),o.order_number);field(d,tr('Date','التاريخ'),date(o.created_at||o.order_date));field(d,tr('Produits / description','المنتجات / التفاصيل'),o.description);field(d,tr('Total','الإجمالي'),money(o.total_amount));field(d,tr('Statut','الحالة'),o.status);for(const i of tables.invoices.filter(i=>i.order_id===o.id)){field(d,tr('Facture','الفاتورة'),i.invoice_number);financial(d,i);button(d,printLabel,()=>printInvoice(i))}};

 const button=(parent,label,fn)=>{const b=node('button',label,parent);b.type='button';b.onclick=fn;return b};
 const printLabel=tr('Imprimer / PDF','طباعة / PDF');
 const dateKey=v=>{if(!v)return '';if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;const d=new Date(v);if(!Number.isFinite(+d))return '';const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Tunis',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')};
 const balance=i=>{const b=tables.payment_totals.find(x=>x.invoice_id===i.id);return b?.paid_amount==null?null:Number(b.paid_amount)};
 function printDoc(title,lines,headers,rows){const w=window.open('','_blank');if(!w){msg(tr('Autorisez les fenêtres contextuelles','اسمح بالنوافذ المنبثقة'));return}const d=w.document;d.title=title;d.documentElement.lang=lang;d.documentElement.dir='ltr';const style=d.createElement('style');style.textContent='@page{size:A4;margin:16mm}body{font:14px Arial,sans-serif;color:#171717;margin:24px}h1{text-align:center;color:#4e3e1e;border-bottom:2px solid #ad873e;padding-bottom:12px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:9px;border-bottom:1px solid #ccc;text-align:start;overflow-wrap:anywhere}th{background:#eee}tr{break-inside:avoid}thead{display:table-header-group}p{white-space:pre-wrap;margin:0;padding:8px 10px;border-bottom:1px solid #e9e2d4;unicode-bidi:plaintext}body{border-top:5px solid #ad873e;padding-top:18px}th{color:#4e3e1e}button{margin-top:20px;padding:10px 18px} @media print{button{display:none}body{margin:0}}';d.head.append(style);const add=(tag,t,parent=d.body)=>{const e=d.createElement(tag);e.textContent=t;parent.append(e);return e};const logo=add('img','');logo.src=new URL('nuvora-logo-gold.png',location.href).href;logo.style.cssText='display:block;width:150px;max-height:100px;object-fit:contain;margin:0 auto 18px';logo.alt='NUVORA COFFEE';add('h1',title);for(const l of lines)add('p',l);const table=add('table','');const head=add('thead','',table),hr=add('tr','',head);headers.forEach(h=>add('th',h,hr));const body=add('tbody','',table);for(const row of rows){const r=add('tr','',body);row.forEach(v=>add('td',String(v??'—'),r))}const b=add('button',printLabel);b.onclick=()=>w.print();w.focus()}
 const fmt=n=>n===null?'—':money(n);
 function printInvoice(i){const o=invOrder(i),c=find('customers',o?.customer_id),n=balance(i),a=Number(i.total_amount);printDoc('FACTURE / فاتورة · #'+i.invoice_number,['Date / التاريخ: '+dateKey(i.issued_at||i.created_at),'Client / الحريف: '+client(o),'Adresse / العنوان: '+(c?.address||'—'),'Téléphone / الهاتف: '+(c?.phone||'—'),'E-mail / البريد الإلكتروني: '+(c?.email||'—'),'Commande / الطلب: '+(o?.order_number||'—'),'Total / الإجمالي: '+money(a),'Payé / المدفوع: '+fmt(n),'Reste / المتبقي: '+fmt(n===null?null:a-n)],['Description / التفاصيل','Montant / المبلغ'],[[o?.description||'—',money(a)]])}
 function report(){const panel=node('section','',view);node('h3',tr('Rapport de facturation','تقرير الفواتير'),panel);const mode=node('select','',panel);for(const [v,l] of [['month',tr('Mois','شهر')],['year',tr('Année','سنة')],['custom',tr('Période libre','فترة مخصصة')]]){const e=node('option',l,mode);e.value=v}const start=node('input','',node('label',tr('Du','من'),panel));start.type='date';const end=node('input','',node('label',tr('Au','إلى'),panel));end.type='date';const today=dateKey(new Date());function preset(){const [y,m]=today.split('-').map(Number);if(mode.value==='month'){start.value=today.slice(0,7)+'-01';end.value=today.slice(0,7)+'-'+new Date(y,m,0).getDate()}else if(mode.value==='year'){start.value=y+'-01-01';end.value=y+'-12-31'}}mode.onchange=preset;preset();const cs=node('select','',node('label',customer,panel));for(const [v,l] of [['',tr('Tous les clients','كل الحرفاء')],...tables.customers.map(c=>[c.id,c.full_name])]){const e=node('option',l,cs);e.value=v}const out=node('div','',panel);function render(print){out.replaceChildren();if(!start.value||!end.value||start.value>end.value){node('p',tr('Période invalide','فترة غير صالحة'),out);return}if(failed.size){node('p',tr('Données incomplètes : rapport indisponible','بيانات ناقصة: التقرير غير متاح'),out);return}const eligible=i=>i&&(!cs.value||invOrder(i)?.customer_id===cs.value);const within=v=>{const k=dateKey(v);return k&&k>=start.value&&k<=end.value};const inv=tables.invoices.filter(i=>eligible(i)&&within(i.issued_at||i.created_at));const payments=tables.payments.filter(p=>eligible(find('invoices',p.invoice_id))&&within(p.created_at));const rev=tables.payment_reversals.filter(r=>eligible(find('invoices',find('payments',r.payment_id)?.invoice_id))&&within(r.created_at));const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);const gross=sum(inv,i=>Number(i.total_amount));const received=sum(payments,p=>Number(p.amount));const reversed=sum(rev,r=>Number(r.amount??find('payments',r.payment_id)?.amount??NaN));const outstanding=inv.some(i=>balance(i)===null)?null:sum(inv,i=>Number(i.total_amount)-balance(i));const lines=[start.value+' — '+end.value,customer+': '+cs.selectedOptions[0].textContent,tr('Factures émises','الفواتير الصادرة')+': '+money(gross),tr('Paiements reçus pendant la période','الدفوعات خلال الفترة')+': '+money(received),tr('Annulations pendant la période','الإلغاءات خلال الفترة')+': '+(Number.isFinite(reversed)?money(reversed):'—'),tr('Solde actuel des factures de la période','الرصيد الحالي لفواتير الفترة')+': '+fmt(outstanding)];const headers=[invoice,tr('Date','التاريخ'),customer,total,tr('Payé actuel','المدفوع حاليا'),tr('Reste actuel','المتبقي حاليا')];const rows=inv.map(i=>[i.invoice_number,dateKey(i.issued_at||i.created_at),client(invOrder(i)),money(i.total_amount),fmt(balance(i)),fmt(balance(i)===null?null:Number(i.total_amount)-balance(i))]);for(const l of lines)node('p',l,out);for(const r of rows)node('p',r.join(' · '),out);if(print)printDoc(tr('Rapport de facturation','تقرير الفواتير'),lines,headers,rows)}button(panel,tr('Afficher','عرض'),()=>render(false));button(panel,printLabel,()=>render(true));render(false)}
 const labels=[['customers',tr('Clients','الحرفاء')],['orders',tr('Commandes','الطلبات')],['invoices',tr('Factures','الفواتير')],['payments',tr('Paiements','الدفوعات')],['payment_reversals',tr('Annulations','الإلغاءات')]];
 function show(t,filter='all'){view.replaceChildren();for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.table===t));if(t==='report'){report();return}const records=t==='invoices'&&filter==='unpaid'?tables[t].filter(i=>balance(i)===null||Number(i.total_amount)>balance(i)):tables[t];if(t==='invoices'&&filter==='unpaid')node('h3',nvLang()==='de'?'Offene oder ungeklärte Rechnungen':tr('Factures à régler ou à vérifier','فواتير غير مسددة أو للتحقق'),view);if(!records.length)node('p',nvT('empty'),view);for(const r of records){const d=node('details','',view);const i=t==='invoices'?r:t==='payments'?find('invoices',r.invoice_id):t==='payment_reversals'?find('invoices',find('payments',r.payment_id)?.invoice_id):null;const o=t==='orders'?r:invOrder(i);node('summary',t==='customers'?r.full_name:t==='orders'?'#'+r.order_number+' · '+client(o):t==='invoices'?'#'+r.invoice_number+' · '+client(o):client(o)+' · '+date(r.created_at),d);const g=node('div','',d);g.className='detail-grid';if(t==='customers'){field(g,name,r.full_name);field(g,phone,r.phone);field(g,address,r.address);field(g,'E-mail',r.email);for(const x of tables.orders.filter(x=>x.customer_id===r.id))orderFields(g,x)}else if(t==='orders'){field(g,customer,client(o));orderFields(g,r)}else if(t==='invoices'){field(g,customer,client(o));field(g,invoice,r.invoice_number);field(g,tr('Date','التاريخ'),date(r.issued_at||r.created_at));financial(g,r);button(g,printLabel,()=>printInvoice(r));if(o)field(g,tr('Produits','المنتجات'),o.description);for(const p of tables.payments.filter(p=>p.invoice_id===r.id))field(g,date(p.created_at),money(p.amount))}else{field(g,customer,client(o));field(g,invoice,i?.invoice_number);field(g,tr('Date','التاريخ'),date(r.created_at));field(g,total,r.amount==null?'—':money(r.amount));field(g,tr('Mode','طريقة الدفع'),r.payment_method||r.method);field(g,tr('Note / motif','ملاحظة / السبب'),r.note||r.reason);if(i)financial(g,i)}}}
 labels.push(['report',tr('Rapports','التقارير')]);for(const [t,l] of labels){const b=node('button',l,tabs);b.type='button';b.dataset.table=t;b.onclick=()=>show(t)}show('customers');
 // Dashboard shortcuts and metrics must also switch the outer dashboard group.
 function jump(t,filter='all'){
  if(t==='shop'){
   root.querySelector('.nv-atabs [data-g="bestellungen"]')?.click();
   const target=root.querySelector('.nv-admin-sources');target?.classList.remove('nv-ahide');target?.scrollIntoView({block:'start',behavior:'smooth'});return;
  }
  root.querySelector('.nv-atabs [data-g="'+(t==='customers'?'kunden':'buchhaltung')+'"]')?.click();
  // Also work if the group navigation has not yet been constructed.
  tabs.classList.remove('nv-ahide');view.classList.remove('nv-ahide');
  if(tabs.previousElementSibling?.tagName==='H2')tabs.previousElementSibling.classList.remove('nv-ahide');
  show(t,filter);tabs.scrollIntoView({block:'start',behavior:'smooth'});
 }
 nvAdminAlerts(root,overview);
 nvAdminPushButton(overview);

}


async function productRequest(session){
 const box=document.createElement('section');$('data').append(box);
 const add=(tag,text,parent=box)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 add('h2','Café en grains, moulu et capsules / قهوة حبوب ومطحونة وكبسولات');
 add('p','Demande enregistrée dans votre compte, prix à confirmer. / طلب محفوظ في حسابك، السعر عند التأكيد.');
 const f=add('form',''); const select=add('select','',add('label','Produit / المنتج',f));
 const names=['NUVORA Gold','NUVORA Black','NUVORA Classic','NUVORA Grain Fort','NUVORA Mokka','Borbone Crema Classica','Borbone Espresso Intenso','Borbone 100% Arabica','Borbone Crema Superiore'];
 let rows;try{rows=check(await db.from('catalog_overrides').select('*'));}catch(e){add('p',e.message);return;}const items=names.map((n,i)=>{const id=i<5?String(i+1):'k'+(i-4);return rows.find(r=>r.id===id)||{id,name_fr:n,category:i<5?'coffee':'capsules',active:true,legacy:true}}).concat(rows.filter(r=>!['1','2','3','4','5','k1','k2','k3','k4'].includes(r.id)&&r.category!=='drink')).filter(r=>r.active&&!r.legacy);if(!items.length){add('p','Aucun produit / لا توجد منتجات');return;}items.forEach((r,i)=>{const o=add('option',r.name_fr+(r.name_ar?' / '+r.name_ar:''),select);o.value=String(i)});
 const form=add('select','',add('label','Type / النوع',f));
 const qty=add('input','',add('label','Quantité / الكمية',f));qty.type='number';qty.min='1';qty.max='500';qty.value='1';qty.required=true;
 const size=add('select','',add('label','Conditionnement / العبوة',f));
 function update(){form.replaceChildren();size.replaceChildren();const i=Number(select.value);for(const t of items[i].category==='capsules'?['Capsules / كبسولات']:items[i].id==='5'?['Moulu fin / مطحون ناعم']:['Grains / حبوب','Moulu / مطحون'])add('option',t,form);for(const t of items[i].category==='capsules'?['10 capsules / ١٠ كبسولات']:['100 g','125 g','250 g','500 g','1 kg'])add('option',t,size)}select.onchange=update;update();
 const b=add('button','Envoyer la demande / إرسال الطلب',f);b.type='submit';
 const status=add('p','',f);status.setAttribute('role','status');
 f.onsubmit=async e=>{e.preventDefault();if(b.disabled||!f.reportValidity())return;b.disabled=true;try{const i=Number(select.value);const r=items[i],caps=r.category==='capsules',format=caps?'capsules':r.id==='5'||form.selectedIndex===1?'ground':'beans';const c=await nvReadProfile(session);if(!c?.full_name||!c?.phone)throw Error('Complétez votre profil / أكمل بيانات ملفك');await window.nvProductRequest([{catalog_id:r.id,format,package:caps?'10 capsules':size.value,quantity:Number(qty.value)}],{name:c.full_name,phone:c.phone,address:c.address||''});await refresh();msg('Demande enregistrée / تم تسجيل الطلب');}catch(e){status.textContent='Erreur / خطأ : '+e.message;}finally{b.disabled=false}};
}
async function requestList(parent,admin){const box=document.createElement('section');if(!admin)box.dataset.nvProductRequests='';parent.append(box);const add=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;box.append(e);return e};add('h3','Demandes produits / طلبات المنتجات');try{const rows=check(await db.from('product_requests_v8').select('*').order('created_at',{ascending:false}).limit(100));if(!rows.length)add('p','Aucune demande / لا توجد طلبات');for(const r of rows){add('p',[new Date(r.created_at).toLocaleString('fr-TN'),r.product,({beans:'Grains / حبوب',ground:'Moulu / مطحون',capsules:'Capsules / كبسولات'})[r.format],r.package,'× '+r.quantity,admin?r.user_id:''].join(' · '));}}catch(e){add('p','Erreur / خطأ : '+e.message)}}


async function coffeeTimeAdmin(root){
 const box=document.createElement('details'); root.prepend(box);
 const add=(tag,text,parent=box)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 add('summary','☕ Coffee Time · Pause café / وقت القهوة');
 add('p','Heure de Tunisie / توقيت تونس (Africa/Tunis)');
 const status=add('p','');status.setAttribute('role','status');
 const test=add('button','Envoyer un test / إرسال إشعار تجريبي');test.type='button';
 test.onclick=async()=>{if(busy)return;busy=true;test.disabled=true;status.textContent='Envoi… / جارٍ الإرسال';try{
 const result=check(await db.rpc('request_coffee_push_test'));
 status.textContent='Test demandé / تم طلب الاختبار · '+result+' — Vérifiez vos notifications / تحقق من الإشعارات';
 }catch(e){status.textContent='Erreur / خطأ : '+e.message;}finally{busy=false;test.disabled=false;}};

 try{
 const rows=check(await db.from('coffee_push_schedule').select('id,send_time,timezone,message_fr,message_ar,enabled').in('id',[1,2]).order('id'));
 if(rows.length!==2)throw Error('Horaires manquants / مواعيد غير موجودة');
 for(const row of rows){
 const f=add('form','');f.style.cssText='border:1px solid #98743b;border-radius:10px;padding:12px;margin:12px 0';
 add('h3',row.id===1?'Matin / صباحاً':'Après-midi / بعد الظهر',f);
 const field=(label,tag)=>add(tag,'',add('label',label,f));
 const time=field('Heure / الوقت','input');time.type='time';time.step='60';time.required=true;time.value=row.send_time.slice(0,5);
 const fr=field('Message français','textarea');fr.lang='fr';fr.dir='ltr';fr.required=true;fr.value=row.message_fr||'';
 const ar=field('الرسالة بالعربية','textarea');ar.lang='ar';ar.dir='rtl';ar.required=true;ar.value=row.message_ar||'';
 for(const e of [fr,ar]){e.rows=3;e.style.cssText='width:100%;box-sizing:border-box;background:#0a0807;color:#f3ead9;border:1px solid #98743b;border-radius:8px;padding:10px;font:inherit';}
 const enabled=field('Actif / مفعّل','input');enabled.type='checkbox';enabled.style.width='auto';enabled.checked=row.enabled;
 const save=add('button','Enregistrer / حفظ',f);save.type='submit';const notice=add('p','',f);notice.setAttribute('role','status');
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;save.disabled=true;notice.textContent='…';try{
 if(!fr.value.trim()||!ar.value.trim())throw Error('Messages requis / الرسائل مطلوبة');
 const saved=check(await db.from('coffee_push_schedule').update({send_time:time.value+':00',message_fr:fr.value.trim(),message_ar:ar.value.trim(),enabled:enabled.checked}).eq('id',row.id).select('id,send_time,message_fr,message_ar,enabled').single());
 time.value=saved.send_time.slice(0,5);fr.value=saved.message_fr;ar.value=saved.message_ar;enabled.checked=saved.enabled;notice.textContent='✓ Enregistré / تم الحفظ';
 }catch(err){notice.textContent='Erreur / خطأ : '+err.message;}finally{busy=false;save.disabled=false;}};
 }
 }catch(e){status.textContent='Erreur / خطأ : '+e.message;}
}


window.nvFinalizeOrderPush=async id=>{try{check(await db.rpc('nuvora_finalize_order_push',{p_order_key:id}));}catch(e){console.warn('Order saved; push not finalized',e.message);}};
function nvAdminPushButton(root){
 const b=nvNode(root,'button','🔔 Activer les notifications / تفعيل الإشعارات');b.type='button';
 b.onclick=async()=>{b.disabled=true;try{
 if(!('Notification' in window)||!('PushManager' in window))throw Error('iPhone: ajouter à l’écran d’accueil');
 if(await Notification.requestPermission()!=='granted')throw Error('Permission refusée');
 await navigator.serviceWorker.register('./sw.js');const r=await navigator.serviceWorker.ready;
 let s=await r.pushManager.getSubscription();if(!s){const res=await fetch('https://qhzlyccjrinwjrhhvpit.supabase.co/functions/v1/coffee-subscribe',{method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable_PgTmKJO13JbvPoohszCyYQ_aITyNAdS'},body:JSON.stringify({action:'key'})});if(!res.ok)throw Error('Push key unavailable');const {publicKey}=await res.json();const k=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(publicKey.length/4)*4,'=')),c=>c.charCodeAt(0));s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});}
 const j=s.toJSON();check(await db.rpc('nuvora_register_admin_push',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth_key:j.keys.auth,p_language:document.documentElement.lang||'fr'}));b.textContent='✓ Notifications activées / تم التفعيل';
 }catch(e){await nvDialog(e.message,true)}finally{b.disabled=false}};
}
async function nvAdminAlerts(root,overview){
 const banner=document.createElement('button');banner.type='button';banner.className='nv-new-alert';banner.setAttribute('aria-live','polite');overview.prepend(banner);let current=[];
 async function openOrder(r){
  if(r?.batch_id){
   const existing=document.querySelector('dialog[data-nv-batch-window]');
   if(existing){if(existing.dataset.nvBatchWindow===String(r.batch_id))return; if(existing.open)return; existing.remove();}
   const add=(parent,tag,value)=>nvNode(parent,tag,value);
   const dialog=document.createElement('dialog');dialog.dataset.nvBatchWindow=String(r.batch_id);dialog.style.cssText='width:min(540px,92vw);max-height:85vh;overflow:auto;padding:22px;border-radius:14px;background:#171717;color:white;border:1px solid #b8944d';document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove());
   const render=async()=>{dialog.replaceChildren();const close=add(dialog,'button','✕');close.onclick=()=>dialog.close();const [drinks,products,clients,catalog]=await Promise.all([nvReadAll('drink_orders','batch_id',[r.batch_id]),nvReadAll('product_requests_v8','batch_id',[r.batch_id]),nvReadAll('customers'),nvReadAll('catalog_overrides')]);const rows=[...drinks.map(x=>({...x,table:'drink_orders'})),...products.map(x=>({...x,table:'product_requests_v8'}))].filter(x=>x.user_id===r.user_id);add(dialog,'h2',clients.find(c=>c.user_id===r.user_id)?.full_name||'Client');add(dialog,'p','Commande / طلب #'+r.batch_id.slice(0,8).toUpperCase());for(const x of rows)add(dialog,'p',(x.product?nvProductDescription(x):nvDrinkDescription(x,catalog))+' · '+nvStatus(x.status));const active=rows.filter(x=>!['picked_up','cancelled','rejected'].includes(x.status));const drinkTotal=active.filter(x=>x.table==='drink_orders').reduce((a,x)=>a+Number(x.total_amount||0),0);if(drinks.length)add(dialog,'p','Boissons: '+nvMoney(drinkTotal));const goods=active.filter(x=>x.table==='product_requests_v8');let input;if(goods.length){add(dialog,'label','Total produits (TND)');input=add(dialog,'input','');input.type='number';input.min='0.001';input.step='0.001';input.style.cssText='display:block;width:100%;padding:12px;background:#222;color:#f4ead2;border:1px solid #b8944d;border-radius:8px';const weights={'100 g':0.1,'125 g':0.125,'250 g':0.25,'500 g':0.5,'1 kg':1};const estimates=goods.map(x=>{const c=catalog.find(c=>String(c.id)===String(x.catalog_id));return c?.category==='coffee'&&c.price!=null&&Number(c.price)>0&&weights[x.package]?Number(c.price)*weights[x.package]*Number(x.quantity):null;});if(estimates.every(x=>x!==null)){input.value=estimates.reduce((a,x)=>a+x,0).toFixed(3);input.readOnly=true;}else add(dialog,'p','Prix à confirmer / السعر للتأكيد');}let balance=null;const linked=await nvReadAll('orders','batch_id',[r.batch_id]);const invoices=linked.length?await nvReadAll('invoices','order_id',linked.map(x=>x.id)):[];if(invoices.length===1){if(input){input.readOnly=true;input.previousElementSibling.hidden=true;input.hidden=true;}const inv=invoices[0];const totals=await nvReadAll('payment_totals','invoice_id',[inv.id],'invoice_id');const t=totals[0];balance=t?Number(t.remaining_amount):null;add(dialog,'p','Total: '+nvMoney(inv.total_amount));if(t?.paid_amount!=null){add(dialog,'p','Payé / المدفوع: '+nvMoney(t.paid_amount));add(dialog,'p','Reste / المتبقي: '+nvMoney(t.remaining_amount));const state=add(dialog,'strong',Number(t.remaining_amount)<=0?'Payé / مدفوع':Number(t.paid_amount)>0?'Partiel / جزئي':'Impayé / غير مدفوع');state.style.color=Number(t.remaining_amount)<=0?'#72d69a':Number(t.paid_amount)>0?'#f4b65c':'#ff8585';}}let saveReceived=null, receivedField=null, busy=false; if((invoices.length===1&&balance!==null&&balance>0||!invoices.length&&active.length&&(goods.length||drinkTotal>0))&&invoices.length<=1){const panel=add(dialog,'section','');panel.style.cssText='display:grid;gap:10px;padding:16px;margin:14px 0;border:1px solid #b8944d;border-radius:12px';add(panel,'label','Nouvelle somme reçue / المبلغ المستلم (TND)');const received=add(panel,'input','');received.type='text';received.inputMode='decimal';received.placeholder='0.000';received.style.cssText='width:100%;padding:12px;background:#222;color:#f4ead2;border:1px solid #b8944d;border-radius:8px';receivedField=received;const pay=add(panel,'button','Enregistrer un paiement / تسجيل دفعة');saveReceived=async()=>{const raw=received.value.trim();if(!/^\d+(?:[.,]\d{1,3})?$/.test(raw)||!(Number(raw.replace(',','.'))>0))throw Error('Montant invalide / مبلغ غير صالح');const n=Number(raw.replace(',','.'));let inv=invoices[0];const amount=goods.length?Number(input.value):0;if(!inv&&n>Math.round((drinkTotal+amount)*1000)/1000)throw Error('Montant supérieur au total / المبلغ أكبر من المجموع');if(!inv){if(goods.length&&!(amount>0))throw Error('Total produits requis');const result=check(await db.rpc('nv_create_batch_invoice',{p_batch_id:r.batch_id,p_product_total:amount}));inv={id:result.invoice_id};}const t=check(await db.from('payment_totals').select('remaining_amount').eq('invoice_id',inv.id).single());const remaining=Number(t.remaining_amount);if(!(remaining>0))throw Error("Déjà payé / مدفوع بالكامل");if(!Number.isFinite(n)||n<=0||n>remaining||Math.abs(n*1000-Math.round(n*1000))>0.00001)throw Error('Montant invalide / مبلغ غير صالح');check(await db.rpc('record_payment',{p_invoice_id:inv.id,p_amount:n,p_note:null}));};pay.onclick=async()=>{if(busy)return;busy=true;pay.disabled=true;try{await saveReceived();await render();const ok=add(dialog,'p','✓ Paiement enregistré / تم تسجيل الدفعة');ok.style.color='#72d69a';if(nvAdminSourcesReload)await nvAdminSourcesReload();}catch(e){add(dialog,'p',e.message);}finally{busy=false;pay.disabled=false;}};}for(const [status,label,allowed] of [['confirmed','Confirmer / تأكيد',['pending']],['ready_for_pickup','Prête / جاهزة',['confirmed','preparing']],['picked_up','Remettre et enregistrer / تسليم وحفظ',['pending','confirmed','preparing','ready_for_pickup']],['cancelled','Annuler / إلغاء',['pending','confirmed','preparing','ready_for_pickup']]]){if(!active.length||!active.every(x=>allowed.includes(x.status)))continue;const b=add(dialog,'button',label);b.onclick=async()=>{if(busy)return;busy=true;b.disabled=true;let paymentSaved=false;try{if(status==='picked_up'){if(saveReceived&&receivedField.value.trim()&&!/^0+(?:[.,]0{1,3})?$/.test(receivedField.value.trim())){await saveReceived();paymentSaved=true;receivedField.value='';}const amount=goods.length?Number(input.value):0;let inv=invoices[0];if(!inv&&(goods.length||drinkTotal>0)){if(goods.length&&!(amount>0))throw Error('Total produits requis');const result=check(await db.rpc('nv_create_batch_invoice',{p_batch_id:r.batch_id,p_product_total:amount}));inv={id:result.invoice_id};}if(active.some(x=>x.table==='drink_orders'&&!x.is_reward)){const t=check(await db.from('payment_totals').select('remaining_amount').eq('invoice_id',inv.id).single());if(Number(t.remaining_amount)>0)throw Error('Régler les boissons avant remise / يجب دفع المشروبات قبل التسليم');}for(const table of ['drink_orders','product_requests_v8']){const ids=active.filter(x=>x.table===table).map(x=>x.id);if(ids.length)check(await db.from(table).update({status}).in('id',ids).select('id'));}}else{if(status==='cancelled'&&!await nvDialog(label+' ?'))return;for(const table of ['drink_orders','product_requests_v8']){const ids=active.filter(x=>x.table===table).map(x=>x.id);if(ids.length)check(await db.from(table).update({status}).in('id',ids).select('id'));}}await render();const ok=add(dialog,'p','✓ Statut enregistré / تم حفظ الحالة');ok.style.color='#72d69a';await poll();if(nvAdminSourcesReload)await nvAdminSourcesReload();}catch(e){const msg=add(dialog,'p',(paymentSaved?'✓ Paiement enregistré. Remise non terminée / تم تسجيل الدفعة. ': '')+e.message);msg.style.color='#ff8585';}finally{busy=false;b.disabled=false;}};}};dialog.showModal();try{await render()}catch(e){add(dialog,'p',e.message)}return;
  }

  root.querySelector('.nv-atabs [data-g="bestellungen"]')?.click();
  const section=root.querySelector(r?.k==='drink'?'.nv-drinks':'.nv-admin-sources');
  if(!section)return;
  section.classList.remove('nv-ahide');
  if(r?.k==='drink'){section.open=true;}else if(nvAdminSourcesReload){await nvAdminSourcesReload();}
  const key=r&&r.k+':'+r.id;
  for(let n=0;n<40;n++){
   const target=key&&Array.from(section.querySelectorAll('[data-nv-order-key]')).find(el=>el.dataset.nvOrderKey===key);
   if(target){target.scrollIntoView({block:'center',behavior:'smooth'});target.style.outline='3px solid #d9b772';setTimeout(()=>target.style.outline='',5000);return;}
   if(!key)break;await new Promise(resolve=>setTimeout(resolve,100));
  }
  section.scrollIntoView({block:'start',behavior:'smooth'});
 }
 banner.onclick=()=>{if(current.length)openOrder(current[0]);};window.nvOpenBatch=openOrder;
 let seen=null,running=false;async function poll(){if(!root.isConnected||running)return;running=true;try{const [p,d,o,c]=await Promise.all(['product_requests_v8','drink_orders','orders','customers'].map(t=>nvReadAll(t)));if(!root.isConnected)return;const links=nvLinkMap(o);const pending=[...p.filter(r=>(r.batch_id?['pending','confirmed','preparing','ready_for_pickup'].includes(r.status):!links.has(nvKey('product',r.id)))).map(r=>({...r,k:'product'})),...d.filter(r=>r.batch_id?['pending','confirmed','preparing','ready_for_pickup'].includes(r.status):r.status==='pending').map(r=>({...r,k:'drink'}))];current=pending.filter((r,i,a)=>!r.batch_id||a.findIndex(x=>x.user_id===r.user_id&&x.batch_id===r.batch_id)===i);const ids=new Set(pending.map(r=>r.k+':'+r.id));const fresh=seen?current.filter(r=>!seen.has(r.k+':'+r.id)):[];banner.textContent='🔔 '+current.length+' · Nouvelles commandes / طلبات جديدة';banner.classList.toggle('has-orders',pending.length>0);if(fresh.length){for(const r of fresh){const notice=document.createElement('button');notice.type='button';notice.className='nv-order-notice';notice.style.cssText='display:block;width:100%;cursor:pointer;text-align:start';notice.textContent='🔔 '+(c.find(x=>String(x.user_id)===String(r.user_id))?.full_name||'Client')+' — '+(r.product||r.drink_id)+' × '+r.quantity+' →';notice.onclick=()=>openOrder(r);overview.prepend(notice);setTimeout(()=>notice.remove(),20000);}if(nvAdminSourcesReload)nvAdminSourcesReload().catch(console.warn);const drinks=root.querySelector('.nv-drinks');if(drinks?.open){drinks.open=false;setTimeout(()=>{if(drinks.isConnected)drinks.open=true},100);}}seen=ids;}catch(e){banner.textContent='⚠ Commandes : '+e.message;}finally{running=false;}}
 const handlePush=async url=>{if(!root.isConnected)return;const u=new URL(url,location.href);if(u.origin!==location.origin)return;const batch=u.searchParams.get('admin_order'),customer=u.searchParams.get('admin_customer');if(!batch||!customer||![batch,customer].every(x=>/^[0-9a-f-]{36}$/i.test(x)))return;await openOrder({batch_id:batch,user_id:customer});};
 const onPush=e=>{if(e.data?.type==='nv-admin-order'&&root.isConnected&&document.visibilityState==='visible')handlePush(e.data.url).catch(console.warn);};navigator.serviceWorker?.addEventListener('message',onPush);
 if(new URL(location.href).searchParams.has('admin_order')){handlePush(location.href).catch(console.warn);const u=new URL(location.href);u.searchParams.delete('admin_order');u.searchParams.delete('admin_customer');history.replaceState(null,'',u);}
 await poll();const timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);navigator.serviceWorker?.removeEventListener('message',onPush);return;}poll()},15000);
}

})();