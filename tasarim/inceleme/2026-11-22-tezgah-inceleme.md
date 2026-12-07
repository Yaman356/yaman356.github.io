# Tezgâh demosu: oyuncu incelemesi (22 Kasım 2026)

Oynayan: oyun-inceleyicisi. Ortam: Playwright, Chromium, 412×900, deviceScaleFactor 2, `demo/index.html`, sıfır kayıtla başlandı. 12 oyun günü oynandı (1. gün 08:00 → 12. gün 17:00). Zaman çoğunlukla duraklatılıp `__tezgah.advance()` ile 4'er saatlik dilimlerle ilerletildi; her dilimde bir "oturum" açılıp elle satış, sözleşme ve artırma yapıldı. Son bölümde 4× hızda gerçek zamanlı oynandı ve kapalıyken geçen süre denendi. Ekran görüntüleri: `2026-11-22/`.

## 1. Özet

**Puan: 6/10.** İlk 10 dakika çok iyi: rehber tek tek yönlendiriyor, ilk tarla 2–3 günde kendini ödüyor, sözleşmeler de kasaya düzenli para akıtıyor. Harita ve çizimler güzel. 3. günden sonra oyun, depo dolmadan elle satış yapmaya dönüşüyor. 3. seviye tarlanın deposu 1× hızda yaklaşık 35 gerçek saniyede doluyor. Rakipler büyümediği için 2. günden itibaren sıralamada tek başıma 1. oldum. Ayrıca bazı tahmin metinleri (sözleşme kârı, "Sen yokken" özeti, "bugün" göstergesi) oyuncuya yanlış sinyal veriyor.

## 2. Oynanan akış

1. Açılış ([01-acilis.png](2026-11-22/01-acilis.png)): ₺2.500.000 kasa, rehber adım 1/7. Arsa 1 (Kırsal, kiralık) için dört bina seçeneği var. Tarla "En hızlı geri dönüş" etiketli: "Süt ile günde ≈ ₺664.002 · 3 günde kendini öder".
2. Tarla kurdum (₺1,6 mn). "Arsana bir bina kur" hedefi +₺200.000 verdi. Süt seçtim: parti 1.500 L, 30 dakikada bir, parti gideri ₺15.600 ([02-tarla-sut.png](2026-11-22/02-tarla-sut.png)).
3. Üç saat sonra depoda 9.000 L süt vardı (90/200). Yarısını toptancıya sattım: +₺85.672, kâr ₺38.872. Kalanı "Kârlı sat" ile pazara koydum: birimi ₺2.590, tahmini süre ~3,8 sa ([03-pazarda-sat.png](2026-11-22/03-pazarda-sat.png)).
4. Şirket sekmesinde Çınar Ticaret'in buğday sözleşmesini kabul ettim: 18 ton Merkez'e, birimi ₺1.886, kart "+₺30.870" diyordu. Buğday üretmediğim için oyun uyardı, "Yine de kabul et" dedim. Piyasadan 180 birim buğday aldım: önce iki ilan (50 + 30), kalanı toptancıdan 100 birim. Toplam ₺322.072 ödedim ([04-piyasa-al.png](2026-11-22/04-piyasa-al.png)).
5. Depo sekmesinde mal "Sözleşmeye ayrıldı" diye görünüyordu. "Ürünü yolla" ile hemen teslim ettim: +₺325.944 (taşıma ₺13.500 düşülmüş) ([05-depo-sozlesme.png](2026-11-22/05-depo-sozlesme.png)). **Gerçek kârım ≈ ₺3.900 oldu.**
6. İşçiler sekmesinden Usta Emre'yi işe aldım: parti süresi %10 kısalıyor, günde ₺26.293. 8. günde 3 yıldıza çıktı (%15, günde ₺34.707).
7. 2.–8. günler: her 4 saatte sütü pazara koydum ya da toptancıya sattım. Her sabah gelen süt sözleşmelerini kabul edip depodan yolladım. Bereketli Gıda ve Sarıkız Süt her gün 1–3 süt siparişi verdi (130–380 birim, piyasanın %3–14 üstünde). 12. güne kadar 18 sözleşme tamamlandı, hiç ceza yemedim, güvenilirlik 100 oldu.
8. 5. gün tarlayı 2. seviyeye çıkardım (₺1,6 mn), 7. gün 3. seviyeye (₺3,2 mn). Parti 3.000 L oldu, 26 dakikada bir, günde ~165.600 L. Depo 600 birim.
9. 5. gün gazetede "Kırsal'da zirai don" haberi çıktı (verim −%40, 2 gün). Aynı dönemde süt %8–10 ucuzladı. 6. gün sonunda kartta "Tahmini günlük kâr ₺16.976" yazıyordu; 8. gün yeniden ₺1,3 mn'a çıktı.
10. Arsa artırmaları: 2., 5. ve 8. günlerde teklif verdim, her seferinde bir NPC bir saat içinde teklifimi geçti. 9. gün saatte bir yeniden teklif vererek (yaklaşık 10 tur) Dağ arsasını ₺1,80 mn'a aldım. Rehber bununla bitti (7/7).
11. 11. gün Dağ arsasına maden kurdum (₺4,5 mn) ve demir cevheri seçtim: parti 25 ton, saatte bir, günde ~600 ton. Kartta "Tahmini günlük kâr ₺1,49 mn" yazıyordu ([10-maden-arsa2.png](2026-11-22/10-maden-arsa2.png)).
12. 12. gün 4× hızda gerçek zamanlı oynadım ([11-harita-4x.png](2026-11-22/11-harita-4x.png)). Oyunu kapatıp yaklaşık 36 saniye sonra açtığımda "Sen yokken 9 saat 2 dakika geçti" kartı çıktı. İki depo da doluydu ve kart "Net −₺167.202" gösteriyordu ([12-sen-yokken.png](2026-11-22/12-sen-yokken.png)).
13. Finans → Rapor ve Kredi/vergi ekranlarına baktım ([08-finans-rapor.png](2026-11-22/08-finans-rapor.png)), Rekabet → Sezon ekranında sıralamaya baktım ([07-rekabet-gun7.png](2026-11-22/07-rekabet-gun7.png)).

