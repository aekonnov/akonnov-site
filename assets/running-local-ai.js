(() => {
  const page = document.querySelector('.ll-guide');
  if (!page) return;
  const ru = document.documentElement.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const format = new Intl.NumberFormat(ru?'ru-RU':'en-US',{maximumFractionDigits:0});
  const money = n => ru ? format.format(n)+' ₽' : '₽'+format.format(n);
  const mark = (buttons,i) => buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));

  // Every dataset and each machine remain readable without JavaScript.
  for (const chart of page.querySelectorAll('[data-chart]')) {
    const group = chart.querySelector('.ll-switch');
    const buttons = [...group.querySelectorAll('button')];
    const series = [...chart.querySelectorAll('.ll-series')];
    function choose(i) {
      mark(buttons,i);
      series.forEach((el,j)=>{el.hidden=i!==j});
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
    choose(0);
    group.hidden=false;
  }
  const jump = hash => {
    if (!hash?.startsWith('#machine-')) return;
    const card = document.getElementById(hash.slice(1));
    if (card?.matches('details.ll-machine')) card.open = true;
  };
  page.querySelectorAll('a[href^="#machine-"]').forEach(a=>{
    a.addEventListener('click',()=>jump(a.getAttribute('href')));
    const key=a.getAttribute('href').slice(9);
    const item=document.getElementById('node-'+key);
    if(!item) return;
    for (const name of ['focus','pointerenter']) a.addEventListener(name,()=>item.classList.add('ll-lit'));
    for (const name of ['blur','pointerleave']) a.addEventListener(name,()=>item.classList.remove('ll-lit'));
  });
  window.addEventListener('hashchange',()=>jump(location.hash));
  jump(location.hash);

  const calc = page.querySelector('.ll-calc');
  const controls = calc.querySelector('[data-inputs]');
  const fields = [...calc.querySelectorAll('input')];
  const options = [...calc.querySelectorAll('.ll-switch button')];
  const title = calc.querySelector('.ll-result strong');
  const explain = calc.querySelector('.ll-result p');
  const saving = calc.querySelector('[name=saving]');
  function update() {
    const values = {};
    let invalid;
    for(const input of fields) {
      const bad = !input.validity.valid || !Number.isFinite(input.valueAsNumber);
      input.setAttribute('aria-invalid', String(bad));
      if(bad && !invalid) invalid=input;
      values[input.name]=input.valueAsNumber;
    }
    const {hardware,saving,power,hours,tariff,support}=values;
    mark(options,[12000,6000].indexOf(saving));
    if(invalid) {
      title.textContent=t('Проверьте значение','Check the value')+': '+invalid.labels[0].textContent.trim();
      explain.textContent=t('Допустимый диапазон: ','Allowed range: ')+format.format(invalid.min)+' – '+format.format(invalid.max)+'.';
      return;
    }
    const energy=power*hours*tariff/1000;
    const local=hardware+36*(energy+support);
    const cloud=36*saving, net=saving-support-energy;
    const difference=Math.round(cloud-local);
    const threshold=Math.ceil(local/36-1e-10);
    const months=net>0 ? Math.ceil(hardware/net-1e-10) : 0;
    title.textContent=difference>0 ? t('За три года покупка дешевле на ','Buying saves ')+money(difference)+t('',' over three years')
      : difference<0 ? t('За три года облако дешевле на ','Cloud saves ')+money(-difference)+t('',' over three years')
      : Math.abs(cloud-local)<1e-7 ? t('За три года расходы одинаковы','The costs are equal over three years')
      : t('За три года разница меньше рубля','The three-year difference is less than ₽1');
    const payback=hardware===0 ? t('Без начальных затрат.','No upfront cost.')
      : net<=0 ? t('При таких расходах покупка не окупится.','Running costs leave no savings to repay the purchase.')
      : t('Месяц окупаемости: ','Break-even month: ')+format.format(months)+'.';
    explain.textContent=t('Покупка и эксплуатация: ','Equipment and running costs: ')+money(local)
      +t('. Из них электричество: ','. Of that, electricity costs ')+money(energy*36)
      +t('. Расходы на облако, которые отпадут: ','. Avoided cloud spending: ')+money(cloud)+'. '+payback
      +t(' Минимальная экономия на облаке для окупаемости за три года (в целых рублях): ',' Minimum monthly cloud savings to break even in three years (whole roubles): ')+money(threshold)+t(' в месяц.','.');
  }
  fields.forEach(input=>input.addEventListener('input',update));
  options.forEach((button,i)=>button.addEventListener('click',()=>{
    saving.value=i===0?'12000':'6000';update();
  }));
  calc.querySelector('.ll-reset').addEventListener('click',()=>{
    for(const input of fields) input.value=input.defaultValue;
    update();
  });
  update();
  controls.hidden=false;
})();
