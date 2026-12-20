// Optional hand-off from the hardware calculator. Never send fields to an API here.
(() => {
  const form = document.getElementById('hw-form');
  const box = document.getElementById('hw-attach');
  const link = document.getElementById('hw-discuss');
  const hint = document.getElementById('hw-attach-hint');
  const total = document.getElementById('hw-total');
  const field = name => form.elements.namedItem(name);
  const lang = document.documentElement.lang;
  const t = (ru, en) => lang === 'en' ? en : ru;
  const original = hint.textContent;
  if (!total.textContent) return;
  box.parentElement.hidden = false;
  const display = name => field(name).selectedOptions[0].textContent;
  const number = name => new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU').format(Number(field(name).value));
  const summary = () => {
    const lines = [
      display('preset'),
      t('Контекст: ', 'Context: ') + number('context') + t(' токенов', ' tokens'),
      t('Бюджет: ', 'Budget: ') + number('budget') + ' USD'
    ];
    const split = document.getElementById('hw-engineer').hidden;
    if (split) lines.push(t('Объёмы видеопамяти и ОЗУ зависят от конфигурации.', 'GPU and system memory requirements vary by setup.'));
    else lines.push(total.textContent);
    if (!split && !document.getElementById('hw-overrides').disabled) {
      const gb = t(' ГБ', ' GB');
      lines.push(t('Одновременных запросов: ', 'Concurrent requests: ') + field('sessions').value);
      lines.push(t('Веса: ', 'Weights: ') + field('weights').value + gb +
        t(' · резерв: ', ' · reserve: ') + field('reserve').value + gb);
      if (field('kv').value) lines.push(t('Кеш: ', 'Cache: ') + field('kv').value + t(' КБ/токен', ' KB/token'));
      if (field('owned').value) lines.push(t('Доступная память: ', 'Available memory: ') + field('owned').value + gb);
      if (field('backend').value !== 'any') lines.push(display('backend'));
    }
    return lines.join('\n');
  };
  const cancel = () => {
    box.checked = false;
    hint.textContent = original;
  };
  box.addEventListener('change', () => { hint.textContent = original; });
  form.addEventListener('reset', cancel);
  window.addEventListener('pageshow', cancel);
  link.addEventListener('click', event => {
    if (!box.checked || event.defaultPrevented) return;
    event.preventDefault();
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      hint.textContent = t('Чтобы перенести расчёт, откройте форму в этой вкладке.', 'Open the form in this tab to include the estimate.');
      return;
    }
    if (!form.reportValidity() || !total.textContent) return;
    const url = new URL(link.href);
    const key = 'akonnov:hardware-draft:v1';
    try {
      sessionStorage.setItem(key, JSON.stringify({lang, expires: Date.now() + 120000, text: summary()}));
    } catch {
      box.checked = false;
      hint.textContent = t('Браузер не перенёс расчёт. Можно открыть форму без него.', 'This browser could not copy the estimate. You can continue without it.');
      return;
    }
    url.searchParams.set('calc', '1');
    location.assign(url.href);
  });
})();
