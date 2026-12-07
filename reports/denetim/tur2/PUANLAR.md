# Tur 2 puanları (7 Aralık 2026, yerel 28 Kasım kodu + bu turun düzeltmeleri)

| Başlık | Tur 0 (20 Kasım) | Tur 2 | Hedef |
|---|---|---|---|
| Estetik görsel | 7,5 | 8,0 | 9 |
| Teknik görsel | 5,5 | 8,8 | 9 |
| Teknik | 9,8 | 9,9 | 9 ✓ |
| Oynanış | 6,0 | 7,5 | 9 |

Ölçüm: `olcum.md` (otomatik), ekran görüntüleri `ekran/`. Otomatik teknik görsel puanı 9,8; elle bakınca
Şirket ve Finans ekranlarının hâlâ yazı ağırlıklı olması ve bildirimin kısa süre başlığı örtmesi yüzünden 8,8 verildi.

## Bu turda bulunan ve düzeltilen
1. **Dokunuşlar kayboluyordu (teknik).** Simgelerin degrade kimliği her çizimde artan bir sayaçtı; HTML her seferinde
   değiştiği için "Yapılacaklar" şeridi ve arsa kartı oyun duraklatılmışken bile saniyede 4 kez yeniden kuruluyordu.
   Parmağın altındaki düğme değişince dokunuş boşa gidiyordu (denetim botu "Tarif seç"e 36 kez basamadı). `demo/art.js`
2. **Arsa paneli titriyordu.** Alttaki hızlı panelin açılış animasyonu içerik her güncellendiğinde yeniden oynuyordu (4 sn'de 2 kez). `demo/game.js` render
3. **Rehber yeni oyuncuyu cezaya sokuyordu (oynanış).** "Bir sipariş kabul et" adımında oyuncunun ürettiği malın teklifi
   listenin sonuna konuyordu; yeni oyuncu en üstteki kumaş siparişini kabul edip "yetişmeyebilir" uyarısıyla karşılaşıyordu.
   Artık rehberin teklifi en üstte, oyuncunun yapabileceği teklifler önce ve "Senin ürünün" etiketli.
4. **Sözleşme malı toptancıya gidiyordu.** Depo dolunca otomatik satış, açık sözleşmesi olan malı da toptancıya satıyordu.
   Artık önce sözleşmeye teslim ediliyor; elde mal varsa "Yapılacaklar"da "Sipariş: … Yolla" en üstte çıkıyor.
5. **Küçük yazılar.** Harita bölge etiketleri ve gün kutusu 10 pikseldi, 11–11,5 piksele çıktı.
6. **Başlık görselleri telefonda ekranın üçte birini kaplıyordu;** 150'den 112 piksele indi (geniş ekranda değişmedi).
7. Gazete rozeti 18 gibi sayılar yerine "9+" gösteriyor.

## Yeni oyuncu botu (rehberi izleyen, yalnızca oyunun önerdiği düğmelere basan)
- 3 oyun günü: net değer ₺2,5 mn → ₺4,9 mn (+%96), hiçbir 6 saatlik dilimde düşmedi.
- Rehberin 7 adımı da tamamlandı; hedefler: bina, ilk satış, pazarda 3 satış, ilk sözleşme.
- Tur 0'da (20 Kasım kodu) aynı süre sonunda ₺1,07 mn'ye düşmüştü.

## 9'a ulaşmak için sıradaki tur
- **Estetik görsel:** Şirket (sözleşmeler, kredi, marka) ve Finans raporu kartlarına ürün simgeleri, küçük grafik ve
  renkli durum şeritleri; Rekabet sezon tablosuna oyuncu avatarları. Şu an en zayıf ekranlar bunlar.
- **Teknik görsel:** Bildirimi üst çubuğun hemen altına, başlık şeridini örtmeyecek şekilde ince bir şerit yap;
  Şirket ekranındaki uzun açıklamaları "?" ile açılan ipuçlarına taşı.
- **Oynanış:** Rehber sonrası 3.–10. gün için günlük küçük görevler (ör. "bugün 2 sözleşme teslim et"), dükkân ve
  ikinci arsaya geçişi öneren hedef, mevsim olaylarına karşı karar anı (hasat öncesi stok tut / sat). Botu da ikinci
  binaya ve dükkâna geçecek şekilde genişletip orta oyunu ölçmek gerekiyor.
