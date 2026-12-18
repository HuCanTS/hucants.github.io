(() => {
  'use strict';
  const LAST_KEY = 'game007_last_played_v1';
  const DAILY_KEY = 'game007_daily_crossword_v1';
  const RECORDS_KEY = 'game007_best_records_v1';
  const GAME_META = [
    { id: 'racing', title: '赛车游戏', url: 'games/racing/' },
    { id: 'balatro', title: '小丑牌', url: 'games/balatro/' },
    { id: 'music', title: '猜歌词 · 猜歌名', url: 'games/guess-song/' },
    { id: 'crossword', title: '每日填字', url: 'games/crossword/' }
  ];
  function getTodayStr() {
    const s = new Date(Date.now() - 7 * 3600 * 1000);
    return `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`;
  }
  function isDailyDone() {
    try { return JSON.parse(localStorage.getItem(DAILY_KEY) || '{}').lastDoneDate === getTodayStr(); } catch (_) { return false; }
  }
  function getDailyStreak() {
    try { return Number(JSON.parse(localStorage.getItem(DAILY_KEY) || '{}').streak || 0); } catch (_) { return 0; }
  }
  function exportSaveCode() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) dump[k] = localStorage.getItem(k);
    }
    return btoa(unescape(encodeURIComponent(JSON.stringify(dump))));
  }
  function boot() {
    const st = document.createElement('style');
    st.textContent = `
      body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif}
      .hero-cta{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
      .g007-cta{display:inline-flex;align-items:center;gap:6px;padding:12px 18px;border-radius:999px;font-weight:800;font-size:14px;text-decoration:none;cursor:pointer;border:2px solid transparent}
      .g007-resume{background:#1d2427;color:#fff;box-shadow:0 6px 16px rgba(0,0,0,.18)}
      .g007-daily{background:#fff6db;color:#8c5a00;border-color:#f0c24b}
      .g007-install{background:#e6f7ef;color:#166b48;border-color:#62c99d}
      .g007-badge{display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800}
      .g007-badge.todo{background:#fff0d6;color:#a85c00}
      .g007-badge.done{background:#e1f8ed;color:#146c43}
      .g007-ft{margin-top:12px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
      .g007-fb{background:rgba(127,127,127,.14);color:inherit;border:1px solid rgba(127,127,127,.3);border-radius:999px;padding:6px 14px;font-size:12px;font-weight:700;cursor:pointer}
      #g007-sync-dlg{border:none;border-radius:18px;padding:0;max-width:440px;width:calc(100vw - 32px);background:#1f272b;color:#f4f6f7;box-shadow:0 20px 50px rgba(0,0,0,.45)}
      #g007-sync-dlg::backdrop{background:rgba(0,0,0,.55)}
      .g007-si{padding:18px;display:flex;flex-direction:column;gap:10px}
      .g007-si h3{margin:0;font-size:17px}
      .g007-si p{margin:0;font-size:12px;color:#a7b4ba;line-height:1.5}
      .g007-ta{width:100%;height:96px;border-radius:10px;padding:8px;background:#12171a;color:#ffd359;border:1px solid #3c4b53;font-family:monospace;font-size:11px;box-sizing:border-box}
      .g007-sr{display:flex;gap:8px}.g007-sr button{flex:1;padding:9px;border:none;border-radius:10px;font-weight:800;font-size:13px;cursor:pointer;color:#fff}
      #dlg-x{display:inline-flex;align-items:center;justify-content:center}
    `;
    document.head.appendChild(st);

    const xBtn = document.getElementById('dlg-x');
    if (xBtn) xBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const m = GAME_META.find((g) => (a.getAttribute('href') || '').includes(g.url));
      if (m) try { localStorage.setItem(LAST_KEY, JSON.stringify({ ...m, ts: Date.now() })); } catch (_) {}
    });

    const cta = document.querySelector('.hero-cta');
    if (cta) {
      try {
        const last = JSON.parse(localStorage.getItem(LAST_KEY) || 'null');
        if (last && last.url && last.title) {
          const r = document.createElement('a');
          r.className = 'g007-cta g007-resume'; r.href = last.url; r.textContent = `▶ 继续：${last.title}`;
          cta.appendChild(r);
        }
      } catch (_) {}

      const rnd = document.createElement('button');
      rnd.type = 'button';
      rnd.className = 'g007-cta g007-daily';
      rnd.textContent = '🎲 随机挑一款';
      rnd.onclick = () => {
        let lastId = '';
        try { lastId = JSON.parse(localStorage.getItem(LAST_KEY) || '{}').id || ''; } catch (_) {}
        const pool = GAME_META.filter((g) => g.id !== lastId);
        const list = pool.length ? pool : GAME_META;
        const picked = list[Math.floor(Math.random() * list.length)];
        try { localStorage.setItem(LAST_KEY, JSON.stringify({ ...picked, ts: Date.now() })); } catch (_) {}
        location.href = picked.url;
      };
      cta.appendChild(rnd);
    }

    const cw = document.querySelector('.best-record[data-record="crossword"]');
    if (cw) {
      const done = isDailyDone(), sk = getDailyStreak();
      const b = document.createElement('div');
      b.className = `g007-badge ${done ? 'done' : 'todo'}`;
      b.textContent = done ? `✓ 今日新题已完成${sk > 1 ? ` · 连胜 ${sk} 天` : ''}` : '● 今日 07:00 新题待挑战';
      cw.insertAdjacentElement('beforebegin', b);
    }

    if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
    let dp = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); dp = e;
      if (!cta || document.getElementById('g007-inst')) return;
      const b = document.createElement('button');
      b.id = 'g007-inst'; b.type = 'button'; b.className = 'g007-cta g007-install'; b.textContent = '📲 添加到主屏幕';
      b.onclick = async () => { if (!dp) return; dp.prompt(); await dp.userChoice; dp = null; b.remove(); };
      cta.appendChild(b);
    });

    const ft = document.querySelector('footer');
    if (ft) {
      const w = document.createElement('div'); w.className = 'g007-ft';
      const ob = document.createElement('button'); ob.type = 'button'; ob.className = 'g007-fb'; ob.textContent = '📦 导出 / 导入存档码';
      w.appendChild(ob); ft.appendChild(w);
      const dlg = document.createElement('dialog'); dlg.id = 'g007-sync-dlg';
      dlg.innerHTML = '<div class="g007-si"><h3>📦 跨设备存档同步</h3><p>打包本站全部本地战绩与进度，复制到另一台设备导入即可恢复。</p><textarea class="g007-ta" id="g007-ta"></textarea><div id="g007-sm" style="font-size:12px;min-height:16px;font-weight:700;color:#6ee7b7"></div><div class="g007-sr"><button type="button" id="g007-ex" style="background:#ff6b35">生成并复制</button><button type="button" id="g007-im" style="background:#2c8a64">导入恢复</button><button type="button" id="g007-cl" style="background:#3b484f">关闭</button></div></div>';
      document.body.appendChild(dlg);
      const ta = dlg.querySelector('#g007-ta'), sm = dlg.querySelector('#g007-sm');
      ob.onclick = () => { sm.textContent = ''; ta.value = exportSaveCode(); dlg.showModal(); };
      dlg.querySelector('#g007-cl').onclick = () => dlg.close();
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      dlg.querySelector('#g007-ex').onclick = () => {
        const c = exportSaveCode(); ta.value = c; ta.select();
        (navigator.clipboard?.writeText(c) || Promise.reject()).catch(() => document.execCommand('copy')).finally(() => { sm.style.color = '#6ee7b7'; sm.textContent = '✓ 已复制存档码！'; });
      };
      dlg.querySelector('#g007-im').onclick = () => {
        try {
          const obj = JSON.parse(decodeURIComponent(escape(atob((ta.value || '').trim()))));
          let n = 0; Object.entries(obj).forEach(([k, v]) => { if (typeof v === 'string') { localStorage.setItem(k, v); n++; } });
          sm.style.color = '#6ee7b7'; sm.textContent = `✓ 已恢复 ${n} 项存档，即将刷新...`;
          window.dispatchEvent(new StorageEvent('storage', { key: RECORDS_KEY }));
          setTimeout(() => location.reload(), 700);
        } catch (_) { sm.style.color = '#fca5a5'; sm.textContent = '✕ 存档码无效，请检查是否完整复制'; }
      };
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
