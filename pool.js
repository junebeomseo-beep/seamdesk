// 첫 화면 시연: 스페이스로 맥에서 PC로, Esc로 다시 맥으로. 입력은 이 페이지 안에만 머문다.
(() => {
  const pool = document.querySelector('.pool');
  if (!pool) return;
  const $ = s => pool.querySelector(s);
  const ball = $('.ball'), memo = $('#memo'), cell = $('#cell'), space = $('#space'), esc = $('#esc'), say = $('#say');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let run = 0;

  // 화면 배치가 가로든 세로든 두 기기 위치에서 길을 계산한다.
  function points() {
    const o = pool.getBoundingClientRect(), a = $('.mac').getBoundingClientRect(), b = $('.pc').getBoundingClientRect();
    if (b.top > a.bottom) {
      const x = o.width - 46, gap = b.top - a.bottom;
      return { rest: { mac: [x - 14, a.bottom - o.top - 16], pc: [x - 14, b.top - o.top - 16] },
        into: [x - 90, a.bottom - o.top + gap * .5], from: [x - 170, a.bottom - o.top + gap * .62], lift: 44 };
    }
    const l = a.right - o.left, r = b.left - o.left, w = r - l, y = a.bottom - o.top;
    return { rest: { mac: [l + 62, y - 46], pc: [r - 26, y - 20] },
      into: [l + w * .42, y + 34], from: [l + w * .7, y + 40], lift: 120 };
  }
  const put = at => { const [x, y] = points().rest[at]; ball.style.transform = `translate(${x}px,${y}px)`; };

  function splash(el, [x, y], delay) {
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.animate([{ transform: 'translate(-50%,-90%) scale(.5,.05)', opacity: 1 }, { transform: 'translate(-50%,-90%) scale(1,1)', opacity: 1, offset: .35, easing: 'ease-in' },
      { transform: 'translate(-50%,-90%) scale(1.25,.12)', opacity: 0 }], { duration: 620, delay, easing: 'cubic-bezier(.1,.8,.3,1)' });
  }
  function swim(to) {
    const id = ++run, p = points(), out = to === 'pc';
    const a = p.rest[out ? 'mac' : 'pc'], d = p.rest[to], i = out ? p.into : p.from, e = out ? p.from : p.into;
    ball.getAnimations().forEach(x => x.cancel());
    put(to);
    if (still.matches) return;
    const f = [], at = (x, y, offset, wet) => f.push({ transform: `translate(${x}px,${y}px)`, offset, opacity: wet ? .55 : 1, background: wet ? '#1f6fb8' : '#ff5a1f' });
    const arc = (m, n, t0, t1) => { for (let k = 0; k <= 10; k++) { const t = k / 10; at(m[0] + (n[0] - m[0]) * t, m[1] + (n[1] - m[1]) * t - p.lift * 4 * t * (1 - t), t0 + (t1 - t0) * t, false); } };
    arc(a, i, 0, .4); at(i[0], i[1] + 18, .43, true); at(e[0], e[1] + 18, .63, true); arc(e, d, .66, 1);
    ball.animate(f, { duration: 1150 });
    splash($('.in'), i, 430); splash($('.out'), e, 730);
    return id;
  }
  function go(to) {
    if (pool.dataset.at === to) return;
    pool.dataset.at = to;
    say.textContent = to === 'pc' ? pool.dataset.pc : pool.dataset.back;
    space.disabled = to === 'pc'; esc.disabled = to === 'mac';
    // 실제 앱처럼 입력 위치는 바로 옮긴다. 그림은 뒤따라온다.
    if (to === 'pc') { cell.focus({ preventScroll: true }); cell.select(); } else space.focus({ preventScroll: true });
    swim(to);
  }
  const seen = () => { const r = space.getBoundingClientRect(); return r.top > 0 && r.top < innerHeight; };
  space.addEventListener('click', () => go('pc'));
  esc.addEventListener('click', () => go('mac'));
  addEventListener('keydown', e => {
    if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Escape' && pool.dataset.at === 'pc') { e.preventDefault(); go('mac'); }
    if (e.code === 'Space' && pool.dataset.at === 'mac' && document.activeElement === document.body && seen()) { e.preventDefault(); go('pc'); }
  });
  cell.addEventListener('focus', () => go('pc'));
  memo.addEventListener('focus', () => { if (pool.dataset.at === 'pc') { go('mac'); memo.focus({ preventScroll: true }); } });
  esc.disabled = true;
  addEventListener('resize', () => put(pool.dataset.at));
  put('mac'); document.fonts?.ready.then(() => put(pool.dataset.at));
  pool.classList.add('ready');
})();
