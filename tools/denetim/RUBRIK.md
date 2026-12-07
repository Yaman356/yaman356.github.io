# Denetim rubriği

Hedef: dört başlığın **her biri ayrı ayrı** en az 9 (ortalama yetmez).
Ölçüm: `python tools/denetim/denetle.py --out reports/denetim/turN` (ağ yoksa `--offline`).
Script oyunu 360×780 telefon ekranında yeni bir oyuncu gibi 3 oyun günü oynar (yalnızca oyunun önerdiği düğmelere basar),
her sekmenin ekran görüntüsünü alır ve `olcum.md` yazar.

## 1. Estetik görsel (elle, ekran görüntülerinden)
Sanat üslubunun tutarlılığı, renk uyumu, haritanın ve başlık görsellerinin canlılığı, ekranların "oyun" gibi hissettirmesi.
- 9–10: her sekme aynı sanat dilinde, boş/yazı yığını ekran yok, durum değişimleri (üretim, satış) görsel olarak hissediliyor.
- 7–8: ana ekran güzel ama bazı sekmeler düz form/yazı yığını.
- ≤6: tutarsız stil, ham HTML görünümü.

## 2. Teknik görsel (otomatik + elle)
Okunabilirlik, yerleşim, çakışmalar. Script şunları sayar ve 10'dan düşer:
- bildirimin (toast) örttüğü düğme: her biri −0,4 (en çok −2,5)
- 11 pikselden küçük yazı: her biri −0,1 (en çok −2)
- yatay taşma olan ekran −0,75, ekrandan taşan düğme −0,25 (en çok −1,5)
- kırpılan yazı −0,15 (en çok −1,5); 32 pikselden küçük dokunma hedefi −0,05 (en çok −1,5)
Kaydırırken üst çubuğun ya da alt gezinmenin altında kalan düğmeler hata sayılmaz (olağan kaydırma).
Elle: içeriğin ilk ekranda görünmesi, kart yoğunluğu, sayı biçimi tutarlılığı.

## 3. Teknik (otomatik)
10'dan düşülür: her JavaScript hatası −1 (en çok −4), 50 fps altı −1, 100 ms'den uzun kare −0,5, 2 sn'den uzun açılış −0,5,
bozuk kayıt −2, önerilen ama tıklanamayan düğme her biri −0,5.

## 4. Oynanış (elle, bot sonuçları + rakip oyunlar)
- Yeni oyuncu rehberi tamamlıyor mu, ilk 3 günde net değer artıyor mu, sıradaki hedef hep belli mi?
- Kayıp/kilit durumu var mı (depo dolup üretim durması, cezalı sözleşme, eksi kasa)?
- Orta oyun derinliği: üretim zinciri, sözleşme, rekabet sezonu, denge testi sınırları (`tools/bot-sim`).
- 9–10: rehber + ara hedefler kesintisiz, yeni oyuncu para kaybetmiyor, her gün yapılacak anlamlı bir karar var, denge testi temiz.
