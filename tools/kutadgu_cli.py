#!/usr/bin/env python3
"""Kutadgu Bilig veri kümesi için komut satırı arayüzü (CLI)."""

from __future__ import annotations

import argparse
import json
import random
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

    return {
        "total_couplet_entries": len(beyitler_list),
        "beyit_count": beyit_count,
        "dortluk_count": dortluk_count,
        "categories": categories,
        "kavram_count": len(kavramlar_list),
        "bab_count": len(bablar_list),
        "karakter_count": len(karakterler_list),
    }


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
        "Kategori Dağılımı  :",
    ]
    for slug, count in stats["categories"].items():
        lines.append(f"  - {slug}: {count}")
    return "\n".join(lines)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="kutadgu_cli",
        description="Kutadgu Bilig beyit, kavram, bab ve istatistik arama aracı.",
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

    p_search = subparsers.add_parser("search", help="Beyit ve dörtlüklerde metin araması yapar.")
    p_search.add_argument("query", help="Aranacak kelime, ifade veya beyit numarası.")
    p_search.add_argument("--limit", type=int, default=10, help="En fazla gösterilecek sonuç sayısı.")

    p_concept = subparsers.add_parser("concept", help="Kavramlar sözlüğünde arama yapar.")
    p_concept.add_argument("term", help="Aranacak kavram, varyant veya Türkçe anlam.")

    p_bab = subparsers.add_parser("bab", help="Bab numarası (1..85, Ek-1) veya başlık ile arar.")
    p_bab.add_argument("id_or_query", help="Bab numarası veya başlık kelimesi.")

    subparsers.add_parser("stats", help="Depodaki veri istatistiklerini gösterir.")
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
            print(format_couplet(chosen, lang=args.lang))
            return 0

        if args.command == "search":
            data = load_json(data_dir / "beyitler.json")
            results = search_couplets(data, args.query, limit=args.limit)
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
            if not results:
                print(f"'{args.id_or_query}' için eşleşen bab bulunamadı.")
                return 0
            for idx, item in enumerate(results, start=1):
                if idx > 1:
                    print()
                print(format_bab(item))
            return 0

        if args.command == "stats":
            stats = get_stats(root)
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
