# Tezgâh demosu: yeni başlayan gözüyle inceleme (24 Kasım 2026, 3. tur)

**Yeni başlayan için kolaylık: 8/10, sadelik: 7/10**

Oynayan: oyun-inceleyicisi. Ortam: Playwright, Chromium, 412×900, deviceScaleFactor 2, `demo/index.html`, `localStorage.clear()` ile sıfırdan. Yalnızca ekrandaki metne ve düğmelere göre ilerledim, `__tezgah.dbg` kullanmadım. Zamanı ❚❚, 1× ve 4× düğmeleriyle ilerlettim. Oyunu tek bir tarayıcı oturumunda, 1. günün sabahından 6. günün sabahına kadar oynadım. Ekran görüntüleri: `2026-11-24-yeni-baslayan-2/`.

**Önceki tura göre fark (kolaylık 7 → 8, sadelik 6 → 7):** En büyük kazanç, rehberin artık şansa bağlı olmaması. Rehber 1. günün 20:00'ında, oyun başladıktan yaklaşık bir gerçek dakika sonra bitti; önceki turda 1. ile 6. gün arasında değişiyordu. Depo dolunca malın kendiliğinden toptancıya gitmesi, elle satış zorunluluğunu tamamen kaldırdı. Rehber bittikten sonraki dört oyun gününde hiçbir satış düğmesine basmam gerekmedi, üretim de hiç durmadı. Ürün düğmeleri ikinci binada da büyük çıkıyor. "Üretime başla" düğmesi neyin ne zaman başladığını açık hale getiriyor. Şirket sekmesi ilk açılışta yalnızca kendi ürünümün Ar-Ge satırını gösteriyor, reklamlar katlanmış, tekliflerden biri de süt. Sözleşme kartında "birimi ₺2.522 / 100 L" yazması hesabı netleştirmiş. "Ürünü yolla · 15.000 L" düğmesi sözleşmeyi tek dokunuşla bitirdi. Kapasite görevi yeni binayla artık tamamlanmıyor. Üst çubuk taşmıyor, bildirim de düğmenin üstüne binmiyor. Kalan sorunlar şunlar: Arsam'da sayfa kendiliğinden kayınca rehber kartı yine ekran dışında kalıyor. Rehberin 6. adımı sekmeye girer girmez geçtiği için açıklaması hiç okunmuyor. Rehber bitince arsa kartı birden uzuyor ve en göze çarpan düğme "Kapasiteyi artır" oluyor. Rekabet sekmesi hâlâ çok kalabalık. Finans sekmesi bir görünüp bir kayboluyor.

## 1. Özet

**Puan: 8/10.** Hiç ticaret oyunu oynamamış biri için ilk 10 dakika artık sorunsuz akıyor. Tarla kur, süt seç, "Üretime başla"ya bas, sat, pazara koy, Şirket'e bak, artırmaya bak: yedi adım bir gerçek dakikada bitiyor ve hiçbiri şansa bağlı değil. Otomatik toptancı satışı sayesinde oyuncu sonraki günlerde hiçbir şey yapmasa da para kazanıyor. Bu yeni başlayan için rahatlatıcı, ama "ne yapmalıyım?" sorusunu da sessizce cevapsız bırakıyor. Takıldığım yerler artık birkaç küçük noktada toplanıyor: kaydırma yüzünden kaybolan rehber kartı, atlanan 6. adım, "Tarif seç", "Satışta" ve "Kapat" gibi iki anlamlı kelimeler, rehber sonrasında uzayan arsa kartı ve kalabalık Rekabet ekranı.

## 2. Oynanan akış

"Görünür düğme" sayısı, 412×900 ekranda kaydırmadan görünen düğmeleri sayıyor; hız düğmeleri (4) ve alt sekmeler de dahil.