**Gün sonu tablosu** (23:00, oyundan okunan değerler):

| Gün | Kasa | Net değer | Sıra | Not |
|---|---|---|---|---|
| 1 | ₺1.380.231 | ₺2,34 mn | 10/12 | tarla, ilk satış, buğday sözleşmesi |
| 2 | ₺2.532.180 | ₺3,47 mn | 1 | haftalık görev ödülleri 2×₺150.000 |
| 3 | ₺3.274.940 | ₺4,19 mn | 1 | |
| 4 | ₺3.956.711 | ₺5,01 mn | 1 | "Süt Kralı" unvanı |
| 5 | ₺3.526.916 | ₺5,14 mn | 1 | tarla 2. seviye (₺1,6 mn) |
| 6 | ₺3.763.498 | ₺5,47 mn | 1 | zirai don, süt ucuz |
| 7 | ₺1.007.418 | ₺4,36 mn | 1 | tarla 3. seviye (₺3,2 mn) |
| 8 | ₺2.814.890 | ₺6,07 mn | 1 | günlük net +₺1,83 mn (rapor) |
| 9 | ₺3.205.229 | ₺8,2 mn | 1 | Dağ arsası ₺1,80 mn |
| 10 | ₺4.541.263 | ₺9,47 mn | 1 | |
| 11 | ₺2.038.372 | ₺10,48 mn | 1 | maden ₺4,5 mn |
| 12 (17:00) | ₺1.949.469 | ₺12,6 mn | 1 | 2. sıradaki rakip ₺6,23 mn |

## 3. Eğlence

- **Beni oyunda tutan şeyler:** İlk tarlanın hızlı geri dönmesi. Sözleşme gelip "Ürünü yolla" ile tek dokunuşta yüzbinlerin kasaya girmesi. Gazetedeki don, festival ve yol bakımı olayları. "Süt Kralı" unvanı. Seviye atlayınca partinin iki katına çıkması. Haritada binanın belirmesi tatmin edici.
- **Sıkıldığım yerler:** 3. günden sonra her oturum aynı: sözleşmeyi kabul et, yolla, kalanı toptancıya sat. 3. seviye tarlada depo 1× hızda ~35 gerçek saniyede doluyor. Otomatik satış kapalı olduğu için oyun bir tıklama koşusuna dönüyor, kısa ara verince de depo dolup üretim duruyor.
- **Artırmalar sinir bozucu:** NPC her teklifimi bir saat içinde geçti. Arsayı almak için saat başı geri dönmem gerekti. Bu yüzden rehberin son adımı ("Büyümeyi planla") benim için 9. güne kadar açık kaldı.
- **Rekabet heyecansız:** 2. günden sonra hep 1. sıradaydım. 12. gün net değerim 2. sıradakinin iki katıydı.

