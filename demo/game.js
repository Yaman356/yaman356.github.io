(() => {
  'use strict';

  // ---------- Sabit veriler ----------
  // Ürünler. Birim (u) ve olağan fiyat (ref, TL, toptan) Kasım 2026 Türkiye fiyatlarına dayanır:
  // reports/Türkiye işletme maliyetleri ve fiyatlar.md. kg: birimin ağırlığı (taşıma ücreti buna göre).
  // Tarifler gerçek dönüşüm oranlarıdır (100 kg buğday ≈ 72 kg un, 1 kg peynir ≈ 5 L süt, 1 kg lif ≈ 2,3 kg kütlü pamuk).
  // op: 10 birimlik partinin işletme gideri (işçilik, enerji, bakım). d: dükkânda saatlik talep (birim).
  const P = {
    bugday: { n: 'Buğday', u: '100 kg', kg: 100, ref: 1650, w: 1, b: 'tarla', t: 30, op: 12400, in: {} },          // TMO 2026: 16,5 TL/kg
    sut: { n: 'Süt', u: '100 L', kg: 100, ref: 2430, w: 1, b: 'tarla', t: 30, op: 19500, in: {}, d: 4 },          // USK: 24,3 TL/L
    pamuk: { n: 'Pamuk', u: '100 kg kütlü', kg: 100, ref: 3100, w: 1, b: 'tarla', t: 45, op: 23200, in: {} },   // Çukobirlik: 31 TL/kg
    komur: { n: 'Kömür', u: 'ton', kg: 1000, ref: 4000, w: 2, b: 'maden', t: 45, op: 30000, in: {}, d: 2 },      // santrale ~4.000 TL/t
    demir: { n: 'Demir cevheri', u: 'ton', kg: 1000, ref: 6200, w: 2, b: 'maden', t: 60, op: 46500, in: {} },    // ~124 $/t
    un: { n: 'Un', u: '100 kg', kg: 100, ref: 3700, w: 1, b: 'fabrika', t: 60, op: 1650, in: { bugday: 14 }, d: 4 },
    kumas: { n: 'Kumaş', u: '100 m', kg: 25, ref: 11000, w: 0.5, b: 'fabrika', t: 120, op: 55000, in: { pamuk: 6 } },
    celik: { n: 'Çelik', u: 'ton', kg: 1000, ref: 29700, w: 2, b: 'fabrika', t: 120, op: 85000, in: { demir: 16, komur: 6 } },  // inşaat demiri
    ekmek: { n: 'Ekmek', u: '1.000 adet', kg: 200, ref: 13000, w: 0.5, b: 'fabrika', t: 60, op: 48000, in: { un: 14 }, d: 6 },  // rafta 17,5 TL
    peynir: { n: 'Peynir', u: '100 kg', kg: 100, ref: 28000, w: 1, b: 'fabrika', t: 180, op: 60000, in: { sut: 50 }, d: 2 },     // rafta ~380 TL/kg
    giysi: { n: 'Giysi', u: '100 adet', kg: 30, ref: 25000, w: 0.5, b: 'fabrika', t: 180, op: 25000, in: { kumas: 12 }, d: 3 },
    alet: { n: 'Alet', u: '100 adet', kg: 80, ref: 35000, w: 1, b: 'fabrika', t: 240, op: 233000, in: { celik: 1 }, d: 2 },
  };
  const PK = Object.keys(P);
  // Oyun dengesi: gerçek işletme giderleri (op) toptancı fiyatı (×0,85), kira (%5) ve mevsim verimiyle birlikte ham maddede
  // kâr payını %0–8'e indiriyordu; ilkbahar ya da kuraklıkta üretim zarara dönüyordu. Giderler %20 indirildi:
  // toptancıya satışta kiralık arsada ham madde ~%25–35, fabrika ürünleri ~%15–35 kâr bırakır.
  const OP_SCALE = 0.8;
  for (const k of PK) P[k].op = Math.round(P[k].op * OP_SCALE);
  const WNAME = { 0.5: 'hafif', 1: 'orta', 2: 'ağır' };
  // Arsalar: büyüklük (size, birimi u) × birim fiyat (up, TL) × konum çarpanı. Kaynak: Endeksa Ekim-Aralık 2025, %20 yıllık artışla 2026'ya taşındı.
  // Merkez: büyükşehir ticari arsası (Ankara ~5.300, İzmir ~12.400, İstanbul ~19.400 TL/m²; ortası alındı).
  // Kırsal: tarım arazisi (Konya ~190 bin, Çanakkale ~470 bin TL/dönüm). Dağ: dağlık arazi + maden ruhsat sahası (tahmin).
  // tax: yıllık emlak vergisi oranı (büyükşehir: arsa binde 6, tarla/arazi binde 2, işyeri binde 4).
  const R = {
    merkez: { n: 'Merkez', dm: 1.6, u: 'm²', size: [350, 700], up: 12000, tax: 0.006, note: 'Şehir merkezi: dükkân talebi yüksek' },
    kirsal: { n: 'Kırsal', dm: 1.0, u: 'dönüm', size: [6, 16], up: 250000, tax: 0.002, bonus: 'tarla', note: 'Tarlalar %25 fazla ürün verir' },
    dag: { n: 'Dağ', dm: 0.7, u: 'dönüm', size: [25, 60], up: 37500, tax: 0.002, bonus: 'maden', note: 'Madenler %25 fazla ürün verir' },
    // Unvanla açılan bölgeler (rank: gereken servet basamağı). Ova: Konya ovası (~190 bin TL/dönüm); Liman: İzmir; Metropol: İstanbul (~19.400 TL/m², 2026'ya taşındı ~30.000).
    ova: { n: 'Ova', dm: 0.9, u: 'dönüm', size: [10, 25], up: 190000, tax: 0.002, bonus: 'tarla', bm: 1.4, rank: 1, note: 'Geniş ova: tarlalar %40 fazla ürün verir · Esnaf unvanıyla açılır' },
    liman: { n: 'Liman', dm: 1.3, u: 'm²', size: [400, 900], up: 14000, tax: 0.006, wsell: 0.92, rank: 2, note: 'İhracat limanı: toptancı malı %92’den alır (başka yerde %85) · Tüccar unvanıyla açılır' },
    metropol: { n: 'Metropol', dm: 2.4, u: 'm²', size: [250, 500], up: 30000, tax: 0.006, rank: 3, note: 'En kalabalık pazar: dükkân talebi Merkez’in 1,5 katı · Sanayici unvanıyla açılır' },
  };
  const LAND_GROWTH = 0.20, TAX_BUILT = 0.004, IDLE_TAX = 5, DEED = 0.02, LIST_FEE = 0.01;  // arsa değeri yılda %20 artar; tapu harcı alıcı ve satıcıya %2
  const midSize = r => Math.round((R[r].size[0] + R[r].size[1]) / 2);
  const landBase = r => midSize(r) * R[r].up * ((s && s.landIdx) || 1);
  const sizeOf = pl => pl.size || midSize(pl.region);
  const landTxt = pl => `${sizeOf(pl).toLocaleString('tr-TR')} ${R[pl.region].u} · ${R[pl.region].u === 'm²' ? 'm²' : 'dönümü'} ${fmt(pl.ref / sizeOf(pl))}`;
  const DIST = {
    merkez: { merkez: 0, kirsal: 1, dag: 2, ova: 1, liman: 2, metropol: 1 },
    kirsal: { merkez: 1, kirsal: 0, dag: 1, ova: 1, liman: 2, metropol: 2 },
    dag: { merkez: 2, kirsal: 1, dag: 0, ova: 2, liman: 3, metropol: 3 },
    ova: { merkez: 1, kirsal: 1, dag: 2, ova: 0, liman: 2, metropol: 2 },
    liman: { merkez: 2, kirsal: 2, dag: 3, ova: 2, liman: 0, metropol: 1 },
    metropol: { merkez: 1, kirsal: 2, dag: 3, ova: 2, liman: 1, metropol: 0 },
  };
  const B = {
    dukkan: { n: 'Dükkân', cost: 1200000, cap: 150, scale: 1, hint: 'Raf, soğutucu, kasa ve ruhsat · mal alır, perakende satar' },
    tarla: { n: 'Tarla', cost: 1600000, cap: 200, scale: 1, hint: 'Traktör, ekipman ve ahır · buğday, süt, pamuk üretir' },
    maden: { n: 'Maden', cost: 4500000, cap: 400, scale: 2, hint: 'Ruhsat, ekskavatör ve kamyon · kömür ve cevher çıkarır' },
    fabrika: { n: 'Fabrika', cost: 12000000, cap: 1250, scale: 5, hint: 'Bina ve altyapı (~600 m² sanayi yapısı) · makineler ürüne göre ayrıca alınır' },
  };
  const EVENTS = {
    festival: { title: 'Merkez’de hasat festivali', body: 'Festival boyunca Merkez’de ekmek ve peynir talebi %50 artacak.', d: { region: 'merkez', ps: ['ekmek', 'peynir'], m: 1.5 } },
    kis: { title: 'Sert kış geliyor', body: 'Soğuk hava kömür ve giysi talebini tüm bölgelerde %50 artıracak.', d: { ps: ['komur', 'giysi'], m: 1.5 } },
    moda: { title: 'Merkez’de yeni moda akımı', body: 'Giysi talebi Merkez’de %60 artacak.', d: { region: 'merkez', ps: ['giysi'], m: 1.6 } },
    insaat: { title: 'Belediye inşaat hamlesi başlatıyor', body: 'Alet talebi tüm bölgelerde %60 artacak.', d: { ps: ['alet'], m: 1.6 } },
    kuraklik: { title: 'Kırsal’da kuraklık bekleniyor', body: 'Kırsal’daki tarlaların verimi %30 düşecek.', y: { region: 'kirsal', b: 'tarla', m: 0.7 } },
    don: { title: 'Kırsal’da zirai don', body: 'Geç gelen don Kırsal’daki tarlaların verimini %40 düşürecek.', y: { region: 'kirsal', b: 'tarla', m: 0.6 } },
    bereket: { title: 'Kırsal’da bereketli mevsim', body: 'Kırsal’daki tarlaların verimi %30 artacak.', y: { region: 'kirsal', b: 'tarla', m: 1.3 } },
    damar: { title: 'Dağ’da yeni damar bulundu', body: 'Dağ’daki madenlerin verimi %30 artacak.', y: { region: 'dag', b: 'maden', m: 1.3 } },
    yol: { title: 'Dağ yolunda bakım çalışması', body: 'Çalışma süresince tüm taşıma ücretleri %80 artacak.', tr: 1.8 },
  };
  // İşçiler: zorunlu değil; binayı bir konuda iyileştirir, günlük maaş alır
  const WK = {
    usta: { n: 'Usta', b: ['tarla', 'maden', 'fabrika'], eff: [0.05, 0.10, 0.15], wage: [16500, 25000, 33000], desc: e => `parti süresi %${e * 100} kısalır` },
    mudur: { n: 'Müdür', b: ['tarla', 'maden', 'fabrika', 'dukkan'], eff: [0.05, 0.10, 0.15], wage: [12500, 19000, 25000], desc: e => `işletme gideri ve toptancıdan alış %${e * 100} ucuzlar` },
    satis: { n: 'Satış görevlisi', b: ['dukkan'], eff: [1, 2, 3], wage: [8200, 12000, 16500], desc: e => `rafa ${e} ek ürün` },
    sofor: { n: 'Şoför', b: ['tarla', 'maden', 'fabrika', 'dukkan'], eff: [0.10, 0.20, 0.30], wage: [15700, 23500, 31500], desc: e => `taşıma ücreti %${e * 100} azalır` },
  };
  const REG_WK = { merkez: { mudur: 3, satis: 3, usta: 1, sofor: 1 }, kirsal: { usta: 3, sofor: 2, mudur: 1, satis: 1 }, dag: { usta: 3, sofor: 3, mudur: 1, satis: 1 }, ova: { usta: 3, sofor: 2, mudur: 1, satis: 1 }, liman: { sofor: 3, mudur: 2, satis: 2, usta: 1 }, metropol: { mudur: 3, satis: 3, usta: 1, sofor: 1 } };
  const NAMES = ['Ayşe', 'Mehmet', 'Zeynep', 'Can', 'Elif', 'Mert', 'Deniz', 'Selin', 'Burak', 'Ece', 'Emre', 'Derya', 'Kerem', 'Nil', 'Onur', 'Sena', 'Tuna', 'Melis'];
  // Otomatik alım, satış ve taşıma şimdilik kapalı: oyuncu ne aldığını, ne sattığını kendisi bilsin.
  // Kapalıyken stok tamamlama, girdi alımı, üretimi pazara koyma ve depolar arası otomatik taşıma çalışmaz, ayarları görünmez.
  // Denge testi (bot) bunu dbg.autoOn() ile açar: düzenli elle alan oyuncuyu temsil eder. Dükkân fiyat kuralları açık kalır.
  let AUTO = false;
  const RETAIL = 1.35, W_BUY = 1.12, W_SELL = 0.85, RENT = 0.05, COMM = 0.03, FREE_UNTIL = 2 * 1440;
  // Hedefler: [metin, koşul, ödül]. Ödül hedef tamamlanınca kasaya eklenir.
  // Ara hedefler (29 Kasım): rehberden sonra oyuncuya her zaman yapılacak somut bir sonraki adım verir.
  // [anahtar, metin, koşul, ödül, ilerleme?]. Sıra önemli: ana ekranda ilk tamamlanmamış hedef gösterilir.
  const ownN = () => s.plots.filter(p => !p.rented).length, cnt = k => (s.cnt && s.cnt[k]) || 0;
  const prodsNow = () => new Set(s.plots.flatMap(p => p.b && p.b.lines ? p.b.lines.filter(l => l.r && l.on !== false).map(l => l.r) : []));
  const GOALS = [
    ['bina', 'Arsana bir bina kur', s => s.plots.some(p => p.b), 200000],
    ['satis', 'İlk satışını yap', s => s.totalIncome > 0, 300000],
    ['pazar', 'Pazarda 3 kez mal sat', s => cnt('Pazar') + cnt('Perakende') >= 3, 300000, () => [cnt('Pazar') + cnt('Perakende'), 3]],
    ['soz', 'Bir sözleşmeyi tamamla (Şirket › Teklifler)', s => !!(s.deals && s.deals.done), 300000],
    ['iki', 'Aynı anda iki farklı ürün üret', s => prodsNow().size >= 2, 400000, () => [prodsNow().size, 2]],
    ['isci', 'Bir işçi işe al (İşçiler)', s => s.workers.length > 0, 300000],
    ['kasa', () => 'Kasan ve pazardaki malın ' + fmt(5e6) + ' olsun', s => s.money + mineVal() >= 5e6, 600000, () => [s.money + mineVal(), 5e6]],  // pazara mal koyan oyuncuda para tezgâhta bekliyordu, hedef geç tutuyordu
    ['arsa', 'Bir arsa artırması kazan', s => ownN() > 0, 1000000],
    ['kalite', 'Bir ürünün kalitesini 2. seviyeye çıkar (Şirket › Ar-Ge)', s => PK.some(p => qual(p) >= 2), 500000],
    ['dukkan', 'Bir dükkân kur: kendi malını perakende sat', s => s.plots.some(p => p.b && p.b.type === 'dukkan'), 600000],
    ['esnaf', 'Esnaf ol (net değer ₺10 mn)', s => rankNow() >= 1, 800000, () => [netWorth(), 10e6]],
    ['uc', 'Üç arsaya ulaş', s => s.plots.length >= 3, 1200000, () => [s.plots.length, 3]],
    ['gun', () => 'Bir günde ' + fmt(2e6) + ' kâr et', s => (s.bestDay || 0) >= 2e6, 1200000, () => [s.bestDay || 0, 2e6]],
    ['fabrika', 'Bir fabrika kur: ham maddeni işle (ör. buğday → un)', s => s.plots.some(p => p.b && p.b.type === 'fabrika'), 2000000],
    ['zincir', 'Kendi ham maddenle fabrikada ürün yap', s => cnt('zincir') > 0, 1500000],
    ['tuccar', 'Tüccar ol (net değer ₺30 mn)', s => rankNow() >= 2, 2500000, () => [netWorth(), 30e6]],
    ['kirk', () => 'Net değerini ' + fmt(1e8) + ' yap', s => netWorth() >= 1e8, 5000000, () => [netWorth(), 1e8]],
  ];
  // Uygulama kapalıyken geçen süre: gerçek 1 saniye = 1× hızda 15 oyun dakikası; en fazla bir oyun günü telafi edilir.
  // Servet basamakları: net değer eşiği geçilince unvan kalıcı olarak yükselir ve ayrıcalığı açılır.
  // tr: taşıma çarpanı, debt: borç faizi çarpanı, tax: emlak vergisi çarpanı. Oyun çevrim içi olduğu için bitiş yok; unvan herkese görünen sıralamadır.
  const RANKS = [
    { n: 'Seyyar esnaf', at: 0, perk: 'Başlangıç' },
    { n: 'Esnaf', at: 10e6, perk: 'Nakliyecilerle anlaşma: taşıma %10 ucuz', tr: 0.9 },
    { n: 'Tüccar', at: 30e6, perk: 'Bankalar güveniyor: borç faizi yarıya iner', debt: 0.5 },
    { n: 'Sanayici', at: 100e6, perk: 'Yatırım teşviki: emlak vergisi %25 indirimli', tax: 0.75 },
    { n: 'Fabrikatör', at: 300e6, perk: 'Kendi filon: taşıma %20 ucuz', tr: 0.8 },
    { n: 'Holding patronu', at: 1e9, perk: 'Emlak vergisi %50 indirimli', tax: 0.5 },
    { n: 'Sektör lideri', at: 2e9, perk: 'Taşıma %30 ucuz', tr: 0.7 },
    { n: 'Dünya markası', at: 5e9, perk: 'Borç faizi dörtte birine iner', debt: 0.25 },
  ];
  const rankNow = () => s.rank || 0;
  const perk = key => RANKS.slice(0, rankNow() + 1).reduce((m, r) => Math.min(m, r[key] || 1), 1);
  function mineVal() { return s.mine.reduce((a, l) => a + l.qty * price(l.p) * W_SELL, 0); }
  const goalText = i => typeof GOALS[i][1] === 'function' ? GOALS[i][1]() : GOALS[i][1];
  // Başarımlar: para ödülü yok, Rekabet › Sezon'da rozet olarak kalır. [anahtar, ad, açıklama, koşul]
  const ACH = [
    ['hasat', 'İlk hasat', 'İlk partini üret', () => s.plots.some(p => Object.values(p.inv || {}).some(q => q > 0)) || s.totalIncome > 0],
    ['tezgah', 'Tezgâh açıldı', 'Pazarda 10 kez mal sat', () => cnt('Pazar') + cnt('Perakende') >= 10],
    ['soz', 'Sözünün eri', '5 sözleşmeyi tamamla', () => (s.deals && s.deals.done || 0) >= 5],
    ['toprak', 'Toprak ağası', 'Üç arsanın sahibi ol', () => ownN() >= 3],
    ['zincir', 'Zincir kurucu', 'Kendi ham maddenle fabrikada 10 parti üret', () => cnt('zincir') >= 10],
    ['kalite', 'Usta işi', 'Bir ürünü en üst kaliteye çıkar', () => PK.some(p => qual(p) >= QMAX)],
    ['marka', 'Tanınan isim', 'Marka bilinirliğini 50’ye çıkar', () => brand() >= 50],
    ['ekip', 'Kalabalık ekip', 'Aynı anda 5 işçi çalıştır', () => s.workers.length >= 5],
    ['borc', 'Borcunu kapattı', 'Bir krediyi sonuna kadar öde', () => cnt('krediKapandi') > 0],
    ['milyon', 'On milyonluk', () => 'Net değerin ' + fmt(1e7) + ' olsun', () => netWorth() >= 1e7],
    ['yuz', 'Yüz milyonluk', () => 'Net değerin ' + fmt(1e8) + ' olsun', () => netWorth() >= 1e8],
    ['birinci', 'Sezon şampiyonu', 'Bir sezonu birinci bitir', () => !!(s.comp && s.comp.badges && s.comp.badges.some(b => b.place === 1))],
  ];
  function checkAch() {
    s.ach = s.ach || {};
    for (const [k, n] of ACH) if (!s.ach[k] && ACH.find(a => a[0] === k)[3]()) { s.ach[k] = s.t; news('Başarım: ' + n, 'Rozetin Rekabet › Sezon ekranında.', true); toast('🏅 Başarım: ' + n); }
  }
  const goalBar = i => { const g = GOALS[i][4]; if (!g) return ''; const [a, b] = g(), f = Math.max(0, Math.min(1, a / b)); return `<div class="bar"><i style="width:${(f * 100).toFixed(0)}%"></i></div><span class="small muted num">${b >= 1e5 ? fmt(Math.max(0, a)) + ' / ' + fmt(b) : Math.min(a, b) + ' / ' + b}</span>`; };
  const goalDone = i => !!(s.goalK && s.goalK[GOALS[i][0]]);
  const AWAY_RATE = 15 / 1000, AWAY_MAX = 1440, AWAY_MIN = 30, DEBT_RATE = 0.008;
  // Başlangıç sermayesi ve taşıma ücreti (TL/ton): sabit + bölge adımı başına
  const START_MONEY = 2500000, TR_FIXED = 150, TR_STEP = 600;
  const SAVE_KEY = 'tezgah-demo-v3';

  // ---------- Durum ----------
  let s, ui = { tab: 'plots', dest: 1, qty: 20, listMul: 1, sel: {}, invTL: 1000, loanTL: 1000000, last: {}, open: 1, frac: 1 };
  let awayLog = null;  // çevrimdışı telafi sırasında gelir ve giderleri toplar
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // Alım hızı: fiyat piyasa fiyatının her %10 üstünde alım hızı %20 düşer, %50 üstünde alıcı kalmaz;
  // piyasanın altında hız artar (en fazla %50). Hem şehir halkına hem pazardaki ilanlara uygulanır.
  const buySpeed = r => clamp(1 - 2 * (r - 1), 0, 1.5);
  const speedNote = r => {
    const d = Math.round((r - 1) * 100), v = Math.round(buySpeed(r) * 100);
    if (d > 0) return `<span class="${v < 60 ? 'warn' : ''}">Piyasanın %${d} üstünde · alım hızı %${v}</span>`;
    if (d < 0) return `<span class="up">Piyasanın %${-d} altında · alım hızı %${v}</span>`;
    return 'Piyasa fiyatında · alım hızı %100';
  };
  // Para birimi: oyun içinde her tutar Türk lirası olarak tutulur; ekranda oyuncunun seçtiği birimde gösterilir.
  const CUR = { TRY: { n: 'Türk lirası', sym: '₺' }, USD: { n: 'ABD doları', sym: '$' }, EUR: { n: 'Euro', sym: '€' } };
  const rate = c => (c === 'TRY' || !s || !s.mkt ? 1 : s.mkt.px[c]);
  const disp = n => n / rate(s ? s.cur || 'TRY' : 'TRY');
  const sym = () => CUR[(s && s.cur) || 'TRY'].sym;
  const fmt = n => { const v = disp(n), big = Math.abs(v) >= 1e6; return (v < 0 ? '−' : '') + sym() + (Math.abs(v) >= 1e9 ? (Math.abs(v) / 1e9).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' mlr' : big ? (Math.abs(v) / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' mn' : Math.abs(Math.round(v)).toLocaleString('tr-TR')); };
  const fmt1 = n => { const v = disp(n), d = Math.abs(v) < 100 ? 2 : 0; return sym() + v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function emptyStats() { return { inc: {}, exp: {} }; }
  function newGame() {
    s = {
      v: 3, cur: 'TRY', landIdx: 1, money: START_MONEY, t: 8 * 60, lastHour: 8, speed: 1, nextId: 100, nextPlot: 2, totalIncome: 0,
      plots: [{ id: 1, region: 'kirsal', rented: true, size: 10, ref: 10 * R.kirsal.up, b: null, inv: {}, last: -1e9, paid: 0 }],
      mult: {}, hist: {}, rivals: {}, unread: 0, workers: [], cands: {}, listings: [], mine: [], auctions: [], events: [], news: [],
      today: emptyStats(), prev: emptyStats(), goals: [], freeSwap: true, lastEvent: '', nextListAt: 0,
    };
    for (const k of PK) { s.mult[k] = 1; s.hist[k] = [1]; }
    s.mkt = newMarket(); s.pf = { cost: {}, DEP: 0 };
    for (const r in R) { s.rivals[r] = {}; for (const k of PK) if (P[k].d) s.rivals[r][k] = [rnd(0.97, 1.1), rnd(0.97, 1.1)]; }
    for (const r in R) s.cands[r] = genCands(r);
    genListings();
    spawnAuction();
    news('Tezgâh açıldı', 'Kırsal’da kiralık bir arsan ve ' + fmt(START_MONEY) + ' sermayen var. Tarla ya da dükkân kurmaya yeter; fabrika için büyümen gerekecek. İlk iki gün kira ve vergi alınmaz.');
    ui.dest = 1;
    initComp();
    migrate();
  }
  // Sayfa gizliyken oyun ilerlemez; kayıt zamanı gizlendiği ana sabitlenir ki uygulama kapatılırsa bu süre çevrim dışı ilerleme olarak telafi edilsin.
  let hiddenAt = 0;
  function save() { s.savedAt = hiddenAt || Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* depolama yoksa oyun yine çalışır */ } }
  // Uygulama kapalıyken ya da arka plandayken geçen gerçek süreyi 1× hızda oynatır ve özetini hazırlar.
  // Oyun duraklatılmışsa zaman işlemez.
  function catchUp(ms) {
    if (!(ms > 0) || !s.speed) return;
    const min = Math.min(AWAY_MAX, Math.floor(ms * AWAY_RATE));
    if (min < 5) return;
    const stockV = () => s.plots.reduce((a, pl) => a + (pl.b ? Object.entries(pl.inv).reduce((b, [p, n]) => b + (P[p] ? n * wSell(pl, p) : 0), 0) : 0), 0);
    const log = { min, capped: ms * AWAY_RATE > AWAY_MAX, inc: {}, exp: {}, money: s.money, news: s.news.length, st0: stockV() };
    awayLog = log;
    for (let i = 0; i < min; i += 5) step(5);
    awayLog = null;
    log.news = Math.max(0, s.news.length - log.news); log.stock = stockV() - log.st0;
    if (min >= AWAY_MIN) ui.away = log;
  }
  function load() {
    try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.v === 3 && Array.isArray(d.plots)) { s = d; for (const pl of s.plots) if (pl.b && !pl.b.out) pl.b.out = {}; if (!s.workers) { s.workers = []; s.cands = {}; for (const r in R) s.cands[r] = genCands(r); } migrate(); return true; } } catch (e) { /* yoksay */ }
    return false;
  }

  // ---------- Ekonomi yardımcıları ----------
  const price = p => P[p].ref * s.mult[p];
  // Bir birimlik alım-satımın piyasa fiyatına etkisi: birimin değeri arttıkça etki büyür (eski ölçekle aynı aralıkta)
  // Ulusal piyasa büyüktür: tek oyuncunun alımı fiyatı az etkiler. Fabrika ölçeğinde alım-satım fiyatı tavana ya da tabana itmesin.
  const impact = p => Math.min(15, P[p].ref / 1600) / B[P[p].b].scale / depth();
  // Pazardaki bir ilanın saatlik satış hızı: ürünün üretildiği binanın ölçeğiyle büyür (fabrika malının alıcısı da çoktur)
  const listRate = p => 15 * B[P[p].b].scale * depth();
  const retailRef = p => price(p) * RETAIL;
  const activeEvents = () => s.events.filter(e => s.t >= e.start && s.t < e.end);
  function demandMult(region, p) { let m = 1; for (const e of activeEvents()) { const d = EVENTS[e.key].d; if (d && d.ps.includes(p) && (!d.region || d.region === region)) m *= d.m; } return m; }
  function yieldMult(region, b, p) { let m = (R[region].bonus === b ? R[region].bm || 1.25 : 1) * seasonYield(p); for (const e of activeEvents()) { const y = EVENTS[e.key].y; if (y && y.b === b && y.region === region) m *= y.m; } return m; }
  function transMult() { let m = perk('tr') * (s.comp && s.comp.holding ? HOLD_PERK : 1); for (const e of activeEvents()) if (EVENTS[e.key].tr) m *= EVENTS[e.key].tr; return m; }
  // Taşıma: ton başına sabit ücret + bölge adımı başına ücret (yaklaşık 3 TL/ton-km, bir adım ≈ 200 km)
  const trans = (qty, p, from, to) => qty * P[p].kg / 1000 * (TR_FIXED + DIST[from][to] * TR_STEP) * transMult();
  const invTotal = pl => Object.values(pl.inv).reduce((a, b) => a + b, 0);
  const cap = pl => (pl.b ? B[pl.b.type].cap * (pl.b.level + (pl.b.parts || []).length) : 0);
  // Üretim binasında seviye partiyi büyütür: 1. seviye 10, 2. seviye 15, 3. seviye 20 birim (girdi ve gider de aynı oranda)
  const batch = pl => pl.b.type === 'dukkan' ? 1 : B[pl.b.type].scale * (1 + 0.5 * (pl.b.level - 1));
  // Fabrika makineleri bina fiyatına dahil değildir: bir hatta tarif seçilince o ürünün makineleri alınır.
  // Tutarlar 1. seviye kapasite içindir; her kapasite artışı makine bedelinin yarısını ekler. Tarif değişince eski makineler
  // yarı fiyatına satılır. Tarla ve madenin ekipmanı (traktör, ekskavatör) bina fiyatına dahildir.
  // Dayanak ve oyun için yapılan kısaltmalar: tasarım belgesi bölüm 8 (Fabrika makineleri).
  const MACH = { un: 2e6, giysi: 7e6, alet: 10e6, kumas: 13e6, ekmek: 20e6, peynir: 40e6, celik: 80e6 };  // bot testi (Kasım 2026): eski bedellerle fabrika 18-94 günde dönüyordu, sezon 60 gün
  const machCost = (pl, p) => (MACH[p] || 0) * (1 + 0.5 * (pl.b.level - 1));
  const upgCost = pl => B[pl.b.type].cost * pl.b.level + (pl.b.lines || []).reduce((a, ln) => a + (ln.r ? (MACH[ln.r] || 0) * 0.5 : 0), 0);
  // n birimi gerçek miktar olarak yazar: 48 × 100 kg → "4,8 ton", 12 × 1.000 adet → "12.000 adet"
  function qtyTxt(p, n) {
    const m = P[p].u.match(/^([\d.]+) (.+)$/), base = m ? +m[1].replace(/\./g, '') : 1, word = m ? m[2] : P[p].u;
    let v = n * base, w = word;
    if (word.startsWith('kg') && v >= 1000) { v /= 1000; w = 'ton' + word.slice(2); }
    return (+v.toFixed(v < 10 ? 2 : 1)).toLocaleString('tr-TR') + ' ' + w;
  }
  const durTxt = min => min < 60 ? Math.round(min) + ' dk' : (+(min / 60).toFixed(1)).toLocaleString('tr-TR') + ' sa';
  // Bir hattın oyun günü başına üretimi (usta hızı ve bölge/olay verimi dahil)
  // Üretim zinciri (29 Kasım): fabrika girdilerinden birini kendin üretiyorsan fabrika %10 fazla çıkarır.
  const CHAIN_BONUS = 1.1;
  const chainMult = p => Object.keys(P[p].in).some(x => prodsNow().has(x)) ? CHAIN_BONUS : 1;
  const CHAINS = PK.filter(p => P[p].b === 'fabrika' && !PK.some(q => P[q].in[p])).map(top => { const st = []; const walk = p => { for (const x in P[p].in) walk(x); if (!st.includes(p)) st.push(p); }; walk(top); return st; });
  const lineInfo = (pl, p) => { const k = batch(pl), t = P[p].t / (1 + wEff(pl, 'usta')), n = 10 * k * yieldMult(pl.region, pl.b.type, p) * chainMult(p);
    return `Parti ${qtyTxt(p, n)} ${P[p].n.toLocaleLowerCase('tr-TR')} · her ${durTxt(t)} · günde ~${qtyTxt(p, n * 1440 / t)}${chainMult(p) > 1 ? ' · <span class="up">zincir bonusu +%10</span>' : ''}`; };
  // Yeni hat için aynı bölgedeki boş arsalar (binanın genişleyebileceği yer)
  const freePlots = pl => s.plots.filter(x => x !== pl && !x.b && !x.part && x.region === pl.region);
  const plot = id => s.plots.find(p => p.id === id);
  function add(pl, p, q) { pl.inv[p] = (pl.inv[p] || 0) + q; if (pl.inv[p] <= 0) delete pl.inv[p]; }
  function inc(kind, amt) { s.cnt = s.cnt || {}; s.cnt[kind] = (s.cnt[kind] || 0) + 1; if (s.acct && !NOTAX.has(kind)) s.acct.inc += amt; s.money += amt; s.totalIncome += amt; s.today.inc[kind] = (s.today.inc[kind] || 0) + amt; if (awayLog) awayLog.inc[kind] = (awayLog.inc[kind] || 0) + amt; }
  function exp(kind, amt) { if (kind === 'İnşaat' || kind === 'Makine') s.invDay = (s.invDay || 0) + amt; if (s.acct && !NOTAX.has(kind)) s.acct.exp += amt; s.money -= amt; s.today.exp[kind] = (s.today.exp[kind] || 0) + amt; if (awayLog) awayLog.exp[kind] = (awayLog.exp[kind] || 0) + amt; }
  // Hedef ödülü, temettü ve faiz kasaya girer ama ticari gelir sayılmaz (totalIncome'a eklenmez).
  // inPlace: tutar kasaya değil başka yere (ör. mevduat bakiyesine) eklendi, yalnızca kayda geçer.
  function finInc(kind, amt, inPlace) { if (!inPlace) s.money += amt; s.today.inc[kind] = (s.today.inc[kind] || 0) + amt; if (awayLog) awayLog.inc[kind] = (awayLog.inc[kind] || 0) + amt; }
  const reward = amt => finInc('Hedef ödülü', amt);
  const mineQueue = p => s.mine.filter(l => l.p === p && l.qty > 0).sort((a, b) => a.price - b.price || a.id - b.id);
  // Tek seferlik tam iadeli bina değişimi yalnızca ücretsiz dönemde (ilk 2 oyun günü) geçerli (inceleme: hak hiç bitmiyordu)
  const freeSwapOk = () => s.freeSwap && s.t < FREE_UNTIL;
  function rentOn(pl, amt) { if (pl.rented && s.t >= FREE_UNTIL) exp('Kira', amt * RENT); }
  // Türkçe ek: özel ada ya da sayıya kesme işaretiyle -e/-a, -de/-da/-te/-ta, -deki/-daki ekler (ünlü uyumu ve sertleşme)
  const NUMW = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], TENW = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  function ek(w, k) {
    const x = String(w), n = +x, sp = /^\d+$/.test(x) ? (n % 10 ? NUMW[n % 10] : n % 100 ? TENW[(n % 100) / 10] : n % 1000 ? 'yüz' : 'bin') : x.toLocaleLowerCase('tr-TR');
    const v = (sp.match(/[aeıioöuü]/g) || ['e']).pop(), back = 'aıou'.includes(v) && !/(pol|rol|saat|kalp|gol)$/.test(sp), endV = /[aeıioöuü]$/.test(sp), hard = /[fstkçşhp]$/.test(sp);
    const a = back ? 'a' : 'e', loc = (hard ? 't' : 'd') + a;
    return x + '’' + (k === 'e' ? (endV ? 'y' : '') + a : k === 'de' ? loc : loc + 'ki');
  }
  function news(title, body, alert) { s.news.unshift({ t: s.t, title, body }); if (s.news.length > 40) s.news.pop(); if (ui.tab !== 'news') s.unread = (s.unread || 0) + 1; if (alert && !awayLog) toast(title); }
  function shopRate(pl, p) {
    const pr = pl.b.prices[p] || retailRef(p), ref = retailRef(p) * qPrem(p);
    const A = Math.pow(ref / pr, 2) * (1 + 0.1 * (pl.b.level - 1));
    const D = (P[p].d || 0) * R[pl.region].dm * demandMult(pl.region, p) * buySpeed(pr / ref) * brandShop() * depth();
    const RA = s.rivals[pl.region][p].reduce((a, m) => a + 1 / (m * m), 0);
    return D * A / (A + RA + 1);
  }
  // Rakip dükkânlar: her bölgede her ürün için iki rakip; fiyatları olağan perakende fiyatının katı olarak tutulur
  const rivalLo = (region, p) => Math.min(...s.rivals[region][p]) * retailRef(p);
  const rivalAvg = (region, p) => s.rivals[region][p].reduce((a, b) => a + b, 0) / s.rivals[region][p].length * retailRef(p);
  function rivalsMove() {
    for (const r in R) for (const p in s.rivals[r]) {
      let pm = Infinity;
      for (const pl of s.plots) if (pl.b && pl.b.type === 'dukkan' && pl.region === r && (pl.inv[p] || 0) > 0) pm = Math.min(pm, (pl.b.prices[p] || retailRef(p)) / retailRef(p));
      s.rivals[r][p] = s.rivals[r][p].map(m => (pm < m && Math.random() < 0.3) ? clamp(pm - 0.01, 0.72, 1.3) : clamp(m + (1.02 - m) * 0.05 + rnd(-0.01, 0.01), 0.72, 1.3));
    }
  }
  // Dükkânın rafındaki ürünler: stokta olanlar ve kuralı tanımlı olanlar
  const shelf = pl => [...new Set([...Object.keys(pl.inv), ...Object.keys(pl.b.rule), ...Object.keys(pl.b.auto).filter(p => pl.b.auto[p])])].filter(p => P[p]);
  const shopCost = (pl, p) => pl.b.cost[p] || price(p) * wBuy();
  // Raf fiyatında saatlik net kâr: kira ve KDV düşülmüş birim kâr × saatlik satış
  function shopProfitHr(pl, p, pr) {
    const old = pl.b.prices[p]; pl.b.prices[p] = pr;
    const c = shopCost(pl, p), unit = pr * (pl.rented ? 1 - RENT : 1) - c - Math.max(0, pr - c) * kdvRate(p) / (1 + kdvRate(p));
    const v = unit * shopRate(pl, p); pl.b.prices[p] = old; return v;
  }
  // "En kârlı fiyat" kuralı: piyasa fiyatının %70–150'si arasında saatlik kârı en yüksek yapan fiyat.
  // Oyuncunun talep eğrisini elle taraması gerekmesin (Ticarium'da bunu yalnızca hesap yapan buluyordu).
  function bestPrice(pl, p) {
    const ref = retailRef(p), lo = ruleFloor(pl, p); let best = Math.max(lo, ref), bv = -Infinity;
    for (let m = 0.7; m <= 1.501; m += 0.02) { const pr = Math.round(Math.max(lo, ref * m) * 10) / 10, v = shopProfitHr(pl, p, pr); if (v > bv) { bv = v; best = pr; } }
    return best;
  }
  // Fiyat kutusunun altındaki canlı önizleme: yazarken satış hızı ve saatlik kâr değişir, en kârlı fiyat yanında durur
  function pvTxt(pl, p, pr) {
    const old = pl.b.prices[p]; pl.b.prices[p] = pr; const n = shopRate(pl, p); pl.b.prices[p] = old;
    const g = shopProfitHr(pl, p, pr), b = bestPrice(pl, p), gb = shopProfitHr(pl, p, b);
    return `${speedNote(pr / retailRef(p))} · saatte ≈${n.toFixed(1)} satış, <b class="${g >= 0 ? 'up' : 'warn'}">≈${fmt(g)} kâr</b>`
      + (gb - g > 1 ? ` · <span class="muted">en kârlı ${fmt1(b)} (≈${fmt(gb)})</span>` : ' · <span class="up">en kârlı fiyattasın</span>');
  }
  function ruleFloor(pl, p) { const r = pl.b.rule[p]; return shopCost(pl, p) * (1 + (r ? r.margin : 0.1)) / (pl.rented ? 1 - RENT : 1); }
  function applyRule(pl, p) {
    const r = pl.b.rule[p]; if (!r || r.mode === 'elle' || !P[p].d) return;
    if (r.mode === 'kar') { pl.b.prices[p] = bestPrice(pl, p); return; }
    const target =r.mode === 'ucuz' ? rivalLo(pl.region, p) * 0.99 : rivalAvg(pl.region, p);
    pl.b.prices[p] = Math.round(Math.min(retailRef(p) * 1.5, Math.max(ruleFloor(pl, p), target)) * 10) / 10;
  }
  // Satın alma: pazardaki ilanlar ve sistem toptancısı, teslim fiyatına göre
  function sources(p, region) {
    const src = s.listings.filter(l => l.p === p).map(l => ({ l, unit: l.price + trans(1, p, l.region, region) }));
    src.push({ l: null, unit: price(p) * wBuy() + trans(1, p, region, region) });
    return src.sort((a, b) => a.unit - b.unit);
  }
  // n birim almanın ortalama birim maliyeti: ucuz ilanlar miktarları kadar, kalanı toptancıdan (inceleme: tahmin hepsini en ucuz ilandan sayıyordu)
  function buyAvg(p, region, n) {
    let left = Math.max(1, n), cost = 0;
    for (const x of sources(p, region)) { const q = x.l ? Math.min(left, x.l.qty) : left; cost += q * x.unit; left -= q; if (left <= 0) break; }
    return cost / Math.max(1, n);
  }
  const crew = pl => s.workers.filter(w => w.plot === pl.id);
  const slots = pl => (pl.b ? pl.b.level : 0);
  const wEff = (pl, type) => pl && pl.b ? Math.min(type === 'satis' ? 9 : 0.3, crew(pl).filter(w => w.type === type).reduce((a, w) => a + WK[type].eff[w.star - 1], 0)) : 0;
  const shelfMax = pl => 3 * pl.b.level + wEff(pl, 'satis');
  const stars = n => '<span aria-label="' + n + ' / 3 yıldız">' + '★'.repeat(n) + '<span class="muted">' + '☆'.repeat(3 - n) + '</span></span>';
  function genCands(region) {
    const w = REG_WK[region], types = Object.keys(w).flatMap(k => Array(w[k]).fill(k));
    return Array.from({ length: 4 }, () => {
      const type = pick(types), r = Math.random(), star = r < 0.6 ? 1 : r < 0.9 ? 2 : 3;
      return { id: s.nextId++, name: pick(NAMES), type, star, wage: Math.round(WK[type].wage[star - 1] * rnd(0.85, 1.15)) };
    });
  }
  function fireCrew(pl, why) { const c = crew(pl); if (c.length) { s.workers = s.workers.filter(w => w.plot !== pl.id); news('İşçiler ayrıldı', c.map(w => w.name).join(', ') + ' ' + why + ' işten ayrıldı.'); } }
  // Kârı görünür kılmak için: bir arsadaki malın yaklaşık birim maliyeti (üretilen mal: parti gideri + girdilerin piyasa değeri)
  function unitCost(pl, p) {
    if (!pl || !pl.b) return null;
    if (pl.b.type === 'dukkan') return pl.b.cost[p] || null;
    const ln = pl.b.lines.find(l => l.r === p); if (!ln) return null;
    const k = batch(pl), out = Math.max(1, Math.round(10 * k * yieldMult(pl.region, pl.b.type, p)));
    const inCost = Object.entries(P[p].in).reduce((a, [x, q]) => a + q * k * price(x), 0);
    return (P[p].op * k * (1 - wEff(pl, 'mudur')) + inCost) / out;
  }
  // Üretim arsasının yaklaşık günlük kârı (toptancıya satış fiyatıyla, kira dahil)
  function dayProfit(pl) {
    if (!pl.b || pl.b.type === 'dukkan') return null;
    let v = 0;
    for (const ln of pl.b.lines) { if (!ln.r) continue; const c = unitCost(pl, ln.r), k = batch(pl), out = Math.round(10 * k * yieldMult(pl.region, pl.b.type, ln.r)), ws = wSell(pl, ln.r) * (pl.rented ? 1 - RENT : 1); v += (ws - c) * out * 1440 / (P[ln.r].t / (1 + wEff(pl, 'usta'))); }
    return v;
  }
  const fmtFull = n => (n < 0 ? '−' : '') + sym() + Math.round(Math.abs(disp(n))).toLocaleString('tr-TR');
  function buildEst(pl, t) {
    if (t === 'dukkan') return null;
    let best = null;
    for (const p of PK) {
      if (P[p].b !== t) continue;
      const k = B[t].scale, out = 10 * k * yieldMult(pl.region, t, p);
      const cost = P[p].op * k + Object.entries(P[p].in).reduce((a, [x, q]) => a + q * k * price(x) * wBuy(), 0);
      const sell = price(p) * (R[pl.region].wsell || W_SELL) * (pl.rented ? 1 - RENT : 1);
      const day = (out * sell - cost) * 1440 / P[p].t, inv = B[t].cost + (MACH[p] || 0);
      if (!best || day > best.day) best = { p, day, inv, pay: day > 0 ? inv / day : Infinity };
    }
    return best;
  }
  // Orta oyunun büyük adımı: kendi ham maddeni işleyen fabrika. Rehber ve ilk hedefler bittikten sonra ana ekranda
  // birikim çubuğu olarak görünür; para yetince boş arsaya ya da artırmaya götürür (denetim: bot 5 günde tek tarlada kalıyordu).
  function bigStep() {
    if (tutOn() || s.plots.some(pl => pl.b && pl.b.type === 'fabrika')) return null;
    const mine = new Set(myProds()), pl0 = s.plots.find(pl => !pl.part) || s.plots[0];
    let best = null;
    for (const p of PK) {
      if (P[p].b !== 'fabrika') continue; const src = Object.keys(P[p].in).find(x => mine.has(x)); if (!src) continue;
      const k = B.fabrika.scale, out = 10 * k, cost = P[p].op * k + Object.entries(P[p].in).reduce((a, [x, q]) => a + q * k * price(x) * W_SELL, 0);
      const day = (out * price(p) * W_SELL - cost) * 1440 / P[p].t; const inv = B.fabrika.cost + (MACH[p] || 0); if (day > 0 && (!best || inv / day < best.inv / best.day)) best = { p, src, day, inv };  // en kısa sürede kendini ödeyen
    }
    if (!best || !pl0) return null;
    const empty = s.plots.find(pl => !pl.b && !pl.part), land = empty ? 0 : Math.min(...s.auctions.filter(a => !a.plot).map(a => Math.max(a.start, a.bid * 1.05)), 3e6);
    return { ...best, empty, need: best.inv + land };
  }
  function bigStepCard() {
    const b = bigStep(); if (!b) return '';
    const f = clamp(s.money / b.need, 0, 1), ok = f >= 1;
    return `<div class="card bigstep"><div class="row head"><h3>Sıradaki büyük adım</h3><span class="tag ${ok ? 'own' : ''}">${ok ? 'Paran yetiyor' : '%' + Math.floor(f * 100)}</span></div>
      <div class="bsflow" aria-hidden="true"><span class="dico">${ic(b.src, 30)}</span><span class="arr">→</span><span class="dico">${ic('fabrika', 30)}</span><span class="arr">→</span><span class="dico">${ic(b.p, 30)}</span></div>
      <p class="small"><b>Fabrika kur:</b> ürettiğin ${P[b.src].n.toLocaleLowerCase('tr-TR')} ile ${P[b.p].n.toLocaleLowerCase('tr-TR')} yap. Tahmini kâr <b class="up">≈${fmt(b.day)}/gün</b>.</p>
      <div class="bar"><i style="width:${(f * 100).toFixed(1)}%"></i></div><div class="row small"><span class="muted num">${fmt(Math.max(0, s.money))} / ${fmt(b.need)}</span><span class="muted">${b.empty ? 'bina + makine' : 'arsa + bina + makine'}</span></div>
      ${ok ? `<div class="row">${b.empty ? btn('Arsa ' + b.empty.id + '’e fabrika kur', 'wopen', { plot: b.empty.id }) : btn('Fabrika için arsa al', 'tab', { v: 'auction' })}</div>` : ''}</div>`;
  }
  function buildTags(pl) {
    const e = {}; for (const k in B) e[k] = buildEst(pl, k);
    const ks = Object.keys(e).filter(k => e[k] && e[k].day > 0);
    const top = ks.sort((a, b) => e[b].day - e[a].day)[0], fast = [...ks].sort((a, b) => e[a].pay - e[b].pay)[0];
    return { e, top, fast };
  }
  const estTxt = x => x ? (x.day > 0 ? `${pname(x.p)} ile günde ≈ ${fmt(x.day)} · ${Math.max(1, Math.ceil(x.pay))} günde kendini öder${MACH[x.p] ? ' (makine ' + fmt(MACH[x.p]) + ' dahil)' : ''}` : 'Bugünkü fiyatlarla kâr etmiyor') : 'Kâr rafa koyduğun mala ve fiyatına bağlı';
  function addCost(pl, p, q, unit) { if (!pl.b || pl.b.type !== 'dukkan') return; const old = pl.inv[p] || 0; pl.b.cost[p] = (old * (pl.b.cost[p] || unit) + q * unit) / (old + q); }
  function purchase(to, p, q, l) {
    const unit = (l ? l.price : price(p) * wBuy() * (1 - wEff(to, 'mudur'))), tu = trans(1, p, l ? l.region : to.region, to.region) * (1 - wEff(to, 'sofor'));
    q = Math.min(q, l ? l.qty : Infinity, cap(to) - invTotal(to), Math.floor(s.money / (unit + tu)));
    if (q <= 0) return 0;
    exp('Mal alımı', unit * q); exp('Taşıma', tu * q); addCost(to, p, q, unit + tu); add(to, p, q);
    route(l ? regPos(l.region) : regPos(to.region), plotPos(to), p, qtyTxt(p, q) + ' → Arsa ' + to.id);
    if (l) { l.qty -= q; if (l.qty <= 0) s.listings = s.listings.filter(x => x !== l); }
    s.mult[p] = clamp(s.mult[p] + 0.00002 * impact(p) * q, 0.6, 1.5);
    return q;
  }
  function supply(pl, p, q, maxUnit) {
    let got = 0;
    for (const x of sources(p, pl.region)) { if (q - got <= 0 || x.unit > maxUnit) break; got += purchase(pl, p, q - got, x.l); }
    return got;
  }
  function autoRestock(pl, p) {
    if (!AUTO) return;
    const m = pl.b.auto[p]; if (!m || !P[p].d) return;
    const have = pl.inv[p] || 0; if (have >= 20) return;
    supply(pl, p, Math.min(60 - have, cap(pl) - invTotal(pl)), price(p) * m);
  }
  // Üretim çıktısının otomatik yönetimi: başka arsanın deposuna taşı ya da piyasa fiyatından ilana koy
  // Depo dolunca toptancıya sat: oyuncu kartta kapatabilir. Toptancı fiyatı pazardan düşüktür; daha iyi fiyat isteyen elle satar.
  function fullSell(pl) {
    const ins = lineInputs(pl); let v = 0;
    // Depo dolunca önce açık sözleşmeye teslim edilir (toptancıdan daha çok öder, ceza riskini kaldırır)
    let dn = 0; for (const x of s.deals.active) if (!ins.has(x.p) && (pl.inv[x.p] || 0) > 0 && x.got < x.qty) dn += deliver(x);
    if (dn) s.deals.active = s.deals.active.filter(y => y.got < y.qty);
    for (const p of Object.keys(pl.inv)) {
      if (ins.has(p)) continue;
      const to = s.plots.find(o => o !== pl && o.b && o.b.lines && lineInputs(o).has(p) && cap(o) - invTotal(o) >= 10);
      if (!to) continue;
      const n = Math.min(pl.inv[p] || 0, cap(to) - invTotal(to)), c = trans(n, p, pl.region, to.region) * (1 - Math.max(wEff(pl, 'sofor'), wEff(to, 'sofor')));
      if (n > 0 && s.money >= c) { exp('Taşıma', c); addCost(to, p, n, price(p) + c / n); add(pl, p, -n); add(to, p, n); }
    }
    for (const p of Object.keys(pl.inv)) { const q = pl.inv[p] || 0; if (q <= 0 || ins.has(p)) continue; v += q * wSell(pl, p) * (pl.rented ? 1 - RENT : 1); A.sellw({ plot: pl.id, p, q, quiet: 1 }); }
    if (v > 0) { pl.b.wsLog = (pl.b.wsLog || []).filter(x => s.t - x[0] < 1440).concat([[s.t, v]]); }
  }
  const lineInputs = pl => new Set(pl.b.lines.flatMap(ln => ln.r ? Object.keys(P[ln.r].in) : []));
  function autoOut(pl) {
    if (!AUTO) return;
    const inputs = lineInputs(pl);
    for (const [p, rule] of Object.entries(pl.b.out || {})) {
      if (!rule || inputs.has(p)) continue;
      const q = pl.inv[p] || 0;
      if (rule.startsWith('ship:')) {
        const to = plot(+rule.slice(5));
        if (q < 10 || !to || !to.b) continue;
        const n = Math.min(q, cap(to) - invTotal(to)); if (n <= 0) continue;
        const c = trans(n, p, pl.region, to.region) * (1 - Math.max(wEff(pl, 'sofor'), wEff(to, 'sofor'))); if (s.money < c) continue;
        exp('Taşıma', c); add(pl, p, -n); addCost(to, p, n, price(p) + c / n); add(to, p, n);
      } else if (outAuto(rule) && !held(p)) {
        let l = s.mine.find(x => x.auto && x.plot === pl.id && x.p === p);
        const q = freeQty(pl, p);
        if (q > 0) {
          if (!l) { l = { id: s.nextId++, p, qty: 0, price: 0, acc: 0, auto: true, plot: pl.id }; s.mine.push(l); }
          l.qty += q; add(pl, p, -q); pl.last = s.t;
        }
        if (l) l.price = outUnit(p, rule);
      }
    }
  }
  // Otomatik ilan fiyatı: 'list:0.9' piyasaya göre oran (piyasayla birlikte değişir), 'fix:12.5' sabit birim fiyat
  const outUnit = (p, rule) => rule.startsWith('fix:') ? +rule.slice(4) : Math.round(price(p) * qPrem(p) * +rule.slice(5) * 10) / 10;
  const outAuto = r => !!r && (r.startsWith('list:') || r.startsWith('fix:'));
  function autoInputs(pl, ln) {
    if (!AUTO) return;
    const m = batch(pl);
    for (const [k, q] of Object.entries(P[ln.r].in)) {
      const have = pl.inv[k] || 0;
      if (have < q * m) supply(pl, k, Math.min(3 * q * m - have, cap(pl) - invTotal(pl)), price(k) * ln.auto);
    }
  }
  function checkRank() {
    const nx = RANKS[rankNow() + 1];
    if (!nx || netWorth() < nx.at) return;
    s.rank = rankNow() + 1;
    const day = Math.floor(s.t / 1440) + 1;
    news('Yeni unvan: ' + nx.n, 'Net değerin ' + fmt(nx.at) + ' sınırını aştı (' + day + '. gün). Açılan ayrıcalık: ' + nx.perk + '.', true);
    for (const r in R) if (R[r].rank === s.rank) { spawnAuction(null, r); news('Yeni bölge açıldı: ' + R[r].n, R[r].note.split(' · ')[0] + '. Artırma sekmesinde ilk arsası satışta.', true); }
  }
  function landValue() { return s.plots.filter(p => !p.rented).reduce((a, p) => a + p.ref, 0); }
  function netWorth() {
    let v = s.money + landValue();
    for (const pl of s.plots) { if (pl.b) v += pl.b.spent * 0.5; for (const p in pl.inv) v += pl.inv[p] * price(p) * W_SELL; }
    for (const l of s.mine) v += l.qty * price(l.p) * W_SELL;
    v += portfolioValue() - loanDebt() - (s.taxDue || 0);
    for (const a of s.auctions) { if (a.bidder === 'me') v += a.bid; if (a.plot) v += a.plot.ref; }
    return v;
  }
  // Yıllık emlak vergisi oranı. Boş ya da son günde üretim/satış yapmamış arsaya oyun kuralı olarak 5 kat atıl arsa vergisi uygulanır.
  function taxRate(pl) {
    const base = R[pl.region].tax, built = R[pl.region].u === 'm²' ? TAX_BUILT : base;  // şehir bölgelerinde binalı arsa işyeri oranıyla
    if (pl.part) { const m = plot(pl.part); return m && s.t - m.last < 1440 ? built : built * IDLE_TAX; }
    return !pl.b ? base * IDLE_TAX : (s.t - pl.last < 1440 ? built : built * IDLE_TAX);
  }
  function taxFactor() { const n = s.plots.filter(p => !p.rented).length; return (1 + 0.1 * Math.max(0, n - 1)) * perk('tax'); }
  // Bir oyun günü bir hafta sayıldığı için vergi yıllık tutarın 52'de biridir
  const dailyTax = pl => pl.rented ? 0 : pl.ref * taxRate(pl) * taxFactor() / 52;

  // ---------- Sanal piyasa: döviz, altın, mevduat, hisse ----------
  // Gerçek piyasa değildir; oranlar araştırma raporundaki seviye ve oynaklıklara göre ayarlanmış rastgele yürüyüştür.
  // Bir oyun günü piyasada bir işlem haftası (5 gün) sayılır, yoksa fiyatlar oyun süresince neredeyse kıpırdamaz.
  const MKT_DAYS = 5;
  // Kaynak: reports/Türkiye işletme maliyetleri ve fiyatlar.md (13 Kasım 2026 kapanışları; oynaklıklar tahmindir)
  const FXP = {  // başlangıç kuru (TL), yıllık beklenen değişim, yıllık oynaklık
    USD: { n: 'ABD doları', p0: 50.37, mu: 0.20, vol: 0.06 },   // kontrollü değer kaybı: ayda %1,5-2
    EUR: { n: 'Euro', p0: 55.6, mu: 0.17, vol: 0.10 },
  };
  const GOLD = { n: 'Gram altın', ons0: 3880, mu: 0.12, vol: 0.20, spread: 0.03 };  // ons dolar; bankalarda alış-satış farkı %3-4
  // Bankada döviz alış-satış farkı, hisse komisyonu (binde 2 + %5 BSMV), mevduat yıllık brüt faizi (politika faizi %36)
  const FX_SPREAD = 0.01, COMMISSION = 0.002 * 1.05, DEPOSIT_RATE = 0.36;
  const INDEX = { p0: 11843, mu: 0.38, vol: 0.30, crash: 0.015 };  // TZ-30, BIST 100 seviyesinde başlar; crash: bir günde sert düşüş olasılığı
  // Kurgusal şirketler; her biri oyundaki ürünlere bağlıdır: o ürünlerin fiyatı yükselince hissesi de destek bulur
  const STOCKS = {
    AUN: { n: 'Anadolu Un', sec: 'Gıda', p0: 48, beta: 0.8, vol: 0.32, div: 0.03, ps: ['un', 'ekmek', 'bugday'] },
    YSU: { n: 'Yayla Süt', sec: 'Gıda', p0: 36, beta: 0.7, vol: 0.30, div: 0.025, ps: ['sut', 'peynir'] },
    ETK: { n: 'Ege Tekstil', sec: 'Tekstil', p0: 22, beta: 1.1, vol: 0.42, div: 0.01, ps: ['pamuk', 'kumas', 'giysi'] },
    DMC: { n: 'Demirkaya Çelik', sec: 'Metal', p0: 64, beta: 1.2, vol: 0.40, div: 0.02, ps: ['celik', 'alet', 'demir'] },
    KMD: { n: 'Kuzey Madencilik', sec: 'Madencilik', p0: 31, beta: 1.3, vol: 0.48, div: 0.0, ps: ['komur', 'demir'] },
    PZM: { n: 'Pazar Marketler', sec: 'Perakende', p0: 120, beta: 0.9, vol: 0.30, div: 0.02, ps: ['ekmek', 'peynir', 'giysi'] },
  };
  const ASSETS = ['USD', 'EUR', 'XAU', ...Object.keys(STOCKS)];
  const assetName = a => a === 'XAU' ? GOLD.n : FXP[a] ? FXP[a].n : STOCKS[a].n;
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const avgMult = ps => ps.reduce((a, p) => a + s.mult[p], 0) / ps.length;
  // TZ-30: altı hissenin başlangıca göre eşit ağırlıklı ortalaması; m.fac hisseleri birlikte sürükleyen genel piyasa etkeni
  const idxOf = m => INDEX.p0 * Object.keys(STOCKS).reduce((a, k) => a + m.px[k] / STOCKS[k].p0, 0) / Object.keys(STOCKS).length;
  function newMarket() {
    const px = { USD: FXP.USD.p0, EUR: FXP.EUR.p0, ons: GOLD.ons0 };
    px.XAU = px.ons * px.USD / 31.1035;
    for (const k in STOCKS) px[k] = STOCKS[k].p0;
    const m = { px, hist: {}, idx: INDEX.p0, idxHist: [INDEX.p0], link: {}, open: {} };
    for (const a of ASSETS) { m.hist[a] = [px[a]]; m.open[a] = px[a]; }
    for (const k in STOCKS) m.link[k] = avgMult(STOCKS[k].ps);
    return m;
  }
  // Saatlik fiyat adımı: log getiri = beklenen + oynaklık × rastgele şok. Hisseler genel endekse (beta) ve bağlı ürün fiyatlarına tepki verir.
  function marketHour(h) {
    const m = s.mkt, dt = MKT_DAYS / 252 / 24, sq = Math.sqrt(dt), step1 = (mu, vol, z) => Math.exp((mu - vol * vol / 2) * dt + vol * sq * z);
    for (const c in FXP) m.px[c] *= step1(FXP[c].mu, FXP[c].vol, gauss());
    m.px.ons *= step1(GOLD.mu, GOLD.vol, gauss());
    m.px.XAU = m.px.ons * m.px.USD / 31.1035;
    const zi = gauss(), ri = step1(INDEX.mu, INDEX.vol, zi);
    m.fac = (m.fac || m.idx) * ri;
    for (const k in STOCKS) {
      const st = STOCKS[k], idio = Math.sqrt(Math.max(0.01, st.vol * st.vol - (st.beta * INDEX.vol) ** 2));
      const now = avgMult(st.ps), dLink = Math.log(now / (m.link[k] || now)); m.link[k] = now;
      m.px[k] *= Math.exp(st.beta * Math.log(ri) + (INDEX.mu * (1 - st.beta)) * dt - idio * idio / 2 * dt + idio * sq * gauss() + 0.6 * dLink);
    }
    m.idx = idxOf(m);
    if (h % 2 === 0) { for (const a of ASSETS) { m.hist[a].push(m.px[a]); if (m.hist[a].length > 48) m.hist[a].shift(); } m.idxHist.push(m.idx); if (m.idxHist.length > 48) m.idxHist.shift(); }
  }
  function marketDay() {
    const m = s.mkt, pf = s.pf;
    // Temettü: yıllık verimin bir oyun gününe (MKT_DAYS işlem günü) düşen payı
    let div = 0; for (const k in STOCKS) div += (pf[k] || 0) * m.px[k] * STOCKS[k].div * MKT_DAYS / 252;
    if (div > 0.5) finInc('Temettü', div);
    // Vadeli mevduat: brüt faizden %15 stopaj düşülür
    if (pf.DEP > 0) { const it = pf.DEP * DEPOSIT_RATE * 7 / 365 * 0.85; pf.DEP += it; finInc('Mevduat faizi', it, true); }
    // Ender kriz günü: endeks %6-9 düşer, devre kesici çalışır; hisseler betalarına göre etkilenir, altın ve dolar biraz yükselir
    if (Math.random() < INDEX.crash) {
      const f = rnd(0.06, 0.09); m.fac = (m.fac || m.idx) * (1 - f);
      for (const k in STOCKS) m.px[k] *= 1 - f * STOCKS[k].beta * rnd(0.8, 1.2);
      m.idx = idxOf(m);
      m.px.USD *= 1 + f / 4; m.px.EUR *= 1 + f / 4; m.px.ons *= 1 + f / 6; m.px.XAU = m.px.ons * m.px.USD / 31.1035;
      news('Borsada sert düşüş', 'TZ-30 endeksi bir günde %' + (f * 100).toFixed(1) + ' düştü, devre kesici devreye girdi. Dolar ve altın değer kazandı.', true);
    }
    const moves = ASSETS.map(a => [a, m.px[a] / m.open[a] - 1]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
    const [a, r] = moves[0];
    if (Math.abs(r) > 0.04) news('Piyasa: ' + assetName(a) + (r > 0 ? ' yükseldi' : ' düştü'), assetName(a) + ' günü %' + Math.abs(r * 100).toFixed(1) + (r > 0 ? ' artıyla' : ' kayıpla') + ' kapattı.');
    for (const x of ASSETS) m.open[x] = m.px[x];
  }
  // Alış ve satış fiyatı: döviz ve altında kur farkı (makas), hissede komisyon
  const spreadOf = a => a === 'XAU' ? GOLD.spread : FXP[a] ? FX_SPREAD : COMMISSION;
  const askPx = a => s.mkt.px[a] * (1 + spreadOf(a) / 2 * (STOCKS[a] ? 2 : 1));
  const bidPx = a => s.mkt.px[a] * (1 - spreadOf(a) / 2 * (STOCKS[a] ? 2 : 1));
  const unitName = a => a === 'XAU' ? 'gram' : FXP[a] ? CUR[a].sym : 'lot';
  function portfolioValue() { let v = s.pf.DEP || 0; for (const a of ASSETS) v += (s.pf[a] || 0) * bidPx(a); return v; }
  // Tutar (TL) karşılığı alım: döviz ve altın kesirli, hisse tam lot alınır
  function trade(a, side, amt) {
    const pf = s.pf;
    if (a === 'DEP') {
      if (side === 'buy') { amt = Math.min(amt, s.money); if (amt <= 0) return 0; s.money -= amt; pf.DEP = (pf.DEP || 0) + amt; return amt; }
      amt = Math.min(amt, pf.DEP || 0); if (amt <= 0) return 0; pf.DEP -= amt; s.money += amt; return amt;
    }
    const whole = !!STOCKS[a];
    if (side === 'buy') {
      let q = Math.min(amt, s.money) / askPx(a); if (whole) q = Math.floor(q); else q = Math.floor(q * 100) / 100;
      if (q <= 0) return 0;
      s.money -= q * askPx(a); pf[a] = (pf[a] || 0) + q;
      pf.cost[a] = (pf.cost[a] || 0) + q * askPx(a); return q;
    }
    let q = Math.min(pf[a] || 0, amt / bidPx(a)); if (whole) q = Math.min(pf[a] || 0, Math.ceil(q)); q = Math.round(q * 100) / 100;
    if (q <= 0) return 0;
    const avg = (pf.cost[a] || 0) / (pf[a] || 1), gain = q * (bidPx(a) - avg);
    s.money += q * bidPx(a); pf.cost[a] -= avg * q; pf[a] -= q; if (pf[a] < 0.005) { pf[a] = 0; pf.cost[a] = 0; }
    const k = gain >= 0 ? 'Yatırım kârı' : 'Yatırım zararı';
    if (gain >= 0) { s.today.inc[k] = (s.today.inc[k] || 0) + gain; } else s.today.exp[k] = (s.today.exp[k] || 0) - gain;
    return q;
  }

  // ---------- Simülasyon ----------
  // Sözleşme rezervi: yürüyen sözleşmelerin kalan ihtiyacı kadar mal dükkânda satılmaz ve pazara otomatik konmaz.
  // Böylece sözleşme için alınan ya da üretilen mal, oyuncu "Ürünü yolla" diyene kadar depoda bekler.
  const reserved = p => (s.deals ? s.deals.active : []).reduce((a, x) => a + (x.p === p ? Math.max(0, x.qty - x.got) : 0), 0);
  const freeQty = (pl, p) => Math.max(0, Math.min(pl.inv[p] || 0, haveAll(p) - reserved(p)));
  function step(dt) {
    s.t += dt;
    for (const pl of s.plots) {
      if (!pl.b) continue;
      if (pl.b.type === 'dukkan') {
        for (const p in pl.inv) {
          if (!P[p].d) continue;
          pl.b.acc[p] = (pl.b.acc[p] || 0) + shopRate(pl, p) * dt / 60;
          const free = freeQty(pl, p); if (free <= 0) { pl.b.acc[p] = 0; continue; }
          const n = Math.min(Math.floor(pl.b.acc[p]), free);
          if (n > 0) {
            pl.b.acc[p] -= n; const pr = pl.b.prices[p] || retailRef(p);
            add(pl, p, -n); sold(p, n); kdv(pl, p, n, pr); inc('Perakende', n * pr); rentOn(pl, n * pr); pl.last = s.t;
            s.mult[p] = clamp(s.mult[p] + 0.00001 * impact(p) * n, 0.6, 1.5);
          }
        }
        continue;
      }
      const k = batch(pl);
      for (const ln of pl.b.lines) {
        if (!ln.r) { ln.st = 'Tarif seç'; continue; }
        if (ln.on === false) { ln.st = 'Durduruldu'; continue; }  // oyuncu 'Üretime başla'ya basana kadar bekler
        const rc = P[ln.r];
        if (ln.busy) {
          ln.prog += dt * (1 + wEff(pl, 'usta'));
          if (ln.prog < rc.t) continue;
          // parti bitti: artan süre bir sonraki partiye devreder, yeni parti aynı adımda başlar
          if (pl.b.type === 'fabrika' && Object.keys(rc.in).some(x => prodsNow().has(x))) { s.cnt = s.cnt || {}; s.cnt.zincir = (s.cnt.zincir || 0) + 1; }
          add(pl, ln.r, ln.out != null ? ln.out : Math.round(10 * k * yieldMult(pl.region, pl.b.type, ln.r))); ln.busy = false; ln.out = null; ln.carry = ln.prog - rc.t; ln.prog = 0; pl.last = s.t;
        }
        const need = Object.entries(rc.in).find(([x, q]) => (pl.inv[x] || 0) < q * k);
        if (need) { ln.st = 'Girdi yok: ' + qtyTxt(need[0], need[1] * k) + ' ' + P[need[0]].n.toLocaleLowerCase('tr-TR'); continue; }
        if (pl.fullNote && invTotal(pl) < cap(pl) * 0.8) pl.fullNote = false;
        // Depo kontrolü: bu partinin gerçek çıktısı + sürmekte olan partilerin çıktısı için yer ayrılır, tüketilecek girdi düşülür
        const outN = Math.round(10 * k * yieldMult(pl.region, pl.b.type, ln.r) * chainMult(ln.r));
        const pending = pl.b.lines.reduce((a, o) => a + (o.busy && o.r ? (o.out != null ? o.out : Math.round(10 * k * yieldMult(pl.region, pl.b.type, o.r))) : 0), 0);
        const over = () => invTotal(pl) - Object.values(rc.in).reduce((a, b) => a + b, 0) * k + outN + pending > cap(pl);
        if (over() && pl.b.wsFull !== false) fullSell(pl);
        if (over()) { ln.st = 'Depo dolu'; if (!pl.fullNote) { pl.fullNote = true; news('Arsa ' + pl.id + ' deposu doldu', B[pl.b.type].n + ' üretimi durdu. Malı sat ya da taşı; Arsam ekranındaki "Hazır malı sat" düğmesi hepsini tek dokunuşla toptancıya satar.', true); } continue; }
        const opc = rc.op * k * (1 - wEff(pl, 'mudur'));
        if (s.money - opc < -overdraft()) { ln.st = 'Para yetersiz'; continue; }
        for (const x in rc.in) add(pl, x, -rc.in[x] * k);
        exp('Üretim', opc); ln.busy = true; ln.out = outN; ln.prog = Math.min(ln.carry || 0, rc.t * 0.99); ln.carry = 0; ln.st = '';
      }
    }
    // Pazardaki ilanlarım: bir ürünün müşteri talebi ilan sayısından bağımsızdır (ilanı bölmek satışı hızlandırmaz).
    // Talep en ucuz ilanın fiyatına göre gelir; alıcılar önce en ucuz ilandan alır.
    if (!s.macc) s.macc = {};
    for (const p of new Set(s.mine.map(l => l.p))) {
      const q = mineQueue(p); if (!q.length) continue;
      s.macc[p] = (s.macc[p] || 0) + listRateAt(p, q[0].price) * dt / 60;
      let n = Math.floor(s.macc[p]); if (n <= 0) continue; s.macc[p] -= n;
      for (const l of q) {
        if (n <= 0) break;
        const m = Math.min(n, l.qty); n -= m; l.qty -= m;
        const v = m * l.price; sold(p, m); inc('Pazar', v); exp('Komisyon', v * COMM); const home = plot(l.plot); if (home) rentOn(home, v);
        s.mult[p] = clamp(s.mult[p] - 0.00002 * impact(p) * m, 0.6, 1.5);
      }
    }
    s.mine = s.mine.filter(l => l.qty > 0);
    for (const p in s.macc) if (!s.mine.some(l => l.p === p)) delete s.macc[p];
    // Artırmalar
    for (const a of s.auctions.filter(a => s.t >= a.end)) endAuction(a);
    s.auctions = s.auctions.filter(a => s.t < a.end);
    while (Math.floor(s.t / 60) > s.lastHour) { s.lastHour++; hourly(s.lastHour); }
    checkRank();
    if (s.compDue) { s.compDue = false; compDay(); }
    checkQuests();
    checkGoals();
  }
  // Rehber ve hedefler oyun duraklatılmışken de ilerler (render her çizimde çağırır)
  // Günün işi: rehber bittikten sonra her gün küçük ve ödüllü bir iş. Oyuncunun o günkü durumuna göre seçilir;
  // ölçüt, iş verildiği andaki sayaca göre artış olarak sayılır ve gün bitince iş yenilenir.
  const DTASK = {
    pazar: { t: () => 'Bugün pazarda 3 kez mal sat', v: () => cnt('Pazar') + cnt('Perakende'), n: () => 3, tab: 'sell' },
    soz: { t: () => 'Bugün bir sözleşmeyi tamamla', v: () => (s.deals && s.deals.done) || 0, n: () => 1, tab: 'company', can: () => !!(s.deals && (s.deals.active.length || s.deals.offers.length)) },
    ciro: { t: n => 'Bugün ' + fmt(n) + ' ciro yap', v: () => Object.entries(s.today.inc).filter(([k]) => k !== 'Hedef ödülü').reduce((a, x) => a + x[1], 0), n: () => Math.max(3e5, Math.round(Object.values(s.prev.inc).reduce((a, b) => a + b, 0) * 1.15 / 1e4) * 1e4), abs: true, tab: 'report' },
    iki: { t: () => 'Bugün iki farklı ürün üret', v: () => prodsNow().size, n: () => 2, abs: true, tab: 'plots', can: () => s.plots.filter(p => p.b).length >= 2 },
  };
  const DQ_REP = 3;
  function newDayTask(day) {
    if (tutOn()) { s.dq = null; return; }
    const ks = Object.keys(DTASK).filter(k => !DTASK[k].can || DTASK[k].can());
    const k = ks[(day || dayNo()) % ks.length], d = DTASK[k], n = d.n();
    s.dq = { k, n, base: d.abs ? 0 : d.v(), day: day || dayNo(), done: false };
  }
  const dqProg = q => clamp((DTASK[q.k].v() - q.base) / q.n, 0, 1);
  function checkDayTask() {
    if (tutOn()) return;
    if (!s.dq || !DTASK[s.dq.k]) newDayTask();
    const q = s.dq; if (q.done || dqProg(q) < 1) return;
    // Ödül para değil güvenilirlik: nakit ödül denge testinde sezon sonu servetini %17–117 şişirdi (bileşik büyüme)
    q.done = true; s.deals.rep = Math.min(100, s.deals.rep + DQ_REP); s.dqN = (s.dqN || 0) + 1;
    news('Günün işi tamamlandı', DTASK[q.k].t(q.n) + '. Ödül: güvenilirlik +' + DQ_REP + ' (sözleşme teklifleri daha iyi fiyat verir). Yarın yeni bir iş var.', true);
  }
  function dayTaskCard() {
    const q = s.dq; if (!q || !DTASK[q.k]) return '';
    const f = dqProg(q), d = DTASK[q.k];
    return `<div class="goal dq ${q.done ? 'ok' : ''}"><span class="small">Günün işi · ödül güvenilirlik +${DQ_REP}${s.dqN ? ' · bugüne dek ' + s.dqN + ' iş' : ''}</span><b>${q.done ? '✓ ' : ''}${d.t(q.n)}</b><div class="bar"><i style="width:${(f * 100).toFixed(0)}%"></i></div>${q.done ? '<span class="small muted">Tamam. Yarın yeni iş gelecek.</span>' : `<span class="small muted num">%${Math.round(f * 100)}</span>`}</div>`;
  }
  function checkGoals() {
    checkTut();
    checkDayTask();
    if (!s.goalK) { s.goalK = {}; if ((s.goals || []).some(Boolean)) for (const g of GOALS) if (g[2](s)) s.goalK[g[0]] = true; }  // eski kayıt: tutmuş hedefler ödülsüz sayılır
    for (let i = 0; i < GOALS.length; i++) if (!goalDone(i) && GOALS[i][2](s)) {
      s.goalK[GOALS[i][0]] = true; reward(GOALS[i][3]);
      news('Hedef tamamlandı: ' + goalText(i), 'Ödül olarak kasana ' + fmt(GOALS[i][3]) + ' eklendi.', true);
    }
    checkAch();
  }

  function holdTick() {
    if (!s.hold) return;
    for (const p in s.hold) if (s.t >= s.hold[p]) { delete s.hold[p]; if (haveAll(p) > 0) news(P[p].n + ' satışa hazır', 'Beklediğin olay başladı; fiyat yükseliyor. Sakladığın ' + P[p].n.toLocaleLowerCase('tr-TR') + ' artık "Hepsini sat" ve otomatik satışta yeniden sayılıyor.', true); }
  }
  function hourly(h) {
    holdTick();
    marketHour(h);
    for (const k of PK) {
      s.mult[k] = clamp(s.mult[k] + (seasonPrice(k) * evPrice(k) - s.mult[k]) * 0.03 + rnd(-0.012, 0.012), 0.6, 1.5);
      if (h % 2 === 0) { s.hist[k].push(s.mult[k]); if (s.hist[k].length > 36) s.hist[k].shift(); }
    }
    for (const a of s.auctions) {
      const next = Math.ceil(Math.max(a.start, a.bid * 1.05));
      if (a.bidder !== 'npc' && a.npc.some(m => m >= next) && Math.random() < 0.55) {
        if (a.bidder === 'me') { s.money += a.bid; news('Teklifin geçildi', R[a.region].n + ' arsası için yeni teklif: ' + fmt(next) + '. Teminatın iade edildi.', true); }
        a.bid = next; a.bidder = 'npc';
        if (a.end - s.t < 60) a.end = s.t + 60;
      }
    }
    if (s.t >= s.nextListAt) genListings();
    rivalsMove();
    for (const w of s.workers) exp('Maaş', w.wage / 24);
    dealsHour();
    for (const pl of s.plots) {
      if (!pl.b) continue;
      if (pl.b.type === 'dukkan') { for (const p of shelf(pl)) { autoRestock(pl, p); applyRule(pl, p); } }
      else { for (const ln of pl.b.lines) if (ln.auto && ln.r) autoInputs(pl, ln); autoOut(pl); }
    }
    if (h % 24 === 0) daily(h / 24);
  }

  function daily(day) {
    s.nwDay = netWorth(); s.invDay = 0;
    s.nwH = (s.nwH || []).concat([s.nwDay]).slice(-14);
    newDayTask(day);
    if (s.t >= FREE_UNTIL) for (const pl of s.plots) { const tx = dailyTax(pl); if (tx > 0) exp('Vergi', tx); }
    { const T = s.today, sum = o => Object.values(o).reduce((a, b) => a + b, 0), inv = ['İnşaat', 'Makine', 'Arsa'].reduce((a, k) => a + (T.exp[k] || 0), 0); s.bestDay = Math.max(s.bestDay || 0, sum(T.inc) - sum(T.exp) + inv - (T.inc['Arsa satışı'] || 0)); }
    s.prev = s.today; s.today = emptyStats();
    marketDay();
    landDay();
    s.compDue = true;
    financeDay(day);
    for (const w of s.workers) {
      const pl = plot(w.plot);
      if (!pl || s.t - pl.last > 1440) continue;
      w.xp = (w.xp || 0) + 1;
      if (w.xp >= 7 && w.star < 3) {
        const ratio = w.wage / WK[w.type].wage[w.star - 1]; w.star++; w.xp = 0; w.wage = Math.round(WK[w.type].wage[w.star - 1] * ratio);
        news(w.name + ' ' + w.star + ' yıldıza çıktı', WK[w.type].n + ' ' + w.name + ' artık ' + WK[w.type].desc(WK[w.type].eff[w.star - 1]) + '. Maaşı günde ' + fmt(w.wage) + ' oldu; istersen İşçiler sekmesinden işten çıkarabilirsin.', true);
      }
    }
    for (const r in R) s.cands[r] = genCands(r);
    for (const e of s.events) if (s.t >= e.end && e.j && s.mkt) for (const k of e.ks || []) s.mkt.px[k] /= 1 + e.j / 2;
    s.events = s.events.filter(e => s.t < e.end);
    let top = PK[0]; for (const k of PK) if (Math.abs(s.mult[k] - 1) > Math.abs(s.mult[top] - 1)) top = k;
    if (Math.abs(s.mult[top] - 1) > 0.08) news('Piyasa: ' + P[top].n + (s.mult[top] > 1 ? ' pahalandı' : ' ucuzladı'), P[top].n + ' fiyatı olağan seviyesinin %' + Math.round(Math.abs(s.mult[top] - 1) * 100) + (s.mult[top] > 1 ? ' üstünde.' : ' altında.'));
    if (s.auctions.filter(a => !a.plot).length < 2) spawnAuction();
    if (day % 2 === 0) announceEvent();
    if (s.money < 0) {
      const fee = -s.money * DEBT_RATE * perk('debt') * coopDebt(); exp('Borç faizi', fee);
      news('Kasan ekside', 'Borcun var: ' + fmt(-s.money) + '. Borca günde %' + (DEBT_RATE * perk('debt') * 100).toLocaleString('tr-TR') + ' faiz işler (yıllık ~%40 ticari kredi); bugün ' + fmt(fee) + ' faiz ödendi. Üretim hatların ek hesap sınırına (' + fmt(overdraft()) + ') kadar çalışmaya devam eder. Borcu kapatmak için mal sat ya da kredi çek.', true);
    }
  }

  function announceEvent() {
    let key = null;
    if (s.mult.alet < 0.88) key = 'insaat'; else if (s.mult.giysi < 0.88) key = 'moda';
    else if (s.mult.ekmek < 0.88 || s.mult.peynir < 0.88) key = 'festival'; else if (s.mult.komur < 0.88) key = 'kis';
    if (!key || key === s.lastEvent) key = pick(Object.keys(EVENTS).filter(k => k !== s.lastEvent));
    s.lastEvent = key;
    const ev = { key, start: s.t + 1440, end: s.t + 1440 * 3 }; s.events.push(ev);
    // Haber borsaya duyuru anında yansır: bağlı hisseler bir kez sıçrar, olay bitince yarısı geri verilir
    const dd = EVENTS[key].d; if (dd && s.mkt) { ev.j = 0.1 * (dd.m - 1); ev.ks = Object.keys(STOCKS).filter(k => STOCKS[k].ps.some(p => dd.ps.includes(p))); for (const k of ev.ks) s.mkt.px[k] *= 1 + ev.j; }
    news(EVENTS[key].title, EVENTS[key].body + ' Yarın başlıyor, iki gün sürecek.', true);
  }

  function genListings() {
    s.listings = [];
    const home = { tarla: ['kirsal', 'kirsal', 'kirsal', 'merkez'], maden: ['dag', 'dag', 'dag', 'kirsal'], fabrika: ['merkez', 'merkez', 'kirsal', 'dag'] };
    for (const k of PK) {
      const n = Math.random() < 0.6 ? 2 : 1;
      for (let i = 0; i < n; i++) s.listings.push({ id: s.nextId++, p: k, region: pick(home[P[k].b]), qty: Math.round(rnd(2, 8)) * 10, price: Math.round(price(k) * rnd(0.92, 1.12) * 10) / 10, from: sellerOf(k) });
    }
    s.nextListAt = s.t + 240;
  }

  // Arsa değerleri enflasyonla birlikte artar (yılda ~%20, enflasyonun altında). Bir oyun günü bir hafta.
  function landDay() {
    const g = 1 + LAND_GROWTH * 7 / 365;
    s.landIdx = (s.landIdx || 1) * g;
    for (const pl of s.plots) pl.ref *= g;
    for (const a of s.auctions) { a.ref *= g; a.npc = a.npc.map(x => x * g); if (a.plot) a.plot.ref *= g; }
  }

  function spawnAuction(pl, at) {
    const region = pl ? pl.region : at || pick(openR());
    // Yeni arsa: bölgenin büyüklük aralığından, konum çarpanı (yol kenarı, köşe, eğim) ±%20
    const size = pl ? sizeOf(pl) : Math.round(rnd(R[region].size[0], R[region].size[1]) / (region === 'merkez' ? 10 : 1)) * (region === 'merkez' ? 10 : 1);
    const ref = pl ? pl.ref : Math.round(size * R[region].up * (s.landIdx || 1) * rnd(0.8, 1.2) / 1000) * 1000;
    // Artırma tabanı: güncel değerin yarısı, ama bölgenin ortalama değerinin %40'ından az değil
    s.auctions.push({ id: s.nextId++, region, size, ref, start: Math.round(Math.max(ref * 0.5, landBase(region) * 0.4)), bid: 0, bidder: null, end: s.t + 720, npc: [0, 0, 0].map(() => ref * rnd(0.6, 1.1)) });
  }

  function endAuction(a) {
    const name = R[a.region].n + ' arsası';
    if (a.plot) {
      if (a.bidder === 'npc') {
        const gross = Math.min(a.bid, a.ref * 1.5), net = gross * (1 - DEED - LIST_FEE);
        inc('Arsa satışı', net);
        news('Arsan satıldı', name + ' ' + fmt(a.bid) + ' teklifle satıldı. Tapu harcı (%2) ve ilan ücreti (%1) sonrası eline geçen: ' + fmt(net) + '.');
      } else { s.plots.push(a.plot); news('Arsana teklif gelmedi', name + ' satılamadı ve sana geri döndü.'); }
    } else if (a.bidder === 'me') {
      const id = s.nextPlot++;
      s.plots.push({ id, region: a.region, rented: false, size: a.size, ref: a.ref, b: null, inv: {}, last: -1e9, paid: a.bid });
      s.today.exp['Arsa alımı'] = (s.today.exp['Arsa alımı'] || 0) + a.bid;
      exp('Tapu harcı', a.bid * DEED);
      news('Artırmayı kazandın', name + ' ' + fmt(a.bid) + ' karşılığında senin oldu. Tapu harcı olarak ' + fmt(a.bid * DEED) + ' ödendi.', true);
    } else if (a.bidder === 'npc') news('Arsa satışı', name + ' isimsiz bir alıcıya ' + fmt(a.bid) + ' bedelle satıldı.');
  }

  function systemSaleQuote(pl, moveTo) {
    const land = Math.min(pl.ref * 0.5, pl.paid || Infinity), bld = pl.b ? pl.b.spent * 0.5 : 0;
    let goods = 0, tr = 0;
    const dst = moveTo ? plot(moveTo) : null;
    for (const p in pl.inv) { if (dst) tr += trans(pl.inv[p], p, pl.region, dst.region); else goods += pl.inv[p] * price(p) * 0.5; }
    const fits = !dst || invTotal(dst) + invTotal(pl) <= cap(dst);
    return { land, bld, goods, tr, total: land + bld + goods - tr, fits };
  }

  // ---------- Oyuncu eylemleri ----------
  const A = {
    hire(d) {
      const c = Object.values(s.cands).flat().find(x => x.id === +d.id); if (!c) return;
      const pl = plot(+(ui.sel['hp' + c.id] || eligible(c)[0]?.id));
      if (!pl || !eligible(c).includes(pl)) return toast('Bu bölgede uygun boş yuvan yok');
      s.workers.push({ ...c, plot: pl.id, xp: 0, at: s.t });
      for (const r in s.cands) s.cands[r] = s.cands[r].filter(x => x !== c);
      toast(c.name + ' işe başladı');
    },
    fire(d) { const w = s.workers.find(x => x.id === +d.id); if (!w) return; if (!d.ok) return confirmAsk('fire', d, w.name + ' işten çıkarılsın mı?', WK[w.type].n + ' ' + esc(w.name) + ' (' + w.star + ' yıldız) ayrılır; kazandığı yıldızlar ve deneyim kaybolur. Geri alınamaz.', 'İşten çıkar'); s.workers = s.workers.filter(x => x !== w); toast(w.name + ' işten çıkarıldı'); },
    clubJoin(d) {
      if (club().member || rankNow() < CLUB_RANK) return;
      if (s.money < CLUB_FEE) return toast('Kasa üyelik ücretine yetmiyor');
      if (!d.ok) return confirmAsk('clubJoin', d, 'Kulübe üye olunsun mu?', 'Üyelik ücreti ' + fmt(CLUB_FEE) + ' kasadan bir kez düşer ve geri alınmaz. Üyelik yeni sezona da taşınır.', 'Üye ol');
      exp('Kulüp', CLUB_FEE); club().member = true; news('Tüccarlar Kulübü', 'Kulübe üye oldun. Akşamları pistte rakiplerine meydan okuyabilirsin.'); toast('Kulübe hoş geldin');
    },
    clubDemo() { club().member = true; toast('Kulüp demo için açıldı'); },
    stake(d) { ui.stake = +d.v; },
    bowlGo(d) {
      const c = club(); if (!c.member) return;
      if (d.v === 'p') { bowlStart(null, 0); return toTop(); }
      const st = ui.stake || STAKES[0];
      if (c.n >= CLUB_DAILY) return toast('Bugünkü maç hakkın bitti');
      if (s.money < st) return toast('Kasa bahse yetmiyor');
      c.n++; exp('Kulüp', st); bowlStart(+d.v, st); toTop();
    },
    bowlQuit(d) {
      const b = ui.bowl; if (!b) return;
      if (b.rv && !b.done && !d.ok) return confirmAsk('bowlQuit', d, 'Maç bırakılsın mı?', 'Maçı yarıda bırakırsan ' + fmt(b.stake) + ' bahsi kaybedersin.', 'Maçı bırak');
      if (b.rv && !b.done) { club().played++; club().streak = 0; }
      ui.bowl = null;
    },
    bowlBack() { ui.bowl = null; },
    focus(d) { ui.tab = 'plots'; ui.open = +d.plot; ui.focusPlot = +d.plot; },
    tab(d) { if (d.v === 'depo') d = { v: 'sell' };  // depo satış ekranıyla birleşti (10 Ara)
      if (!tabOpen(d.v)) d = { v: 'plots' }; ui.tab = d.v; ui.last[navOf(d.v)[0]] = d.v; if (d.v === 'news') { s.unread = 0; ui.away = null; } toTop(); },
    nav(d) { const g = NAV.find(n => n[0] === d.v); if (g && !g[2].some(tabOpen)) return toast(g[1] + ' bölümü ' + lockTxt(g[0])); if (g) { const l = ui.last[g[0]]; A.tab({ v: l && tabOpen(l) ? l : g[2].find(tabOpen) || g[2][0] }); } if (ui.newNav === d.v) ui.newNav = null; },
    wopen(d) { ui.open = +d.plot; ui.sheetPlot = wide() ? null : +d.plot; },
    qclose() { ui.sheetPlot = null; },
    qdetail(d) { ui.sheetPlot = null; ui.open = +d.plot; ui.focusPlot = +d.plot; },
    openPlot(d) { ui.open = ui.open === +d.plot ? null : +d.plot || null; if (ui.open) ui.focusPlot = ui.open; },
    frac(d) { ui.frac = +d.v; },
    pick(d) { const f = C[d.c]; if (f) f({ value: String(d.v), dataset: { ...d }, blur() {} }); },
    mode(d) { s.mode = d.v === 'adv' ? 'adv' : 'basit'; toast(adv() ? 'Gelişmiş görünüm: otomasyon ve fiyat kuralları açık' : 'Basit görünüm: yalnızca temel kontroller'); },
    hold(d) { s.hold = s.hold || {}; if (+d.v) { s.hold[d.p] = +d.v; toast(P[d.p].n + ' olay başlayana dek saklanacak'); } else delete s.hold[d.p]; },
    goSellP(d) { const pl = s.plots.filter(x => (x.inv[d.p] || 0) > 0).sort((a, b) => b.inv[d.p] - a.inv[d.p])[0]; if (!pl) return toast('Depoda yok'); A.goSell({ plot: pl.id, p: d.p }); },
    goSell(d) { const pl = plot(+d.plot); ui.sp = +d.plot; ui.sk = d.p; ui.sq = pl ? part(pl.inv[d.p]) : null; A.tab({ v: 'sell' }); },
    goBuy(d) { ui.mp = d.v; if (d.plot) ui.dest = +d.plot; A.tab({ v: 'market' }); },
    sk(d) { ui.sk = d.v; ui.sq = null; },
    sqf(d) { const pl = plot(ui.sp), have = pl ? pl.inv[ui.sk] || 0 : 0; ui.sq = Math.max(1, Math.ceil(have * +d.v)); },
    sm(d) { ui.sm = +d.v; },
    sellAuto(d) { const pl = plot(+d.plot), p = d.p; if (!pl || !pl.b) return; pl.b.out[p] = ui.sm === 'c' && ui.spc > 0 ? 'fix:' + sellUnit(p) : 'list:' + (+ui.sm || 1); autoOut(pl); toast('Üretim çıktıkça birimi ' + fmt1(outUnit(p, pl.b.out[p])) + (pl.b.out[p].startsWith('fix:') ? ' sabit fiyatla' : ' (piyasayla birlikte değişir)') + ' pazara konacak'); },
    outOff(d) { const pl = plot(+d.plot); if (pl && pl.b) { pl.b.out[d.p] = ''; const l = s.mine.find(x => x.auto && x.plot === pl.id && x.p === d.p); if (l) l.auto = false; } },
    // Ana ekrandan tek dokunuşla pazara koy: piyasa fiyatıyla, satılabilir miktarın tamamı; Sat ekranına gitmeden (denetim: dokunuşların %43'ü sekme değiştirmekti)
    quickList(d) {
      const pl = plot(+d.plot), p = d.p, q = pl ? freeQty(pl, p) : 0; if (!(q > 0)) return toast('Satılacak mal yok');
      const unit = Math.round(price(p) * qPrem(p) * 10) / 10;
      s.mine.push({ id: s.nextId++, p, qty: q, price: unit, acc: 0, plot: pl.id }); add(pl, p, -q); pl.last = s.t;
      toast(qtyTxt(p, q) + ' ' + P[p].n.toLocaleLowerCase('tr-TR') + ' pazara kondu: birimi ' + fmt1(unit));
    },
    sellList() {
      const pl = plot(ui.sp), p = ui.sk, have = pl ? pl.inv[p] || 0 : 0, q = Math.min(Math.floor(ui.sq) || 0, have); if (!(q > 0)) return toast('Satılacak miktar yok');
      const unit = sellUnit(p); if (!(unit > 0)) return toast('Önce bir fiyat seç');
      s.mine.push({ id: s.nextId++, p, qty: q, price: unit, acc: 0, plot: pl.id }); add(pl, p, -q); pl.last = s.t; ui.sq = null;
      toast(qtyTxt(p, q) + ' ' + P[p].n.toLocaleLowerCase('tr-TR') + ' pazara kondu: birimi ' + fmt1(unit));
    },
    cheapen(d) { const l = s.mine.find(x => x.id === +d.id); if (l && !l.auto) l.price = Math.round(l.price * 0.95 * 10) / 10; },
    mprod(d) { ui.mp = d.v || null; toTop(); },
    confirmNo() { ui.confirm = null; },
    confirmOk() { const c = ui.confirm; ui.confirm = null; if (c && A[c.a]) A[c.a]({ ...c.d, ok: '1' }); },
    recipeSet(d) { C.recipe({ dataset: { plot: d.plot, i: d.i, ok: '1' }, value: d.v }); },
    awayOk() { ui.away = null; },
    tutOff() { s.tutOff = true; },
    tutBack() { s.tutOff = false; ui.tab = 'plots'; },
    menu() { ui.menu = !ui.menu; },
    lineGo(d) { const ln = plot(+d.plot).b.lines[+d.i]; if (!ln || !ln.r) return; ln.on = ln.on === false; ln.st = ln.on ? '' : 'Durduruldu'; toast(ln.on ? P[ln.r].n + ' üretimi başladı' : P[ln.r].n + ' üretimi durdu'); },
    wsFull(d) { const pl = plot(+d.plot); pl.b.wsFull = pl.b.wsFull === false; toast(pl.b.wsFull ? 'Depo dolunca mal toptancıya satılacak' : 'Depo dolunca üretim duracak; malı sen satarsın'); },
    allQ() { ui.allQ = !ui.allQ; },
    fold(d) { ui.fold = ui.fold || {}; ui.fold[d.k] = !ui.fold[d.k]; },
    recipePick(d) { C.recipe({ value: d.v, dataset: { plot: d.plot, i: d.i } }); },
    loanTake(d) {
      const n = +d.v, amt = Math.min(ui.loanTL || 0, loanLimit()); if (!LOAN_TERMS.includes(n)) return;
      if ((s.loans || []).length >= MAX_LOANS) return toast('Aynı anda en fazla ' + MAX_LOANS + ' kredi kullanabilirsin');
      if (amt < 1e5) return toast('Limitin yetersiz ya da tutar çok küçük');
      const r = loanRate() / 52, inst = installment(amt, n, r);
      s.loans.push({ id: s.nextId++, amt, left: amt, n, k: 0, r, inst, miss: 0 }); finInc('Kredi', amt);
      news('Kredi çektin', fmt(amt) + ', ' + n + ' hafta vadeli, yıllık %' + Math.round(r * 5200) + ' faizle. Her gün ' + fmt(inst) + ' taksit kasandan alınacak.');
    },
    loanPay(d) {
      const l = s.loans.find(x => x.id === +d.id); if (!l) return;
      if (s.money < l.left * 1.01) return toast('Para yetersiz');
      exp('Kredi anapara', l.left); exp('Kredi faizi', l.left * 0.01); s.loans = s.loans.filter(x => x !== l); s.cnt = s.cnt || {}; s.cnt.krediKapandi = (s.cnt.krediKapandi || 0) + 1; toast('Kredi kapandı');
    },
    dealAcc(d) {
      const D = s.deals, o = D.offers.find(x => x.id === +d.id); if (!o) return;
      if (D.active.length >= DEAL_MAX) return toast('Aynı anda en fazla ' + DEAL_MAX + ' sözleşme');
      const pn = dealPlan(o);
      if (pn.short && !d.ok) return confirmAsk('dealAcc', { id: o.id }, 'Bu sipariş süresinde yetişmeyebilir', 'Bugünkü stok ve üretim hızınla ' + o.days + ' günde ' + qtyTxt(o.p, pn.short) + ' eksik kalır. Eksiği pazardan alabilirsin (birimi ≈' + fmt1(pn.buy) + '); teslim edilmezse ceza ≈' + fmt(pn.pen) + ' ve güvenilirlik −15.', 'Yine de kabul et');
      D.offers = D.offers.filter(x => x !== o); D.active.push({ ...o, got: 0, due: s.t + o.days * 1440 });
      toast(o.from + ' ile sözleşme imzalandı');
    },
    dealGive(d) { const x = s.deals.active.find(y => y.id === +d.id); if (!x) return; const n = deliver(x); if (!n) toast('Depolarında ' + P[x.p].n.toLocaleLowerCase('tr-TR') + ' yok'); else toast(qtyTxt(x.p, n) + ' teslim edildi'); s.deals.active = s.deals.active.filter(y => y.got < y.qty); },
    ad(d) { const a = ADS[+d.v]; if (!a) return; if (s.money < a.c) return toast('Para yetersiz'); exp('Reklam', a.c); s.brand = Math.min(100, brand() + a.g * (1 - brand() / 100)); toast(a.n + ' yayında'); },
    rd(d) {
      const p = d.p; if (!P[p] || qual(p) >= QMAX) return; const c = rdCost(p); if (s.money < c) return toast('Para yetersiz');
      exp('Ar-Ge', c); s.qual[p] = qual(p) + 1; news(P[p].n + ' kalitesi ' + qual(p) + '. seviyede', 'Ar-Ge çalışması bitti. Alıcılar ' + P[p].n.toLocaleLowerCase('tr-TR') + ' için artık olağan fiyatın %' + Math.round((qPrem(p) - 1) * 100) + ' fazlasını kabul ediyor.');
    },
    haggle(d) {
      const l = s.listings.find(x => x.id === +d.id); if (!l || l.hg) return; const v = +d.v; l.hg = true;
      const ch = (v <= 0.05 ? 0.55 : 0.25) + (coopIs('alim') ? 0.1 : 0) + (l.price > price(l.p) ? 0.15 : 0);
      if (Math.random() < ch) { l.price = Math.round(l.price * (1 - v) * 10) / 10; toast(l.from + ' %' + v * 100 + ' indirimi kabul etti'); } else toast(l.from + ' pazarlığı reddetti');
    },
    joinH(d) { ensureComp(); const h = HOLDINGS.find(x => x.id === d.v); if (!h || s.comp.holding) return; s.comp.holding = h.id; s.comp.week.hTarget = holdingTarget(); news(h.n + '’na katıldın', 'Ortak haftalık gelir hedefine katkı veriyorsun; üyeler %5 ucuz taşır.'); },
    coopFound(d) {
      ensureComp(); if (s.comp.coop || !COOP_T[d.v]) return;
      const n = (ui.coopName || '').trim(); if (n.length < 3) return toast('Önce kooperatife bir ad ver');
      if (s.money < COOP_FEE) return toast('Kuruluş için ' + fmt(COOP_FEE) + ' gerekiyor');
      if (!d.ok) return confirmAsk('coopFound', d, esc(n) + ' kurulsun mu?', COOP_T[d.v].n + ' olarak kurulur. ' + fmt(COOP_FEE) + ' kuruluş sermaye payı ödenir ve geri alınmaz; türü sonradan değiştirilemez.', 'Kooperatifi kur');
      exp('Kooperatif', COOP_FEE); s.comp.coop = { n, type: d.v, members: [], asked: {}, founded: s.t }; ui.coopName = '';
      news(n + ' kuruldu', COOP_T[d.v].n + ' olarak kuruldu. Diğer şirketleri davet ettikçe ayrıcalığı güçlenir: ' + COOP_T[d.v].perk.toLocaleLowerCase('tr-TR') + '.');
    },
    coopInvite(d) {
      const c = s.comp && s.comp.coop, x = c && s.comp.npc.find(n => n.n === d.v); if (!x || c.members.includes(x.n)) return;
      const wk = s.comp.week.n, day = Math.floor(s.t / 1440); if (c.asked[x.n] === wk) return;
      if (c.lastInvite === day) return toast('Günde bir davet gönderebilirsin');
      c.lastInvite = day;
      if (Math.random() < coopChance(x)) { c.members.push(x.n); delete c.asked[x.n]; news(x.n + ' kooperatife katıldı', c.n + ' artık ' + (c.members.length + 1) + ' üyeli; ayrıcalık gücü %' + Math.round(coopPow() * 100) + '.'); }
      else { c.asked[x.n] = wk; toast(x.n + ' daveti reddetti'); }
    },
    coopClose(d) { if (!s.comp || !s.comp.coop) return; if (!d.ok) return confirmAsk('coopClose', d, esc(s.comp.coop.n) + ' dağıtılsın mı?', 'Kooperatif kapanır, ' + s.comp.coop.members.length + ' üye ayrılır ve ayrıcalığı biter. Kuruluş payı iade edilmez. Geri alınamaz.', 'Kooperatifi dağıt'); news(s.comp.coop.n + ' dağıtıldı', 'Kooperatif kapandı; ayrıcalıkları sona erdi.'); s.comp.coop = null; },
    leaveH(d) { if (!s.comp || !s.comp.holding) return; const h = HOLDINGS.find(x => x.id === s.comp.holding); if (!d.ok) return confirmAsk('leaveH', d, h.n + '’ndan ayrılacak mısın?', 'Taşıma indirimi biter ve bu haftanın ortak hedef payını alamazsın. İstediğin zaman yeniden katılabilirsin.', 'Holdingden ayrıl'); s.comp.holding = null; s.comp.week.hTarget = 0; toast(h.n + '’ndan ayrıldın'); },
    trade(d) {
      const tl = d.side === 'sellall' ? Infinity : ui.invTL;
      if (!(tl > 0)) return toast('Önce bir tutar yaz');
      const q = trade(d.asset, d.side === 'buy' ? 'buy' : 'sell', tl);
      if (!q) return toast(d.side === 'buy' ? 'Para yetersiz' : 'Elinde yok');
      toast(d.asset === 'DEP' ? (d.side === 'buy' ? 'Mevduata yatırıldı' : 'Mevduattan çekildi') : assetName(d.asset) + ': ' + q.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' ' + unitName(d.asset) + (d.side === 'buy' ? ' alındı' : ' satıldı'));
    },
    speed(d) { s.speed = +d.v; },
    reset(d) { if (!d.ok) return confirmAsk('reset', d, 'Oyun sıfırlansın mı?', 'Bütün arsaların, binaların, paran ve bu sezondaki sıran silinir. Geri alınamaz.', 'Oyunu sıfırla'); newGame(); ui.tab = 'plots'; ui.open = 1; },
    build(d) {
      const pl = plot(+d.plot), bt = B[d.v];
      if (s.money < bt.cost) return toast('Para yetersiz');
      taxWarn(bt.cost); exp('İnşaat', bt.cost);
      pl.b = { type: d.v, level: 1, spent: bt.cost, lines: d.v === 'dukkan' ? [] : [{ r: null, prog: 0, busy: false, st: 'Tarif seç', auto: 0 }], prices: {}, acc: {}, rule: {}, auto: {}, cost: {}, out: {} };
    },
    upgrade(d) {
      const pl = plot(+d.plot); if (pl.b.level >= 3) return;
      const bc = B[pl.b.type].cost * pl.b.level, c = upgCost(pl); if (s.money < c) return toast('Para yetersiz');
      s.upgN = (s.upgN || 0) + 1;
      taxWarn(c); exp('İnşaat', bc); if (c > bc) exp('Makine', c - bc); pl.b.level++; pl.b.spent += c;
      for (const ln of pl.b.lines || []) if (ln.r && MACH[ln.r]) ln.mach = (ln.mach || 0) + MACH[ln.r] * 0.5;
    },
    expand(d) {
      const pl = plot(+d.plot), tgt = plot(+(ui.sel['ex' + pl.id] || freePlots(pl)[0]?.id));
      if (!tgt || tgt.b || tgt.part || tgt.region !== pl.region) return toast('Aynı bölgede boş arsan yok');
      const c = B[pl.b.type].cost; if (s.money < c) return toast('Para yetersiz');
      exp('İnşaat', c); pl.b.spent += c; tgt.part = pl.id; pl.b.parts = [...(pl.b.parts || []), tgt.id];
      pl.b.lines.push({ r: null, prog: 0, busy: false, st: 'Tarif seç', auto: 0 });
      news('Bina genişledi', 'Arsa ' + ek(pl.id, 'deki') + ' ' + B[pl.b.type].n.toLocaleLowerCase('tr-TR') + ', Arsa ' + ek(tgt.id, 'e') + ' yayıldı ve yeni bir üretim hattı açıldı.');
    },
    demolish(d) {
      const pl = plot(+d.plot);
      if (invTotal(pl) > 0) return toast('Önce depoyu boşalt');
      if (!d.ok) return confirmAsk('demolish', d, B[pl.b.type].n + ' yıkılsın mı?', 'Arsa ' + ek(pl.id, 'deki') + ' ' + pl.b.level + '. seviye ' + B[pl.b.type].n.toLocaleLowerCase('tr-TR') + ' yıkılır' + (crew(pl).length ? ', ' + crew(pl).length + ' işçi ayrılır' : '') + '. İade: ' + fmt(pl.b.spent * (freeSwapOk() ? 1 : 0.5)) + ' (harcanan ' + fmt(pl.b.spent) + '). Geri alınamaz.', 'Binayı yık');
      for (const id of pl.b.parts || []) { const x = plot(id); if (x) x.part = null; }
      fireCrew(pl, 'bina yıkıldığı için');
      s.money += pl.b.spent * (freeSwapOk() ? 1 : 0.5); if (freeSwapOk()) s.freeSwap = false; pl.b = null;
    },
    sellAll(d) {
      const g = readyGoods(); if (!g.length) return toast('Satılacak hazır mal yok');
      const tot = g.reduce((a, x) => a + x.v, 0);
      if (!d.ok) return confirmAsk('sellAll', d, 'Hazır malın hepsi toptancıya satılsın mı?', g.map(x => qtyTxt(x.p, x.q) + ' ' + P[x.p].n.toLocaleLowerCase('tr-TR') + ' (Arsa ' + x.pl.id + ')').join(', ') + '. Eline kira sonrası ≈ ' + fmt(tot) + ' geçer. Sözleşmeye ayrılan mal ve fabrika girdileri satılmaz. Pazara ilan koyarsan daha pahalıya satabilirsin ama beklersin.', 'Hepsini sat');
      for (const x of g) A.sellw({ plot: x.pl.id, p: x.p, q: x.q, quiet: 1 });
      toast('Hazır mal toptancıya satıldı: +' + fmtFull(tot));
    },
    sellw(d) { const pl = plot(+d.plot), q = d.q ? Math.min(Math.floor(+d.q), pl.inv[d.p] || 0) : part(pl.inv[d.p]); if (!(q > 0)) return;
      if (!d.quiet) { const c = unitCost(pl, d.p), net = q * wSell(pl, d.p) * (pl.rented ? 1 - RENT : 1); toast('Toptancıya sattın: +' + fmtFull(net) + (c ? (net - c * q >= 0 ? ' · kâr ' : ' · zarar ') + fmtFull(Math.abs(net - c * q)) : '')); } sold(d.p, q); inc('Toptancı', q * wSell(pl, d.p)); rentOn(pl, q * wSell(pl, d.p)); s.mult[d.p] = clamp(s.mult[d.p] - 0.00002 * impact(d.p) * q, 0.6, 1.5); add(pl, d.p, -q); pl.last = s.t; },
    list(d) { const pl = plot(+d.plot), q = part(pl.inv[d.p]); s.mine.push({ id: s.nextId++, p: d.p, qty: q, price: Math.round(price(d.p) * qPrem(d.p) * ui.listMul * 10) / 10, acc: 0, plot: pl.id }); add(pl, d.p, -q); pl.last = s.t; },
    unlist(d) { const l = s.mine.find(x => x.id === +d.id); if (!l) return; const home = plot(l.plot), pl = home && home.b && invTotal(home) + l.qty <= cap(home) ? home : s.plots.find(x => x.b && !x.part && invTotal(x) + l.qty <= cap(x)) || home; if (!pl || !pl.b) return toast('Malı koyacak depon yok'); if (invTotal(pl) + l.qty > cap(pl)) return toast('Hedef depoda yer yok'); addCost(pl, l.p, l.qty, l.price); add(pl, l.p, l.qty); s.mine = s.mine.filter(x => x !== l); },
    move(d) {
      const pl = plot(+d.plot), to = plot(+(ui.sel['mv' + pl.id] || otherPlots(pl)[0]?.id)), q = part(pl.inv[d.p]);
      if (!to || !to.b) return toast('Hedef arsada bina yok');
      if (invTotal(to) + q > cap(to)) return toast('Hedef depoda yer yok');
      const c = trans(q, d.p, pl.region, to.region) * (1 - Math.max(wEff(pl, 'sofor'), wEff(to, 'sofor'))); if (s.money < c) return toast('Para yetersiz');
      exp('Taşıma', c); add(pl, d.p, -q); addCost(to, d.p, q, price(d.p) + c / q); add(to, d.p, q); route(plotPos(pl), plotPos(to), d.p, qtyTxt(d.p, q) + ' → Arsa ' + to.id);
    },
    buy(d) {
      const to = plot(ui.dest); if (!to || !to.b) return toast('Önce binası olan bir hedef arsa seç');
      if (cap(to) - invTotal(to) <= 0) return toast('Hedef depoda yer yok');
      const l = d.id ? s.listings.find(x => x.id === +d.id) : null;
      if (!purchase(to, d.p, Math.max(1, Math.floor(ui.qty) || 1), l)) toast('Para yetersiz');
    },
    bid(d) {
      const a = s.auctions.find(x => x.id === +d.id); if (!a || a.bidder === 'me') return;
      const amt = Math.ceil(Math.max(a.start, a.bid * 1.05)); if (s.money < amt) return toast('Para yetersiz');
      s.money -= amt; a.bid = amt; a.bidder = 'me'; if (a.end - s.t < 60) a.end = s.t + 60;
    },
    sysSell(d) {
      const pl = plot(+d.plot), mv = +(ui.sel['ss' + pl.id] || 0), q = systemSaleQuote(pl, mv);
      if (!q.fits) return toast('Hedef depoda yer yok');
      if (!d.ok) return confirmAsk('sysSell', d, 'Arsa ' + pl.id + ' sisteme satılsın mı?', 'Eline ' + fmt(q.total) + ' geçer (arsanın güncel değeri ' + fmt(pl.ref) + ').' + (pl.b ? ' Bina yıkılır, işçiler ayrılır.' : '') + ' Arsa artırmaya çıkar. Geri alınamaz.', 'Arsayı sat');
      if (mv) { const dst = plot(mv); for (const p in pl.inv) add(dst, p, pl.inv[p]); exp('Taşıma', q.tr); }
      inc('Arsa satışı', q.land + q.bld + q.goods);
      fireCrew(pl, 'arsa satıldığı için'); s.plots = s.plots.filter(x => x !== pl); spawnAuction(pl);
      news('Arsanı sisteme sattın', R[pl.region].n + ' arsası için ' + fmt(q.total) + ' aldın. Arsa artırmaya çıkarıldı.');
      if (ui.dest === pl.id) ui.dest = s.plots[0].id;
    },
    auctionMine(d) {
      const pl = plot(+d.plot); if (pl.part) return toast('Bu arsa bir binanın parçası'); if (pl.b || invTotal(pl) > 0) return toast('Önce binayı yık ve depoyu boşalt');
      s.plots = s.plots.filter(x => x !== pl);
      s.auctions.push({ id: s.nextId++, region: pl.region, size: sizeOf(pl), ref: pl.ref, start: Math.round(pl.ref * 0.7), bid: 0, bidder: null, end: s.t + 720, npc: [0, 0, 0].map(() => pl.ref * rnd(0.6, 1.25)), plot: pl });
      if (ui.dest === pl.id) ui.dest = s.plots[0].id;
    },
  };
  const C = {
    recipe(el) {
      const pl = plot(+el.dataset.plot), ln = pl.b.lines[+el.dataset.i], p = el.value || null; if (p === ln.r) return;
      const c = p ? machCost(pl, p) : 0, back = (ln.mach || 0) * 0.5;
      if (ln.mach && !el.dataset.ok) { el.value = ln.r || ''; return confirmAsk('recipeSet', { plot: pl.id, i: el.dataset.i, v: p || '' }, P[ln.r].n + ' hattı değişsin mi?', P[ln.r].n + ' makineleri yarı fiyatına satılır: ' + fmt(ln.mach) + ' ödemiştin, ' + fmt(back) + ' geri alırsın.' + (p ? ' ' + P[p].n + ' makineleri ' + fmt(c) + ' tutar.' : '') + ' Süren parti iptal olur.', p ? P[p].n + ' hattına geç' : 'Hattı kapat'); }
      if (s.money + back < c) { if (el.dataset.ok === undefined) el.value = ln.r || ''; return toast(P[p].n + ' makineleri için ' + fmt(c) + ' gerekiyor'); }
      if (ln.mach) { finInc('Makine satışı', back); pl.b.spent -= ln.mach; }
      ln.mach = c; if (c) { exp('Makine', c); pl.b.spent += c; toast(P[p].n + ' makineleri kuruldu: ' + fmt(c)); }
      ln.r = p; ln.busy = false; ln.prog = 0; ln.on = false; ln.st = 'Durduruldu';
    },
    price(el) { const v = parseFloat(el.value.replace(',', '.')) * rate(s.cur), pl = plot(+el.dataset.plot); if (v > 0) { pl.b.prices[el.dataset.p] = v; if (pl.b.rule[el.dataset.p]) pl.b.rule[el.dataset.p].mode = 'elle'; } },
    rule(el) { const pl = plot(+el.dataset.plot), p = el.dataset.p, r = pl.b.rule[p] || { mode: 'elle', margin: 0.1 }; r[el.dataset.f] = el.dataset.f === 'mode' ? el.value : +el.value; pl.b.rule[p] = r; applyRule(pl, p); },
    auto(el) { const pl = plot(+el.dataset.plot); pl.b.auto[el.dataset.p] = +el.value; autoRestock(pl, el.dataset.p); },
    lineAuto(el) { const pl = plot(+el.dataset.plot), ln = pl.b.lines[+el.dataset.i]; ln.auto = +el.value; if (ln.auto && ln.r) autoInputs(pl, ln); },
    out(el) { const pl = plot(+el.dataset.plot), p = el.dataset.p; pl.b.out[p] = el.value === 'fix' ? 'fix:' + Math.round(price(p) * qPrem(p) * 10) / 10 : el.value; if (el.value) autoOut(pl); if (!outAuto(pl.b.out[p])) { const l = s.mine.find(x => x.auto && x.plot === pl.id && x.p === p); if (l) l.auto = false; } },
    outFix(el) { const v = parseFloat(el.value.replace(',', '.')) * rate(s.cur), pl = plot(+el.dataset.plot); if (v > 0) { pl.b.out[el.dataset.p] = 'fix:' + Math.round(v * 10) / 10; autoOut(pl); } },
    addShelf(el) { if (!el.value) return; const pl = plot(+el.dataset.plot), p = el.value; if (shelf(pl).length >= shelfMax(pl)) { el.value = ''; return toast('Raf dolu: dükkânı yükselt ya da satış görevlisi al'); } if (AUTO) pl.b.auto[p] = pl.b.auto[p] || 1.1; pl.b.rule[p] = pl.b.rule[p] || { mode: 'kar', margin: 0.1 }; autoRestock(pl, p); applyRule(pl, p); },
    qty(el) { ui.qty = clamp(parseInt(el.value, 10) || 1, 1, 500); },
    dest(el) { ui.dest = +el.value; },
    listMul(el) { ui.listMul = +el.value; },
    sel(el) { ui.sel[el.dataset.k] = el.value; },
    mf(el) { ui.mf = el.value; },
    sp(el) { ui.sp = +el.value; ui.sk = null; ui.sq = null; },
    sq(el) { ui.sq = Math.max(1, parseInt(el.value, 10) || 1); },
    spc(el) { const v = parseFloat(el.value.replace(',', '.')) * rate(s.cur); if (v > 0) { ui.spc = v; ui.sm = 'c'; } else { ui.spc = 0; ui.sm = 1; } },
    cur(el) { if (CUR[el.value]) s.cur = el.value; },
    loanAmt(el) { ui.loanTL = clamp(parseFloat(el.value.replace(',', '.')) || 0, 0, 1e12) * rate(s.cur); },
    coopName(el) { ui.coopName = el.value.slice(0, 28); },
    invAmt(el) { ui.invTL = clamp(parseFloat(el.value.replace(',', '.')) || 0, 0, 1e12) * rate(s.cur); },
  };
  const eligible = c => s.plots.filter(pl => pl.b && pl.region === Object.keys(s.cands).find(r => s.cands[r].includes(c)) && WK[c.type].b.includes(pl.b.type) && crew(pl).length < slots(pl));
  const ic = (k, n) => (window.TezgahArt ? window.TezgahArt.icon(k, n) : '');
  // Harita için görünüm modeli: her bölgede oyuncunun arsaları ve artırmadaki arsalar
  function mapModel() {
    const regions = {};
    for (const r of openR()) regions[r] = { name: R[r].n, plots: [], auctions: s.auctions.filter(a => a.region === r && !a.plot) };
    for (const pl of s.plots) {
      if (pl.part) continue;
      const b = pl.b, m = { id: pl.id, label: 'Arsa ' + pl.id + (b ? ' · ' + B[b.type].n : ' · boş') };
      if (!b) { m.empty = true; regions[pl.region].plots.push(m); continue; }
      Object.assign(m, { type: b.type, level: b.level, partIds: b.parts || [] });
      if (b.type === 'dukkan') {
        const sh = shelf(pl).filter(p => P[p].d);
        m.customers = Math.min(6, Math.round(sh.reduce((a, p) => a + ((pl.inv[p] || 0) > 0 ? shopRate(pl, p) : 0), 0)));
        m.warn = !sh.length || sh.some(p => !(pl.inv[p] > 0));
      } else {
        m.product = (b.lines.find(l => l.r) || {}).r;
        m.busy = b.lines.some(l => l.busy);
        m.warn = b.lines.some(l => l.r && !l.busy) || !b.lines.some(l => l.r);
      }
      regions[pl.region].plots.push(m);
    }
    return { regions };
  }
  const otherPlots = pl => s.plots.filter(x => x !== pl && x.b);
  const pixiMap = () => window.TezgahMap && window.TezgahMap.ok;
  // ---------- Boyalı dünya haritası (harita görünümü demosu) ----------
  // Tek bir boyalı harita görseli (assets/harita) üstüne arsalar HTML düğmeleri olarak yerleşir.
  // Koordinatlar görselin yüzdesidir; her bölgede üç boyalı boş parsel vardır, fazlası yanlarına dizilir.
  const worldOk = () => !!(window.TezgahAssets && window.TezgahAssets.harita);
  // Boş parsellerin merkezleri (harita görselinin yüzdesi) ve bölge etiketlerinin yeri
  const WSLOT = {
    merkez: [[26, 24], [11, 38], [26, 38]], merkez_lab: [7, 7],
    kirsal: [[48, 25], [44, 33], [56, 33]], kirsal_lab: [37, 13],
    dag: [[75, 28], [90, 28], [83, 36]], dag_lab: [70, 6],
    liman: [[26, 62], [17, 67], [26, 73]], liman_lab: [9, 56],
    ova: [[49, 61], [40, 71], [56, 71]], ova_lab: [46, 52],
    metropol: [[75, 66], [86, 69], [79, 75]], metropol_lab: [71, 55],
  };
  const wPos = (r, i) => { const sl = WSLOT[r] || [[50, 50]]; if (i < sl.length) return sl[i]; const b = sl[sl.length - 1], k = i - sl.length + 1; return [b[0] + 5 * k, b[1] + 3 * k]; };
  // ---------- Kullanım kolaylığı: yapılacaklar şeridi ve seçili arsa için hızlı eylem paneli ----------
  const wide = () => matchMedia('(min-width: 900px)').matches;
  const pname = p => P[p].n;
  // Depoda satılabilir ürünler (girdi olarak kullanılanlar ve otomatik satılanlar hariç), çoktan aza
  const sellable = pl => { if (!pl.b || pl.b.type === 'dukkan') return []; const ins = lineInputs(pl); return Object.keys(pl.inv).filter(k => P[k] && pl.inv[k] > 0 && !ins.has(k) && !outAuto((pl.b.out || {})[k])).sort((a, b) => pl.inv[b] - pl.inv[a]); };
  // Bütün üretim depolarındaki hazır mal (girdi ve sözleşmeye ayrılan hariç): tek dokunuşla toptancıya satış için
  const held = p => !!(s.hold && s.hold[p] && s.t < s.hold[p]);
  const readyGoods = () => { const out = [], left = {}; for (const pl of s.plots) for (const p of sellable(pl)) { if (held(p)) continue; if (left[p] == null) left[p] = Math.max(0, haveAll(p) - reserved(p)); const q = Math.min(pl.inv[p] || 0, left[p]); left[p] -= q; if (q > 0) out.push({ pl, p, q, v: q * wSell(pl, p) * (pl.rented ? 1 - RENT : 1) }); } return out; };
  const missingIn = pl => { if (!pl.b || pl.b.type === 'dukkan') return null; const k = batch(pl); for (const ln of pl.b.lines) { if (!ln.r || ln.busy || ln.on === false) continue; const e = Object.entries(P[ln.r].in).find(([x, q]) => (pl.inv[x] || 0) < q * k); if (e) return e[0]; } return null; };
  // Bir arsa için en önemli tek eylem: [ikon anahtarı, başlık, alt yazı, düğme, eylem, veri, sınıf]
  function plotTodo(pl) {
    if (pl.part) return null;
    const b = pl.b, n = 'Arsa ' + pl.id;
    if (!b) return [null, n + ' boş', R[pl.region].n, 'Bina kur', 'wopen', { plot: pl.id }, 'build'];
    if (b.type === 'dukkan') {
      const sh = shelf(pl).filter(p => P[p].d);
      if (!sh.length) return ['dukkan', 'Raf boş', n, 'Ürün ekle', 'qdetail', { plot: pl.id }, 'warn'];
      const out = sh.find(p => !(pl.inv[p] > 0)); if (out) return [out, pname(out) + ' bitti', n + ' · dükkân', 'Al', 'goBuy', { v: out, plot: pl.id }, 'warn'];
      return null;
    }
    if (!b.lines.some(l => l.r)) return [b.type, 'Ne üretilecek?', n, 'Tarif seç', 'qdetail', { plot: pl.id }, 'warn'];
    { const i = b.lines.findIndex(l => l.r && l.on === false); if (i >= 0) return [b.lines[i].r, pname(b.lines[i].r) + ' üretimi bekliyor', n, 'Üretime başla', 'lineGo', { plot: pl.id, i }, 'warn']; }
    const miss = missingIn(pl); if (miss) return [miss, pname(miss) + ' gerekli', n + ' · üretim durdu', 'Al', 'goBuy', { v: miss, plot: pl.id }, 'warn'];
    const sl = sellable(pl);
    if (b.lines.some(l => l.st === 'Depo dolu') && sl.length) return [sl[0], 'Depo dolu', n + ' · ' + pname(sl[0]), 'Sat', 'goSell', { plot: pl.id, p: sl[0] }, 'warn'];
    if (sl.length && freeQty(pl, sl[0]) >= 10) return [sl[0], pname(sl[0]) + ' hazır', qtyTxt(sl[0], freeQty(pl, sl[0])) + ' · piyasa fiyatıyla', 'Pazara koy', 'quickList', { plot: pl.id, p: sl[0] }, 'ok'];
    return null;
  }
  const dataAttrs = d => Object.entries(d).map(([k, v]) => `data-${k}="${esc(String(v))}"`).join(' ');
  function todoStrip() {
    const list = s.plots.map(plotTodo).filter(Boolean).sort((a, b) => (a[6] === 'warn' ? 0 : 1) - (b[6] === 'warn' ? 0 : 1)).slice(0, 6);
    const g = readyGoods(), gv = g.reduce((a, x) => a + x.v, 0);
    // Elde malı olan sözleşme en önce: yoksa malı toptancıya satıp sözleşmeyi cezaya düşürmek kolaydı
    for (const x of (s.deals.active || [])) { const n = Math.min(haveAll(x.p), x.qty - x.got); if (n > 0) list.unshift([x.p, 'Sipariş: ' + x.from, qtyTxt(x.p, n) + ' ' + P[x.p].n.toLocaleLowerCase('tr-TR') + ' hazır · ' + x.got + '/' + x.qty, 'Yolla', 'dealGive', { id: x.id }, 'warn']); }
    // Toptancıya topluca satış yalnızca depo dolunca öne çıkar; olağan durumda arsa satırındaki "Pazara koy" daha iyi fiyat verir (denetim: her seferinde onay penceresi)
    if (g.length && gv >= 1000 && s.plots.some(pl => pl.fullNote)) list.unshift([g[0].p, 'Hazır mal ≈ ' + fmt(gv), g.length > 1 ? g.length + ' kalem, kira düşülmüş' : qtyTxt(g[0].p, g[0].q) + ' ' + P[g[0].p].n.toLocaleLowerCase('tr-TR') + ', kira düşülmüş', 'Hepsini sat', 'sellAll', {}, s.plots.some(pl => pl.fullNote) ? 'warn' : '']);
    // Orta oyun köprüsü: bütün arsalar doluysa ve kasa yeni arsa + bina kaldırıyorsa artırmaya yönlendir (denetim: bot 5 gün tek tarlada kaldı)
    if (!tutOn() && s.plots.every(pl => pl.b || pl.part) && !s.auctions.some(a => a.bidder === 'me')) { const av = s.auctions.filter(a => !a.plot && a.bidder !== 'me' && Math.max(a.start, a.bid * 1.05) + B.tarla.cost <= s.money).sort((x, y) => Math.max(x.start, x.bid) - Math.max(y.start, y.bid))[0];
      if (av) list.push(['', 'Yeni arsa al', R[av.region].n + ' · teklif ' + fmt(Math.ceil(Math.max(av.start, av.bid * 1.05))), 'Artırmaya bak', 'tab', { v: 'auction' }, '']); }
    if (!list.length) return `<div class="todo empty"><span class="small muted">Her şey yolunda; üretim sürüyor.</span></div>`;
    return `<div class="todo" role="list" aria-label="Şimdi yapılacaklar">${list.map(([k, t, sub, bl, a, d, cls]) => `<div class="tdi ${cls}" role="listitem"><span class="tdic">${k ? ic(k, 30) : '<b>+</b>'}</span><span class="tdt"><b>${esc(t)}</b><small>${esc(sub)}</small></span><button type="button" class="btn ${cls === 'warn' ? 'warnbtn' : ''}" data-a="${a}" ${dataAttrs(d)}>${bl}</button></div>`).join('')}</div>`;
  }
  function quickPanel(pl) {
    const b = pl.b, A2 = window.TezgahAssets || {}, [st, cls] = plotStatus(pl);
    const img = b ? A2[b.type + '_' + Math.min(3, b.level)] : null;
    let h = `<div class="qp card"><div class="qph">${img ? `<img src="${img}" alt="">` : '<span class="qlot"></span>'}<span class="qpt"><b>Arsa ${pl.id} · ${b ? B[b.type].n + ' ' + b.level : 'Boş arsa'}</b><small>${R[pl.region].n} · ${pl.rented ? 'Kiralık' : 'Senin'}</small><span class="small ${cls}">${esc(st)}</span></span>${wide() ? '' : `<button type="button" class="x" data-a="qclose" aria-label="Kapat">✕</button>`}</div>`;
    if (b && b.type !== 'dukkan') {
      const dp = dayProfit(pl); if (dp != null && b.lines.some(l => l.r)) h += `<p class="small qprofit">Tahmini günlük kâr <b class="${dp < 0 ? 'down' : 'up'}">${dp < 0 ? '−' : ''}${fmt(Math.abs(dp))}</b> <span class="muted">(toptancıya satış fiyatıyla${pl.rented ? ', kira dahil' : ''})</span></p>`;
      for (const [i, ln] of b.lines.entries()) if (ln.r) h += `<div class="qline"><span class="small">${ic(ln.r, 20)} ${pname(ln.r)}</span><div class="bar"><i data-prog="${pl.id}:${i}"></i></div></div>`;
    }
    const acts = [];
    if (!b) {
      const recK = bigStep() && s.money >= B.fabrika.cost ? 'fabrika' : '';
      h += `<div class="qbuild">${Object.keys(B).map(k => `<button type="button" class="${B[k].cost > s.money ? 'cant' : ''}${k === recK ? ' rec' : ''}" data-a="build" data-plot="${pl.id}" data-v="${k}">${A2[k + '_1'] ? `<img src="${A2[k + '_1']}" alt="">` : ic(k, 34)}<b>${B[k].n}</b><small>${fmt(B[k].cost)}</small>${(() => { const x = buildEst(pl, k); return x && x.day > 0 ? `<small class="up">≈ ${x.day >= 1e6 ? fmt(x.day) : sym() + Math.round(disp(x.day) / 1e3).toLocaleString('tr-TR') + ' bin'}/gün</small>` : ''; })()}</button>`).join('')}</div>`;
    } else {
      const t = plotTodo(pl); if (t) acts.push([t[3] + (t[4] === 'goSell' ? ' · ' + pname(t[5].p) : t[4] === 'goBuy' ? ' · ' + pname(t[5].v) : ''), t[4], t[5], '']);
      if (b.type !== 'dukkan') { const sl = sellable(pl); if (sl.length && !(t && t[4] === 'goSell')) acts.push(['Sat · ' + pname(sl[0]), 'goSell', { plot: pl.id, p: sl[0] }, t ? 'ghost' : '']); }
      else acts.push(['Mal al', 'tab', { v: 'market' }, t ? 'ghost' : '']);
    }
    if (!wide() && !acts.some(a => a[1] === 'qdetail')) acts.push(['Ayrıntılar', 'qdetail', { plot: pl.id }, 'ghost']);
    if (acts.length) h += `<div class="qacts">${acts.map(([l, a, d, c]) => `<button type="button" class="btn ${c}" data-a="${a}" ${dataAttrs(d)}>${l}</button>`).join('')}</div>`;
    return h + '</div>';
  }
  function worldMap() {
    const A2 = window.TezgahAssets, open = new Set(openR()), m = mapModel();
    let h = '<div class="world" role="group" aria-label="Harita"><div class="world-in"><img class="world-bg" src="' + A2.harita + '" alt="" draggable="false">';
    for (const r in R) {
      const lab = (WSLOT[r + '_lab'] || wPos(r, 0));
      if (!open.has(r)) { h += `<span class="wreg locked" style="left:${lab[0]}%;top:${lab[1]}%">🔒 ${R[r].n}<small>${RANKS[R[r].rank] ? RANKS[R[r].rank].n + ' olunca' : ''}</small></span>`; continue; }
      const rb = regionBest(r);
      h += `<span class="wreg" style="left:${lab[0]}%;top:${lab[1]}%">${R[r].n}${rb.day > 0 ? `<small>${B[rb.t].n} ≈${Math.abs(disp(rb.day)) < 1e6 ? sym() + Math.round(disp(rb.day) / 1e3).toLocaleString('tr-TR') + ' bin' : fmt(rb.day)}/gün</small>` : ''}</span>`;
      const reg = m.regions[r] || { plots: [], auctions: [] };
      const mine = s.plots.filter(p => p.region === r && !p.part);
      mine.forEach((pl, i) => {
        const [x, y] = wPos(r, i), b = pl.b, mm = reg.plots.find(q => q.id === pl.id) || {};
        const st = plotStatus(pl), on = ui.open === pl.id;
        const img = b && A2[b.type + '_' + Math.min(3, b.level)];
        const flag = !b ? 'build' : mm.warn || /yok|dolu|yetersiz/i.test(st[0]) ? 'warn' : (mm.ready ? 'ok' : (mm.busy ? 'busy' : ''));
        h += `<button type="button" class="wplot ${b ? 'built' : 'empty'} ${on ? 'on' : ''}" style="left:${x}%;top:${y}%" data-a="wopen" data-plot="${pl.id}" aria-label="Arsa ${pl.id}${b ? ' · ' + B[b.type].n : ' · boş'} · ${esc(st[0])}" aria-pressed="${on}">`
          + (img ? `<img src="${img}" alt="">` : '<span class="lot"></span>')
          + `<span class="wpin ${flag}">${flag === 'build' ? '+' : flag === 'warn' ? '!' : flag === 'ok' ? '✓' : flag === 'busy' ? '⋯' : ''}</span><span class="wname">Arsa ${pl.id}</span></button>`;
      });
      reg.auctions.forEach((a, j) => { const [x, y] = wPos(r, mine.length + j); h += `<button type="button" class="wplot sale" style="left:${x}%;top:${y}%" data-a="tab" data-v="auction" aria-label="${R[r].n} arsası satışta"><span class="lot"></span><span class="wtag">Satışta</span></button>`; });
    }
    return h + '</div></div>';
  }
  const focusFromMap = id => { A.focus({ plot: id }); render(); focusCard(); };

  // ---------- Haritada taşıma yolu ----------
  // Teslimat, alım ve depolar arası taşımada malın yolu haritada eğri bir çizgi ve giden bir kamyonla görünür.
  // Ticarium mesafeyi gerçek haritada gösteriyordu; burada aynı fikir boyalı haritanın üslubunda. Kayda girmez.
  const routes = [], ROUTE_MS = 5200, motionOff = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rLayer = null, rRaf = 0;
  const plotPos = pl => { const mine = s.plots.filter(p => p.region === pl.region && !p.part); return wPos(pl.region, Math.max(0, mine.indexOf(pl))); };
  const regPos = r => WSLOT[r + '_lab'] || wPos(r, 0);
  function route(a, b, p, label) {
    if (awayLog || !worldOk()) return;
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 3) b = [b[0] + 7, b[1] + 5]; // aynı bölge içinde kısa bir yol
    if (routes.some(r => r.a + '' === a + '' && r.b + '' === b + '' && r.p === p)) return;
    routes.push({ a, b, p, label, t0: performance.now() }); if (routes.length > 4) routes.shift();
    if (!rRaf) rRaf = requestAnimationFrame(drawRoutes);
  }
  function drawRoutes() {
    rRaf = 0;
    const now = performance.now(), A2 = window.TezgahAssets || {};
    while (routes.length && now - routes[0].t0 > ROUTE_MS) routes.shift();
    const host = document.querySelector('.world-in');
    if (!rLayer) { rLayer = document.createElement('div'); rLayer.className = 'wroutes'; rLayer.setAttribute('aria-hidden', 'true'); }
    if (host && rLayer.parentNode !== host) host.append(rLayer);
    let svg = '', items = '';
    for (const r of routes) {
      const [a, b] = [r.a, r.b], c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 6 - Math.abs(a[0] - b[0]) * 0.15];
      const k = (now - r.t0) / ROUTE_MS, go = motionOff() ? 1 : Math.min(1, k / 0.65), u = go < 0.5 ? 2 * go * go : 1 - Math.pow(-2 * go + 2, 2) / 2;
      const fade = k > 0.8 ? (1 - k) / 0.2 : 1, q = (t, i) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i];
      const x = q(u, 0), y = q(u, 1), left = b[0] < a[0];
      // Yol: eğri boyunca noktalar; kamyonun geçtiği kısım koyu, kalan kısım açık
      for (let i = 1; i < 20; i++) { const v = i / 20; svg += `<i class="${v <= u ? 'done' : ''}" style="left:${q(v, 0).toFixed(2)}%;top:${q(v, 1).toFixed(2)}%;opacity:${fade.toFixed(2)}"></i>`; }
      items += `<span class="wtruck${left ? ' left' : ''}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;opacity:${fade.toFixed(2)}">${A2.m_truck ? `<img src="${A2.m_truck}" alt="">` : ''}<em>${A2[r.p] ? `<img src="${A2[r.p]}" alt="">` : ''}${esc(r.label)}</em></span>`;
    }
    rLayer.innerHTML = routes.length ? svg + items : '';
    if (routes.length) rRaf = requestAnimationFrame(drawRoutes);
  }

  // Bölge etiketinde "burada en kârlı bina ≈₺/gün": dükkân dahil, taşıma ve kira hesaba katılır. Oyun saatinde bir hesaplanır.
  let regMemo = { h: -1, v: {} };
  function shopEst(r) {
    const fake = { region: r, rented: false, inv: {}, b: { type: 'dukkan', level: 1, prices: {}, cost: {}, rule: {}, auto: {} } };
    const best = PK.filter(p => P[p].d).map(p => { fake.b.cost[p] = price(p) * wBuy() + trans(1, p, r, r); return shopProfitHr(fake, p, bestPrice(fake, p)) * 24; }).sort((x, y) => y - x);
    return best.slice(0, 3).reduce((a, v) => a + Math.max(0, v), 0);
  }
  function regionBest(r) {
    const h = Math.floor(s.t / 60); if (regMemo.h !== h) regMemo = { h, v: {} };
    if (regMemo.v[r]) return regMemo.v[r];
    // Kasanın yettiği binalar arasında en kârlısı; hiçbiri yetmiyorsa en hızlı geri dönen. Böylece bölgeler birbirinden ayrışır.
    const fake = { region: r, rented: false }, cash = Math.max(s.money, 0);
    const all = [{ t: 'dukkan', day: shopEst(r), inv: B.dukkan.cost }];
    for (const t in B) { if (t === 'dukkan') continue; const e = buildEst(fake, t); if (e) all.push({ t, day: e.day, inv: e.inv }); }
    const ok = all.filter(x => x.inv <= cash && x.day > 0).sort((a, b) => b.day - a.day);
    return (regMemo.v[r] = ok[0] || all.filter(x => x.day > 0).sort((a, b) => a.inv / a.day - b.inv / b.day)[0] || { t: 'dukkan', day: 0 });
  }

  // ---------- Görünüm ----------
  let toastT = 0;
  // Telefonda sayfa kaymaz; içerik #main kutusunda kayar. İkisini de başa al.
  function toTop() { window.scrollTo(0, 0); if (main) main.scrollTop = 0; }
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2200); }
  const btn = (label, action, data = {}, cls = '') => `<button type="button" class="btn ${cls}" data-a="${action}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${label}</button>`;
  const clock = () => { const d = Math.floor(s.t / 1440) + 1, h = Math.floor(s.t / 60) % 24; return `Gün ${d} · ${curSeason().n} · ${String(h).padStart(2, '0')}:00`; };
  const hoursLeft = a => { const h = (a.end - s.t) / 60; return h <= 1 ? '1 saatten az' : Math.ceil(h) + ' saat'; };
  const trend = k => { const m = s.mult[k]; return m > 1.04 ? `<span class="up">▲ %${Math.round((m - 1) * 100)}</span>` : m < 0.96 ? `<span class="down">▼ %${Math.round((1 - m) * 100)}</span>` : '<span class="muted">olağan</span>'; };
  function spark(k) { const h = s.hist[k]; if (h.length < 2) return ''; const pts = h.map((v, i) => `${(i / (h.length - 1) * 78 + 1).toFixed(1)},${(21 - (v - 0.6) / 0.9 * 20).toFixed(1)}`).join(' '); return `<svg class="spark" viewBox="0 0 80 22" width="80" height="22" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`; }

  function plotCard(pl) {
    const reg = R[pl.region];
    let h = `<div class="card"><div class="row head"><h3>Arsa ${pl.id} · ${reg.n}</h3><span class="tag ${pl.rented ? '' : 'own'}">${pl.rented ? 'Kiralık' : 'Senin'}</span></div><div class="row small"><span class="${plotStatus(pl)[1]}">${esc(plotStatus(pl)[0])}</span>${btn('Kapat', 'openPlot', { plot: pl.id }, 'ghost')}</div><p class="muted small">${reg.note}</p><p class="small">${landTxt(pl)} · ${pl.rented ? 'kira: cironun %' + RENT * 100 + '’i (ortakçılık usulü)' : 'değeri ' + fmt(pl.ref) + ' · emlak vergisi ' + fmt(dailyTax(pl)) + '/gün'}</p>`;
    if (pl.part) {
      const m = plot(pl.part);
      return h + `<p class="small">Bu arsa, Arsa ${ek(pl.part, 'deki')} ${m && m.b ? B[m.b.type].n.toLocaleLowerCase('tr-TR') : 'binanın'} genişlemesi; ek üretim hattı burada çalışıyor. Ayrı kullanılamaz; bina yıkılınca boşalır.</p></div>`;
    }
    if (!pl.b) {
      const bt = buildTags(pl);
      h += '<p>Bu arsaya ne kuracaksın?</p><p class="small muted">Tahminler bugünkü fiyatlarla, malı toptancıya sattığın varsayımıyla. Tarla ve maden kendini çabuk öder; fabrika daha pahalıdır ama aynı arsada çok daha fazla kazandırır.</p><div class="choices">';
      if (easy()) h = h.replace(/<p class="small muted">Tahminler.*?<\/p>/, '<p class="small muted">Sermayen tarla ya da dükkâna yeter. Tarla kendi ürününü üretir; dükkân piyasadan aldığını rafta satar. Yeni başlıyorsan tarla daha kolay.</p>');
      for (const k in B) if (!easy() || B[k].cost <= s.money) h += `<button type="button" class="choice${B[k].cost > s.money ? ' cant' : ''}" data-a="build" data-plot="${pl.id}" data-v="${k}">${window.TezgahAssets && window.TezgahAssets[k + '_1'] ? `<img class="bimg" src="${window.TezgahAssets[k + '_1']}" alt="">` : ic(k, 34)}<b>${B[k].n}</b><span>${fmt(B[k].cost)}</span>${bt.top === k ? '<span class="tag own">Arsa başına en kârlı</span>' : ''}${bt.fast === k && bt.top !== k ? '<span class="tag">En hızlı geri dönüş</span>' : ''}<small class="est">${estTxt(bt.e[k])}</small><small>${B[k].hint}${reg.bonus === k ? ' · bölge bonusu' : ''}</small></button>`;
      return h + '</div>' + (easy() ? '<p class="small muted">Maden ve fabrika daha çok sermaye ister; büyüdükçe burada görünür.</p>' : '') + '</div>';
    }
    const b = pl.b, bt = B[b.type];
    const k = batch(pl), parts = b.parts || [], prod = b.type !== 'dukkan';
    if (tutOn()) h += `<p class="small tutmini"><b>Rehber ${s.tut + 1}/${TUT.length}:</b> ${TUT[s.tut][0]}. ${TUT[s.tut][1].split('. ')[0]}.</p>`;
    h += `<div class="row"><b class="named">${ic(b.type, 26)}${bt.n} · seviye ${b.level}</b><span class="muted small">Depo ${invTotal(pl)}/${cap(pl)}</span></div>`;
    if (b.type !== 'dukkan') h += `<div class="row small wrap"><span>${b.wsFull !== false ? '<b>Depo dolunca toptancıya satılır.</b>' + ((() => { const v = (b.wsLog || []).filter(x => s.t - x[0] < 1440).reduce((a, x) => a + x[1], 0); return v > 0 ? ' Son 24 saatte ' + fmt(v) + ', kira düşülmüş.' : ''; })()) + ' Daha iyi fiyat için Pazarda sat.' : '<b>Depo dolunca üretim durur.</b> Malı sen satarsın.'}</span>${btn(b.wsFull !== false ? 'Otomatik satışı kapat' : 'Otomatik satışı aç', 'wsFull', { plot: pl.id }, 'ghost')}</div>`;
    const cw = crew(pl);
    if (!easy()) {
    h += `<p class="small"><span class="muted">Çalışanlar ${cw.length}/${slots(pl)}:</span> ${cw.length ? cw.map(w => WK[w.type].n + ' ' + esc(w.name) + ' ' + stars(w.star)).join(' · ') : '<span class="muted">yok · İşçiler sekmesinden alabilirsin</span>'}</p>`;
    if (prod) h += `<p class="muted small">${b.lines.length} hat · partide çıkan miktar her hattın satırında (bölge ve mevsim verimi dahil) · usta parti süresini kısaltır${parts.length ? ' · ' + (parts.length + 1) + ' arsaya yayılıyor' : ''}</p>`;
    h += '<div class="row wrap">';
    if (b.level < 3) h += btn(prod ? `Kapasiteyi artır: parti ${10 * (k + 0.5 * B[b.type].scale)} birim · ${fmt(upgCost(pl))}` : `Yükselt ${fmt(upgCost(pl))}`, 'upgrade', { plot: pl.id });
    h += btn(`Yık · iade ${fmt(b.spent * (freeSwapOk() ? 1 : 0.5))}`, 'demolish', { plot: pl.id }, 'ghost') + `</div><p class="small muted">${freeSwapOk() ? 'İlk 2 günde bir kez tam iade.' : 'Yıkınca harcamanın yarısı geri gelir.'}</p>`;  // uzun düğme yazısı telefonda sayfayı yana taşırıyordu
    if (prod && b.level >= 3 && b.lines.length < 3) {
      const free = freePlots(pl);
      h += free.length ? `<div class="row wrap small"><label for="ex${pl.id}">Yeni hat için genişle</label>${choose('ex' + pl.id, 'sel', free.map(o => [o.id, 'Arsa ' + o.id]), ui.sel['ex' + pl.id] || free[0].id, { k: 'ex' + pl.id })}${btn('Genişlet ' + fmt(bt.cost), 'expand', { plot: pl.id })}</div><p class="muted small">Bina seçilen boş arsaya yayılır ve ikinci bir hat açılır; bina tek kalır.</p>`
        : `<p class="muted small">Yeni hat için ${R[pl.region].n} bölgesinde boş bir arsan olmalı.</p>`;
    } else if (prod && b.level < 3) h += '<p class="muted small">3. seviyeden sonra bina, aynı bölgedeki boş bir arsaya genişleyerek yeni hat açabilir.</p>';
    }
    b.lines.forEach((ln, i) => {
      const opts = PK.filter(k => P[k].b === b.type).map(k => `<option value="${k}" ${ln.r === k ? 'selected' : ''}>${P[k].n}${Object.keys(P[k].in).length ? ' ← ' + Object.entries(P[k].in).map(([x, q]) => qtyTxt(x, q * batch(pl)) + ' ' + P[x].n.toLocaleLowerCase('tr-TR')).join(', ') : ''}${MACH[k] ? ' · makineler ' + fmt(machCost(pl, k)) : ''}</option>`).join('');
      if (!ln.r && b.type !== 'fabrika') { h += `<div class="line"><span class="small"><b>Ne üretelim?</b> Birini seç, sonra “Üretime başla”ya dokun.</span><div class="pick">${PK.filter(k => P[k].b === b.type && !Object.keys(P[k].in).length).map(k => `<button type="button" class="choice" data-a="recipePick" data-plot="${pl.id}" data-i="${i}" data-v="${k}">${ic(k, 34)}<b>${P[k].n}</b><small>${lineInfo(pl, k).replace(/^Parti [^·]*· /, '')}</small></button>`).join('')}</div></div>`; return; }
      h += `<div class="line"><label class="small muted" for="rc${pl.id}_${i}">Hat ${i + 1}</label><select id="rc${pl.id}_${i}" data-c="recipe" data-plot="${pl.id}" data-i="${i}"><option value="">Tarif seç</option>${opts}</select><div class="bar"><i data-prog="${pl.id}:${i}"></i></div>${ln.r ? `<span class="small muted">${lineInfo(pl, ln.r)}</span>` : ''}<span class="small ${ln.busy && ln.on !== false ? 'muted' : 'warn'}">${ln.busy && ln.on !== false ? 'Üretiyor · parti gideri ' + fmt(P[ln.r].op * batch(pl)) : esc(ln.st || '') + (AUTO && ln.auto && ln.st && ln.st.startsWith('Girdi') ? ' · bu fiyata uygun satıcı yok' : '')}</span>${ln.r ? btn(ln.on === false ? '▶ Üretime başla' : '■ Üretimi durdur', 'lineGo', { plot: pl.id, i }, ln.on === false ? '' : 'ghost') : ''}${!ln.busy && ln.r && ln.st && ln.st.startsWith('Girdi') ? btn('Girdiyi pazardan al', 'goBuy', { v: Object.entries(P[ln.r].in).find(([x, q]) => (pl.inv[x] || 0) < q * batch(pl))?.[0] || Object.keys(P[ln.r].in)[0], plot: pl.id }) : ''}${AUTO && !adv() && ln.auto ? '<span class="small muted">Girdi kendiliğinden alınıyor.</span>' : ''}${AUTO && adv() && ln.r && Object.keys(P[ln.r].in).length ? `<label class="small muted" for="la${pl.id}_${i}">Girdi bitince</label><select id="la${pl.id}_${i}" data-c="lineAuto" data-plot="${pl.id}" data-i="${i}">${[[0, 'Elle alırım'], [1, 'Olağan fiyata kadar al'], [1.1, 'Olağanın %10 fazlasına kadar al'], [1.35, 'Toptancı dahil al (%35 fazlası)']].map(([v, l]) => `<option value="${v}" ${(ln.auto || 0) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}</div>`;
    });
    const items = b.type === 'dukkan' ? shelf(pl) : [...new Set([...b.lines.filter(l => l.r).map(l => l.r), ...Object.keys(pl.inv), ...Object.keys(b.out || {}).filter(p => b.out[p])])];
    if (items.some(p => pl.inv[p] > 0)) h += fracSeg();
    if (!items.length) h += `<p class="muted small">${b.type === 'dukkan' ? 'Raflar boş. Pazar sekmesinden mal al ya da kendi üretimini buraya taşı.' : 'Depo boş.'}</p>`;
    const others = otherPlots(pl);
    if (items.length && others.length) h += `<div class="row small"><label for="mv${pl.id}">Taşıma hedefi</label>${choose('mv' + pl.id, 'sel', others.map(o => [o.id, 'Arsa ' + o.id + ' · ' + R[o.region].n]), ui.sel['mv' + pl.id] || others[0].id, { k: 'mv' + pl.id })}</div>`;
    for (const p of items) {
      const q = pl.inv[p] || 0;
      h += `<div class="item"><div class="row"><b class="named">${ic(p, 26)}${P[p].n}</b><span class="num">${q.toLocaleString('tr-TR')} × ${P[p].u} <span class="muted small">(${qtyTxt(p, q)})</span></span></div>`;
      if (b.type === 'dukkan' && P[p].d) h += adv() ? shopControls(pl, p) : shopSimple(pl, p);
      else if (b.type === 'dukkan') h += '<p class="warn small">Şehir halkı bu ürünü almaz; pazarda sat ya da fabrikaya taşı.</p>';
      else h += adv() ? outControls(pl, p) : outSimple(pl, p);
      if (q > 0) h += `<p class="small muted">İşlem miktarı: ${qtyTxt(p, part(q))}</p><div class="row wrap">${btn('Toptancıya sat ' + fmt(part(q) * wSell(pl, p)), 'sellw', { plot: pl.id, p })}${btn('Pazarda sat', 'goSell', { plot: pl.id, p }, 'ghost')}${others.length ? btn('Taşı', 'move', { plot: pl.id, p }, 'ghost') : ''}</div>`;
      h += '</div>';
    }
    if (!adv() && (AUTO || b.type === 'dukkan')) h += advHint(b.type === 'dukkan' ? (AUTO ? 'Fiyat kuralları ve otomatik stok ayarları' : 'Fiyat kuralları') : 'Otomatik satış ve otomatik girdi alımı');
    if (b.type === 'dukkan') {
      const rest = PK.filter(p => P[p].d && !items.includes(p));
      h += `<p class="muted small">Raf: ${items.filter(p => P[p].d).length}/${shelfMax(pl)} ürün çeşidi</p>`;
      if (rest.length) h += `<div class="row small"><label for="as${pl.id}">Rafa ürün ekle</label><select id="as${pl.id}" data-c="addShelf" data-plot="${pl.id}"><option value="">Ürün seç</option>${rest.map(p => `<option value="${p}">${P[p].n}</option>`).join('')}</select></div><p class="muted small">${AUTO ? 'Eklenen ürün otomatik alınır ve en kârlı fiyattan satılır; ayarları sonra değiştirebilirsin.' : 'Rafa eklediğin ürünü Piyasa › Al’dan sen alırsın; fiyatı en kârlı noktaya kendiliğinden ayarlanır.'}</p>`;
    }
    return h + '</div>';
  }

  function outControls(pl, p) {
    if (!AUTO) return outSimple(pl, p);
    if (lineInputs(pl).has(p)) return '<p class="muted small">Bu arsadaki üretimin girdisi; otomatik gönderilmez.</p>';
    const cur = (pl.b.out || {})[p] || '', id = pl.id + p;
    const opts = [['', 'Elle yönetirim'], ...otherPlots(pl).map(o => ['ship:' + o.id, `Arsa ${o.id} · ${R[o.region].n} deposuna taşı`]),
      ...[0.9, 0.95, 1, 1.05, 1.1, 1.2].map(v => ['list:' + v, 'Pazara koy: ' + (v === 1 ? 'piyasa fiyatı' : 'piyasanın %' + Math.round(Math.abs(v - 1) * 100) + (v < 1 ? ' altı' : ' üstü'))]), ['fix', 'Pazara koy: kendi sabit fiyatım']];
    if (cur.startsWith('list:') && !opts.some(o => o[0] === cur)) opts.push([cur, 'Pazara koy: piyasa × ' + cur.slice(5)]);
    const sel = cur.startsWith('fix:') ? 'fix' : cur;
    let note = '', fix = '';
    if (cur.startsWith('ship:')) { const to = plot(+cur.slice(5)); note = to ? `10 birim birikince taşınır · birim taşıma ${fmt1(trans(1, p, pl.region, to.region))}` : 'Hedef arsa artık yok'; }
    else if (outAuto(cur)) {
      const l = s.mine.find(x => x.auto && x.plot === pl.id && x.p === p), u = outUnit(p, cur), mk = price(p) * qPrem(p);
      note = (l ? `Pazarda ${l.qty} × ${P[p].u}, birimi ${fmt1(l.price)} · ` : `Üretim çıktıkça birimi ${fmt1(u)} fiyatla ilana eklenir · `) + speedNote(u / mk) + (cur.startsWith('fix:') ? ' · Sabit fiyat piyasa değişse de değişmez.' : ' · Fiyat piyasayla birlikte güncellenir.');
      if (cur.startsWith('fix:')) fix = `<label for="af${id}">Birim fiyat (${sym()})</label><input id="af${id}" class="price" inputmode="decimal" data-c="outFix" data-plot="${pl.id}" data-p="${p}" value="${disp(u).toFixed(2)}">`;
    }
    return `<div class="grid2 small"><label for="ao${id}">Üretim çıkınca</label>${choose('ao' + id, 'out', opts, sel, { plot: pl.id, p })}${fix}</div>${note ? `<p class="muted small">${note}</p>` : ''}`;
  }

  function shopControls(pl, p) {
    const r = pl.b.rule[p] || { mode: 'elle', margin: 0.1 }, pr = pl.b.prices[p] || retailRef(p), au = pl.b.auto[p] || 0, id = pl.id + p;
    const lo = rivalLo(pl.region, p), cheapest = pr <= lo + 0.05;
    const opt = (list, cur) => list.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`).join('');
    return `<div class="rivals small"><span>Rakiplerde en ucuz <b class="num">${fmt1(lo)}</b></span><span>ortalama <b class="num">${fmt1(rivalAvg(pl.region, p))}</b></span><span class="${cheapest ? 'up' : 'warn'}">${cheapest ? 'En ucuz sensin' : 'Rakip daha ucuz'}</span></div>
      <div class="grid2 small">
        <label for="rm${id}">Fiyat kuralı</label><select id="rm${id}" data-c="rule" data-f="mode" data-plot="${pl.id}" data-p="${p}">${opt([['kar', 'En kârlı fiyat'], ['elle', 'Elle belirlerim'], ['ucuz', 'En ucuz rakibin %1 altı'], ['ort', 'Bölge ortalaması']], r.mode)}</select>
        <label for="rg${id}">En düşük fiyat</label><select id="rg${id}" data-c="rule" data-f="margin" data-plot="${pl.id}" data-p="${p}">${opt([[0, 'Maliyet kadar'], [0.1, 'Maliyetin %10 üstü'], [0.2, 'Maliyetin %20 üstü']], r.margin)}</select>
        <label for="pr${id}">Raf fiyatı (${sym()})</label><input id="pr${id}" class="price" inputmode="decimal" data-c="price" data-plot="${pl.id}" data-p="${p}" value="${disp(pr).toFixed(2)}" ${r.mode !== 'elle' ? 'disabled' : ''}>
        ${AUTO ? `<label for="au${id}">Stok azalınca</label><select id="au${id}" data-c="auto" data-plot="${pl.id}" data-p="${p}">${opt([[0, 'Elle alırım'], [1, 'Olağan fiyata kadar al'], [1.1, 'Olağanın %10 fazlasına kadar al'], [1.35, 'Toptancı dahil al (%35 fazlası)']], au)}</select>` : ''}
      </div>
      <p class="small pv" data-pv="${pl.id}:${p}" aria-live="polite">${pvTxt(pl, p, pr)}</p>
      <p class="muted small">Birim maliyetin ${fmt1(shopCost(pl, p))} · piyasa fiyatı ${fmt1(retailRef(p))}${au ?' · stok 20’nin altına inince 60’a tamamlanır' : ''}</p>`;
  }

  function viewPlots() {
    const out = [];
    const next = GOALS.findIndex((g, i) => !goalDone(i));
    if (worldOk() && !plot(ui.open) && matchMedia('(min-width: 900px)').matches) ui.open = (s.plots.find(p => !p.part) || {}).id;
    if (ui.away) out.push(['away', awayCard(ui.away)]);
    if (tutOn()) out.push(['tut', tutCard()]);
    if (worldOk()) { out.push(['world', worldMap()]); out.push(['todo', todoStrip()]); }
    if (worldOk() && wide() && plot(ui.open)) out.push(['qp', quickPanel(plot(ui.open))]);
    if (!tutOn()) out.push(['goal', next < 0 ? `<div class="goal"><span class="small">Sıradaki unvan</span><b>${RANKS[rankNow() + 1] ? RANKS[rankNow() + 1].n + ' ol: net değer ' + fmt(RANKS[rankNow() + 1].at) : 'En üst unvandasın. Büyümeye devam et'}</b></div>` : `<div class="goal"><span class="small">Sıradaki hedef ${next + 1}/${GOALS.length} · ödül ${fmt(GOALS[next][3])}</span><b>${goalText(next)}</b>${goalBar(next)}</div>`]);
    if (!tutOn() && s.dq) out.push(['dq', dayTaskCard()]);
    { const bs = bigStepCard(); if (bs) out.push(['big', bs]); }
    if (!tutOn()) out.push(['gundem', gundemCard()]);
    const hint = '<p class="muted small maphint">Haritada bir binaya dokununca kartına gidersin. Ünlem işareti, binanın ilgilenilmesi gereken bir durumu olduğunu gösterir.</p>';
    // PixiJS haritası kendi tuvallerini yönetir; buradaki kutu sabit kalır ve render() içinde doldurulur
    if (worldOk()) { /* yukarıda eklendi */ }
    else if (pixiMap()) out.push(['map', '<div class="map" data-pixi></div>' + hint]);
    else if (window.TezgahArt) out.push(['svgmap', window.TezgahArt.map(mapModel()) + hint]);
    for (const pl of s.plots) out.push(['p' + pl.id, ui.open === pl.id ? plotCard(pl) : plotSummary(pl)]);
    return out;
  }

  function awayCard(a) {
    const i = Object.entries(a.inc), e = Object.entries(a.exp);
    const ti = i.reduce((x, y) => x + y[1], 0), te = e.reduce((x, y) => x + y[1], 0);
    const h = Math.floor(a.min / 60), m = a.min % 60, dur = (h ? h + ' saat' : '') + (h && m ? ' ' : '') + (m ? m + ' dakika' : '');
    const rows = i.map(([k, v]) => `<tr><td>${k}</td><td class="up">${fmt(v)}</td></tr>`).join('') + e.map(([k, v]) => `<tr><td>${k}</td><td class="down">${fmt(-v)}</td></tr>`).join('');
    return `<div class="card away"><div class="row head"><h3>Sen yokken</h3><span class="muted small">${dur} geçti</span></div>`
      + (rows || Math.abs(a.stock || 0) >= 1 ? `<table class="t">${rows}<tr><th>Kasaya net</th><th class="${ti - te < 0 ? 'down' : 'up'}">${fmt(ti - te)}</th></tr>${a.stock ? `<tr><td>Depoda biriken mal (toptancı fiyatıyla)</td><td class="${a.stock < 0 ? 'down' : 'up'}">${a.stock > 0 ? '+' : ''}${fmt(a.stock)}</td></tr><tr><th>Toplam kazanç</th><th class="${ti - te + a.stock < 0 ? 'down' : 'up'}">${fmt(ti - te + a.stock)}</th></tr>` : ''}</table>${a.stock > 0 && ti - te < 0 ? '<p class="small muted">Üretim giderleri kasadan çıktı ama mal depoda; satınca paraya döner.</p>' : ''}` : '<p class="muted small">Binaların boştaydı; para girişi ya da çıkışı olmadı.</p>')
      + `<p class="muted small">${a.capped ? 'Uygulama kapalıyken en fazla bir oyun günü işler. ' : ''}${a.news ? `Gazetede ${a.news} yeni haber var.` : ''}</p>`
      + `<div class="row wrap">${btn('Tamam', 'awayOk')}${a.news ? btn('Gazeteyi aç', 'tab', { v: 'news' }, 'ghost') : ''}</div></div>`;
  }

  function viewMarket() {
    const out = [], dst = plot(ui.dest) || s.plots[0];
    out.push(['dest', `<div class="card"><div class="row wrap"><label for="dest">Teslim arsası</label>${choose('dest', 'dest', s.plots.filter(p => !p.part).map(p => [p.id, 'Arsa ' + p.id + (p.b ? ' · ' + B[p.b.type].n : ' · boş')]), dst.id, {}, 'Teslim arsası')}</div><div class="row wrap"><label for="qty">Miktar (birim)</label>${stepper('qty', 'qty', ui.qty, ui.qty >= 100 ? 50 : 10, 1, 500, [[10, '10'], [50, '50'], [100, '100'], [500, '500']])}</div><p class="muted small">Fiyatlar teslim fiyatıdır: mal bedeli ve ${R[dst.region].n} bölgesine taşıma dahil.${transMult() > 1 ? ' Taşıma ücretleri şu an zamlı.' : ''}</p></div>`]);
    const card = k => {
      const wU = price(k) * wBuy() + trans(1, k, dst.region, dst.region);
      let h = `<div class="card"><div class="row head"><h3 class="named">${ic(k, 28)}${P[k].n}</h3><span class="small">${trend(k)}</span></div><p class="muted small">Olağan fiyat ${fmt1(price(k))} / ${P[k].u} · ${WNAME[P[k].w]} yük · 1. seviye ${B[P[k].b].n.toLocaleLowerCase('tr-TR')}: ${qtyTxt(k, 10 * B[P[k].b].scale)} / ${durTxt(P[k].t)}${Object.keys(P[k].in).length ? ' (' + Object.entries(P[k].in).map(([x, q]) => qtyTxt(x, q * B[P[k].b].scale) + ' ' + P[x].n.toLocaleLowerCase('tr-TR')).join(' + ') + ')' : ''}${MACH[k] ? ' · makineler ' + fmt(MACH[k]) + ' (bina ' + fmt(B.fabrika.cost) + ' ayrı)' : ''}</p>${(() => { const bu = wU, se = price(k) * (1 - COMM); return `<p class="small warn alsat">Toptancıdan birimi ${fmt1(bu)} (taşıma dahil) alıp pazarda satarsan eline en fazla ${fmt1(se)} geçer: birimde ${fmt1(bu - se)} zarar. Al-sat kârı; piyasanın altındaki ilanlardan, fiyat düşükken alıp yükselince satmaktan ya da malı fabrikada işlemekten gelir.</p>`; })()}<div class="row"><span>Sistem toptancısı</span><span class="num">${fmt1(wU)}</span>${btn('Al', 'buy', { p: k })}</div>`;
      for (const l of s.listings.filter(x => x.p === k)) {
        const u = l.price + trans(1, k, l.region, dst.region);
        h += `<div class="row"><span>${esc(l.from || R[l.region].n + ' satıcısı')} · ${R[l.region].n} · ${l.qty} × ${P[k].u} (${qtyTxt(k, l.qty)})${l.hg ? ' <span class="small muted">· pazarlık yapıldı</span>' : ''}</span><span class="num ${u < wU ? 'up' : ''}">${fmt1(u)}</span>${btn('Al', 'buy', { p: k, id: l.id })}</div>${l.hg || !adv() ? '' : `<div class="row wrap small haggle"><span class="muted">Pazarlık:</span>${btn('%5 indirim iste', 'haggle', { id: l.id, v: 0.05 }, 'ghost')}${btn('%10 indirim iste', 'haggle', { id: l.id, v: 0.1 }, 'ghost')}</div>`}`;
      }
      return h + '</div>';
    };
    if (ui.mp && P[ui.mp]) { out.splice(1, 0, ['back', `<div class="row">${btn('‹ Bütün ürünler', 'mprod', { v: '' }, 'ghost')}</div>`], ['m' + ui.mp, card(ui.mp)]); return out.filter(x => x[0] !== 'mine'); }
    const lines = s.plots.flatMap(pl => pl.b && pl.b.lines ? pl.b.lines.filter(l => l.r) : []), need = new Set(lines.flatMap(l => Object.keys(P[l.r].in))), made = new Set(lines.map(l => l.r));
    const F = { all: ['Bütün ürünler', () => true], need: ['Üretimimin girdileri', k => need.has(k)], made: ['Ürettiklerim', k => made.has(k)], shop: ['Dükkânda satılanlar', k => P[k].d], tarla: ['Tarla ürünleri', k => P[k].b === 'tarla'], maden: ['Maden ürünleri', k => P[k].b === 'maden'], fabrika: ['Fabrika ürünleri', k => P[k].b === 'fabrika'] };
    const f = F[ui.mf] ? ui.mf : 'all', list = PK.filter(F[f][1]);
    out.push(['flt', `<div class="row small"><label for="mf">Göster</label><select id="mf" data-c="mf">${Object.entries(F).map(([k, x]) => `<option value="${k}" ${f === k ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></div>`]);
    out.push(['plist', '<div class="card plist">' + (list.length ? list.map(k => { const best = sources(k, dst.region)[0], n = s.listings.filter(x => x.p === k).length; return `<button type="button" class="rowbtn" data-a="mprod" data-v="${k}"><span class="named">${ic(k, 28)}<span><b>${P[k].n}</b><br><span class="small muted">${P[k].u} · ${n} ilan${best.l ? ' · en ucuzu ilanda' : ''}</span></span></span><span class="right"><span class="num">${fmt1(best.unit)}</span><br><span class="small">${trend(k)}</span></span><span class="chev" aria-hidden="true">›</span></button>`; }).join('') : '<p class="muted small">Bu süzgece uyan ürün yok. “Bütün ürünler”i seç.</p>') + `<p class="muted small">Fiyat, ${R[dst.region].n} bölgesine en ucuz teslim fiyatıdır. Satıcıları, pazarlığı ve üretim bilgisini görmek için ürüne dokun.</p></div>`]);
    return out;
  }

  function viewAuction() {
    const out = [];
    out.push(['info', '<details class="help"><summary>Artırma nasıl işler?</summary><p class="muted small">Arsalar yalnızca isimsiz açık artırmayla satılır. Teklifin kadar para teminat olarak bloke edilir; geçilirsen iade edilir. Son saatte gelen teklif süreyi uzatır. Arsa değerleri yılda yaklaşık %20 artar; alıcı ve satıcı %2 tapu harcı öder.</p></details>']);
    for (const a of s.auctions) {
      const next = Math.ceil(Math.max(a.start, a.bid * 1.05));
      const who = a.plot ? 'Senin ilanın' : a.bidder === 'me' ? 'En yüksek teklif sende' : a.bidder ? 'Başka bir teklif önde' : 'Henüz teklif yok';
      out.push(['a' + a.id, `<div class="card"><div class="row head"><h3>${R[a.region].n} arsası</h3><span class="tag ${a.bidder === 'me' ? 'own' : ''}">${who}</span></div><p class="muted small">${R[a.region].note} · ${landTxt(a)} · referans değer ${fmt(a.ref)} · <span class="${a.end - s.t < 60 ? 'warn' : ''}">kalan süre ${hoursLeft(a)}</span></p><div class="row"><span>Güncel teklif</span><span class="num">${a.bid ? fmt(a.bid) : '—'}</span>${a.plot || a.bidder === 'me' ? '' : btn('Teklif ver ' + fmt(next), 'bid', { id: a.id })}</div>${a.plot ? '' : `<p class="muted small">Kazanırsan teklifin üstüne %2 tapu harcı (${fmt(Math.max(next, a.bid) * DEED)}) ödersin.</p>`}</div>`]);
    }
    if (!s.auctions.length) out.push(['none', '<p class="muted">Şu an açık artırma yok. Yenisi gün başında açılır.</p>']);
    const owned = s.plots.filter(p => !p.rented);
    if (owned.length) out.push(['hd', '<h2>Arsalarını sat</h2>']);
    for (const pl of owned) {
      if (pl.part || (pl.b && (pl.b.parts || []).length)) { out.push(['s' + pl.id, `<div class="card"><div class="row head"><h3>Arsa ${pl.id} · ${R[pl.region].n}</h3><span class="muted small">emlak vergisi ${fmt(dailyTax(pl))}/gün</span></div><p class="muted small">Bu arsa birden çok arsaya yayılan bir binanın parçası. Satmak için önce binayı yık.</p></div>`]); continue; }
      const mv = +(ui.sel['ss' + pl.id] || 0), q = systemSaleQuote(pl, mv), others = otherPlots(pl);
      let h = `<div class="card"><div class="row head"><h3>Arsa ${pl.id} · ${R[pl.region].n}</h3><span class="muted small">emlak vergisi ${fmt(dailyTax(pl))}/gün</span></div><table class="t"><tr><td>Arsa (referans ${fmt(pl.ref)})</td><td>${fmt(q.land)}</td></tr><tr><td>Bina, harcananın yarısı</td><td>${fmt(q.bld)}</td></tr>`;
      if (invTotal(pl)) h += mv ? `<tr><td>Malların taşınması</td><td>${fmt(-q.tr)}</td></tr>` : `<tr><td>Depodaki mal, değerinin yarısı</td><td>${fmt(q.goods)}</td></tr>`;
      h += `<tr><th>Eline geçecek</th><th>${fmt(q.total)}</th></tr></table>`;
      if (invTotal(pl) && others.length) h += `<div class="row small"><label for="ss${pl.id}">Depodaki mallar</label>${choose('ss' + pl.id, 'sel', [[0, 'Sisteme bırak'], ...others.map(o => [o.id, 'Arsa ' + ek(o.id, 'e') + ' taşı'])], mv || 0, { k: 'ss' + pl.id })}</div>`;
      h += `<div class="row wrap">${btn('Sisteme sat ' + fmt(q.total), 'sysSell', { plot: pl.id })}${!pl.b && !invTotal(pl) ? btn('Artırmaya çıkar', 'auctionMine', { plot: pl.id }, 'ghost') : ''}</div>${pl.b ? '<p class="muted small">Sisteme satışta bina yıkılır. Artırmaya çıkarmak için önce binayı yık ve depoyu boşalt.</p>' : ''}</div>`;
      out.push(['s' + pl.id, h]);
    }
    return out;
  }

  // Gazete haberinin türü başlığından: renkli şerit ve simge haberi taramayı kolaylaştırır
  function newsKind(t) {
    if (/Hedef|Görev|Başarım|zincir|Günün işi/i.test(t)) return ['odul', '🏆'];
    if (/Sezon|unvan|sıra/i.test(t)) return ['sezon', '🏅'];
    if (/bölge/i.test(t)) return ['olay', '🗺️'];
    if (/Piyasa|pahaland|ucuzlad|satışa hazır/i.test(t)) return ['piyasa', '📈'];
    if (/Kredi|taksit|haciz|el koydu|vergi/i.test(t)) return ['banka', '🏦'];
    if (/yıldız|işçi|usta/i.test(t)) return ['isci', '👷'];
    if (Object.values(EVENTS).some(e => e.title === t)) return ['olay', '📰'];
    return ['genel', '📜'];
  }
  function viewNews() {
    const out = [], evs = s.events.filter(e => s.t < e.end);
    if (evs.length) out.push(['ev', '<div class="card"><h3>Gündem</h3>' + evs.map(e => `<div class="row"><span>${EVENTS[e.key].title}</span><span class="tag ${s.t >= e.start ? 'own' : ''}">${s.t >= e.start ? 'sürüyor' : 'yarın başlıyor'}</span></div>`).join('') + '</div>']);
    let lastDay = -1;
    s.news.forEach((n, i) => {
      const day = Math.floor(n.t / 1440) + 1, [k, emo] = newsKind(n.title);
      if (day !== lastDay) { out.push(['nd' + day, `<h2 class="newsday">Gün ${day}</h2>`]); lastDay = day; }
      out.push(['n' + n.t + '_' + (s.news.length - i), `<article class="news nk-${k} ${i === 0 ? 'lead' : ''}"><span class="nic" aria-hidden="true">${emo}</span><div class="grow"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></div></article>`]);
    });
    return out;
  }

  // Günlük net değer eğrisi: alanı dolu, son değer noktalı; gün sayısı az ise çizilmez
  function nwChart(h) {
    if (h.length < 2) return '<p class="muted small">Net değer grafiği ikinci günden itibaren çizilir.</p>';
    const W = 300, H = 70, lo = Math.min(...h) * 0.97, hi = Math.max(...h) * 1.01, r = hi - lo || 1;
    const xy = h.map((v, i) => [(i / (h.length - 1) * (W - 8) + 4).toFixed(1), (H - 4 - (v - lo) / r * (H - 10)).toFixed(1)]);
    const line = xy.map(p => p.join(',')).join(' '), last = xy[xy.length - 1], up = h[h.length - 1] >= h[0];
    return `<svg class="nwc ${up ? 'up' : 'down'}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Son ${h.length - 1} günde net değer ${up ? 'arttı' : 'azaldı'}"><polygon points="4,${H} ${line} ${last[0]},${H}" class="ar"/><polyline points="${line}" class="ln"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" class="pt"/></svg><div class="row small muted"><span>${h.length - 1} gün önce ${fmt(h[0])}</span><span>şimdi</span></div>`;
  }
  function viewReport() {
    const out = [];
    const tbl = (st, title) => { const i = Object.entries(st.inc).sort((a, b) => b[1] - a[1]), e = Object.entries(st.exp).sort((a, b) => b[1] - a[1]); const ti = i.reduce((a, x) => a + x[1], 0), te = e.reduce((a, x) => a + x[1], 0), mx = Math.max(ti, te, 1);
      // Gelir ve gider oranı tek şeritte; her satırın yanında payı kadar çubuk (yazı yığını yerine bir bakışta okunur)
      const strip = ti + te > 0 ? `<div class="flow" aria-hidden="true"><i class="fi" style="flex:${ti}"></i><i class="fe" style="flex:${te}"></i></div><div class="row small"><span class="up">Gelir ${fmt(ti)}</span><span class="down">Gider ${fmt(te)}</span></div>` : '<p class="muted small">Henüz hareket yok.</p>';
      const rowF = (k, v, c) => `<tr><td>${k}<span class="vb ${c}" style="width:${(v / mx * 100).toFixed(1)}%"></span></td><td class="${c === 'fi' ? 'up' : 'down'}">${fmt(c === 'fi' ? v : -v)}</td></tr>`;
      return `<div class="card"><div class="row head"><h3>${title}</h3><b class="num ${ti - te >= 0 ? 'up' : 'down'}">${ti - te >= 0 ? '+' : '−'}${fmt(Math.abs(ti - te))}</b></div>${strip}<table class="t flowt">${i.map(([k, v]) => rowF(k, v, 'fi')).join('')}${e.map(([k, v]) => rowF(k, v, 'fe')).join('')}</table></div>`; };
    const nwH = (s.nwH || []).concat([netWorth()]), lv = landValue();
    out.push(['nw', `<div class="card"><div class="row"><span>Net değer</span><b class="num">${fmt(netWorth())}</b></div>${nwChart(nwH)}${lv > 0 ? `<div class="flow" aria-hidden="true"><i class="fk" style="flex:${Math.max(0, s.money)}"></i><i class="fl" style="flex:${lv}"></i></div>` : ''}<div class="row"><span>Kasa</span><span class="num">${fmt(s.money)}</span></div><div class="row"><span>Arsa değeri</span><span class="num">${fmt(landValue())}</span></div>${s.t < FREE_UNTIL ? '<p class="muted small">İlk iki gün kira ve vergi alınmıyor.</p>' : ''}</div>`]);
    out.push(['td', tbl(s.today, 'Bugün')]); out.push(['pv', tbl(s.prev, 'Dün')]);
    out.push(['pr', '<div class="card"><h3>Fiyatlar</h3><div class="scroll"><table class="t prices">' + PK.map(k => `<tr><td><span class="named">${ic(k, 22)}${P[k].n}</span></td><td>${fmt1(price(k))}</td><td>${trend(k)}</td><td>${spark(k)}</td></tr>`).join('') + '</table></div></div>']);
    out.push(['rk', '<div class="card"><h3>Servet basamakları</h3><p class="muted small">Net değerin her eşiği geçtiğinde unvanın kalıcı olarak yükselir ve bir ayrıcalık açılır. Oyunun sonu yok; unvanın diğer oyunculara görünür.</p>' + RANKS.map((r, i) => `<div class="row"><span class="${i <= rankNow() ? 'done' : ''}"><b>${r.n}</b><br><span class="small muted">${r.perk}</span></span><span class="num small ${i <= rankNow() ? 'muted' : ''}">${i <= rankNow() ? '✓ ' : ''}${fmt(r.at)}</span></div>`).join('') + '</div>']);
    out.push(['gl', '<div class="card"><h3>Hedefler</h3>' + GOALS.map((g, i) => `<div class="row"><span class="${goalDone(i) ? 'done' : ''}">${goalText(i)}</span><span class="num small ${goalDone(i) ? 'muted' : ''}">${goalDone(i) ? '✓ ' : ''}${fmt(g[3])}</span></div>`).join('') + '</div>']);
    out.push(['credit', '<p class="muted small">Bina, harita ve ürün görselleri bu oyun için üretildi. Bina türü rozetleri: game-icons.net (Lorc, Delapouite ve katkıda bulunanlar), CC BY 3.0. Harita çizimi: PixiJS (MIT).</p>']);
    out.push(['set', `<div class="card"><h3>Ayarlar</h3><div class="row"><label for="cur">Para birimi</label><select id="cur" data-c="cur">${Object.keys(CUR).map(c => `<option value="${c}" ${s.cur === c ? 'selected' : ''}>${CUR[c].sym} ${CUR[c].n}</option>`).join('')}</select></div><p class="muted small">Oyun içinde her tutar Türk lirası tutulur; seçtiğin birim yalnızca gösterimi değiştirir.</p><div class="row"><span>Görünüm</span><div class="seg" role="group" aria-label="Görünüm">${btn('Basit', 'mode', { v: 'basit' }, adv() ? 'ghost' : '')}${btn('Gelişmiş', 'mode', { v: 'adv' }, adv() ? '' : 'ghost')}</div></div><p class="muted small">Basit görünüm yalnızca temel kontrolleri gösterir. Gelişmiş görünüm otomatik satış, otomatik girdi alımı, dükkân fiyat kuralları, pazarlık ve elle fiyat girmeyi açar. Kurduğun otomasyonlar iki görünümde de çalışır.</p></div>`]);
    out.push(['rs', `<div class="row">${btn('Oyunu sıfırla', 'reset', {}, 'ghost')}</div>`]);
    return out;
  }

  const sparkVals = h => { if (h.length < 2) return ''; const lo = Math.min(...h), hi = Math.max(...h), r = hi - lo || 1; const pts = h.map((v, i) => `${(i / (h.length - 1) * 78 + 1).toFixed(1)},${(21 - (v - lo) / r * 20).toFixed(1)}`).join(' '); return `<svg class="spark" viewBox="0 0 80 22" width="80" height="22" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`; };
  const pct = r => `<span class="${r > 0.0005 ? 'up' : r < -0.0005 ? 'down' : 'muted'}">${r > 0 ? '▲' : r < 0 ? '▼' : ''} %${Math.abs(r * 100).toFixed(1)}</span>`;
  function assetRow(a) {
    const m = s.mkt, q = s.pf[a] || 0, cost = s.pf.cost[a] || 0, val = q * bidPx(a), pl = val - cost;
    const sub = a === 'XAU' ? `Ons ${'$' + Math.round(m.px.ons).toLocaleString('tr-TR')} · alış-satış farkı %${GOLD.spread * 100}`
      : FXP[a] ? `Kur farkı %${(FX_SPREAD * 100).toFixed(1)}` : `${STOCKS[a].sec} · temettü verimi %${(STOCKS[a].div * 100).toFixed(1)} · bağlı ürünler: ${STOCKS[a].ps.map(p => P[p].n).join(', ')}`;
    return `<div class="item"><div class="row"><span><b>${STOCKS[a] ? a + ' · ' : ''}${assetName(a)}</b><br><span class="small muted">${sub}</span></span><span class="num right">${fmt1(m.px[a])}<br><span class="small">${pct(m.px[a] / m.open[a] - 1)}</span></span></div>`
      + `<div class="row small"><span class="muted">${q ? `Elinde ${q.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${unitName(a)} · ${fmt(val)} · <span class="${pl >= 0 ? 'up' : 'down'}">${pl >= 0 ? '+' : ''}${fmt(pl)}</span>` : 'Elinde yok'}</span>${sparkVals(m.hist[a])}</div>`
      + `<div class="row wrap">${btn('Al', 'trade', { asset: a, side: 'buy' })}${q ? btn('Sat', 'trade', { asset: a, side: 'sell' }, 'ghost') + btn('Tümünü sat', 'trade', { asset: a, side: 'sellall' }, 'ghost') : ''}</div></div>`;
  }
  function viewInvest() {
    const out = [], m = s.mkt, pv = portfolioValue(), ir = m.idx / m.idxHist[Math.max(0, m.idxHist.length - 13)] - 1;
    // Varlık dağılımı: kasa, mevduat, döviz/altın ve hisse tek şeritte; yazı listesi yerine bir bakışta oran
    const grp = [['Kasa', Math.max(0, s.money), 'fk'], ['Mevduat', s.pf.DEP || 0, 'fd'], ['Döviz ve altın', ['USD', 'EUR', 'XAU'].reduce((a, k) => a + (s.pf[k] || 0) * bidPx(k), 0), 'fx'], ['Hisse', Object.keys(STOCKS).reduce((a, k) => a + (s.pf[k] || 0) * bidPx(k), 0), 'fs']].filter(x => x[1] > 0), gt = grp.reduce((a, x) => a + x[1], 0) || 1;
    const alloc = `<p class="small muted">Paranın dağılımı</p><div class="flow alloc" aria-hidden="true">${grp.map(x => `<i class="${x[2]}" style="flex:${x[1]}"></i>`).join('')}</div><div class="legend small">${grp.map(x => `<span><i class="${x[2]}"></i>${x[0]} %${Math.round(x[1] / gt * 100)}</span>`).join('')}</div>`;
    out.push(['sum', `<div class="card"><div class="row"><span>Yatırımların</span><b class="num">${fmt(pv)}</b></div>${pv > 0 ? alloc : ''}<div class="row"><span>Kasa</span><span class="num">${fmt(s.money)}</span></div>`
      + `<div class="row wrap small"><label for="invAmt">İşlem tutarı (${sym()})</label>${(() => { const cur = +disp(ui.invTL).toFixed(s.cur === 'TRY' ? 0 : 2), cash = Math.max(0, disp(s.money)); return stepper('invAmt', 'invAmt', cur, roundStep(cur), 0, 1e12, cash > 0 ? [[0.1, '%10'], [0.25, '¼'], [0.5, '½'], [1, 'Tümü']].map(([f, l]) => [Math.floor(cash * f), l]) : []); })()}</div>`
      + `<details class="help"><summary>Yatırım nasıl işler?</summary><p class="muted small">Al ve Sat düğmeleri bu tutar kadar işlem yapar. Bu piyasa oyun içidir ve gerçek piyasayı izlemez; bir oyun günü piyasada bir haftaya denk gelir.</p></details></div>`]);
    out.push(['dep', `<div class="card"><h3>Vadeli mevduat</h3><div class="row"><span>Yıllık faiz %${Math.round(DEPOSIT_RATE * 100)} · %15 stopaj sonrası her gün eklenir</span><b class="num">${fmt(s.pf.DEP || 0)}</b></div><div class="row wrap">${btn('Yatır', 'trade', { asset: 'DEP', side: 'buy' })}${s.pf.DEP > 0 ? btn('Çek', 'trade', { asset: 'DEP', side: 'sell' }, 'ghost') + btn('Tümünü çek', 'trade', { asset: 'DEP', side: 'sellall' }, 'ghost') : ''}</div></div>`]);
    out.push(['fx', '<div class="card"><h3>Döviz ve altın</h3>' + ['USD', 'EUR', 'XAU'].map(assetRow).join('') + '</div>']);
    out.push(['st', `<div class="card"><div class="row head"><h3>Tezgâh Borsası</h3><span class="small num">TZ-30 ${Math.round(m.idx).toLocaleString('tr-TR')} ${pct(ir)}</span></div><p class="muted small">Kurgusal şirketler. Hisseler genel piyasayla birlikte hareket eder; bağlı oldukları ürünlerin fiyatı ve gazetedeki olaylar da etkiler. Alımda ve satışta %${(COMMISSION * 100).toFixed(2)} komisyon alınır.</p>` + Object.keys(STOCKS).map(assetRow).join('') + '</div>']);
    return out;
  }

  // Katlanır kart (29 Kasım): ayrıntı kartları kapalı başlar, başlığındaki düğmeyle açılır. Durum ui.fold'da tutulur.
  const fold = (k, title, note, inner) => { ui.fold = ui.fold || {}; const o = !!ui.fold[k]; return `<div class="card"><div class="row head"><h3>${title}</h3>${btn(o ? 'Gizle' : 'Göster', 'fold', { k }, 'ghost')}</div>${note ? `<p class="muted small">${note}</p>` : ''}${o ? inner : ''}</div>`; };
  const inner = html => html.replace(/^<div class="card">(?:<div class="row head">)?<h3>[^<]*<\/h3>(?:<\/div>)?/, '').replace(/<\/div>$/, '');
  // Yaklaşan olay oyuncunun malının fiyatını değiştirecekse karar satırı: yükselecekse sakla, düşecekse şimdi sat
  function evDecision(e) {
    if (s.t >= e.start) return '';
    let h = '';
    for (const p of PK) {
      const f = evPriceOf(e.key, p), q = haveAll(p); if (Math.abs(f - 1) < 0.05 || (q <= 0 && !prodsNow().has(p))) continue;
      const up = f > 1, pc = Math.round(Math.abs(f - 1) * 100), hd = held(p);
      h += `<div class="evdec ${up ? 'up' : 'down'}"><span class="dico">${ic(p, 30)}</span><span class="grow small"><b>${P[p].n} ${up ? '≈%' + pc + ' pahalanacak' : '≈%' + pc + ' ucuzlayacak'}</b> · ${dleft(e.start)} sonra<br><span class="muted">${q > 0 ? 'Elinde ' + qtyTxt(p, q) + '. ' : ''}${up ? (hd ? 'Saklıyorsun; olay başlayınca haber veririm.' : 'Sakla, olayda sat.') : 'Düşmeden sat.'}</span></span>${up ? (hd ? btn('Saklamayı bırak', 'hold', { p, v: 0 }, 'ghost') : btn('Sakla', 'hold', { p, v: e.start })) : (q > 0 ? btn('Şimdi sat', 'goSellP', { p }) : '')}</div>`;
    }
    return h;
  }
  // Gündem (29 Kasım): mevsim, olaylar ve sezon sırası ana ekranda tek kartta; ayrıntılar kendi sekmelerinde.
  function gundemCard() {
    const d = dayNo(), sn = curSeason(), left = QUARTER - (d % YEAR) % QUARTER, nx = seasonOf(d + left);
    const yl = Object.entries(sn.y || {}).filter(([, m]) => Math.abs(m - 1) >= 0.1).map(([p, m]) => `${P[p].n} <span class="${m > 1 ? 'up' : 'down'}">${m > 1 ? '+' : '−'}%${Math.round(Math.abs(m - 1) * 100)}</span>`).join(', ');
    let h = `<div class="card gundem"><h3>Gündem</h3><div class="row small"><span><b>${sn.n}</b> · ${left} gün sonra ${nx.n}<br><span class="muted">${sn.note}</span>${yl ? `<br>Tarla verimi: ${yl}` : ''}</span></div>`;
    const evs = s.events.filter(e => s.t < e.end).slice(0, 2);
    for (const e of evs) h += evDecision(e);
    for (const e of evs) h += `<div class="row small"><span><b>${EVENTS[e.key].title}</b> <span class="tag">${s.t >= e.start ? 'sürüyor · ' + dleft(e.end) + ' kaldı' : dleft(e.start) + ' sonra'}</span><br><span class="muted">${EVENTS[e.key].body}</span></span></div>`;
    const nr = Object.keys(R).filter(r => R[r].rank > rankNow()).sort((x, y) => R[x].rank - R[y].rank)[0];
    if (nr && RANKS[R[nr].rank]) h += `<div class="row small"><span>Sıradaki bölge: <b>${R[nr].n}</b>, ${RANKS[R[nr].rank].n} olunca açılır (net değer ${fmt(RANKS[R[nr].rank].at)}).<br><span class="muted">${R[nr].note.split(' · ')[0]}</span></span></div>`;
    if (tabOpen('bank') && !s.loans.length && s.money < B.fabrika.cost && loanLimit() >= 1e6) h += `<div class="row small"><span>Büyümek için para mı lazım? Bankadan ${fmt(loanLimit())} kadar kredi çekebilirsin.</span>${btn('Kredi', 'tab', { v: 'bank' }, 'ghost')}</div>`;
    ensureComp(); const b = board(), i = b.findIndex(x => x.me);
    if (i >= 0) h += `<div class="row small"><span>Sezonda <b>${i + 1}. sıradasın</b> / ${b.length}${i > 0 ? ` · önünde ${esc(b[i - 1].n)}, fark ${fmt(Math.max(0, b[i - 1].nw - b[i].nw))}` : ' · zirvedesin'}</span>${btn('Sıralama', 'tab', { v: 'compete' }, 'ghost')}</div>`;
    return h + '</div>';
  }
  function viewCrew() {
    const out = [], total = s.workers.reduce((a, w) => a + w.wage, 0);
    out.push(['info', `<div class="card"><div class="row"><span>Günlük maaş toplamı</span><b class="num">${fmt(total)}</b></div><details class="help"><summary>İşçiler nasıl çalışır?</summary><p class="muted small">İşçi zorunlu değil. Bina boşta kalırsa işçi maaşını kazandırmaz. İşçi 7 çalışma gününde bir yıldız atlar ve maaşı yükselir.</p></details></div>`]);
    if (s.workers.length) out.push(['mine', '<div class="card"><h3>Çalışanların</h3>' + s.workers.map(w => { const pl = plot(w.plot); return `<div class="row"><span>${WK[w.type].n} ${esc(w.name)} ${stars(w.star)}<br><span class="small muted">Arsa ${w.plot}${pl ? ' · ' + R[pl.region].n : ''} · ${WK[w.type].desc(WK[w.type].eff[w.star - 1])} · ${w.star < 3 ? 'sonraki yıldıza ' + (7 - (w.xp || 0)) + ' gün' : 'en üst yıldız'}</span></span><span class="num">${fmt(w.wage)}/gün</span>${btn('Bırak', 'fire', { id: w.id }, 'ghost')}</div>`; }).join('') + '</div>']);
    for (const r of openR()) {
      if (!s.plots.some(pl => pl.region === r && pl.b)) continue;  // binan olmayan bölgenin adayları gösterilmez
      const okC = s.cands[r].filter(c => eligible(c).length), rest = s.cands[r].length - okC.length;
      let h = `<div class="card"><h3>${ek(R[r].n, 'deki')} adaylar</h3><p class="muted small">Adaylar her gün yenilenir; yalnızca bu bölgedeki binalarında çalışırlar.${rest ? ` ${rest} aday daha var ama onlara uygun boş yuvan yok.` : ''}</p>`;
      if (!okC.length) h += '<p class="small">Şu an işe alabileceğin aday yok. Yarın yenileri gelir.</p>';
      for (const c of okC) {
        const el = eligible(c);
        h += `<div class="item"><div class="row"><span>${WK[c.type].n} ${esc(c.name)} ${stars(c.star)}<br><span class="small muted">${WK[c.type].desc(WK[c.type].eff[c.star - 1])}</span></span><span class="num">${fmt(c.wage)}/gün</span></div>`;
        h += el.length ? `<div class="row wrap small"><label for="hp${c.id}">Çalışacağı arsa</label>${choose('hp' + c.id, 'sel', el.map(pl => [pl.id, 'Arsa ' + pl.id + ' · ' + B[pl.b.type].n]), ui.sel['hp' + c.id] || el[0].id, { k: 'hp' + c.id })}${btn('İşe al', 'hire', { id: c.id })}</div>` : `<p class="muted small">${ek(R[r].n, 'de')} bu işçiye uygun boş yuvan yok.</p>`;
        h += '</div>';
      }
      out.push(['c' + r, h + '</div>']);
    }
    return out;
  }

  // ---------- Rekabet: sezon, sektör hakimiyeti, haftalık görevler, holdingler ----------
  // Çevrim içi sürümde rakipler gerçek oyunculardır. Demoda sanal şirketler, bot simülasyonundaki
  // büyüme eğrisine (₺2,5 mn → ~₺1 mlr, 85 oyun günü; pazar ~₺3 mlr civarında doyar) göre büyür.
  const SEASON_DAYS = 60, WEEK = 7;
  const HOLDINGS = [
    { id: 'anadolu', n: 'Anadolu Birliği', note: 'Tarım ve gıda ağırlıklı' },
    { id: 'ege', n: 'Ege Ortaklığı', note: 'Tekstil ve ticaret ağırlıklı' },
    { id: 'karadeniz', n: 'Karadeniz Grubu', note: 'Maden ve sanayi ağırlıklı' },
  ];
  const NPC = [
    ['Çınar Ticaret', 'anadolu', ['bugday', 'un']], ['Bereketli Gıda', 'anadolu', ['sut', 'peynir']], ['Akıncı Un', 'anadolu', ['un', 'ekmek']], ['Sarıkız Süt', 'anadolu', ['sut', 'peynir']],
    ['Ege Lif', 'ege', ['pamuk', 'kumas']], ['Mavi Kıyı Tekstil', 'ege', ['kumas', 'giysi']], ['Gökçe Pazarlama', 'ege', ['giysi', 'ekmek']],
    ['Toroslu Maden', 'karadeniz', ['komur', 'demir']], ['Kayalar Çelik', 'karadeniz', ['celik', 'demir']], ['Demirhan Alet', 'karadeniz', ['alet', 'celik']], ['Kuzeyli Sanayi', 'karadeniz', ['komur', 'alet']],
  ];
  const KING = { bugday: 'Buğday Ağası', sut: 'Süt Kralı', pamuk: 'Pamuk Ağası', komur: 'Kömür Baronu', demir: 'Demir Baronu', un: 'Un Kralı', kumas: 'Kumaş Kralı', celik: 'Çelik Baronu', ekmek: 'Ekmek Kralı', peynir: 'Peynir Kralı', giysi: 'Moda Kralı', alet: 'Alet Baronu' };
  const MEDAL = ['Altın', 'Gümüş', 'Bronz'];
  const HOLD_PERK = 0.95;  // holding üyeleri ortak nakliye anlaşmasıyla %5 ucuz taşır

  function initComp(keep) {
    const k = keep || {};
    s.comp = {
      season: k.season || 1, start: Math.floor(s.t / 1440), badges: k.badges || [], best: k.best || null,
      holding: k.holding || null, coop: k.coop || null, club: k.club || null, kings: [],
      npc: NPC.map(([n, h, f]) => ({ n, h, f, nw: START_MONEY * rnd(0.9, 1.1), skill: rnd(0.45, 1.35), vol: {} })),
      sold: {}, week: null,
    };
    for (const p of PK) s.comp.sold[p] = [0];
    newWeek();
  }
  const ensureComp = () => { if (!s.comp) initComp(); };
  // Satış kaydı: sektör payı ve görevler için (perakende, pazar ilanı, toptancı)
  function sold(p, n) { if (!s.comp) return; const a = s.comp.sold[p]; a[a.length - 1] += n; if (s.comp.week) s.comp.week.sold[p] = (s.comp.week.sold[p] || 0) + n; }
  const soldWeek = p => s.comp.sold[p].reduce((a, b) => a + b, 0);
  // Sanal şirketin bir üründe haftalık satışı: net değerinin ~%30'u kadar günlük ciro, iki odak ürüne bölünür
  const npcVol = (c, p) => c.f.includes(p) ? c.nw * 0.3 * WEEK * 0.5 / P[p].ref * c.skill : 0;
  const seasonDay = () => Math.floor(s.t / 1440) - s.comp.start + 1;
  function board() {
    const me = { n: 'Sen', me: true, nw: netWorth(), h: s.comp.holding };
    return [me, ...s.comp.npc].sort((a, b) => b.nw - a.nw);
  }
  function holdingBoard() {
    const all = board();
    return HOLDINGS.map(h => ({ ...h, members: all.filter(c => c.h === h.id), nw: all.filter(c => c.h === h.id).reduce((a, c) => a + c.nw, 0) })).sort((a, b) => b.nw - a.nw);
  }
  function sectorLeaders() {
    return PK.map(p => {
      const me = soldWeek(p); let top = { n: 'Sen', v: me, me: true };
      for (const c of s.comp.npc) { const v = npcVol(c, p); if (v > top.v) top = { n: c.n, v }; }
      return { p, top, me };
    });
  }

  // Haftalık görev zinciri: üç görev; hepsi bitince zincir ödülü. Ödüller net değerle ölçeklenir.
  // Görev ödülü unvana göre sabit basamak: servetle katlanmasın
  const QREW = [150000, 300000, 600000, 1200000, 2000000, 3000000, 4000000, 5000000];
  function newWeek() {
    const nw = Math.max(netWorth(), START_MONEY), mine = [...new Set(s.plots.flatMap(pl => pl.b && pl.b.lines ? pl.b.lines.map(l => l.r).filter(Boolean) : []))];
    const p = mine.length ? mine[Math.floor(Math.random() * mine.length)] : 'bugday';
    const want = Math.max(50, Math.round((soldWeek(p) || 10 * 24 * 3) * 1.3 / 10) * 10);
    const pool = [
      { k: 'sell', p, n: want, t: `${P[p].n} sat: ${qtyTxt(p, want)}` },
      { k: 'income', amt: Math.round(nw * 0.5 / 1e5) * 1e5, t: `Bu hafta ${fmt(Math.round(nw * 0.5 / 1e5) * 1e5)} ticari gelir elde et` },
      { k: 'nw', amt: Math.round(nw * 1.25 / 1e5) * 1e5, t: `Net değerini ${fmt(Math.round(nw * 1.25 / 1e5) * 1e5)} yap` },
      { k: 'upgrade', t: 'Bir binanın kapasitesini artır' },
      { k: 'hire', t: 'Bir işçi işe al ve en az 1 gün çalıştır' },
      { k: 'auction', t: 'Bir arsa artırması kazan' },
    ];
    const pick = [pool[0], ...pool.slice(1).sort(() => Math.random() - 0.5).slice(0, 2)];
    s.comp.week = {
      n: (s.comp.week ? s.comp.week.n : 0) + 1, end: (Math.floor(s.t / 1440) + WEEK) * 1440, sold: {}, inc0: s.totalIncome,
      lv0: s.upgN || 0, wk0: s.workers.length, own0: s.plots.filter(pl => !pl.rented).length,
      reward: QREW[Math.min(QREW.length - 1, rankNow())], q: pick.map(x => ({ ...x, done: false })), chain: false,
      hTarget: holdingTarget(),
    };
  }
  function questProgress(q) {
    const w = s.comp.week;
    switch (q.k) {
      case 'sell': return Math.min(1, (w.sold[q.p] || 0) / q.n);
      case 'income': return Math.min(1, (s.totalIncome - w.inc0) / q.amt);
      case 'nw': return Math.min(1, netWorth() / q.amt);
      case 'upgrade': return (s.upgN || 0) > w.lv0 ? 1 : 0;  // yeni bina kurmak yükseltme sayılmaz (inceleme)
      // İşe alıp hemen çıkararak kasılmasın: bu hafta alınan bir işçi en az 1 oyun günü çalışmış olmalı
      case 'hire': return s.workers.some(x => x.at != null && x.at >= w.end - WEEK * 1440 && s.t - x.at >= 1440) ? 1 : 0;
      case 'auction': return s.plots.filter(pl => !pl.rented).length > w.own0 ? 1 : 0;
    }
    return 0;
  }
  function checkQuests() {
    const w = s.comp && s.comp.week; if (!w) return;
    for (const q of w.q) if (!q.done && questProgress(q) >= 1) { q.done = true; reward(w.reward); news('Görev tamamlandı', q.t + '. Ödül: ' + fmt(w.reward) + '.', true); }
    if (!w.chain && w.q.every(q => q.done)) { w.chain = true; reward(w.reward * 2); news('Haftalık zincir tamamlandı', 'Bu haftanın üç görevini de bitirdin. Zincir ödülü: ' + fmt(w.reward * 2) + '.', true); }
  }
  // Holdingin haftalık ortak hedefi: üyelerin toplam ticari geliri
  function holdingTarget() { const h = s.comp.holding; if (!h) return 0; return Math.round(s.comp.npc.filter(c => c.h === h).reduce((a, c) => a + c.nw * 0.3 * WEEK, 0) * 1.1 / 1e6) * 1e6 + Math.round(Math.max(netWorth(), START_MONEY) * 0.3 * WEEK / 1e6) * 1e6; }
  function holdingDone() {
    const w = s.comp.week, h = s.comp.holding; if (!h || !w.hTarget) return 0;
    const npcPart = s.comp.npc.filter(c => c.h === h).reduce((a, c) => a + c.nw * 0.3 * Math.min(WEEK, (s.t - (w.end - WEEK * 1440)) / 1440), 0);
    return npcPart + (s.totalIncome - w.inc0);
  }

  function compDay() {
    ensureComp();
    const c = s.comp;
    // Rakipler oyuncunun gerisinde kaldıkça hızlanır (yetenekle orantılı): yarış sezon ortasında bitmesin (inceleme, 22 Kasım)
    const meNw = Math.max(netWorth(), START_MONEY);
    for (const n of c.npc) n.nw *= Math.exp(n.skill * (0.04 * Math.max(0, 1 - n.nw / 3e9) + 0.1 * Math.max(0, Math.log(meNw / n.nw))) + rnd(-0.03, 0.03));  // temel hız %6→%4, açık kapanma %10×ln: sezon sonu en güçlü rakip değişmez, ilk günlerde yarış sıkı
    for (const p of PK) { c.sold[p].push(0); if (c.sold[p].length > WEEK) c.sold[p].shift(); }
    // Sektör liderliği değişimleri
    const kings = sectorLeaders().filter(x => x.top.me && x.me > 0).map(x => x.p);
    for (const p of kings) if (!c.kings.includes(p)) news('Yeni unvan: ' + KING[p], 'Son bir haftada en çok ' + P[p].n.toLocaleLowerCase('tr-TR') + ' satan şirket sensin.', true);
    for (const p of c.kings) if (!kings.includes(p)) news(KING[p] + ' unvanını kaybettin', 'Bir rakip son haftada senden fazla ' + P[p].n.toLocaleLowerCase('tr-TR') + ' sattı.');
    c.kings = kings;
    if (s.t >= c.week.end) {
      if (c.holding && holdingDone() >= c.week.hTarget) { const r = Math.min(3e6, Math.max(200000, Math.round(netWorth() * 0.01 / 1e4) * 1e4)); reward(r); news('Holding hedefi tutturuldu', HOLDINGS.find(h => h.id === c.holding).n + ' bu haftanın ortak gelir hedefine ulaştı. Payına düşen: ' + fmt(r) + '.', true); }
      newWeek();
    }
    if (seasonDay() > SEASON_DAYS) endSeason();
  }
  function endSeason() {
    const c = s.comp, b = board(), place = b.findIndex(x => x.me) + 1, nw = netWorth();
    const badge = { season: c.season, place, of: b.length, nw, rank: RANKS[rankNow()].n, kings: c.kings.map(p => KING[p]) };
    const badges = [...c.badges, badge], best = !c.best || place < c.best.place || (place === c.best.place && nw > c.best.nw) ? badge : c.best;
    const keep = { season: c.season + 1, badges, best, holding: c.holding, coop: c.coop, club: c.club }, cur = s.cur;
    newGame(); s.cur = cur; s.news = []; initComp(keep);
    news('Sezon ' + badge.season + ' bitti: ' + place + '. oldun', (place <= 3 ? MEDAL[place - 1] + ' rozet kazandın. ' : '') + 'Net değerin ' + fmt(nw) + ', unvanın ' + badge.rank + ' idi. Yeni sezonda paran, arsaların ve binaların sıfırlanır; herkes ' + fmt(START_MONEY) + ' ile başlar. Rozetlerin, holding üyeliğin ve kooperatifin (ayrıcalıklarıyla birlikte) yeni sezona taşınır.', true);
  }

  // Sıralamada şirket adından sabit renkli baş harf rozeti (görsel yok, ad değişmedikçe rengi aynı kalır)
  const avHue = n => [...String(n)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  const avIni = n => String(n).split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toLocaleUpperCase('tr-TR')).join('');
  function viewCompete() {
    ensureComp();
    const c = s.comp, out = [], b = board(), myPlace = b.findIndex(x => x.me) + 1, left = SEASON_DAYS - seasonDay() + 1;
    const got = ACH.filter(a => s.ach && s.ach[a[0]]).length;
    out.push(['ach', `<div class="card"><div class="row head"><h3>Başarımlar <span class="tag ${got ? 'own' : ''}">${got} / ${ACH.length}</span></h3>${btn(ui.fold && ui.fold.ach ? 'Yalnız kazandıklarım' : 'Tümü', 'fold', { k: 'ach' }, 'ghost')}</div>${!got && !(ui.fold && ui.fold.ach) ? '<p class="muted small">Henüz rozetin yok. İlk partini üretince ilkini kazanırsın.</p>' : ''}<div class="achs">${ACH.filter(a => (ui.fold && ui.fold.ach) || (s.ach && s.ach[a[0]])).map(([k, n, d]) => `<div class="ach ${s.ach && s.ach[k] ? 'on' : ''}"><b>${s.ach && s.ach[k] ? '🏅' : '○'} ${n}</b><small>${typeof d === 'function' ? d() : d}</small></div>`).join('')}</div></div>`]);
    out.push(['ss', `<div class="card"><div class="row head"><h3>Sezon ${c.season}</h3><span class="tag own">${myPlace}. sıradasın / ${b.length}</span></div><p class="small"><b>${left} oyun günü kaldı.</b></p><details class="help"><summary>Sezon nasıl biter?</summary><p class="muted small">Sezon sonunda net değere göre sıralanır; ilk üçe altın, gümüş ve bronz rozet verilir. Sonra para, arsa ve binalar sıfırlanır, herkes ${fmt(START_MONEY)} ile başlar. Rozetler, holding üyeliği ve kooperatif (ayrıcalıklarıyla) yeni sezona taşınır.</p></details><div class="bar"><i style="width:${(Math.min(1, seasonDay() / SEASON_DAYS) * 100).toFixed(1)}%"></i></div>
      <table class="t board">${b.map((x, i) => `<tr class="${x.me ? 'me' : ''}"><td class="num">${i < 3 ? `<span class="medal m${i + 1}">${i + 1}</span>` : i + 1}</td><td><span class="who"><span class="av" style="--h:${avHue(x.n)}">${x.me ? 'Sen' : esc(avIni(x.n))}</span><span class="grow">${esc(x.n)}${x.h ? ` <span class="small muted">${HOLDINGS.find(h => h.id === x.h).n}</span>` : ''}<span class="nwb"><i style="width:${(x.nw / Math.max(1, b[0].nw) * 100).toFixed(1)}%"></i></span></span></span></td><td class="num">${fmt(x.nw)}</td></tr>`).join('')}</table></div>`]);
    // Haftalık görevler
    const w = c.week, dl = Math.max(0, Math.ceil((w.end - s.t) / 1440));
    out.push(['wq', `<div class="card"><div class="row head"><h3>Haftalık görevler</h3><span class="small muted">${dl} gün kaldı</span></div><p class="muted small">Her görev ${fmt(w.reward)}; üçü de bitince zincir ödülü ${fmt(w.reward * 2)}.</p>${w.q.map(q => { const f = questProgress(q); return `<div class="quest"><div class="row small"><span class="${q.done ? 'done' : ''}">${esc(q.t)}</span><span class="num muted">${q.done ? '✓' : '%' + Math.floor(f * 100)}</span></div><div class="bar"><i style="width:${(f * 100).toFixed(1)}%"></i></div></div>`; }).join('')}${w.chain ? '<p class="small up">Zincir tamamlandı.</p>' : ''}</div>`]);
    // Sektör hakimiyeti
    const L = sectorLeaders();
    out.push(['sk', `<div class="card"><h3>Sektör hakimiyeti</h3><p class="muted small">Son 7 günde bir üründe en çok satan şirket o sektörün unvanını alır.</p><div class="scroll"><table class="t">${L.map(x => `<tr><td>${KING[x.p]}</td><td class="${x.top.me ? 'up' : ''}">${x.top.me ? 'Sen' : esc(x.top.n)}</td><td class="num small muted">senin payın %${Math.round(x.me / Math.max(1, x.me + c.npc.reduce((a, n) => a + npcVol(n, x.p), 0)) * 100)}</td></tr>`).join('')}</table></div></div>`]);
    { const i = out.findIndex(x => x[0] === 'sk'); const kings = c.kings.length; out[i][1] = fold('sk', 'Sektör hakimiyeti' + (kings ? ` <span class="tag own">${kings} unvan</span>` : ''), 'Bir üründe en çok satan şirket o sektörün unvanını alır.', inner(out[i][1])); }
    // Holdingler
    const hb = holdingBoard();
    let h = `<div class="card"><h3>Holdingler</h3><p class="muted small">Bir holdinge katılırsan ortak haftalık gelir hedefine katkı verirsin; hedef tutunca net değerinin %1'i kadar (en çok ₺3 mn) pay alırsın. Üyeler ortak nakliye anlaşmasıyla %5 ucuz taşır.</p>`;
    hb.forEach((x, i) => { const mine = c.holding === x.id; h += `<div class="row"><span><b>${i + 1}. ${x.n}</b>${mine ? ' <span class="tag own">üyesin</span>' : ''}<br><span class="small muted">${x.note} · ${x.members.length} üye · toplam ${fmt(x.nw)}</span></span>${mine ? btn('Ayrıl', 'leaveH', {}, 'ghost') : c.holding ? '' : btn('Katıl', 'joinH', { v: x.id })}</div>`; });
    if (c.holding && w.hTarget) { const f = Math.min(1, holdingDone() / w.hTarget); h += `<p class="small">Bu haftanın ortak hedefi: ${fmt(w.hTarget)} ticari gelir · %${Math.floor(f * 100)}</p><div class="bar"><i style="width:${(f * 100).toFixed(1)}%"></i></div>`; }
    out.push(['hd', c.holding ? h + '</div>' : fold('hd', 'Holdingler', 'Bir holdinge katılıp ortak hedefle ödül kazanabilirsin. İsteğe bağlı.', inner(h + '</div>'))]);
    { const cc = coopCard(); out.push(['coop', c.coop ? cc : fold('coop', 'Kooperatif', 'Başka oyuncularla ortak alım ve indirim. İsteğe bağlı.', inner(cc))]); }
    // Rozetler
    if (c.badges.length) out.push(['bd', `<div class="card"><h3>Rozetlerin</h3>${c.badges.map(x => `<div class="row"><span>Sezon ${x.season}: <b>${x.place}.</b> / ${x.of}${x.place <= 3 ? ' · ' + MEDAL[x.place - 1] : ''}<br><span class="small muted">${x.rank}${x.kings.length ? ' · ' + x.kings.join(', ') : ''}</span></span><span class="num small">${fmt(x.nw)}</span></div>`).join('')}</div>`]);
    return out;
  }

  // ---------- Kooperatifler: oyuncunun kurduğu ortaklık ----------
  // Türü bir ayrıcalık verir; ayrıcalığın gücü üye sayısıyla artar (5 üyede tam güç). Çevrim içi sürümde üyeler gerçek oyuncular olur.
  const COOP_FEE = 500000, COOP_FULL = 5;
  const COOP_T = {
    satis: { n: 'Satış kooperatifi', perk: 'Pazar ilanların %25’e kadar hızlı satar (ortak satış ağı)', ex: 'Tariş, Çukobirlik gibi' },
    alim: { n: 'Alım kooperatifi', perk: 'Toptancıdan alış %8’e kadar ucuz (toplu alım)', ex: 'ortak gübre, yem, hammadde alımı' },
    kredi: { n: 'Kredi kooperatifi', perk: 'Borç faizi %40’a kadar indirimli', ex: 'tarım kredi kooperatifleri gibi' },
  };
  const coopPow = () => { const c = s.comp && s.comp.coop; return c ? Math.min(1, (c.members.length + 1) / COOP_FULL) : 0; };
  const coopIs = k => s.comp && s.comp.coop && s.comp.coop.type === k;
  const coopSell = () => coopIs('satis') ? 1 + 0.25 * coopPow() : 1;
  const wBuy = () => W_BUY * (coopIs('alim') ? 1 - 0.08 * coopPow() : 1);
  const coopDebt = () => coopIs('kredi') ? 1 - 0.4 * coopPow() : 1;
  function coopCard() {
    const c = s.comp.coop;
    if (!c) {
      return `<div class="card"><h3>Kooperatif kur</h3><p class="muted small">Kendi kooperatifini kur, diğer şirketleri davet et. Türü bir ayrıcalık verir; ayrıcalık üye sayısıyla güçlenir (${COOP_FULL} üyede tam). Kuruluş sermaye payı ${fmt(COOP_FEE)}. Kooperatif sezonlar arasında kalır.</p>
        <div class="row wrap small"><label for="coopName">Adı</label><input id="coopName" class="price" data-c="coopName" maxlength="28" value="${esc(ui.coopName || '')}" placeholder="ör. Yeşilova Üreticileri"></div>
        ${Object.entries(COOP_T).map(([k, x]) => `<div class="row"><span><b>${x.n}</b><br><span class="small muted">${x.perk} · ${x.ex}</span></span>${btn('Kur', 'coopFound', { v: k })}</div>`).join('')}</div>`;
    }
    const T = COOP_T[c.type], pow = coopPow(), all = [{ n: 'Sen (kurucu)', nw: netWorth() }, ...c.members.map(m => s.comp.npc.find(x => x.n === m)).filter(Boolean)];
    const wk = s.comp.week ? s.comp.week.n : 0, others = s.comp.npc.filter(x => !c.members.includes(x.n));
    return `<div class="card"><div class="row head"><h3>${esc(c.n)}</h3><span class="tag own">${T.n}</span></div>
      <p class="small">${T.perk}. Şu anki güç: %${Math.round(pow * 100)} · ${all.length} üye (${COOP_FULL} üyede tam güç)</p><div class="bar"><i style="width:${(pow * 100).toFixed(0)}%"></i></div>
      <p class="muted small">Üyeler · toplam ${fmt(all.reduce((a, x) => a + x.nw, 0))}</p>
      ${all.map(x => `<div class="row small"><span>${esc(x.n)}</span><span class="num">${fmt(x.nw)}</span></div>`).join('')}
      ${others.length ? `<h3 class="small">Davet et</h3><p class="muted small">Aynı ürünlerle uğraşan şirketler ve büyük kooperatifler daveti daha kolay kabul eder. Günde bir davet gönderebilirsin; reddeden şirkete bir hafta sonra yeniden sorabilirsin.${c.lastInvite === Math.floor(s.t / 1440) ? ' <b>Bugünkü davetini gönderdin.</b>' : ''}</p>` + others.map(x => { const asked = c.asked[x.n] === wk; return `<div class="row small"><span>${esc(x.n)} <span class="muted">· ${fmt(x.nw)} · %${Math.round(coopChance(x) * 100)} kabul</span></span>${asked ? '<span class="muted">bu hafta reddetti</span>' : btn('Davet et', 'coopInvite', { v: x.n })}</div>`; }).join('') : ''}
      <div class="row">${btn('Kooperatifi dağıt', 'coopClose', {}, 'ghost')}</div></div>`;
  }
  // Davet kabul olasılığı: kooperatif büyüdükçe ve odak ürünler kendi üretiminle örtüştükçe artar; çok büyük şirketler küçük kooperatife zor girer
  function coopChance(x) {
    const c = s.comp.coop, mine = new Set(s.plots.flatMap(pl => pl.b && pl.b.lines ? pl.b.lines.map(l => l.r) : []));
    const fit = x.f.filter(p => mine.has(p)).length, size = c.members.length + 1;
    const ratio = netWorth() / Math.max(1, x.nw);
    return Math.max(0.05, Math.min(0.9, 0.15 + 0.15 * fit + 0.04 * size + (ratio < 0.5 ? -0.2 : ratio > 2 ? 0.1 : 0)));
  }

  // ---------- Mevsimler ve hasat ----------
  // Bir oyun günü bir hafta: 52 günde bir yıl, her mevsim 13 gün. Oyun ilkbaharda başlar.
  // y: tarla verimi çarpanı, pm: fiyatın döndüğü mevsimsel seviye (hasatta bol ve ucuz, kışın kıt ve pahalı).
  const YEAR = 52, QUARTER = 13;
  const SEASONS = [
    { n: 'İlkbahar', note: 'Buğday başakta, pamuk yeni ekildi; süt verimi yüksek.', y: { bugday: 0.9, pamuk: 0.7, sut: 1.2 }, pm: { bugday: 1.06, pamuk: 1.04, sut: 0.95 } },
    { n: 'Yaz', note: 'Buğday hasadı: tarlalar bol buğday verir, buğday ucuzlar.', y: { bugday: 1.7, pamuk: 1.1, sut: 1.0 }, pm: { bugday: 0.88 } },
    { n: 'Sonbahar', note: 'Pamuk hasadı: pamuk bollaşır ve ucuzlar.', y: { bugday: 1.0, pamuk: 1.7, sut: 0.95 }, pm: { bugday: 0.96, pamuk: 0.88 } },
    { n: 'Kış', note: 'Tarlada verim düşük; buğday ve pamuk pahalanır, kömür talebi artar. Hasatta depoladığın ürünü şimdi satmanın tam zamanı.', y: { bugday: 0.5, pamuk: 0.4, sut: 0.85 }, pm: { bugday: 1.12, pamuk: 1.1, sut: 1.05, komur: 1.1, un: 1.05 } },
  ];
  const dayNo = () => Math.floor(s.t / 1440);
  const seasonOf = d => SEASONS[Math.floor((d % YEAR) / QUARTER)];
  const curSeason = () => seasonOf(dayNo());
  const seasonYield = p => (p && curSeason().y[p]) || 1;
  const seasonPrice = p => curSeason().pm[p] || 1;
  // Olayın toptan fiyata etkisi: talep olayı fiyatı çeker (bölgesel olay yarı etkiyle), verim olayı arzı değiştirip fiyatı ters yönde iter.
  // Olay bir gün önceden duyurulur: oyuncu malı saklayıp olayda satmaya ya da düşüş öncesi elden çıkarmaya karar verir.
  function evPriceOf(key, p) {
    const E = EVENTS[key];
    if (E.d && E.d.ps.includes(p)) return 1 + (E.d.m - 1) * (E.d.region ? 0.2 : 0.4);
    if (E.y && P[p].b === E.y.b) return 1 + (1 - E.y.m) * 0.3;
    return 1;
  }
  const evPrice = p => activeEvents().reduce((m, e) => m * evPriceOf(e.key, p), 1);
  const seasonLeft = () => QUARTER - (dayNo() % QUARTER);

  // ---------- Bölgeler ve pazar derinliği ----------
  // Yeni bölgeler unvanla açılır (R[r].rank). Pazar derinliği: çevrim içi sürümde aktif şirket (oyuncu + sanal) sayısının
  // karekökü ve sezon içindeki ekonomik büyümeyle artar; talep, ilan satış hızı ve fiyat etkisi buna göre ölçeklenir.
  const openR = () => Object.keys(R).filter(r => rankNow() >= (R[r].rank || 0));
  const BASE_FIRMS = 12;
  const firms = () => 1 + (s.comp ? s.comp.npc.length : NPC.length);
  const depth = () => Math.sqrt(firms() / BASE_FIRMS) * (1 + 0.006 * (s.comp ? Math.min(SEASON_DAYS, Math.max(0, seasonDay() - 1)) : 0));
  const sellerOf = p => { const f = NPC.filter(x => x[2].includes(p)); return pick(f.length ? f : NPC)[0]; };

  // ---------- Marka ve kalite ----------
  // Kalite (1-5) Ar-Ge ile yükselir; her seviye ürünün kabul gören fiyatını %6 artırır. Marka bilinirliği (0-100)
  // reklamla yükselir, her gün %3 söner; dükkân talebini %50'ye, ilan satış hızını %25'e kadar artırır.
  const QMAX = 5;
  const qual = p => (s.qual && s.qual[p]) || 1;
  const qPrem = p => 1 + 0.06 * (qual(p) - 1);
  const rdCost = p => Math.round(P[p].ref * 400 * qual(p) ** 2 / 1e4) * 1e4;
  const brand = () => s.brand || 0;
  const brandShop = () => 1 + brand() / 200;
  const brandList = () => 1 + brand() / 400;
  const npcBrand = c => Math.min(95, 12 * Math.log10(c.nw / 1e6 + 1) * c.skill);
  const ADS = [
    { n: 'Yerel gazete ve afiş', c: 250000, g: 4 },
    { n: 'Bölgesel radyo kampanyası', c: 1500000, g: 12 },
    { n: 'Ulusal televizyon reklamı', c: 8000000, g: 30 },
  ];
  // Toptancıya satış birim fiyatı: liman ihracat primi ve kalite priminin yarısı dahil
  const wSell = (pl, p) => price(p) * (R[pl.region].wsell || W_SELL) * (1 + (qPrem(p) - 1) / 2);

  // ---------- Banka kredisi ----------
  // Yıllık ~%45 ticari kredi (2026 tahmini). Limit: teminatsız 1 mn + arsa ve bina değerinin %60'ı.
  // Taksit her oyun günü (bir hafta) eşit taksitle alınır; üç taksit üst üste ödenmezse banka en değerli arsaya el koyar.
  const LOAN_RATE = 0.45, LOAN_TERMS = [13, 26, 52], LOAN_BASE = 1e6, LTV = 0.6, MAX_LOANS = 3;
  // Ek hesap: kasa eksiye düşse de üretim bu sınıra kadar sürer (borç faizi işler); vergi anında oyuncu kilitlenmesin
  const overdraft = () => Math.max(1e6, 0.25 * collateral());
  const loanDebt = () => (s.loans || []).reduce((a, l) => a + l.left, 0);
  const collateral = () => landValue() + s.plots.reduce((a, pl) => a + (pl.b ? pl.b.spent * 0.5 : 0), 0);
  const loanLimit = () => Math.max(0, Math.floor((LOAN_BASE + LTV * collateral() - loanDebt()) / 1e4) * 1e4);
  const loanRate = () => LOAN_RATE * (0.5 + 0.5 * perk('debt') * coopDebt());
  const installment = (amt, n, r) => amt * r / (1 - Math.pow(1 + r, -n));
  function loanDay() {
    for (const l of s.loans) {
      const int = l.left * l.r, due = Math.min(l.inst, l.left + int);
      if (s.money < due && l.miss >= 1) liquidate(due);
      if (s.money >= due) { exp('Kredi faizi', int); exp('Kredi anapara', due - int); l.left -= due - int; l.k++; l.miss = 0; }
      else {
        l.miss++; l.left += int + l.left * 0.01;
        if (l.miss >= 3) foreclose(l);
        else news('Kredi taksiti ödenemedi', 'Kasanda ' + fmt(due) + ' taksiti karşılayacak para yoktu. Faiz ve %1 gecikme bedeli borca eklendi. Üst üste ' + (3 - l.miss) + ' taksit daha kaçırırsan banka teminattaki en değerli arsana el koyar.', true);
      }
      if (l.left < 1 && !l.seized) news('Kredi kapandı', fmt(l.amt) + ' tutarındaki kredinin bütün taksitleri ödendi.');
    }
    if (s.loans.some(l => l.left < 1)) { s.cnt = s.cnt || {}; s.cnt.krediKapandi = (s.cnt.krediKapandi || 0) + 1; }
    s.loans = s.loans.filter(l => l.left >= 1);
  }
  // Taksit ikinci kez ödenemezse banka önce depolardaki malı toptancıya sattırır; arsaya en son el koyar
  function liquidate(need) {
    let got = 0;
    for (const pl of s.plots) for (const p of Object.keys(pl.inv)) {
      if (s.money >= need) break;
      const q = pl.inv[p], v = q * wSell(pl, p); if (!(q > 0) || !P[p]) continue;
      sold(p, q); inc('Toptancı', v); rentOn(pl, v); add(pl, p, -q); got += v;
    }
    if (got > 0) news('Banka malını sattırdı', 'Kredi taksiti için depolarındaki mal toptancıya satıldı: ' + fmt(got) + '.', true);
    return got;
  }
  function foreclose(l) {
    const own = s.plots.filter(pl => !pl.rented && !pl.part).sort((a, b) => (b.ref + (b.b ? b.b.spent : 0)) - (a.ref + (a.b ? a.b.spent : 0)));
    const pl = s.plots.length > 1 ? own[0] : null;
    if (!pl) { s.money -= l.left; news('Kredi borcu kasana yazıldı', 'El konacak arsan olmadığı için kalan ' + fmt(l.left) + ' borç kasana eksi olarak yazıldı; borç faizi işler.', true); l.left = 0; l.seized = true; return; }
    const val = pl.ref * 0.7 + (pl.b ? pl.b.spent * 0.3 : 0); l.seized = true;
    for (const id of (pl.b && pl.b.parts) || []) { const x = plot(id); if (x) x.part = null; }
    fireCrew(pl, 'arsaya bankaca el konduğu için');
    s.plots = s.plots.filter(x => x !== pl); spawnAuction({ ...pl, b: null, inv: {} });
    l.left -= val; if (l.left < 0) { s.money -= l.left; l.left = 0; }
    if (ui.dest === pl.id) ui.dest = s.plots[0].id;
    news('Banka arsana el koydu', 'Üç taksit üst üste ödenmediği için Arsa ' + pl.id + ' (' + R[pl.region].n + '), binası ve deposuyla birlikte ' + fmt(val) + ' değerle borca sayıldı ve haciz artırmasına çıktı.', true);
  }

  // ---------- Sözleşmeler ----------
  // Sanal şirketler sabit fiyatlı sipariş verir. Süresinde teslim edilmeyen kısım için bedelin %25'i ceza ödenir.
  // Güvenilirlik (0-100) tamamlanan sözleşmeyle artar, cezayla düşer; teklif fiyatlarını yükseltir.
  const DEAL_MAX = 3, DEAL_PEN = 0.25;
  const dealsInit = () => ({ offers: [], active: [], rep: 50, done: 0, failed: 0 });
  const haveAll = p => s.plots.reduce((a, pl) => a + (pl.inv[p] || 0), 0);
  const dleft = t => { const h = (t - s.t) / 60; return h < 24 ? Math.max(1, Math.ceil(h)) + ' saat' : Math.ceil(h / 24) + ' gün'; };
  function genOffer(force) {
    const mine = [...new Set(s.plots.flatMap(pl => pl.b && pl.b.lines ? pl.b.lines.map(l => l.r).filter(Boolean) : []))];
    // Aynı ürüne aynı anda tek teklif ya da sözleşme: kendi ürününü satan oyuncu her gün üç primli sipariş toplamasın (inceleme, 22 Kasım)
    const busy = new Set([...s.deals.offers, ...s.deals.active].map(x => x.p));
    let p = force || null;
    for (let i = 0; i < 8 && (!p || busy.has(p) && !force); i++) p = mine.length && Math.random() < 0.5 ? pick(mine) : pick(PK);
    const buyers = NPC.filter(x => x[2].some(f => P[f].in[p]));
    const days = pick([3, 5, 7]), val = clamp(Math.max(netWorth(), START_MONEY) * rnd(0.05, 0.12) * days / 5, 3e5, 8e8);
    const qty = Math.max(10, Math.round(val / price(p) / 10) * 10);
    const prem = 1.02 + 0.0008 * s.deals.rep + rnd(-0.02, 0.03);  // güvenilirlik 50 → ≈%6, 100 → ≈%10 prim
    return { id: s.nextId++, p, qty, unit: Math.round(price(p) * prem * qPrem(p) * 10) / 10, days, region: pick(openR()), from: pick(buyers.length ? buyers : NPC)[0], exp: (dayNo() + 1) * 1440 };
  }
  // Depolardan teslim: taşıma ücreti arsanın bölgesinden teslim bölgesine
  function deliver(x) {
    let need = x.qty - x.got, n0 = 0;
    for (const pl of s.plots) {
      if (need <= 0) break;
      const q = Math.min(pl.inv[x.p] || 0, need); if (q <= 0) continue;
      const tr = trans(q, x.p, pl.region, x.region) * (1 - wEff(pl, 'sofor'));
      add(pl, x.p, -q); exp('Taşıma', tr); inc('Sözleşme', q * x.unit); route(plotPos(pl), regPos(x.region), x.p, qtyTxt(x.p, q) + ' → ' + R[x.region].n); rentOn(pl, q * x.unit); sold(x.p, q); pl.last = s.t; need -= q; n0 += q;
    }
    x.got += n0;
    if (n0 && x.got >= x.qty) { const D = s.deals; D.rep = Math.min(100, D.rep + 5); D.done++; news('Sözleşme tamamlandı', x.from + ' siparişi (' + qtyTxt(x.p, x.qty) + ' ' + P[x.p].n.toLocaleLowerCase('tr-TR') + ') teslim edildi. Toplam ' + fmt(x.qty * x.unit) + '. Güvenilirliğin ' + Math.round(D.rep) + ' oldu.', true); }
    return n0;
  }
  // Sözleşme ön hesabı: bugünkü stok ve üretim hızıyla süresinde yetişir mi, ne kazandırır.
  // Ticarium'da ihale alınıp süre işlemeye başladıktan sonra yetişmediği anlaşılıyordu; burada kabul etmeden önce görünür.
  function prodPerDay(p) {
    let v = 0;
    for (const pl of s.plots) if (pl.b && pl.b.lines) for (const ln of pl.b.lines) if (ln.r === p) v += Math.round(10 * batch(pl) * yieldMult(pl.region, pl.b.type, p)) * 1440 / (P[p].t / (1 + wEff(pl, 'usta')));
    return v;
  }
  function dealPlan(x) {
    const need = x.qty - (x.got || 0), days = Math.max(0, ((x.due || s.t + x.days * 1440) - s.t) / 1440);
    const have = haveAll(x.p), rate = prodPerDay(x.p), short = Math.max(0, need - Math.floor(have + rate * days));
    const src = s.plots.find(pl => pl.inv[x.p] > 0) || s.plots.find(pl => pl.b && pl.b.lines && pl.b.lines.some(l => l.r === x.p)) || s.plots[0];
    const tr = trans(need, x.p, src.region, x.region), buy = buyAvg(x.p, src.region, Math.max(1, Math.max(0, need - Math.floor(have + rate * days))));
    // Kendi malın için fark: toptancıya satmak yerine teslim etmek. Eksik kısım pazardan alınıp teslim edilirse onun kârı da eklenir.
    const gain = (need - short) * (x.unit - wSell(src, x.p)) + short * (x.unit - buy) - tr;
    return { need, have, rate, short, tr, buy, gain, pen: short * x.unit * DEAL_PEN };
  }
  function dealPlanTxt(x) {
    const d = dealPlan(x), nm = P[x.p].n.toLocaleLowerCase('tr-TR');
    let h = !d.short ? `<span class="up">Yetişir</span>: depoda ${qtyTxt(x.p, d.have)}${d.rate ? ', günde ≈' + qtyTxt(x.p, Math.round(d.rate)) + ' üretim' : ''}`
      : !d.have && !d.rate ? `<span class="warn">${P[x.p].n} üretmiyorsun, depoda da yok</span>: pazardan ortalama birimi ≈${fmt1(d.buy)}`
      : `<span class="warn">Bu hızla ≈${qtyTxt(x.p, d.short)} eksik kalır</span> (ceza ≈${fmt(d.pen)}); eksik ${nm} pazardan ortalama birimi ≈${fmt1(d.buy)}`;
    const lbl = !d.short ? 'toptancıya satmaya göre' : d.short >= d.need ? 'pazardan alıp teslim edersen' : 'eksiği pazardan tamamlarsan';
    return h + ` · taşıma ≈${fmt(d.tr)} · ${lbl} <span class="${d.gain >= 0 ? 'up' : 'warn'}">${d.gain >= 0 ? '+' : ''}${fmt(d.gain)}</span>`;
  }
  function dealsHour() {
    const D = s.deals; if (!D) return;
    for (const x of D.active.filter(x => s.t >= x.due && x.got < x.qty)) {
      const pen = (x.qty - x.got) * x.unit * DEAL_PEN; exp('Sözleşme cezası', pen); D.rep = Math.max(0, D.rep - 15); D.failed++;
      news('Sözleşme süresi doldu', x.from + ' siparişinin ' + qtyTxt(x.p, x.qty - x.got) + ' kısmı teslim edilmedi. Ceza: ' + fmt(pen) + '. Güvenilirliğin ' + Math.round(D.rep) + '’e düştü.', true);
    }
    D.active = D.active.filter(x => s.t < x.due && x.got < x.qty);
    D.offers = D.offers.filter(o => s.t < o.exp);
  }

  // ---------- Vergi ve muhasebe ----------
  // Kurumlar vergisi %25: her mevsim sonunda (çeyrek, 13 oyun günü) o çeyreğin kârı üzerinden; zarar sonraki çeyreğe devreder.
  // Gider sayılmayanlar: inşaat (yerine yıllık %10 amortisman), arsa alım-satımı, kredi anaparası, KDV, kooperatif sermayesi.
  // KDV yalnızca perakende satışta, katma değer (satış − maliyet) üzerinden: temel gıda %1, tekstil %10, diğerleri %20.
  const CORP_TAX = 0.25, AMORT = 0.10, TAX_N = 3;
  // Tahmini vergi: bu çeyreğin birikmiş vergisi + taksiti süren geçen çeyrek vergisi
  const taxEst = () => Math.max(0, taxBase()) * CORP_TAX + (s.taxDue || 0);
  const taxWarn = c => { const t = taxEst(); if (t > 0 && s.money - c < t) toast('Dikkat: çeyrek vergisi ≈ ' + fmt(t) + '; kasada pay bırak'); };
  const NOTAX = new Set(['Kulüp', 'Kulüp ödülü', 'Arsa satışı', 'İnşaat', 'Makine', 'Kooperatif', 'Kurumlar vergisi', 'Kredi anapara', 'KDV']);
  const KDV = { bugday: 0.01, sut: 0.01, un: 0.01, ekmek: 0.01, peynir: 0.01, kumas: 0.10, giysi: 0.10 };
  const kdvRate = p => KDV[p] || 0.20;
  function kdv(pl, p, n, pr) { const v = (pr - shopCost(pl, p)) * n * kdvRate(p) / (1 + kdvRate(p)); if (v > 0) exp('KDV', v); }
  const acctNew = carry => ({ inc: 0, exp: 0, am: 0, carry: carry || 0 });
  const taxBase = () => s.acct.inc - s.acct.exp - s.acct.am - s.acct.carry;
  function quarterTax() {
    const base = taxBase();
    if (base > 0) { const t = base * CORP_TAX; s.acct = acctNew(0); s.taxDue = (s.taxDue || 0) + t; s.taxN = TAX_N; news('Kurumlar vergisi tahakkuk etti', 'Geçen çeyreğin vergiye tabi kârı ' + fmt(base) + '; %25 vergi ' + fmt(t) + '. Önümüzdeki ' + TAX_N + ' gün eşit taksitle kasadan alınacak.', true); }
    else { s.acct = acctNew(-base); if (base < 0) news('Zarar devretti', 'Geçen çeyrek ' + fmt(-base) + ' zarar ettin; bu tutar sonraki çeyreklerin kârından düşülecek.'); }
  }
  function financeDay(day) {
    if (s.taxDue > 0) { const t = s.taxDue / Math.max(1, s.taxN || 1); exp('Kurumlar vergisi', t); s.taxDue -= t; s.taxN = Math.max(0, (s.taxN || 1) - 1); if (s.taxDue < 1) s.taxDue = 0; }
    loanDay();
    s.acct.am += s.plots.reduce((a, pl) => a + (pl.b ? pl.b.spent * AMORT / YEAR : 0), 0);
    s.brand = brand() * 0.97 + (s.prev.inc['Perakende'] || s.prev.inc['Pazar'] || s.prev.inc['Sözleşme'] ? 0.3 : 0);
    const D = s.deals; D.offers = D.offers.filter(o => s.t < o.exp); while (D.offers.length < DEAL_MAX) D.offers.push(genOffer());
    if (day % QUARTER === 0) { quarterTax(); const S = curSeason(); news('Mevsim döndü: ' + S.n, S.note, true); }
  }
  // Eski kayıtları ve yeni oyunu yeni alanlarla tamamlar
  function migrate() {
    // Otomatik al-sat kapalıyken eski kayıtlardaki otomatik ayarlar temizlenir (eski ilanlar İlanlarım'da elle yönetilir)
    if (!AUTO) for (const pl of s.plots) if (pl.b) { pl.b.auto = {}; pl.b.out = {}; for (const ln of pl.b.lines || []) ln.auto = 0; }
    if (!AUTO) for (const l of s.mine || []) l.auto = false;
    for (const r in R) {
      if (!s.rivals[r]) { s.rivals[r] = {}; for (const k of PK) if (P[k].d) s.rivals[r][k] = [rnd(0.97, 1.1), rnd(0.97, 1.1)]; }
      if (!s.cands[r]) s.cands[r] = genCands(r);
    }
    if (!s.loans) s.loans = [];
    if (!s.qual) s.qual = {};
    if (s.brand == null) s.brand = 0;
    if (!s.acct) s.acct = acctNew(0);
    if (s.tut == null) s.tut = 0;
    if (!s.deals) s.deals = dealsInit();
    if (!s.deals.offers.length) for (let i = 0; i < DEAL_MAX; i++) s.deals.offers.push(genOffer());
  }

  // ---------- İlk dakikalar için rehber ----------
  const TUT = [
    ['Arsa 1’e bir tarla kur', 'Aşağıdaki Arsa 1 kartında Tarla’ya dokun. Kırsal bölgede tarlalar %25 fazla ürün verir.', () => s.plots.some(p => p.b)],
    ['Ürün seç, üretime başla', 'Arsa kartında Buğday’a ya da Süt’e dokun, sonra “Üretime başla”ya bas. İstediğinde aynı düğmeyle durdurursun. Süt her mevsim aynı çıkar, buğday yazın bol, kışın az.', () => s.plots.some(p => p.b && (p.b.type === 'dukkan' || p.b.lines.some(l => l.r && l.on !== false)))],
    ['İlk partiyi bekle', 'Bir parti 30 oyun dakikasında biter (1× hızda ~2 saniye). Üstteki 2× ve 4× düğmeleri zamanı hızlandırır.', () => s.totalIncome > 0 || s.mine.length > 0 || s.plots.some(p => invTotal(p) > 0)],
    ['İlk satışını yap', 'Ürünün altındaki “Toptancıya sat” hemen nakit verir; “Pazarda sat” daha pahalıya ama yavaş satar.', () => s.totalIncome > 0],
    ['Pazara mal koy', 'Ürünün altındaki “Pazarda sat”a dokun; miktarı ve fiyatı seçip “Pazara koy” de. Para alıcı geldikçe gelir.', () => s.mine.length > 0 || s.plots.some(p => p.b && (p.b.type === 'dukkan' || Object.values(p.b.out || {}).some(Boolean)))],
    ['Bir sipariş kabul et', 'Şirket sekmesinde şirketlerin sabit fiyatlı siparişleri var. Ürettiğin malın siparişinde “Kabul et”e dokun, sonra “Ürünü yolla” ile teslim edersen toptancıdan daha çok kazanırsın.', () => s.deals.active.length > 0 || s.deals.done > 0],
    ['Arsa artırmasına bak', 'Piyasa › Arsa artırması’nı aç. İkinci bir bina için kendi arsanı buradan alırsın; teklif vermek zorunda değilsin. Rehber bitince işçiler ve rekabet, birkaç gün sonra finans bölümü açılır.', () => ui.tab === 'auction' || s.plots.some(p => !p.rented)],
  ];
  const tutOn = () => !s.tutOff && s.tut < TUT.length;
  function checkTut() {
    while (tutOn() && TUT[s.tut][2]()) { s.tut++; if (s.tut === TUT.length) news('Rehber tamamlandı', 'Temel döngüyü öğrendin: üret, sat, büyü. Sıradaki hedeflerin ana ekranda.'); }
  }
  const tutCard = () => { const [t, d] = TUT[s.tut]; return `<div class="goal tut"><span class="small">Rehber · adım ${s.tut + 1}/${TUT.length}</span><b>${t}</b><span class="small">${d}</span><span>${btn('Rehberi kapat', 'tutOff', {}, 'ghost')}</span></div>`; };

  // ---------- Şirket sekmesi ----------
  const myProds = () => PK.filter(p => qual(p) > 1 || s.plots.some(pl => (pl.inv[p] || 0) > 0 || (pl.b && pl.b.lines && pl.b.lines.some(l => l.r === p))));
  function viewCompany() {
    const out = [], D = s.deals;
    if (tutOn()) { const m = myProds().find(p => !Object.keys(P[p].in).length); if (m && !D.offers.some(o => o.p === m) && !D.active.some(x => x.p === m)) { const o = genOffer(m); D.offers.pop(); D.offers.unshift(o); } }  // rehberin istediği teklif en üstte: yeni oyuncu ilk gördüğünü kabul ediyor
    // Sözleşmeler
    let h = `<div class="card"><div class="row head"><h3>Sözleşmeler</h3><span class="tag ${D.rep >= 60 ? 'own' : ''}">güvenilirlik ${Math.round(D.rep)}</span></div><details class="help"><summary>Sözleşme nasıl çalışır?</summary><p class="muted small">Şirketler sabit fiyatlı sipariş verir ve piyasanın üstünde öder. Süresinde teslim etmediğin kısmın bedelinin %${DEAL_PEN * 100}’i kadar ceza ödersin. Güvenilirliğin arttıkça teklif fiyatları yükselir. Mal depona gelince “Ürünü yolla” ile sen gönderirsin; taşıma ücreti senden.</p></details>`;
    for (const x of D.active) {
      const f = x.got / x.qty;
      h += `<div class="item deal"><div class="row"><span class="dico">${ic(x.p, 34)}</span><span class="grow"><b>${esc(x.from)}</b> · ${P[x.p].n} ${qtyTxt(x.p, x.qty)}<br><span class="small muted">${ek(R[x.region].n, 'e')} teslim · birimi ${fmt1(x.unit)} / ${P[x.p].u} · toplam ${fmt(x.qty * x.unit)} · <span class="${x.due - s.t < 1440 ? 'warn' : ''}">kalan ${dleft(x.due)}</span></span></span><span class="num small">${x.got}/${x.qty}</span></div><div class="bar"><i style="width:${(f * 100).toFixed(1)}%"></i></div>
        <div class="row wrap small">${haveAll(x.p) > 0 ? btn('Ürünü yolla · ' + qtyTxt(x.p, Math.min(haveAll(x.p), x.qty - x.got)), 'dealGive', { id: x.id }) : `<span class="muted">Depolarında ${P[x.p].n.toLocaleLowerCase('tr-TR')} yok; üret ya da pazardan al.</span>${btn('Pazardan al', 'goBuy', { v: x.p })}`}</div><p class="small muted">${dealPlanTxt(x)}</p></div>`;
    }
    h += `<h3 class="small">Teklifler ${D.active.length >= DEAL_MAX ? '<span class="muted">· en fazla ' + DEAL_MAX + ' sözleşme yürütebilirsin</span>' : ''}</h3>`;
    // Ürettiğin ya da deposunda olan malın teklifleri önce ve etiketli: yeni oyuncu yapamayacağı siparişi kabul edip ceza ödüyordu
    const mine = new Set(myProds()), canDo = o => mine.has(o.p) || haveAll(o.p) > 0;
    h += [...D.offers].sort((a, c) => canDo(c) - canDo(a)).map(o => `<div class="row offer ${canDo(o) ? 'mine' : ''}"><span class="dico">${ic(o.p, 34)}</span><span class="grow">${canDo(o) ? '<span class="tag own">Senin ürünün</span> ' : ''}<b>${esc(o.from)}</b> · ${P[o.p].n} ${qtyTxt(o.p, o.qty)} · ${o.days} günde<br><span class="small muted">${ek(R[o.region].n, 'e')} teslim · birimi ${fmt1(o.unit)} / ${P[o.p].u} (piyasa ${fmt1(price(o.p))}, <span class="up">+%${Math.round((o.unit / price(o.p) - 1) * 100)}</span>) · toplam ${fmt(o.qty * o.unit)}<br>${dealPlanTxt(o)}</span></span>${D.active.length < DEAL_MAX ? btn('Kabul et', 'dealAcc', { id: o.id }) : ''}</div>`).join('');
    h += `<p class="muted small">Teklifler her gün yenilenir. Tamamlanan ${D.done} · cezalı ${D.failed}</p></div>`;
    out.push(['deals', h]);
    // Banka kredisi
    const lim = loanLimit(), r = loanRate(), amt = Math.min(ui.loanTL, lim);
    let b = `<div class="card"><h3>Banka kredisi</h3><details class="help"><summary>Kredi nasıl çalışır?</summary><p class="muted small">Arsaların ve binaların teminat sayılır: limit ${fmt(LOAN_BASE)} + teminatın %${LTV * 100}’ı. Yıllık faiz %${Math.round(r * 100)} (unvan ve kredi kooperatifi indirir). Taksit her oyun günü (bir hafta) kasadan alınır. Üç taksit üst üste ödenmezse banka en değerli arsana el koyar.</p></details>
      <div class="row"><span>Kullanılabilir limit</span><b class="num">${fmt(lim)}</b></div><div class="row"><span>Kalan kredi borcu</span><span class="num">${fmt(loanDebt())}</span></div>${loanDebt() > 0 ? `<div class="flow" aria-hidden="true"><i class="fe" style="flex:${loanDebt()}"></i><i class="fk" style="flex:${lim}"></i></div><div class="legend small"><span><i class="fe"></i>Borç</span><span><i class="fk"></i>Kalan limit</span></div>` : ''}
      <div class="row wrap small"><label for="loanAmt">Tutar (${sym()})</label>${(() => { const cur = +disp(ui.loanTL).toFixed(s.cur === 'TRY' ? 0 : 2), L = Math.floor(disp(lim)); return stepper('loanAmt', 'loanAmt', cur, roundStep(cur), 0, Math.max(L, 0), L > 0 ? [[0.25, '¼'], [0.5, '½'], [1, 'Tümü']].map(([f, l]) => [Math.floor(L * f), l]) : []); })()}</div>`;
    b += amt >= 1e5 ? LOAN_TERMS.map(n => { const i = installment(amt, n, r / 52); return `<div class="row small"><span>${fmt(amt)} · ${n} hafta vade<br><span class="muted">taksit ${fmt(i)}/gün · toplam faiz ${fmt(i * n - amt)}</span></span>${btn('Kredi çek', 'loanTake', { v: n })}</div>`; }).join('') : '<p class="small warn">Limitin şu an kredi için yetersiz.</p>';
    if (s.loans.length) b += '<h3 class="small">Kredilerin</h3>' + s.loans.map(l => `<div class="bar loanbar"><i style="width:${(l.k / l.n * 100).toFixed(1)}%"></i></div><div class="row small"><span>${fmt(l.amt)} · ${l.k}/${l.n} taksit · kalan ${fmt(l.left)}${l.miss ? ` · <span class="warn">${l.miss} taksit gecikti</span>` : ''}<br><span class="muted">taksit ${fmt(l.inst)}/gün</span></span>${btn('Erken kapat ' + fmt(l.left * 1.01), 'loanPay', { id: l.id }, 'ghost')}</div>`).join('') + '<p class="muted small">Erken kapamada kalan anaparanın %1’i kadar ücret alınır.</p>';
    out.push(['loan', b + '</div>']);
    // Marka ve kalite
    const top = [...(s.comp ? s.comp.npc : [])].map(c => ({ n: c.n, v: npcBrand(c) })).concat([{ n: 'Sen', v: brand(), me: true }]).sort((a, c) => c.v - a.v);
    const myB = top.findIndex(x => x.me) + 1;
    let m = `<div class="card"><div class="row head"><h3>Marka</h3><span class="tag ${myB === 1 ? 'own' : ''}">${myB === 1 ? 'En tanınan marka' : myB + '. sırada'}</span></div><div class="row"><span>Bilinirlik</span><b class="num">${brand().toFixed(1)} / 100</b></div><div class="bar"><i style="width:${brand().toFixed(1)}%"></i></div>
      <p class="muted small">Bilinirlik dükkân talebini %${Math.round((brandShop() - 1) * 100)}, pazar ilanlarının satış hızını %${Math.round((brandList() - 1) * 100)} artırıyor. Her gün %3 söner; satış yaptığın günler biraz yükselir. Bilinirlik arttıkça reklamın getirisi azalır.</p>`;
    m += `<details class="small"><summary>Reklam ver (${ADS.length} seçenek)</summary>` + ADS.map((a, i) => `<div class="row small"><span>${a.n}<br><span class="muted">+${(a.g * (1 - brand() / 100)).toFixed(1)} bilinirlik</span></span>${btn('Yayınla ' + fmt(a.c), 'ad', { v: i })}</div>`).join('') + '</details>';
    m += `<p class="muted small">En tanınan markalar: ${top.slice(0, 3).map(x => esc(x.n) + ' ' + x.v.toFixed(0)).join(' · ')}</p></div>`;
    out.push(['brand', m]);
    out.push(['qual', `<div class="card"><h3>Kalite ve Ar-Ge</h3><p class="muted small">Her kalite seviyesi ürünün alıcıların kabul ettiği fiyatı %6 artırır: dükkânda ve pazarda aynı fiyata daha hızlı, sözleşmede daha pahalı satarsın. Toptancı primin yarısını öder. Ar-Ge harcaması gider sayılır.</p><div class="scroll"><table class="t">${(ui.allQ ? PK : myProds()).map(p => `<tr><td>${P[p].n}</td><td>${stars5(qual(p))}</td><td class="num small">+%${Math.round((qPrem(p) - 1) * 100)}</td><td>${qual(p) < QMAX ? btn('Ar-Ge ' + fmt(rdCost(p)), 'rd', { p }, 'ghost') : '<span class="small muted">en üst</span>'}</td></tr>`).join('')}</table></div>${!ui.allQ && !myProds().length ? '<p class="muted small">Ürettiğin ürünler burada görünür.</p>' : ''}${btn(ui.allQ ? 'Yalnızca ürünlerimi göster' : 'Tüm ürünleri göster', 'allQ', {}, 'ghost')}</div>`]);
    // Vergi
    const a = s.acct, base = taxBase();
    out.push(['tax', `<div class="card"><h3>Vergi ve muhasebe</h3><table class="t"><tr><td>Bu çeyrek ticari gelir</td><td class="up">${fmt(a.inc)}</td></tr><tr><td>Gider (vergiler ve faiz dahil)</td><td class="down">${fmt(-a.exp)}</td></tr><tr><td>Amortisman (binaların %10’u/yıl)</td><td class="down">${fmt(-a.am)}</td></tr>${a.carry ? `<tr><td>Devreden zarar</td><td class="down">${fmt(-a.carry)}</td></tr>` : ''}<tr><th>Vergiye tabi kâr</th><th>${fmt(base)}</th></tr><tr><td>Tahmini kurumlar vergisi (%${CORP_TAX * 100})</td><td>${fmt(Math.max(0, base) * CORP_TAX)}</td></tr></table>
      <p class="muted small">Ödeme ${seasonLeft()} gün sonra, mevsim dönünce. İnşaat ve arsa alımı gider sayılmaz; bunun yerine binalar yılda %10 amortismanla gider yazılır. Zarar sonraki çeyreğe devreder.</p>
      <p class="muted small">KDV dükkândaki perakende satışta, satış fiyatıyla maliyet arasındaki fark üzerinden kesilir: temel gıda (buğday, süt, un, ekmek, peynir) %1, kumaş ve giysi %10, diğerleri %20. Şirketler arası satışta KDV indirilerek sıfırlandığı için gösterilmez. Emlak vergisi ayrıca her gün alınır.</p></div>`]);
    return out;
  }
  const stars5 = n => '<span aria-label="' + n + ' / 5">' + '★'.repeat(n) + '<span class="muted">' + '☆'.repeat(QMAX - n) + '</span></span>';

  // ---------- Gezinme: altta beş hedef, her hedefin içinde alt sekmeler ----------
  // Dayanak: reports/Mobil ticaret oyunu arayüz tasarımı.md (alt çubukta 3-5 hedef, 44-48 px dokunma hedefi).
  const NAV = [
    ['plots', 'Arsam', ['plots', 'crew']],
    ['market', 'Piyasa', ['market', 'sell', 'auction']],
    ['company', 'Şirket', ['company']],
    ['finance', 'Finans', ['invest', 'bank', 'report']],
    ['compete', 'Rekabet', ['compete', 'news', 'club']],
  ];
  const SUB = { plots: 'Arsalar', depo: 'Depo', market: 'Al', sell: 'Sat ve depo', auction: 'Arsa artırması', company: 'Sözleşme ve marka', crew: 'İşçiler', invest: 'Yatırım', bank: 'Kredi ve vergi', report: 'Rapor', compete: 'Sezon', news: 'Gazete', club: 'Kulüp' };
  // Boyalı sekme başlıkları (konsept tasarım): her bölümün üstünde manzara görseli ve lacivert başlık şeridi
  const HERO = { plots: [null, 'Arsa ve Bölgeler'], depo: ['uretim', 'Depo ve Stok'], market: ['pazar', 'Piyasa ve Tedarik'], sell: ['pazar', 'Depo ve Satış'], auction: ['artirma', 'Arsa Açık Artırması'], company: ['sirket', 'Şirket ve Sözleşmeler'], crew: ['uretim', 'Üretim ve İşçiler'], invest: ['finans', 'Yatırımlar'], bank: ['finans', 'Kredi ve Vergi'], report: ['sirket', 'Finans Raporu'], compete: ['rekabet', 'Kooperatif ve Rekabet'], news: ['pazar', 'Kasaba Gazetesi'], club: ['kulup', 'Tüccarlar Kulübü'] };
  const WHEAT = '<svg class="wheat" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 21C9 15 13 10 20 4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><g fill="currentColor"><ellipse cx="9" cy="14" rx="1.6" ry="3.2" transform="rotate(40 9 14)"/><ellipse cx="12.5" cy="10.5" rx="1.6" ry="3.2" transform="rotate(40 12.5 10.5)"/><ellipse cx="16" cy="7" rx="1.6" ry="3.2" transform="rotate(40 16 7)"/><ellipse cx="7" cy="11" rx="1.4" ry="2.8" transform="rotate(-50 7 11)"/><ellipse cx="10.5" cy="7.5" rx="1.4" ry="2.8" transform="rotate(-50 10.5 7.5)"/></g></svg>';
  const ribbon = t => `<h2 class="ribbon">${WHEAT}<span>${t}</span>${WHEAT}</h2>`;
  function heroBanner(tab) {
    const [k, t] = HERO[tab] || [null, ''], img = k && window.TezgahAssets && window.TezgahAssets['bas_' + k];
    return `<div class="hero ${img ? '' : 'noimg'}">${img ? `<img src="${img}" alt="" draggable="false">` : ''}${ribbon(t)}</div>`;
  }
  const navOf = tab => NAV.find(n => n[2].includes(tab)) || NAV[0];
  // Kolay başlangıç (inceleme, 22 Kasım): rehber sürerken yeni oyuncu yalnızca o an gereken bölümleri görür.
  // Sayı = o bölümün açılması için tamamlanmış rehber adımı. Rehber bitince ya da kapatılınca her şey açılır.
  const easy = () => tutOn();
  const TAB_AT = { plots: 0, depo: 3, market: 3, sell: 3, company: 5, auction: 6 };
  const FIN = ['invest', 'bank', 'report'];  // finans bölümü rehberden sonra 4. günde ya da net değer ₺5 mn olunca açılır
  const tabOpen = k => (!easy() && (!FIN.includes(k) || s.finOpen || ((s.tutOff && s.tut === 0 || dayNo() >= 3 || netWorth() >= 5e6) && (s.finOpen = true)))) || (k in TAB_AT && s.tut >= TAB_AT[k]) || ((k === 'market' || k === 'sell') && s.plots.some(pl => pl.b && pl.b.type === 'dukkan'));
  const navGroups = () => NAV.filter(g => g[2].some(tabOpen));
  function checkUnlocks() {
    if (!s.navSeen) s.navSeen = navGroups().map(g => g[0]);
    for (const g of navGroups()) if (!s.navSeen.includes(g[0])) { s.navSeen.push(g[0]); if (easy()) { toast('Yeni bölüm açıldı: ' + g[1]); ui.newNav = g[0]; } }
  }
  const NAV_IC = {
    plots: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',
    market: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
    company: '<path d="M4 20V8l6-4v16M10 20V10h10v10M3 20h18M13 13h1M16 13h1M13 16h1M16 16h1"/>',
    finance: '<path d="M4 19h16M6 16v-5M10 16V7M14 16v-8M18 16V5"/>',
    compete: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 20h8"/>',
  };
  // Rozet yalnızca oyuncunun bir şey yapması gereken durumda çıkar
  function navBadge(g) {
    if (g === 'plots') return s.plots.filter(pl => plotStatus(pl)[1] === 'warn' && !pl.part).length;
    if (g === 'company') return s.deals.active.filter(x => x.got < x.qty && haveAll(x.p) > 0 && !(ui.tab === 'plots' && worldOk())).length;  // yalnızca yapılacak iş varsa; ana ekranın Yapılacaklar şeridi zaten "Yolla" sunuyorsa rozet yok (denetim: boşa sekme gezintisi)
    if (g === 'finance') return s.loans.filter(l => l.miss).length;
    if (g === 'compete') return s.unread || 0;
    return 0;
  }
  const navBar = () => { const cur = navOf(ui.tab)[0], open = navGroups().map(g => g[0]); return NAV.map(([g, l]) => { const lk = !open.includes(g), n = lk ? 0 : navBadge(g); return `<button type="button" data-a="nav" data-v="${g}" class="${cur === g ? 'on' : ''}${ui.newNav === g ? ' newnav' : ''}${lk ? ' locked' : ''}" ${cur === g ? 'aria-current="page"' : ''}${lk ? ` aria-label="${l} (kilitli)"` : ''}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_IC[g]}</svg><span>${l}</span>${lk ? LOCK : ''}${n ? `<span class="badge" aria-label="${n} bildirim">${n > 9 ? '9+' : n}</span>` : ''}</button>`; }).join(''); };
  const subTabs = () => { const g = navOf(ui.tab), ks = g[2].filter(tabOpen); return ks.length < 2 ? null : `<nav class="subtabs" aria-label="${g[1]} bölümleri">${ks.map(k => `<button type="button" data-a="tab" data-v="${k}" class="${ui.tab === k ? 'on' : ''}" ${ui.tab === k ? 'aria-current="page"' : ''}>${SUB[k]}${k === 'news' && s.unread ? `<span class="badge">${s.unread > 9 ? '9+' : s.unread}</span>` : ''}</button>`).join('')}</nav>`; };
  const LOCK = '<svg class="lock" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  // Kilitli bölüm ne zaman açılır: rehber adımı ya da finans eşiği
  function lockTxt(g) {
    if (g === 'finance' && !easy()) return '4. günde ya da net değerin ₺5 mn olunca açılır';
    const at = Math.min(...NAV.find(n => n[0] === g)[2].map(k => k in TAB_AT ? TAB_AT[k] : TUT.length));
    return easy() ? 'rehberin ' + Math.min(at + 1, TUT.length) + '. adımında açılır' : 'yakında açılır';
  }
  // Üç çizgi menü: bütün bölümler tek listede, hız, rehber, para birimi ve sıfırlama
  const MENU_IC = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const menuBtn = () => `<button type="button" class="menubtn" data-a="menu" aria-label="Menü" aria-expanded="${!!ui.menu}" aria-controls="drawer">${MENU_IC}</button>`;
  function menuSheet() {
    const secs = NAV.map(([g, l, ks]) => {
      const open = ks.filter(tabOpen);
      const items = open.length ? open.map(k => `<button type="button" data-a="tab" data-v="${k}" data-mc="1" class="${ui.tab === k ? 'on' : ''}" ${ui.tab === k ? 'aria-current="page"' : ''}>${SUB[k]}</button>`).join('')
        : `<span class="small muted">${LOCK} ${lockTxt(g)}</span>`;
      return `<div class="mgrp${open.length ? '' : ' locked'}"><h4><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_IC[g]}</svg>${l}</h4><div class="mitems">${items}</div></div>`;
    }).join('');
    const sp = [[0, 'Durdur'], [1, '1×'], [2, '2×'], [4, '4×']].map(([v, l]) => `<button type="button" data-a="speed" data-v="${v}" class="${s.speed === v ? 'on' : ''}" aria-pressed="${s.speed === v}">${l}</button>`).join('');
    const tut = tutOn() ? btn('Rehberi kapat', 'tutOff', { mc: 1 }, 'ghost') : s.tut < TUT.length ? btn('Rehberi yeniden aç', 'tutBack', { mc: 1 }, 'ghost') : '';
    return `<div class="scrim" data-a="menu"></div><aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menü">
      <div class="dhead"><b>Menü</b><button type="button" class="dclose" data-a="menu" aria-label="Menüyü kapat">✕</button></div>
      <div class="dbody"><nav aria-label="Bütün bölümler">${secs}</nav>
      <div class="mgrp"><h4>Oyun hızı</h4><div class="seg pick" role="group" aria-label="Oyun hızı">${sp}</div></div>
      <div class="mgrp"><h4>Ayarlar</h4><div class="row"><label for="mcur">Para birimi</label><select id="mcur" data-c="cur">${Object.keys(CUR).map(c => `<option value="${c}" ${s.cur === c ? 'selected' : ''}>${CUR[c].sym} ${c}</option>`).join('')}</select></div>
      <div class="row wrap">${tut}${btn('Oyunu sıfırla', 'reset', { mc: 1 }, 'ghost')}</div></div></div></aside>`;
  }
  // Geri alınamaz işlemler için onay: neyin kaybedileceğini söyler, düğme sonucu adlandırır
  const confirmAsk = (a, d, title, body, ok) => { ui.confirm = { a, d: { ...d }, title, body, ok, tab: ui.tab }; };
  const confirmSheet = () => { const c = ui.confirm; return `<div class="scrim" data-a="confirmNo"></div><div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="cfT" aria-describedby="cfB"><h3 id="cfT">${esc(c.title)}</h3><p id="cfB">${c.body}</p><div class="row">${btn('Vazgeç', 'confirmNo', {}, 'ghost')}${btn(esc(c.ok), 'confirmOk', {}, 'danger')}</div></div>`; };
  // Satış ve taşımada işlem gören miktar: stokun dörtte biri, yarısı ya da tamamı
  const part = q => Math.max(1, Math.ceil((q || 0) * (ui.frac || 1)));
  // Arayüz turu (10 Ara): telefonda açılır liste ve klavye yerine dokunmalı seçim. Seçenek azsa düğme grubu, çoksa liste kalır.
  const dattr = o => Object.entries(o).map(([k, x]) => `data-${k}="${x}"`).join(' ');
  const choose = (id, c, opts, cur, extra = {}, label = '') => opts.length <= 4
    ? `<div class="seg pick" role="group"${label ? ` aria-label="${label}"` : ''}>${opts.map(([v, l]) => `<button type="button" data-a="pick" data-c="${c}" data-v="${v}" ${dattr(extra)} class="${String(cur) === String(v) ? 'on' : ''}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`
    : `<select id="${id}" data-c="${c}" ${dattr(extra)}>${opts.map(([v, l]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const roundStep = v => Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v)))));
  // −/+ ile değişen sayı kutusu; kutuya yazmak da mümkün. Değerler kutuda görünen birimde (para için seçili para birimi).
  const stepper = (id, c, cur, step, min, max, chips = [], attrs = '') => `<div class="stepper"><button type="button" class="stp" data-a="pick" data-c="${c}" data-v="${Math.max(min, cur - step)}" aria-label="Azalt" ${cur <= min ? 'disabled' : ''}>−</button><input id="${id}" class="price" inputmode="decimal" data-c="${c}" value="${cur}" ${attrs}><button type="button" class="stp" data-a="pick" data-c="${c}" data-v="${Math.min(max, cur + step)}" aria-label="Artır" ${cur >= max ? 'disabled' : ''}>+</button></div>${chips.length ? `<div class="seg pick" role="group" aria-label="Hazır tutar">${chips.map(([v, l]) => `<button type="button" data-a="pick" data-c="${c}" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}`;
  const fracSeg = () => `<div class="row small"><span>Satış ve taşıma miktarı</span><div class="seg" role="group" aria-label="Satış ve taşıma miktarı">${[[0.25, '¼'], [0.5, '½'], [1, 'Tümü']].map(([v, l]) => `<button type="button" data-a="frac" data-v="${v}" class="${(ui.frac || 1) === v ? 'on' : ''}" aria-pressed="${(ui.frac || 1) === v}">${l}</button>`).join('')}</div></div>`;
  // Arsa kartının kapalı hali: kimlik, tek durum etiketi, depo doluluğu
  function plotStatus(pl) {
    if (pl.part) return ['Arsa ' + pl.part + ' binasının genişlemesi', ''];
    if (!pl.b) return ['Boş arsa: bina kur', 'warn'];
    if (pl.b.type === 'dukkan') {
      const sh = shelf(pl).filter(p => P[p].d); if (!sh.length) return ['Raf boş: ürün ekle', 'warn'];
      const out = sh.filter(p => !(pl.inv[p] > 0));
      return out.length ? ['Stok bitti: ' + out.map(p => P[p].n).join(', '), 'warn'] : ['Satışta: ' + sh.map(p => P[p].n).join(', '), 'up'];
    }
    const ls = pl.b.lines; if (!ls.some(l => l.r)) return ['Tarif seç', 'warn'];
    if (ls.some(l => l.r && l.on === false)) return ['Üretim duruyor · “Üretime başla”ya bas', 'warn'];
    const stop = ls.find(l => l.r && !l.busy && l.st); if (stop) return ['Durdu: ' + stop.st, 'warn'];
    return ['Üretiyor: ' + ls.filter(l => l.r && l.on !== false).map(l => P[l.r].n).join(', '), 'up'];
  }
  function plotSummary(pl) {
    const [st, cls] = plotStatus(pl), b = pl.b;
    return `<button type="button" class="card sum" data-a="openPlot" data-plot="${pl.id}" aria-expanded="false"><span class="row head"><b class="named">${b ? ic(b.type, 26) : ''}Arsa ${pl.id} · ${R[pl.region].n}${b ? ' · ' + B[b.type].n + ' ' + b.level : ''}</b><span class="tag ${pl.rented ? '' : 'own'}">${pl.rented ? 'Kiralık' : 'Senin'}</span></span><span class="row small"><span class="${cls}">${esc(st)}</span><span class="muted num">${b ? 'Depo ' + invTotal(pl) + '/' + cap(pl) + ' ' : ''}<span aria-hidden="true">›</span></span></span></button>`;
  }

  // ---------- Basit ve gelişmiş görünüm ----------
  // Basit görünüm otomasyon menülerini, fiyat kurallarını ve pazarlığı gizler; kurulmuş otomasyonlar çalışmaya devam eder.
  const adv = () => s.mode === 'adv';
  const advHint = what => `<div class="row small advhint"><span class="muted">${what} gelişmiş görünümde.</span>${btn('Gelişmiş görünümü aç', 'mode', { v: 'adv' }, 'ghost')}</div>`;
  function shopSimple(pl, p) {
    const pr = pl.b.prices[p] || retailRef(p), r = pl.b.rule[p], lo = rivalLo(pl.region, p);
    return `<p class="small">Raf fiyatı <b class="num">${fmt1(pr)}</b> · en ucuz rakip <span class="num">${fmt1(lo)}</span> · saatte ≈${shopRate(pl, p).toFixed(1)} satış, ≈${fmt(shopProfitHr(pl, p, pr))} kâr</p><p class="muted small">${r && r.mode === 'kar' ? 'Fiyat en kârlı noktaya kendiliğinden ayarlanıyor' : r && r.mode !== 'elle' ? 'Fiyat rakiplere göre kendiliğinden ayarlanıyor' : 'Raf fiyatını sen belirledin'}${pl.b.auto[p] ? '; stok azalınca kendiliğinden tamamlanıyor.' : '; stok bitince Pazar > Al’dan mal almalısın.'}</p>`;
  }
  function outSimple(pl, p) {
    if (lineInputs(pl).has(p)) return '<p class="muted small">Bu arsadaki üretimin girdisi.</p>';
    if (!AUTO) return '';
    const r = (pl.b.out || {})[p] || '';
    if (outAuto(r)) return `<div class="row wrap small"><span>Otomatik: üretim çıktıkça birimi <b class="num">${fmt1(outUnit(p, r))}</b> fiyatla pazara konuyor${r.startsWith('fix:') ? ' (sabit fiyat)' : ''}.</span>${(pl.inv[p] || 0) > 0 ? btn('Fiyatı değiştir', 'goSell', { plot: pl.id, p }, 'ghost') : ''}${btn('Otomatiği kapat', 'outOff', { plot: pl.id, p }, 'ghost')}</div>`;
    if (r.startsWith('ship:')) return `<p class="muted small">Otomatik: Arsa ${r.slice(5)} deposuna taşınıyor.</p>`;
    return '';
  }

  // ---------- Pazar > Sat: malı elle, adım adım pazara koyma ----------
  const PRICE_OPT = [[0.9, 'Hızlı sat', 'piyasanın %10 altı'], [1, 'Piyasa fiyatı', 'olağan hız'], [1.1, 'Kârlı sat', 'piyasanın %10 üstü']];
  const listRateAt = (p, unit) => listRate(p) * coopSell() * brandList() * buySpeed(unit / (price(p) * qPrem(p)));
  const sellMin = (p, q, unit) => { const r = listRateAt(p, unit); return r > 0 ? q / r * 60 : null; };
  // Yeni ilan için: aynı ya da daha ucuz fiyattaki ilanlarım önce satılır
  const sellMinNew = (p, q, unit) => { const ahead = s.mine.filter(l => l.p === p && l.price <= unit), lo = Math.min(unit, ...ahead.map(l => l.price)); return sellMin(p, q + ahead.reduce((a, l) => a + l.qty, 0), lo); };
  // Mevcut ilan için: kuyrukta önündekiler + kendisi
  const listLeft = l => { const q = mineQueue(l.p), i = q.indexOf(l); return sellMin(l.p, q.slice(0, i + 1).reduce((a, x) => a + x.qty, 0), q[0].price); };
  const longDur = min => min == null ? 'alıcı çıkmaz' : min < 1440 ? '~' + durTxt(min) : '~' + (+(min / 1440).toFixed(1)).toLocaleString('tr-TR') + ' gün';
  const sellUnit = p => ui.sm === 'c' && ui.spc > 0 ? Math.round(ui.spc * 10) / 10 : Math.round(price(p) * qPrem(p) * (+ui.sm || 1) * 10) / 10;
  const stockPlots = () => s.plots.filter(pl => !pl.part && Object.keys(pl.inv).some(k => pl.inv[k] > 0 && P[k]));
  function mineCard() {
    if (!s.mine.length) return null;
    return '<div class="card"><h3>İlanlarım</h3>' + s.mine.map(l => { const left = listLeft(l); return `<div class="item"><div class="row"><span><b>${P[l.p].n}</b> · ${qtyTxt(l.p, l.qty)}<br><span class="small muted">birimi ${fmt1(l.price)} · kalan süre ${longDur(left)}${l.auto ? ' · otomatik' : ''}</span></span><span class="num">${fmt(l.qty * l.price)}</span></div><div class="row wrap">${btn('Geri çek', 'unlist', { id: l.id }, 'ghost')}${adv() && !l.auto ? btn('%5 ucuzlat', 'cheapen', { id: l.id }, 'ghost') : ''}</div></div>`; }).join('') + `<p class="muted small">Satışlardan %${COMM * 100} komisyon kesilir. Geri çekilen mal geldiği depoya döner.</p></div>`;
  }
  // ---------- Depo sekmesi ----------
  // Bütün depolardaki mallar tek listede: hangi arsada ne kadar var, satışta mı (dükkân rafı ya da pazar ilanı),
  // hangi sözleşme bekliyor. Sözleşmeye mal buradan da yollanır.
  function chainCard() {
    const mine = prodsNow(), A2 = window.TezgahAssets || {};
    let h = `<div class="card"><h3>Üretim zincirleri</h3><p class="muted small">Ham maddeni kendi fabrikanda işlersen her adımda değer artar. Fabrika girdisini kendin üretiyorsan fabrika <b>%10 fazla</b> çıkarır; depo dolunca ham madde önce kendi fabrikana taşınır.</p>`;
    for (const st of CHAINS) {
      const last = st[st.length - 1], nxt = st.find(p => !mine.has(p));
      h += `<div class="chain">${st.map((p, i) => `${i ? '<span class="arrow">→</span>' : ''}<span class="cstep ${mine.has(p) ? 'on' : ''}">${ic(p, 26)}<b>${P[p].n}</b><small class="num">${fmt(price(p))}/${P[p].u}</small></span>`).join('')}</div>`;
      h += `<p class="small ${nxt ? 'muted' : 'up'}">${nxt ? 'Sıradaki adım: ' + ({ fabrika: 'fabrikada ', tarla: 'tarlada ', maden: 'madende ' }[P[nxt].b] || '') + P[nxt].n.toLocaleLowerCase('tr-TR') + ' üret' : 'Bu zincirin hepsini kuruyorsun ✓'}</p>`;
    }
    return h + '</div>';
  }
  function viewDepo() {
    const out = [], A2 = window.TezgahAssets || {}, rows = {};
    const row = p => rows[p] || (rows[p] = { q: 0, sale: 0, at: [] });
    for (const pl of s.plots) {
      if (pl.part) continue;
      for (const [p, q] of Object.entries(pl.inv)) {
        if (!P[p] || q <= 0) continue;
        const r = row(p), b = pl.b, outv = b && b.out ? b.out[p] || '' : '';
        let st;
        const fr = freeQty(pl, p), held = q - fr, hold = held > 0 ? `<span class="tag">Sözleşmeye ayrıldı</span> ${qtyTxt(p, held)} satılmıyor` : '';
        if (b && b.type === 'dukkan' && P[p].d) { r.sale += fr; st = (hold ? hold + (fr ? '<br>' : '') : '') + (fr ? `<span class="tag own">Satışta</span> dükkân rafında${hold ? ' ' + qtyTxt(p, fr) : ''} · birimi ${fmt1(b.prices[p] || retailRef(p))} · saatte ≈${shopRate(pl, p).toFixed(1)} satış` : ''); }
        else if (hold) st = hold;
        else if (outv.startsWith('ship:')) st = `<span class="tag">Taşınacak</span> Arsa ${outv.slice(5)} deposuna`;
        else if (outAuto(outv)) st = '<span class="tag">Pazara gidecek</span> üretim çıktıkça ilana eklenir';
        else if (b && b.lines && lineInputs(pl).has(p)) st = '<span class="tag">Girdi</span> bu arsadaki üretimde kullanılıyor';
        else st = '<span class="muted">Depoda bekliyor, satışta değil</span>';
        r.q += q;
        const sb = fr > 0 && !(b && b.type === 'dukkan' && P[p].d) && !outAuto(outv) && !outv.startsWith('ship:') && !(b && b.lines && lineInputs(pl).has(p)) ? btn('Sat', 'goSell', { plot: pl.id, p }) : '';  // bekleyen mal tek dokunuşla satışa
        r.at.push(`<div class="row small"><span><b>Arsa ${pl.id}</b> · ${R[pl.region].n}${b ? ' · ' + B[b.type].n : ''}<br>${st}</span><span class="num right">${qtyTxt(p, q)}${sb ? '<br>' + sb : ''}</span></div>`);
      }
    }
    for (const l of s.mine) {
      if (l.qty <= 0) continue;
      const r = row(l.p); r.q += l.qty; r.sale += l.qty;
      const home = plot(l.plot);
      r.at.push(`<div class="row small"><span><b>Pazar ilanı</b>${home ? ' · Arsa ' + home.id + ' · ' + R[home.region].n : ''}<br><span class="tag own">Satışta</span> birimi ${fmt1(l.price)}${l.auto ? ' · otomatik ilan' : ''}</span><span class="num">${qtyTxt(l.p, l.qty)}</span></div>`);
    }
    for (const x of s.deals.active) {
      if (x.got >= x.qty) continue;
      const r = row(x.p), have = haveAll(x.p);
      r.at.push(`<div class="row small"><span><b>Sözleşme</b> · ${esc(x.from)} · ${ek(R[x.region].n, 'e')}<br>${qtyTxt(x.p, x.got)} / ${qtyTxt(x.p, x.qty)} teslim edildi · <span class="${x.due - s.t < 1440 ? 'warn' : ''}">kalan ${dleft(x.due)}</span></span>${have > 0 ? btn('Ürünü yolla', 'dealGive', { id: x.id }) : '<span class="muted">mal yok</span>'}</div>`);
    }
    const list = Object.entries(rows).sort((a, b) => b[1].q * price(b[0]) - a[1].q * price(a[0]));
    const val = list.reduce((a, [p, r]) => a + r.q * price(p), 0);
    // Depo doluluğu
    const caps = s.plots.filter(pl => pl.b && !pl.part).map(pl => { const u = invTotal(pl), c = cap(pl), f = c ? u / c : 0; return `<div class="item"><div class="row small"><span><b>Arsa ${pl.id}</b> · ${R[pl.region].n} · ${B[pl.b.type].n}</span><span class="num ${f > 0.9 ? 'warn' : ''}">${u.toLocaleString('tr-TR')} / ${c.toLocaleString('tr-TR')}</span></div><div class="bar"><i style="width:${Math.min(100, f * 100).toFixed(1)}%"></i></div></div>`; }).join('');
    out.push(['dsum', `<div class="card"><div class="row head"><h3>Depolar</h3><span class="tag">${list.length} çeşit · ≈${fmt(val)}</span></div>${caps || '<p class="muted small">Henüz binan yok; depo bina kurunca açılır.</p>'}</div>`]);
    out.push(['dlist', `<div class="card"><h3>Mallar</h3>${list.length ? list.map(([p, r]) => `<div class="item"><div class="row"><span class="prod">${A2[p] ? `<img src="${A2[p]}" alt="" width="28" height="28">` : ''}<b>${P[p].n}</b></span><span class="num"><b>${qtyTxt(p, r.q)}</b><br><span class="small muted">≈${fmt(r.q * price(p))}${r.sale ? ' · ' + qtyTxt(p, r.sale) + ' satışta' : ''}</span></span></div>${r.at.join('')}</div>`).join('') : '<p class="muted small">Depoların boş. Mal üretimle ya da Piyasa › Al ile gelir.</p>'}</div>`]);
    out.push(['chain', chainCard()]);
    return out;
  }
  function viewSell() {
    const out = [], stock = stockPlots();
    if (!stock.length) {
      out.push(['empty', `<div class="card"><h3>Satılacak malın yok</h3><p class="muted small">Depolarında mal biriktiğinde buradan pazara koyarsın. Önce bir binada üretim başlat ya da Al bölümünden mal al.</p><div class="row wrap">${btn('Arsalara git', 'nav', { v: 'plots' })}${btn('Mal al', 'tab', { v: 'market' }, 'ghost')}</div></div>`]);
      const m = mineCard(); if (m) out.push(['mine', m]);
      return out;
    }
    const pl = stock.find(x => x.id === ui.sp) || stock[0]; ui.sp = pl.id;
    const prods = Object.keys(pl.inv).filter(k => pl.inv[k] > 0 && P[k]);
    if (!prods.includes(ui.sk)) { ui.sk = prods[0]; ui.sq = null; }
    const p = ui.sk, have = pl.inv[p];
    if (!(ui.sq > 0) || ui.sq > have) ui.sq = have;
    if (ui.sm === 'c' && !adv()) ui.sm = 1;
    const q = ui.sq, unit = sellUnit(p), gross = q * unit, comm = gross * COMM, ws = wSell(pl, p);
        // İki satış yolu yan yana: toptancı (hemen, ucuz) ve pazar (bekler, pahalı); çubuk boyu eline geçen tutara göre
    const vW = q * ws, vM = (gross - comm), vmx = Math.max(vW, vM, 1);
    const duo = `<div class="sduo"><button type="button" class="sopt" data-a="sellw" data-plot="${pl.id}" data-p="${p}" data-q="${q}"><span class="small muted">Toptancı · hemen</span><b class="num">${fmt(vW)}</b><span class="sbar"><i style="width:${(vW / vmx * 100).toFixed(1)}%"></i></span><span class="small muted">birimi ${fmt1(ws)}</span><span class="sgo">Hemen sat</span></button><button type="button" class="sopt best" data-a="sellList"><span class="small">Pazar · alıcı geldikçe</span><b class="num">${fmt(vM)}</b><span class="sbar"><i style="width:${(vM / vmx * 100).toFixed(1)}%"></i></span><span class="small up">+${fmt(Math.max(0, vM - vW))} fazla</span><span class="sgo">Pazara koy</span></button></div><p class="small muted">Miktarı ve fiyatı aşağıdan değiştirebilirsin.</p>`;
    let h = `<div class="card sell"><div class="row head"><h3>${ic(p, 28)} ${P[p].n} sat</h3>${spark(p)}</div>${duo}<details class="help"><summary>Pazar nasıl işler?</summary><p class="muted small">Diğer şirketler ilanını gördükçe parça parça alır. Toptancıdan daha iyi fiyat alırsın ama para hemen gelmez.</p></details>`;
    h += `<div class="step"><span class="stepn">1</span><label for="sp">Depo</label>${stock.length > 1 ? choose('sp', 'sp', stock.map(x => [x.id, 'Arsa ' + x.id + (x.b ? ' · ' + B[x.b.type].n : '')]), pl.id, {}, 'Depo') : `<span>Arsa ${pl.id} · ${R[pl.region].n}${pl.b ? ' · ' + B[pl.b.type].n : ''}</span>`}</div>`;
    h += `<div class="step"><span class="stepn">2</span><span class="lbl">Ürün</span><div class="chips">${prods.map(k => `<button type="button" data-a="sk" data-v="${k}" class="${k === p ? 'on' : ''}" aria-pressed="${k === p}">${ic(k, 22)}<span>${P[k].n}<br><small>${qtyTxt(k, pl.inv[k])}</small></span></button>`).join('')}</div></div>`;
    h += `<div class="step"><span class="stepn">3</span><label for="sq">Miktar</label><div class="row wrap">${stepper('sq', 'sq', q, Math.max(1, roundStep(have / 10)), 1, Math.max(1, have), [], 'aria-describedby="sqh"')}<span id="sqh" class="small muted">× ${P[p].u} = ${qtyTxt(p, q)} (depoda ${qtyTxt(p, have)})</span></div><div class="seg" role="group" aria-label="Hazır miktar">${[[0.25, '¼'], [0.5, '½'], [1, 'Tümü']].map(([v, l]) => `<button type="button" data-a="sqf" data-v="${v}" class="${q === Math.max(1, Math.ceil(have * v)) ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
    h += `<div class="step"><span class="stepn">4</span><span class="lbl">Fiyat <span class="muted small">· piyasa ${fmt1(price(p) * qPrem(p))} / ${P[p].u}</span></span><div class="opts">${PRICE_OPT.map(([v, n, sub]) => { const u = Math.round(price(p) * qPrem(p) * v * 10) / 10, on = +ui.sm === v || (!ui.sm && v === 1); return `<button type="button" class="opt ${on ? 'on' : ''}" data-a="sm" data-v="${v}" aria-pressed="${on}"><b>${n}</b><span class="num">${fmt1(u)}</span><small>${sub}<br>${longDur(sellMinNew(p, q, u))}</small></button>`; }).join('')}</div>`;
    if (adv()) h += `<div class="row wrap small"><label for="spc">Kendi fiyatım (${sym()})</label><input id="spc" class="price" inputmode="decimal" data-c="spc" value="${ui.sm === 'c' && ui.spc ? +disp(ui.spc).toFixed(2) : ''}" placeholder="${+disp(price(p) * qPrem(p)).toFixed(2)}">${ui.sm === 'c' ? `<span class="small">${speedNote(unit / (price(p) * qPrem(p)))}</span>` : ''}</div>`;
    h += `</div><table class="t"><tr><td>Satış tutarı (${q.toLocaleString('tr-TR')} × ${fmt1(unit)})</td><td>${fmt(gross)}</td></tr><tr><td>Komisyon (%${COMM * 100})</td><td class="down">${fmt(-comm)}</td></tr><tr><th>Eline geçecek</th><th>${fmt(gross - comm)}</th></tr>${(() => { const c = unitCost(pl, p); if (!c) return ''; const k2 = gross - comm - (pl.rented ? gross * RENT : 0) - c * q; return `<tr><td>Kârın (birim maliyet ≈${fmt1(c)}${pl.rented ? ', kira %' + RENT * 100 + ' düşüldü' : ''})</td><td class="${k2 < 0 ? 'down' : 'up'}">${k2 < 0 ? 'zarar ' : 'kâr '}${fmt(Math.abs(k2))}</td></tr>`; })()}<tr><td>Tahmini satış süresi</td><td>${longDur(sellMinNew(p, q, unit))}</td></tr></table>`;
    h += `<div class="row wrap">${btn('Pazara koy', 'sellList')}${btn('Toptancıya hemen sat ' + fmt(q * ws), 'sellw', { plot: pl.id, p, q }, 'ghost')}</div><p class="muted small">Toptancı hemen öder ama birimi ${fmt1(ws)}; pazarda ${fmt1(unit * (1 - COMM))} kalır. Süreler oyun saatidir.</p>`;
    if (AUTO && pl.b && pl.b.type !== 'dukkan' && !lineInputs(pl).has(p)) {
      const r = (pl.b.out || {})[p] || '', fixd = ui.sm === 'c' && ui.spc > 0;
      h += `<div class="autobox"><b class="small">Otomatik satış</b>`;
      if (outAuto(r)) h += `<p class="small">Şu an Arsa ${pl.id}'de çıkan ${P[p].n.toLocaleLowerCase('tr-TR')} birimi <b class="num">${fmt1(outUnit(p, r))}</b> fiyatla ${r.startsWith('fix:') ? 'sabit olarak' : 'piyasaya göre'} kendiliğinden pazara konuyor.</p><div class="row wrap">${outUnit(p, r) !== unit || r.startsWith('fix:') !== fixd ? btn('Seçili fiyata geç (' + fmt1(unit) + ')', 'sellAuto', { plot: pl.id, p }, 'ghost') : ''}${btn('Otomatiği kapat', 'outOff', { plot: pl.id, p }, 'ghost')}</div>`;
      else if (r.startsWith('ship:')) h += `<p class="small muted">Şu an üretim Arsa ${r.slice(5)} deposuna taşınıyor.</p><div class="row wrap">${btn('Bunun yerine bu fiyatla pazara koy', 'sellAuto', { plot: pl.id, p }, 'ghost')}</div>`;
      else h += `<p class="small muted">Her seferinde elle koymak istemezsen, bu depodaki ${P[p].n.toLocaleLowerCase('tr-TR')} ve bundan sonra üretilen, yukarıda seçtiğin fiyatla (birimi ${fmt1(unit)}) kendiliğinden pazara konur.</p><div class="row wrap">${btn('Üretim çıktıkça bu fiyatla koy', 'sellAuto', { plot: pl.id, p }, 'ghost')}</div>`;
      h += `<p class="muted small">${fixd ? 'Kendi fiyatın sabit kalır, piyasa değişse de değişmez.' : 'Hazır seçenekler piyasa fiyatıyla birlikte güncellenir.'}</p></div>`;
    }
    h += `</div>`;
    out.push(['sell', h]);
    const m = mineCard(); if (m) out.push(['mine', m]);
    return out;
  }


  // ---------- Tüccarlar Kulübü: Tüccar unvanından sonra açılır, bowling maçları ----------
  // Üyelik bir kez alınır ve yeni sezona taşınır. Bahisli maç günde CLUB_DAILY kez; antrenman sınırsız ve ücretsiz.
  // Rakiplerin isabet olasılıkları: q1 ilk atışta her lobutu, q2 ikinci atışta kalan her lobutu devirme olasılığı.
  const CLUB_RANK = 2, CLUB_FEE = 2000000, CLUB_DAILY = 3, BOWL_N = 5, STAKES = [100000, 500000, 2000000];
  const BOWL_RIVALS = [{ lvl: 'Kolay', q1: 0.72, q2: 0.5, pay: 1.5 }, { lvl: 'Orta', q1: 0.8, q2: 0.62, pay: 2 }, { lvl: 'Zor', q1: 0.87, q2: 0.74, pay: 2 }];
  // Kazandıkça rakipler ciddileşir (üst üste galibiyet başına isabet +%2,5, en çok +%10); günlük kulüp kazancı net değerin %1'iyle sınırlı
  const clubCap = () => Math.max(1e6, netWorth() * 0.01);
  const club = () => { ensureComp(); if (!s.comp.club) s.comp.club = { member: false, day: -1, n: 0, played: 0, won: 0, best: 0, streak: 0 }; const c = s.comp.club, d = Math.floor(s.t / 1440); if (c.day !== d) { c.day = d; c.n = 0; c.gain = 0; } return c; };
  const clubOpen = () => club().member || rankNow() >= CLUB_RANK;
  const binom = (n, q) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < q) k++; return k; };
  function rivalFrames(q1, q2) {
    const out = [];
    for (let f = 0; f < BOWL_N; f++) {
      const a = binom(10, q1);
      if (f < BOWL_N - 1) { out.push(a === 10 ? [10] : [a, binom(10 - a, q2)]); continue; }
      if (a === 10) { const b = binom(10, q1); out.push([10, b, b === 10 ? binom(10, q1) : binom(10 - b, q2)]); }
      else { const b = binom(10 - a, q2); out.push(a + b === 10 ? [a, b, binom(10, q1)] : [a, b]); }
    }
    return out;
  }
  const lastF = i => i === BOWL_N - 1;
  function frameDone(fr, i) {
    if (!lastF(i)) return fr[0] === 10 || fr.length === 2;
    return fr.length === 3 || (fr.length === 2 && fr[0] + fr[1] < 10);
  }
  // Birikimli skor: atış eksikse o frame'in skoru henüz hesaplanamaz (null)
  function bowlScore(frames) {
    const rolls = frames.flat(), out = []; let ri = 0, tot = 0;
    for (let i = 0; i < frames.length; i++) {
      const fr = frames[i]; let v = null;
      if (lastF(i)) v = frameDone(fr, i) ? fr.reduce((a, b) => a + b, 0) : null;
      else if (fr[0] === 10) v = rolls.length > ri + 2 ? 10 + rolls[ri + 1] + rolls[ri + 2] : null;
      else if (fr.length === 2) v = fr[0] + fr[1] === 10 ? (rolls.length > ri + 2 ? 10 + rolls[ri + 2] : null) : fr[0] + fr[1];
      ri += fr.length;
      if (v == null) { out.push(null); for (let j = i + 1; j < frames.length; j++) out.push(null); break; }
      tot += v; out.push(tot);
    }
    return out;
  }
  const bowlTotal = fr => { const sc = bowlScore(fr); return sc.length ? sc[sc.length - 1] || 0 : 0; };
  // Atış işaretleri: X strike, / spare, - hiç
  function marks(fr) {
    let full = true, prev = 0;
    return fr.map(v => {
      if (full && v === 10) return 'X';
      if (!full && prev + v === 10) { full = true; return '/'; }
      if (full) { full = false; prev = v; } else full = true;
      return v ? String(v) : '-';
    }).join(' ');
  }
  function bowlStart(rv, stake) {
    const up = Math.min(0.1, 0.025 * (club().streak || 0)), r = rv == null ? null : { ...BOWL_RIVALS[rv], n: s.comp.npc[rv % s.comp.npc.length].n };
    if (r) { r.q1 = Math.min(0.95, r.q1 + up); r.q2 = Math.min(0.9, r.q2 + up); }
    ui.bowl = { rv: r, stake, me: [], them: r ? rivalFrames(r.q1, r.q2) : [], standing: 'all', done: false, res: null };
  }
  // Pistten gelen atış sonucu: frame'e işle, lobutları yeniden diz ya da kalanları bırak
  function bowlRoll(n, standing) {
    const b = ui.bowl; if (!b || b.done) return;
    let i = b.me.length - 1;
    if (i < 0 || frameDone(b.me[i], i)) { b.me.push([]); i++; }
    const fr = b.me[i]; fr.push(n);
    const k = fr.length, lst = lastF(i);
    const mk = marks(fr).split(' ').pop(), msg = mk === 'X' ? 'Strike!' : mk === '/' ? 'Spare!' : n ? n + ' lobut' : 'Iska';
    toast(msg);
    if (frameDone(fr, i)) b.standing = 'all';
    else if (lst && k === 1) b.standing = n === 10 ? 'all' : standing;
    else if (lst && k === 2) b.standing = fr[0] === 10 ? (n === 10 ? 'all' : standing) : 'all';
    else b.standing = standing;
    if (b.me.length === BOWL_N && frameDone(b.me[BOWL_N - 1], BOWL_N - 1)) bowlEnd();
  }
  function bowlEnd() {
    const b = ui.bowl, c = club(), me = bowlTotal(b.me); b.done = true;
    c.best = Math.max(c.best || 0, me);
    if (!b.rv) { b.res = 'p'; return; }
    const them = bowlTotal(b.them); c.played++;
    if (me > them) { b.res = 'w'; c.won++; c.streak = (c.streak || 0) + 1; const prof = Math.min(b.stake * (b.rv.pay - 1), Math.max(0, clubCap() - (c.gain || 0))); c.gain = (c.gain || 0) + prof; b.paid = b.stake + prof; finInc('Kulüp ödülü', b.paid); news('Kulüpte galibiyet', `Bowling maçında ${esc(b.rv.n)} karşısında ${me}-${them} kazandın. Kasana ${fmt(b.paid)} girdi.`); }
    else if (me === them) { b.res = 'd'; finInc('Kulüp ödülü', b.stake); }
    else { b.res = 'l'; c.streak = 0; }
  }
  function bowlTable(b) {
    const reveal = b.done ? BOWL_N : b.me.filter((f, i) => frameDone(f, i)).length;
    const row = (name, fr, n) => { const sc = bowlScore(fr.slice(0, n)); return `<tr><th>${esc(name)}</th>${Array.from({ length: BOWL_N }, (_, i) => `<td><span class="mk">${fr[i] && i < n ? marks(fr[i]) : '&nbsp;'}</span><b class="num">${sc[i] != null && i < n ? sc[i] : '&nbsp;'}</b></td>`).join('')}<td class="tot num">${n ? (sc.filter(x => x != null).pop() || 0) : 0}</td></tr>`; };
    return `<div class="scroll"><table class="t bowltab"><tr><th></th>${Array.from({ length: BOWL_N }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>Toplam</th></tr>${row('Sen', b.me, b.me.length)}${b.rv ? row(b.rv.n, b.them, reveal) : ''}</table></div>`;
  }
  function viewClub() {
    const c = club(), out = [], r = RANKS[CLUB_RANK];
    if (!c.member) {
      const ok = rankNow() >= CLUB_RANK, nw = netWorth();
      out.push(['cl0', `<div class="card"><h3>Tüccarlar Kulübü</h3><p>Kasabanın varlıklı tüccarları akşamları kulüpte buluşur. Cilalı ahşap pistte bowling oynar, rakiplerine meydan okurlar.</p><div class="tiles">${[['🎳', 'Bowling maçı', `Kolay, orta, zor rakip · ${BOWL_N} frame`], ['💰', 'Bahisli maç', `Kazanan ortadaki parayı alır · günde ${CLUB_DAILY}`], ['🎯', 'Antrenman', 'Ücretsiz · kulüp rekoru'], ['🔁', 'Kalıcı üyelik', 'Yeni sezona taşınır']].map(([e, t, d]) => `<div class="tile"><span class="te" aria-hidden="true">${e}</span><b>${t}</b><span class="small muted">${d}</span></div>`).join('')}</div>${ok ? `<div class="row"><span>Üyelik ücreti <b class="num">${fmt(CLUB_FEE)}</b></span>${btn('Üye ol', 'clubJoin')}</div>` : `<p class="small"><b>Kilitli:</b> ${r.n} unvanı gerekiyor (net değer ${fmt(r.at)}).</p><div class="bar" role="progressbar" aria-label="Kulübe ilerleme" aria-valuenow="${Math.round(Math.min(1, nw / r.at) * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(Math.min(1, nw / r.at) * 100).toFixed(1)}%"></i></div><p class="small muted num">${fmt(nw)} / ${fmt(r.at)}</p>`}<div class="demo-open"><p class="small muted">Demo sürümü: unvan beklemeden ücretsiz açıp deneyebilirsin.</p>${btn('Demo için kulübü aç', 'clubDemo', {}, 'ghost')}</div></div>`]);
      return out;
    }
    const b = ui.bowl;
    if (b) {
      const head = b.rv ? `${esc(b.rv.n)} ile maç · bahis ${fmt(b.stake)}` : 'Antrenman';
      if (b.done) { out.push(['bs', `<div class="card"><div class="row head"><h3>${head}</h3></div>${bowlTable(b)}${bowlResult(b)}</div>`]); return out; }
      // Maç sırasında pist tam ekran açılır; üstteki skor şeridi mountBowl içinde güncellenir ki tuval yeniden kurulmasın
      out.push(['lane', `<div class="bowlfs" role="dialog" aria-modal="true" aria-label="${head}"><div class="bfs-top"></div><div class="lanebox"><canvas id="bowlCv" aria-label="Bowling pisti. Topu parmağınla yukarı kaydırarak at; kaydırırken yolu kıvırırsan top falso alır."></canvas></div></div>`]);
      return out;
    }
    const left = CLUB_DAILY - c.n, st = ui.stake || STAKES[0];
    out.push(['cl1', `<div class="card"><div class="row head"><h3>Bowling maçı</h3><span class="small muted">bugün ${left} / ${CLUB_DAILY} maç hakkı</span></div><p class="small muted">${BOWL_N} frame oynanır. Kazanırsan Kolay rakipte bahsin 1,5 katını, Orta ve Zor rakipte iki katını alırsın; berabere kalırsan bahsin geri döner. Kazandıkça rakipler ciddileşir. Günlük kulüp kazancı en çok ${fmt(clubCap())}.</p><div class="row small"><span>Bahis</span><div class="seg" role="group" aria-label="Bahis">${STAKES.map(v => `<button type="button" data-a="stake" data-v="${v}" class="${st === v ? 'on' : ''}" aria-pressed="${st === v}">${fmt(v)}</button>`).join('')}</div></div>${BOWL_RIVALS.map((x, i) => `<div class="row"><span><b>${esc(s.comp.npc[i % s.comp.npc.length].n)}</b><br><span class="small muted">${x.lvl} rakip · kazanınca ${String(x.pay).replace('.', ',')}×</span></span>${left > 0 && s.money >= st ? btn('Meydan oku', 'bowlGo', { v: i }) : `<span class="small muted">${left > 0 ? 'Kasa yetmiyor' : 'Yarın'}</span>`}</div>`).join('')}</div>`]);
    out.push(['cl2', `<div class="card"><div class="row head"><h3>Antrenman</h3>${btn('Pisti aç', 'bowlGo', { v: 'p' }, 'ghost')}</div><p class="small muted">Para yok, sınır yok. Topu yukarı kaydırarak at; hızlı kaydırırsan top hızlı gider, kaydırırken yolu kıvırırsan top sona doğru kıvrılır.</p></div>`]);
    out.push(['cl3', `<div class="card"><h3>Kulüp karnesi</h3><table class="t"><tr><td>Bahisli maç</td><td class="num">${c.played}</td></tr><tr><td>Galibiyet</td><td class="num">${c.won}${c.streak > 1 ? ` <span class="small up">(${c.streak} üst üste)</span>` : ''}</td></tr><tr><td>En yüksek skorun</td><td class="num">${c.best || '—'} / ${BOWL_N * 30}</td></tr></table></div>`]);
    return out;
  }
  function bowlResult(b) {
    const me = bowlTotal(b.me);
    const t = b.res === 'p' ? `Skorun <b class="num">${me}</b>.` : b.res === 'w' ? `<span class="up">Kazandın!</span> ${fmt(b.paid || b.stake * 2)} kasaya girdi.` : b.res === 'd' ? 'Berabere. Bahsin geri döndü.' : `<span class="down">Kaybettin.</span> ${fmt(b.stake)} bahis gitti.`;
    return `<p>${t}</p><div class="row">${btn('Kulübe dön', 'bowlBack', {}, 'ghost')}${b.rv ? '' : btn('Bir daha', 'bowlGo', { v: 'p' })}</div>`;
  }
  const bowlTop = b => `<div class="bfs-head"><b>${b.rv ? esc(b.rv.n) + ' · bahis ' + fmt(b.stake) : 'Antrenman'}</b>${btn('Bırak', 'bowlQuit', {}, 'ghost')}</div>${bowlTable(b)}`;
  function fitBowl() {
    const cv = main.querySelector('#bowlCv'), box = cv && cv.parentElement; if (!box) return;
    const r = box.getBoundingClientRect(), w = Math.max(160, Math.min(r.width - 8, (r.height - 8) * 268 / 640));
    cv.style.width = Math.floor(w) + 'px';
  }
  function mountBowl() {
    const top = main.querySelector('.bfs-top');
    if (top && ui.bowl) { const h = bowlTop(ui.bowl); if (top._h !== h) { top.innerHTML = h; top._h = h; fitBowl(); } }
    const cv = main.querySelector('#bowlCv'); if (!cv || cv._bw || !window.TezgahBowling) return;
    fitBowl();
    const bw = cv._bw = window.TezgahBowling.mount(cv, {
      onRoll(n, standing) {
        bw.setEnabled(false); bowlRoll(n, standing); render();
        setTimeout(() => { if (bw.dead || !ui.bowl || ui.bowl.done) return; bw.setPins(ui.bowl.standing); bw.setEnabled(true); }, 900);
      },
    });
    bw.setPins(ui.bowl.standing);
  }

  const VIEWS = { depo: viewDepo, club: viewClub, sell: () => [...viewSell(), ...(s.plots.some(pl => pl.b) ? viewDepo().map(([k, h]) => ['d_' + k, h]) : [])], bank: () => viewCompany().filter(x => x[0] === 'loan' || x[0] === 'tax'), company: () => viewCompany().filter(x => x[0] !== 'loan' && x[0] !== 'tax'), compete: viewCompete, invest: viewInvest, crew: viewCrew, plots: viewPlots, market: viewMarket, auction: viewAuction, news: viewNews, report: viewReport };
  const TABS = [['plots', 'Arsalar'], ['market', 'Pazar'], ['company', 'Şirket'], ['crew', 'İşçiler'], ['invest', 'Yatırım'], ['auction', 'Artırma'], ['compete', 'Rekabet'], ['news', 'Gazete'], ['report', 'Rapor']];
  let root, main, hud, nav, sheet;

  function paint(container, sections) {
    const old = new Map([...container.children].map(el => [el.dataset.k, el]));
    let prev = null;
    for (const [k, h] of sections) {
      let el = old.get(k);
      if (!el) { el = document.createElement('section'); el.dataset.k = k; }
      old.delete(k);
      const ae = document.activeElement;
      if (el._h !== h && !(ae && el.contains(ae) && /INPUT|SELECT/.test(ae.tagName))) { el.innerHTML = h; el._h = h; }
      const want = prev ? prev.nextSibling : container.firstChild;
      if (want !== el) container.insertBefore(el, want);
      prev = el;
    }
    old.forEach(el => el.remove());
  }

  // Telefonda hız düğmeleri kasa ile aynı satırda: durdur/devam ve hız (1× → 2× → 4×)
  const spd2 = () => { if (s.speed) ui.lastSp = s.speed; const ls = ui.lastSp || 1, nx = { 1: 2, 2: 4, 4: 1 }[ls] || 1;
    return `<div class="spd2" role="group" aria-label="Oyun hızı"><button type="button" class="${s.speed ? '' : 'on'}" data-a="speed" data-v="${s.speed ? 0 : ls}" aria-label="${s.speed ? 'Durdur' : 'Devam et'}">${s.speed ? '❚❚' : '▶'}</button><button type="button" data-a="speed" data-v="${nx}" aria-label="Hız ${ls}×; dokununca ${nx}×">${ls}×</button></div>`; };
  function rankBar() {
    const r = RANKS[rankNow()], nx = RANKS[rankNow() + 1], nw = netWorth();
    ensureComp(); const sp = `<span class="muted"> · Sezon ${s.comp.season}, ${board().findIndex(x => x.me) + 1}. sıra</span>`;
    if (!nx) return `<div class="rank"><div class="row small"><b>${r.n}</b><span class="muted">en üst unvan${sp}</span></div></div>`;
    const f = Math.max(0, Math.min(1, (nw - r.at) / (nx.at - r.at)));
    return `<div class="rank"><div class="row small"><span><b>${r.n}</b> <span class="muted">→ ${nx.n}</span>${sp}</span><span class="num muted">${fmt(nw)} / ${fmt(nx.at)}</span></div><div class="bar" role="progressbar" aria-label="Sonraki unvana ilerleme" aria-valuenow="${Math.round(f * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(f * 100).toFixed(1)}%"></i></div></div>`;
  }
  function render() {
    if (ui.tab === 'depo') ui.tab = 'sell';
    checkUnlocks(); if (!tabOpen(ui.tab)) ui.tab = 'plots';
    if (!s.speed) checkGoals();
    if (ui.confirm && ui.confirm.tab !== ui.tab) ui.confirm = null;  // başka sekmeye geçince açık onay kapanır
    const bids = s.auctions.filter(a => a.bidder === 'me').reduce((a, x) => a + x.bid, 0);
    paint(hud, [
      ['top', `<div class="logo">${WHEAT}<span class="brand">Tezgâh</span>${WHEAT}</div>`],
      ['cash', `<div class="pills">${menuBtn()}<div class="pill cashpill"><svg class="pic" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><g fill="#c9922e" stroke="#7a5418" stroke-width="1"><ellipse cx="9" cy="17" rx="6" ry="2.4"/><ellipse cx="9" cy="14" rx="6" ry="2.4"/><ellipse cx="15" cy="11" rx="6" ry="2.4"/><ellipse cx="15" cy="8" rx="6" ry="2.4"/></g></svg><div class="cash ${s.money < 0 ? 'down' : ''}">${Math.abs(s.money) < (innerWidth < 400 ? 1e8 : 1e9) ? fmtFull(s.money) : innerWidth < 400 && Math.abs(s.money) < 1e9 ? (s.money < 0 ? '−' : '') + sym() + Math.round(Math.abs(disp(s.money)) / 1e6).toLocaleString('tr-TR') + ' mn' : fmt(s.money)}${(() => { if (s.nwDay == null) s.nwDay = netWorth(); const iv = s.invDay || 0, d = netWorth() - s.nwDay + iv / 2; return `<span class="today ${d < 0 ? 'down' : 'up'}" title="Bugün net değerdeki değişim; bina ve makine yatırımı zarar sayılmaz${iv ? ' (bugünkü yatırım ' + fmt(iv) + ')' : ''}">bugün ${d < 0 ? '▼' : '▲'} ${fmtFull(Math.abs(d))}</span>`; })()}${bids ? `<span class="today muted">teminatta ${fmt(bids)}</span>` : ''}${s.money < 0 ? `<span class="today down" title="Kasa eksideyken üretim bu sınıra kadar sürer; borca günlük faiz işler">ek hesap sınırı ${fmt(overdraft())}</span>` : ''}${taxEst() > 0 ? `<span class="today muted" title="Çeyrek sonunda ödenecek tahmini kurumlar vergisi">vergi payı ≈ ${fmt(taxEst())}</span>` : ''}</div></div><div class="pill daypill"><svg class="pic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/></svg><span><b>${Math.floor(s.t / 1440) + 1}. Gün</b><small>${curSeason().n} · ${String(Math.floor(s.t / 60) % 24).padStart(2, '0')}:00</small></span></div>${spd2()}</div>`],
      ['rank', `<div class="rankrow"><div class="speed" role="group" aria-label="Oyun hızı">${[[0, '❚❚'], [1, '1×'], [2, '2×'], [4, '4×']].map(([v, l]) => `<button type="button" data-a="speed" data-v="${v}" class="${s.speed === v ? 'on' : ''}" aria-label="${v ? 'Hız ' + v + '×' : 'Durdur'}" aria-pressed="${s.speed === v}">${l}</button>`).join('')}</div>${rankBar()}</div>`],
    ]);
    const sub = subTabs();
    const w0 = main.querySelector('.world'), sx = w0 ? w0.scrollLeft : null;
    main.dataset.tab = ui.tab; main.classList.toggle('worldmode', ui.tab === 'plots' && worldOk());
    paint(main, [['hero', heroBanner(ui.tab)], ...(tutOn() && ui.tab !== 'plots' ? [['tut', tutCard()]] : []), ...(sub ? [['sub', sub]] : []), ...VIEWS[ui.tab]()]);
    const w1 = main.querySelector('.world');
    if (w1) {
      if (sx != null && !ui.wcenter) w1.scrollLeft = sx;
      else { const el = w1.querySelector('.wplot.on') || w1.querySelector('.wplot'); if (el) w1.scrollLeft = el.offsetLeft - w1.clientWidth / 2; ui.wcenter = false; }
    }
    if (ui.tab === 'club') mountBowl();
    document.body.classList.toggle('bowling', !!(ui.tab === 'club' && ui.bowl && !ui.bowl.done));
    paint(nav, [['n', navBar()]]);
    const qpl = !ui.confirm && ui.tab === 'plots' && worldOk() && !wide() && plot(ui.sheetPlot);
    // Hızlı panelin kabı (section) arsa değişmedikçe aynı kalır: içerik her güncellendiğinde açılış animasyonu yeniden oynamasın
    if (ui.confirm) ui.menu = false;
    paint(sheet, ui.confirm ? [['c', confirmSheet()]] : ui.menu ? [['m', menuSheet()]] : qpl ? [['q' + qpl.id, quickPanel(qpl)]] : []);
    for (const el of sheet.children) el.classList.toggle('qsheet', el.dataset.k[0] === 'q');
    document.body.classList.toggle('menuopen', !!ui.menu);
    if (ui.confirm && !sheet.contains(document.activeElement)) { const b = sheet.querySelector('.btn'); if (b) b.focus(); }
    if (ui.tab === 'plots' && pixiMap() && !worldOk()) window.TezgahMap.update(main.querySelector('[data-pixi]'), mapModel(), focusFromMap);
    [...main.querySelectorAll('[data-prog]'), ...sheet.querySelectorAll('[data-prog]')].forEach(el => { const [id, i] = el.dataset.prog.split(':'); const pl = plot(+id), ln = pl && pl.b && pl.b.lines[+i]; el.style.width = ln && ln.busy ? Math.min(100, ln.prog / P[ln.r].t * 100) + '%' : '0%'; });
  }

  function focusCard() {
    if (!ui.focusPlot) return;
    const el = main.querySelector(`section[data-k="p${ui.focusPlot}"]`); ui.focusPlot = null;
    if (el) { el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200); }
  }
  function start() {
    root = document.getElementById('app');
    root.innerHTML = '<header id="hud"></header><main id="main"></main><nav id="nav" aria-label="Ana gezinme"></nav><div id="sheet"></div><div id="toast" role="status" hidden></div>';
    nav = document.getElementById('nav'); sheet = document.getElementById('sheet');
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && (ui.confirm || ui.menu)) { ui.confirm = null; ui.menu = false; render(); } });
    hud = document.getElementById('hud'); main = document.getElementById('main');
    if (load()) catchUp(Date.now() - (s.savedAt || Date.now())); else newGame();
    if (!plot(ui.dest)) ui.dest = s.plots[0].id;
    // Arka plandayken tarayıcı zamanlayıcıları yavaşlatır ya da durdurur; bu yüzden gizlenince
    // adımlamayı bırakıp kaydeder, geri gelince geçen süreyi telafi eder.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { hiddenAt = Date.now(); save(); }
      else if (hiddenAt) { const ms = Date.now() - hiddenAt; hiddenAt = 0; catchUp(ms); render(); }
    });
    window.addEventListener('resize', fitBowl);
    // Geri tuşu (Android ve tarayıcı) her ekranda aynı çalışır: önce açık pencereyi kapatır, sonra önceki sekmeye döner;
    // ana sekmede "bir kez daha bas" der, ikinci basışta uygulamadan çıkılır. Ticarium'da geri tuşu kimi ekranda hiçbir şey
    // yapmıyor, kimi ekranda oyunu kapatıyordu.
    let backArmed = false;
    try { history.replaceState({ r: 1 }, ''); history.pushState({ t: ui.tab }, ''); } catch (e) { /* geçmiş yoksa geri tuşu varsayılan çalışır */ }
    window.addEventListener('popstate', e => {
      const st = e.state || {};
      if (ui.confirm || ui.menu) { ui.confirm = null; ui.menu = false; history.pushState({ t: ui.tab }, ''); }
      else if (ui.bowl) { A.bowlQuit({}); history.pushState({ t: ui.tab }, ''); } // tam ekran maç: bahis varsa önce sorar
      else if (st.r) {
        if (ui.tab !== 'plots') { A.tab({ v: 'plots' }); history.pushState({ t: 'plots' }, ''); backArmed = false; }
        // Geçmişin başında kalınır: Android'de ikinci basış uygulamayı kapatır. Basılmazsa 2,5 sn sonra korunma geri gelir.
        else if (!backArmed) { backArmed = true; save(); toast('Çıkmak için bir kez daha geri bas'); setTimeout(() => { backArmed = false; try { history.pushState({ t: ui.tab }, ''); } catch (e) { /* */ } }, 2500); }
      } else if (st.t) A.tab({ v: st.t });
      render();
    });
    const pushTab = before => { if (ui.tab !== before) try { history.pushState({ t: ui.tab }, ''); } catch (e) { /* */ } };
    root.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || !A[el.dataset.a]) return; const t0 = ui.tab; if (el.dataset.mc) ui.menu = false; A[el.dataset.a](el.dataset); pushTab(t0); render(); focusCard(); });
    root.addEventListener('keydown', e => { const el = e.target.closest('g[data-a]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A[el.dataset.a](el.dataset); render(); focusCard(); } });
    root.addEventListener('input', e => {
      const el = e.target; if (el.dataset.c !== 'price') return;
      const pl = plot(+el.dataset.plot), p = el.dataset.p, v = parseFloat(el.value.replace(',', '.')) * rate(s.cur), out = root.querySelector(`[data-pv="${pl.id}:${p}"]`);
      if (out && v > 0) out.innerHTML = pvTxt(pl, p, v);
    });
    root.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (!el || !C[el.dataset.c]) return; C[el.dataset.c](el); el.blur(); render(); });
    setInterval(() => { if (document.hidden) return; if (s.speed > 0) step(3.75 * s.speed); render(); }, 250);
    window.addEventListener('pagehide', save);
    setInterval(save, 8000);
    render();
  }

  window.__tezgah = { get state() { return s; }, get ui() { return ui; }, away(ms) { catchUp(ms); render(); }, advance(min) { for (let i = 0; i < min; i += 5) step(5); render(); }, reset() { newGame(); render(); },
    // Denge testleri için: oyun içi eylemler ve tablolar (bot simülasyonu)
    dbg: { autoOn() { AUTO = true; }, A, C, B, P, R, MACH, route, regPos, plotPos, RANKS, netWorth, price, step, compDay, endSeason, loanLimit, loanDebt, depth, curSeason, taxBase, wSell, openR } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
