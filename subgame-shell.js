(() => {
  'use strict';
  const LAST_KEY = 'game007_last_played_v1', RECORDS_KEY = 'game007_best_records_v1', DAILY_KEY = 'game007_daily_crossword_v1';
  const MAP = [
    { match: 'racing', id: 'racing', recordKey: 'racing', title: '赛车游戏', url: 'games/racing/' },
    { match: 'balatro', id: 'balatro', recordKey: 'balatro', title: '小丑牌', url: 'games/balatro/' },
    { match: 'guess-song', id: 'music', recordKey: 'guessSong', title: '猜歌词 · 猜歌名', url: 'games/guess-song/' },
    { match: 'crossword', id: 'crossword', recordKey: 'crossword', title: '每日填字', url: 'games/crossword/' }
  ];
  const cur = MAP.find((g) => (location.pathname || '').includes(g.match));
  if (cur) try { localStorage.setItem(LAST_KEY, JSON.stringify({ id: cur.id, title: cur.title, url: cur.url, ts: Date.now() })); } catch (_) {}
  function mountBack() {
    if (document.getElementById('btn-title-home') || document.getElementById('g007-back-home')) return;
    const a = document.createElement('a'); a.id = 'g007-back-home'; a.href = '/'; a.textContent = '← 游戏角落';
    a.style.cssText = 'position:fixed;top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));z-index:9999;padding:6px 11px;border-radius:999px;background:rgba(20,26,30,.82);border:1.5px solid rgba(255,255,255,.24);color:#fff;font-size:12px;font-weight:800;text-decoration:none;backdrop-filter:blur(6px)';
    document.body.appendChild(a);
  }
  window.Game007 = {
    saveRecord(k, t) {
      try {
        const key = k || (cur && cur.recordKey); if (!key || !t) return;
        const o = JSON.parse(localStorage.getItem(RECORDS_KEY) || '{}'); o[key] = String(t);
        localStorage.setItem(RECORDS_KEY, JSON.stringify(o));
      } catch (_) {}
    },
    markDailyCrosswordDone() {
      try {
        const s = new Date(Date.now() - 7 * 3600 * 1000);
        const today = `${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,'0')}-${String(s.getDate()).padStart(2,'0')}`;
        const prev = JSON.parse(localStorage.getItem(DAILY_KEY) || '{}');
        if (prev.lastDoneDate === today) return;
        const y = new Date(s.getTime() - 86400000);
        const yStr = `${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,'0')}-${String(y.getDate()).padStart(2,'0')}`;
        localStorage.setItem(DAILY_KEY, JSON.stringify({ lastDoneDate: today, streak: prev.lastDoneDate === yStr ? Number(prev.streak || 0) + 1 : 1 }));
      } catch (_) {}
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBack);
  else mountBack();
})();