## 4. Anlaşılırlık

- **"bugün ▼" göstergesi ilk gün kırmızı.** Tarla kurunca "bugün ▼ ₺800.000" yazıyor, çünkü bina net değere yarı değeriyle giriyor. Yeni oyuncu doğru hamleyi yaptığı anda zarar ettiğini sanıyor. Aynısı seviye yükseltme ve maden kurulumunda da oluyor (7. gün net değer 5,47 → 4,36 mn).
- **Birim karışıklığı:** Tarla kartında "Parti 10 birim" yazıyor ama hat satırında "Parti 1.500 L" yazıyor; bölge ve mevsim bonusuyla 15 birim oluyor. 3. seviyede de "Parti 20 birim" ile "3.000 L" (30 birim) çelişiyor. "Depo 90/200" ile "9.000 L" arasındaki bağ da ilk bakışta anlaşılmıyor.
- **Sözleşme kartı kârı abartıyor:** "Pazardan alıp teslim edersen +₺30.870" yazıyordu, gerçek kâr ≈ ₺3.900 çıktı (bkz. Hatalar 3).
- **"Sen yokken" kartı zarar gösteriyor:** "Net −₺167.202" yazıyor, oysa depoda ~₺1,1 mn'lık süt ve dolu bir maden deposu birikmişti. Aynı anda üstte "bugün ▲ ₺2.034.523" yazıyor, iki gösterge çelişiyor. Kart ayrıca haritanın altında kalıyor; 412×900 ekranda kaydırmadan görünmüyor.
- **3. hedefe Basit görünümde ulaşılamıyor:** Rehber bitince "Sıradaki hedef 3/7: Bir ürüne otomatik fiyat kuralı koy" çıkıyor. Bu kural yalnızca dükkânda ve Gelişmiş görünümde var, ekranda da bunu söyleyen bir ipucu yok.
- **Haritadaki bölge önerileri tutarsız:** Dağ etiketi zamanla "Tarla ≈ ₺441 bin" → "Maden ≈ ₺1,37 mn" → "Dükkân ≈ ₺237 bin" → "Tarla ≈ ₺319 bin" oldu. Neyi önerdiği belli değil.
- Pazarda "Hızlı sat" (%10 ucuz) ile olağan fiyat arasında yalnızca ~15–30 oyun dakikası fark var. Seçenek anlamsız görünüyor.
- İşçi kartlarında herkes "★★★" görünüyor (Emre'nin durumda yıldızı 2'ydi); metin olarak okununca fark anlaşılmıyor. Kalite tablosunda da her üründe "★★★★★ +%0" var. Görselde dolu ve boş yıldız ayrılıyorsa sorun yok, ama ekran okuyucu ve metin seçiminde ayrılmıyor.

## 5. Denge

