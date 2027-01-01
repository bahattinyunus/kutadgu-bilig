# Kutadgu Bilig — İnteraktif Web Portalı

Yusuf Has Hacib'in 1069 tarihli eseri **Kutadgu Bilig** için hazırlanmış, sıfır harici bağımlılığa sahip (saf HTML5, CSS3 ve ES2022 JavaScript) etkileşimli tek sayfa web portalıdır.

## Özellikler ve Modüller

- **Tema & Kısayol Desteği:** Üst çubuktan **Gece (Lapis Lazuli & Varak Altın)** ve **Gündüz (Sıcak Parşömen & Mürekkep)** görünümleri arasında anlık geçiş yapılabilir; seçim, sınav rekorları ve yer imleri tarayıcıda saklanır. Global **`Ctrl+K` Komut Paleti**, klavye kısayolları (`/`, `1`–`9`/`0`, `T`, `Esc`) ve URL hash derin bağlantıları (`#beyitler`, `#munazaralar`, `#analitik`, `#teskilat`, `#kozmoloji`, `#literatur` vb.) desteklenir.
- **I. Beyit Kütüphanesi:**
  - Tarihe bağlı deterministik **Günün Beyti** ve rastgele hikmet beyiti öne çıkarma kartı (*Günün Beyti* + *Yeni Hikmet Getir* + *Panoya Kopyala*).
  - Karahanlıca, Türkçe, İngilizce, yorum, etiket ve beyit numarası üzerinde anlık arama; tıklanabilir `#etiket` filtreleri ve tek tıkla **Aruzda Çöz** bağlantısı.
  - Kategori ve konuşmacı filtreleri; **Favoriler (`★`)** yer imleme, **Markdown (`.md`) ve CSV (`.csv`) Dışa Aktarım**; *Hepsi*, *Karahanlıca + Türkçe* ve *Türkçe + İngilizce* görünüm modları.
- **II. Kavram Sözlüğü:**
  - Terimler, varyantlar, köken (etimoloji), bağlam, ilişkili karakter ve karşıt/tamamlayıcı kavram çiftleri (`pair`) üzerinde anlık arama, favorileme, alan (`domain`) filtreleme ve *İlgili Beyitleri Ara* bağlantısı.
- **III. 85 Bab Atlası:**
  - 5 anlatı perdesi (`acts`) filtreleri, bab arama, beyit aralıkları, konuşmacılar, temalar ve ilgili beyitlere tek tıkla geçiş.
- **IV. Dört Sütun & Adalet Dairesi Simülatörü:**
  - Kün Togdı, Ay Toldı, Ögdülmiş ve Odgurmış sütunları üzerinde **çoklu sütun stres testi** ve **canlı Devlet Sağlığı Göstergesi (`%0–%100`)** ile 5 halkalı Adalet Dairesi (Beyit 2057–2058) zincirleme çöküş ve onarım simülasyonu.
- **V. Büyük Münazaralar (Diyalog Tiyatrosu):**
  - 10 büyük felsefi münazara sahnesini (40 tur) karakter renk kodlu karşılıklı diyalog görünümünde, paralel dil geçişleriyle, tıklanabilir kavram etiketleriyle ve felsefi sentez kutusuyla inceleme.
- **VI. Külliyat Analitik, Mütekarib Aruz Laboratuvarı & Konkordans:**
  - İki dizelik (çok satırlı) Karahanlıca heceleyici, *fe'ûlün fe'ûlün fe'ûlün fe'ûl* (`• – – | • – – | • – – | • –`) uyum ölçeri, **imale/zihaf tanısı**, **Karahanlıca Konkordans (en sık geçen 16 tıklanabilir sözcük)** ve tıklanabilir çubuk grafikler.
- **VII. Bilgelik Sınavı (Quiz):**
  - Kavram, karakter, Adalet Dairesi, beyit, **devlet makamları ve münazaralardan** dinamik üretilen 10 soruluk sınav, `localStorage` tabanlı **kişisel rekor şeridi**, anlık açıklama ve final rütbesi (*Yolcu → Bitigçi → Yalavaç → Uluğ Hacib → Bilge Vezir*).
- **VIII. Karahanlı Devlet Teşkilatı & Toplumsal Sözleşme:**
  - 4 yönetişim kanadı filtresiyle 12 devlet makamı, Bab Atlası bağlantısı, **yan yana Makam Karşılaştırıcı**, Bab 38 **3+3 Toplumsal Sözleşme** ve **5 Ortak Kırmızı Çizgi**.
- **IX. Kozmoloji & Toplumsal Zümreler Atlası:**
  - Bab 5'teki **7 gezegen (*Yeti Kök*)**, **12 burç (*Ükek*)**, **4 unsur (*Tört Töz*)** ve Bab 57–67 arasında tanımlanan **11 toplumsal zümre** için etkileşimli filtreleme ve Bab Atlası bağlantıları.
- **X. Küresel Literatür, Nüshalar & Çok Dilli Arşiv:**
  - Crossref, Open Library ve Internet Archive'dan çekilen **200 tekil akademik yayın**, **3 ana yazma nüsha**, **16 tarihî neşir**, **22 maddelik tarihî kronoloji**, **21 Wikidata dünya dili (`Q1753178`)**, TR/EN ansiklopedik özetler ve filtrelenmiş kaynakça **Markdown (`.md`) dışa aktarımı**.
- **XI. Görsel Galeri & Hikmet Tabloları:**
  - 11. yüzyıl Karahanlı el yazması estetiğiyle **Nano Banana** kullanılarak üretilen **8 özgün illüstrasyon**, tema filtreli galeri (`Tümü`, `Siyaset & Hukuk`, `Felsefe & Diyalog`, `Sembolizm & Kozmoloji`), tam ekran **Lightbox** modal (`ArrowLeft`/`ArrowRight`/`Esc`), çok dilli imza beyitleri, panoya kopyalama ve ilgili beyitlere tek tıkla geçiş.
- **XII. Dîvân Karar Simülatörü:**
  - 12 tarihî-alegorik Karahanlı yönetişim ve ahlak ikilemi; 4 canlı sütun göstergesi (**Köni Törü**, **Kut**, **Ukuş**, **Akıbet**), deterministik skorlama, en iyi skor kaydı (`localStorage`), Yusuf Has Hacib hükmü ve **Markdown (`.md`) Hükümdarlık Karnesi dışa aktarımı**.
- **XIII. Medeniyetler & Kavram Ağı:**
  - Yusuf Has Hacib'in 10 dünya düşünürüyle **6 eksenli canlı SVG radar grafiğinde** karşılaştırılması, tıklanabilir Bab/Kavram bağlantıları ve 16 düğüm / 24 ilişkiden oluşan etkileşimli **Kavram Takımyıldızı (Knowledge Graph)**.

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

- `web/index.html` — Tek sayfa uygulama iskeleti, 13 modül ve global komut paleti yapısı
- `web/styles.css` — Lapis/altın ve parşömen/mürekkep temalı duyarlı ve baskıya hazır (`@media print`) tasarım
- `web/app.js` — Veri yükleme sözleşmesi (`window.KUTADGU_DATA` + paralel `fetch` yedeği) ve 13 etkileşimli modül mantığı
- `web/data-bundle.js` — `tools/build_web_bundle.py` tarafından üretilen birleşik veri paketi
