# Tezgâh demosu: yeni başlayan gözüyle inceleme (22 Kasım 2026, 2. tur)

**Yeni başlayan için kolaylık: 7/10, sadelik: 6/10**

Oynayan: oyun-inceleyicisi. Bu turda hiç ticaret oyunu oynamamış biri gibi oynadım. Ortam: Playwright, Chromium, 412×900, deviceScaleFactor 2, `demo/index.html`, `localStorage.clear()` ile sıfırdan. Yalnızca ekrandaki metne ve düğmelere göre ilerledim, `__tezgah.dbg` kullanmadım. Zamanı ❚❚, 1× ve 4× düğmeleriyle ilerlettim. Rehberi dört kez baştan oynadım; arsa artırması rastgele olduğu için her seferinde farklı bir günde bitti. Son oyun 4. günün akşamına kadar sürdü. Ekran görüntüleri: `2026-11-22-yeni-baslayan/`.

**Önceki incelemeye göre ne iyileşti:** İlk beş adım artık gerçekten el ele tutuyor. Başta yalnızca Arsam sekmesi var. Haritada arsaya dokununca dört büyük bina kartı çıkıyor, ürün seçimi üç büyük düğmeyle yapılıyor, Piyasa ve Şirket sekmeleri doğru anda "Yeni bölüm açıldı" diyerek geliyor. Önceki turdaki "bugün ▼ ₺800.000" yanılgısı gitti: tarla kurunca üst çubuk "bugün ▲ ₺200.000 · yatırım ₺1,6 mn" diyor. "Arsa ve Bölgeler" başlığı sekmeleri örtmüyor. Türkçe ekler düzelmiş ("Merkez’e", "Dağ’a", "Kırsal’a teslim"). Sözleşme kartı artık gerçekçi bir hesap gösteriyor ("Yetişir: depoda 1.500 L … toptancıya satmaya göre +₺52.507"; üretmediğin ürün için de "pazardan alıp teslim edersen −₺8.304"). "Hepsini sat" düğmesi, "Arsa 1 deposu doldu" bildirimi ve "Yık (… ilk 2 günde tek sefer tam iade)" açıklaması eklenmiş. Sorunlar şunlar: rehber kartı başka sekmeye geçince ya da sayfa kendiliğinden kayınca kayboluyor, son adım (arsa artırması) şansa bağlı, rehber bitince de sadelik bir anda gidiyor.

## 1. Özet

**Puan: 7/10.** İlk 10 dakika, hiç ticaret oyunu oynamamış biri için önceki sürümden çok daha kolay. Tarla kur → süt seç → bekle → sat zinciri tek tek gösteriliyor ve her adımda ekranda en fazla 8–15 düğme var. Takıldığım yerler genelde içerikten değil yerleşimden geliyor: rehber "aşağıdaki" ya da "ürünün altındaki" diyor ama o düğme ekranın dışında kalıyor, Piyasa ve Şirket ekranlarında da rehber kartı hiç görünmüyor. Son adım olan arsa artırmasında rakipler teklifimi geçti; dört denemede rehber 1., 2., 3. ve 6. günde bitti. Rehber bitince beş sekme birden açılıyor (döviz, altın, borsa, holding, kooperatif) ve ikinci binada ürün seçimi yine açılır listeye dönüyor.

## 2. Oynanan akış

Her adımda "görünür düğme" sayısı, 412×900 ekranda kaydırmadan görünenleri sayıyor; hız düğmeleri (4) ve alt sekmeler de dahil.

