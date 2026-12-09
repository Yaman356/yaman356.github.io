# Tur 5 puanları (9 Aralık 2026)

| Başlık | Tur 0 | Tur 3 | Tur 4 | Tur 5 | Hedef |
|---|---|---|---|---|---|
| Estetik görsel | 7,5 | 8,6 | 8,9 | 9,1 | 9 ✓ |
| Teknik görsel | 5,5 | 9,3 | 9,4 | 9,5 | 9 ✓ |
| Teknik | 9,8 | 10 | 10 | 10 | 9 ✓ |
| Oynanış | 6,0 | 8,4 | 8,9 | 9,0 | 9 ✓ |
| Arayüz kullanım kolaylığı | – | 7,4 | 9,2 | 9,3 | 9 ✓ |

Beş başlığın hepsi 9 ve üstünde. Ölçüm: `olcum.md` (5 oyun günü). Otomatik: Teknik 10, Teknik görsel 10,
Kullanım kolaylığı 9,5. Estetik görsel ve oynanış ekran görüntüleri ve denge testiyle elle puanlandı.

## Bu turda yapılan
1. **Sat ekranı (estetik + kullanım).** Üstte iki büyük kutu yan yana: "Toptancı · hemen" ve "Pazar · alıcı geldikçe".
   Her kutuda eline geçecek tutar, tutarına göre çubuk ve pazarın kaç lira fazla getirdiği yazıyor. İki kutu da
   doğrudan düğme: dokununca o yolla satar. Başlıkta ürün simgesi ve fiyat grafiği var; açıklama "?" ipucunda.
   Sat ekranında ilk eylem artık 239 px aşağıda (önceden ilk ekranda hiç yoktu).
2. **Kulüp tanıtımı.** Madde listesi yerine simgeli dört kutu: bowling maçı, bahisli maç, antrenman, kalıcı üyelik.
3. **Sıradaki büyük adım (oynanış).** Rehber bittikten sonra ana ekranda fabrika hedefi: kendi ürettiğin ham
   madde → fabrika → işlenmiş ürün simgeleri, tahmini günlük kâr, birikim çubuğu (kasa / arsa + bina + makine).
   En kısa sürede kendini ödeyen tarif seçiliyor. Para yetince "Arsa X'e fabrika kur" ya da "Fabrika için arsa al"
   düğmesi çıkıyor ve bina kurma panelinde fabrika "Önerilen" diye işaretleniyor. Önceden 5. günden sonra
   oyuncuya fabrika yolunu gösteren hiçbir şey yoktu (yalnızca 17 hedefin 14.'sü).
4. **Yana taşma hatası (teknik görsel).** Bina kurulduktan sonraki ilk iki günde "Yık (iade …, ilk 2 günde tek sefer
   tam iade)" düğmesi telefonda sayfayı 411 piksele genişletiyordu; hızlı panelin kapat düğmesi ekran dışında
   kalıyordu. Düğme kısaltıldı, açıklama altına taşındı; uzun düğme yazıları artık satır kırıyor.
   Denetim botu artık her dokunuştan sonra anlık yana taşmayı da ölçüyor.

## Yeni oyuncu botu (5 oyun günü)
Net değer ₺2,5 mn → ₺5,7–9,0 mn (koşudan koşuya artırmayı kazanıp kazanmamasına göre), hiçbir 6 saatlik
dilimde düşmedi. İlk satış 6., ilk sözleşme 8. dokunuşta. Fabrika için gereken ₺54 mn'ye 5 günde ulaşılmadığı
için büyük adım kartı bu koşuda birikim çubuğu olarak kaldı.

## Denge testi (16 strateji × 3 tohum × 59 gün, `--no-bowling`)
Sonuçlar Tur 4 ile birebir aynı (bu turun değişiklikleri arayüzde; ekonomi kuralı değişmedi). 14 sınırdan 12'si
geçti; kalan ikisi (fabrika yolu eşiği 10 tohum için, endeks %33 / mevduat %36) önceki turlarda da kalıyordu.

## Sırada (9'un üstü için)
- İşçiler ekranında ilk ekranda işe al düğmesi yok (kullanım).
- Fabrika hedefi süt üreten oyuncu için ₺54 mn (peynir makinesi pahalı); daha ucuz bir ara basamak (ör. un) önerilebilir.
- Bowling denge sınırları bu bilgisayarda ölçülemiyor (bowling sayfası Chrome'da çıktı vermiyor).
