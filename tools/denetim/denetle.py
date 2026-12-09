"""Tezgâh denetimi: oyunu telefonda yeni bir oyuncu gibi oynar, ekran görüntüsü alır ve ölçer.

Kullanım:  python tools/denetim/denetle.py --out reports/denetim/tur1 [--days 3] [--seed 1]
Çıktı:     <out>/ekran/*.png, <out>/olcum.json, <out>/olcum.md

Yeni oyuncu botu yalnızca oyunun kendisinin önerdiği düğmelere basar (rehber, "Şimdi yapılacaklar" şeridi,
arsa hızlı paneli, onay penceresi). Böylece "oyun yeni oyuncuyu doğru yere götürüyor mu" ölçülür.
Teknik ve teknik görsel ölçümleri otomatiktir; estetik ve oynanış puanı RUBRIK.md'ye göre bu ölçümlere
ve ekran görüntülerine bakılarak verilir.
"""
import argparse, json, pathlib, sys, time
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
GAME = (ROOT / 'demo' / 'index.html').as_uri()
TABS = ['plots', 'depo', 'market', 'sell', 'auction', 'company', 'crew', 'invest', 'bank', 'report', 'compete', 'news', 'club']

# Kullanım kolaylığı: ilk ekranda (kaydırmadan) ne görünüyor? Üst çubuk ile alt gezinme arasındaki alanda
# okunması gereken kelime sayısı ve sekmeler dışında basılabilir bir eylem düğmesi var mı, ne kadar aşağıda.
FOLD = r"""
() => {
  const hud = document.getElementById('hud'), nav = document.getElementById('nav');
  const top = hud ? hud.getBoundingClientRect().bottom : 0, bot = nav ? nav.getBoundingClientRect().top : innerHeight;
  const vis = el => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  let words = 0;
  const w = document.createTreeWalker(document.getElementById('main'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode, el = t.parentElement; if (!t.textContent.trim() || !el || !vis(el) || el.closest('details:not([open]) > :not(summary)')) continue;
    const r = el.getBoundingClientRect(); if (r.bottom <= top || r.top >= bot || r.height === 0) continue; words += t.textContent.trim().split(/\s+/).length; }
  const all = [...document.querySelectorAll('#main [data-a]')].filter(el => !/^(tab|nav|fold)$/.test(el.dataset.a) && vis(el)).map(el => el.getBoundingClientRect()).filter(r => r.height > 0);
  const acts = all.filter(r => r.top >= top && r.bottom <= bot);
  // Sayfada hiç eylem yoksa (ör. artırmada öndesin, bekliyorsun) aşağıda saklanan düğme de yoktur: eksik sayılmaz
  return { words, action: acts.length > 0 || all.length === 0, firstAt: acts.length ? Math.round(Math.min(...acts.map(r => r.top)) - top) : null };
}
"""

# Sayfada çalışan ölçümler: taşma, küçük yazı, örtülen düğmeler, küçük dokunma hedefleri, kırpılan yazı
PROBE = r"""
() => {
  const vw = innerWidth, vh = innerHeight, out = { overflowX: document.documentElement.scrollWidth > vw + 1, small: [], covered: [], tiny: [], clipped: [], offscreen: [] };
  const vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const label = el => (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el || seen.has(el) || !vis(el)) continue; seen.add(el);
    if (el.closest('svg')) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 11) out.small.push({ t: label(el), fs });
  }
  for (const el of document.querySelectorAll('button, [data-a], select, input, a')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !el.closest('.world')) out.offscreen.push(label(el));  // harita kaydırılabilir: kenardaki etiket hata değil
    if (r.bottom < 0 || r.top > vh) continue;
    if (Math.min(r.height, r.width) < 32 && !el.closest('svg') && el.tagName !== 'A') out.tiny.push({ t: label(el), w: Math.round(r.width), h: Math.round(r.height) });
    const cx = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(vh - 1, Math.max(0, r.top + r.height / 2));
    const top = document.elementFromPoint(cx, cy);
    if (top && top !== el && !el.contains(top) && !top.contains(el)) {
      const host = top.closest('#toast');  // üst çubuk / alt gezinme altında kalmak olağan kaydırmadır; hızlı panel bilerek açılır
      if (host && !el.closest('#toast, #nav, #hud, #sheet')) out.covered.push({ t: label(el), by: host.id });
    }
  }
  for (const el of document.querySelectorAll('#main b, #main span, #main small, #main td, #main h3, #main button, #sheet b, #sheet span, #sheet button')) {
    if (!vis(el) || el.children.length) continue;
    const cs = getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 2 && cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis' && cs.overflowX !== 'auto') out.clipped.push(label(el));
  }
  return out;
}
"""