1. **Açılış** ([01-acilis.png](2026-11-24-yeni-baslayan-2/01-acilis.png)). Görünür düğme 8. Rehber (1/7) hâlâ "Aşağıdaki Arsa 1 kartında Tarla’ya dokun" diyor. Tarla düğmesi 1.294 px'te, ilk ekranda görünmüyor. Haritadaki "+ Arsa 1"e dokundum. Oyun açılışta 1× hızda akıyor: okurken saat 08:00'den 10:00'a geldi.
2. **Bina seçimi.** Açılan pencerede dört kart var, görünür düğme 15. Kasa ₺2,5 mn iken Maden (₺4,5 mn) ve Fabrika (₺12 mn) soluk değil; parasının yetmediğini anlamak için basmak gerekiyor ("Para yetersiz"). Tarla'ya dokundum, +₺200.000 ödülü geldi.
3. **Ürün seçimi** ([02-urun-secimi.png](2026-11-24-yeni-baslayan-2/02-urun-secimi.png), [03-urun-dugmeleri.png](2026-11-24-yeni-baslayan-2/03-urun-dugmeleri.png)). Bildirim artık sayfanın üstünde çıkıyor, düğmeyi örtmüyor. Penceredeki tek düğme hâlâ "Tarif seç". Basınca sayfa karta kaydı (scrollY 756) ve üç büyük düğme çıktı: Buğday, Süt, Pamuk. Rehber kartı (2/7) bu kaydırmayla ekran dışında kaldı. Kartta iki ayrı "Kapat" düğmesi var: biri kartı kapatıyor, öteki otomatik toptancı satışını. Hangisinin ne yaptığı yazmıyor.
4. **Üretime başla.** Süt'e dokununca büyük düğmeler kayboldu, yerine "Hat 1 [Süt ▾]" ve turuncu "▶ Üretime başla" geldi. Üstteki yapılacaklar şeridinde de "Süt üretimi bekliyor · Üretime başla" vardı. **Kendiliğinden buldum.** Bastım, düğme "■ Üretimi durdur"a dönüştü. Rehber 3/7'ye ("İlk partiyi bekle") geçti ama sayfa yine 694 px aşağıda kaldığı için bu kartı görmedim.
5. **İlk parti.** 1×'te ~3 saniye bekledim. Piyasa sekmesi açıldı, rehber 4/7 oldu. Şerit artık "Hazır mal ≈ ₺28.529 · 1.500 L süt, kira düşülmüş" diyor, kartta ise "Toptancıya sat ₺30.030" yazıyor. İki tutar hâlâ farklı, ama hangisinden kiranın düşüldüğü artık belli. Rehber "Ürünün altındaki 'Toptancıya sat'" diyor; o düğme 1.764 px'te. Aşağı kaydırıp bastım ([04-ilk-satis.png](2026-11-24-yeni-baslayan-2/04-ilk-satis.png)), +₺300.000 ödülü geldi.
6. **Pazara koy** ([05-pazara-koy.png](2026-11-24-yeni-baslayan-2/05-pazara-koy.png)). Yeni parti çıkınca "Pazarda sat"a bastım. **Rehber kartı artık Piyasa ekranında da en üstte.** Numaralı form aynı kaldı; "Pazara koy" 1.373 px'te, ilk ekranın altında. Bastım, Şirket sekmesi açıldı.
7. **Şirket** ([06-sirket-ilk.png](2026-11-24-yeni-baslayan-2/06-sirket-ilk.png)). Sekmeye girer girmez rehber 6/7'yi atlayıp **7/7 "Arsa artırmasına bak"** gösterdi. "Ürettiğin malın siparişini kabul et" açıklamasını hiç görmedim. İlk teklif Kömür, ikincisi Un, üçüncüsü "Sarıkız Süt · Süt 15.000 L · … toptancıya satmaya göre +₺66.947". Süt teklifi ilk ekranın altında. Reklamlar "Reklam ver (3 seçenek)" altında katlı, Ar-Ge'de tek satır (Süt) ve "Tüm ürünleri göster" var. Bu, önceki turdaki 25 düğmeye göre çok daha sade. Süt teklifini kabul ettim.
8. **Artırmaya bak.** Piyasa › Arsa artırması'nı açınca rehber hemen bitti (1. gün 20:00). Ekranda "Şu an açık artırma yok. Yenisi gün başında açılır." yazıyordu. Rehberin "ikinci bina için kendi arsanı buradan alırsın" sözüyle boş ekran arasında küçük bir hayal kırıklığı oldu. Tebrik kartı çıkmadı. Arsam'da "Sıradaki hedef 3/7 · ödül ₺300.000 · Bir sözleşmeyi tamamla" ilk ekranda görünüyor ([07-rehber-bitti.png](2026-11-24-yeni-baslayan-2/07-rehber-bitti.png)). Açılan sekme yalnızca Rekabet oldu; "İşçiler" Şirket'in içine alt sekme olarak eklendi. Arsa kartı birden uzadı: Çalışanlar, Kapasiteyi artır (₺1,6 mn), Yık, "3. seviyeden sonra…" satırları geldi.
9. **Otomatik satış ve sözleşme (1. gün 20:00 → 2. gün 21:00, 4×).** Hiçbir şeye dokunmadım. Kasa ₺1,38 mn'dan ₺1,76 mn'a çıktı. Kartta "Depo dolunca toptancıya satılır. Son 24 saatte ₺1,09 mn, kira düşülmüş." yazıyordu. Sözleşmeye ayrılan 15.000 L otomatik satışa gitmedi. Şirket'te tek bir "Ürünü yolla · 15.000 L" düğmesine bastım, sözleşme ve hedef tamamlandı (kasa ₺2,43 mn).
10. **İşçiler ve Rekabet.** İşçiler'de üç bölgede 11 aday listeleniyor. Bunların 8'inin altında "Bu bölgede uygun boş yuvan yok" yazıyor, çünkü Merkez ve Dağ'da binam yok. Rekabet'te sezon sıralaması (1./12), haftalık görevler, 12 satırlık sektör unvanları, 3 holding ve 3 kooperatif türü var. Önceki turdaki kadar kalabalık. Haftalık görevlerden biri hâlâ "Buğday sat: 94 ton".
11. **Artırma (3. gün 09:00).** Dağ arsası, güncel teklif ₺653.000. Üç kez teklif verdim, her seferinde bir saat içinde geçildim. 3. gün 12:00'da kazandım. "Bir arsa artırması kazan" hedefi +₺1 mn ödül verdi ve Finans sekmesi açıldı.
12. **İkinci bina** ([08-ikinci-bina.png](2026-11-24-yeni-baslayan-2/08-ikinci-bina.png), [09-ikinci-bina-urun.png](2026-11-24-yeni-baslayan-2/09-ikinci-bina-urun.png)). Arsa 2 haritada sağ kenarda (x=374), yarısı ekran dışında. Pencerede Maden "En hızlı geri dönüş" etiketli, ₺4,5 mn, kasa ₺3,0 mn ama soluk değil; basınca "Para yetersiz" geldi. Tarla kurdum (Dağ'da ≈ ₺368 bin/gün, Kırsal'da ≈ ₺648 bin/gün; uyarı çıkmadı). "Tarif seç"e basınca bu kez de büyük ürün düğmeleri çıktı. Yalnız üstlerinde turuncu, kartın en büyük düğmesi olan "Kapasiteyi artır: parti 15 birim · ₺1,6 mn" duruyor; ürün düğmelerinin yarısı da alt çubuğun arkasında kalıyor. Bina kurulunca kasa ₺1,42 mn'a düştü ve **Finans sekmesi kayboldu** (bkz. Hatalar 1).
13. **3.–6. gün (4×).** Hiçbir satış ya da üretim düğmesine basmadım. Finans 4. gün 00:00'da yeniden göründü. 5. gün "Yeni unvan: Süt Kralı" geldi. Şirket'te yeni süt teklifi çıkmadı (Kumaş, Un, Giysi geldi). Finans'ı açtım ([10-finans.png](2026-11-24-yeni-baslayan-2/10-finans.png)): ilk ekranda mevduat, altında döviz, altın ve 6 hisse var, alt sekmede Rapor.

