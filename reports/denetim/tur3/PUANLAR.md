# Tur 3 puanları (8 Aralık 2026)

| Başlık | Tur 0 | Tur 2 | Tur 3 | Hedef |
|---|---|---|---|---|
| Estetik görsel | 7,5 | 8,0 | 8,6 | 9 |
| Teknik görsel | 5,5 | 8,8 | 9,3 | 9 ✓ |
| Teknik | 9,8 | 9,9 | 10 | 9 ✓ |
| Oynanış | 6,0 | 7,5 | 8,4 | 9 |

Ölçüm: `olcum.md` (5 oyun günü, `--days 5`). Otomatik puanlar: Teknik 10, Teknik görsel 10.

## Bu turda yapılan
1. **Bildirim artık hiçbir şeyi örtmüyor.** Telefonda logo satırında tek satırlık bir şerit oldu. Önceden sayfa
   başlığının üstüne iniyordu. Uzun metin "…" ile kısalır, tamamı Gazete'de durur.
2. **Şirket ekranı.** Her sözleşme ve teklifin solunda ürün simgesi var. Oyuncunun yapabildiği tekliflerin simgesi
   altın çerçeveli. Sözleşme, kredi ve sezon açıklamaları "?" ile açılan ipuçlarına taşındı; ilk ekranda teklif görünüyor.
3. **Finans raporu.** Son 14 günün net değer grafiği (yükselişte yeşil, düşüşte kırmızı) ve kasa/arsa payı şeridi
   eklendi. Bugün ve dün kartlarının başlığında net kâr, altında gelir-gider şeridi var. Her kalemin altında payı
   kadar çubuk var ve kalemler büyükten küçüğe dizili. Fiyat tablosunda ürün simgeleri var.
   **Sezon sıralaması:** ilk üçe altın/gümüş/bronz madalya, her şirkete adından sabit renkli baş harf rozeti ve
   lidere göre servet çubuğu.
4. **Günün işi (oynanış).** Rehber bitince her gün ödüllü küçük bir iş geliyor: pazarda 3 satış, bir sözleşmeyi
   bitirmek, bir önceki günün %15 üstünde ciro ya da iki farklı ürün üretmek. Ödül güvenilirlik +3; güvenilirlik
   arttıkça sözleşme teklifleri daha iyi fiyat verir. İş, Arsam ekranında hedefin altında ilerleme çubuğuyla görünüyor.
   İlk denemede ödül nakitti. Denge testi bunun sezon sonu servetini bileşik büyümeyle %17–117 şişirdiğini gösterdi
   (₺250 bine indirince bile), o yüzden para ödülü kaldırıldı.
5. **Orta oyun köprüsü.** Bütün arsalar doluysa ve kasa yeni bir arsayı ve bir tarlayı karşılıyorsa "Yapılacaklar"da
   "Yeni arsa al · Artırmaya bak" çıkıyor. Önceden 5. günde ₺6 mn'si olan oyuncuya ikinci arsayı öneren hiçbir şey yoktu.
6. **Denetim botu düzeltmeleri.** Bot Şirket ile Arsam arasında boşa gidip geliyordu; artık önce elindeki malı yolluyor.
   Satış ekranına gidip satmadan dönüyordu; artık pazara koyuyor. Önerilen arsaya teklif veriyor. Kaydırılabilir
   haritanın kenarındaki etiketler "ekrandan taşan düğme" sayılmıyor.

## Yeni oyuncu botu (5 oyun günü)
- Net değer ₺2,5 mn → ₺6,8 mn (+%173), hiçbir 6 saatlik dilimde düşmedi.
- Rehber tamamlandı; hedefler bina, satış, pazar, sözleşme. Bir koşuda artırmayı kazanıp ikinci tarlayı kurdu
  (₺7,3 mn). Diğer koşularda bilgisayar rakipler teklifi geçti.

## 9'a kalan
- **Estetik görsel (8,6):** Arsam, Şirket, Finans raporu ve sezon sıralaması (madalya, baş harf rozeti, lidere göre
  servet çubuğu) artık görsel. Yatırım, Kredi ve Gazete hâlâ satır listesi; sırada bunlar var.
- **Oynanış (8,4):** Günlük karar ve orta oyuna geçiş var. Ama "Kasanda ₺5 mn biriktir" hedefi, malını pazara koyan
  oyuncuda geç tutuyor (para pazarda bekliyor). Mevsim olaylarına karşı "stok tut / sat" kararı da hâlâ yok.
  Denge testi sonucu aşağıda.

## Denge testi (16 strateji × 3 tohum × 59 gün, `--no-bowling`)
Sonuçlar bu turdan önceki kodla (f0d6f52) **birebir aynı**: akıllı bot ₺313 mn, büyüme ₺255 mn, kredi ₺215 mn,
tek tarla ₺29 mn, dükkân ₺40 mn, hiçbir şey yapmayan ₺2,5 mn. Bowling dışındaki 14 sınırdan 12'si geçti. Kalan ikisi eski kodda da kalıyor:
- "Fabrika yolu açık": eşik 10 tohum için yazılmış (en az 5 sezon). 3 tohumla en fazla 3 olabilir; 3/3'ü tuttu.
- "Endeks mevduattan fazla getiriyor": endeks %32, mevduat %36. 3 tohumda piyasa şansı; eski kodda da aynı.
Bowling sayfası bu bilgisayarda Chrome'da çıktı vermediği için bowling sınırları ayrı koşulmadı (oyun kodu değişmedi).
