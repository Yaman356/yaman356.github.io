# Ticarium oyun rehberi: bütün sistemler

21 Kasım 2026, Ticarium 2.21.0. Telefonda oynanarak ve ekranlar okunarak çıkarıldı. Rakamlar oyun doları ($); ₺ olanlar gerçek para.

## Para birimleri

| Birim | Ne işe yarar | Nereden gelir |
|---|---|---|
| Nakit ($) | Her şey | Mağaza satışı, ihale, ek iş, restoran |
| Ticarium Coin (jeton) | Restoran rafı açma/yükseltme, sipariş reddetme, bazı hızlandırmalar | Günlük ödül, görevler, reklamlı coin sandığı |
| Elmas | Paket içerikleri, CEO yarışı | Ücretli paketler |
| Altın külçe | (görülmedi) | Paketler |
| Şans parası | Şanslı Çekiliş | Günde 1 ücretsiz, ücretli paketler |

"B" bin, "M" milyon, "Mr" milyar demek.

## Kilit zinciri

Mağaza (başlangıç) → Tarım $1,25M → Hayvancılık $5M → Sanayi $20M → Maden $80M → Araziler (madenden sonra).

- Ar-Ge merkezi: $1M, kurulumu 1 gün; ürün kalitesini artırıyor.
- İnovasyon Merkezi: $250M; 3. seviye Ar-Ge ister, 80 seviye üstü ürünler için.

## Mağazalar

- **Satış:** oyuncudan ya da sistem ajansından mal alınıyor, lojistik depoya geliyor, "Rafları doldur" ile rafa geçiyor ve satılıyor.
- **Fiyat:** fiyat esnek; önizlemedeki "stok bitiş süresi" talebi gösteriyor. En kârlı fiyat çoğunlukla tavanın %20–40 altında.
- **Satıcı seçimi:** oyuncu satıcılar sistemden %30–40 ucuz olabiliyor; nakliye km'ye bağlı.
- **Yükseltme:** mağaza seviyesi $87.500 (+4.000 raf). Yönetim merkezi seviyesi mağaza sayısını artırıyor (4. seviye = 4 mağaza).
- **Tanıtım:** broşür (1 kart, +%10, 24 sa), gazete (2 kart, +%25, 24 sa). Aynı anda tek tanıtım geçerli.
- **Vergi:** ürüne göre %1–20. Haftalık birikiyor, 3 gün içinde ödeniyor; gecikirse üretim ve depo alımı duruyor.

## Devlet ihalesi (en kârlı sistem)

1. Ürün depoda yeterliyse kart "Depon bu ihale için … karşılıyor" der; değilse önce depoya alınır.
2. İhale "Almak İçin Süre" içinde alınır, ardından ~23–36 dakika içinde araç gönderilmelidir.
3. Kazanç malın yaklaşık 1,5–2 katı; ceza %25.

Araç sistemi:

- **Araç türü birime bağlı:** sıvı → Transet Cargo (7.000 l), adet → Diablo XL (3.500), tanker → CMB Tanker. Tır + dorse 12.000 taşıyor.
- **Sürücü:** her aracın ehliyet tipine uygun sürücü ister. İşe alma ~$3–20 bin; tecrübeli sürücü pahalı.
- **Garaj:** seviye 1 tek araç; seviye 2 $1M, 1 saat, 2 araç; seviye 3 $2,5M. 3 günde bir bakım $25 bin.
- **Tır ve dorse:** T-Max $750 bin, Atso $1 milyon (ehliyet B0, dorse gerekli). Dorseler yalnızca tıra bağlanıyor ve garajda ayrı yer kaplıyor (2. seviye: 2 araç + 4 dorse).

  | Dorse | Kapasite | Ehliyet | Fiyat |
  |---|---|---|---|
  | Açık | 25.000 | B1 | $100 bin |
  | Havuz | 20.000 | B4 | $125 bin |
  | Tenteli | 12.000 | B2 | $140 bin |
  | Tanker | 25.000 | B5 | $160 bin |
  | Frigo | 10.000 | B3 | $200 bin |

  Her ihale kartı uygun kamyoneti ve uygun dorseyi ayrı ayrı yazıyor (ör. fındık: Açık Dorse 25.000 veya Transet 7.000).