**Gün sonu:**

| Zaman | Kasa | Net değer / sıra | Not |
|---|---|---|---|
| 1. gün 08:00 | ₺2.500.000 | — | başlangıç |
| 1. gün 20:00 | ₺1.383.230 | — | rehber bitti |
| 2. gün 21:00 | ₺2.431.497 | ₺3,29 mn / 1. | sözleşme teslim |
| 3. gün 12:00 | ₺3.017.496 | — | artırma kazanıldı (+₺1 mn ödül) |
| 3. gün 12:00 | ₺1.417.496 | — | Dağ'a 2. tarla |
| 5. gün 04:00 | ₺2.791.290 | ₺5,9 mn | |
| 6. gün 08:00 | ₺3.523.251 | ₺6,93 mn / 1. | 2. sıra ₺4,22 mn |

## 3. Eğlence

- **Beni oyunda tutan şeyler:** Açılışın hızlı ve ödüllü olması (+₺200 bin, +₺300 bin, +₺300 bin, +₺1 mn). Her adımda yeni bir sekmenin açılması. Sözleşmenin tek dokunuşla bitmesi. Arsa artırmasında teklif yarışı, rehber baskısı olmadığı için bu kez eğlenceli geldi. "Süt Kralı" unvanı.
- **Sıkıldığım yer:** Rehber bittikten sonra oyun kendi kendine oynuyor. Otomatik satış açık olduğu için 3.–6. günlerde tek kararım artırma ve ikinci bina oldu. Sıradaki hedef "Kasanda ₺5 mn biriktir", yani "bekle" demek. Bu sürede Şirket'te kendi ürünüme yeni teklif gelmedi. Yeni başlayana "şimdi bunu dene" diyen bir şey yok: pazara koymak, Ar-Ge ya da işçi.
- **Elle satış:** Rehber sırasında 1 toptancı satışı ve 1 pazar ilanı zorunlu, sonrasında **sıfır**. Depo (200 birim) 1×'te ~26 gerçek saniyede doluyor ve kendiliğinden boşalıyor. Pazar daha pahalıya satıyor (~%14), ama bunu hatırlatan tek şey kartta küçük bir yazı. Yeni başlayan için doğru varsayılan bu; ancak pazara koymanın keyfi kayboluyor.

