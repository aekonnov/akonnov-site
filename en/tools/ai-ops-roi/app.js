const button = document.querySelector('.menu-button');
const nav = document.querySelector('.site-header nav');
const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');
const strings = isEnglish ? {
  menu: 'Menu', closeMenu: 'Close', analyticsLabel: 'Analytics settings',
  analyticsText: 'We use Yandex Metrica only with your consent to understand site traffic and improve the website.',
  learnMore: 'Learn more', acceptAnalytics: 'Allow analytics', necessaryOnly: 'Necessary only',
  privacyPath: '/en/privacy/', verifyAntispam: 'Please complete the anti-spam check.',
  topicLabel: 'Subject', reviewTopic: 'Business process review before adopting AI',
  describeTask: 'Please describe the task as well as the subject.',
  topicAndMessageTooLong: 'Please keep the whole enquiry within 4,000 characters, including the subject and any estimate.',
  sending: 'Sending…', sendFailed: 'Could not send your enquiry.',
  sent: 'Your enquiry has been sent. Thank you!',
  sendFailedEmail: 'Could not send your enquiry. Please email admin@akonnov.ru.'
} : {
  menu: 'Меню', closeMenu: 'Закрыть', analyticsLabel: 'Настройки аналитики',
  analyticsText: 'Мы используем Яндекс Метрику только с вашего согласия, чтобы понимать посещаемость и улучшать сайт.',
  learnMore: 'Подробнее', acceptAnalytics: 'Разрешить аналитику', necessaryOnly: 'Только необходимые',
  privacyPath: '/privacy/', verifyAntispam: 'Подтвердите антиспам-проверку.',
  topicLabel: 'Тема обращения', reviewTopic: 'Разбор процесса перед внедрением ИИ',
  describeTask: 'Опишите задачу, одной темы недостаточно.',
  topicAndMessageTooLong: 'Сократите текст заявки. Вместе с темой и расчётом в ней может быть до 4 000 знаков.',
  sending: 'Отправляем…', sendFailed: 'Не удалось отправить заявку.',
  sent: 'Заявка отправлена. Спасибо!',
  sendFailedEmail: 'Не удалось отправить заявку. Напишите на admin@akonnov.ru.'
};

const focusableSelector = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';

const closeMenu = (restoreFocus = false) => {
  if (!button || !nav) return;
  const wasOpen = nav.classList.contains('open');
  nav.classList.remove('open');
  button.setAttribute('aria-expanded', 'false');
  button.textContent = strings.menu;
  if (restoreFocus && wasOpen) button.focus();
};

if (button && nav) {
  button.setAttribute('aria-controls', nav.id || 'site-navigation');
  if (!nav.id) nav.id = 'site-navigation';
  button.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? strings.closeMenu : strings.menu;
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a[href]')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu(true);
    if (event.key === 'Tab' && nav.classList.contains('open')) {
      const items = [button, ...nav.querySelectorAll(focusableSelector)];
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !button.contains(event.target)) closeMenu();
  });
}

