# Benzer oyunlardan öneriler (Tur 0 → Tur 1)

Kaynaklar: depodaki `research_notes/` (Sim Companies, Hay Day, Township, Big Ambitions, Capitalism Lab, Idle Miner, Ticarium mağaza yorumları) ve
[AdVenture Capitalist tasarım dersleri](https://www.globalgamesforum.com/ctv/idle-game-design-lessons-from-developing-adventure-capitalist),
[GameAnalytics: idle oyunda geri dönüş](https://www.gameanalytics.com/blog/how-to-keep-players-engaged-and-coming-back-to-your-idle-game),
[Unity: ilk oturum ipuçları](https://unity.com/how-to/10-first-time-user-experience-tips-games),
[Hay Day ekonomi analizi](https://gamedeveloper.com/business/game-monetization-design-analysis-of-hay-day),
[Township analizi](https://www.deconstructoroffun.com/blog/2020/10/13/how-playrix-township-became-a-billion-dollar-game),
[Big Ambitions incelemesi](https://primagames.com/reviews/big-ambitions-review).
Yalnız mekanik/tasarım fikri alınır; isim, görsel ya da içerik kopyalanmaz.

Öncelik: puanı en düşük başlıktan başla. ✓ = 28 Kasım sürümünde zaten var (yeniden puanla doğrula).

## Teknik görsel (5,5 → 9)
| # | Öneri | Referans | Ölçüt |
|---|---|---|---|
| G1 | Bildirimleri (toast) ekranın üstüne, kasa şeridinin altına taşı; alt panel/düğme alanına asla binmesin, art arda gelenleri yığ | Hay Day, Township: bildirimler üstte, eylem alanı serbest | Çakışma |
| G2 | 11 px altındaki bütün yazıları en az 12 px yap; ikincil yazıda kontrastı AA'ya çek | Mobil UX ilkeleri (research_notes) | Okunabilirlik |
| G3 | Arsa paneli açıkken harita seçili arsaya kaysın; panel yarım ekranı geçmesin, aşağı sürüklenip küçülsün | Township/SimCity BuildIt alt panel | Yerleşim |
| G4 | Her kartta tek birincil düğme; ikincil eylemler "⋯" ya da açılır satırda | Big Ambitions sade yönetim ekranları | Hiyerarşi |

## Oynanış (6,0 → 9)
| # | Öneri | Referans | Ölçüt |
|---|---|---|---|
| O1 ✓ | Depo dolunca otomatik toptancı satışı: yeni oyuncu ilk günlerde asla para kaybetmesin | Idle Miner / AdVenture Capitalist: yöneticiler | İlk 5 dk |
| O2 ✓ | Ara hedef merdiveni + ödül (17 adım) | Township görev listesi | Hedef |
| O3 | Sipariş panosu: 3–6 NPC siparişi, dolunca yenilenir, ödül para + itibar; "neyi üretmeliyim?" sorusunun cevabı | Hay Day sipariş panosu | Hedef, kararlar |
| O4 | İlk 3 gün "güvenli bölge": kira/maliyet indirimi ve ilk satışta büyük ödül efekti | AdVenture Capitalist ilk dakikalar | İlk 5 dk |
| O5 | Fiyat kararını görünür kıl: "Bu fiyatla günde ~X satarsın, kâr Y" önizlemesi | Sim Companies / Big Ambitions fiyat ekranı | Kararlar |
| O6 | Geri dönüş özeti: uygulama açılınca "yokken ₺X kazandın" kartı + 2× için hedef/ödüllü reklam yeri | Idle oyun standardı | Tempo |
| O7 | Günlük görev + seri (streak) ödülü | GameAnalytics idle geri dönüş | Tempo |

## Estetik görsel (7,5 → 9)
| # | Öneri | Referans | Ölçüt |
|---|---|---|---|
| E1 | Para kazanınca kasa sayacı yuvarlanarak artsın, uçan para/ürün ikonu kasaya gitsin | AdVenture Capitalist, Hay Day "juice" | Canlılık |
| E2 | Haritada üretim halindeki binalarda küçük animasyon (duman, dönen değirmen, ilerleme halkası), hazır olunca zıplayan ikon | Hay Day / Township | Canlılık |
| E3 | Şirket/Finans/Rekabet kartlarını metin listesinden ikonlu "kart" düzenine çevir; rakam ve ikon öne, açıklama katlı | Sim Companies panoları | Çekicilik |
| E4 | Karanlık/açık temada aynı lacivert-altın kart çerçevesi; düz form görünen ekranları (Yatırım, Kredi) temaya giydir | — | Tutarlılık |

## Teknik (9,8)
Korunacak: 0 hata, 60 fps. Her değişiklikten sonra `denetle.mjs` ve `tools/bot-sim/run.py` çalışsın.