## 4. Anlaşılırlık

**Rehber ile yerleşim:**
- Arsam'da ürün seçince ve "Üretime başla"ya basınca sayfa karta kayıyor (scrollY 694–756). Rehber kartı en üstte kaldığı için 2/7 ve 3/7 adımlarında ekranda görünmüyor. Piyasa ve Şirket'te sorun yok.
- "Aşağıdaki Arsa 1 kartında" ve "Ürünün altındaki 'Toptancıya sat'" metinleri duruyor. İlgili düğmeler 900–1.300 px aşağıda.
- 6. adım ("Şirket sekmesine bak") sekmeye girildiği anda tamamlanıyor, ekranda doğrudan 7/7 görünüyor. Sözleşmenin ne olduğunu ve "Ürünü yolla" düğmesini anlatan metin hiç okunmuyor.
- Pazar formunda rehber hâlâ "'Pazarda sat'a dokun" diyor; oyuncu zaten o ekranda.

**İki anlamlı kelimeler:**
- **"Tarif seç":** Pencerede, kart başlığında ve açılır listede üç kez geçiyor. Kartın içindeki soru ise "Ne üretelim?". Aynı şey için iki ayrı ad var.
- **"Kapat":** Arsa kartında iki tane var. Biri kartı kapatıyor, öteki "Depo dolunca toptancıya satılır" ayarını. İkincisine basan, kartı kapattığını sanıp otomatik satışı kapatabilir. Kapatınca düğme "Aç" oluyor.
- **"Satışta":** Haritadaki boş arsa etiketi hâlâ bu. Benim malım satışta sanılıyor.
- **"Yık (iade ₺800.000, harcamanın yarısı)":** Yeni kurduğum ikinci binada tam iade yok. İlk binada "ilk 2 günde tek sefer tam iade" yazıyordu; bunun binanın değil oyunun ilk 2 günü olduğu anlaşılmıyor.
- **"Hazır mal … 2 kalem":** İki depoda da yalnızca süt vardı, yani tek ürün iki depoda. "2 kalem" iki ayrı ürün gibi okunuyor.

**Yanıltıcı sayılar:**
- **"Son 24 saatte ₺1,81 mn":** Bu sayı gerçekte binanın kurulduğu andan bu yana toplanıyor (bkz. Hatalar 2). Arsa 2'nin bir günlük gerçek cirosu bunun yarısı kadar.
- **"bugün ▲ ₺1.748.376":** Artırma günü, arsa referans değeri (₺1,31 mn) ve ₺1 mn ödül yüzünden "bugün" bu kadar yüksek görünüyor. Kasaya giren para bunun bir kısmı.
- **Arsa satış satırı:** "Arsa (referans ₺1,31 mn) ₺653.000". Aynı satırda iki değer var: referans ₺1,31 mn, sisteme satış ₺653.000. Hangisinin elime geçeceği ancak alttaki "Eline geçecek" satırında belli oluyor.
- **Şeritle kart arasında miktar farkı:** Sözleşme sürerken şerit "Hazır mal ≈ ₺53.954 · 3.000 L" diyor, kart ise "Süt 180 × 100 L (18.000 L) · Toptancıya sat ₺340.761". Sözleşmeye ayrılan 15.000 L'nin kartta da satılabilir gibi göründüğü belli değil.
- **"vergi payı ≈ ₺589.061":** Üzerine gelince açıklama çıkıyor ("Çeyrek sonunda ödenecek tahmini kurumlar vergisi"). Ancak telefonda üzerine gelme olmadığı için bu açıklama görünmüyor.