document.querySelectorAll('[data-current-year]').forEach(node => {
  node.textContent = String(new Date().getFullYear());
});
// Preset values match the original three examples. No network or storage calls.
(() => {
'use strict';
const en=document.documentElement.lang==='en';
const lang=(ru,eng)=>en?eng:ru;
const loc=en?'en-US':'ru-RU';
const n=(x,d=0)=>x.toLocaleString(loc,{minimumFractionDigits:d,maximumFractionDigits:d});
const cents=x=>Math.round((Math.abs(x)+Number.EPSILON)*100)*Math.sign(x);
const money=x=>{
 const c=cents(x),amount=n(Math.abs(c)/100,c%100===0?0:2);
 return (c<0?'−':'')+(en?'$'+amount:amount+' $');
};
const el=id=>document.getElementById(id);
const defs=[
 ['hardwareCost','Стоимость оборудования','Hardware purchase price','$'],
 ['resaleValue','Продажа в конце срока','Resale at the end of the period','$'],
 ['depreciationMonths','Срок использования','Time in service',lang('мес.','months'),1,1200,1],
 ['powerWatts','Средняя мощность под нагрузкой','Average power under load',lang('Вт','W')],
 ['electricityKwh','Тариф на электричество','Electricity price',lang('$/кВт·ч','$/kWh')],
 ['utilizationHours','Работа за сутки','Daily use',lang('ч/день','h/day'),0,24],
 ['maintenanceHours','Время на обслуживание','Monthly support time',lang('ч/мес.','h/month')],
 ['operatorRate','Стоимость часа специалиста','Hourly support cost',lang('$/ч','$/h')],
 ['monthlyTokens','Объём запросов и ответов в месяц','Monthly input and output',lang('млн токенов','million tokens')],
 ['apiCostPerM','Средняя цена миллиона токенов','Blended price per million tokens','$'],
 ['cloudGpuMonthly','Аренда GPU в облачном варианте','GPU rental in the cloud option',lang('$/мес.','$/month')],
 ['productivityMultiplier','Коэффициент эффективности облака','Cloud efficiency factor','×',0.01]
];
const presets = {
  conservative: { hardwareCost:22000,resaleValue:4500,depreciationMonths:30,powerWatts:1500,electricityKwh:0.22,utilizationHours:4,maintenanceHours:7,operatorRate:95,monthlyTokens:350,apiCostPerM:1.4,cloudGpuMonthly:150,productivityMultiplier:1.05 },
  balanced: { hardwareCost:18000,resaleValue:5000,depreciationMonths:36,powerWatts:1200,electricityKwh:0.18,utilizationHours:8,maintenanceHours:4,operatorRate:75,monthlyTokens:900,apiCostPerM:1.6,cloudGpuMonthly:250,productivityMultiplier:1.15 },
  aggressive: { hardwareCost:24000,resaleValue:6500,depreciationMonths:36,powerWatts:1400,electricityKwh:0.18,utilizationHours:18,maintenanceHours:6,operatorRate:90,monthlyTokens:2600,apiCostPerM:1.8,cloudGpuMonthly:600,productivityMultiplier:1.25 }
};
function economics(v){
 const months=v.depreciationMonths;
 const power=v.powerWatts/1000*v.utilizationHours*30*v.electricityKwh;
 const support=v.maintenanceHours*v.operatorRate;
 const cloud=(v.monthlyTokens*v.apiCostPerM+v.cloudGpuMonthly)/v.productivityMultiplier;
 const depreciation=(v.hardwareCost-v.resaleValue)/months;
 const unit=power+support+depreciation;
 const saving=cloud-power-support;
 const delta=(cents(cloud*months)-cents(unit*months))/100;
 const time=v.hardwareCost===0?0:saving>0?v.hardwareCost/saving:Infinity;
 return {months,power,support,cloud,depreciation,unit,saving,delta,time};
}
function render(){
 const v=Object.fromEntries(defs.map(([id])=>[id,el(id).valueAsNumber]));
 const resale=el('resaleValue');
 resale.setCustomValidity(v.resaleValue>v.hardwareCost?lang('Цена продажи выше цены покупки.','Resale cannot exceed the purchase price.'):'');
 const wrong=defs.find(([id])=>!el(id).validity.valid);
 const report=el('report'),download=el('download');
 download.disabled=!!wrong;
 if(wrong){
  el('recommendation').textContent=lang('Проверьте поле «','Please check “')+wrong[en?2:1]+lang('»: ','”: ')+el(wrong[0]).validationMessage;
  for(const id of ['metrics','breakdown','risks','chart'])el(id).replaceChildren();
  report.value='';return;
 }
 const r=economics(v);
 const pay=v.hardwareCost===0?lang('Нет вложений','No outlay')
  :r.saving<=0?lang('Не окупится','No payback')
  :r.time>r.months?lang('Дольше срока использования','Beyond the service life')
  :r.time<.05?lang('Менее 0,1 мес.','Under 0.1 mo'):n(r.time,1)+lang(' мес.',' mo');
 const horizon=lang('За '+n(r.months)+' мес. ','Over '+n(r.months)+(r.months===1?' month, ':' months, '));
 const verdict=horizon+(r.delta===0?lang('затраты одинаковы','costs are equal'):(r.delta>0?lang('покупка дешевле на ','ownership costs less by '):lang('облако дешевле на ','the cloud costs less by '))+money(Math.abs(r.delta)));
 const ratio=lang('С учётом продажи в конце срока.','Includes resale at the end of the period.');
 el('recommendation').innerHTML='<h2>'+verdict+'</h2><p>'+ratio+'</p>';
 const notes=[v.hardwareCost===0?lang('Первоначальных затрат на оборудование нет. Сравниваем только текущие расходы.','There is no upfront hardware cost. Only running costs matter here.')
  :r.saving<=0?lang('Электричество и обслуживание сервера стоят не меньше, чем облако. Покупка за счёт экономии не окупится.','Power and support cost at least as much as the cloud. There are no monthly savings to cover the purchase price.')
  :lang('Чтобы узнать срок окупаемости, делим цену покупки на ежемесячную экономию. Деньги от будущей продажи сюда не входят.','Payback is the purchase price divided by monthly operating savings. It excludes any proceeds from resale.'),
 lang('Если облачная подписка останется, её нельзя целиком считать экономией.','Exclude any subscription you would keep after buying the computer.'),
 lang('Тарифы и объём работы постоянны. В месяце 30 дней. Проценты по кредиту, налоги и стоимость денег во времени не учитываются.','Constant workload and prices, 30 days per month. No financing, tax or discounting.')];
 const totals=[[lang('Свой сервер','Own server'),r.unit*r.months],[lang('Облако','Cloud'),r.cloud*r.months]];
 const ceiling=Math.max(...totals.map(t=>t[1]),.01);
 el('chart').innerHTML=totals.map(([title,cost])=>'<p>'+title+' <b>'+money(cost)+'</b></p><div class="track"><i style="width:'+100*cost/ceiling+'%"></i></div>').join('');
 const metrics=[[lang('Сервер в месяц','Server per month'),money(r.unit)],[lang('Облако в месяц','Cloud per month'),money(r.cloud)],[lang('Экономия в месяц без учёта покупки¹','Monthly operating savings¹'),money(r.saving)],[lang('Окупаемость без продажи','Payback before resale'),pay]];
 const rows=[[lang('Стоимость оборудования за вычетом продажи, в месяц','Purchase less resale, per month'),r.depreciation],[lang('Энергия в месяц','Power per month'),r.power],[lang('Обслуживание в месяц','Support per month'),r.support],[lang('Разница за месяц с учётом оборудования','Monthly difference including hardware'),r.cloud-r.unit]];
 el('metrics').innerHTML=metrics.map(([k,a])=>'<div class="metric"><span>'+k+'</span><strong>'+a+'</strong></div>').join('');
 el('breakdown').innerHTML=rows.map(([k,a])=>'<tr><td>'+k+'</td><td>'+money(a)+'</td></tr>').join('');
 el('risks').innerHTML=notes.map(k=>'<li>'+k+'</li>').join('');
 report.value=[document.querySelector('h1').textContent,verdict,ratio,'',...totals.map(([k,a])=>k+': '+money(a)),...metrics.map(([k,a])=>k+': '+a),...rows.map(([k,a])=>k+': '+money(a)),'',el('math-note').textContent,...notes,'',el('cloud-note').textContent,...defs.map(([id,ru,eng,u])=>lang(ru,eng)+': '+v[id].toLocaleString(loc,{useGrouping:false,maximumSignificantDigits:17})+' '+(u==='months'&&v[id]===1?'month':u))].join('\n');
}
const presetsUI=[...document.querySelectorAll('[data-preset]')];
function choose(key){
 for(const b of presetsUI){
   const on=key===b.dataset.preset;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
 }
 if(key){for(const [id] of defs)el(id).value=presets[key][id];render()}
}
el('inputGrid').innerHTML=defs.map(([id,ru,eng,u,min=0,max=1e12,step='any'])=>
 '<label for="'+id+'">'+lang(ru,eng)+'<input id="'+id+'" type="number" step="'+step+'" min="'+min+'" max="'+max+'" required><span>'+u+'</span></label>').join('');
el('inputs').addEventListener('submit',e=>e.preventDefault());
el('inputs').addEventListener('input',()=>{choose(null);render()});
presetsUI.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.preset)));
el('download').addEventListener('click',()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([el('report').value],{type:'text/plain;charset=utf-8'}));
 a.download='ai_ops_roi_decision_report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
choose('balanced');
})();
