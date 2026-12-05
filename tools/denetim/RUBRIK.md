# Denetim rubriği (hedef: ortalama 9/10)

Her tur üç başlık 10 üzerinden puanlanır, genel puan üçünün ortalamasıdır.
`node tools/denetim/denetle.mjs --out reports/denetim/turN` teknik puanı otomatik çıkarır, ekran görüntülerini ve akış kaydını üretir.
Görsel ve oynanış puanını hakem (insan ya da Claude) bu ekran görüntülerine ve akışa bakarak aşağıdaki ölçütlerle verir ve `puan.md`ye yazar.

## Görsel (10)
| Ölçüt | Ağırlık | 10 puan ne demek |
|---|---|---|
| Tutarlı sanat yönü | 2 | Harita, başlıklar, ikonlar ve kartlar aynı üslupta |
| Okunabilirlik | 2 | Yazı ≥ 12 px, kontrast yeterli, kartlar metin yığını değil |
| Görsel hiyerarşi | 2 | Her ekranda tek ana eylem öne çıkıyor |
| Çakışma/taşma yok | 2 | Bildirim, panel ve düğmeler birbirini örtmüyor |
| Geri bildirim ve canlılık | 2 | Üretim, satış, para değişimi görünür animasyon/efektle hissediliyor |

## Teknik (10, otomatik)
JS hatası (×3), konsol/ağ (×1), yükleme süresi (×1), kare hızı + uzun görevler (×2), düzen taşması/küçük yazı/küçük hedef (×1,5),
erişilebilirlik (×0,5), kayıt dayanıklılığı (×0,5), yeni oyuncu akışının tıklanabilirliği (×0,5). Formül `denetle.mjs` sonunda.

## Oynanış (10)
| Ölçüt | Ağırlık | 10 puan ne demek |
|---|---|---|
| İlk 5 dakika | 2,5 | Yeni oyuncu rehberle para kazanmaya başlıyor, kaybetmiyor |
| Hedef ve ilerleme | 2 | Her an somut sıradaki hedef ve ödül var |
| Anlamlı kararlar | 2 | Fiyat, ürün, bölge, kredi seçimleri farklı sonuç doğuruyor (bot testi stratejileri ayrışıyor) |
| Ekonomi derinliği | 1,5 | Zincirler, piyasa dalgaları, rakipler, olaylar oyuncunun kararını etkiliyor |
| Tempo ve geri dönüş | 2 | Çevrimdışı ilerleme, günlük hedefler, oturum sonu özetleri geri getiriyor |

## Karşılaştırma için türdeki oyunlar
Her turda en az birkaç benzer oyunun (ör. AdVenture Capitalist, Idle Miner Tycoon, Big Business, Rise of Industry, Capitalism Lab, Sim Companies, Port Royale, Offworld Trading Company) güçlü yanları
ölçütlerle eşleştirilir ve somut öneriye dönüştürülür. Öneri yalnız mekanik/tasarım fikri olarak alınır; isim, karakter, görsel ya da içerik kopyalanmaz.

## Döngü
1. Denetle → 2. puanla (`puan.md`) → 3. en düşük ölçütlere öneri → 4. uygula, bot denge testi geçsin → 5. PR → 6. yeniden denetle. Ortalama ≥ 9 olunca dur.