## 5. Denge

- **Tarla (Kırsal, süt):** ₺1,6 mn. 1. gün 20:00'dan 2. gün 21:00'a kadar, sözleşme hariç otomatik satışla ~₺1,09 mn ciro yaptı. Finans raporuna göre iki tarlayla 4. günün neti ₺611 bin, 5. günün ₺978 bin (toptancı ₺2,16–2,55 mn, üretim −₺1,5 mn, kira −₺54–73 bin). Tarla kendini hâlâ ~3 günde ödüyor.
- **Tarla (Dağ):** Pencere ≈ ₺368 bin/gün diyor, yani Kırsal'ın %57'si. Oyun uyarmadan kurmama izin verdi. Maden aynı arsada ≈ ₺1,34 mn/gün diyor, ama ₺4,5 mn tuttuğu için yeni başlayan bu kârlı seçeneğe ulaşamıyor.
- **Süt fiyatı düşüyor:** Bütün süt toptancıya gittikçe süt 5. günde ▼%9, 6. günde ▼%10 oldu (₺2.354 → ₺2.197 / 100 L). Otomatik satış fiyatı aşağı itiyor, ama oyuncu bunu yalnızca Finans › Rapor'da görebiliyor.
- **Hedef ödülleri:** ₺200 bin + ₺300 bin + ₺300 bin + ₺1 mn (artırma) = ₺1,8 mn. İlk üç günün kazancının yarısı ödüllerden geliyor. ₺1 mn'luk artırma ödülü, ₺653 bin–₺833 binlik bir arsa için arsanın kendisinden pahalı.
- **Artırma:** Dağ arsası 3 teklifte ve ~3 oyun saatinde kazanıldı. Rakipler her teklifi bir saat içinde geçiyor ama sonunda bırakıyor.
- **Sözleşmeler:** Süt 15.000 L, toptancıya göre +₺67–83 bin (+%20). Rehberden sonra 3 günde ikinci bir süt teklifi gelmedi. Bazı tekliflerde pazardan alıp teslim etmek kâr gösteriyor: "Alet 1.000 adet … +₺31.411", "Un 8 ton … +₺15.243". Bu, yeni başlayan için risksiz bir al-sat kapısı. Bilerek mi açık bırakıldığına tasarımcı bakmalı.
- **Rakipler:** 6. gün ben ₺6,93 mn ile 1.'yim, 2. sıra ₺4,22 mn. Önceki turla aynı tablo: 2. günden sonra tek başıma öndeyim.

## 6. Hatalar

Sayfa hatası (`pageerror`) ya da konsol hatası/uyarısı hiç olmadı.