FPS = r"""
() => new Promise(res => { let n = 0, worst = 0, last = performance.now(); const t0 = last;
  const f = now => { n++; worst = Math.max(worst, now - last); last = now; if (now - t0 < 3000) requestAnimationFrame(f); else res({ fps: n / ((now - t0) / 1000), worst }); };
  requestAnimationFrame(f); })
"""

# Oyunun önerdiği bir sonraki eylem (yoksa null). Öncelik: onay penceresi, rehberin istediği, yapılacaklar şeridi, hızlı panel.
NEXT = r"""
() => {
  const g = window.__tezgah, s = g.state, ui = g.ui;
  const q = sel => [...document.querySelectorAll(sel)].filter(el => el.offsetParent !== null && !el.classList.contains('cant') && !el.disabled);
  const pick = (sel, re) => q(sel).find(el => !re || re.test(el.innerText));
  let el = pick('#sheet [data-a="confirmOk"]') || pick('.away [data-a="awayOk"]');
  if (!el) el = pick('#sheet .qbuild [data-a="build"]', /Tarla/);
  if (!el) el = pick('#sheet .qacts [data-a]:not([data-a="qdetail"])');
  // Hızlı panelde yapılacak bir şey kalmadıysa (ör. kuracak para yok) paneli kapat; arkadaki düğmeler örtülü kalmasın
  if (!el && q('#sheet .qp').length) el = pick('#sheet [data-a="qclose"]');
  if (!el) el = pick('[data-a="recipePick"]', /Süt/);
  if (!el) el = pick('[data-a="lineGo"]', /Üretime başla/);
  // Rehber adımları (0'dan): 4 pazara koy, 5 sipariş kabul et, 6 arsa artırmasına bak
  if (!el && s.tut === 4) el = pick('[data-a="sellList"]') || pick('[data-a="goSell"]');
  if (!el && s.tut === 5) el = pick('[data-a="dealAcc"]') || (ui.tab !== 'company' && pick('[data-a="nav"][data-v="company"]'));
  if (!el && s.tut === 6) el = pick('[data-a="tab"][data-v="auction"]') || (ui.tab !== 'market' && pick('[data-a="nav"][data-v="market"]'));
  // Ana ekrandaki "Yapılacaklar" şeridi aynı işi yerinde sunuyorsa (ör. siparişi yolla) sekme değiştirme
  if (!el && ui.tab === 'plots' && s.tut >= 7) el = pick('.todo [data-a="dealGive"]');
  if (!el && ui.tab !== 'company') el = q('[data-a="nav"][data-v="company"] .badge').length ? pick('[data-a="nav"][data-v="company"]') : null;
  // Şirket sekmesindeyken önce elindeki malı sözleşmeye yolla; yeni teklifi ancak açık sözleşme yoksa kabul et
  if (!el) el = pick('[data-a="dealGive"]');
  if (!el && !s.deals.active.length) el = pick('[data-a="dealAcc"]');
  // Artırmada en ucuz arsaya bir kez teklif ver; önde olduğu sürece bekle
  if (!el && ui.tab === 'auction' && !s.auctions.some(a => a.bidder === 'me')) { const nx = a => Math.ceil(Math.max(a.start, a.bid * 1.05)), c = s.auctions.filter(a => !a.plot && nx(a) <= s.money).sort((x, y) => nx(x) - nx(y))[0]; if (c) el = pick('[data-a="bid"][data-id="' + c.id + '"]'); }
  // Satış ekranına geldiyse sat: önce pazara koy (daha iyi fiyat), olmazsa toptancıya
  if (!el && ui.tab === 'sell') el = pick('[data-a="sellList"]') || pick('[data-a="sellw"]');
  if (!el && ui.tab !== 'plots' && !q('.todo').length && s.tut >= 7) el = pick('[data-a="nav"][data-v="plots"]');
  if (!el) el = pick('.todo [data-a]');
  if (!el) el = pick('[data-a="build"]', /Tarla/);
  if (!el) el = pick('[data-a="sellw"]');
  if (!el) return null;
  el.scrollIntoView({ block: 'center' });
  return el;
}
"""


