#!/usr/bin/env python3
"""Kutadgu Bilig için açık akademik ve kültürel miras API'lerinden veri çeker.

Kaynaklar:
- Crossref REST API (DOI, makale, kitap, bölüm ve atıf sayıları)
- Open Library Search API (dünya kütüphane kayıtları ve baskılar)
- Internet Archive Advanced Search API (açık erişim dijital tıpkıbasımlar/metinler)
- Wikidata EntityData API (çok dilli başlıklar, otorite kimlikleri, ilişkili varlıklar)
- Wikipedia REST API (TR ve EN ansiklopedik özetler)

Çıktılar:
- data/literatur.json
- data/dunya_arsivi.json
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path
from typing import Any, Sequence

DEFAULT_ROOT = Path(__file__).resolve().parent.parent
USER_AGENT = (
    "KutadguBiligResearchBot/1.0 "
    "(https://github.com/bahattinyunus/kutadgu-bilig; "
    "mailto:bahattinyunuscetin@hotmail.com)"
)
CONTACT_EMAIL = "bahattinyunuscetin@hotmail.com"

CROSSREF_QUERIES = (
    "Kutadgu Bilig",
    "Yusuf Has Hacib",
    "Yusuf Khass Hajib",
    "Qutadghu Bilig",
    "Kudatku Bilik",
    "Yusuf Balasaguni",
)

OPENLIBRARY_QUERIES = (
    "kutadgu bilig",
    "Yusuf Has Hacib",
    "Qutadghu Bilig",
)

ARCHIVE_QUERIES = (
    "kutadgu bilig",
    "kudatku bilik",
)

DOMAIN_KEYWORDS = (
    "kutadgu",
    "kudatku",
    "qutadg",
    "kutadgu-bilig",
    "kutadgubilig",
    "kutadg'u",
    "yusuf has hacib",
    "yusuf khass hajib",
    "yusuf balasaguni",
    "yusuf hacib",
    "jusuf chass",
    "balasaguni",
    "balasagunlu",
    "blagodatnoe znanie",
    "blagodatnoye znaniye",
    "wisdom of royal glory",
)

WIKIDATA_ENTITIES = (
    ("kutadgu-bilig", "Q1753178", "Kutadgu Bilig", "Kutadgu Bilig", "Kutadgu_Bilig", "Kutadgu_Bilig"),
)

EXTRA_WIKIPEDIA_TARGETS = (
    ("yusuf-has-hacib", "Yusuf Has Hacib", "Yūsuf Balasaguni", "Yusuf_Has_Hacib", "Y%C5%ABsuf_Balasaguni"),
    ("karahanlilar", "Karahanlılar", "Kara-Khanid Khanate", "Karahanl%C4%B1lar", "Kara-Khanid_Khanate"),
    ("balasagun", "Balasagun", "Balasagun", "Balasagun", "Balasagun"),
    ("kasgar", "Kaşgar", "Kashgar", "Ka%C5%9Fgar", "Kashgar"),
    ("resit-rahmeti-arat", "Reşit Rahmeti Arat", "Reşit Rahmeti Arat", "Re%C5%9Fit_Rahmeti_Arat", "Re%C5%9Fit_Rahmeti_Arat"),
    ("divanu-lugatit-turk", "Dîvânu Lugâti't-Türk", "Dīwān Lughāt al-Turk", "D%C3%AEv%C3%A2nu_Lug%C3%A2ti%27t-T%C3%BCrk", "D%C4%ABw%C4%81n_Lugh%C4%81t_al-Turk"),
    ("kasgarli-mahmud", "Kaşgarlı Mahmud", "Mahmud al-Kashgari", "Ka%C5%9Fgarl%C4%B1_Mahmud", "Mahmud_al-Kashgari"),
)

CURATED_MANUSCRIPTS: list[dict[str, Any]] = [
    {
        "id": "nusha-viyana",
        "name": "Viyana (Herat) Nüshası",
        "alt_name": "Uygur Harfli Herat Yazması",
        "script": "Uygur Alfabesi",
        "date": "1439 (H. 843)",
        "place": "Herat",
        "repository": "Avusturya Millî Kütüphanesi (Österreichische Nationalbibliothek)",
        "city_country": "Viyana, Avusturya",
        "discoverer": "Joseph von Hammer-Purgstall",
        "discovery_year": 1796,
        "facsimile_year": 1942,
        "approx_couplets": "~5.400 beyit (eksik kısımlar mevcut)",
        "features": [
            "Uygur harfleriyle istinsah edilmiş bilinen tek nüshadır.",
            "Metnin sonuna eklenen notta istinsah tarihi ve Herat kaydı yer alır.",
            "Avrupa Türkolojisinin (Vámbéry, Radloff) Kutadgu Bilig'i ilk tanıdığı yazmadır.",
        ],
        "philological_value": "Uygur yazı geleneğinin 15. yüzyıldaki devamlılığını ve eski Türkçe ses özelliklerini göstermesi bakımından eşsizdir.",
        "limitations": "İstinsah sırasında yapılan hatalar ve atlanmış beyitler nedeniyle tek başına güvenilir tenkitli metin oluşturmaz; Fergana ve Kahire nüshalarıyla tamamlanır.",
    },
    {
        "id": "nusha-kahire",
        "name": "Mısır (Kahire) Nüshası",
        "alt_name": "Memlük Sahası Arap Harfli Yazması",
        "script": "Arap Alfabesi",
        "date": "14. yüzyıl ortaları",
        "place": "Mısır (Memlük Devleti)",
        "repository": "Mısır Millî Kütüphanesi (Dârü'l-Kütüb)",
        "city_country": "Kahire, Mısır",
        "discoverer": "Bernhard Moritz",
        "discovery_year": 1896,
        "facsimile_year": 1943,
        "approx_couplets": "~5.700 beyit",
        "features": [
            "Arap harfleriyle ve okunaklı nesih hattıyla yazılmıştır.",
            "Memlük sahası Türk kültür çevresinde istinsah edilmiştir.",
            "Viyana nüshasındaki çok sayıda eksik bölümü ve kelime okunuşunu tamamlar.",
        ],
        "philological_value": "Karahanlıca ünlü-ünsüz ayrımlarının ve Arapça/Farsça kökenli terimlerin yazımını denetlemek için temel karşılaştırma tanığıdır.",
        "limitations": "Bazı kısımlarda sayfa eksikleri ve müstensih tasarrufları vardır; yer yer Oğuzca/Kıpçakça imla izleri taşır.",
    },
    {
        "id": "nusha-fergana",
        "name": "Fergana (Namangan) Nüshası",
        "alt_name": "Taşkent Yazması",
        "script": "Arap Alfabesi",
        "date": "13. yüzyıl sonu – 14. yüzyıl başı",
        "place": "Fergana / Mâverâünnehir",
        "repository": "Özbekistan Bilimler Akademisi Ebu Reyhan Biruni Şarkiyat Enstitüsü",
        "city_country": "Taşkent, Özbekistan",
        "discoverer": "Zeki Velidi Togan",
        "discovery_year": 1913,
        "facsimile_year": 1943,
        "approx_couplets": "~6.095 beyit (en hacimli ve en eski nüsha)",
        "features": [
            "Bilinen en eski ve en kapsamlı Kutadgu Bilig yazmasıdır.",
            "1913'te Namangan'da Muhammed Hoca İşan'ın özel kütüphanesinde keşfedilmiştir.",
            "Reşit Rahmeti Arat'ın eleştirel neşrinde (1947) ana iskeleti kurmada belirleyici rol oynamıştır.",
        ],
        "philological_value": "Metnin özgün Karahanlıca söz varlığına ve vezin yapısına en yakın kabul edilen başat nüshadır.",
        "limitations": "Başı ve sonu noksan olup toplam 6.645 beyitlik birleşik metin üç nüshanın tenkitli karşılaştırmasıyla kurulur.",
    },
]

CURATED_EDITIONS: list[dict[str, Any]] = [
    {"id": "ed-01", "year": 1870, "editor_translator": "Hermann Vámbéry", "title": "Uigurische Sprachmonumente und das Kudatku Bilik", "language": "Almanca / Uygurca", "city_publisher": "Innsbruck", "significance": "Eseri Batı Türkolojisine tanıtan ilk öncü neşir ve sözlük çalışması."},
    {"id": "ed-02", "year": 1891, "editor_translator": "Wilhelm Radloff", "title": "Das Kudatku Bilik des Jusuf Chass-Hadschib aus Bälasagun (I–II, 1891–1910)", "language": "Almanca / Karahanlıca", "city_publisher": "St. Petersburg, İmparatorluk İlimler Akademisi", "significance": "Viyana nüshasının tam metin transkripsiyonu ve Almanca çevirisi."},
    {"id": "ed-03", "year": 1925, "editor_translator": "Abdurauf Fıtrat", "title": "Kutadgu Bilig İnceleme ve Seçki Neşirleri (1925–1928)", "language": "Özbekçe", "city_publisher": "Taşkent / Semerkant", "significance": "Fergana nüshası sonrası eseri Türkistan sahasında tanıtan ilk modern filolojik çalışma."},
    {"id": "ed-04", "year": 1942, "editor_translator": "Türk Dil Kurumu", "title": "Kutadgu Bilig Tıpkıbasım I: Viyana Nüshası", "language": "Karahanlıca (Uygur harfli)", "city_publisher": "İstanbul, TDK", "significance": "Herat/Viyana nüshasının akademik faksimile yayını."},
    {"id": "ed-05", "year": 1943, "editor_translator": "Türk Dil Kurumu", "title": "Kutadgu Bilig Tıpkıbasım II: Fergana & III: Mısır (Kahire) Nüshaları", "language": "Karahanlıca (Arap harfli)", "city_publisher": "İstanbul, TDK", "significance": "Üçlü nüsha karşılaştırmasını tüm dünyaya açan tıpkıbasım dizisi."},
    {"id": "ed-06", "year": 1947, "editor_translator": "Reşit Rahmeti Arat", "title": "Kutadgu Bilig I: Metin", "language": "Karahanlı Türkçesi (tenkitli)", "city_publisher": "Ankara, TDK", "significance": "6.645 beyit ve 173 dörtlükle uluslararası standart referans neşri."},
    {"id": "ed-07", "year": 1959, "editor_translator": "Reşit Rahmeti Arat", "title": "Kutadgu Bilig II: Çeviri", "language": "Türkiye Türkçesi", "city_publisher": "Ankara, TTK", "significance": "En yetkin ve kelimeye sadık akademik Türkiye Türkçesi aktarımı."},
    {"id": "ed-08", "year": 1971, "editor_translator": "Kayum Kerimov (Qayum Karimov)", "title": "Qutadg'u Bilig (Transkripsiya va hozirgi o'zbek tiliga tavsif)", "language": "Özbekçe / Karahanlıca", "city_publisher": "Taşkent, Fan Nashriyoti", "significance": "Paralel transkripsiyon ve çağdaş Özbek Türkçesi aktarımı."},
    {"id": "ed-09", "year": 1979, "editor_translator": "R. R. Arat (Haz. K. Eraslan, O. F. Sertkaya, N. Yüce)", "title": "Kutadgu Bilig III: İndeks", "language": "Karahanlıca / Türkçe", "city_publisher": "İstanbul, TKAE", "significance": "Eserin eksiksiz sözlük ve gramatikal dizini."},
    {"id": "ed-10", "year": 1983, "editor_translator": "Robert Dankoff", "title": "Wisdom of Royal Glory (Kutadgu Bilig): A Turko-Islamic Mirror for Princes", "language": "İngilizce", "city_publisher": "Chicago, University of Chicago Press", "significance": "Uluslararası siyaset teorisi ve Türkolojide temel İngilizce tam çeviri."},
    {"id": "ed-11", "year": 1983, "editor_translator": "S. N. İvanov", "title": "Blagodatnoye Znaniye (Благодатное знание)", "language": "Rusça", "city_publisher": "Moskova, Nauka", "significance": "A. N. Kononov'un incelemesiyle manzum Rusça tam çeviri."},
    {"id": "ed-12", "year": 1984, "editor_translator": "Hemit Tömür, Tursun Ayup, Abdurehim Ötkür vd.", "title": "Kutadgu Bilig (Modern Uygurca Açıklamalı Neşir)", "language": "Uygurca", "city_publisher": "Pekin / Urumçi, Milletler Neşriyatı", "significance": "Doğu Türkistan sahasında çok ciltli çağdaş Uygurca aktarım."},
    {"id": "ed-13", "year": 1986, "editor_translator": "Askar Egeubay", "title": "Qutty Bilik", "language": "Kazakça", "city_publisher": "Almatı", "significance": "Kazak Türkçesine yapılmış tam manzum çeviri."},
    {"id": "ed-14", "year": 2000, "editor_translator": "Yaşar Çağbayır", "title": "Kutadgu Bilig (Metin – Aktarım – Notlar)", "language": "Türkiye Türkçesi", "city_publisher": "Ankara / İstanbul, Ötüken & TDV", "significance": "Geniş okuyucu ve araştırmacılar için notlandırılmış aktarım."},
    {"id": "ed-15", "year": 2019, "editor_translator": "Mustafa S. Kaçalin", "title": "Kutadgu Bilig (Metin ve Güncel Aktarım)", "language": "Karahanlıca / Türkiye Türkçesi", "city_publisher": "Ankara / İstanbul, TDK", "significance": "950. yıl vesilesiyle nüsha farkları gözetilerek hazırlanan güncel neşir."},
    {"id": "ed-16", "year": 2019, "editor_translator": "Ayşegül Çakan", "title": "Kutadgu Bilig", "language": "Türkiye Türkçesi", "city_publisher": "İstanbul, Türkiye İş Bankası Kültür Yayınları", "significance": "Hasan Âli Yücel Klasikler Dizisi'nde modern notlu aktarım."},
]

CURATED_TIMELINE: list[dict[str, Any]] = [
    {"year": 840, "label": "840", "title": "Karahanlı Devleti'nin Kuruluşu", "category": "tarih", "detail": "Orta Asya'da ilk büyük Müslüman Türk hanedanının siyasal tarih sahnesine çıkışı."},
    {"year": 932, "label": "932–940", "title": "Satuk Buğra Han ve İslamiyet'in Kabulü", "category": "tarih", "detail": "Devletin resmî kimliğinin Türk-İslam sentezi doğrultusunda şekillenmesi."},
    {"year": 1018, "label": "~1017–1019", "title": "Yusuf Has Hacib'in Balasagun'da Doğumu", "category": "hayat", "detail": "Eserin son bölümündeki yaş kaydından hareketle 11. yüzyıl başı kabul edilir."},
    {"year": 1042, "label": "1042", "title": "Doğu ve Batı Karahanlı Bölünmesi", "category": "tarih", "detail": "Balasagun-Kaşgar ekseninde Doğu Karahanlı kültür çevresinin öne çıkması."},
    {"year": 1068, "label": "1068", "title": "Kutadgu Bilig'in Balasagun'da Başlatılması", "category": "eser", "detail": "Yusuf Has Hacib yaklaşık 50 yaşında eseri kaleme almaya başlar (18 aylık süreç)."},
    {"year": 1069, "label": "1069–1070 (H. 462)", "title": "Kutadgu Bilig'in Kaşgar'da Tamamlanışı ve Sunumu", "category": "eser", "detail": "Tabgaç Buğra Han'a sunulur; müellife Uluğ Has Hacib (Baş Mabeyinci) unvanı verilir."},
    {"year": 1072, "label": "1072–1074", "title": "Dîvânu Lugâti't-Türk'ün Yazılışı", "category": "tarih", "detail": "Kaşgarlı Mahmud'un aynı Karahanlı dil havzasında anıtsal sözlüğünü tamamlaması."},
    {"year": 1212, "label": "1212", "title": "Karahanlı Hâkimiyetinin Sona Ermesi", "category": "tarih", "detail": "Hanedanın sona ermesine karşın Kutadgu Bilig nüshaları Orta Asya ve Mısır'da yaşamayı sürdürür."},
    {"year": 1300, "label": "13. yy sonu – 14. yy başı", "title": "Fergana (Namangan) Nüshasının İstinsahı", "category": "nusha", "detail": "Arap harfli en eski ve en kapsamlı nüshanın Mâverâünnehir'de çoğaltılması."},
    {"year": 1350, "label": "14. yy ortaları", "title": "Mısır (Kahire) Nüshasının İstinsahı", "category": "nusha", "detail": "Memlük sahasında Arap harfli ikinci büyük yazmanın hazırlanması."},
    {"year": 1439, "label": "1439", "title": "Viyana (Herat) Nüshasının İstinsahı", "category": "nusha", "detail": "Timurlu kültür merkezi Herat'ta Uygur harfleriyle tek bilinen nüshanın yazımı."},
    {"year": 1796, "label": "1796", "title": "Viyana Nüshasının Avrupa'ya Ulaşması", "category": "kesif", "detail": "Joseph von Hammer tarafından İstanbul'da temin edilip Viyana'ya götürülmesi."},
    {"year": 1870, "label": "1870", "title": "Vámbéry'nin İlk Batı Neşri", "category": "yayin", "detail": "Hermann Vámbéry eserin seçme bölümlerini Almanca çeviriyle bilim dünyasına tanıtır."},
    {"year": 1891, "label": "1891–1910", "title": "Radloff'un Transkripsiyon ve Almanca Çevirisi", "category": "yayin", "detail": "St. Petersburg Bilimler Akademisi tarafından yayımlanan anıtsal iki ciltlik çalışma."},
    {"year": 1896, "label": "1896", "title": "Kahire Nüshasının Keşfi", "category": "kesif", "detail": "Bernhard Moritz'in Mısır Millî Kütüphanesi'nde Arap harfli nüshayı bulması."},
    {"year": 1913, "label": "1913", "title": "Fergana Nüshasının Zeki Velidi Togan Tarafından Keşfi", "category": "kesif", "detail": "Namangan'da bulunan yazma, metin tamirinde çığır açar."},
    {"year": 1942, "label": "1942–1943", "title": "TDK Üç Nüsha Tıpkıbasımları", "category": "yayin", "detail": "Viyana (1942), Fergana (1943) ve Mısır (1943) yazmalarının faksimile yayını."},
    {"year": 1947, "label": "1947", "title": "Reşit Rahmeti Arat — Kutadgu Bilig I: Metin", "category": "yayin", "detail": "Üç nüshanın karşılaştırmalı tenkitli metni (6.645 beyit, 173 dörtlük) yayımlanır."},
    {"year": 1959, "label": "1959", "title": "Reşit Rahmeti Arat — Kutadgu Bilig II: Çeviri", "category": "yayin", "detail": "Türkiye Türkçesine en güvenilir akademik aktarım yayımlanır."},
    {"year": 1979, "label": "1979", "title": "Kutadgu Bilig III: İndeks", "category": "yayin", "detail": "Sözcük ve kavram dizininin Kemal Eraslan, Osman F. Sertkaya ve Nuri Yüce tarafından yayını."},
    {"year": 1983, "label": "1983", "title": "Dankoff (İngilizce) ve İvanov (Rusça) Tam Çevirileri", "category": "yayin", "detail": "Eserin uluslararası siyaset felsefesi ve dünya edebiyatı kanonuna tam katılımı."},
    {"year": 2019, "label": "2019", "title": "UNESCO 950. Yıl Anması", "category": "tarih", "detail": "Kutadgu Bilig'in yazılışının 950. yıldönümünün uluslararası düzeyde kutlanması."},
]


def configure_stdio() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")


def _normalize_text(text: str) -> str:
    lowered = text.replace("İ", "i").replace("I", "ı").lower()
    decomposed = unicodedata.normalize("NFKD", lowered)
    without_marks = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", without_marks).strip()


def _dedup_title_key(title: str) -> str:
    norm = _normalize_text(title)
    norm = re.sub(r"[^a-z0-9çğıöşü]+", " ", norm)
    return re.sub(r"\s+", " ", norm).strip()[:120]


def is_relevant_work(
    title: str,
    venue: str = "",
    subjects: Sequence[str] = (),
    authors: Sequence[str] = (),
) -> bool:
    """Alakasız Crossref/OpenLibrary sonuçlarını elemek için sıkı alan filtresi."""
    combined = _normalize_text(
        " ".join([title, venue, " ".join(subjects), " ".join(authors)])
    )
    if not combined:
        return False
    return any(kw in combined for kw in DOMAIN_KEYWORDS)


def _fetch_json(url: str, timeout: int = 20, retries: int = 2) -> dict[str, Any] | None:
    last_err: Exception | None = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": USER_AGENT,
                    "Accept": "application/json",
                },
            )
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
                data = json.loads(raw)
                return data if isinstance(data, dict) else None
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            last_err = exc
            if isinstance(exc, urllib.error.HTTPError) and exc.code == 404:
                return None
            if attempt < retries:
                time.sleep(1.2 * (attempt + 1))
    print(f"  [UYARI] İstek başarısız ({url[:90]}...): {last_err}", file=sys.stderr)
    return None


def _extract_year_crossref(item: dict[str, Any]) -> int | None:
    for key in ("published-print", "published-online", "issued", "created"):
        val = item.get(key)
        if isinstance(val, dict):
            parts = val.get("date-parts")
            if isinstance(parts, list) and parts and isinstance(parts[0], list) and parts[0]:
                yr = parts[0][0]
                if isinstance(yr, int) and 1000 <= yr <= 2030:
                    return yr
    return None


def parse_crossref_item(item: dict[str, Any]) -> dict[str, Any] | None:
    titles = item.get("title") or []
    title = re.sub(r"\s+", " ", str(titles[0])).strip() if titles else ""
    if not title or len(title) < 3:
        return None
    containers = item.get("container-title") or []
    venue = re.sub(r"\s+", " ", str(containers[0])).strip() if containers else ""
    subjects = [str(s) for s in (item.get("subject") or []) if s]

    authors: list[str] = []
    for a in (item.get("author") or [])[:6]:
        if not isinstance(a, dict):
            continue
        given = str(a.get("given") or "").strip()
        family = str(a.get("family") or "").strip()
        name = f"{given} {family}".strip() or str(a.get("name") or "").strip()
        if name:
            authors.append(name)

    if not is_relevant_work(title, venue, subjects, authors):
        return None

    doi = str(item.get("DOI") or "").strip()
    url = f"https://doi.org/{doi}" if doi else str(item.get("URL") or "").strip()
    identifiers: list[str] = []
    if doi:
        identifiers.append(f"DOI:{doi}")
    for issn in (item.get("ISSN") or [])[:1]:
        identifiers.append(f"ISSN:{issn}")
    for isbn in (item.get("ISBN") or [])[:1]:
        identifiers.append(f"ISBN:{isbn}")

    citations = item.get("is-referenced-by-count")
    if not isinstance(citations, int) or isinstance(citations, bool):
        citations = 0

    return {
        "source": "crossref",
        "title": title,
        "authors": authors,
        "year": _extract_year_crossref(item),
        "type": str(item.get("type") or "publication").strip(),
        "venue": venue,
        "publisher": str(item.get("publisher") or "").strip(),
        "doi": doi,
        "url": url,
        "citations": max(0, citations),
        "downloads": 0,
        "language": str(item.get("language") or "").strip().lower(),
        "identifiers": identifiers,
    }


def parse_openlibrary_doc(doc: dict[str, Any]) -> dict[str, Any] | None:
    title = re.sub(r"\s+", " ", str(doc.get("title") or "")).strip()
    subtitle = re.sub(r"\s+", " ", str(doc.get("subtitle") or "")).strip()
    full_title = f"{title}: {subtitle}" if subtitle and subtitle.lower() not in title.lower() else title
    if not full_title or len(full_title) < 3:
        return None

    authors = [str(a).strip() for a in (doc.get("author_name") or [])[:6] if str(a).strip()]
    subjects = [str(s) for s in (doc.get("subject") or [])[:8] if s]
    if not is_relevant_work(full_title, "", subjects, authors):
        return None

    yr = doc.get("first_publish_year")
    year = int(yr) if isinstance(yr, int) and 1000 <= yr <= 2030 else None
    key = str(doc.get("key") or "").strip()
    url = f"https://openlibrary.org{key}" if key.startswith("/") else ""
    langs = [str(l).strip().lower() for l in (doc.get("language") or [])[:3] if str(l).strip()]
    publishers = [str(p).strip() for p in (doc.get("publisher") or [])[:1] if str(p).strip()]
    identifiers: list[str] = []
    if key:
        identifiers.append(f"OL:{key.split('/')[-1]}")
    for isbn in (doc.get("isbn") or [])[:2]:
        identifiers.append(f"ISBN:{isbn}")

    return {
        "source": "openlibrary",
        "title": full_title,
        "authors": authors,
        "year": year,
        "type": "book",
        "venue": "",
        "publisher": publishers[0] if publishers else "",
        "doi": "",
        "url": url,
        "citations": 0,
        "downloads": 0,
        "edition_count": int(doc.get("edition_count") or 1),
        "language": ", ".join(langs),
        "identifiers": identifiers,
    }


def parse_archive_doc(doc: dict[str, Any]) -> dict[str, Any] | None:
    ident = str(doc.get("identifier") or "").strip()
    raw_title = doc.get("title")
    if isinstance(raw_title, list):
        title = " ".join(str(x) for x in raw_title if x).strip()
    else:
        title = str(raw_title or "").strip()
    title = re.sub(r"\s+", " ", title)
    if not ident or not title:
        return None

    raw_creator = doc.get("creator")
    if isinstance(raw_creator, list):
        authors = [str(x).strip() for x in raw_creator[:6] if str(x).strip()]
    elif raw_creator:
        authors = [str(raw_creator).strip()]
    else:
        authors = []

    if not is_relevant_work(title, "", (), authors):
        return None

    raw_year = doc.get("year")
    year: int | None = None
    if isinstance(raw_year, int) and 1000 <= raw_year <= 2030:
        year = raw_year
    elif isinstance(raw_year, str):
        m = re.search(r"\b(1[5-9]\d{2}|20[0-2]\d)\b", raw_year)
        if m:
            year = int(m.group(1))

    raw_lang = doc.get("language")
    if isinstance(raw_lang, list):
        lang = ", ".join(str(x).strip().lower() for x in raw_lang[:3] if str(x).strip())
    else:
        lang = str(raw_lang or "").strip().lower()

    downloads = doc.get("downloads")
    if not isinstance(downloads, int) or isinstance(downloads, bool):
        downloads = 0

    return {
        "source": "archive",
        "title": title,
        "authors": authors,
        "year": year,
        "type": str(doc.get("mediatype") or "texts").strip(),
        "venue": "Internet Archive",
        "publisher": "Internet Archive",
        "doi": "",
        "url": f"https://archive.org/details/{urllib.parse.quote(ident)}",
        "citations": 0,
        "downloads": max(0, downloads),
        "language": lang,
        "identifiers": [f"IA:{ident}"],
    }


def _merge_records(existing: dict[str, Any], incoming: dict[str, Any]) -> dict[str, Any]:
    """İki eşleşen yayın kaydını veri kaybı olmadan birleştirir."""
    source_rank = {"crossref": 3, "openlibrary": 2, "archive": 1}
    primary, secondary = (
        (existing, incoming)
        if source_rank.get(existing.get("source", ""), 0) >= source_rank.get(incoming.get("source", ""), 0)
        else (incoming, existing)
    )
    merged = dict(primary)
    for field in ("year", "venue", "publisher", "doi", "url", "language"):
        if not merged.get(field) and secondary.get(field):
            merged[field] = secondary[field]
    if not merged.get("authors") and secondary.get("authors"):
        merged["authors"] = secondary["authors"]
    merged["citations"] = max(int(existing.get("citations") or 0), int(incoming.get("citations") or 0))
    merged["downloads"] = max(int(existing.get("downloads") or 0), int(incoming.get("downloads") or 0))
    if "edition_count" in existing or "edition_count" in incoming:
        merged["edition_count"] = max(
            int(existing.get("edition_count") or 0),
            int(incoming.get("edition_count") or 0),
        )
    seen_ids = set(existing.get("identifiers") or [])
    combined_ids = list(existing.get("identifiers") or [])
    for ident in (incoming.get("identifiers") or []):
        if ident not in seen_ids:
            combined_ids.append(ident)
            seen_ids.add(ident)
    merged["identifiers"] = combined_ids[:6]
    return merged


def deduplicate_literature(records: Sequence[dict[str, Any]]) -> list[dict[str, Any]]:
    """DOI ve normalize edilmiş başlık üzerinden yayınları tekilleştirir ve sıralar."""
    by_doi: dict[str, int] = {}
    by_title: dict[str, int] = {}
    result: list[dict[str, Any]] = []

    for rec in records:
        doi_key = str(rec.get("doi") or "").strip().lower()
        title_key = _dedup_title_key(str(rec.get("title") or ""))
        if not title_key:
            continue

        match_idx: int | None = None
        if doi_key and doi_key in by_doi:
            match_idx = by_doi[doi_key]
        elif title_key in by_title:
            match_idx = by_title[title_key]

        if match_idx is not None:
            merged = _merge_records(result[match_idx], rec)
            result[match_idx] = merged
            merged_doi = str(merged.get("doi") or "").strip().lower()
            if merged_doi:
                by_doi[merged_doi] = match_idx
            by_title[title_key] = match_idx
        else:
            idx = len(result)
            result.append(dict(rec))
            if doi_key:
                by_doi[doi_key] = idx
            by_title[title_key] = idx

    result.sort(
        key=lambda r: (
            -int(r.get("citations") or 0),
            -int(r.get("downloads") or 0),
            -(int(r["year"]) if isinstance(r.get("year"), int) else 0),
            str(r.get("title") or "").lower(),
        )
    )
    for i, rec in enumerate(result, start=1):
        rec["id"] = f"lit-{i:03d}"
    return result


def fetch_literature_dataset() -> dict[str, Any]:
    raw_records: list[dict[str, Any]] = []

    print("1) Crossref API taranıyor...")
    for query in CROSSREF_QUERIES:
        url = (
            "https://api.crossref.org/works?"
            + urllib.parse.urlencode({"query": query, "rows": 100, "mailto": CONTACT_EMAIL})
        )
        payload = _fetch_json(url, timeout=25, retries=2)
        items = (payload or {}).get("message", {}).get("items", [])
        kept = 0
        for item in items:
            parsed = parse_crossref_item(item)
            if parsed:
                raw_records.append(parsed)
                kept += 1
        print(f"   - '{query}': {len(items)} ham kayıt -> {kept} ilgili")
        time.sleep(0.35)

    print("2) Open Library API taranıyor...")
    for query in OPENLIBRARY_QUERIES:
        url = (
            "https://openlibrary.org/search.json?"
            + urllib.parse.urlencode({"q": query, "limit": 100})
        )
        payload = _fetch_json(url, timeout=25, retries=2)
        docs = (payload or {}).get("docs", [])
        kept = 0
        for doc in docs:
            parsed = parse_openlibrary_doc(doc)
            if parsed:
                raw_records.append(parsed)
                kept += 1
        print(f"   - '{query}': {len(docs)} ham kayıt -> {kept} ilgili")
        time.sleep(0.25)

    print("3) Internet Archive API taranıyor...")
    for query in ARCHIVE_QUERIES:
        params = [
            ("q", query),
            ("fl[]", "identifier"),
            ("fl[]", "title"),
            ("fl[]", "creator"),
            ("fl[]", "year"),
            ("fl[]", "language"),
            ("fl[]", "mediatype"),
            ("fl[]", "downloads"),
            ("rows", "50"),
            ("output", "json"),
        ]
        url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(params)
        payload = _fetch_json(url, timeout=25, retries=2)
        docs = (payload or {}).get("response", {}).get("docs", [])
        kept = 0
        for doc in docs:
            parsed = parse_archive_doc(doc)
            if parsed:
                raw_records.append(parsed)
                kept += 1
        print(f"   - '{query}': {len(docs)} ham kayıt -> {kept} ilgili")
        time.sleep(0.25)

    items = deduplicate_literature(raw_records)
    years = [int(r["year"]) for r in items if isinstance(r.get("year"), int)]
    by_source = dict(Counter(r.get("source", "unknown") for r in items))
    by_type = dict(Counter(r.get("type", "unknown") for r in items).most_common(10))
    total_citations = sum(int(r.get("citations") or 0) for r in items)

    return {
        "meta": {
            "title": "Kutadgu Bilig Küresel Akademik Literatür ve Baskı Veritabanı",
            "count": len(items),
            "version": "1.0",
            "fetched_at": datetime.date.today().isoformat(),
            "sources": ["Crossref API", "Open Library API", "Internet Archive API"],
            "raw_relevant_before_dedup": len(raw_records),
            "by_source": by_source,
            "by_type": by_type,
            "year_min": min(years) if years else None,
            "year_max": max(years) if years else None,
            "total_citations": total_citations,
        },
        "items": items,
    }


def _extract_claim_string(claims: dict[str, Any], prop: str) -> str:
    arr = claims.get(prop) or []
    for statement in arr:
        datavalue = statement.get("mainsnak", {}).get("datavalue", {})
        val = datavalue.get("value")
        if isinstance(val, str) and val.strip():
            return val.strip()
    return ""


def _fetch_wiki_summary(lang: str, page_title: str) -> dict[str, str]:
    url = f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/{page_title}"
    payload = _fetch_json(url, timeout=15, retries=1)
    if not payload:
        return {"title": "", "summary": "", "url": ""}
    summary = re.sub(r"\s+", " ", str(payload.get("extract") or "")).strip()
    if len(summary) > 420:
        summary = summary[:417].rsplit(" ", 1)[0] + "..."
    page_url = (
        payload.get("content_urls", {}).get("desktop", {}).get("page", "")
        if isinstance(payload.get("content_urls"), dict)
        else ""
    )
    return {
        "title": str(payload.get("title") or "").strip(),
        "summary": summary,
        "url": str(page_url or "").strip(),
    }


def fetch_world_archive_dataset() -> dict[str, Any]:
    print("4) Wikidata & Wikipedia API taranıyor...")
    multilingual_titles: list[dict[str, str]] = []
    authority_ids: dict[str, str] = {}
    entities: list[dict[str, Any]] = []

    kb_wd = _fetch_json("https://www.wikidata.org/wiki/Special:EntityData/Q1753178.json", timeout=20, retries=2)
    kb_entity = (kb_wd or {}).get("entities", {}).get("Q1753178", {})
    labels = kb_entity.get("labels", {})
    descriptions = kb_entity.get("descriptions", {})
    sitelinks = kb_entity.get("sitelinks", {})
    claims = kb_entity.get("claims", {})

    # Authority IDs
    prop_map = {
        "P214": "VIAF",
        "P227": "GND",
        "P244": "LCCN",
        "P268": "BNF",
        "P7314": "TDV_IA",
        "P1417": "Britannica",
        "P213": "ISNI",
        "P1015": "NORAF",
        "P349": "NDL",
        "P691": "NL_CR_AUT",
        "P243": "OCLC",
    }
    for prop, label in prop_map.items():
        val = _extract_claim_string(claims, prop)
        if val:
            authority_ids[label] = val

    # Multilingual titles from sitelinks + key labels
    seen_langs: set[str] = set()
    for site_key, site_obj in sorted(sitelinks.items()):
        if not site_key.endswith("wiki") or site_key.endswith("wikisource") or site_key.endswith("wikiquote"):
            continue
        lang = site_key[:-4]
        if lang in ("commons", "wikidata", "meta"):
            continue
        seen_langs.add(lang)
        label_val = (labels.get(lang) or {}).get("value") or site_obj.get("title") or ""
        desc_val = (descriptions.get(lang) or {}).get("value") or ""
        title_slug = urllib.parse.quote(str(site_obj.get("title") or "").replace(" ", "_"))
        wp_url = f"https://{lang}.wikipedia.org/wiki/{title_slug}" if title_slug else ""
        multilingual_titles.append(
            {
                "lang": lang,
                "label": str(label_val),
                "description": str(desc_val),
                "wikipedia_url": wp_url,
            }
        )

    for extra_lang in ("tr", "en", "de", "fr", "ru", "uz", "kk", "ky", "az", "tk", "ug", "fa", "ar", "zh"):
        if extra_lang not in seen_langs and extra_lang in labels:
            multilingual_titles.append(
                {
                    "lang": extra_lang,
                    "label": str(labels[extra_lang].get("value") or ""),
                    "description": str((descriptions.get(extra_lang) or {}).get("value") or ""),
                    "wikipedia_url": "",
                }
            )
            seen_langs.add(extra_lang)

    # Core Kutadgu Bilig entity summary
    kb_tr = _fetch_wiki_summary("tr", "Kutadgu_Bilig")
    kb_en = _fetch_wiki_summary("en", "Kutadgu_Bilig")
    entities.append(
        {
            "id": "kutadgu-bilig",
            "qid": "Q1753178",
            "name_tr": kb_tr["title"] or "Kutadgu Bilig",
            "name_en": kb_en["title"] or "Kutadgu Bilig",
            "summary_tr": kb_tr["summary"],
            "summary_en": kb_en["summary"],
            "wikipedia_tr": kb_tr["url"],
            "wikipedia_en": kb_en["url"],
            "sitelink_count": len(multilingual_titles),
        }
    )

    for eid, name_tr, name_en, slug_tr, slug_en in EXTRA_WIKIPEDIA_TARGETS:
        s_tr = _fetch_wiki_summary("tr", slug_tr)
        s_en = _fetch_wiki_summary("en", slug_en)
        entities.append(
            {
                "id": eid,
                "qid": "",
                "name_tr": s_tr["title"] or name_tr,
                "name_en": s_en["title"] or name_en,
                "summary_tr": s_tr["summary"],
                "summary_en": s_en["summary"],
                "wikipedia_tr": s_tr["url"],
                "wikipedia_en": s_en["url"],
                "sitelink_count": 0,
            }
        )
        time.sleep(0.15)

    print(
        f"   - Wikidata/Wikipedia: {len(multilingual_titles)} dil, "
        f"{len(authority_ids)} otorite kimliği, {len(entities)} ansiklopedik kayıt"
    )

    return {
        "meta": {
            "title": "Kutadgu Bilig Dünya Arşivi: Nüshalar, Neşirler, Kronoloji ve Çok Dilli Varlıklar",
            "count": len(CURATED_MANUSCRIPTS),
            "manuscript_count": len(CURATED_MANUSCRIPTS),
            "edition_count": len(CURATED_EDITIONS),
            "timeline_count": len(CURATED_TIMELINE),
            "entity_count": len(entities),
            "language_count": len(multilingual_titles),
            "authority_id_count": len(authority_ids),
            "fetched_at": datetime.date.today().isoformat(),
            "sources": ["Wikidata EntityData API (Q1753178)", "Wikipedia REST API (TR/EN)"],
            "version": "1.0",
        },
        "manuscripts": CURATED_MANUSCRIPTS,
        "editions": CURATED_EDITIONS,
        "timeline": CURATED_TIMELINE,
        "entities": entities,
        "multilingual_titles": multilingual_titles,
        "authority_ids": authority_ids,
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Açık API'lerden Kutadgu Bilig akademik ve kültürel miras verilerini indirir."
    )
    parser.add_argument(
        "--skip-literature",
        action="store_true",
        help="Crossref / Open Library / Internet Archive çekimini atla.",
    )
    parser.add_argument(
        "--skip-world",
        action="store_true",
        help="Wikidata / Wikipedia çekimini atla.",
    )
    return parser


def main(argv: Sequence[str] | None = None, root_dir: Path | None = None) -> int:
    configure_stdio()
    args = build_parser().parse_args(list(argv) if argv is not None else None)
    root = Path(root_dir).resolve() if root_dir is not None else DEFAULT_ROOT
    data_dir = root / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    if not args.skip_literature:
        lit_data = fetch_literature_dataset()
        out_lit = data_dir / "literatur.json"
        out_lit.write_text(json.dumps(lit_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(
            f"[OK] {out_lit.name}: {lit_data['meta']['count']} tekil yayın yazıldı "
            f"(kaynaklar: {lit_data['meta']['by_source']})"
        )

    if not args.skip_world:
        world_data = fetch_world_archive_dataset()
        out_world = data_dir / "dunya_arsivi.json"
        out_world.write_text(json.dumps(world_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(
            f"[OK] {out_world.name}: {world_data['meta']['manuscript_count']} nüsha, "
            f"{world_data['meta']['edition_count']} neşir, "
            f"{world_data['meta']['timeline_count']} kronoloji maddesi, "
            f"{world_data['meta']['language_count']} dil yazıldı"
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
