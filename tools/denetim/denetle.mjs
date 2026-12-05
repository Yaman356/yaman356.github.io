// Tezgâh denetimci ajanı: oyunu başsız tarayıcıda yeni bir oyuncu gibi oynar, ekran görüntüleri alır,
// teknik ölçümleri (hata, konsol, yükleme, kare hızı, bellek, taşma, dokunma hedefi) toplar ve
// rubriğe göre otomatik puanlanabilen kısımları puanlar. Görsel ve oynanış puanları için
// ekran görüntüleri + akış kaydı hakeme (insan ya da Claude) verilir: bkz. tools/denetim/RUBRIK.md
//
// Kullanım:  node tools/denetim/denetle.mjs [--url demo/index.html] [--out reports/denetim/<etiket>] [--gun 3]
// Gerekli:   npm i playwright (ya da önceden kurulu playwright + chromium)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const target = arg('url', 'demo/index.html');
const days = +arg('gun', 3);
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const OUT = path.resolve(ROOT, arg('out', `reports/denetim/${stamp}`));
const SHOTS = path.join(OUT, 'ekran');
fs.mkdirSync(SHOTS, { recursive: true });
const pageUrl = /^https?:|^file:/.test(target) ? target : url.pathToFileURL(path.resolve(ROOT, target)).href;

const R = { hedef: target, tarih: new Date().toISOString(), akis: [], hatalar: [], konsol: [], ag: [], olcum: {}, duzen: {}, ekran: [] };
const log = (adim, ok, not = '') => { R.akis.push({ adim, ok, not }); console.log(`${ok ? '✓' : '✗'} ${adim}${not ? ' · ' + not : ''}`); };

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

