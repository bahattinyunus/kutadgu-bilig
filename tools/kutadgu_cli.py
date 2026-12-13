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

    return {
        "total_couplet_entries": len(beyitler_list),
        "beyit_count": beyit_count,
        "dortluk_count": dortluk_count,
        "categories": categories,
        "kavram_count": len(kavramlar_list),
        "bab_count": len(bablar_list),
        "karakter_count": len(karakterler_list),
        "munazara_count": munazara_count,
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
    }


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
    lines = [
        "=== Kutadgu Bilig Aruz Takti (Mütekarib) ===",
        f"Dize            : {result['line']}",
        f"Heceler ({result['syllable_count']:>2})    : {' - '.join(result['syllables'])}",
        f"Ölçü Deseni     : {result['pattern_str']}",
        f"Beklenen Kalıp  : {result['expected_meter']}",
        f"Uyum Skoru      : %{result['match_score']}",
    ]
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

    p_aruz = subparsers.add_parser("aruz", help="Bir Karahanlıca/Türkçe dizenin Mütekarib aruz taktiğini analiz eder.")
    p_aruz.add_argument("line", help="Çözümlenecek dize (tırnak içinde).")
    p_aruz.add_argument("--json", action="store_true", help="Çıktıyı JSON biçiminde ver.")

    p_export = subparsers.add_parser("export", help="Beyit veya kavramları Markdown, CSV veya JSON olarak dışa aktarır.")
    p_export.add_argument(
        "--dataset",
        choices=("beyitler", "kavramlar"),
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
            result = analyze_aruz_line(args.line)
            if args.json:
                print(json.dumps(result, ensure_ascii=False, indent=2))
            else:
                print(format_aruz(result))
            return 0

        if args.command == "export":
            if args.dataset == "kavramlar":
                raw = load_json(data_dir / "kavramlar.json")
                items = (
                    find_concept(raw, args.query)
                    if args.query.strip()
                    else _extract_list(raw, ("kavramlar", "items", "concepts"))
                )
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
