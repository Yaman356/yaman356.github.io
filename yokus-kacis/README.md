# Yokuş Kaçışı

Yokuşlardan kaçan araba oyunu. Oyuncu, koyu yeşil 90'lar sonu 3 kapılı bir hatchback kullanır. Tek dosyalık HTML5 oyun (`www/index.html`), Android ve iOS için **Capacitor** ile paketlenir.

## Oynanış
- Parmağını sağa-sola sürükleyerek serbestçe direksiyon çevir (klavyede ← →).
- Parmağını aşağı çekip tutarsan araba yavaşlar (klavyede ↓).
- Ara sokakta park etmiş arabalar ve yola taşan eski binalar yüzünden daralan kısımlar var: çarpmak can götürür.
- Küçük tümsekleri tekerlerinin arasından geçir, kasislerin boşluklarına tekerlerini denk getir (bonus puan). Kasisten yavaş (yaklaşık 25 km/sa altı, hız göstergesi yeşil) geçersen can gitmez. Büyük yokuşların etrafından dolaş.
- Karşıdan sık sık araç gelir (bazen 2-3 araçlık konvoy): kendi şeridinden (ekranda sol) gider, park etmiş arabaların etrafından dolaşır. Geldiği bölümde tümsek/kasis olmaz. Sağdan sıyırmadan geç (+20); çarparsan can gider.
- Tekerin tümseğe çarparsa **1 can gider** ve telefon titrer. **5 can** bitince oyun biter.
- Sokak dar: iki yana park edilmişken karşıdan araç gelirse aradan zor sığarsın.
- Zaman geçtikçe araba hızlanır (her 20 saniyede "Hız artıyor!" uyarısı).
- Titreşim ve ses menüden açılıp kapatılabilir.

Titreşim: Uygulamada `@capacitor/haptics` kullanılır (Android + iPhone). Tarayıcıda `navigator.vibrate` kullanılır
(Android Chrome'da çalışır; iPhone Safari web'de titreşime izin vermez, App Store sürümünde çalışır).

## Mağaza derlemesi

```bash
cd yokus-kacis
npm install
npx cap add android      # Android Studio gerekir
npx cap add ios          # macOS + Xcode gerekir
npx cap sync
```

### Google Play
1. `npm run android` → Android Studio açılır.
2. `android/app/src/main/AndroidManifest.xml` içinde activity'ye `android:screenOrientation="portrait"` ekle.
2. İkon: `npx @capacitor/assets generate` (önce `assets/icon.png` 1024×1024 koy).
3. Build ▸ Generate Signed Bundle ▸ **AAB** → Play Console'a yükle.
4. Gizlilik politikası: oyun veri toplamaz (yalnızca rekor cihazda tutulur).

### App Store
1. `npm run ios` → Xcode açılır (macOS gerekir).
2. Signing & Capabilities'te Team seç, Bundle ID: `com.archyntech.yokuskacisi`.
3. Deployment Info ▸ yalnızca Portrait.
4. Product ▸ Archive ▸ App Store Connect'e yükle.

Paket kimliği ve ad `capacitor.config.json` içinde değiştirilebilir.
