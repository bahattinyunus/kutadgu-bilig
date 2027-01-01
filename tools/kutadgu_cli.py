#!/usr/bin/env python3
"""Kutadgu Bilig veri kümesi için komut satırı arayüzü (CLI)."""

from __future__ import annotations

import argparse
import csv
import datetime
import hashlib
import io
import json
import random
import re
import sys
from pathlib import Path
from typing import Any, Sequence

DEFAULT_ROOT = Path(__file__).resolve().parent.parent


def configure_stdio() -> None:
    """Windows konsollarında UTF-8 çıktısını güvenli hâle getirir."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")


def _fold_standard(text: str) -> str:
    return text.casefold().strip()


def _fold_turkish(text: str) -> str:
    return text.replace("İ", "i").replace("I", "ı").replace("\u0307", "").casefold().strip()


def _contains_ci(haystack: str, needle: str) -> bool:
    if not needle:
        return True
    if not haystack:
        return False
    return (_fold_standard(needle) in _fold_standard(haystack)) or (
        _fold_turkish(needle) in _fold_turkish(haystack)
    )


def _equals_ci(left: str, right: str) -> bool:
    return (_fold_standard(left) == _fold_standard(right)) or (
        _fold_turkish(left) == _fold_turkish(right)
    )


def _as_text(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, list):
        return "\n".join(str(item) for item in value if item is not None)
    return str(value)


def _first_present(item: dict[str, Any], keys: Sequence[str], default: Any = "") -> Any:
    for key in keys:
        if key in item and item[key] is not None:
            return item[key]
    return default


def _extract_list(data: Any, candidate_keys: Sequence[str]) -> list[dict[str, Any]]:
    if isinstance(data, list):
        return [x for x in data if isinstance(x, dict)]
    if isinstance(data, dict):
        for key in candidate_keys:
            val = data.get(key)
            if isinstance(val, list):
                return [x for x in val if isinstance(x, dict)]
        for val in data.values():
            if isinstance(val, list) and all(isinstance(x, dict) for x in val):
                return val
    return []


def load_json(path: Path) -> Any:
    """UTF-8 kodlamalı bir JSON dosyasını okur ve çözümler."""
    with Path(path).open("r", encoding="utf-8") as fh:
        return json.load(fh)


def _resolve_root(root_dir: Path | None = None) -> Path:
    return Path(root_dir).resolve() if root_dir is not None else DEFAULT_ROOT


def _is_quatrain(item: dict[str, Any]) -> bool:
    if isinstance(item.get("is_dortluk"), bool):
        return item["is_dortluk"]
    kind = _as_text(_first_present(item, ("tur", "type", "form", "nazim_birimi")))
    if kind:
        folded = _fold_turkish(kind)
        return folded in {"dortluk", "dörtlük", "quatrain"}
    beyit_no = _as_text(_first_present(item, ("beyit_no", "no", "id")))
    folded_no = _fold_turkish(beyit_no)
    return "dörtlük" in folded_no or "dortluk" in folded_no


def _get_category(item: dict[str, Any]) -> str:
    return _as_text(_first_present(item, ("category", "kategori", "category_slug"), "diger"))


def _get_category_label(item: dict[str, Any]) -> str:
    return _as_text(
        _first_present(item, ("category_label", "kategori_adi", "category_name"), _get_category(item))
    )


def _get_speaker(item: dict[str, Any]) -> str:
    return _as_text(_first_present(item, ("speaker", "konusan", "karakter", "soyleyen")))


def _get_karahanli(item: dict[str, Any]) -> str:
    return _as_text(_first_present(item, ("karahanli", "karahanli_metin", "text_karahanli", "karahanlica")))


def _get_turkce(item: dict[str, Any]) -> str:
    return _as_text(_first_present(item, ("turkce", "tr", "turkce_aktarim", "gunumuz_turkcesi")))


def _get_ingilizce(item: dict[str, Any]) -> str:
    return _as_text(_first_present(item, ("ingilizce", "en", "english", "text_en")))


def _get_yorum(item: dict[str, Any]) -> str:
    return _as_text(_first_present(item, ("yorum", "commentary", "aciklama", "not")))


def _get_tags(item: dict[str, Any]) -> list[str]:
    raw = _first_present(item, ("etiketler", "tags", "keywords"), [])
    if isinstance(raw, list):
        return [str(x) for x in raw if x is not None]
    if isinstance(raw, str) and raw.strip():
        return [part.strip() for part in raw.split(",") if part.strip()]
    return []


def search_couplets(
    couplets: list[dict[str, Any]] | dict[str, Any],
    query: str,
    limit: int | None = None,
) -> list[dict[str, Any]]:
    """Beyit/dörtlüklerde Karahanlıca, Türkçe, İngilizce, etiket, yorum ve beyit_no araması yapar."""
    items = _extract_list(couplets, ("beyitler", "items", "couplets"))
    clean_query = query.strip()
    if not clean_query:
        return items[:limit] if limit is not None and limit >= 0 else items

    matches: list[dict[str, Any]] = []
    for item in items:
        beyit_no = _as_text(_first_present(item, ("beyit_no", "no")))
        searchable_fields = [
            _get_karahanli(item),
            _get_turkce(item),
            _get_ingilizce(item),
            " ".join(_get_tags(item)),
            _get_yorum(item),
            beyit_no,
            _as_text(item.get("id")),
        ]
        if any(_contains_ci(field, clean_query) for field in searchable_fields):
            matches.append(item)
            if limit is not None and limit > 0 and len(matches) >= limit:
                break
    return matches


def pick_random_couplet(
    couplets: list[dict[str, Any]] | dict[str, Any],
    category: str | None = None,
    speaker: str | None = None,
    rng: random.Random | None = None,
) -> dict[str, Any] | None:
    """İsteğe bağlı kategori ve konuşan filtresiyle rastgele bir beyit/dörtlük seçer."""
    items = _extract_list(couplets, ("beyitler", "items", "couplets"))
    filtered: list[dict[str, Any]] = []
    for item in items:
        if category:
            cat_slug = _get_category(item)
            cat_label = _get_category_label(item)
            if not (_equals_ci(cat_slug, category) or _contains_ci(cat_label, category)):
                continue
        if speaker:
            spk = _get_speaker(item)
            if not _contains_ci(spk, speaker):
                continue
        filtered.append(item)

    if not filtered:
        return None
    chooser = rng if rng is not None else random
    return chooser.choice(filtered)


def find_concept(
    concepts: list[dict[str, Any]] | dict[str, Any],
    term: str,
) -> list[dict[str, Any]]:
    """Kavramlar listesinde terim, varyant veya Türkçe anlam üzerinden arama yapar."""
    items = _extract_list(concepts, ("kavramlar", "items", "concepts"))
    clean_term = term.strip()
    if not clean_term:
        return []

    exact_matches: list[dict[str, Any]] = []
    partial_matches: list[dict[str, Any]] = []

    for item in items:
        terim = _as_text(_first_present(item, ("terim", "term", "kavram", "ad")))
        raw_variants = _first_present(item, ("varyantlar", "variants", "varyant"), [])
        if isinstance(raw_variants, list):
            variants = [str(v) for v in raw_variants if v is not None]
        elif isinstance(raw_variants, str) and raw_variants.strip():
            variants = [v.strip() for v in raw_variants.split(",") if v.strip()]
        else:
            variants = []
        turkce_meaning = _as_text(
            _first_present(item, ("turkce", "turkce_anlam", "anlam", "meaning_tr", "gunumuz_turkcesi"))
        )

        if _equals_ci(terim, clean_term) or any(_equals_ci(v, clean_term) for v in variants):
            exact_matches.append(item)
            continue

        if (
            _contains_ci(terim, clean_term)
            or any(_contains_ci(v, clean_term) for v in variants)
            or _contains_ci(turkce_meaning, clean_term)
        ):
            partial_matches.append(item)

    return exact_matches + partial_matches


def find_bab(
    babs: list[dict[str, Any]] | dict[str, Any],
    id_or_query: str,
) -> list[dict[str, Any]]:
    """Bab numarası (1..85, Ek-1) veya başlık kelimesi ile bab arar."""
    items = _extract_list(babs, ("bablar", "items", "chapters"))
    clean_query = id_or_query.strip()
    if not clean_query:
        return []

    exact_matches: list[dict[str, Any]] = []
    partial_matches: list[dict[str, Any]] = []

    for item in items:
        bab_no = _as_text(_first_present(item, ("bab_no", "no", "number")))
        item_id = _as_text(item.get("id"))
        title_tr = _as_text(_first_present(item, ("baslik", "title", "baslik_tr", "title_tr")))
        title_en = _as_text(_first_present(item, ("baslik_en", "title_en")))

        if _equals_ci(bab_no, clean_query) or _equals_ci(item_id, clean_query):
            exact_matches.append(item)
            continue

        if (
            _contains_ci(title_tr, clean_query)
            or _contains_ci(title_en, clean_query)
            or _contains_ci(bab_no, clean_query)
        ):
            partial_matches.append(item)

    return exact_matches + partial_matches


def get_category_counts(couplets: list[dict[str, Any]] | dict[str, Any]) -> dict[str, dict[str, Any]]:
    """Her kategori için sayım ve etiket bilgisi döner."""
    items = _extract_list(couplets, ("beyitler", "items", "couplets"))
    counts: dict[str, dict[str, Any]] = {}
    for item in items:
        slug = _get_category(item) or "diger"
        label = _get_category_label(item) or slug
        if slug not in counts:
            counts[slug] = {"slug": slug, "label": label, "count": 0}
        counts[slug]["count"] += 1
    return dict(sorted(counts.items(), key=lambda kv: (-kv[1]["count"], kv[0])))


def get_stats(root_dir: Path | None = None) -> dict[str, Any]:
    """Depodaki tüm JSON veri dosyalarından istatistik özetini hesaplar."""
    root = _resolve_root(root_dir)
    data_dir = root / "data"

    beyitler_raw = load_json(data_dir / "beyitler.json")
    kavramlar_raw = load_json(data_dir / "kavramlar.json")
    bablar_raw = load_json(data_dir / "bablar.json")
    karakterler_raw = load_json(data_dir / "karakterler.json")

    beyitler_list = _extract_list(beyitler_raw, ("beyitler", "items", "couplets"))
    kavramlar_list = _extract_list(kavramlar_raw, ("kavramlar", "items", "concepts"))
    bablar_list = _extract_list(bablar_raw, ("bablar", "items", "chapters"))
    karakterler_list = _extract_list(karakterler_raw, ("pillars", "karakterler", "items", "characters"))

    dortluk_count = sum(1 for item in beyitler_list if _is_quatrain(item))
    beyit_count = len(beyitler_list) - dortluk_count
    categories = {slug: info["count"] for slug, info in get_category_counts(beyitler_list).items()}

    munazara_path = data_dir / "munazaralar.json"
    munazara_count = 0
    if munazara_path.is_file():
        munazara_raw = load_json(munazara_path)
        munazara_count = len(_extract_list(munazara_raw, ("items", "munazaralar", "debates")))

    makam_path = data_dir / "makamlar.json"
    makam_count = 0
    if makam_path.is_file():
        makam_raw = load_json(makam_path)
        makam_count = len(_extract_list(makam_raw, ("items", "makamlar", "offices")))

    literatur_path = data_dir / "literatur.json"
    literatur_count = 0
    if literatur_path.is_file():
        literatur_raw = load_json(literatur_path)
        literatur_count = len(_extract_list(literatur_raw, ("items",)))

    dunya_path = data_dir / "dunya_arsivi.json"
    nusha_count = 0
    kronoloji_count = 0
    dil_count = 0
    if dunya_path.is_file():
        dunya_raw = load_json(dunya_path)
        if isinstance(dunya_raw, dict):
            nusha_count = len(dunya_raw.get("manuscripts", []) or [])
            kronoloji_count = len(dunya_raw.get("timeline", []) or [])
            dil_count = len(dunya_raw.get("multilingual_titles", []) or [])

    kozmo_path = data_dir / "kozmoloji_ve_toplum.json"
    kozmoloji_count = 0
    toplum_sinifi_count = 0
    if kozmo_path.is_file():
        kozmo_raw = load_json(kozmo_path)
        if isinstance(kozmo_raw, dict):
            kozmoloji_count = (
                len(kozmo_raw.get("planets", []) or [])
                + len(kozmo_raw.get("zodiac", []) or [])
                + len(kozmo_raw.get("elements", []) or [])
            )
            toplum_sinifi_count = len(kozmo_raw.get("social_classes", []) or [])

    senaryo_path = data_dir / "senaryolar.json"
    senaryo_count = 0
    if senaryo_path.is_file():
        senaryo_raw = load_json(senaryo_path)
        senaryo_count = len(_extract_list(senaryo_raw, ("items", "senaryolar", "scenarios")))

    cmp_path = data_dir / "karsilastirma.json"
    thinker_count = 0
    concept_link_count = 0
    if cmp_path.is_file():
        cmp_raw = load_json(cmp_path)
        if isinstance(cmp_raw, dict):
            thinker_count = len(cmp_raw.get("thinkers", []) or [])
            concept_link_count = len(cmp_raw.get("concept_links", []) or [])

    images_dir = root / "assets" / "images"
    png_count = len(list(images_dir.glob("*.png"))) if images_dir.is_dir() else 0

    return {
        "total_couplet_entries": len(beyitler_list),
        "beyit_count": beyit_count,
        "dortluk_count": dortluk_count,
        "categories": categories,
        "kavram_count": len(kavramlar_list),
        "bab_count": len(bablar_list),
        "karakter_count": len(karakterler_list),
        "munazara_count": munazara_count,
        "makam_count": makam_count,
        "literatur_count": literatur_count,
        "nusha_count": nusha_count,
        "kronoloji_count": kronoloji_count,
        "dil_count": dil_count,
        "kozmoloji_count": kozmoloji_count,
        "toplum_sinifi_count": toplum_sinifi_count,
        "senaryo_count": senaryo_count,
        "thinker_count": thinker_count,
        "concept_link_count": concept_link_count,
        "png_count": png_count,
    }


def pick_daily_couplet(
    couplets: list[dict[str, Any]] | dict[str, Any],
    target_date: str | datetime.date | None = None,
) -> dict[str, Any] | None:
    """Tarihe bağlı deterministik 'Günün Beyti' seçimi yapar."""
    items = _extract_list(couplets, ("beyitler", "items", "couplets"))
    if not items:
        return None
    if target_date is None:
        date_str = datetime.date.today().isoformat()
    elif isinstance(target_date, datetime.date):
        date_str = target_date.isoformat()
    else:
        date_str = str(target_date).strip()
    digest = hashlib.sha256(f"kutadgu-bilig:{date_str}".encode("utf-8")).hexdigest()
    index = int(digest[:12], 16) % len(items)
    return items[index]


def find_debates(
    debates: list[dict[str, Any]] | dict[str, Any],
    query: str | None = None,
) -> list[dict[str, Any]]:
    """Münazara sahnelerinde numara, başlık, katılımcı, kavram veya metin araması yapar."""
    items = _extract_list(debates, ("items", "munazaralar", "debates"))
    if not query or not query.strip():
        return items
    clean_q = query.strip()
    matches: list[dict[str, Any]] = []
    for item in items:
        scene_no = _as_text(item.get("scene_no"))
        item_id = _as_text(item.get("id"))
        if _equals_ci(scene_no, clean_q) or _equals_ci(item_id, clean_q):
            return [item]
        turns_text = " ".join(
            f"{t.get('speaker', '')} {t.get('karahanlica', '')} {t.get('turkce', '')}"
            for t in item.get("turns", [])
            if isinstance(t, dict)
        )
        searchable = [
            _as_text(item.get("title")),
            _as_text(item.get("subtitle")),
            _as_text(item.get("bab_range")),
            " ".join(str(p) for p in item.get("participants", [])),
            " ".join(str(c) for c in item.get("concepts", [])),
            _as_text(item.get("synthesis")),
            turns_text,
        ]
        if any(_contains_ci(field, clean_q) for field in searchable):
            matches.append(item)
    return matches


_VOWELS = set("aeıioöuüâîûAEIİOÖUÜÂÎÛ")
_LONG_VOWELS = set("âîûÂÎÛ")
_MUTEKARIB_PATTERN = [".", "-", "-", ".", "-", "-", ".", "-", "-", ".", "-"]


def _syllabify_word(word: str) -> list[str]:
    """Karahanlıca/Türkçe bir kelimeyi temel heceleme kuralıyla hecelere ayırır."""
    clean = re.sub(r"[^A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû'’]", "", word).replace("'", "").replace("’", "")
    if not clean:
        return []
    vowel_positions = [i for i, ch in enumerate(clean) if ch in _VOWELS]
    if not vowel_positions:
        return [clean]
    if len(vowel_positions) == 1:
        return [clean]

    syllables: list[str] = []
    start = 0
    for idx in range(len(vowel_positions) - 1):
        v1 = vowel_positions[idx]
        v2 = vowel_positions[idx + 1]
        consonants_between = v2 - v1 - 1
        if consonants_between == 0:
            cut = v2
        elif consonants_between == 1:
            cut = v1 + 1
        else:
            cut = v2 - 1
        syllables.append(clean[start:cut])
        start = cut
    syllables.append(clean[start:])
    return [s for s in syllables if s]


def analyze_aruz_line(line: str) -> dict[str, Any]:
    """Bir dizenin hecelerini çıkarır ve Mütekarib (fe'ûlün x3 + fe'ûl) kalıbıyla karşılaştırır."""
    words = [w for w in re.split(r"\s+", line.strip()) if w]
    syllables: list[str] = []
    pattern: list[str] = []

    for word in words:
        for syl in _syllabify_word(word):
            syllables.append(syl)
            ends_with_vowel = syl[-1] in _VOWELS
            has_long_vowel = any(ch in _LONG_VOWELS for ch in syl)
            if has_long_vowel or not ends_with_vowel:
                pattern.append("-")
            else:
                pattern.append(".")

    # Türk aruzunda dize sonu hece daima kapalı kabul edilir
    if pattern:
        pattern[-1] = "-"

    template = _MUTEKARIB_PATTERN
    compare_len = min(len(pattern), len(template))
    exact_hits = sum(1 for i in range(compare_len) if pattern[i] == template[i])
    denom = max(len(pattern), len(template), 1)
    score = round((exact_hits / denom) * 100, 1)

    diagnostics: list[dict[str, Any]] = []
    imale_count = 0
    zihaf_count = 0
    for idx, syl in enumerate(syllables):
        actual = pattern[idx]
        if idx >= len(template):
            diagnostics.append({"index": idx + 1, "syllable": syl, "actual": actual, "expected": None, "status": "extra", "hint": "Kalıp dışı fazla hece"})
            continue
        expected = template[idx]
        if actual == expected:
            diagnostics.append({"index": idx + 1, "syllable": syl, "actual": actual, "expected": expected, "status": "match", "hint": "Uyumlu"})
        elif expected == "-" and actual == ".":
            imale_count += 1
            diagnostics.append({"index": idx + 1, "syllable": syl, "actual": actual, "expected": expected, "status": "imale", "hint": "İmale (açık hece uzatılır)"})
        else:
            zihaf_count += 1
            diagnostics.append({"index": idx + 1, "syllable": syl, "actual": actual, "expected": expected, "status": "zihaf", "hint": "Zihaf (kapalı hece kısaltılır)"})

    grouped_pattern = " | ".join(
        " ".join(pattern[i : i + 3]) for i in range(0, len(pattern), 3)
    )
    return {
        "line": line.strip(),
        "syllables": syllables,
        "syllable_count": len(syllables),
        "pattern": pattern,
        "pattern_str": grouped_pattern,
        "expected_meter": "fe'ûlün fe'ûlün fe'ûlün fe'ûl (. - - | . - - | . - - | . -)",
        "expected_syllables": 11,
        "match_score": score,
        "imale_count": imale_count,
        "zihaf_count": zihaf_count,
        "diagnostics": diagnostics,
    }


def analyze_aruz_couplet(text: str) -> dict[str, Any]:
    """Birden fazla dizeyi (satır sonu veya '/' ile ayrılmış) tek tek çözümler."""
    raw_lines = [seg.strip() for seg in re.split(r"[\n/]+", text) if seg.strip()]
    results = [analyze_aruz_line(line) for line in raw_lines]
    avg_score = round(sum(r["match_score"] for r in results) / len(results), 1) if results else 0.0
    return {
        "lines": results,
        "line_count": len(results),
        "average_score": avg_score,
        "expected_meter": "fe'ûlün fe'ûlün fe'ûlün fe'ûl (. - - | . - - | . - - | . -)",
    }


def find_offices(
    offices: list[dict[str, Any]] | dict[str, Any],
    query: str | None = None,
    wing: str | None = None,
) -> list[dict[str, Any]]:
    """Devlet teşkilatı makamlarında arama ve kanat filtresi yapar."""
    items = _extract_list(offices, ("items", "makamlar", "offices"))
    filtered: list[dict[str, Any]] = []
    for item in items:
        if wing:
            item_wing = _as_text(item.get("wing"))
            item_wlabel = _as_text(item.get("wing_label"))
            if not (_equals_ci(item_wing, wing) or _contains_ci(item_wlabel, wing)):
                continue
        if query and query.strip():
            clean_q = query.strip()
            searchable = [
                _as_text(item.get("id")),
                _as_text(item.get("order")),
                _as_text(item.get("title")),
                _as_text(item.get("karahanlica")),
                _as_text(item.get("wing_label")),
                _as_text(item.get("related_pillar")),
                _as_text(item.get("role_summary")),
                _as_text(item.get("modern_karsilik")),
                " ".join(str(x) for x in item.get("liyakat_sartlari", [])),
                " ".join(str(x) for x in item.get("kirmizi_cizgiler", [])),
            ]
            if not any(_contains_ci(f, clean_q) for f in searchable):
                continue
        filtered.append(item)
    return filtered


def format_office(item: dict[str, Any]) -> str:
    """Bir devlet makamı kaydını okunabilir biçimde döner."""
    order = _as_text(item.get("order", "-"))
    title = _as_text(item.get("title"))
    kar = _as_text(item.get("karahanlica"))
    wing_label = _as_text(item.get("wing_label"))
    bab_label = _as_text(item.get("bab_label"))
    pillar = _as_text(item.get("related_pillar"))
    lines = [f"[{order}] {title} ({kar})"]
    if wing_label:
        lines.append(f"  Kanat        : {wing_label}")
    if bab_label:
        lines.append(f"  Bölüm        : {bab_label}")
    if pillar:
        lines.append(f"  Alegori Sütun: {pillar}")
    summary = _as_text(item.get("role_summary"))
    if summary:
        lines.append(f"  Görev        : {summary}")
    liyakat = item.get("liyakat_sartlari", [])
    if liyakat:
        lines.append(f"  Liyakat      : {'; '.join(str(x) for x in liyakat)}")
    cizgiler = item.get("kirmizi_cizgiler", [])
    if cizgiler:
        lines.append(f"  Kırmızı Çizgi: {'; '.join(str(x) for x in cizgiler)}")
    modern = _as_text(item.get("modern_karsilik"))
    if modern:
        lines.append(f"  Modern       : {modern}")
    quote = _as_text(item.get("key_quote"))
    if quote:
        lines.append(f"  Alıntı       : {quote}")
    return "\n".join(lines)


def compute_concordance(
    couplets: list[dict[str, Any]] | dict[str, Any],
    top: int = 20,
    min_len: int = 3,
) -> list[dict[str, Any]]:
    """Karahanlıca beyit metinlerinde sözcük sıklık analizi (konkordans) yapar."""
    items = _extract_list(couplets, ("beyitler", "items", "couplets"))
    counts: dict[str, int] = {}
    refs: dict[str, list[str]] = {}
    token_re = re.compile(r"[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû'’-]+")
    stopwords = {"bir", "hem", "takı", "munu", "sen", "men", "kim", "bol"}

    for item in items:
        text = _get_karahanli(item)
        if not text:
            continue
        ref = _as_text(_first_present(item, ("beyit_no", "no", "id")))
        for raw_tok in token_re.findall(text):
            cleaned = _fold_turkish(raw_tok.strip("-'’"))
            if len(cleaned) < max(1, min_len) or cleaned in stopwords:
                continue
            counts[cleaned] = counts.get(cleaned, 0) + 1
            bucket = refs.setdefault(cleaned, [])
            if ref and ref not in bucket and len(bucket) < 3:
                bucket.append(ref)

    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[: max(1, top)]
    return [{"word": w, "count": c, "sample_refs": refs.get(w, [])} for w, c in ranked]


def format_concordance(rows: list[dict[str, Any]]) -> str:
    """Konkordans sıklık listesini okunabilir tablo olarak biçimlendirir."""
    lines = ["=== Karahanlıca Konkordans (Sözcük Sıklığı) ==="]
    for idx, row in enumerate(rows, start=1):
        refs_str = ", ".join(row["sample_refs"])
        lines.append(f"  {idx:>2}. {row['word']:<16} {row['count']:>3} kez  (Örn: {refs_str})")
    return "\n".join(lines)


def build_quiz_questions(
    root_dir: Path | None = None,
    count: int = 5,
    seed: int | None = None,
) -> list[dict[str, Any]]:
    """Veri setlerinden deterministik veya rastgele çoktan seçmeli bilgelik soruları üretir."""
    root = _resolve_root(root_dir)
    data_dir = root / "data"
    rng = random.Random(seed)
    pool: list[dict[str, Any]] = []

    def _make_q(prompt: str, correct: str, candidates: list[str], explanation: str) -> dict[str, Any] | None:
        uniq: list[str] = []
        seen = {_fold_turkish(correct)}
        shuffled = list(candidates)
        rng.shuffle(shuffled)
        for cand in shuffled:
            key = _fold_turkish(cand)
            if not cand or key in seen:
                continue
            seen.add(key)
            uniq.append(cand)
            if len(uniq) == 3:
                break
        if len(uniq) < 3:
            return None
        opts = [correct, *uniq]
        rng.shuffle(opts)
        return {
            "prompt": prompt,
            "options": opts,
            "correct_index": opts.index(correct),
            "answer": correct,
            "explanation": explanation,
        }

    kav_path = data_dir / "kavramlar.json"
    if kav_path.is_file():
        kav_items = _extract_list(load_json(kav_path), ("kavramlar", "items", "concepts"))
        meanings = [_as_text(_first_present(k, ("turkce", "turkce_anlam"))) for k in kav_items]
        for k in kav_items:
            terim = _as_text(_first_present(k, ("term", "terim")))
            tr = _as_text(_first_present(k, ("turkce", "turkce_anlam")))
            ctx = _as_text(_first_present(k, ("context", "baglam")))
            if terim and tr:
                q = _make_q(
                    f"Karahanlıca '{terim}' kavramının günümüz Türkçesi karşılığı nedir?",
                    tr,
                    meanings,
                    f"{terim}: {tr}. {ctx}".strip(),
                )
                if q:
                    pool.append(q)

    mak_path = data_dir / "makamlar.json"
    if mak_path.is_file():
        mak_items = _extract_list(load_json(mak_path), ("items", "makamlar", "offices"))
        titles = [_as_text(m.get("title")) for m in mak_items]
        for m in mak_items:
            kar = _as_text(m.get("karahanlica"))
            title = _as_text(m.get("title"))
            role = _as_text(m.get("role_summary"))
            if kar and title:
                q = _make_q(
                    f"Devlet teşkilatında '{kar}' unvanı hangi makamı ifade eder?",
                    title,
                    titles,
                    f"{kar} = {title}. {role}".strip(),
                )
                if q:
                    pool.append(q)

    kar_path = data_dir / "karakterler.json"
    if kar_path.is_file():
        kar_raw = load_json(kar_path)
        pillars = _extract_list(kar_raw, ("pillars", "karakterler"))
        p_names = [_as_text(p.get("name", p.get("ad"))) for p in pillars]
        for p in pillars:
            name = _as_text(p.get("name", p.get("ad")))
            principle = _as_text(p.get("principle", p.get("sembol")))
            if name and principle:
                q = _make_q(
                    f"Kutadgu Bilig'de '{principle}' ilkesini temsil eden sütun kimdir?",
                    name,
                    p_names,
                    f"{name}: {principle}.",
                )
                if q:
                    pool.append(q)

    rng.shuffle(pool)
    return pool[: max(1, count)]


def export_items(
    items: list[dict[str, Any]],
    dataset: str = "beyitler",
    fmt: str = "markdown",
) -> str:
    """Beyit veya kavram listesini JSON, CSV veya Markdown biçiminde dışa aktarır."""
    if fmt == "json":
        return json.dumps(items, ensure_ascii=False, indent=2)

    if fmt == "csv":
        buf = io.StringIO()
        if dataset == "kavramlar":
            fieldnames = ["id", "term", "turkce", "english", "domain_label", "related_character"]
            writer = csv.DictWriter(buf, fieldnames=fieldnames)
            writer.writeheader()
            for item in items:
                writer.writerow(
                    {
                        "id": _as_text(item.get("id")),
                        "term": _as_text(_first_present(item, ("term", "terim"))),
                        "turkce": _as_text(_first_present(item, ("turkce", "turkce_anlam"))),
                        "english": _as_text(_first_present(item, ("english", "ingilizce"))),
                        "domain_label": _as_text(item.get("domain_label")),
                        "related_character": _as_text(item.get("related_character")),
                    }
                )
        elif dataset == "bablar":
            fieldnames = ["bab_no", "act_id", "title", "beyit_range", "speakers", "summary"]
            writer = csv.DictWriter(buf, fieldnames=fieldnames)
            writer.writeheader()
            for item in items:
                writer.writerow(
                    {
                        "bab_no": _as_text(_first_present(item, ("bab_no", "no", "id"))),
                        "act_id": _as_text(item.get("act_id")),
                        "title": _as_text(_first_present(item, ("title", "baslik"))),
                        "beyit_range": _as_text(_first_present(item, ("beyit_range", "beyit_araligi"))),
                        "speakers": ", ".join(str(x) for x in item.get("speakers", [])),
                        "summary": _as_text(_first_present(item, ("summary", "ozet"))),
                    }
                )
        elif dataset == "makamlar":
            fieldnames = ["id", "order", "title", "karahanlica", "wing_label", "bab", "related_pillar", "modern_karsilik"]
            writer = csv.DictWriter(buf, fieldnames=fieldnames)
            writer.writeheader()
            for item in items:
                writer.writerow(
                    {
                        "id": _as_text(item.get("id")),
                        "order": _as_text(item.get("order")),
                        "title": _as_text(item.get("title")),
                        "karahanlica": _as_text(item.get("karahanlica")),
                        "wing_label": _as_text(item.get("wing_label")),
                        "bab": _as_text(item.get("bab")),
                        "related_pillar": _as_text(item.get("related_pillar")),
                        "modern_karsilik": _as_text(item.get("modern_karsilik")),
                    }
                )
        elif dataset == "senaryolar":
            fieldnames = ["id", "order", "title", "category", "bab", "beyit_ref", "context"]
            writer = csv.DictWriter(buf, fieldnames=fieldnames)
            writer.writeheader()
            for item in items:
                writer.writerow(
                    {
                        "id": _as_text(item.get("id")),
                        "order": _as_text(item.get("order")),
                        "title": _as_text(item.get("title")),
                        "category": _as_text(item.get("category")),
                        "bab": _as_text(item.get("bab")),
                        "beyit_ref": _as_text(item.get("beyit_ref")),
                        "context": _as_text(item.get("context")),
                    }
                )
        elif dataset == "karsilastirma":
            fieldnames = [
                "id",
                "name",
                "work",
                "year",
                "era",
                "tradition",
                "region",
                "hukuk_ustunlugu",
                "ahlak_merkezlilik",
                "realpolitik",
                "ekonomi_politik",
                "egitim_akil",
                "vicdan_denetimi",
            ]
            writer = csv.DictWriter(buf, fieldnames=fieldnames)
            writer.writeheader()
            for item in items:
                scores = item.get("scores") or {}
                writer.writerow(
                    {
                        "id": _as_text(item.get("id")),
                        "name": _as_text(item.get("name")),
                        "work": _as_text(item.get("work")),
                        "year": _as_text(item.get("year")),
                        "era": _as_text(item.get("era")),
                        "tradition": _as_text(item.get("tradition")),
                        "region": _as_text(item.get("region")),
                        "hukuk_ustunlugu": scores.get("hukuk_ustunlugu", ""),
                        "ahlak_merkezlilik": scores.get("ahlak_merkezlilik", ""),
                        "realpolitik": scores.get("realpolitik", ""),
                        "ekonomi_politik": scores.get("ekonomi_politik", ""),
                        "egitim_akil": scores.get("egitim_akil", ""),
                        "vicdan_denetimi": scores.get("vicdan_denetimi", ""),
                    }
                )
        else:
            fieldnames = ["id", "beyit_no", "category", "speaker", "karahanlica", "turkce", "english"]
            writer = csv.DictWriter(buf, fieldnames=fieldnames)
            writer.writeheader()
            for item in items:
                writer.writerow(
                    {
                        "id": _as_text(item.get("id")),
                        "beyit_no": _as_text(_first_present(item, ("beyit_no", "no"))),
                        "category": _get_category(item),
                        "speaker": _get_speaker(item),
                        "karahanlica": _get_karahanli(item).replace("\n", " / "),
                        "turkce": _get_turkce(item),
                        "english": _get_ingilizce(item),
                    }
                )
        return buf.getvalue()

    # Markdown
    lines: list[str] = [f"# Kutadgu Bilig Dışa Aktarım ({dataset} — {len(items)} kayıt)", ""]
    if dataset == "kavramlar":
        for item in items:
            terim = _as_text(_first_present(item, ("term", "terim", "ad")))
            turkce = _as_text(_first_present(item, ("turkce", "turkce_anlam")))
            eng = _as_text(_first_present(item, ("english", "ingilizce")))
            ctx = _as_text(_first_present(item, ("context", "baglam")))
            lines.append(f"## {terim}")
            if turkce:
                lines.append(f"- **Türkçe:** {turkce}")
            if eng:
                lines.append(f"- **İngilizce:** {eng}")
            if ctx:
                lines.append(f"- **Bağlam:** {ctx}")
            lines.append("")
    elif dataset == "bablar":
        for item in items:
            no = _as_text(_first_present(item, ("bab_no", "no", "id")))
            title = _as_text(_first_present(item, ("title", "baslik")))
            brange = _as_text(_first_present(item, ("beyit_range", "beyit_araligi")))
            summary = _as_text(_first_present(item, ("summary", "ozet")))
            lines.append(f"## Bab {no}: {title}")
            if brange:
                lines.append(f"- **Beyit Aralığı:** {brange}")
            if summary:
                lines.append(f"- **Özet:** {summary}")
            lines.append("")
    elif dataset == "makamlar":
        for item in items:
            title = _as_text(item.get("title"))
            kar = _as_text(item.get("karahanlica"))
            role = _as_text(item.get("role_summary"))
            modern = _as_text(item.get("modern_karsilik"))
            lines.append(f"## {title} ({kar})")
            if role:
                lines.append(f"- **Görev:** {role}")
            if modern:
                lines.append(f"- **Modern Karşılık:** {modern}")
            lines.append("")
    elif dataset == "senaryolar":
        for item in items:
            title = _as_text(item.get("title"))
            cat = _as_text(item.get("category"))
            ref = _as_text(item.get("beyit_ref"))
            ctx = _as_text(item.get("context"))
            kar = _as_text(item.get("karahanlica_quote"))
            lines.append(f"## {item.get('order', '-')}. {title} ({cat} — {ref})")
            if kar:
                lines.append(f"> *{kar}*")
            if ctx:
                lines.append(f"- **İkilem:** {ctx}")
            lines.append("")
    elif dataset == "karsilastirma":
        for item in items:
            lines.append(f"## {item.get('name')} — *{item.get('work')}* ({item.get('year')})")
            lines.append(f"- **Gelenek:** {item.get('tradition')} | **Bölge:** {item.get('region')}")
            lines.append(f"- **Temel İdeal:** {item.get('core_ideal')}")
            scores = item.get("scores") or {}
            score_txt = ", ".join(f"{k}={v}" for k, v in scores.items())
            if score_txt:
                lines.append(f"- **Eksen Skorları:** {score_txt}")
            lines.append("")
    else:
        for item in items:
            no = _as_text(_first_present(item, ("beyit_no", "no", "id")))
            spk = _get_speaker(item)
            kar = _get_karahanli(item).replace("\n", " / ")
            tr = _get_turkce(item)
            en = _get_ingilizce(item)
            lines.append(f"### Beyit {no}" + (f" — {spk}" if spk else ""))
            if kar:
                lines.append(f"> *{kar}*")
            if tr:
                lines.append(f"- **Türkçe:** {tr}")
            if en:
                lines.append(f"- **English:** {en}")
            lines.append("")
    return "\n".join(lines)


def format_couplet(item: dict[str, Any], lang: str = "all") -> str:
    """Bir beyit/dörtlük kaydını okunabilir metin olarak biçimlendirir."""
    beyit_no = _as_text(_first_present(item, ("beyit_no", "no", "id"), "-"))
    kind = "Dörtlük" if _is_quatrain(item) else "Beyit"
    category = _get_category_label(item)
    speaker = _get_speaker(item)

    header_parts = [f"[{kind} {beyit_no}]"]
    if category:
        header_parts.append(f"Kategori: {category}")
    if speaker:
        header_parts.append(f"Konuşan: {speaker}")

    lines = [" | ".join(header_parts)]
    karahanli = _get_karahanli(item)
    turkce = _get_turkce(item)
    ingilizce = _get_ingilizce(item)
    yorum = _get_yorum(item)
    tags = _get_tags(item)

    if karahanli:
        lines.append(f"  Karahanlıca : {karahanli}")
    if lang in ("tr", "all") and turkce:
        lines.append(f"  Türkçe      : {turkce}")
    if lang in ("en", "all") and ingilizce:
        lines.append(f"  İngilizce   : {ingilizce}")
    if yorum:
        lines.append(f"  Yorum       : {yorum}")
    if tags:
        lines.append(f"  Etiketler   : {', '.join(tags)}")
    return "\n".join(lines)


def format_concept(item: dict[str, Any]) -> str:
    """Bir kavram kaydını okunabilir metin olarak biçimlendirir."""
    terim = _as_text(_first_present(item, ("terim", "term", "kavram", "ad"), "-"))
    raw_variants = _first_present(item, ("varyantlar", "variants", "varyant"), [])
    variants = raw_variants if isinstance(raw_variants, list) else [raw_variants]
    variants_str = ", ".join(str(v) for v in variants if v)
    turkce = _as_text(_first_present(item, ("turkce", "turkce_anlam", "anlam", "meaning_tr")))
    ingilizce = _as_text(_first_present(item, ("ingilizce", "meaning_en", "en")))
    baglam = _as_text(_first_present(item, ("baglam", "aciklama", "context", "description")))

    lines = [f"Kavram: {terim}"]
    if variants_str:
        lines.append(f"  Varyantlar : {variants_str}")
    if turkce:
        lines.append(f"  Türkçe     : {turkce}")
    if ingilizce:
        lines.append(f"  İngilizce  : {ingilizce}")
    if baglam:
        lines.append(f"  Bağlam     : {baglam}")
    return "\n".join(lines)


def format_bab(item: dict[str, Any]) -> str:
    """Bir bab kaydını okunabilir metin olarak biçimlendirir."""
    bab_no = _as_text(_first_present(item, ("bab_no", "no", "number", "id"), "-"))
    baslik = _as_text(_first_present(item, ("baslik", "title", "baslik_tr", "title_tr")))
    baslik_en = _as_text(_first_present(item, ("baslik_en", "title_en")))
    aralik = _as_text(_first_present(item, ("beyit_araligi", "couplet_range", "beyit_range", "aralik")))
    ozet = _as_text(_first_present(item, ("ozet", "summary", "aciklama")))

    lines = [f"Bab {bab_no}: {baslik}"]
    if baslik_en:
        lines.append(f"  İngilizce    : {baslik_en}")
    if aralik:
        lines.append(f"  Beyit Aralığı: {aralik}")
    if ozet:
        lines.append(f"  Özet         : {ozet}")
    return "\n".join(lines)


def format_debate(item: dict[str, Any]) -> str:
    """Bir münazara sahnesini okunabilir tiyatro/diyalog metni olarak biçimlendirir."""
    scene_no = _as_text(item.get("scene_no", "-"))
    title = _as_text(item.get("title"))
    subtitle = _as_text(item.get("subtitle"))
    bab_range = _as_text(item.get("bab_range"))
    participants = ", ".join(str(p) for p in item.get("participants", []))
    concepts = ", ".join(str(c) for c in item.get("concepts", []))

    lines = [f"[Sahne {scene_no}] {title}"]
    if subtitle:
        lines.append(f"  Alt Başlık : {subtitle}")
    if bab_range:
        lines.append(f"  Bölümler   : {bab_range}")
    if participants:
        lines.append(f"  Taraflar   : {participants}")
    if concepts:
        lines.append(f"  Kavramlar  : {concepts}")
    setting = _as_text(item.get("setting"))
    if setting:
        lines.append(f"  Bağlam     : {setting}")

    for turn in item.get("turns", []):
        if not isinstance(turn, dict):
            continue
        spk = _as_text(turn.get("speaker"))
        ref = _as_text(turn.get("ref"))
        kar = _as_text(turn.get("karahanlica")).replace("\n", " / ")
        tr = _as_text(turn.get("turkce"))
        lines.append(f"\n  >> {spk}" + (f" ({ref})" if ref else ""))
        if kar:
            lines.append(f"     Karahanlıca : {kar}")
        if tr:
            lines.append(f"     Türkçe      : {tr}")

    synthesis = _as_text(item.get("synthesis"))
    if synthesis:
        lines.append(f"\n  Sentez     : {synthesis}")
    return "\n".join(lines)


def format_aruz(result: dict[str, Any]) -> str:
    """Aruz takti çözümleme sonucunu okunabilir biçimde döner."""
    if "lines" in result:
        lines = [
            f"=== Kutadgu Bilig Çok Satırlı Aruz Takti ({result['line_count']} dize) ===",
            f"Beklenen Kalıp  : {result['expected_meter']}",
            f"Ortalama Uyum   : %{result['average_score']}",
        ]
        for idx, item in enumerate(result["lines"], start=1):
            lines.append(f"\n({idx}) {item['line']}")
            lines.append(f"    Heceler ({item['syllable_count']:>2})  : {' - '.join(item['syllables'])}")
            lines.append(f"    Ölçü Deseni   : {item['pattern_str']}")
            lines.append(
                f"    Uyum Skoru    : %{item['match_score']} "
                f"(İmale: {item.get('imale_count', 0)}, Zihaf: {item.get('zihaf_count', 0)})"
            )
        return "\n".join(lines)

    lines = [
        "=== Kutadgu Bilig Aruz Takti (Mütekarib) ===",
        f"Dize            : {result['line']}",
        f"Heceler ({result['syllable_count']:>2})    : {' - '.join(result['syllables'])}",
        f"Ölçü Deseni     : {result['pattern_str']}",
        f"Beklenen Kalıp  : {result['expected_meter']}",
        f"Uyum Skoru      : %{result['match_score']}",
    ]
    if "imale_count" in result or "zihaf_count" in result:
        lines.append(f"İmale / Zihaf   : {result.get('imale_count', 0)} imale, {result.get('zihaf_count', 0)} zihaf")
    return "\n".join(lines)


def find_literature(
    data: dict[str, Any] | list[dict[str, Any]],
    query: str = "",
    source: str | None = None,
    limit: int | None = None,
) -> list[dict[str, Any]]:
    """Küresel akademik literatür veri setinde arama ve kaynak filtrelemesi yapar."""
    items = _extract_list(data, ("items",))
    clean_q = query.strip()
    matches: list[dict[str, Any]] = []
    for item in items:
        if source and source != "all" and not _equals_ci(str(item.get("source", "")), source):
            continue
        if clean_q:
            hay = " ".join(
                [
                    _as_text(item.get("title")),
                    " ".join(str(a) for a in item.get("authors", []) or []),
                    _as_text(item.get("venue")),
                    _as_text(item.get("publisher")),
                    _as_text(item.get("doi")),
                    _as_text(item.get("year")),
                    _as_text(item.get("type")),
                ]
            )
            if not _contains_ci(hay, clean_q):
                continue
        matches.append(item)
        if limit is not None and limit > 0 and len(matches) >= limit:
            break
    return matches


def format_literature_item(item: dict[str, Any]) -> str:
    authors = ", ".join(str(a) for a in item.get("authors", []) or []) or "Belirtilmemiş"
    year = item.get("year") or "t.y."
    extra = []
    if item.get("citations"):
        extra.append(f"Atıf: {item['citations']}")
    if item.get("downloads"):
        extra.append(f"İndirme: {item['downloads']}")
    extra_str = f" [{', '.join(extra)}]" if extra else ""
    return (
        f"[{item.get('id', '')} | {item.get('source', '')}] ({year}) {item.get('title', '')}{extra_str}\n"
        f"  Yazar: {authors} | Yayın: {item.get('venue') or item.get('publisher') or '-'}\n"
        f"  Bağlantı: {item.get('url') or '-'}"
    )


def find_cosmology(
    data: dict[str, Any],
    section: str = "all",
    query: str = "",
) -> list[dict[str, Any]]:
    """Kozmoloji ve toplumsal zümreler veri setinde bölüm ve metin araması yapar."""
    mapping = {
        "planets": ("planets", "Gezegen"),
        "zodiac": ("zodiac", "Burç"),
        "elements": ("elements", "Unsur"),
        "classes": ("social_classes", "Toplumsal Zümre"),
    }
    keys = list(mapping.keys()) if section == "all" else [section]
    clean_q = query.strip()
    out: list[dict[str, Any]] = []
    for key in keys:
        arr_key, label = mapping.get(key, (key, key))
        for item in data.get(arr_key, []) or []:
            if not isinstance(item, dict):
                continue
            if clean_q:
                hay = " ".join(str(v) for v in item.values() if v is not None)
                if not _contains_ci(hay, clean_q):
                    continue
            row = dict(item)
            row["_section"] = label
            out.append(row)
    return out


def find_scenarios(
    data: dict[str, Any] | list[dict[str, Any]],
    query: str = "",
) -> list[dict[str, Any]]:
    """Dîvân karar senaryolarında kimlik, başlık, kategori veya bağlam araması yapar."""
    items = _extract_list(data, ("items", "senaryolar", "scenarios"))
    clean_q = query.strip()
    if not clean_q:
        return items
    matches: list[dict[str, Any]] = []
    for item in items:
        hay = " ".join(
            [
                _as_text(item.get("id")),
                _as_text(item.get("order")),
                _as_text(item.get("title")),
                _as_text(item.get("category")),
                _as_text(item.get("beyit_ref")),
                _as_text(item.get("context")),
                _as_text(item.get("karahanlica_quote")),
                _as_text(item.get("turkce_quote")),
            ]
        )
        if _contains_ci(hay, clean_q):
            matches.append(item)
    return matches


def format_scenario(item: dict[str, Any]) -> str:
    """Bir Dîvân karar senaryosunu okunabilir metin olarak biçimlendirir."""
    lines = [
        f"[Senaryo {item.get('order', '-')}] {item.get('title', '')} ({item.get('category', '')} | {item.get('beyit_ref', '')})",
        f"  Epigraf : {item.get('karahanlica_quote', '')}",
        f"  Türkçe  : {item.get('turkce_quote', '')}",
        f"  İkilem  : {item.get('context', '')}",
        "  Seçenekler:",
    ]
    letters = ("A", "B", "C", "D")
    for idx, ch in enumerate(item.get("choices", []) or []):
        letter = letters[idx] if idx < len(letters) else str(idx + 1)
        lines.append(f"    {letter}) {ch.get('label', '')}")
    return "\n".join(lines)


def find_thinkers(data: dict[str, Any], query: str = "") -> list[dict[str, Any]]:
    """karsilastirma.json içindeki düşünürleri ad, eser, dönem veya gelenek ile arar."""
    thinkers = [x for x in (data.get("thinkers") or []) if isinstance(x, dict)]
    q = (query or "").strip()
    if not q:
        return thinkers
    matches: list[dict[str, Any]] = []
    for th in thinkers:
        hay = " ".join(
            [
                _as_text(th.get("id")),
                _as_text(th.get("name")),
                _as_text(th.get("work")),
                _as_text(th.get("era")),
                _as_text(th.get("tradition")),
                _as_text(th.get("region")),
                _as_text(th.get("core_ideal")),
            ]
        )
        if _contains_ci(hay, q):
            matches.append(th)
    return matches


def format_thinker_comparison(
    ref: dict[str, Any],
    target: dict[str, Any],
    axes: list[dict[str, Any]],
) -> str:
    """Referans (Yusuf Has Hacib) ile seçilen düşünürün 6 eksenli karşılaştırmasını biçimlendirir."""
    lines = [
        f"=== {ref.get('name')} ↔ {target.get('name')} ({target.get('work')}, {target.get('year')}) ===",
        f"Dönem / Bölge : {target.get('era')} — {target.get('region')}",
        f"Gelenek       : {target.get('tradition')}",
        f"Temel İdeal   : {target.get('core_ideal')}",
        "",
        "6 Eksen Skor Karşılaştırması:",
    ]
    ref_scores = ref.get("scores") or {}
    tgt_scores = target.get("scores") or {}
    for ax in axes:
        aid = str(ax.get("id"))
        rv = int(ref_scores.get(aid, 0))
        tv = int(tgt_scores.get(aid, 0))
        diff = tv - rv
        sign = "+" if diff > 0 else ""
        lines.append(f"  - {ax.get('short_label', aid):<8}: Yusuf={rv:3d} | {str(target.get('name')).split()[0]:<12}={tv:3d} (fark {sign}{diff})")
    parallels = target.get("kutadgu_parallels") or []
    contrasts = target.get("kutadgu_contrasts") or []
    if parallels:
        lines.append("\nParalellikler:")
        for p in parallels:
            lines.append(f"  + {p}")
    if contrasts:
        lines.append("\nAyrışmalar:")
        for c in contrasts:
            lines.append(f"  - {c}")
    return "\n".join(lines)


def format_concept_graph(data: dict[str, Any]) -> str:
    """16 kavram düğümü ve 24 ilişki bağlantısını terminalde özetler."""
    nodes = data.get("concept_nodes") or []
    links = data.get("concept_links") or []
    node_map = {str(n.get("id")): str(n.get("label")) for n in nodes if isinstance(n, dict)}
    lines = [
        f"=== Kutadgu Bilig Kavram Takımyıldızı ({len(nodes)} Düğüm, {len(links)} Bağlantı) ===",
        "Düğümler: " + ", ".join(str(n.get("label")) for n in nodes),
        "",
        "İlişkiler:",
    ]
    for ln in links:
        src = node_map.get(str(ln.get("source")), str(ln.get("source")))
        tgt = node_map.get(str(ln.get("target")), str(ln.get("target")))
        lines.append(f"  - {src} --[{ln.get('relation')}: {ln.get('label')}]--> {tgt}")
    return "\n".join(lines)


def format_stats(stats: dict[str, Any]) -> str:
    """İstatistik sözlüğünü okunabilir rapor metnine dönüştürür."""
    lines = [
        "=== Kutadgu Bilig Veri İstatistikleri ===",
        f"Toplam Seçki Kaydı : {stats['total_couplet_entries']}",
        f"  - Beyit Sayısı   : {stats['beyit_count']}",
        f"  - Dörtlük Sayısı : {stats['dortluk_count']}",
        f"Kavram Sayısı      : {stats['kavram_count']}",
        f"Bab Sayısı         : {stats['bab_count']}",
        f"Karakter Sayısı    : {stats['karakter_count']}",
    ]
    if stats.get("munazara_count"):
        lines.append(f"Münazara Sayısı    : {stats['munazara_count']}")
    if stats.get("makam_count"):
        lines.append(f"Devlet Makamı      : {stats['makam_count']}")
    if stats.get("senaryo_count"):
        lines.append(f"Dîvân Senaryosu    : {stats['senaryo_count']}")
    if stats.get("thinker_count"):
        lines.append(f"Medeniyet Düşünürü : {stats['thinker_count']} ({stats.get('concept_link_count', 0)} kavram bağı)")
    if stats.get("kozmoloji_count"):
        lines.append(f"Kozmoloji Öğesi    : {stats['kozmoloji_count']} (+{stats.get('toplum_sinifi_count', 0)} zümre)")
    if stats.get("literatur_count"):
        lines.append(f"Akademik Yayın     : {stats['literatur_count']}")
    if stats.get("nusha_count"):
        lines.append(f"Nüsha / Kronoloji  : {stats['nusha_count']} nüsha / {stats.get('kronoloji_count', 0)} tarih / {stats.get('dil_count', 0)} dil")
    if stats.get("png_count"):
        lines.append(f"Galeri Tablosu     : {stats['png_count']} PNG illüstrasyon")
    lines.append("Kategori Dağılımı  :")
    for slug, count in stats["categories"].items():
        lines.append(f"  - {slug}: {count}")
    return "\n".join(lines)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="kutadgu_cli",
        description="Kutadgu Bilig beyit, kavram, bab, münazara, aruz ve dışa aktarım aracı.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    p_random = subparsers.add_parser("random", help="Rastgele beyit veya dörtlük gösterir.")
    p_random.add_argument("--category", help="Kategori slug veya adı ile filtrele.")
    p_random.add_argument("--speaker", help="Konuşan/karakter adı ile filtrele.")
    p_random.add_argument(
        "--lang",
        choices=("tr", "en", "all"),
        default="all",
        help="Gösterilecek dil alanı (tr, en, all).",
    )
    p_random.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_daily = subparsers.add_parser("daily", help="Tarihe bağlı deterministik 'Günün Beyti'ni gösterir.")
    p_daily.add_argument("--date", help="ISO tarih (YYYY-MM-DD). Belirtilmezse bugünün tarihi kullanılır.")
    p_daily.add_argument(
        "--lang",
        choices=("tr", "en", "all"),
        default="all",
        help="Gösterilecek dil alanı (tr, en, all).",
    )
    p_daily.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_search = subparsers.add_parser("search", help="Beyit ve dörtlüklerde metin araması yapar.")
    p_search.add_argument("query", help="Aranacak kelime, ifade veya beyit numarası.")
    p_search.add_argument("--limit", type=int, default=10, help="En fazla gösterilecek sonuç sayısı.")
    p_search.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_concept = subparsers.add_parser("concept", help="Kavramlar sözlüğünde arama yapar.")
    p_concept.add_argument("term", help="Aranacak kavram, varyant veya Türkçe anlam.")
    p_concept.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_bab = subparsers.add_parser("bab", help="Bab numarası (1..85, Ek-1) veya başlık ile arar.")
    p_bab.add_argument("id_or_query", help="Bab numarası veya başlık kelimesi.")
    p_bab.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_debate = subparsers.add_parser("debate", help="Büyük felsefi münazara sahnelerini listeler veya arar.")
    p_debate.add_argument("query", nargs="?", default=None, help="Sahne no (1..5), karakter veya anahtar kelime.")
    p_debate.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_aruz = subparsers.add_parser("aruz", help="Bir Karahanlıca/Türkçe dize veya beyitin Mütekarib aruz taktiğini analiz eder.")
    p_aruz.add_argument("line", help="Çözümlenecek dize veya '/' ile ayrılmış beyit.")
    p_aruz.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_office = subparsers.add_parser("office", help="Karahanlı devlet teşkilatı makamlarını, kırmızı çizgileri ve toplumsal sözleşmeyi sorgular.")
    p_office.add_argument("query", nargs="?", default=None, help="Makam adı, Karahanlıca unvan veya anahtar kelime.")
    p_office.add_argument("--wing", help="Yönetişim kanadı slug veya adı ile filtrele.")
    p_office.add_argument("--red-lines", action="store_true", help="5 ortak kırmızı çizgiyi listele.")
    p_office.add_argument("--contract", action="store_true", help="Bab 38 karşılıklı 3+3 toplumsal sözleşmeyi göster.")
    p_office.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_conc = subparsers.add_parser("concordance", help="Karahanlıca beyitlerde sözcük sıklık analizi (konkordans) yapar.")
    p_conc.add_argument("--top", type=int, default=20, help="Gösterilecek en sık sözcük sayısı.")
    p_conc.add_argument("--min-len", type=int, default=3, help="En az karakter uzunluğu.")
    p_conc.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_quiz = subparsers.add_parser("quiz", help="Terminalde çoktan seçmeli bilgelik sınavı üretir veya çalıştırır.")
    p_quiz.add_argument("--count", type=int, default=5, help="Soru sayısı.")
    p_quiz.add_argument("--seed", type=int, default=None, help="Deterministik rastgelelik tohumu.")
    p_quiz.add_argument("--json", action="store_true", help="Soruları JSON olarak yazdır.")

    p_export = subparsers.add_parser("export", help="Beyit, kavram, bab, makam, literatür, kozmoloji, senaryo veya karşılaştırmaları Markdown, CSV veya JSON olarak dışa aktarır.")
    p_export.add_argument(
        "--dataset",
        choices=("beyitler", "kavramlar", "bablar", "makamlar", "literatur", "kozmoloji", "senaryolar", "karsilastirma"),
        default="beyitler",
        help="Dışa aktarılacak veri seti.",
    )
    p_export.add_argument("--query", default="", help="İsteğe bağlı arama filtresi.")
    p_export.add_argument(
        "--format",
        dest="fmt",
        choices=("markdown", "json", "csv"),
        default="markdown",
        help="Çıktı biçimi (markdown, json, csv).",
    )
    p_export.add_argument("--limit", type=int, default=None, help="En fazla kayıt sayısı.")
    p_export.add_argument("--output", help="Çıktının yazılacağı dosya yolu (verilmezse stdout).")

    p_stats = subparsers.add_parser("stats", help="Depodaki veri istatistiklerini gösterir.")
    p_stats.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_lit = subparsers.add_parser("literature", help="Küresel akademik literatür veritabanında arama yapar.")
    p_lit.add_argument("query", nargs="?", default="", help="Başlık, yazar, dergi, DOI veya yıl.")
    p_lit.add_argument("--source", choices=("all", "crossref", "openlibrary", "archive"), default="all", help="Kaynak filtresi.")
    p_lit.add_argument("--limit", type=int, default=15, help="En fazla gösterilecek kayıt sayısı.")
    p_lit.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_ms = subparsers.add_parser("manuscripts", help="3 yazma nüsha, 16 neşir, kronoloji ve dünya dillerini listeler.")
    p_ms.add_argument("--timeline", action="store_true", help="22 maddelik tarihî kronolojiyi göster.")
    p_ms.add_argument("--editions", action="store_true", help="16 temel neşir ve çeviriyi göster.")
    p_ms.add_argument("--languages", action="store_true", help="Wikidata çok dilli başlıkları göster.")
    p_ms.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_koz = subparsers.add_parser("cosmology", help="Yedi gezegen, on iki burç, dört unsur ve 11 toplumsal zümreyi listeler.")
    p_koz.add_argument("--section", choices=("all", "planets", "zodiac", "elements", "classes"), default="all", help="Alt bölüm.")
    p_koz.add_argument("--query", default="", help="İsteğe bağlı arama kelimesi.")
    p_koz.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_scen = subparsers.add_parser("scenario", help="Dîvân Karar Simülatörü yönetişim senaryolarını listeler, arar veya terminalde oynatır.")
    p_scen.add_argument("query", nargs="?", default="", help="Senaryo kimliği, numarası, kategori veya anahtar kelime.")
    p_scen.add_argument("--play", action="store_true", help="Terminalde etkileşimli Dîvân Karar Simülatörünü başlat.")
    p_scen.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_cmp = subparsers.add_parser("compare", help="Kutadgu Bilig'i dünya siyaset düşünürleriyle karşılaştırır veya kavram ağını listeler.")
    p_cmp.add_argument("query", nargs="?", default="", help="Düşünür adı, eser veya gelenek (ör. machiavelli, farabi).")
    p_cmp.add_argument("--list", action="store_true", help="Tüm düşünürleri listele.")
    p_cmp.add_argument("--graph", action="store_true", help="16 düğüm ve 24 bağlantılı kavram ağını göster.")
    p_cmp.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    subparsers.add_parser("list-categories", help="Tüm beyit kategorilerini ve sayılarını listeler.")

    return parser


def main(argv: Sequence[str] | None = None, root_dir: Path | None = None) -> int:
    configure_stdio()
    parser = build_parser()
    args = parser.parse_args(list(argv) if argv is not None else None)
    root = _resolve_root(root_dir)
    data_dir = root / "data"

    try:
        if args.command == "random":
            data = load_json(data_dir / "beyitler.json")
            chosen = pick_random_couplet(data, category=args.category, speaker=args.speaker)
            if chosen is None:
                print("Eşleşen beyit veya dörtlük bulunamadı.", file=sys.stderr)
                return 1
            if args.json:
                print(json.dumps(chosen, ensure_ascii=False, indent=2))
            else:
                print(format_couplet(chosen, lang=args.lang))
            return 0

        if args.command == "daily":
            data = load_json(data_dir / "beyitler.json")
            chosen = pick_daily_couplet(data, target_date=args.date)
            if chosen is None:
                print("Beyit veri seti boş.", file=sys.stderr)
                return 1
            if args.json:
                print(json.dumps(chosen, ensure_ascii=False, indent=2))
            else:
                label_date = args.date or datetime.date.today().isoformat()
                print(f"=== Günün Beyti ({label_date}) ===")
                print(format_couplet(chosen, lang=args.lang))
            return 0

        if args.command == "search":
            data = load_json(data_dir / "beyitler.json")
            results = search_couplets(data, args.query, limit=args.limit)
            if args.json:
                print(json.dumps(results, ensure_ascii=False, indent=2))
                return 0
            if not results:
                print(f"'{args.query}' için eşleşen beyit bulunamadı.")
                return 0
            print(f"Toplam {len(results)} sonuç gösteriliyor:")
            for idx, item in enumerate(results, start=1):
                print(f"\n({idx}) {format_couplet(item, lang='all')}")
            return 0

        if args.command == "concept":
            data = load_json(data_dir / "kavramlar.json")
            results = find_concept(data, args.term)
            if args.json:
                print(json.dumps(results, ensure_ascii=False, indent=2))
                return 0
            if not results:
                print(f"'{args.term}' için eşleşen kavram bulunamadı.")
                return 0
            for idx, item in enumerate(results, start=1):
                if idx > 1:
                    print()
                print(format_concept(item))
            return 0

        if args.command == "bab":
            data = load_json(data_dir / "bablar.json")
            results = find_bab(data, args.id_or_query)
            if args.json:
                print(json.dumps(results, ensure_ascii=False, indent=2))
                return 0
            if not results:
                print(f"'{args.id_or_query}' için eşleşen bab bulunamadı.")
                return 0
            for idx, item in enumerate(results, start=1):
                if idx > 1:
                    print()
                print(format_bab(item))
            return 0

        if args.command == "debate":
            data = load_json(data_dir / "munazaralar.json")
            results = find_debates(data, args.query)
            if args.json:
                print(json.dumps(results, ensure_ascii=False, indent=2))
                return 0
            if not results:
                print(f"'{args.query}' için eşleşen münazara sahnesi bulunamadı.")
                return 0
            for idx, item in enumerate(results, start=1):
                if idx > 1:
                    print("\n" + "-" * 60 + "\n")
                print(format_debate(item))
            return 0

        if args.command == "aruz":
            if "\n" in args.line or "/" in args.line:
                result = analyze_aruz_couplet(args.line)
            else:
                result = analyze_aruz_line(args.line)
            if args.json:
                print(json.dumps(result, ensure_ascii=False, indent=2))
            else:
                print(format_aruz(result))
            return 0

        if args.command == "office":
            data = load_json(data_dir / "makamlar.json")
            if args.red_lines:
                red_lines = data.get("red_lines", []) if isinstance(data, dict) else []
                if args.json:
                    print(json.dumps(red_lines, ensure_ascii=False, indent=2))
                else:
                    print("=== 5 Ortak Kırmızı Çizgi ===")
                    for idx, rl in enumerate(red_lines, start=1):
                        print(f"  {idx}. {rl.get('term')} ({rl.get('karahanlica')}): {rl.get('risk')}")
                return 0
            if args.contract:
                contract = data.get("social_contract", {}) if isinstance(data, dict) else {}
                if args.json:
                    print(json.dumps(contract, ensure_ascii=False, indent=2))
                else:
                    print(f"=== {contract.get('title', 'Toplumsal Sözleşme')} ===")
                    print("\nHalkın Bey Üzerindeki Hakları:")
                    for idx, h in enumerate(contract.get("halkin_haklari", []), start=1):
                        print(f"  {idx}. {h.get('title')} — {h.get('detail')}")
                    print("\nBeyin Halk Üzerindeki Hakları:")
                    for idx, b in enumerate(contract.get("beyin_haklari", []), start=1):
                        print(f"  {idx}. {b.get('title')} — {b.get('detail')}")
                return 0
            results = find_offices(data, query=args.query, wing=args.wing)
            if args.json:
                print(json.dumps(results, ensure_ascii=False, indent=2))
                return 0
            if not results:
                print("Eşleşen devlet makamı bulunamadı.")
                return 0
            for idx, item in enumerate(results, start=1):
                if idx > 1:
                    print()
                print(format_office(item))
            return 0

        if args.command == "concordance":
            data = load_json(data_dir / "beyitler.json")
            rows = compute_concordance(data, top=args.top, min_len=args.min_len)
            if args.json:
                print(json.dumps(rows, ensure_ascii=False, indent=2))
            else:
                print(format_concordance(rows))
            return 0

        if args.command == "quiz":
            questions = build_quiz_questions(root_dir=root, count=args.count, seed=args.seed)
            if args.json:
                print(json.dumps(questions, ensure_ascii=False, indent=2))
                return 0
            score = 0
            letters = ("A", "B", "C", "D")
            print(f"=== Kutadgu Bilig Terminal Bilgelik Sınavı ({len(questions)} Soru) ===")
            for idx, q in enumerate(questions, start=1):
                print(f"\nSoru {idx}: {q['prompt']}")
                for opt_idx, opt in enumerate(q["options"]):
                    print(f"  {letters[opt_idx]}) {opt}")
                try:
                    raw_ans = input("Cevabınız (A/B/C/D): ").strip().upper()
                except EOFError:
                    raw_ans = ""
                if raw_ans in letters and letters.index(raw_ans) == q["correct_index"]:
                    score += 1
                    print(f"  Doğru! {q['explanation']}")
                else:
                    print(f"  Doğru cevap: {letters[q['correct_index']]}) {q['answer']} — {q['explanation']}")
            print(f"\nSonuç: {score} / {len(questions)}")
            return 0

        if args.command == "export":
            if args.dataset == "kavramlar":
                raw = load_json(data_dir / "kavramlar.json")
                items = (
                    find_concept(raw, args.query)
                    if args.query.strip()
                    else _extract_list(raw, ("kavramlar", "items", "concepts"))
                )
            elif args.dataset == "bablar":
                raw = load_json(data_dir / "bablar.json")
                items = (
                    find_bab(raw, args.query)
                    if args.query.strip()
                    else _extract_list(raw, ("bablar", "items", "chapters"))
                )
            elif args.dataset == "makamlar":
                raw = load_json(data_dir / "makamlar.json")
                items = find_offices(raw, query=args.query)
            elif args.dataset == "literatur":
                raw = load_json(data_dir / "literatur.json")
                items = find_literature(raw, query=args.query, limit=args.limit)
            elif args.dataset == "kozmoloji":
                raw = load_json(data_dir / "kozmoloji_ve_toplum.json")
                items = find_cosmology(raw, section="all", query=args.query)
            elif args.dataset == "senaryolar":
                raw = load_json(data_dir / "senaryolar.json")
                items = find_scenarios(raw, query=args.query)
            elif args.dataset == "karsilastirma":
                raw = load_json(data_dir / "karsilastirma.json")
                items = find_thinkers(raw, query=args.query)
            else:
                raw = load_json(data_dir / "beyitler.json")
                items = search_couplets(raw, args.query, limit=args.limit)

            if args.limit is not None and args.limit >= 0:
                items = items[: args.limit]

            rendered = export_items(items, dataset=args.dataset, fmt=args.fmt)
            if args.output:
                out_path = Path(args.output)
                out_path.parent.mkdir(parents=True, exist_ok=True)
                out_path.write_text(rendered, encoding="utf-8")
                print(f"Dışa aktarım tamamlandı: {out_path} ({len(items)} kayıt)")
            else:
                print(rendered)
            return 0

        if args.command == "literature":
            data = load_json(data_dir / "literatur.json")
            results = find_literature(data, query=args.query, source=args.source, limit=args.limit)
            if args.json:
                print(json.dumps(results, ensure_ascii=False, indent=2))
                return 0
            if not results:
                print("Eşleşen akademik yayın bulunamadı.")
                return 0
            print(f"Toplam {len(results)} yayın gösteriliyor:")
            for idx, item in enumerate(results, start=1):
                print(f"\n({idx}) {format_literature_item(item)}")
            return 0

        if args.command == "manuscripts":
            data = load_json(data_dir / "dunya_arsivi.json")
            if args.timeline:
                rows = data.get("timeline", [])
                if args.json:
                    print(json.dumps(rows, ensure_ascii=False, indent=2))
                else:
                    print("=== Kutadgu Bilig Tarihî Kronolojisi ===")
                    for t in rows:
                        print(f"  - [{t.get('label')}] {t.get('title')} ({t.get('category')}): {t.get('detail')}")
                return 0
            if args.editions:
                rows = data.get("editions", [])
                if args.json:
                    print(json.dumps(rows, ensure_ascii=False, indent=2))
                else:
                    print("=== Temel Neşirler ve Uluslararası Çeviriler ===")
                    for e in rows:
                        print(f"  - ({e.get('year')}) {e.get('editor_translator')} — {e.get('title')} [{e.get('language')}]")
                return 0
            if args.languages:
                rows = data.get("multilingual_titles", [])
                if args.json:
                    print(json.dumps(rows, ensure_ascii=False, indent=2))
                else:
                    print(f"=== Wikidata Çok Dilli Başlıklar ({len(rows)} dil) ===")
                    for m in rows:
                        print(f"  - [{m.get('lang')}] {m.get('label')} {m.get('wikipedia_url') or ''}".rstrip())
                return 0
            rows = data.get("manuscripts", [])
            if args.json:
                print(json.dumps(rows, ensure_ascii=False, indent=2))
            else:
                print("=== Kutadgu Bilig'in Üç Ana Yazma Nüshası ===")
                for ms in rows:
                    print(f"\n* {ms.get('name')} ({ms.get('script')}, {ms.get('date')})")
                    print(f"  Yer: {ms.get('repository')} — {ms.get('city_country')}")
                    print(f"  Keşif: {ms.get('discoverer')} ({ms.get('discovery_year')}) | TDK Tıpkıbasım: {ms.get('facsimile_year')}")
                    print(f"  Hacim: {ms.get('approx_couplets')}")
            return 0

        if args.command == "cosmology":
            data = load_json(data_dir / "kozmoloji_ve_toplum.json")
            rows = find_cosmology(data, section=args.section, query=args.query)
            if args.json:
                print(json.dumps(rows, ensure_ascii=False, indent=2))
                return 0
            if not rows:
                print("Eşleşen kozmoloji veya toplumsal zümre kaydı bulunamadı.")
                return 0
            print(f"=== Kozmoloji & Toplumsal Zümreler ({len(rows)} kayıt) ===")
            for r in rows:
                extra = r.get("symbolism") or r.get("note") or r.get("social_metaphor") or r.get("role") or ""
                print(f"  - [{r.get('_section')}] {r.get('name_tr')} ({r.get('karahanlica')}) — {extra}")
            return 0

        if args.command == "scenario":
            data = load_json(data_dir / "senaryolar.json")
            rows = find_scenarios(data, query=args.query)
            if args.json:
                print(json.dumps(rows, ensure_ascii=False, indent=2))
                return 0
            if not rows:
                print("Eşleşen Dîvân karar senaryosu bulunamadı.")
                return 0
            if args.play:
                meters = {"adalet": 50, "kut": 50, "akil": 50, "vicdan": 50}
                letters = ("A", "B", "C", "D")
                print(f"=== Kutadgu Bilig: Dîvân Karar Simülatörü ({len(rows)} İkilem) ===")
                for item in rows:
                    print("\n" + format_scenario(item))
                    choices = item.get("choices", []) or []
                    try:
                        raw_ans = input("Kararınız (A/B/C): ").strip().upper()
                    except EOFError:
                        raw_ans = "A"
                    pick_idx = letters.index(raw_ans) if raw_ans in letters and letters.index(raw_ans) < len(choices) else 0
                    chosen = choices[pick_idx]
                    for k, delta in (chosen.get("impacts") or {}).items():
                        if k in meters:
                            meters[k] = max(0, min(100, meters[k] + int(delta)))
                    print(f"  Sonuç  : {chosen.get('outcome', '')}")
                    print(f"  Hüküm  : {chosen.get('kutadgu_verdict', '')}")
                    print(
                        f"  Denge  : Adalet={meters['adalet']} | Kut={meters['kut']} | "
                        f"Akıl={meters['akil']} | Vicdan={meters['vicdan']}"
                    )
                avg = round(sum(meters.values()) / 4)
                print(f"\n=== Hükümdarlık Karnesi: Ortalama Denge %{avg} ===")
                for arch in data.get("archetypes", []) or []:
                    if avg >= int(arch.get("min_score", 0)):
                        print(f"  Unvan  : {arch.get('title')} — {arch.get('subtitle')}")
                        print(f"  Özet   : {arch.get('summary')}")
                        break
                return 0
            print(f"=== Kutadgu Bilig Dîvân Karar Senaryoları ({len(rows)} kayıt) ===")
            for idx, item in enumerate(rows, start=1):
                if idx > 1:
                    print()
                print(format_scenario(item))
            return 0

        if args.command == "compare":
            data = load_json(data_dir / "karsilastirma.json")
            if args.graph:
                if args.json:
                    print(
                        json.dumps(
                            {
                                "concept_nodes": data.get("concept_nodes", []),
                                "concept_links": data.get("concept_links", []),
                            },
                            ensure_ascii=False,
                            indent=2,
                        )
                    )
                else:
                    print(format_concept_graph(data))
                return 0
            thinkers = data.get("thinkers", []) or []
            ref = next((t for t in thinkers if t.get("is_reference")), thinkers[0] if thinkers else None)
            axes = data.get("axes", []) or []
            if args.list or not args.query.strip():
                if args.json:
                    print(json.dumps(thinkers, ensure_ascii=False, indent=2))
                    return 0
                print(f"=== Karşılaştırmalı Medeniyet Felsefesi ({len(thinkers)} Düşünür) ===")
                for th in thinkers:
                    marker = " [REFERANS]" if th.get("is_reference") else ""
                    print(f"  - {th.get('name')} — {th.get('work')} ({th.get('year')}){marker}")
                return 0
            matches = find_thinkers(data, query=args.query)
            if args.json:
                print(json.dumps(matches, ensure_ascii=False, indent=2))
                return 0
            if not matches or not ref:
                print("Eşleşen düşünür bulunamadı.")
                return 0
            for idx, tgt in enumerate(matches):
                if idx > 0:
                    print()
                print(format_thinker_comparison(ref, tgt, axes))
            return 0

        if args.command == "stats":
            stats = get_stats(root)
            if args.json:
                print(json.dumps(stats, ensure_ascii=False, indent=2))
            else:
                print(format_stats(stats))
            return 0

        if args.command == "list-categories":
            data = load_json(data_dir / "beyitler.json")
            categories = get_category_counts(data)
            print("Kategoriler:")
            for slug, info in categories.items():
                label = info["label"]
                if label and label != slug:
                    print(f"  - {slug} ({label}): {info['count']}")
                else:
                    print(f"  - {slug}: {info['count']}")
            return 0

    except FileNotFoundError as exc:
        print(f"Veri dosyası bulunamadı: {exc}", file=sys.stderr)
        return 1
    except json.JSONDecodeError as exc:
        print(f"Geçersiz JSON veri dosyası: {exc}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