- **Tarla:** ₺1,6 mn yatırım. 1. seviyede günde ~₺0,6 mn kâr (kartta "Tahmini günlük kâr ₺611.497"); net değer 2→3. gün +₺0,72 mn, 3→4. gün +₺0,82 mn arttı. Yani ~2,5 günde kendini ödüyor. 3. seviyede (toplam ₺6,4 mn) günde ₺1,0–1,3 mn. Süt birim maliyeti ≈ ₺1.040, toptancıda ≈ ₺1.850–2.000, pazarda ₺2.030–2.590.
- **Maden:** ₺4,5 mn, kartta günde ≈ ₺1,49 mn, yani 3 günde geri dönüyor. 10. gün sonunda yalnızca tarla vardı; maden 11. gün kuruldu, bu yüzden tam gününü ölçemedim.
- **Sözleşmeler en iyi gelir yolu ve sınırsız:** Teklifler piyasanın %3–14 üstünde ve her gün yenileniyor. 7. gün tek başına ₺1,54 mn sözleşme geliri geldi (rapor). Teslim anında oluyor, taşıma süresi yok. Ceza riski de yok, çünkü teklifler hep elimdeki ürün için geliyor. Kendi üretimini satan oyuncu için bedava prim.
- **Al-sat ile sözleşme:** Üretmediğin ürün için gelen sözleşmede kâr neredeyse sıfır. Ucuz ilanlar az olduğundan geri kalanı toptancıdan almak gerekiyor. Bu iyi bir denge, ama kart bunu göstermiyor.
- **Piyasa tepkisi:** Ben sattıkça süt ilan fiyatı ₺2.354'ten ₺2.034–2.176'ya düştü (gazete: "Süt ucuzladı %8–10"). Bu güzel bir geri besleme, ama sözleşmeler düşüşü fazlasıyla telafi ediyor.
- **Rakipler çok yavaş:** NPC'ler 1. gün ₺2,3–2,6 mn, 12. gün ₺3,5–6,2 mn. Ben 12. gün ₺12,6 mn ile 1. sıradaydım. 49 gün kalan bir sezonda yarış bitti.
- **Artırmalar:** NPC'ler arsaya ₺0,65–4,4 mn veriyor ve her tura %5 artırarak hemen cevap veriyor. Kazandığım Dağ arsası ₺1,80 mn'a geldi; Finans ekranında değeri ₺1,66 mn görünüyor.
- **Vergi:** %25 kurumlar vergisi. 8. gün tahmini ₺1,43 mn, 12. gün ₺2,38–2,52 mn. Ödeme "mevsim dönünce" yapılıyor; 14. güne kadar oynamadığım için ödeme anını göremedim. Üst çubuktaki "vergi payı" uyarısı iyi.
- **Olaylar:** Zirai don, tahmini günlük kârı ~₺940 bin'den ₺17 bin'e indirdi. Tek ürünlü oyuncuya sert geliyor ama ilginç.
- **Görev ödülleri:** Ödüller toplam ₺1,15 mn (bina ₺200 bin, ilk satış ₺300 bin, haftalık görevler 3×₺150 bin, "₺2,2 mn ticari gelir" görevi ₺150 bin). İlk 2 gün için büyük bir pay.

## 6. Hatalar

Sayfa hatası (`pageerror`) ya da konsol hatası/uyarısı **hiç olmadı**. 4× hızda 20 kez `locator.click` denedim; "not attached" hatası çıkmadı.