- **İhale süresi:** alındıktan sonra bütün teslimat için geçerli, mesafeyle orantılı (≈ km × 0,25 dk). Tek yön bunun yaklaşık üçte biri, yani en fazla 2 sefer sığıyor. Bir ihaleye aynı türden birden çok araç atanabiliyor.
- **Mağaza yeri:** mağaza kurarken ülke ve il seçiliyor; ekranda nüfus ve o ildeki mağaza sayısı var (Türkiye'de mağaza başına 39 ile 452 kişi arası). Nakliye mesafesi gösterilmiyor ama maliyeti belirgin biçimde artırıyor.
- **İkinci el araç pazarı:** oyuncu ilanları çoğunlukla sıfırından pahalı. Sisteme anında satış değerin ~1/3'ü.
- **Operasyon gücü:** yalnızca kartla yükseltmeden gelir, her yükseltme +1.000. 20.000'de Antibiyotik ihaleleri açılıyor, sonra her 20.000'de bir yeni ürün.
  - Kazanç Gücü ihale gelirini, Kapasite Gücü araç kapasitesini artırıyor; Tecrübe Gücü sürücü ikramiyesini azaltıyor.
  - Ücretsiz kart günde 1 (Devlet İhalesi → Teklifler).

## Ek İşler

- Hamallık işi 5 dakika sürüyor, 15 enerji yiyor, 2 yuva var. Normal iş $2.500, roket kartıyla (Boost) $5.000 ve bütün katılımcılara 2 kat.
- Kendi ilanını açınca başka oyuncular katılıyor.
- Seviye yükseltme $50 bin ve 12 saat: daha çok enerji ödülü ve yeni iş türü.

## Restoran

- **Sipariş:** sipariş başlatılıyor (2 enerji), malzemeler sırayla bandın ilk yuvasına sürükleniyor; hot dog için sosis → ketçap → mayonez → ekmek. ~14 saniye hazırlanıyor, ardından "Teslim Et".
- **Süre ve kazanç:** müşterinin sabrı ~20–25 saniye. Sipariş başına ~$520–600, restoran kasasına giriyor; kasa ayrıca nakde aktarılıyor.
- **Malzeme:** lojistik depodan "Malzeme Getir → Dönüştür" ile rafa geliyor; depoda yoksa satıcıdan alınıyor.
- **Ödüller:** haftalık restoran hedefi (teslim edilen sipariş tutarı) basamaklı ödül veriyor.

## Banka

- **Vadeli mevduat:** en az $500 bin, en fazla eldeki nakit. Oranlar 1 gün %1, 3 gün %5, 7 gün %10. Erken bozunca faiz gidiyor, ana para geri geliyor.
- **Finansman (kredi):** 1 gün %10, 3 gün %15, 7 gün %20, 10 gün %25.

## Günlük döngü (en verimli sıra)

1. Günlük ödül, ücretsiz operasyon kartı → en ucuz yükseltme.
2. Ücretsiz çekiliş jetonu → 1 çevirme.
3. Dört mağazaya gazete tanıtımı.
4. Mağazaları doldur ve fiyatla (40 dakikada bir).
5. Boşta araçlara ihale.
6. Ek iş: roketli ilan aç, boş yuvalara katıl.
7. Restoran siparişleri.
8. Görev ödülleri ve puan sandıkları (40/80/120/160/200).

## Etkinlikler

- **Şanslı Çekiliş:** şans parasıyla çevriliyor; ödüller tanıtım kartı, VIP süresi, hızlandırma, kart.
- **CEO'ların Yarışı:** anahtar topla; 1.000 / 2.000 / 4.000 basamak ödülü ve sıralama ödülü (postayla geliyor).
  - Anahtar kaynakları: ek iş enerjisi harcamak +4, booster/hızlandırma kullanmak +20, elmaslı paket +5.
- **Haftalık Restoran Hedefi:** sipariş tutarına göre basamak ödülü.

## Çanta

Tanıtım, kalite, Ar-Ge limiti, ek iş roketi, restoran enerjisi, ek iş enerjisi, hız değiştirme, eksper raporu, ihale yenileme kartları ve sandıklar burada birikiyor. **Sandıklar kendiliğinden açılmıyor**; postadaki ödüller de "Topla" denmeden gelmiyor.
