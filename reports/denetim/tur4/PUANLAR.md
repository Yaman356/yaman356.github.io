# Tur 4 puanları (8 Aralık 2026)

| Başlık | Tur 0 | Tur 2 | Tur 3 | Tur 4 | Hedef |
|---|---|---|---|---|---|
| Estetik görsel | 7,5 | 8,0 | 8,6 | 8,9 | 9 |
| Teknik görsel | 5,5 | 8,8 | 9,3 | 9,4 | 9 ✓ |
| Teknik | 9,8 | 9,9 | 10 | 10 | 9 ✓ |
| Oynanış | 6,0 | 7,5 | 8,4 | 8,9 | 9 |
| Arayüz kullanım kolaylığı (yeni) | – | – | 7,4* | 9,2 | 9 ✓ |

\* Tur 3 kodu yeni başlığın otomatik ölçümüyle puanlandı (7,4). Tur 4 sonunda otomatik kısım 9,5;
elle bakışla (İşçiler ekranında işe al düğmesi ilk ekranda değil, Kulüp metni uzun) 9,2.

Ölçüm: `olcum.md` (5 oyun günü, `--days 5`). Otomatik: Teknik 10, Teknik görsel 10, Kullanım kolaylığı 9,5.

## Yeni başlık: Arayüz kullanım kolaylığı
`tools/denetim/denetle.py` artık her ekran için kaydırmadan görünen alanı ölçüyor:
- İlk ekranda basılabilir bir eylem var mı (sayfada hiç eylem yoksa eksik sayılmaz; bilgi ekranları muaf)
- İlk ekranda kaç kelime okunuyor (ortalama 60'ı, ekran başına 90'ı geçerse ceza)
- Yeni oyuncu ilk satışa ve ilk sözleşmeye kaçıncı dokunuşta varıyor
- Dokunuşların ne kadarı yalnızca sekme değiştirmek (boşa gezinme)
- Kaç kez onay penceresi çıkıyor

## Bu turda yapılan
1. **Kullanım kolaylığı 7,4 → 9,5 (otomatik).**
   - Ana ekrandaki "Süt hazır" satırında artık "Pazara koy" var: piyasa fiyatıyla tek dokunuşta pazara koyar,
     Sat ekranına gitmeye gerek yok. Sözleşmeye ayrılan malı koymaz. Sekme değiştirme %43 → %11.
   - Şirket rozeti yalnızca yapılacak iş varken (yollanacak mal) yanıyor; ana ekran aynı işi zaten sunuyorsa yanmıyor.
   - "Hepsini toptancıya sat" yalnızca depo dolunca öne çıkıyor (önceden her 20 dakikada bir onay penceresi açtırıyordu).
   - Telefonda başlık görseli ince şerit oldu; ilk ekranda içerik ve düğme görünüyor.
   - Depo'da bekleyen malın yanında "Sat", malı olmayan sözleşmede "Pazardan al" düğmesi.
   - Artırma, İşçiler ve Yatırım açıklamaları "?" ipuçlarına taşındı.
2. **Mevsim olayı kararı (oynanış).** Olaylar artık toptan fiyatı da etkiliyor: talep olayı fiyatı çeker (festival
   bölgesel, yarı etki), verim olayı arzı değiştirip fiyatı ters yönde iter (kuraklık pahalandırır, bereket ucuzlatır).
   Olay bir gün önce duyurulunca Gündem kartında oyuncunun elindeki ya da ürettiği mal için karar satırı çıkıyor:
   "Peynir ≈%10 pahalanacak · Sakla" ya da "Süt ≈%9 ucuzlayacak · Şimdi sat". Saklanan mal olay başlayana dek
   topluca satışa ve otomatik pazara konmuyor; olay başlayınca haber geliyor.
3. **₺5 mn hedefi** artık "Kasan ve pazardaki malın ₺5 mn olsun": pazara mal koyan oyuncuda hedef geç tutuyordu.
4. **Yatırım:** paranın dağılımı şeridi (kasa, mevduat, döviz/altın, hisse) ve renk açıklaması.
   **Kredi:** borç/kalan limit şeridi, her kredinin taksit ilerleme çubuğu.
   **Gazete:** gün başlıkları, habere göre renkli şerit ve simge (ödül, sezon, piyasa, banka, işçi, olay), manşet büyük.

## Yeni oyuncu botu (5 oyun günü)
- Net değer ₺2,5 mn → ₺7,3 mn (+%192), hiçbir 6 saatlik dilimde düşmedi. İlk satış 5., ilk sözleşme 7. dokunuşta.

## Denge testi (16 strateji × 3 tohum × 59 gün, `--no-bowling`)
Olayların fiyat etkisi akıllı oyuncuyu ödüllendiriyor: akıllı bot ₺313 → ₺368 mn, kredi ₺215 → ₺260 mn,
az çalışan ₺45 → ₺62 mn. Sıradan yollar değişmedi (tek tarla ₺29 → ₺28 mn, dükkân ₺40 mn). Olay avcısı bot ₺1,8 → ₺2,5 mn,
borsanın (₺2,3 mn) hemen üstünde ama sınırın içinde. 14 sınırdan 12'si geçti; kalan ikisi (fabrika yolu eşiği 10 tohum için,
endeks %33 / mevduat %36) önceki turlarda da kalıyordu.

## 9'a kalan
- **Estetik görsel (8,9):** Kulüp ve Sat ekranları hâlâ yazı ağırlıklı; ürün kartlarında fiyat grafiği yok.
- **Oynanış (8,9):** Olay kararı ve günlük iş var. Orta oyunda (10.+ gün) fabrika yoluna geçişi öneren bir şey yok;
  yeni oyuncu botu 5 günde hâlâ tek tarlada kalıyor.