1. **Açılış** ([01-acilis.png](2026-11-22-yeni-baslayan/01-acilis.png)). Görünür düğme 8: ❚❚/1×/2×/4×, "Rehberi kapat", haritada "+ Arsa 1", "Satışta" etiketi ve tek sekme "Arsam". Rehber (adım 1/7): "Aşağıdaki Arsa 1 kartında Tarla’ya dokun." Tarla düğmesi ekranın 400 px altında (y≈1294), yani ilk ekranda görünmüyor. Ben haritadaki "+"ya dokundum. **Kendiliğinden buldum**, ama "Aşağıdaki" kelimesi beni önce aşağı kaydırmaya yöneltti. Oyun açılışta 1× hızda akıyor, ben daha okurken saat 09:00 oldu.
2. **Bina seçimi** ([02-bina-secimi.png](2026-11-22-yeni-baslayan/02-bina-secimi.png)). Açılan pencerede dört kart var: Dükkân ₺1,2 mn, Tarla ₺1,6 mn "≈ ₺664.002/gün", Maden ₺4,5 mn, Fabrika ₺12 mn "≈ ₺2,03 mn/gün", bir de "Ayrıntılar". Görünür düğme 14. Maden ile Fabrika'yı alamıyorum ama soluk görünmüyorlar. Alttaki uzun kart ise "Maden ve fabrika daha çok sermaye ister" diyor, yani iki yer çelişiyor. Tarla'ya dokundum, +₺200.000 hedef ödülü geldi.
3. **Ürün seçimi** ([03-urun-secimi.png](2026-11-22-yeni-baslayan/03-urun-secimi.png)). Pencerede tek turuncu düğme kaldı: "Tarif seç". Bu sırada çıkan "Hedef tamamlandı: Arsana bir bina kur" bildirimi düğmenin tam üstüne biniyor. Düğmeye basınca sayfa kendiliğinden karta kaydı ve üç büyük düğme göründü: Buğday "her 30 dk · günde ~54 ton", Süt "günde ~72.000 L", Pamuk "günde ~28 ton kütlü". Görünür düğme 10. **Kolay buldum.** Yalnız düğmelerde para yazmıyor; 54 ton ile 72.000 L'yi karşılaştıramadım. Rehber "süt her mevsim aynı" dediği için Süt'ü seçtim.
4. **İlk partiyi bekle.** Sayfa kaydığı için rehber kartı (adım 3/7) ekranın üstünde kaldı ve görünmedi. Ekranda yalnızca "Her şey yolunda; üretim sürüyor." yazıyor, görünür düğme 7. Ne yapacağımı bilemedim, bekledim. Yaklaşık 2–3 saniyede ilk parti çıktı, "Piyasa" sekmesi parlayarak açıldı, haritanın üstüne de "Arsalar / Depo" alt sekmeleri geldi ([04-ilk-parti-piyasa-acildi.png](2026-11-22-yeni-baslayan/04-ilk-parti-piyasa-acildi.png)).
5. **İlk satış** (adım 4/7: "Ürünün altındaki 'Toptancıya sat'…"). Aşağı kaydırınca aynı iş için üç düğme gördüm: şeritte "Hepsini sat", şeritte ekran dışında kalan "Sat" (x=470, yatay kaydırma gerekiyor) ve kartın en altında "Toptancıya sat ₺123.961". Şeritteki kart aynı 6.000 L için "Hazır mal ≈ ₺117.763" diyor (biri kira düşülmüş, öteki düşülmemiş). En göze batan "Hepsini sat"a bastım, onay penceresi açıldı ("Eline kira sonrası ≈ ₺29.475 geçer…"), kırmızı "Hepsini sat"a bastım. +₺300.000 hedef ödülüyle kasa ₺1,40 mn oldu. Üst çubukta yeni bir satır belirdi: "vergi payı ≈ ₺15". Bunun ne olduğunu anlamadım.
6. **Pazara mal koy** (adım 5/7). Depo boştu; "Pazarda sat" düğmesi yok olmuştu. 1×'e basıp bekledim, yeni parti çıkınca "Pazarda sat"a bastım. Piyasa → Sat ekranı açıldı ve **rehber kartı bu ekranda yok.** Numaralı form iyi: 1 Depo, 2 Ürün, 3 Miktar, 4 Fiyat (Hızlı sat ₺2.181 ~50 dk / Piyasa fiyatı ₺2.423 ~1 sa / Kârlı sat ₺2.665 ~1,3 sa). Görünür düğme 15. "Pazara koy" düğmesi ilk ekranın altında kalıyor ([05-pazara-koy.png](2026-11-22-yeni-baslayan/05-pazara-koy.png)). Dokundum; ilan "İlanlarım"a düştü ve "Yeni bölüm açıldı: Şirket" bildirimi geldi.
7. **Şirket sekmesine bak** (adım 6/7, bunu Arsam'a dönünce öğrendim). Şirket ilk açıldığında üç teklif geldi: Pamuk, Giysi, Ekmek. Hiçbiri sütle ilgili değildi ([06-sirket-teklifler.png](2026-11-22-yeni-baslayan/06-sirket-teklifler.png)). Rehber "Ürettiğin malın siparişini kabul et" diyordu ama öyle bir sipariş yoktu. Aynı ekranda Marka (3 reklam düğmesi) ve 12 satırlık Ar-Ge tablosu da var, toplam 25 düğme. Adım sekmeye bakınca tamamlandı, yani bir şey yapmama gerek kalmadı. Bunu bilmediğim için bir süre "Giysi … +₺32.591"i kabul edip etmemeyi düşündüm.
8. **Büyümeyi planla** (adım 7/7: "Piyasa › Arsa artırması’ndan kendi arsanı alırsın"). Bu sırada depo, 4×'te birkaç saniyede doldu ("Arsa 1 deposu doldu"). Artırmada:
   - 1. deneme: Kırsal arsası, güncel teklif ₺1,76 mn, düğmede "Teklif ver ₺1,85 mn". Kasada ₺1,56 mn vardı, düğme yine de etkin görünüyordu. Basınca "Para yetersiz" çıktı.
   - 2. deneme: Dağ arsası ₺677.250. Teklif verdim, para "teminatta ₺677.250" olarak bloke oldu, sonra "Teklifin geçildi" geldi. Geri kalanını saat başı yeniden teklif vererek oynadım.
   - Dört ayrı oyunda rehberin bittiği an: 1. gün 21:00 (1 teklif), 2. gün 14:00 (3 teklif), 3. gün 12:00, 6. gün 10:00. Son oyunda 2.–5. günler arasında Dağ arsasını defalarca kaybettim. Rehber 6 gün boyunca "adım 7/7" olarak açık kaldı.
9. **Rehber bitti** ([07-rehber-bitti.png](2026-11-22-yeni-baslayan/07-rehber-bitti.png)). Bir "tebrikler" kartı çıkmadı; rehber sessizce kayboldu. Alt çubukta beş sekme birden belirdi: Arsam, Piyasa, Şirket, Finans, Rekabet (Rekabet'in üstünde "30" rozeti var, bunun okunmamış gazete sayısı olduğunu sonradan anladım). Yeni arsam haritada sağ kenarda, yarısı ekran dışında. Bir sonraki hedef ("Sıradaki hedef 3/7 · Bir sözleşmeyi tamamla") haritanın ve şeridin altında kalıyor, ilk ekranda görünmüyor.
10. **İkinci bina** ([08-ikinci-bina-tarif.png](2026-11-22-yeni-baslayan/08-ikinci-bina-tarif.png)). Arsa 2'ye (Dağ, "Madenler %25 fazla ürün verir") Tarla kurdum. Maden ₺4,5 mn tutuyordu, kasa ₺2,97 mn'dı, "Para yetersiz" çıktı. Oyun Dağ'a tarla kurmamda bir sakınca görmedi, uyarı da vermedi. Yeni kartta artık büyük ürün düğmeleri yok: ürün "Hat 1 [Tarif seç ▾]" açılır listesinden seçiliyor. Ekrandaki en büyük turuncu düğme "Kapasiteyi artır: parti 15 birim · ₺1,6 mn". Yeni başlayan biri ürün seçmek yerine buna basabilir. Bir önceki oyunda ürün seçemediğim için Arsa 2 iki gün boşta durdu (haritada "!" işareti).
11. **Sözleşme.** 3. gün Şirket'te "Bereketli Gıda · Süt 13.000 L · 3 günde, Merkez’e teslim · toplam ₺305.305 · Yetişir…" teklifini kabul ettim. Kart "Ürünü yolla · 1.500 L" düğmesine dönüştü. Her parti çıkınca yeniden basmak gerekiyor (1.500 L, sonra 7.500 L). 4. gün hedef tamamlandı (+₺300.000), güvenilirlik 50'den 55'e çıktı.
12. **Finans ve Rekabet'e baktım.** Finans'ta mevduat (%36), dolar, euro, gram altın ve 6 hisselik "Tezgâh Borsası" var; 22 düğme, Al düğmeleri alt alta. Rekabet'te sezon sıralaması, haftalık görevler, 12 sektör unvanı, 3 holding ve 3 kooperatif türü var. İkisi de ilk açıldığında yeni başlayan için çok kalabalık.
13. **Kapatıp açma.** Sayfayı yeniledim: kasa, gün ve binalar aynen yerindeydi.

**Gün sonu (son oyun, 4 gün):**

| Zaman | Kasa | Net değer / sıra | Not |
|---|---|---|---|
| 1. gün 08:00 | ₺2.500.000 | — | başlangıç |
| 1. gün 10:00 | ₺1.384.441 | — | tarla, ilk satış, ilk ilan |
| 2. gün 14:00 | ₺2.111.694 | ₺4,31 mn / 1. | rehber bitti (3 teklif) |
| 2. gün 16:00 | ₺433.694 | — | 2. tarla ₺1,6 mn |
| 4. gün 08:00 | ₺1.673.617 | ₺5,49 mn / 1. | 2. sıradaki rakip ₺3,53 mn |

## 3. Eğlence

- **Beni oyunda tutan şeyler:** Her adımın sonunda bir ödül geliyor (+₺200.000, +₺300.000) ve yeni bir sekme açılıyor; bu tatlı bir açılış hissi veriyor. Ürün seçilince tarlanın haritada belirmesi ve "Süt Kralı" unvanı hoşuma gitti. Pazara koy formu, toptancıya göre ne kadar fazla kazanacağımı ("kâr ₺17.839") açıkça gösterdiği için ilk kez "ticaret yapıyorum" hissini verdi.
- **Sıkıldığım yer:** Rehberin son adımında (artırma) ekrana saat başı dönüp yeniden teklif vermek zorunda kalıyorum ve sonuç şansa bağlı. Bir denemede bu 5 gün sürdü. Bu arada yapabildiğim tek şey, depo dolduğu için 4×'te her birkaç saniyede "Hepsini sat"a basmaktı.
- **Elle satış hâlâ yorucu:** 1. seviye tarlanın deposu (200 birim, partide 15) yaklaşık 6,7 oyun saatinde doluyor. Bu 1×'te ~26 gerçek saniye, 4×'te ~7 saniye. Satmazsam üretim duruyor.

## 4. Anlaşılırlık

**Rehber metni ile ekran yerleşimi uyuşmuyor:**
- "Aşağıdaki Arsa 1 kartında" ve "Ürünün altındaki 'Toptancıya sat'" diyor, ama söz konusu düğmeler ilk ekranın 300–700 px altında.
- Ürün seçince sayfa karta kayıyor ve rehber kartı ekran dışında kalıyor (adım 3'te "bekle" talimatını göremedim).
- Piyasa ve Şirket sekmelerinde rehber kartı hiç yok. Adım 5'te ("Pazara koy") ve adım 6'da ne yapacağımı hatırlamak zorunda kaldım.

**Anlamadığım ya da yanlış anladığım kelimeler:**
- **"Tarif seç":** Tarlada "tarif" beklemiyordum. "Ürün seç" ya da "Ne üretelim?" daha açık.
- **"Satışta"** (haritada boş arsa etiketi): Benim malımın satışta olduğunu sandım. Aslında bu arsa artırmada.
- **"Parti", "Hat 1", "Depo 15/200":** Bunlar "1.500 L" ve "15 × 100 L (1.500 L)" ile aynı şeyi üç ayrı birimle söylüyor.
- **"vergi payı ≈ ₺15":** Satıştan hemen sonra üst çubukta beliriyor, açıklaması yok.
- Ayrıca: "teminatta", "tapu harcı", "referans değer", "ortakçılık usulü", "cironun %5’i", "emlak vergisi", "güvenilirlik 50", "bilinirlik 0.3 / 100", "stopaj".
- **Haritadaki "⋯" ve "!" işaretleri:** Biri "üretiyor", öteki "dikkat" demek. Bunu deneyerek öğrendim.
- **Rekabet sekmesindeki sayı rozeti (8, 12, 30):** Okunmamış gazete sayısı olduğu belli değil; ilk bakışta sıralama sandım.

**Yanlış anlaşılan sayılar:**
- **Aynı satış için iki tutar:** Şeritte "Hazır mal ≈ ₺117.763", kartta "Toptancıya sat ₺123.961".
- **"bugün ▲ ₺2.325.300":** Kasa ₺2,1 mn iken bu kadar yüksek bir "bugün" değeri yeni başlayana "2 milyon kazandım" dedirtiyor (arsa ve stok değeri sayılıyor).
- **Şirket'teki "birimi" fiyatları:** "Ekmek 20.000 adet · birimi ₺13.844 · toplam ₺276.888". 20.000 × 13.844 toplamı tutmuyor; "birim"in 1.000 adet olduğu hiçbir yerde yazmıyor.
- **Bina penceresinde "Fabrika ₺12 mn ≈ ₺3,41 mn/gün":** Fabrika'nın ₺12 mn'a bu kadar kazandırdığı izlenimi veriyor. Ancak uzun kartta "28 günde kendini öder (makine ₺80 mn dahil)" yazıyor.
- **Bölge etiketleri hâlâ dakikalar içinde değişiyor:** Kırsal'ın etiketi "Tarla ≈₺738 bin/gün" iken "Dükkân ≈₺321 bin/gün" oldu, sonra yeniden tarlaya döndü.

## 5. Denge

- **Tarla (Kırsal, süt):** ₺1,6 mn yatırım. Toptancıya her ~6 oyun saatinde ₺270–355 bin satış oluyor (dolu depo ≈ 15.000 L), parti gideri ₺15.600 / 30 dk. Kasa 1. gün 16:00'da ₺1,23 mn'dan 6. gün 10:00'da ₺4,17 mn'a çıktı. Yani yalnızca toptancıyla günde ≈ ₺0,6 mn net kazanılıyor ve tarla ~3 günde kendini ödüyor. Kartın tahmini (≈ ₺664 bin/gün) buna yakın.
- **Pazar ve toptancı:** 1.500 L için toptancı ₺30.894, pazar (piyasa fiyatı) ₺35.256 ödüyor; pazar ~%14 fazla ama ~1 saat sürüyor. 15.000 L için pazar süresi ~10 saate çıkıyor. Yeni başlayan için toptancı açık ara daha pratik.
- **Sözleşme:** Süt 13.000 L için toptancıya satmaya göre +₺52–60 bin (+%17–20). Tarla bu miktarı bir günde üretiyor. İyi bir ödül, ama "Ürünü yolla"ya parti parti elle basmak gerekiyor.
- **Hedef ödülleri ilk günü taşıyor:** ₺200 bin (bina) + ₺300 bin (ilk satış) + ₺300 bin (sözleşme hedefi) + haftalık görev ₺150 bin.
- **Artırma:** Gelen arsalar ₺0,68–1,76 mn arasında. Kırsal arsası (₺1,76 mn), ilk gün kasanın (₺1,56 mn) üstündeydi. NPC'ler teklifi çoğu zaman bir saat içinde geçiyor; rehberin bitişi 1. ile 6. gün arasında değişti.
- **Rakipler:** 4. gün ben ₺5,49 mn ile 1. sıradaydım, 2. sıra ₺3,53 mn, sonuncu ₺2,73 mn. Rakipler önceki tura göre biraz daha hızlı büyüyor (önceki turda 12. gün ₺3,5–6,2 mn), ama 2. günden sonra yine tek başıma öndeydim.
- **Haftalık görevler:** "Buğday sat: 94 ton" görevi süt üreten yeni başlayana uymuyor. "Bir binanın kapasitesini artır" ise ikinci binayı kurunca hiç yükseltme yapmadan tamamlandı (bkz. Hatalar 4).

## 6. Hatalar

Sayfa hatası (`pageerror`) ya da konsol hatası/uyarısı hiç olmadı. Sayfa yenilenince kayıt korunuyor.

1. **Üst çubukta metin taşıyor.**
   - Adımlar: Rehberi bitir, ikinci binayı kur (hem "yatırım" hem "vergi payı" satırı görünsün).
   - Sonuç: Kasa kutusunda "yatırım ₺1,6 mr" yazıyor; "mn" kesiliyor ([08-ikinci-bina-tarif.png](2026-11-22-yeni-baslayan/08-ikinci-bina-tarif.png)).
2. **"Hazır mal" şeridinde düğmeler ve metin ekran dışında kalıyor.**
   - Adımlar: İlk parti çıkınca Arsam'da haritanın altına kaydır.
   - Sonuç: Şerit yatay kayıyor ama bunu gösteren bir işaret yok. "Sat", "Bina kur" ve "Tarif seç" düğmeleri x=438–738'de, yani 412 px ekranın dışında. Kart metni kırpılıyor: "Hazır mal ≈ …", ikinci kartta "Süt h…".
3. **Bildirim düğmeyi örtüyor.**
   - Adımlar: Haritadan Arsa 1'e dokun, sonra Tarla'ya dokun.
   - Sonuç: "Hedef tamamlandı: Arsana bir bina kur" bildirimi penceredeki tek düğmenin ("Tarif seç") üstüne biniyor.
4. **Haftalık görev "Bir binanın kapasitesini artır" yeni bina kurunca tamamlanıyor.**
   - Adımlar: Rehberi bitir, Arsa 2'ye tarla kur, hiçbir binayı yükseltme. Rekabet → Haftalık görevler'de görev ✓ görünüyor ve "Görev tamamlandı" bildirimi geliyor.
   - Neden: `game.js:1453` bütün binaların seviye toplamını karşılaştırıyor (`s.plots.reduce(... pl.b.level ...) > w.lv0`). Yeni kurulan 1. seviye bina da toplamı artırıyor.
5. **Aynı satış için iki farklı tutar.** Şeritte "Hazır mal ≈ ₺117.763", kartta "Toptancıya sat ₺123.961" (aynı 6.000 L). Biri kira düşülmüş, öteki düşülmemiş, ama bunu hiçbiri söylemiyor.
6. **Parasız teklif düğmesi etkin görünüyor.** Kasa ₺1,56 mn iken "Teklif ver ₺1,85 mn" düğmesi normal renkte; basınca yalnızca "Para yetersiz" bildirimi çıkıyor. Aynısı bina penceresinde Maden ve Fabrika için de geçerli.
7. **Rehber 6. adımı, oyuncunun ürettiği ürüne bakmadan gösteriyor.** Şirket'te ilk teklifler Pamuk, Giysi ve Ekmek'ti, süt teklifi yoktu. Rehber metni ("Ürettiğin malın siparişini kabul edip…") yapılamayacak bir şey istiyor. Adım sekmeye bakınca geçtiği için oyun kilitlenmiyor.

## 7. Öneriler (önem sırasıyla; yeni başlayanı en çok zorlayanlar)

1. **Rehber kartını her sekmede görünür tut ve hedef düğmeyi işaretle.** Kart üst çubuğun hemen altında yapışkan dursun; Piyasa ve Şirket'te de görünsün. Ürün seçince yapılan otomatik kaydırma kartı ekran dışına itmesin. Rehberin işaret ettiği düğme parlasın ya da yanına bir ok gelsin. "Aşağıdaki/altındaki" yerine "parlayan düğmeye dokun" yaz. → arayuz-tasarimcisi, programci
2. **Rehberin son adımını şansa bırakma.** Rehber sürerken artırmada oyuncunun parasının yettiği bir arsa olsun ve NPC'ler bu arsaya ilk birkaç saat teklif vermesin. Ya da adımı "Bir arsaya teklif ver" olarak değiştir, kazanmayı ayrı bir hedefe bırak. Şu an rehber 1. ile 6. gün arasında bitiyor. → oyun-tasarimcisi
3. **Rehber bitince sadeliği hemen kaldırma.** Yeni kurulan binada da büyük ürün düğmeleri çıksın; "Kapasiteyi artır" ve "Yık" bir "Ayrıntılar" altına insin. Finans ve Rekabet aynı anda değil, birer hedefle sırayla açılsın (örneğin Finans "kasan ₺5 mn olunca", Rekabet ilk sözleşmeden sonra). Finans'ta önce yalnızca mevduat, Rekabet'te önce yalnızca sıralama gösterilsin. Rehber bitince "Rehber tamam, sıradaki hedef: …" diye bir kart çıksın. → arayuz-tasarimcisi, oyun-tasarimcisi
4. **Şirket'in ilk açılışını sadeleştir.** İlk açılışta yalnızca Sözleşmeler görünsün; Marka ve 12 satırlık Ar-Ge sonra açılsın. Rehber 6. adıma geldiğinde oyuncunun ürettiği ürün için en az bir teklif garanti olsun. "birimi ₺13.844" yerine "1.000 adedi ₺13.844" yaz. → oyun-tasarimcisi, arayuz-tasarimcisi
5. **Satışı tek yola indir ve şeridi düzelt.** "Hazır mal" şeridi yatay kaymasın, kartlar alt alta dizilsin. Ekran dışındaki "Sat/Bina kur/Tarif seç" düğmeleri ve kırpılan metin düzelsin (Hatalar 2). Aynı satış her yerde tek bir tutar göstersin, "kira sonrası" diye belirtsin. Yeni başlayan için 1. seviye depoyu büyüt ya da depo dolunca bir kez "otomatik toptancıya sat?" diye sor; şu an 1×'te ~26 saniyede doluyor. → arayuz-tasarimcisi, oyun-tasarimcisi
6. **Kelimeleri ve işaretleri sadeleştir.** "Tarif seç" yerine "Ürün seç" yaz. Haritadaki "Satışta" etiketi yerine "Artırmada" yaz ve bir tokmak ya da tabela ikonu koy. "⋯" ve "!" işaretlerine kısa bir açıklama ekle. Rekabet rozeti yerine Gazete sekmesine bir nokta koy. "vergi payı" ilk göründüğünde bir kez "kârının %25’i sezon sonunda vergi olarak ayrılır" desin. → grafik-tasarimci, arayuz-tasarimcisi
7. **Alınamayanı ve yanıltıcı tahmini açıkça göster.** Bina penceresinde ve artırmada parası yetmeyen seçenek soluk görünsün ve "₺X eksik" yazsın (Hatalar 6). Fabrika'nın günlük kâr rakamının yanında "+ makine ₺80 mn" yazsın. Bölgeye uymayan bina seçilince (Dağ'a tarla) "Bu bölge madene %25 bonus verir" diye uyarsın. Üst çubuk taşmasını (Hatalar 1), bildirimin düğmeyi örtmesini (Hatalar 3) ve haftalık görev sayımını (Hatalar 4) düzelt. → programci, arayuz-tasarimcisi
