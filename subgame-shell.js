/* game007.top 子游戏通用轻壳层（赛车 / 小丑牌 / 猜歌词 / 每日填字 通用）
 * 在任意子游戏 HTML </body> 前引入：<script src="/subgame-shell.js" defer></script>
 */
(() => {
  'use strict';

  const LAST_KEY = 'game007_last_played_v1';
  const RECORDS_KEY = 'game007_best_records_v1';
  const DAILY_KEY = 'game007_daily_crossword_v1';

  const MAP = [
    { match: 'racing', id: 'racing', recordKey: 'racing', title: '赛车游戏', url: 'games/racing/' },
    { match: 'balatro', id: 'balatro', recordKey: 'balatro', title: '小丑牌', url: 'games/balatro/' },
    { match: 'guess-song', id: 'music', recordKey: 'guessSong', title: '猜歌词 · 猜歌名', url: 'games/guess-song/' },
    { match: 'crossword', id: 'crossword', recordKey: 'crossword', title: '每日填字', url: 'games/crossword/' }
  ];

  const path = location.pathname || '';
  const current = MAP.find((g) => path.includes(g.match));

  if (current) {
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify({
        id: current.id,
        title: current.title,
        url: current.url,
        ts: Date.now()
      }));
    } catch (_) {}
  }

  // 暴露给各子游戏调用的统一战绩与分享 API
  window.Game007 = {
    saveRecord(recordKey, text) {
      try {
        const key = recordKey || (current && current.recordKey);
        if (!key || !text) return;
        const raw = localStorage.getItem(RECORDS_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        obj[key] = String(text);
        localStorage.setItem(RECORDS_KEY, JSON.stringify(obj));
      } catch (_) {}
    },
    markDailyCrosswordDone() {
      try {
        const shifted = new Date(Date.now() - 7 * 3600 * 1000);
        const today = `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}-${String(shifted.getDate()).padStart(2, '0')}`;
        const prev = JSON.parse(localStorage.getItem(DAILY_KEY) || '{}');
        if (prev.lastDoneDate === today) return;
        const yestDate = new Date(shifted.getTime() - 86400 * 1000);
        const yest = `${yestDate.getFullYear()}-${String(yestDate.getMonth() + 1).padStart(2, '0')}-${String(yestDate.getDate()).padStart(2, '0')}`;
        const streak = prev.lastDoneDate === yest ? (Number(prev.streak || 0) + 1) : 1;
        localStorage.setItem(DAILY_KEY, JSON.stringify({ lastDoneDate: today, streak }));
      } catch (_) {}
    },
    copyShare(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;left:-9999px;';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
      return Promise.resolve();
    }
  };
})();