async function session(name, viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: !!opts.touch, isMobile: !!opts.touch, locale: 'tr-TR', colorScheme: opts.dark ? 'dark' : 'light' });
  const page = await ctx.newPage();
  page.on('pageerror', e => R.hatalar.push(`[${name}] ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') R.konsol.push(`[${name}] ${m.type()}: ${m.text().slice(0, 300)}`); });
  page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) R.ag.push(`[${name}] ${r.failure()?.errorText} ${r.url().slice(0, 160)}`); });
  const t0 = Date.now();
  await page.goto(pageUrl, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__tezgah && document.querySelector('[data-a="nav"]'), null, { timeout: 15000 });
  return { ctx, page, loadMs: Date.now() - t0 };
}

const shot = async (page, file, note) => { const p = path.join(SHOTS, file); await page.screenshot({ path: p }); R.ekran.push({ dosya: 'ekran/' + file, not: note }); };
const clickText = async (page, re, sel = 'button, [role=button], [data-a]') => {
  const ok = await page.evaluate(([src, sel]) => {
    const re = new RegExp(src, 'i');
    const el = [...document.querySelectorAll(sel)].find(b => b.offsetParent !== null && !b.disabled && re.test(b.textContent.replace(/\s+/g, ' ')));
    if (el) { el.scrollIntoView({ block: 'center' }); el.click(); return true; } return false;
  }, [re.source, sel]);
  await page.waitForTimeout(250);
  return ok;
};
const nav = async (page, v) => { const ok = await page.evaluate(v => { const b = document.querySelector(`[data-a="nav"][data-v="${v}"]`); if (b) b.click(); return !!b; }, v); await page.waitForTimeout(300); return ok; };

// Düzen denetimi: yatay taşma, ekrandan taşan öğeler, küçük dokunma hedefleri, okunmayacak kadar küçük yazı
async function layoutAudit(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth, vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const small = [], over = [], tiny = [];
    for (const el of document.querySelectorAll('button, a, input, select, [data-a]')) {
      if (!vis(el)) continue; const r = el.getBoundingClientRect();
      if (Math.min(r.width, r.height) < 32) small.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 24) + ` (${Math.round(r.width)}×${Math.round(r.height)})`);
      if (r.right > W + 1 || r.left < -1) over.push((el.textContent || el.tagName).trim().slice(0, 24));
    }
    for (const el of document.querySelectorAll('body *')) {
      if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      if (!vis(el)) continue; const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 11) tiny.push(el.textContent.trim().slice(0, 24) + ` (${fs}px)`);
    }
    // Örtüşme: sabit konumlu bildirim/panel bir düğmenin üstüne biniyor mu
    const covered = [];
    for (const el of document.querySelectorAll('button')) {
      if (!vis(el)) continue; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const top = document.elementFromPoint(cx, cy);
      if (top && top !== el && !el.contains(top) && !top.contains(el) && top.closest('#toast, .toast, [role=status]')) covered.push(el.textContent.trim().slice(0, 24));
    }
    const unlabeled = [...document.querySelectorAll('button')].filter(b => vis(b) && !b.textContent.trim() && !b.getAttribute('aria-label') && !b.title).length;
    return { yatayTasma: document.documentElement.scrollWidth > W + 1, kucukHedef: [...new Set(small)].slice(0, 15), kucukHedefSayi: small.length, ekranDisi: [...new Set(over)].slice(0, 10), kucukYazi: [...new Set(tiny)].slice(0, 10), kucukYaziSayi: tiny.length, etiketsizDugme: unlabeled, ortulenDugme: covered, gorunurDugme: document.querySelectorAll('button').length };
  });
}

// Kare hızı ve uzun görevler: 4 sn boyunca 4× hızda oyunu izler
async function perf(page) {
  return page.evaluate(() => new Promise(res => {
    const long = []; let po; try { po = new PerformanceObserver(l => l.getEntries().forEach(e => long.push(e.duration))); po.observe({ type: 'longtask', buffered: false }); } catch (e) {}
    let frames = 0, worst = 0, last = performance.now(); const t0 = last;
    const f = now => { frames++; worst = Math.max(worst, now - last); last = now; if (now - t0 < 4000) requestAnimationFrame(f); else { po && po.disconnect(); res({ fps: Math.round(frames / ((now - t0) / 1000)), enUzunKareMs: Math.round(worst), uzunGorev: long.length, uzunGorevToplamMs: Math.round(long.reduce((a, b) => a + b, 0)), heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, domDugum: document.getElementsByTagName('*').length }); } };
    requestAnimationFrame(f);
  }));
}

// ---------- 1) Telefon: yeni oyuncu akışı ----------
{
  const { ctx, page, loadMs } = await session('telefon', { width: 390, height: 844 }, { touch: true });
  R.olcum.yuklemeMs = loadMs;
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} window.__tezgah.reset(); });
  await page.waitForTimeout(400);
  await shot(page, '01-ilk-ekran.png', 'Yeni oyunun ilk ekranı');
  R.duzen.ilkEkran = await layoutAudit(page);
  const ilk = await page.evaluate(() => ({ metinUzunlugu: document.body.innerText.length, gorunurDugme: [...document.querySelectorAll('button')].filter(b => b.offsetParent).length }));
  R.olcum.ilkEkran = ilk;

  log('Bina kur düğmesi', await clickText(page, /Bina kur/));
  await shot(page, '02-bina-sec.png', 'Bina seçimi');
  log('Tarla seç', await clickText(page, /^\s*Tarla/));
  await page.waitForTimeout(300);
  await shot(page, '03-tarla-kuruldu.png', 'Tarla kurulduktan sonra');
  let urun = await clickText(page, /Buğday|Süt|Pamuk/), urunNot = 'büyük ürün düğmesi';
  if (!urun) { // eski arayüz: hat için açılır liste
    urun = await page.evaluate(() => { const sel = [...document.querySelectorAll('select')].find(s => s.offsetParent && [...s.options].some(o => /Buğday|Süt|Pamuk/i.test(o.text))); if (!sel) return false; const o = [...sel.options].find(o => /Buğday|Süt|Pamuk/i.test(o.text)); sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true })); return true; });
    urunNot = 'açılır listeden';
    await page.waitForTimeout(250);
  }
  log('Ürün seç (Buğday/Süt/Pamuk)', urun, urunNot);
  const basla = await clickText(page, /Üretime başla/);
  log('Üretime başla', basla, basla ? '' : 'düğme yok (eski sürümde üretim kendiliğinden başlıyor olabilir)');
  await page.evaluate(() => window.__tezgah.advance(180)); await page.waitForTimeout(300);
  await shot(page, '04-uretim-3saat.png', '3 oyun saati sonra');
  R.duzen.uretimSonrasi = await layoutAudit(page);
  const tut = await page.evaluate(() => ({ adim: window.__tezgah.state.tut, kapali: window.__tezgah.state.tutOff }));
  R.olcum.rehber = tut;

  for (let d = 1; d <= days; d++) { await page.evaluate(() => window.__tezgah.advance(24 * 60)); await clickText(page, /Tamam|Devam|Kapat$/); }
  await page.waitForTimeout(300);
  const st = await page.evaluate(() => { const s = window.__tezgah.state; return { para: Math.round(s.money), gun: Math.floor(s.t / 1440) + 1, bina: s.plots.filter(p => p.b).length, toplamGelir: Math.round(s.totalIncome || 0) }; });
  R.olcum.oyunDurumu = st; log(`${days} oyun günü ilerlet`, true, `para ₺${st.para.toLocaleString('tr-TR')}, ${st.bina} bina`);
  await shot(page, '05-gun-sonu.png', `${days}. gün sonunda ana ekran`);

  const tabs = await page.evaluate(() => [...document.querySelectorAll('[data-a="nav"]')].map(b => b.dataset.v));
  let i = 6;
  for (const v of tabs) {
    if (!(await nav(page, v))) continue;
    await shot(page, `${String(i++).padStart(2, '0')}-sekme-${v}.png`, `Sekme: ${v}`);
    R.duzen['sekme_' + v] = await layoutAudit(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(200);
    await shot(page, `${String(i++).padStart(2, '0')}-sekme-${v}-alt.png`, `Sekme: ${v} (aşağı kaydırılmış)`);
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await nav(page, 'plots');
  await page.evaluate(() => { const b = document.querySelector('[data-a="speed"][data-v="4"]'); b && b.click(); });
  R.olcum.performans = await perf(page);
  await ctx.close();
}

// ---------- 2) Telefon karanlık tema ----------
{
  const { ctx, page } = await session('karanlik', { width: 390, height: 844 }, { touch: true, dark: true });
  await page.waitForTimeout(400);
  await shot(page, '20-karanlik-tema.png', 'Karanlık tema');
  await ctx.close();
}

// ---------- 3) Masaüstü ----------
{
  const { ctx, page, loadMs } = await session('masaustu', { width: 1366, height: 900 });
  R.olcum.masaustuYuklemeMs = loadMs;
  await page.waitForTimeout(400);
  await shot(page, '21-masaustu.png', 'Masaüstü 1366×900');
  R.duzen.masaustu = await layoutAudit(page);
  await ctx.close();
}

// ---------- 4) Kayıt dayanıklılığı: kaydet, yenile, aynı durum ----------
{
  const { ctx, page } = await session('kayit', { width: 390, height: 844 });
  const a = await page.evaluate(() => { window.__tezgah.advance(600); window.dispatchEvent(new Event('pagehide')); return Math.round(window.__tezgah.state.money); });
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__tezgah);
  const b = await page.evaluate(() => Math.round(window.__tezgah.state.money));
  R.olcum.kayit = { once: a, sonra: b, korundu: Math.abs(a - b) / Math.max(1, a) < 0.05 };
  log('Kayıt yenilemeden sonra korunuyor', R.olcum.kayit.korundu, `₺${a} → ₺${b}`);
  await ctx.close();
}
await browser.close();

// ---------- Otomatik teknik puan (rubrikteki formül) ----------
const p = R.olcum.performans || {}, D = Object.values(R.duzen);
const tek = {
  hata: R.hatalar.length === 0 ? 10 : Math.max(0, 6 - 2 * R.hatalar.length),
  konsol: Math.max(0, 10 - R.konsol.length - 2 * R.ag.length),
  yukleme: R.olcum.yuklemeMs < 1500 ? 10 : R.olcum.yuklemeMs < 3000 ? 8 : R.olcum.yuklemeMs < 5000 ? 6 : 3,
  karehizi: (p.fps >= 55 ? 10 : p.fps >= 45 ? 8 : p.fps >= 30 ? 6 : 3) - (p.uzunGorev > 5 ? 2 : p.uzunGorev > 0 ? 1 : 0),
  ortusme: Math.max(0, 10 - 3 * D.reduce((a, d) => a + (d.ortulenDugme || []).length, 0)),
  duzen: Math.max(0, 10 - (D.some(d => d.yatayTasma) ? 3 : 0) - Math.min(3, D.reduce((a, d) => a + d.ekranDisi.length, 0)) - Math.min(2, Math.floor(D.reduce((a, d) => a + d.kucukYaziSayi, 0) / 10)) - Math.min(2, Math.floor(D.reduce((a, d) => a + d.kucukHedefSayi, 0) / 15))),
  erisilebilirlik: Math.max(0, 10 - Math.min(5, D.reduce((a, d) => a + d.etiketsizDugme, 0))),
  kayit: R.olcum.kayit?.korundu ? 10 : 2,
  akis: Math.round(10 * R.akis.filter(a => a.ok).length / Math.max(1, R.akis.length)),
};
const w = { hata: 3, konsol: 1, yukleme: 1, karehizi: 2, kayit: 1, akis: 1 };
const wg = { duzen: 2, ortusme: 1.5, erisilebilirlik: 1 };
const avg = (o, w) => Math.round(10 * Object.keys(w).reduce((a, k) => a + Math.max(0, o[k]) * w[k], 0) / Object.values(w).reduce((a, b) => a + b, 0)) / 10;
R.teknikGorselOtomatik = avg(tek, wg);
R.teknikAlt = tek;
R.teknikPuan = avg(tek, w);

fs.writeFileSync(path.join(OUT, 'rapor.json'), JSON.stringify(R, null, 2));
const md = [
  `# Denetim raporu · ${R.tarih.slice(0, 16).replace('T', ' ')}`, '',
  `Hedef: \`${target}\``, '',
  `## Teknik (performans/kararlılık, otomatik): **${R.teknikPuan} / 10**`, '',
  `## Teknik görsel (otomatik kısım): **${R.teknikGorselOtomatik} / 10**. Hakem ekran görüntüleriyle son puanı verir.`, '',
  '| Ölçüt | Puan | Ayrıntı |', '|---|---|---|',
  `| JS hataları | ${tek.hata} | ${R.hatalar.length} hata |`,
  `| Konsol/ağ | ${tek.konsol} | ${R.konsol.length} uyarı/hata, ${R.ag.length} başarısız istek |`,
  `| Yükleme | ${tek.yukleme} | ${R.olcum.yuklemeMs} ms (telefon) |`,
  `| Kare hızı | ${tek.karehizi} | ${p.fps} fps, en uzun kare ${p.enUzunKareMs} ms, ${p.uzunGorev} uzun görev, heap ${p.heapMB} MB, ${p.domDugum} DOM düğümü |`,
  `| Düzen | ${tek.duzen} | taşma: ${D.some(d => d.yatayTasma) ? 'var' : 'yok'}, küçük yazı ${D.reduce((a, d) => a + d.kucukYaziSayi, 0)}, küçük hedef ${D.reduce((a, d) => a + d.kucukHedefSayi, 0)} |`,
  `| Örtüşen düğme | ${tek.ortusme} | ${D.flatMap(d => d.ortulenDugme || []).join(', ') || 'yok'} |`,
  `| Erişilebilirlik | ${tek.erisilebilirlik} | ${D.reduce((a, d) => a + d.etiketsizDugme, 0)} etiketsiz düğme |`,
  `| Kayıt | ${tek.kayit} | ${JSON.stringify(R.olcum.kayit)} |`,
  `| Yeni oyuncu akışı | ${tek.akis} | ${R.akis.filter(a => a.ok).length}/${R.akis.length} adım |`, '',
  '## Akış', '', ...R.akis.map(a => `- ${a.ok ? '✓' : '✗'} ${a.adim}${a.not ? ' · ' + a.not : ''}`), '',
  R.hatalar.length ? '## Hatalar\n\n' + R.hatalar.map(h => '- ' + h).join('\n') + '\n' : '',
  R.konsol.length ? '## Konsol\n\n' + R.konsol.slice(0, 20).map(h => '- ' + h).join('\n') + '\n' : '',
  '## Ekran görüntüleri', '', ...R.ekran.map(e => `- [${e.not}](${e.dosya})`), '',
  '## Görsel ve oynanış', '', 'Hakem `RUBRIK.md`e göre ekran görüntülerinden ve akıştan puanlar; sonuç `puan.md` dosyasına yazılır.',
].join('\n');
fs.writeFileSync(path.join(OUT, 'rapor.md'), md);
console.log(`\nTeknik: ${R.teknikPuan}/10 · Teknik görsel (otomatik): ${R.teknikGorselOtomatik}/10 → ${path.relative(ROOT, OUT)}/rapor.md`);
