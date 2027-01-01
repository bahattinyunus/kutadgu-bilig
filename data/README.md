# Kutadgu Bilig Yapılandırılmış Veri Katmanı (`data/`)

Bu dizin, **Kutadgu Bilig** külliyatının Reşit Rahmeti Arat neşri esas alınarak dijital beşerî bilimler ve yazılım uygulamaları için yapılandırılmış, UTF-8 kodlamalı JSON veri setlerini içerir.

---

## Külliyat İstatistikleri

| Dosya | Kayıt / Öğe Sayısı | Kapsam Özeti |
| :--- | :---: | :--- |
| `beyitler.json` | **315** | 9 tematik kategoride 35'er kayıt (279 beyit + 36 dörtlük); 6 farklı konuşmacı sesi. |
| `kavramlar.json` | **140** | 5 ana alanda 28'er Karahanlıca terim, etimoloji, eşlenik/karşıt kavram ve bağlam. |
| `bablar.json` | **88** | 5 dramatik perde altında 85 babın tamamı + 3 ek manzume (`Ek-1`, `Ek-2`, `Ek-3`). |
| `karakterler.json` | **4 + 5 + 3** | 4 ana alegorik sütun, 5 halkalı Adalet Dairesi ve 3 ikincil tarihî/edebî figür. |
| `munazaralar.json` | **10 sahne** | 10 büyük dramatik felsefi münazara sahnesi (toplam 40 karşılıklı konuşma turu, paralel çeviri ve sentez). |
| `makamlar.json` | **12 makam** | 4 yönetişim kanadı, Bab 25–37 arası 12 liyakat makamı, 5 ortak kırmızı çizgi ve Bab 38 3+3 toplumsal sözleşme. |
| `kozmoloji_ve_toplum.json` | **34** | Bab 5'teki 7 gezegen (*Yeti Kök*), 12 burç (*Ükek*), 4 unsur (*Tört Töz*) ve Bab 57–67 arası 11 toplumsal zümre. |
| `literatur.json` | **200** | Crossref (130), Open Library (55) ve Internet Archive (15) açık API'lerinden tekilleştirilmiş küresel akademik yayın veritabanı (1870–2026). |
| `dunya_arsivi.json` | **3 + 16 + 22** | 3 ana yazma nüsha, 16 temel neşir/çeviri, 22 maddelik tarihî kronoloji, 21 Wikidata dili (`Q1753178`) ve 8 ansiklopedik TR/EN özet. |
| `senaryolar.json` | **12 ikilem** | Dîvân Karar Simülatörü: 36 politika seçeneği, 4 sütun etki matrisi (`adalet`, `kut`, `akil`, `vicdan`) ve 4 hükümdar arketipi. |
| `karsilastirma.json` | **10 düşünür** | 6 eksenli karşılaştırmalı siyaset felsefesi matrisi + 16 düğüm ve 24 ilişkili etkileşimli kavram ağı. |

### Kategori ve Alan Dağılımları

- **`beyitler.json` Kategorileri (her birinde 35 kayıt):** `akil-ve-bilgi`, `devlet-ve-adalet`, `dil-ve-iletisim`, `erdem-ve-hayat`, `toplum-aile-ve-egitim`, `kut-talih-ve-zaman`, `savas-diplomasi-ve-liyakat`, `dostluk-vefa-ve-insan-iliskileri`, `ruya-tabiri-ve-agitlar`.
- **`kavramlar.json` Alanları (her birinde 28 kayıt):** `devlet-ve-hukuk`, `akil-ve-bilgi`, `ahlak-ve-erdem`, `toplum-ve-meslekler`, `kozmoloji-ve-doga`.
- **`bablar.json` Perdeleri:** `giris` (11 bab), `kut-donemi` (10 bab), `devlet-teskilati` (17 bab), `uzlet-munazarasi` (29 bab), `akibet-ve-kapanis` (18 bab + 3 ek = 21 kayıt).

> **Açık API Veri Yenileme:** `literatur.json` ve `dunya_arsivi.json` dosyaları, sıfır harici bağımlılıklı [`../tools/fetch_external_data.py`](../tools/fetch_external_data.py) betiğiyle yeniden çekilebilir: `python tools/fetch_external_data.py`.

---

## Şema Açıklamaları

### 1. `beyitler.json`
Üst yapı: `{ "meta": { "title", "edition_basis", "count", "version" }, "items": [...] }`