1. **Finans sekmesi açılıp yeniden kayboluyor.**
   - Adımlar: Rehberi bitir. 3. gün artırmayı kazan (net değer ₺5 mn'u geçer, Finans açılır). Sonra Arsa 2'ye ₺1,6 mn'luk tarla kur.
   - Sonuç: Net değer ₺5 mn'un altına iner ve Finans sekmesi alt çubuktan kaybolur. 4. gün 00:00'da yeniden gelir.
   - Neden: `game.js:1862` `tabOpen` her çizimde `netWorth() >= 5e6` koşuluna yeniden bakıyor; sekme bir kez açıldıktan sonra açık kalmıyor.
2. **"Son 24 saatte" tutarı 24 saatle sınırlı değil.**
   - Adımlar: Otomatik satışı açık bırakıp 4×'te bir günden uzun bekle, arsa kartını aç.
   - Sonuç: "Son 24 saatte ₺1,81 mn". Bu, binanın kurulduğu 40 saatin toplamı.
   - Neden: `game.js:378` her satışta, bir önceki satış 24 saatten yeniyse toplamı sıfırlamadan ekliyor. Satışlar birkaç saatte bir olduğu için toplam hiç sıfırlanmıyor.
3. **Bina penceresinde parası yetmeyen bina soluk görünmüyor.**
   - Adımlar: Kasa ₺3,0 mn iken boş arsaya dokun.
   - Sonuç: Maden (₺4,5 mn, "En hızlı geri dönüş") ve Fabrika (₺12 mn) normal renkte; basınca yalnızca "Para yetersiz" bildirimi çıkıyor.
   - Neden: "Para yetmiyor" (`.cant`) yalnızca uzun kartta var (`game.js:1173`). Haritadan açılan pencere (`game.js:1065`, `quickPanel`) bunu uygulamıyor.
4. **Rehber 6. adımı gösterilmeden geçiyor.**
   - Adımlar: "Pazara koy"a bas, ardından Şirket sekmesine dokun.
   - Sonuç: Şirket ekranındaki rehber kartı doğrudan "adım 7/7" diyor; 6. adımın metni hiçbir ekranda görünmüyor.
   - Neden: `game.js:1787`, `ui.tab === 'company'` olunca adımı tamamlıyor. Oyuncu adım metnini Piyasa ekranında, Şirket'e geçmeden ancak bir an görebiliyor.
5. **Ürün seçince ve üretime başlayınca rehber kartı ekran dışında kalıyor.** "Tarif seç" ve "▶ Üretime başla"dan sonra sayfa 694–756 px aşağıda kalıyor; rehber kartı (adım 2/7 ve 3/7) görünmüyor ([03-urun-dugmeleri.png](2026-11-24-yeni-baslayan-2/03-urun-dugmeleri.png)).

## 7. Öneriler (önem sırasıyla)

1. **Rehber kartını Arsam'da da görünür tut ve 6. adımı okut.** Kartı üst çubuğun altında yapışkan, tek satırlık bir şerit yap (dokununca açılsın), ya da otomatik kaydırma kartı ekran dışına itmesin. 6. adım sekmeye girince değil, oyuncu bir teklifi kabul edince ya da "Tamam" deyince geçsin. Süt teklifi listenin başında dursun. "Aşağıdaki/altındaki" yerine hedef düğmeyi parlat. → arayuz-tasarimcisi, programci
2. **Rehber sonrasına bir sonraki eylemi ver.** Otomatik satış oyunu kendi kendine oynatıyor; "₺5 mn biriktir" hedefi ise beklemekten ibaret. Hedef zincirine yapılabilir adımlar ekle: "Bir ilanı pazarda sat", "Kendi ürününde bir sözleşme daha bitir", "Bir usta işe al". Rehber bitince kısa bir "Rehber tamam" kartı çıksın. Kendi ürününe günde en az bir teklif garanti olsun. → oyun-tasarimcisi
3. **Hataları düzelt:** Finans bir kez açılınca açık kalsın (Hatalar 1). "Son 24 saatte" gerçekten son 24 saati göstersin (Hatalar 2). Haritadaki bina penceresinde parası yetmeyen bina soluk görünsün ve "₺X eksik" yazsın; "En hızlı geri dönüş" etiketi alınabilir binalara verilsin (Hatalar 3). → programci
4. **Rehber sonrası sadeliği koru.** Arsa kartında "Kapasiteyi artır" ve "Yık" bir "Bina ayarları" katlanır bölümüne insin, ürün düğmeleri en üstte dursun. Rekabet ilk açıldığında yalnızca sıralama ve haftalık görevleri göstersin; sektör unvanları, holding ve kooperatif katlanmış başlasın. İşçiler'de binan olmayan bölgelerin adayları gizlensin. Haftalık görevler oyuncunun ürettiği ürünü istesin. → arayuz-tasarimcisi, oyun-tasarimcisi
5. **Kelimeleri tekleştir.** "Tarif seç" yerine her yerde "Ürün seç" yaz. Otomatik satış düğmesi "Kapat" değil "Otomatik satışı kapat" desin, ya da yerine bir anahtar (aç/kapa düğmesi) koy. Haritadaki "Satışta" etiketi "Artırmada" olsun. "vergi payı"nın açıklaması telefonda dokununca görünsün. Bölgeye uymayan bina seçilince (Dağ'a tarla) tek satırlık bir uyarı çıksın. → arayuz-tasarimcisi, grafik-tasarimci
