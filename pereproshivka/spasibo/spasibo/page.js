(() => {
  'use strict';

  // Ничего из адресной строки нельзя использовать как адрес перехода.
  const destinations = window.ANNA_MESSENGERS || {};
  for (const node of document.querySelectorAll('[data-channel]')) {
    const value = destinations[node.dataset.channel]?.trim();
    if (!value) continue;
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      const link = document.createElement('a');
      link.className = node.className;
      link.dataset.channel = node.dataset.channel;
      link.href = url.href;
      link.rel = 'noopener noreferrer';
      link.target = '_blank';
      link.append(...node.childNodes);
      node.replaceWith(link);
    } catch { /* При опечатке кнопка остаётся без адреса. */ }
  }

  const query = new URLSearchParams(location.search);
  const start = query.get('start'), time = query.get('session_time'), ticket = query.get('ticket');
  const demo = document.getElementById('demo');
  if (demo && query.get('demo') === '1') demo.hidden = false;
  if (!['10:00','15:00','19:00'].includes(time) || !['free','vip'].includes(ticket) ||
      !/^20\d{2}-\d\d-\d\d$/.test(start)) return;
  const date = new Date(start + 'T12:00:00Z');
  if (Number.isNaN(+date) || date.toISOString().slice(0,10) !== start) return;
  const last = new Date(+date + (ticket === 'vip' ? 3 : 2) * 86400000);
  const fmt = new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:matchMedia('(max-width: 420px)').matches?'short':'long'});
  const period = (date.getUTCMonth()===last.getUTCMonth() ? date.getUTCDate() : fmt.format(date)) + (date.getUTCMonth()===last.getUTCMonth() ? '–' : ' – ') + fmt.format(last);
  const details = document.getElementById('schedule');
  details.querySelector('span').textContent = period + ' · ' + time + ' мск' + (ticket === 'vip' ? ' · VIP' : '');
  details.hidden = false;
})();
