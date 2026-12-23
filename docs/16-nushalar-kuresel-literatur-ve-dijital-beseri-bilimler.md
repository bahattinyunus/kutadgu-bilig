# 16. Yazma Nüshalar, Küresel Literatür, Çok Dilli Miras ve Dijital Beşerî Bilimler

> *"Kitâb atı urdum Kutadgu Bilig / Kutadsu okıglıka tutsu elig."*  
> *(Kitabın adını Kutadgu Bilig koydum; okuyana kutlu olsun ve ona el uzatıp yol göstersin.)* — **Yusuf Has Hacib**, **Beyit 350**

![Kutadgu Bilig Nüsha Şeceresi, Küresel Literatür ve Kozmolojik Düzen](../assets/nushalar-ve-kozmoloji.svg)

Bu monografi, *Kutadgu Bilig*'in 11. yüzyıldan bugüne ulaşmasını sağlayan **üç ana yazma nüshanın kodikolojik tarihini**, **1870'ten günümüze uluslararası çeviri ve neşir geleneğini**, açık akademik API'lerden derlenen **200 tekil bilimsel/bibliyografik kaydı** ve bu depodaki **dijital beşerî bilimler (Digital Humanities)** veri hattının mimarisini inceler.

---

## 1. Üç Ana Nüshanın Kodikolojisi ve Metin Şeceresi

Yusuf Has Hacib'in 1069–1070 yılında Kaşgar'da Tabgaç Buğra Han'a sunduğu özgün nüsha günümüze ulaşmamıştır. Ancak üç farklı coğrafya ve yazı geleneğinde korunan **üç temel yazma tanık**, eserin neredeyse eksiksiz biçimde yeniden kurulmasına imkân tanır:

```mermaid
flowchart TD
    O["Özgün Nüsha (1069–1070, Kaşgar)<br/>Tabgaç Buğra Han'a sunulan metin"] --> F["Fergana / Namangan Nüshası<br/>Arap harfli • 13. yy sonu – 14. yy başı<br/>~6.095 beyit • Taşkent"]
    O --> K["Mısır / Kahire Nüshası<br/>Arap harfli • 14. yy ortaları<br/>~5.700 beyit • Kahire"]
    O --> V["Viyana / Herat Nüshası<br/>Uygur harfli • 1439<br/>~5.400 beyit • Viyana"]
    F --> TDK["TDK Tıpkıbasımları (1942–1943)"]
    K --> TDK
    V --> TDK
    TDK --> A["Reşit Rahmeti Arat Eleştirel Neşri<br/>I: Metin (1947) • II: Çeviri (1959) • III: İndeks (1979)<br/>6.645 Beyit • 173 Dörtlük • 85 Bab"]
    A --> G["Küresel Çeviriler &amp; Dijital Külliyat<br/>EN (1983) • RU (1983) • UZ (1971) • UG (1984) • data/*.json"]
```

| Nüsha | Alfabe | İstinsah | Saklandığı Kurum | Keşif | Filolojik Rol |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Fergana (Namangan)** | Arap | 13. yy sonu – 14. yy başı | Özbekistan Bilimler Akademisi, Taşkent | Zeki Velidi Togan (1913) | En eski ve en hacimli yazma; Arat neşrinin ana omurgasıdır. |
| **Mısır (Kahire)** | Arap | 14. yy ortaları | Dârü'l-Kütüb, Kahire | Bernhard Moritz (1896) | Memlük kültür çevresinden; Arapça/Farsça imla ve eksik beyit kontrolü sağlar. |
| **Viyana (Herat)** | Uygur | 1439 (H. 843) | Avusturya Millî Kütüphanesi, Viyana | J. von Hammer (1796) | Uygur harfli bilinen tek nüsha; Avrupa Türkolojisinin ilk tanıdığı yazmadır. |

Üç yazmanın **birlikte okunması** zorunludur; zira her biri kendi istinsah çevresinin dil izlerini (Viyana'da Uygur yazım alışkanlıkları, Kahire'de yer yer Kıpçakça/Oğuzca etkiler) ve sayfa/beyit eksiklerini taşır. Arat'ın 1947 neşri bu üç tanığın eleştirel karşılaştırmasından doğan **6.645 beyit ve 173 dörtlük** ile evrensel standarttır.

---

## 2. Uluslararası Neşir ve Çeviri Geleneği (1870–Günümüz)

*Kutadgu Bilig*, 19. yüzyılın ikinci yarısından itibaren yalnızca Türk edebiyatının değil, **dünya siyaset felsefesi ve Orta Çağ çalışmalarının** ortak mirası hâline gelmiştir:

* **Öncü Avrupa Türkolojisi:** Hermann Vámbéry (1870) eseri ilk kez Batı bilim dünyasına tanıtmış; Wilhelm Radloff (1891–1910) Viyana nüshasını tam transkripsiyon ve Almanca çeviriyle yayımlamıştır.
* **Türkistan ve Tıpkıbasım Hamlesi:** Abdurauf Fıtrat (1925–1928) Fergana nüshasını Özbek sahasında tanıtmış; Türk Dil Kurumu 1942–1943 yıllarında üç yazmanın da tıpkıbasımını yayımlayarak tenkitli metin çalışmasının önünü açmıştır.
* **Arat Standardı (1947–1979):** *Metin* (1947), *Çeviri* (1959) ve ölümünden sonra öğrencileri tarafından tamamlanan *İndeks* (1979), eseri hem filolojik hem kavramsal açıdan tam taranabilir bir klasiğe dönüştürmüştür.
* **Küresel Tam Çeviriler:** Kayum Kerimov'un Özbekçe (1971), Robert Dankoff'un İngilizce (*Wisdom of Royal Glory*, 1983), S. N. İvanov'un Rusça (*Blagodatnoye Znaniye*, 1983), Uygur bilginlerinin modern Uygurca (1984) ve Askar Egeubay'ın Kazakça (1986) neşirleri eseri uluslararası kanona taşımıştır.
* **Çok Dilli Varlık Kaydı (Wikidata `Q1753178`):** [`data/dunya_arsivi.json`](../data/dunya_arsivi.json) dosyasında eserin **21 farklı dünya ve Türk dilindeki** adlandırmaları (`حكمة السعادة`, `福乐智慧`, `クタドゥグ・ビリグ`, `Құтадғу білік`, `قۇتادغۇبىلىك`, `Кутадгу Билиг`, `Qutadgʻu bilig` vb.) ve uluslararası otorite kimlikleri (`VIAF: 35170283816862402541`, `TDV İA: kutadgu-bilig`, `NDL: 033206331`) kayıtlıdır.

---

## 3. Küresel Akademik Literatür Tablosu (Açık Veri Çekimi)

Depomuzdaki [`tools/fetch_external_data.py`](../tools/fetch_external_data.py) betiği, üç büyük açık akademik veritabanından **ilgili alan filtresi** ve **DOI/başlık tekilleştirmesi** uygulayarak [`data/literatur.json`](../data/literatur.json) veri setini üretir:

| Veri Kaynağı | Tekil Kayıt | İçerik Özelliği |
| :--- | :---: | :--- |
| **Crossref REST API** | **130** | Hakemli makale, kitap, kitap bölümü, bildiri, DOI ve atıf sayıları (`is-referenced-by-count`). |
| **Open Library API** | **55** | Uluslararası kütüphane katalog kayıtları, ilk baskı yılları, ISBN ve yayınevi bilgileri. |
| **Internet Archive API** | **15** | Açık erişim dijital tıpkıbasımlar ve tarihî baskılar (indirme sayılarıyla birlikte). |
| **Toplam Tekilleştirilmiş Külliyat** | **200** | **1870–2026** yılları arasını kapsayan, **158 toplam Crossref atıflı** doğrulanmış yayın. |

Yayın türleri bakımından derleme **118 hakemli makale**, **56 kitap**, **12 dijital metin**, **6 kitap bölümü**, **5 bildiri** ve diğer açık veri/görsel kayıtlarından oluşur. Ham taramada yakalanan **263 ilgili kayıt**, DOI ve normalize edilmiş başlık anahtarlarıyla **200 tekil esere** indirilmiştir.

> [!NOTE]
> Crossref'in atıf sayıları özellikle 1980 öncesi ve Türkçe dergi ekosistemi için kısmi görünürlük taşır; bu nedenle `citations` alanı küresel etki için alt sınır olarak okunmalı, Türkiye Türkolojisi için [Akademik Kaynakça](../kaynakca/akademik-referanslar.md) ile birlikte değerlendirilmelidir.

---

## 4. Dijital Beşerî Bilimler ve Hesaplamalı Türkoloji Mimarisi

Bu depo, klasik bir metin antolojisinden öte **yeniden üretilebilir (reproducible) bir dijital beşerî bilimler laboratuvarı** olarak tasarlanmıştır:

1. **Çok Katmanlı JSON Şeması (`data/`):** 180 beyit/dörtlük, 125 Karahanlıca kavram, 88 bab/ek kaydı, 8 dramatik münazara sahnesi, 12 devlet makamı, 34 kozmoloji & toplumsal zümre kaydı, 200 küresel yayın ve dünya arşivi verileri tek biçimli UTF-8 JSON olarak sunulur.
2. **Açık API Veri Hattı (`tools/fetch_external_data.py`):** Yalnızca Python standart kütüphanesiyle çalışır; üçüncü taraf bağımlılık gerektirmeden Crossref, Open Library, Internet Archive, Wikidata (`Q1753178`) ve Wikipedia TR/EN verilerini yenileyebilir.
3. **Hesaplamalı Dil & Aruz Analizi (`tools/kutadgu_cli.py` & `web/`):** Çok satırlı Mütekarib aruz takti çözümleyici (`fe'ûlün fe'ûlün fe'ûlün fe'ûl`), imale/zihaf tanısı, Karahanlıca konkordans (sözcük sıklığı) ve `Ctrl+K` küresel arama indeksi.
4. **Sürekli Doğrulama (`tools/validate_repo.py` & CI):** JSON şemaları, `meta.count` tutarlılığı, bab ve karakter çapraz referansları, bayat `web/data-bundle.js` denetimi, tüm Markdown göreli bağlantıları ve SVG XML geçerliliği otomatik test edilir.

---

## 5. Depo İçi Çapraz Okuma

* Nüsha tarihçesi ve Karahanlı bağlamı: [01 — Tarihsel Arka Plan](01-tarihsel-arka-plan.md)
* Kozmoloji, yedi gezegen ve dört unsurun ayrıntılı tahlili: [10 — Kozmoloji, Astronomi ve Tıp](10-kozmoloji-astronomi-ve-tip.md)
* Ekonomi, maliye ve 3+3 toplumsal sözleşme: [15 — Ekonomi, Maliye ve Toplumsal Sözleşme](15-ekonomi-maliye-ve-toplumsal-sozlesme.md)
* Yapılandırılmış veri şemaları: [`data/README.md`](../data/README.md)
* Akademik başvuru kaynakçası: [`kaynakca/akademik-referanslar.md`](../kaynakca/akademik-referanslar.md)