| Alan | Tür | Açıklama |
| :--- | :--- | :--- |
| `id` | `string` | Benzersiz kimlik (`"kb-001"` .. `"kb-315"`). |
| `beyit_no` | `string` | Arat neşrindeki kesin beyit numarası (ör. `"152"`, `"2057"`) veya dürüst bölüm etiketi (ör. `"Bab 25"`, `"Bab 85 (Ek-1)"`). |
| `bab` | `integer` | İlgili bab numarası (`1`–`85`). |
| `bab_adi` | `string` | Babın Türkçe başlığı. |
| `speaker` | `string` | Konuşmacı (`"Yusuf Has Hacib"`, `"Kün Togdı"`, `"Ay Toldı"`, `"Ögdülmiş"`, `"Odgurmış"`, `"Küsemiş"`). |
| `category` | `string` | 9 tematik kategori slug'ından biri. |
| `category_label` | `string` | Okunabilir Türkçe kategori adı. |
| `tags` | `string[]` | En az 2 anahtar kavram etiketi. |
| `karahanlica` | `string` | `\n` ile ayrılmış 2 mısralı (beyit) veya 4 mısralı (dörtlük) Karahanlı Türkçesi metin. |
| `turkce` | `string` | Günümüz Türkçesi aktarımı. |
| `english` | `string` | İngilizce çevirisi. |
| `commentary` | `string` | 1–2 cümlelik bağlam ve felsefi yorum. |
| `is_dortluk` | `boolean` | Dörtlük olup olmadığını belirtir (`true` / `false`). |

### 2. `kavramlar.json`
Üst yapı: `{ "meta": { "title", "count", "version" }, "items": [...] }`

| Alan | Tür | Açıklama |
| :--- | :--- | :--- |
| `id` | `string` | Benzersiz kimlik (`"kav-001"` .. `"kav-140"`). |
| `term` | `string` | Karahanlıca ana kavram. |
| `variants` | `string[]` | Yazım ve anlam varyantları / tamlamaları. |
| `turkce` | `string` | Günümüz Türkçesi karşılığı. |
| `english` | `string` | İngilizce karşılığı. |
| `domain` | `string` | 5 kavramsal alandan biri. |
| `domain_label` | `string` | Okunabilir Türkçe alan adı. |
| `related_character` | `string` | Kavramla en güçlü biçimde özdeşleşen karakter. |
| `pair` | `string` | Karşıt veya tamamlayıcı kavram çifti. |
| `etymology` | `string` | Köken bilgisi. |
| `context` | `string` | Eserdeki felsefi ve siyasi bağlamı. |

### 3. `bablar.json`
Üst yapı: `{ "meta": { "title", "total_babs", "count", "version" }, "acts": [...], "items": [...] }`

- **`acts`:** 5 perde (`id`, `title`, `bab_range`, `summary`).
- **`items`:** 88 bölüm (`bab_no`: `1..85` veya `"Ek-1"`, `"Ek-2"`, `"Ek-3"`, `act_id`, `title`, `beyit_range`, `speakers`, `themes`, `summary`).

### 4. `karakterler.json`
Üst yapı: `{ "meta": { "title", "version" }, "pillars": [...], "adalet_dairesi": [...], "secondary_characters": [...] }`

- **`pillars`:** 4 ana sütun (`kun-togdi`, `ay-toldi`, `ogdulmis`, `odgurmis`); `id`, `name`, `meaning`, `role`, `principle`, `symbol`, `color`, `description`, `failure_mode`, `key_quote`.
- **`adalet_dairesi`:** 5 halka (`toru`, `refah`, `hazine`, `ordu`, `beka`); `id`, `step`, `title`, `karahanlica`, `description`, `if_broken`.
- **`secondary_characters`:** Küsemiş, Yusuf Has Hacib ve Tabgaç Buğra Han (`id`, `name`, `role`, `description`).

### 5. `munazaralar.json`
Üst yapı: `{ "meta": { "title", "edition_basis", "count", "version" }, "items": [...] }`

- **`items`:** 10 dramatik felsefi münazara sahnesi (`id`, `scene_no`, `title`, `subtitle`, `bab_range`, `act_id`, `participants`, `participant_ids`, `concepts`, `setting`, `turns[]`, `synthesis`).
- **`turns[]`:** Her konuşma turu için `turn_no`, `speaker`, `speaker_id`, `role`, `ref`, `karahanlica`, `turkce`, `english`.

### 6. `makamlar.json`
Üst yapı: `{ "meta": { "title", "edition_basis", "count", "version" }, "wings": [...], "items": [...], "red_lines": [...], "social_contract": {...} }`

