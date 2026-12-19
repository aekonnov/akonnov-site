(() => {
 'use strict';
 const ru = document.documentElement.lang === 'ru';
 const tr = (a,b) => ru?a:b;
 for(const figure of document.querySelectorAll('[data-compare]')){
   const select = figure.querySelector('select');
   const change=()=> {
     for (const panel of figure.querySelectorAll('[data-group]')) panel.hidden = panel.dataset.group !== select.value;
   };
   select.addEventListener('change',change);
   change();
   select.closest('label').hidden=false;
 }
 const calc = document.querySelector('.re-calc');
 const table = [...calc.querySelectorAll('[data-rate]')];
 const get = name => calc.querySelector('[name="'+name+'"]');
 const nums = [...calc.querySelectorAll('input')];
 const fmt = n=> n.toLocaleString(ru?'ru-RU':'en-US',{maximumFractionDigits:2});
 const money = n=>fmt(n)+' ₽';
 const answer = calc.querySelector('.re-answer');
 // Price scale: 1/10000 RUB. Volumes in hundredths of a million. Preserve fractional costs before rounding.
 const update = () => {
   const valid=nums.every(x=>x.validity.valid);
   const count=k=> Math.round(get(k).valueAsNumber*100);
   const costs=new Map();
   for(const row of table){
     const x = count('in')*Math.round(+row.dataset.in*10000) + count('out')*Math.round(+row.dataset.out*10000);
     costs.set(row.dataset.rate,x);
     row.querySelector('[data-bill]').textContent=valid ? money(Math.round(x/1e6)):'—';
     row.classList.toggle('is-chosen',['one','two'].some(k=>get(k).value===row.dataset.rate));
   }
   const [a,b]=['one','two'].map(key=>{
     const x=costs.get(get(key).value);
     calc.querySelector('[data-cost="'+key+'"]').textContent= valid ? money(x/1e6) : '—';
     return x;
   });
   if(!valid){
     answer.textContent=tr('Проверьте объёмы и ставки. Время и цена часа должны быть больше нуля.','Check the volumes and rates. Time and hourly cost must be positive.');
     return;
   }
   const diff=Math.abs(a-b);
   if(!diff){
     answer.textContent=tr('При этих объёмах расходы на модели одинаковы.','These models cost the same at this volume.');
     return;
   }
   const absChecks= Math.ceil(diff*60/(get('hour').valueAsNumber*get('minutes').valueAsNumber*1e6));
   const cheaper = get(a < b ? 'one' : 'two').selectedOptions[0].textContent;
   const lead=document.createElement('b');
   lead.textContent=tr('Дешевле: ','Lower cost: ')+cheaper+tr('. Разница — ','. Difference: ')+money(diff/1e6)+'.';
   const span=document.createElement('span');
   span.textContent=tr('Число дополнительных проверок, при котором исчезнет экономия: ','Extra checks that would offset the saving: ')+fmt(absChecks)+'.';
   answer.replaceChildren(lead,span);
 };
 calc.addEventListener('input',update);
 calc.addEventListener('change',update);
 calc.querySelector('button').addEventListener('click',()=>{
   for (const x of nums) x.value=x.defaultValue;
   for (const x of calc.querySelectorAll('select')) x.selectedIndex=[...x.options].findIndex(o=>o.defaultSelected);
   update();
 });
 update();
 calc.querySelector('[data-ui]').hidden=false;
 const offer=document.querySelector('[data-outside]');
 const redraw=()=>{
   const all=offer.open;
   document.querySelectorAll('[data-quote]').forEach(x=>x.classList.toggle('is-best',Number(x.dataset.quote)===(all?2:1)));
   offer.querySelector('summary').textContent=all?tr('Оставить только каталог','Show catalogue only'):tr('Добавить предложение из почты','Include the emailed quote');
   document.querySelector('.re-pick').textContent=all?tr('С учётом письма выигрывает В. Заказ — 300 000 ₽, на 10 000 ₽ дешевле.','C wins with the email included. Total: ₽300,000, a saving of ₽10,000.'):tr('В каталоге выигрывает Б. Заказ — 310 000 ₽.','B wins in the catalogue. Order total: ₽310,000.');
 };
 offer.addEventListener('toggle',redraw);
 redraw();
})();
