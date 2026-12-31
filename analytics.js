// Basic consent mode. No Google script or measurement request before opt-in.
(() => {
  if (document.getElementById('analyticsOptions')) return;
  const key = 'knAnalyticsV1';
  const menu = document.getElementById('commandMenu');
  const options = document.createElement('button');
  options.id = 'analyticsOptions';
  options.textContent = 'Analytics settings';
  (menu || document.querySelector('main')).append(options);
  const panel = document.createElement('aside');
  panel.id = 'analyticsChoice';
  panel.setAttribute('aria-label', 'Analytics settings');
  panel.innerHTML = `
    <strong>Optional analytics</strong>
    <p>With your permission, Google Analytics uses cookies to measure visits, traffic sources and engagement. Change your choice in ${menu ? 'Menu → Analytics settings' : 'Analytics settings'}.</p>
    <div><button id="analyticsNo">Decline</button><button id="analyticsYes">Allow analytics</button></div>`;
  document.body.append(panel);
  const no = panel.querySelector('#analyticsNo');
  const yes = panel.querySelector('#analyticsYes');
  const privateMode = navigator.globalPrivacyControl === true;
  if (privateMode) {
    panel.querySelector('p').textContent = 'Analytics is off because your browser sends Global Privacy Control.';
    yes.hidden = true;
    no.textContent = 'Close';
  }
  const layer = window.dataLayer = window.dataLayer || [];
  function gtag(){ layer.push(arguments); }
  window.gtag = window.gtag || gtag;
  const denied = {analytics_storage:'denied', ad_storage:'denied',
    ad_user_data:'denied', ad_personalization:'denied'};
  gtag('consent', 'default', denied);
  gtag('set', {allow_google_signals:false, allow_ad_personalization_signals:false});
  let active = false;
  function apply(value) {
    const allowed = !privateMode && value === 'yes';
    panel.hidden = privateMode || allowed || value === 'no';
    if (!allowed) {
      window['ga-disable-G-33GJM90VNM'] = true;
      if (active) gtag('consent', 'update', denied);
      let cookies = '';
      try { cookies = document.cookie; } catch {}
      for (const item of cookies.split(';')) {
        const name = item.trim().split('=')[0];
        if (!/^_ga(?:_|$)/.test(name)) continue;
        for (const domain of ['', '; Domain=' + location.hostname]) {
          try { document.cookie = name + '=; Max-Age=0; Path=/' + domain; } catch {}
        }
      }
      // Remove installed third-party listeners, including automatic engagement events.
      if (active) location.reload();
      return;
    }
    if (active) return;
    active = true;
    window['ga-disable-G-33GJM90VNM'] = false;
    gtag('consent', 'update', {analytics_storage:'granted'});
    gtag('js', new Date());
    // The published container owns GA4 configuration and the single page_view.
    layer.push({'gtm.start': Date.now(), event:'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.fetchPriority = 'low';
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MFL9WB98';
    document.head.append(script);
  }
  function choose(value) {
    try { localStorage.setItem(key, value); } catch {}
    apply(value);
  }
  options.onclick = () => {
    menu?.close();
    panel.hidden = false;
    no.textContent = privateMode ? 'Close' : active ? 'Withdraw consent' : 'Decline';
    no.focus({preventScroll:true});
  };
  no.onclick = () => choose('no');
  yes.onclick = () => choose('yes');
  function sync() {
    let value;
    try { value = localStorage.getItem(key); } catch {}
    apply(value);
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