- **`wings`:** 4 yönetişim kanadı (`egemenlik-ve-icra`, `kilic-ve-guvenlik`, `kalem-ve-diplomasi`, `hazine-ve-saray`).
- **`items`:** 12 devlet makamı (`id`, `order`, `title`, `karahanlica`, `wing`, `wing_label`, `bab`, `bab_label`, `related_pillar`, `role_summary`, `liyakat_sartlari[]`, `kirmizi_cizgiler[]`, `modern_karsilik`, `key_ref`, `key_quote`).
- **`red_lines`:** 5 ortak kırmızı çizgi (`Bor`, `Rüşvet`, `Küvezlik`, `İveklik`, `Yalgan`).
- **`social_contract`:** Bab 38 karşılıklı 3+3 haklar sözleşmesi (`halkin_haklari[]`, `beyin_haklari[]`).

### 7. `kozmoloji_ve_toplum.json`
Üst yapı: `{ "meta": {...}, "planets": [...], "zodiac": [...], "elements": [...], "social_classes": [...] }`

- **`planets` (7):** Bab 5 *Yeti Kök* gezegenleri (`Sekentir`, `Ongay`, `Kürüd`, `Yaşık`, `Sevit`, `Arzu`, `Yalçık`).
- **`zodiac` (12):** Bab 5 *On İki Ükek* burçları (`Kozı` .. `Balık`).
- **`elements` (4):** *Tört Töz* dört unsur (`Toprak`, `Suv`, `Ot`, `Yel`).
- **`social_classes` (11):** Bab 57–67 arasında tanımlanan toplumsal zümreler ve yönetim ilkeleri.

### 8. `literatur.json`
Üst yapı: `{ "meta": { "title", "count", "version", "fetched_at", "sources", "by_source", "by_type", "year_min", "year_max", "total_citations" }, "items": [...] }`

- Crossref, Open Library ve Internet Archive API'lerinden alan filtresi ve DOI/başlık tekilleştirmesiyle çekilen **200 tekil akademik yayın**.

### 9. `dunya_arsivi.json`
Üst yapı: `{ "meta": {...}, "manuscripts": [...], "editions": [...], "timeline": [...], "entities": [...], "multilingual_titles": [...], "authority_ids": {...} }`

- 3 yazma nüsha, 16 tarihî neşir/çeviri, 22 kronoloji maddesi, 8 TR/EN ansiklopedik özet, 21 Wikidata dünya dili ve otorite kimlikleri (`Q1753178`).

### 10. `senaryolar.json`
Üst yapı: `{ "meta": {...}, "archetypes": [...], "items": [...] }`

- 12 tarihî-alegorik yönetişim ve ahlak ikilemi (`id`, `order`, `title`, `category`, `bab`, `beyit_ref`, `karahanlica_quote`, `turkce_quote`, `context`, `choices[]`) ve 4 final hükümdarlık arketipi.

### 11. `karsilastirma.json`
Üst yapı: `{ "meta": {...}, "axes": [...], "thinkers": [...], "concept_nodes": [...], "concept_links": [...] }`

- **`axes` (6):** `hukuk_ustunlugu`, `ahlak_merkezlilik`, `realpolitik`, `ekonomi_politik`, `egitim_akil`, `vicdan_denetimi`.
- **`thinkers` (10):** Yusuf Has Hacib (referans), Platon, Aristoteles, Konfüçyüs, Fârâbî, Kaşgarlı Mahmud, Nizamülmülk, İbn Haldun, Machiavelli ve Kınalızâde Ali Efendi.
- **`concept_nodes` (16) & `concept_links` (24):** `destekler`, `kosuludur`, `karsitidir`, `temsil_eder` ilişkileriyle etkileşimli kavram takımyıldızı.

---

## Okuma ve Kullanım Örnekleri

### Python

```python
import json
from pathlib import Path

data_dir = Path("data")

with open(data_dir / "beyitler.json", encoding="utf-8") as f:
    beyitler = json.load(f)

adalet_beyitleri = [
    item for item in beyitler["items"]
    if item["category"] == "devlet-ve-adalet"
]

for b in adalet_beyitleri[:3]:
    print(f"[{b['beyit_no']}] ({b['speaker']}): {b['turkce']}")
```

### JavaScript (Node.js / ESM)

```javascript
import { readFile } from "node:fs/promises";

const kavramlar = JSON.parse(
  await readFile(new URL("./kavramlar.json", import.meta.url), "utf-8")
);

const hukukTerimleri = kavramlar.items.filter(
  (k) => k.domain === "devlet-ve-hukuk"
);

console.log(`Toplam hukuk kavramı: ${hukukTerimleri.length}`);
console.log(hukukTerimleri.map((k) => `${k.term} -> ${k.turkce}`));
```
