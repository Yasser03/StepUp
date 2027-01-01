// The app used to live at another address. Browsers keep saved progress per address, so a visit
// to the old one brings the progress here. This runs before anything else reads the save.
(() => {
  const OLD = 'https://kumon-math.onrender.com', NEW = 'https://sullam.onrender.com';
  const NAMES = { kumon_math_state: 'sullam_state', kumon_language: 'sullam_language', block_valley_v1: 'block_valley_v1' };
  const parse = t => { try { return JSON.parse(t) || {}; } catch { return {}; } };
  // How much has been done in a save, so that an older copy never replaces a newer one
  const done = {
    sullam_state: t => parse(t).totalProblems || 0,
    block_valley_v1: t => { const s = parse(t); return Object.values(s.stars || {}).reduce((a, n) => a + n, 0) * 1000 + (s.log?.answers || 0) + (s.coins || 0); },
  };
  if (location.origin === OLD) {
    const bag = {};
    try { for (const k in NAMES) { const v = localStorage.getItem(k); if (v) bag[NAMES[k]] = v; } } catch { /* nothing saved */ }
    const page = location.pathname + (location.hash.startsWith('#move=') ? '' : location.hash);
    window.stop();
    location.replace(`${NEW}${location.pathname}#move=${encodeURIComponent(JSON.stringify({ page, bag }))}`);
    return;
  }
  if (!location.hash.startsWith('#move=')) return;
  let page = location.pathname;
  try {
    const sent = JSON.parse(decodeURIComponent(location.hash.slice(6)));
    if (/^\/(?!\/)/.test(sent.page)) page = sent.page;
    // Only the old address may hand over progress, never a link made by someone else
    if (document.referrer.startsWith(OLD + '/')) {
      for (const [k, v] of Object.entries(sent.bag)) {
        const now = localStorage.getItem(k);
        if (k === 'sullam_language' ? !now : done[k] && (now === null || done[k](v) > done[k](now))) localStorage.setItem(k, v);
      }
    }
  } catch { /* a damaged link: start with what is here */ }
  history.replaceState(null, '', page);
})();
