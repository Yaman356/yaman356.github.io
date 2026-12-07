# Ticarium: gece oynanışı notları

21 Kasım 2026 gecesi, otomatik oynanış (adb + uiautomator) ve elle inceleme. Gerçek parayla hiçbir şey alınmadı, reklam izlenmedi.

## Hesap

| | Başlangıç (20 Kas) | 21 Kas 04:15 |
|---|---|---|
| Nakit | $1,8M (₺ değil, oyun doları) | $0,41M + $1,15M vadeli mevduat |
| Mağaza | 3 (hepsi 1. seviye) | 4 (Ticarium City 2. seviye) |
| Yönetim merkezi | 3. seviye | 4. seviye |
| Operasyon gücü | 2.500 | 3.500 |
| Diğer | | Ek İşler 2. seviyeye yükseliyor, Nakliye yeteneği alındı, 1 ihale tamamlandı ($174,8 bin gelir) |
| **21 Kas 05:55** | | Nakit $0,23M · garaj 2. seviye · Diablo XL + sürücü · Gent ihalesi yolda ($125 bin) · 4 mağazada tanıtım · restoran otomatik (8/8 sipariş) · 4 mor + 2 altın sandık açıldı |

## Öğrenilen mekanikler

- **İhale:** ürünü depoya al, ihaleyi al (24 dk içinde), uygun araca ata, gönder.
  - Kazanç mal maliyetinin yaklaşık 1,5–2 katı. Geç kalmanın cezası %25.
  - Araç türü ürünün birimine bağlı: sıvı (l) için Transet Cargo, adet için Diablo XL, tanker için CMB Tanker.
  - Bir ihale birden çok sefer gerektirebilir (12.406 l, 7.000 l'lik araçla 2 sefer).
- **Garaj:** 3 günde bir $25 bin bakım. Bakım yapılmazsa araç gönderilemiyor.
- **Operasyon gücü:** ihale ürünlerinin kilidini açıyor (20 bin puanda Antibiyotik, sonra her 20 bin'de bir yeni ürün).
  - Puan yalnızca Kazanç, Kapasite ve Tecrübe gücü yükseltmelerinden geliyor; her yükseltme +1.000.
  - Yükseltme mavi kart istiyor. Ücretsiz kaynak günde 1 kart (Devlet İhalesi → Teklifler); ₺184,99'luk paket 50 kart veriyor.
  - Sonuç: ücretsiz oyuncu ilk kilide yaklaşık 17 günde, para ödeyen hemen ulaşıyor.
- **Günlük görevler:** puan basamakları 40/80/120/160/200 sandık açıyor.
  - 40 puan sandığı: 5 dk hızlandırma, eksper kartı, 10 ek iş enerjisi.
  - Görevlerin bir kısmı yalnızca parayla yapılabiliyor ("VIP aktif", "No Ads aktif", "Herhangi bir paket al"). Bunlar ücretsiz oyuncu için ulaşılamayan puan.
- **Banka:** vadesiz hesap ve vadeli mevduat. Vadeli mevduatın en az tutarı $500 bin, en fazla tutarı eldeki nakit.
- **Vergi:** 7 gün birikim + 3 gün ödeme. Gecikmiş vergi üretimi ve depoya alımı durduruyor. Vergi İndirim Kartı ile azaltılabiliyor.
- **Mağaza tanıtımı:** broşür (1 kart) 24 saat %10 satış; gazete (2 kart) %25.
- **Ek İşler:** kendi iş ilanını açınca başka oyuncular katılıyor; seviye yükseltme $50 bin ve 12 saat.

## Açıklar ve denge sorunları (Tezgâh için ders)

1. **Vadeli mevduat oranları tutarsız.** 1 gün %1, 3 gün %5, 7 gün %10. 3 günlük vade gün başına (≈%1,63) 7 günlükten (≈%1,43) iyi.
   - Ayrıca risksiz: erken bozunca yalnızca faiz gidiyor, ana para geri geliyor. Günde %1,6 risksiz getiri, mağaza işletmekle yarışıyor.
   - **Tezgâh:** vade uzadıkça gün başı oran artmalı ya da en azından düşmemeli. Mevduat faizi işletme kârının belirgin altında kalmalı. (Tezgâh'ta mevduat 7/365 ile hesaplanıyor; bu tuzağa düşmüyor.)
2. **İkinci el araç ilanları sıfırından pahalı.** T-Max sıfırı $750 bin; ikinci el ilanları $1,2–1,25 milyon. Fiyat tavanı ya da sıfır fiyatı göstergesi yok.
   - **Tezgâh:** oyuncu ilanlarında piyasa/sıfır fiyatını yanında göster, tavan koy.
3. **Operasyon gücü neredeyse tamamen parayla.** Ücretsiz yolu var ama 50 kat yavaş.
   - **Tezgâh:** ilerleme kilitleri oynayarak kazanılmalı. Ödeme yalnızca zaman ya da kozmetik kazandırmalı.
4. **Günlük görevlerde ödemeli görevler.** "VIP aktif", "Paket al" gibi görevler puan tablosuna ödeme baskısı koyuyor.
   - **Tezgâh:** görevler yalnızca oynanışla tamamlanabilmeli.
5. **Uygulama gece takılıyor.** Arka planda uzun kaldıktan sonra yükleme ekranında kalıyor; yeniden başlatmak gerekiyor.
6. **Varsayılan satış fiyatı en kârlısı değil.** Fiyat önizlemesindeki "stok bitiş süresi" talep eğrisini açık ediyor. Döngü her üründe 8–9 fiyat noktası okuyup kâr/dk'yı en yüksek yapanı seçiyor; çoğu üründe en kârlı fiyat tavanın %20–40 altında.
   - **Tezgâh:** önizleme iyi bir fikir, ama oyuncuya zaten "en kârlı fiyat" düğmesi verilmeli. Yoksa bunu yalnızca hesap yapan kazanır.
7. **Görev puanı ve sandıklar ucuza kasılabiliyor.** "Ek iş oluştur", "vadesiz hesaba para yatır" ($1.000 yeter) gibi görevler bir dokunuşla puan veriyor.
   - **Tezgâh:** görevler gerçek bir oyun kararı istemeli.
8. **Ödüller sessizce birikiyor.** Postada aylardır toplanmamış ödüller (4 mor sandık), çantada 35 tanıtım kartı ve açılmamış sandıklar vardı. Oyun bunları ana ekranda hatırlatmıyor.
   - **Tezgâh:** toplanmamış ödül ve kullanılmamış eşya için tek bir rozet/hatırlatıcı olmalı.
9. **Mevduat detayında yanlış oran.** 3 günlük %5 mevduat, detay ekranında "%3" görünüyor (toplam doğru).
10. **Araç kısıtları ihale kartında açıklanmıyor.** Hangi aracın hangi birimi taşıdığı, sürücü ve ehliyet şartı ancak atama sırasında ortaya çıkıyor; ihale alınıp süre işlemeye başladıktan sonra.
    - **Tezgâh:** bir işi başlatmadan önce bütün ön koşulları (araç, sürücü, kapasite) tek bakışta göster.
11. **İhale süresi yanıltıcı.** Kartta "Kalan Süre 23 dk" yazıyor; oyuncu bunu "aracı gönderme süresi" sanıyor. Oysa süre bütün teslimat için geçerli. Tek kamyonetle çok seferli ihale yetişmiyor; iki ihale "Başarısız" oldu, $80 bin ceza ödendi.
    - Ayrıca araç dönünce ihaleden ayrılıyor; kalan sefer için yeniden atanması gerekiyor ve bunu hiçbir şey söylemiyor.
    - **Tezgâh:** bir işin yetişip yetişmeyeceğini baştan hesaplayıp göster ("bu araçla 3 sefer, ~6 saat; süre 1 saat → yetişmez").
12. **Oyun yüklenemeyen reklam ya da yükleme katmanında kilitleniyor.** Arada bir oyunun üstünde içi boş, yerel bir Android penceresi (büyük ihtimalle reklam) ya da bitmeyen bir yükleme karartması kalıyor. Kapat düğmesi yok, geri tuşu da kapatmıyor; yalnızca yeniden başlatmak çözüyor. Otomasyon bu yüzden saatte birkaç kez oyunu yeniden açmak zorunda kaldı.
    - **Tezgâh:** reklam ya da ağ isteği başarısız olursa oyun asla kilitlenmemeli; her katmanın zaman aşımı ve kapatma yolu olmalı.
13. **Oyuncular büyük şehirlere yığılıyor.** Türkiye'de mağaza başına düşen nüfus İstanbul'da 39, Şırnak'ta 452 (11 kat). Mağaza kurarken ülke ve il seçiliyor, nüfus ve mevcut mağaza sayısı gösteriliyor; ama nakliye mesafesi gösterilmiyor.
    - Şırnak'a kurulan Süpermarket'te bebek bezinin satış hızı Brugge ile aynı çıktı (en yüksek fiyatta ~6 adet/dk). Uzaklık yüzünden birim maliyet $6,69'dan $9,33'e çıktı ve kâr yarıya indi. Yani "boş şehir" avantajı nakliyeyle siliniyor; seçim ekranı bunu oyuncuya söylemiyor.
    - **Tezgâh:** yer seçiminde talep, rekabet ve tedarik mesafesinin birlikte gösterildiği tek bir "beklenen kâr" göstergesi olmalı.
14. **Mağaza türleri arasında büyük fiyat farkı, kârlılık bilgisi yok.** Süpermarket $225 bin (6.000 raf), Kasap $300 bin, Giyim $1 milyon (1.500 raf), Ayakkabı $1,5 milyon (1.000 raf). Hangisinin ne kazandıracağı yazmıyor.
15. **Android geri tuşu tutarsız.** Bazı pencerelerde işe yaramıyor, bazı ekranlarda uygulamadan çıkarıyor, bir kez otomasyonu başka bir uygulamaya (Instagram) düşürdü.
    - **Tezgâh:** sistem geri tuşu her ekranda tutarlı çalışmalı: önce en üstteki pencereyi kapatmalı, kök ekranda "çıkılsın mı" sormalı.
16. **Gösterge tutarsızlığı.** Yönetim merkezi "Gelir $1.163/dk" diyor; mağaza kartlarının toplamı çok daha düşük. Hangi rakamın ne olduğu belirsiz.