1. **Harita ekranında başlık sekmeleri örtüyor.** Adımlar: 412×900'de oyunu aç, Arsam → Arsalar. "Arsa ve Bölgeler" başlık kutusu "Arsalar" ve "Depo" sekme düğmelerinin üstüne biniyor; sekme yazıları okunmuyor ([01-acilis.png](2026-11-22/01-acilis.png), [12-sen-yokken.png](2026-11-22/12-sen-yokken.png)). Görselli ekranlarda (Depo, Piyasa) sorun yok. Sağ kenarda "Dağ" ve "Metropol" etiketleri de kesiliyor.
2. **Türkçe ek uyumu yanlış.** Şirket → Teklifler: "Merkez’ye teslim", "Dağ’ye teslim" (doğrusu Merkez’e, Dağ’a). Şirket → İşçiler: "Kırsal’deki adaylar", "Dağ’deki adaylar", "Dağ’de bu işçiye uygun boş yuvan yok" (doğrusu Kırsal’daki, Dağ’daki, Dağ’da). Gazetedeki "Kırsal’da zirai don" ise doğru, yani iki farklı kod yolu var.
3. **Sözleşme kârı tahmini yanlış.** Adımlar: 1. gün, buğday üretmeden Çınar Ticaret'in 18 ton buğday teklifine bak. Kart "+₺30.870" diyor. Piyasa → Buğday'da yalnızca 80 birimlik ucuz ilan var (₺1.639 ve ₺1.779), kalan 100 birim toptancıda ₺1.864–1.871. 180 birim ₺322.072'ye alınıyor, teslimde ₺325.944 geliyor, yani kâr ≈ ₺3.900. Tahmin bütün miktarı en ucuz ilan fiyatıyla hesaplıyor.
4. **"Sen yokken" özeti stoğu saymıyor.** Adımlar: 3. seviye tarla ve maden çalışırken oyunu kapat, ~36 sn sonra aç. Kart "Net −₺167.202" gösteriyor (üretim gideri −₺446.400 sayılmış), depoda biriken mal sayılmamış. Üst çubuk aynı anda "bugün ▲ ₺2.034.523" diyor.
5. **Duraklatılmışken rehber ve hedefler ilerlemiyor.** Adımlar: ❚❚'ye bas, tarla kur. Rehber "adım 1/7" olarak kalıyor ve hedef ödülü gelmiyor; zaman ilerleyince birden atlıyor. Küçük bir hata, çünkü kontrol yalnızca `step` içinde yapılıyor.
6. **Onay penceresi sekme değiştirince açık kalıyor.** Adımlar: Şirket → üretmediğin bir ürünün sözleşmesinde "Kabul et" (uyarı açılır) → Piyasa → Al. "Bu sipariş süresinde yetişmeyebilir … Yine de kabul et" penceresi Piyasa ekranının altında duruyor.
7. **Parti metni tutarsız:** "Parti 10 birim" yazıyor ama hat satırında "Parti 1.500 L" (15 birim) var (bkz. Anlaşılırlık).
8. **Toptancı fiyatı iki yerde farklı.** Piyasa → Buğday açıklaması "Toptancıdan ₺1.849'e" diyor, hemen altındaki "Sistem toptancısı" düğmesi ₺1.864 gösteriyor. Ayrıca burada düz kesme işareti (') kullanılmış, başka yerlerde tipografik (’).
9. **Bildirim düğmeleri örtüyor:** Toptancıya satış bildirimi Sat ekranında ¼ ve ½ düğmelerinin üstüne biniyor ([03-pazarda-sat.png](2026-11-22/03-pazarda-sat.png)).
10. **Tasarım sorusu:** 12. gün 3. seviye tarlada hâlâ "Yık (iade ₺6,4 mn)" yazıyor, yani tam iade var. Tek seferlik ücretsiz değişim hakkının süresi dolmuyor ve oyuncuya açıklanmıyor.

## 7. Öneriler (önem sırasıyla)

1. **Elle satış yükünü azalt (otomatiği açmadan).** Üretim hızına göre depoyu büyüt ya da depo dolunca bildirim gönder. Ana ekrana tek dokunuşla "bütün hazır malı toptancıya sat" düğmesi koy. Şu an 3. seviye tarla 1× hızda ~35 gerçek saniyede doluyor. → oyun-tasarimcisi, programci
2. **Rakipleri büyüt, sözleşmeleri sınırla.** NPC net değerleri 12 günde yalnızca ~2 katına çıkıyor, ben 5 katına çıktım. Ayrıca aynı ürün için günde 3 sözleşme ve sınırsız prim var. Rakip büyümesini oyuncu eğrisine bağla. Sözleşmelerin sayısına ya da toplam miktarına sınır koy, teslimde taşıma süresi ekle. → test-denge
3. **Tahmin metinlerini düzelt.** Sözleşme kârı ilan miktarlarını ve toptancı fiyatını hesaba katsın. "Sen yokken" ve "bugün" göstergeleri depoda biriken malı ve yatırımı açıkça göstersin (örneğin "yatırım: ₺1,6 mn, zarar değil"). → programci
4. **Harita başlığı ve sekmeler çakışmasın.** "Sen yokken" kartını ekranın üstüne al. Sağ kenardaki bölge etiketleri taşmasın. → arayuz-tasarimcisi
5. **Türkçe ekleri tek bir yardımcı fonksiyondan üret** (bölge adına göre -e/-a, -de/-da, -deki/-daki). Kesme işaretini her yerde tipografik (’) kullan. → programci
6. **Hedef 3'ü Basit görünüme uygun hale getir** ya da sırasını değiştir. Örneğin "Pazara 3 ilan koy" yap, ya da "Gelişmiş görünümü aç ve bir dükkân kur" diye açıkça yönlendir. → oyun-tasarimcisi
7. **Artırmaya "en çok şu kadar ver" (vekil teklif) ekle.** NPC'nin her saat teklifini geçmesi oyuncuyu ekrana bağlıyor ve rehberin son adımını günlerce açık bırakıyor. → oyun-tasarimcisi, programci
