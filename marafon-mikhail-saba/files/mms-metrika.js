// Yandex Metrika goals for the Mikhail Saba marathon pages (counter 96163827).
(function () {
  var ID = 96163827;
  function goal(name, params) {
    try {
      if (!window.ym) return;
      window.ym(ID, 'reachGoal', name, params || {});
      // Visit params are stored even before the goals exist in the counter.
      var v = {}; v[name] = params || {};
      window.ym(ID, 'params', {mms: v});
    } catch (e) {}
  }
  var slug = location.pathname.replace(/^\/marafon-mikhail-saba\/?/, '').replace(/\/$/, '') || 'main';
  var q = new URLSearchParams(location.search);

  // Landing on a page of the funnel.
  if (/^spasibo/.test(slug)) goal('mms_thanks', {page: slug});
  if (slug === 'main' && q.get('done')) goal('mms_thanks', {page: 'main-' + q.get('done')});
  if (/^(dengi-x2|schastlivye-otnosheniya|znaki-realnosti|put-dushi|audiopraktiki)$/.test(slug)) goal('mms_bonus_open', {page: slug});

  // Clicks: tariff buttons and outgoing links.
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-tier], a[href]');
    if (!el) return;
    if (el.hasAttribute('data-tier')) { goal('mms_tariff_click', {tier: el.getAttribute('data-tier'), page: slug}); return; }
    var h = el.href || '';
    if (/tlgrm\?bot=/.test(h)) goal('mms_bot_tg', {page: slug});
    else if (/max\.ru\//.test(h)) goal('mms_bot_max', {page: slug});
    else if (/t\.me\/\+VOlGA/.test(h)) goal('mms_vip_chat', {page: slug});
    else if (/t\.me\//.test(h)) goal('mms_tg_link', {page: slug, href: h});
    else if (/doctor-saba\.com\/(sales|pl\/lite)/.test(h)) goal('mms_pay_click', {page: slug});
  }, true);

  // Registration form: the page posts a hidden form to GetCourse.
  var tiers = {'2266649567': 'open', '2266649611': 'three', '2266649625': 'vip'};
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.tagName === 'FORM' && /process-html\?id=/.test(n.action || '')) {
          var id = (n.action.match(/id=(\d+)/) || [])[1];
          goal('mms_form_submit', {tier: tiers[id] || id, page: slug});
        }
      });
    });
  }).observe(document.documentElement, {childList: true, subtree: true});
})();
