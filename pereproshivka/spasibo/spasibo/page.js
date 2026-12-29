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
  // The school returns here only after a VIP payment (Evgeny, 29.12.2026, msg 24728): from the site the bot is still ahead, from the cabinet everything is open already.
  if (ticket === 'vip' && !start) {
    const inside = query.get('from') === 'kabinet', $ = q => document.querySelector(q), N = '\u00a0';
    document.title = 'VIP-билет оплачен · Перепрошивка личности · Анна Саба';
    const h = document.querySelectorAll('h1 span');
    h[0].textContent = 'ВАШ VIP\u2011БИЛЕТ'; h[1].textContent = 'ОПЛАЧЕН';
    if (inside) {
      $('#last-step').textContent = 'Оплата прошла'; $('.phase strong').textContent = '100%'; $('.track span').style.width = '100%'; $('.track').setAttribute('aria-valuenow', '100');
      $('#choose').textContent = 'VIP\u2011билет уже открыт в' + N + 'вашем личном' + N + 'кабинете.';
      $('.access').textContent = 'В' + N + 'нём появились 4\u2011й эфир, записи, персональный разбор и' + N + '6' + N + 'аудиопрактик.';
      const a = document.createElement('a'); a.className = 'go-cabinet'; a.href = 'https://doctor-saba.com/pereproshivka-kabinet'; a.textContent = 'ПЕРЕЙТИ В ЛИЧНЫЙ КАБИНЕТ';
      $('.channels').replaceWith(a);
    }
    const care = document.createElement('section'); care.className = 'care';
    care.innerHTML = '<h2>С&nbsp;вами скоро свяжется отдел&nbsp;заботы</h2><p>Мы ответим на&nbsp;ваши вопросы и&nbsp;поможем выбрать время персонального&nbsp;разбора. Если удобно, напишите нам&nbsp;сами.</p><a href="https://t.me/team_dr_saba" target="_blank" rel="noopener noreferrer">НАПИСАТЬ В&nbsp;ОТДЕЛ&nbsp;ЗАБОТЫ</a>';
    $('.choice').after(care);
    return;
  }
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
