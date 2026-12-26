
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
