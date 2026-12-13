# Kutadgu Bilig — İnteraktif Web Portalı

Yusuf Has Hacib'in 1069 tarihli eseri **Kutadgu Bilig** için hazırlanmış, sıfır harici bağımlılığa sahip (saf HTML5, CSS3 ve ES2022 JavaScript) etkileşimli tek sayfa web portalıdır.

## Özellikler ve Modüller

- **Tema & Kısayol Desteği:** Üst çubuktan **Gece (Lapis Lazuli & Varak Altın)** ve **Gündüz (Sıcak Parşömen & Mürekkep)** görünümleri arasında anlık geçiş yapılabilir; seçim ve yer imleri tarayıcıda saklanır. Klavye kısayolları (`/`, `1`–`7`, `T`, `Esc`) ve URL hash derin bağlantıları (`#beyitler`, `#munazaralar`, `#analitik` vb.) desteklenir.
- **I. Beyit Kütüphanesi:**
  - Rastgele hikmet beyiti öne çıkarma kartı (*Yeni Hikmet Getir* + *Panoya Kopyala*).
  - Karahanlıca, Türkçe, İngilizce, yorum, etiket ve beyit numarası üzerinde anlık arama.
  - Kategori ve konuşmacı filtreleri; **Favoriler (`★`)** yer imleme, **Markdown Dışa Aktarım (`.md`)**; *Hepsi*, *Karahanlıca + Türkçe* ve *Türkçe + İngilizce* görünüm modları.
- **II. Kavram Sözlüğü:**
  - Terimler, varyantlar, köken (etimoloji), bağlam, ilişkili karakter ve karşıt/tamamlayıcı kavram çiftleri (`pair`) üzerinde anlık arama, favorileme ve alan (`domain`) filtreleme.
- **III. 85 Bab Atlası:**
  - 5 anlatı perdesi (`acts`) filtreleri, bab arama, beyit aralıkları, konuşmacılar, temalar ve ilgili beyitlere tek tıkla geçiş.
- **IV. Dört Sütun & Adalet Dairesi Simülatörü:**
  - Kün Togdı, Ay Toldı, Ögdülmiş ve Odgurmış sütunları ile 5 halkalı Adalet Dairesi (Beyit 2057–2058) üzerinde *Çarkı Bozmaya Bas* etkileşimiyle zincirleme çöküş ve denge onarım simülasyonu.
- **V. Büyük Münazaralar (Diyalog Tiyatrosu):**
  - 5 büyük felsefi münazara sahnesini karakter renk kodlu karşılıklı diyalog görünümünde, paralel dil geçişleriyle, tıklanabilir kavram etiketleriyle ve felsefi sentez kutusuyla inceleme.
- **VI. Külliyat Analitik & Mütekarib Aruz Laboratuvarı:**
  - Canlı Karahanlıca heceleyici ve *fe'ûlün fe'ûlün fe'ûlün fe'ûl* (`• – – | • – – | • – – | • –`) uyum ölçeri + kategori, konuşmacı, kavram alanı ve 5 perde dağılımını gösteren tıklanabilir çubuk grafikler.
- **VII. Bilgelik Sınavı (Quiz):**
  - Yüklenen kavram, karakter, Adalet Dairesi ve beyit verilerinden dinamik üretilen 10 soruluk çoktan seçmeli sınav, anlık açıklama ve final rütbesi (*Yolcu → Bitigçi → Yalavaç → Uluğ Hacib → Bilge Vezir*).

## Çalıştırma Yöntemleri

### 1. Doğrudan `file://` ile Sunucusuz Açma
Portal, `web/data-bundle.js` dosyası mevcut olduğunda hiçbir web sunucusu gerektirmeden doğrudan tarayıcıda açılabilir:

1. Depo kök dizininde paket üretici betiği çalıştırın (henüz üretilmediyse):
   ```bash
   python tools/build_web_bundle.py
   ```
2. Ardından `web/index.html` dosyasını tarayıcınızla doğrudan açın (`file:///.../web/index.html`).

### 2. Yerel HTTP Sunucusu ile Çalıştırma (`python -m http.server`)
`data-bundle.js` olmadan da JSON dosyalarını (`../data/*.json`) doğrudan yüklemek için depo kök dizininden yerel bir HTTP sunucusu başlatabilirsiniz:

```bash
python -m http.server 8000
```

Ardından tarayıcınızda şu adresi açın:
```text
http://localhost:8000/web/
```

## Dosya Yapısı

- `web/index.html` — Tek sayfa uygulama iskeleti ve 7 modül yapısı
- `web/styles.css` — Lapis/altın ve parşömen/mürekkep temalı duyarlı tasarım
- `web/app.js` — Veri yükleme sözleşmesi (`window.KUTADGU_DATA` + paralel `fetch` yedeği) ve 7 etkileşimli modül mantığı
- `web/data-bundle.js` — `tools/build_web_bundle.py` tarafından üretilen birleşik veri paketi
