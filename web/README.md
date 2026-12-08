# Kutadgu Bilig — İnteraktif Web Portalı

Yusuf Has Hacib'in 1069 tarihli eseri **Kutadgu Bilig** için hazırlanmış, sıfır harici bağımlılığa sahip (saf HTML5, CSS3 ve ES2022 JavaScript) etkileşimli tek sayfa web portalıdır.

## Özellikler ve Modüller

- **Tema Desteği:** Üst çubuktan **Gece (Lapis Lazuli & Varak Altın)** ve **Gündüz (Sıcak Parşömen & Mürekkep)** görünümleri arasında anlık geçiş yapılabilir; seçim tarayıcıda saklanır.
- **I. Beyit Kütüphanesi:**
  - Rastgele hikmet beyiti öne çıkarma kartı (*Yeni Hikmet Getir* + *Panoya Kopyala*).
  - Karahanlıca, Türkçe, İngilizce, yorum, etiket ve beyit numarası üzerinde anlık arama.
  - Kategori ve konuşmacı filtreleri; *Hepsi*, *Karahanlıca + Türkçe* ve *Türkçe + İngilizce* görünüm modları; sayfalı yükleme ve kart bazlı kopyalama.
- **II. Kavram Sözlüğü:**
  - Terimler, varyantlar, köken (etimoloji), bağlam, ilişkili karakter ve karşıt/tamamlayıcı kavram çiftleri (`pair`) üzerinde anlık arama ve alan (`domain`) filtreleme.
- **III. 85 Bab Atlası:**
  - 5 anlatı perdesi (`acts`) filtreleri, bab arama, beyit aralıkları, konuşmacılar, temalar ve ilgili beyitlere tek tıkla geçiş.
- **IV. Dört Sütun & Adalet Dairesi Simülatörü:**
  - Kün Togdı, Ay Toldı, Ögdülmiş ve Odgurmış sütunları ile 5 halkalı Adalet Dairesi (Beyit 2057–2058) üzerinde *Çarkı Bozmaya Bas* etkileşimiyle zincirleme çöküş ve denge onarım simülasyonu.
- **V. Bilgelik Sınavı (Quiz):**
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

- `web/index.html` — Tek sayfa uygulama iskeleti ve 5 modül yapısı
- `web/styles.css` — Lapis/altın ve parşömen/mürekkep temalı duyarlı tasarım
- `web/app.js` — Veri yükleme sözleşmesi (`window.KUTADGU_DATA` + paralel `fetch` yedeği) ve 5 etkileşimli modül mantığı
- `web/data-bundle.js` — `tools/build_web_bundle.py` tarafından üretilen birleşik veri paketi
