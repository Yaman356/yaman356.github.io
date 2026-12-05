# Denetim rubriği (hedef: her başlık en az 9/10)

Her tur dört başlık 10 üzerinden puanlanır: estetik görsel, teknik görsel, teknik, oynanış.
Hedef ortalama değil: **dört başlığın her biri ayrı ayrı 9 veya üstü** olmalı.
`node tools/denetim/denetle.mjs --out reports/denetim/turN` teknik puanı otomatik çıkarır, ekran görüntülerini ve akış kaydını üretir.
Görsel ve oynanış puanını hakem (insan ya da Claude) bu ekran görüntülerine ve akışa bakarak aşağıdaki ölçütlerle verir ve `puan.md`ye yazar.

## Estetik görsel (10) · hakem
| Ölçüt | Ağırlık | 10 puan ne demek |
|---|---|---|
| Tutarlı sanat yönü | 3 | Harita, başlıklar, ikonlar, kartlar ve düğmeler aynı üslupta; düz "form" görünen ekran yok |
| Renk ve ışık | 2 | Uyumlu palet, açık ve karanlık temada aynı kalite |
| Canlılık ve geri bildirim | 3 | Üretim, satış, para değişimi animasyon/efektle hissediliyor; harita yaşıyor |
| Ekranların çekiciliği | 2 | Her sekme bir görselle ya da illüstrasyonla açılıyor, kartlar metin yığını değil |

## Teknik görsel (10) · otomatik ölçüm + hakem
Otomatik kısım (`denetle.mjs`): ekran dışına taşma, 11 px altı yazı, 32 px altı dokunma hedefi, bildirimin örttüğü düğme, etiketsiz düğme.
| Ölçüt | Ağırlık | 10 puan ne demek |
|---|---|---|
| Okunabilirlik | 2,5 | Yazı ≥ 12 px, kontrast WCAG AA, sayılar hizalı |
| Yerleşim ve hiyerarşi | 2,5 | Her ekranda tek ana eylem öne çıkıyor, boşluklar tutarlı |
| Çakışma/taşma yok | 3 | Bildirim, panel ve düğmeler birbirini örtmüyor, hiçbir şey ekrandan taşmıyor |
| Uyumluluk | 2 | Telefon, masaüstü, karanlık tema düzgün |

## Teknik (10, otomatik)
JS hatası (×3), konsol/ağ (×1), yükleme süresi (×1), kare hızı + uzun görevler (×2), kayıt dayanıklılığı (×1), yeni oyuncu akışının tıklanabilirliği (×1). Formül `denetle.mjs` sonunda. Bot denge testi (`tools/bot-sim/run.py`) de geçmeli.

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
1. Denetle → 2. puanla (`puan.md`) → 3. en düşük ölçütlere öneri → 4. uygula, bot denge testi geçsin → 5. PR → 6. yeniden denetle. Dört başlığın hepsi ≥ 9 olunca dur.