def snap(page, out, name):
    page.screenshot(path=str(out / 'ekran' / f'{name}.png'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--days', type=float, default=3)
    ap.add_argument('--offline', action='store_true', help='dış istekleri (yazı tipleri) kes')
    a = ap.parse_args()
    out = ROOT / a.out; (out / 'ekran').mkdir(parents=True, exist_ok=True)
    M = {'errors': [], 'log': [], 'probe': {}, 'nw': []}
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='tr-TR')
        # Ağ yoksa Google yazı tipi isteği sayfanın açılmasını bekletir; dış istekler kesilir (yedek yazı tipi kullanılır)
        if a.offline: ctx.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
        page = ctx.new_page()
        page.on('crash', lambda: M['errors'].append('SAYFA ÇÖKTÜ'))
        page.on('pageerror', lambda e: M['errors'].append('pageerror: ' + str(e)[:200]))
        page.on('console', lambda m: m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text and M['errors'].append('console: ' + m.text[:200]))
        t0 = time.time(); page.goto(GAME, wait_until='commit'); page.wait_for_function('window.__tezgah && document.querySelector("#nav button")'); M['loadSec'] = round(time.time() - t0, 2)
        page.evaluate('localStorage.clear(); window.__tezgah.reset(); window.__tezgah.state.speed = 0')
        snap(page, out, '00-ilk-ekran')
        M['fps'] = page.evaluate('(async () => { window.__tezgah.state.speed = 1; const r = await (' + FPS + ')(); window.__tezgah.state.speed = 0; return r; })()')
        M['probe']['ilk'] = page.evaluate(PROBE)
        start = page.evaluate('window.__tezgah.dbg.netWorth()')
        # Yeni oyuncu: oyunun önerdiğine dokun, sonra 20 oyun dakikası bekle
        minutes, idle, shots = 0, 0, 0
        while minutes < a.days * 1440:
            h = page.evaluate_handle(NEXT); el = h.as_element()
            if el and idle < 3:
                key = el.get_attribute('data-a') + ':' + ' '.join(el.inner_text().split())[:50]
                try:
                    el.click(timeout=2000); page.wait_for_timeout(900 if key.split(':')[0] in ('qdetail', 'openPlot', 'focus', 'wopen', 'nav', 'tab') else 250)  # kart odaklama yumuşak kaydırır; bitmeden sonraki düğmeye basılmasın
                    M['log'].append({'min': minutes, 'act': key, 'cash': page.evaluate('window.__tezgah.state.money')})
                    if page.evaluate('document.documentElement.scrollWidth > innerWidth + 1 || innerWidth > 361'): M['probe'].setdefault('yanaTasma', []).append(key)  # oyun sırasında anlık yana taşma
                    if shots < 12: snap(page, out, f'10-adim-{shots:02d}'); shots += 1
                except Exception as e:
                    why = el.evaluate("e => { const r = e.getBoundingClientRect(), a = []; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility !== 'visible' || +c.opacity === 0 || x.hidden) a.push((x.id || x.className || x.tagName) + ':' + c.display + '/' + c.visibility + '/' + c.opacity); } const h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2), w = document.querySelector('.world'), wr = w && w.getBoundingClientRect(); return { conn: e.isConnected, r: [r.x, r.y, r.width, r.height].map(Math.round), gizli: a, hit: h && (h.className || h.tagName), world: wr && [wr.y, wr.height].map(Math.round), sy: scrollY, main: document.getElementById('main').className, secs: [...document.querySelectorAll('#main > section')].map(x => x.dataset.k + ':' + Math.round(x.getBoundingClientRect().y)).join(' ') }; }")
                    M['log'].append({'min': minutes, 'act': key, 'fail': str(e)[:600], 'neden': why})
                    M['probe'].setdefault('tiklanamayan', []).append(key)
                idle += 1
                continue
            idle = 0
            page.evaluate('window.__tezgah.advance(20)'); minutes += 20
            if minutes % 360 == 0: M['nw'].append([minutes, round(page.evaluate('window.__tezgah.dbg.netWorth()')), round(page.evaluate('window.__tezgah.state.money'))])
        st = page.evaluate('(() => { const s = window.__tezgah.state; return { tut: s.tut, goals: Object.keys(s.goalK || {}), ach: Object.keys(s.ach || {}), plots: s.plots.length, builds: s.plots.map(p => p.b && p.b.type), deals: s.deals && s.deals.done, failed: s.deals && s.deals.failed, income: s.totalIncome }; })()')
        M['state'] = st; M['start'] = start; M['end'] = page.evaluate('window.__tezgah.dbg.netWorth()')
        # Her sekme: ekran görüntüsü ve ölçüm. Ekranda bildirim varken de ölçülür (bildirim düğme örtüyor mu)
        page.evaluate('window.__tezgah.state.tutOff = true')
        for i, k in enumerate(TABS):
            page.evaluate(f'window.__tezgah.dbg.A.tab({{v: "{k}"}}); window.__tezgah.advance(0); scrollTo(0, 0)')
            page.wait_for_timeout(150)
            snap(page, out, f'2{i:01d}-{k}' if i < 10 else f'3{i - 10}-{k}')
            p1 = page.evaluate(PROBE); M.setdefault('fold', {})[k] = page.evaluate(FOLD)
            page.evaluate('scrollTo(0, document.body.scrollHeight / 2)'); page.wait_for_timeout(80)
            p2 = page.evaluate(PROBE)
            page.evaluate("(() => { const el = document.getElementById('toast'); el.textContent = '🏅 Başarım: Örnek bildirim metni'; el.hidden = false; })()")
            p3 = page.evaluate(PROBE)
            page.evaluate("document.getElementById('toast').hidden = true")
            M['probe'][k] = {kk: (p1[kk] + p2[kk] if isinstance(p1[kk], list) else p1[kk] or p2[kk]) for kk in p1}
            M['probe'][k]['toastCovers'] = [c for c in p3['covered'] if c['by'] == 'toast']
        # Kayıt: yeniden yüklenince aynı oyun gelmeli
        before = page.evaluate('(() => { const s = window.__tezgah.state; return [s.money, s.plots.length, s.t]; })()')
        page.evaluate('dispatchEvent(new Event("pagehide"))'); page.reload(wait_until='commit'); page.wait_for_function('window.__tezgah')
        after = page.evaluate('(() => { const s = window.__tezgah.state; return [s.money, s.plots.length, s.t]; })()')
        M['saveOk'] = before[1] == after[1] and abs(before[0] - after[0]) < max(1e5, abs(before[0]) * 0.05)
        # Geniş ekran (tablet / masaüstü)
        page.set_viewport_size({'width': 1280, 'height': 800}); page.evaluate('window.__tezgah.dbg.A.tab({v: "plots"}); window.__tezgah.advance(0)'); page.wait_for_timeout(200)
        snap(page, out, '40-genis'); M['probe']['genis'] = page.evaluate(PROBE)
        br.close()
    write(out, M)


def write(out, M):
    (out / 'olcum.json').write_text(json.dumps(M, ensure_ascii=False, indent=1), encoding='utf-8')
    P = {k: v for k, v in M['probe'].items() if isinstance(v, dict)}
    uniq = lambda key: sorted({json.dumps(x, ensure_ascii=False) for v in P.values() for x in v.get(key, [])})
    small, covered, tiny, clipped = uniq('small'), uniq('covered'), uniq('tiny'), uniq('clipped')
    toast = uniq('toastCovers'); overflow = [k for k, v in P.items() if v.get('overflowX')] + sorted(set(M['probe'].get('yanaTasma', [])))[:3]; offs = uniq('offscreen')
    # Teknik (otomatik): hata, akıcılık, açılış, kayıt
    tek = 10 - min(4, len(M['errors'])) - (1 if M['fps']['fps'] < 50 else 0) - (0.5 if M['fps']['worst'] > 100 else 0) - (0.5 if M['loadSec'] > 2 else 0) - (2 if not M['saveOk'] else 0) - 0.5 * len(M['probe'].get('tiklanamayan', []))
    # Teknik görsel (otomatik kısım): çakışma, küçük yazı, taşma, kırpılma, küçük dokunma hedefi
    tg = 10 - min(2.5, 0.4 * len(toast) + 0.4 * len(covered)) - min(2, 0.1 * len(small)) - min(1.5, 0.75 * len(overflow) + 0.25 * len(offs)) - min(1.5, 0.15 * len(clipped)) - min(1.5, 0.05 * len(tiny))
    # Arayüz kullanım kolaylığı (otomatik kısım): ilk ekranda eylem, yazı yükü, ilk işlere kaç dokunuşta varılıyor, boşa gezinme
    F = M.get('fold', {}); INFO = {'report', 'news', 'compete', 'club', 'bank'}  # bilgi ekranlarında ilk ekranda eylem şart değil
    noAct = [k for k, v in F.items() if k not in INFO and not v['action']]
    avgW = sum(v['words'] for v in F.values()) / max(1, len(F)); heavy = [k for k, v in F.items() if v['words'] > 90]
    acts = [x['act'].split(':')[0] for x in M['log'] if 'fail' not in x]
    tapTo = lambda names: next((i + 1 for i, a in enumerate(acts) if a in names), None)
    tSale, tDeal = tapTo({'sellw', 'sellList', 'sellAll', 'quickList'}), tapTo({'dealAcc'})
    navR = sum(a in ('nav', 'tab') for a in acts) / max(1, len(acts)); conf = sum(a == 'confirmOk' for a in acts)
    ku = 10 - min(2, 0.5 * len(noAct)) - min(1.5, max(0, avgW - 60) / 30) - min(1, 0.25 * len(heavy))         - min(1.5, 0.25 * max(0, (tSale or 30) - 6)) - min(1, 0.1 * max(0, (tDeal or 40) - 12)) - min(1.5, max(0, navR - 0.3) * 5) - min(0.5, 0.1 * max(0, conf - 3))
    M['kullanim'] = {'ilkEkranEylemsiz': noAct, 'ortKelime': round(avgW), 'yogunEkran': heavy, 'ilkSatisDokunus': tSale, 'ilkSozlesmeDokunus': tDeal, 'gezinmeOrani': round(navR, 2), 'onay': conf}
    M['score'] = {'teknik': round(max(0, tek), 1), 'teknikGorsel': round(max(0, tg), 1), 'kullanim': round(max(0, ku), 1)}
    nw = M['nw']; neg = sum(1 for i in range(1, len(nw)) if nw[i][1] < nw[i - 1][1])
    L = [f"# Denetim ölçümleri\n",
         f"Otomatik puan: **Teknik {M['score']['teknik']}**, **Teknik görsel (otomatik kısım) {M['score']['teknikGorsel']}**, **Kullanım kolaylığı (otomatik kısım) {M['score']['kullanim']}**\n",
         '## Teknik', f"- Açılış {M['loadSec']} sn · {M['fps']['fps']:.0f} fps (en uzun kare {M['fps']['worst']:.0f} ms) · kayıt {'korunuyor' if M['saveOk'] else 'BOZUK'}",
         f"- Hatalar ({len(M['errors'])}): " + ('; '.join(M['errors'][:5]) or 'yok'),
         f"- Tıklanamayan önerilen düğme: {M['probe'].get('tiklanamayan', []) or 'yok'}",
         '## Teknik görsel',
         f"- Bildirimin örttüğü düğme ({len(toast)}): " + ', '.join(json.loads(x)['t'] for x in toast[:8]),
         f"- Başka katmanın örttüğü düğme ({len(covered)}): " + ', '.join(json.loads(x)['t'] + '/' + json.loads(x)['by'] for x in covered[:8]),
         f"- 11 pikselden küçük yazı ({len(small)}): " + ', '.join(json.loads(x)['t'] + ' ' + str(json.loads(x)['fs']) for x in small[:12]),
         f"- Yatay taşma olan ekran: {overflow or 'yok'} · ekrandan taşan düğme: {len(offs)}",
         f"- Kırpılan yazı ({len(clipped)}): " + ', '.join(json.loads(x) for x in clipped[:8]),
         f"- 32 pikselden küçük dokunma hedefi ({len(tiny)}): " + ', '.join(json.loads(x)['t'] for x in tiny[:10]),
         '## Arayüz kullanım kolaylığı', 
         f"- İlk ekranda (kaydırmadan) eylem düğmesi olmayan ekran: {', '.join(M['kullanim']['ilkEkranEylemsiz']) or 'yok'}",
         f"- İlk ekranda ortalama {M['kullanim']['ortKelime']} kelime · 90'dan fazla olan: {', '.join(M['kullanim']['yogunEkran']) or 'yok'}",
         '- İlk ekran (kelime / ilk eylemin üst çubuğa uzaklığı px): ' + ' · '.join(f"{k} {v['words']}/{v['firstAt']}" for k, v in M.get('fold', {}).items()),
         f"- Yeni oyuncu ilk satışa {M['kullanim']['ilkSatisDokunus']}. dokunuşta, ilk sözleşmeye {M['kullanim']['ilkSozlesmeDokunus']}. dokunuşta vardı",
         f"- Dokunuşların %{M['kullanim']['gezinmeOrani'] * 100:.0f}'i sekme değiştirmek · onay penceresi {M['kullanim']['onay']} kez",
         '## Yeni oyuncu (oyunun önerdiği düğmelere basan bot)',
         f"- Net değer: {M['start']:,.0f} → {M['end']:,.0f} ({(M['end'] / M['start'] - 1) * 100:+.0f}%) · düşen 6 saatlik dilim {neg}/{max(1, len(nw) - 1)}",
         f"- Rehber adımı {M['state']['tut']} · tamamlanan hedef {len(M['state']['goals'])}: {', '.join(M['state']['goals'])} · başarım {len(M['state']['ach'])}",
         f"- Binalar {M['state']['builds']} · sözleşme {M['state']['deals']} · toplam gelir {M['state']['income']:,.0f}",
         f"- Bastığı düğme sayısı {len(M['log'])}: " + ' | '.join(x['act'] for x in M['log'][:25]),
         '- Net değer seyri (dakika, net değer, kasa): ' + ' '.join(f"{m // 60}s:{v / 1e6:.2f}mn" for m, v, c in nw)]
    (out / 'olcum.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
    print('\n'.join(L))


if __name__ == '__main__':
    main()
