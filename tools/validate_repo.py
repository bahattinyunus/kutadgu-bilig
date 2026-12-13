#!/usr/bin/env python3
"""Kutadgu Bilig deposunun veri, bağlantı, SVG ve web bütünlüğünü doğrular."""

from __future__ import annotations

import json
import re
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any, Sequence

DEFAULT_ROOT = Path(__file__).resolve().parent.parent

SKIP_SCHEMES = ("http://", "https://", "mailto:", "file://", "tel:", "data:", "javascript:")
SKIP_DIRS = {".git", ".venv", "venv", "node_modules", "__pycache__"}

FENCED_CODE_RE = re.compile(r"(?ms)^[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n.*?^[ \t]{0,3}\1[ \t]*$")
INLINE_CODE_RE = re.compile(r"`+[^`\n]+`+")
MD_LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)\n]+)\)")


def configure_stdio() -> None:
    """Windows konsollarında UTF-8 çıktısını güvenli hâle getirir."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")


def _read_markdown_text(path: Path) -> str:
    raw = path.read_bytes()
    if raw.startswith((b"\xff\xfe", b"\xfe\xff")):
        return raw.decode("utf-16")
    if raw.startswith(b"\xef\xbb\xbf"):
        return raw.decode("utf-8-sig")
    return raw.decode("utf-8")


def _clean_link_target(raw_target: str) -> str:
    target = raw_target.strip()
    if not target:
        return ""
    if target.startswith("<") and ">" in target:
        return target[1 : target.index(">")].strip()
    quote_match = re.match(r'^(.+?)\s+(?:"[^"]*"|\'[^\']*\')\s*$', target)
    if quote_match:
        return quote_match.group(1).strip()
    return target


def extract_markdown_links(markdown_text: str) -> list[str]:
    """Kod blokları ve satır içi kodlar dışındaki Markdown bağlantı hedeflerini çıkarır."""
    normalized = markdown_text.replace("\r\n", "\n").replace("\r", "\n")
    without_fences = FENCED_CODE_RE.sub("", normalized)
    without_inline = INLINE_CODE_RE.sub("", without_fences)
    targets: list[str] = []
    for match in MD_LINK_RE.finditer(without_inline):
        cleaned = _clean_link_target(match.group(1))
        if cleaned:
            targets.append(cleaned)
    return targets


def _find_items_array(
    payload: dict[str, Any],
    candidate_keys: Sequence[str],
) -> tuple[str | None, list[Any] | None]:
    for key in candidate_keys:
        if key in payload:
            val = payload[key]
            return key, val if isinstance(val, list) else None
    return None, None


def _has_any_nonempty(item: dict[str, Any], keys: Sequence[str]) -> bool:
    for key in keys:
        val = item.get(key)
        if val is None:
            continue
        if isinstance(val, str) and val.strip():
            return True
        if isinstance(val, (int, float)):
            return True
        if isinstance(val, list) and any(str(x).strip() for x in val if x is not None):
            return True
    return False


def validate_json_data(root_dir: Path) -> tuple[list[str], dict[str, int]]:
    """data/*.json dosyalarını UTF-8, şema, meta.count ve tekil id açısından doğrular."""
    errors: list[str] = []
    counts: dict[str, int] = {}
    data_dir = root_dir / "data"

    specs: list[dict[str, Any]] = [
        {
            "filename": "beyitler.json",
            "array_keys": ("beyitler", "items", "couplets"),
            "id_keys": ("id",),
            "require_meta_count": True,
            "item_rules": [
                ("kategori", ("category", "kategori", "category_slug")),
                (
                    "metin",
                    (
                        "karahanli",
                        "karahanlica",
                        "karahanli_metin",
                        "text_karahanli",
                        "turkce",
                        "tr",
                        "ingilizce",
                        "en",
                        "english",
                    ),
                ),
            ],
        },
        {
            "filename": "kavramlar.json",
            "array_keys": ("kavramlar", "items", "concepts"),
            "require_meta_count": True,
            "item_rules": [
                ("terim", ("terim", "term", "kavram", "ad")),
                ("turkce anlam", ("turkce", "turkce_anlam", "anlam", "meaning_tr", "gunumuz_turkcesi")),
            ],
        },
        {
            "filename": "bablar.json",
            "array_keys": ("bablar", "items", "chapters"),
            "id_keys": ("id", "bab_no"),
            "require_meta_count": True,
            "item_rules": [
                ("bab_no", ("bab_no", "no", "number")),
                ("baslik", ("baslik", "title", "baslik_tr", "title_tr")),
            ],
        },
        {
            "filename": "karakterler.json",
            "array_keys": ("pillars", "karakterler", "items", "characters"),
            "id_keys": ("id",),
            "require_meta_count": False,
            "item_rules": [
                ("ad", ("ad", "name")),
            ],
        },
        {
            "filename": "munazaralar.json",
            "optional": True,
            "array_keys": ("items", "munazaralar", "debates"),
            "id_keys": ("id",),
            "require_meta_count": True,
            "item_rules": [
                ("baslik", ("title", "baslik")),
                ("diyalog turlari", ("turns",)),
            ],
        },
    ]

    for spec in specs:
        filename = spec["filename"]
        path = data_dir / filename
        if not path.is_file():
            if spec.get("optional"):
                continue
            errors.append(f"[JSON] Eksik veri dosyası: {path}")
            continue

        try:
            raw_text = path.read_text(encoding="utf-8")
            payload = json.loads(raw_text)
        except UnicodeDecodeError as exc:
            errors.append(f"[JSON] {filename} geçerli UTF-8 değil: {exc}")
            continue
        except json.JSONDecodeError as exc:
            errors.append(f"[JSON] {filename} geçersiz JSON sözdizimi: {exc}")
            continue

        if not isinstance(payload, dict):
            errors.append(f"[JSON] {filename} kök nesnesi bir JSON object (dict) olmalıdır.")
            continue

        meta = payload.get("meta")
        if not isinstance(meta, dict):
            errors.append(f"[JSON] {filename} içinde zorunlu 'meta' nesnesi eksik veya geçersiz.")

        array_key, items = _find_items_array(payload, spec["array_keys"])
        if items is None:
            expected_keys = ", ".join(spec["array_keys"])
            errors.append(
                f"[JSON] {filename} içinde geçerli dizi anahtarı ({expected_keys}) bulunamadı."
            )
            continue

        counts[filename] = len(items)

        if isinstance(meta, dict):
            if spec["require_meta_count"]:
                meta_count = meta.get("count")
                if not isinstance(meta_count, int) or isinstance(meta_count, bool):
                    errors.append(f"[JSON] {filename} içinde 'meta.count' tamsayı olmalıdır.")
                elif meta_count != len(items):
                    errors.append(
                        f"[JSON] {filename} tutarsızlığı: meta.count={meta_count}, "
                        f"gerçek {array_key} uzunluğu={len(items)}."
                    )
            elif "count" in meta:
                meta_count = meta.get("count")
                if not isinstance(meta_count, int) or isinstance(meta_count, bool):
                    errors.append(f"[JSON] {filename} içinde 'meta.count' tamsayı olmalıdır.")
                elif meta_count != len(items):
                    errors.append(
                        f"[JSON] {filename} tutarsızlığı: meta.count={meta_count}, "
                        f"gerçek {array_key} uzunluğu={len(items)}."
                    )

        seen_ids: set[str] = set()
        id_keys = spec.get("id_keys", ("id",))
        for idx, item in enumerate(items):
            if not isinstance(item, dict):
                errors.append(f"[JSON] {filename}[{idx}] bir nesne (dict) olmalıdır.")
                continue

            item_id = None
            for id_key in id_keys:
                candidate_id = item.get(id_key)
                if candidate_id is not None and (not isinstance(candidate_id, str) or candidate_id.strip()):
                    item_id = candidate_id
                    break

            if item_id is None:
                id_label = "/".join(id_keys)
                errors.append(f"[JSON] {filename}[{idx}] kaydında zorunlu '{id_label}' alanı eksik.")
            else:
                norm_id = str(item_id).strip()
                if norm_id in seen_ids:
                    errors.append(f"[JSON] {filename} içinde tekrarlanan id: '{norm_id}'.")
                seen_ids.add(norm_id)

            for label, candidate_keys in spec["item_rules"]:
                if not _has_any_nonempty(item, candidate_keys):
                    errors.append(
                        f"[JSON] {filename}[{idx}] (id={item_id!r}) için zorunlu '{label}' alanı eksik/boş."
                    )

    return errors, counts


def _iter_markdown_files(root_dir: Path) -> list[Path]:
    md_files: list[Path] = []
    for path in sorted(root_dir.rglob("*.md")):
        if any(part in SKIP_DIRS for part in path.relative_to(root_dir).parts):
            continue
        md_files.append(path)
    return md_files


def validate_markdown_links(root_dir: Path) -> tuple[list[str], dict[str, int]]:
    """Depodaki tüm .md dosyalarındaki göreli bağlantıları doğrular."""
    errors: list[str] = []
    md_files = _iter_markdown_files(root_dir)
    checked_links = 0

    for md_file in md_files:
        rel_md = md_file.relative_to(root_dir)
        try:
            text = _read_markdown_text(md_file)
        except (UnicodeDecodeError, OSError) as exc:
            errors.append(f"[MD] {rel_md} okunamadı: {exc}")
            continue

        for target in extract_markdown_links(text):
            lower = target.lower()
            if lower.startswith(SKIP_SCHEMES) or target.startswith("#"):
                continue

            path_part = target.split("#", 1)[0].strip()
            if not path_part:
                continue

            checked_links += 1
            decoded_part = urllib.parse.unquote(path_part)
            candidates = [
                md_file.parent / path_part,
                md_file.parent / decoded_part,
                root_dir / path_part.lstrip("/"),
                root_dir / decoded_part.lstrip("/"),
            ]
            if not any(candidate.exists() for candidate in candidates):
                errors.append(
                    f"[MD] Kırık bağlantı ({rel_md}): '{target}' -> '{path_part}' bulunamadı."
                )

    return errors, {"files": len(md_files), "links": checked_links}


def validate_svg_assets(root_dir: Path) -> tuple[list[str], int]:
    """assets/*.svg dosyalarının varlığını ve geçerli XML olduğunu doğrular."""
    errors: list[str] = []
    assets_dir = root_dir / "assets"
    if not assets_dir.is_dir():
        errors.append(f"[SVG] Eksik dizin: {assets_dir}")
        return errors, 0

    svg_files = sorted(assets_dir.glob("*.svg"))
    if not svg_files:
        errors.append(f"[SVG] {assets_dir} içinde hiç .svg dosyası bulunamadı.")
        return errors, 0

    for svg_file in svg_files:
        try:
            tree = ET.parse(svg_file)
            root_tag = tree.getroot().tag
            if not (root_tag == "svg" or root_tag.endswith("}svg")):
                errors.append(
                    f"[SVG] {svg_file.relative_to(root_dir)} kök etiketi <svg> değil: {root_tag}"
                )
        except (ET.ParseError, OSError) as exc:
            errors.append(f"[SVG] {svg_file.relative_to(root_dir)} geçersiz XML: {exc}")

    return errors, len(svg_files)


def validate_web_files(root_dir: Path) -> tuple[list[str], int]:
    """web/index.html, styles.css, app.js ve data-bundle.js dosyalarının varlığını ve doluluğunu doğrular."""
    errors: list[str] = []
    required_files = (
        "web/index.html",
        "web/styles.css",
        "web/app.js",
        "web/data-bundle.js",
    )
    valid_count = 0

    for rel_path in required_files:
        full_path = root_dir / rel_path
        if not full_path.is_file():
            errors.append(f"[WEB] Eksik web dosyası: {rel_path}")
            continue
        try:
            content = full_path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError) as exc:
            errors.append(f"[WEB] {rel_path} UTF-8 olarak okunamadı: {exc}")
            continue

        if not content.strip():
            errors.append(f"[WEB] {rel_path} dosyası boş.")
            continue

        if rel_path == "web/data-bundle.js":
            stripped = content.strip()
            prefix = "window.KUTADGU_DATA = "
            if not stripped.startswith(prefix) or not stripped.endswith(";"):
                errors.append(
                    "[WEB] web/data-bundle.js beklenen 'window.KUTADGU_DATA = {...};' biçiminde değil."
                )
                continue
            try:
                bundle_json = json.loads(stripped[len(prefix) : -1])
                if not isinstance(bundle_json, dict):
                    errors.append("[WEB] web/data-bundle.js kök nesnesi sözlük (object) olmalıdır.")
                    continue
                for required_key in ("beyitler", "kavramlar", "bablar", "karakterler"):
                    if required_key not in bundle_json:
                        errors.append(
                            f"[WEB] web/data-bundle.js içinde zorunlu '{required_key}' anahtarı eksik."
                        )
                if (root_dir / "data" / "munazaralar.json").is_file() and "munazaralar" not in bundle_json:
                    errors.append(
                        "[WEB] data/munazaralar.json mevcut ancak web/data-bundle.js içinde 'munazaralar' anahtarı yok. "
                        "Lütfen 'python tools/build_web_bundle.py' çalıştırın."
                    )
            except json.JSONDecodeError as exc:
                errors.append(f"[WEB] web/data-bundle.js geçersiz JSON gövdesi içeriyor: {exc}")
                continue

        valid_count += 1

    return errors, valid_count


def validate_all(root_dir: Path | None = None) -> dict[str, Any]:
    """Tüm depo doğrulama adımlarını çalıştırır ve yapılandırılmış rapor döner."""
    root = Path(root_dir).resolve() if root_dir is not None else DEFAULT_ROOT

    json_errors, json_counts = validate_json_data(root)
    md_errors, md_stats = validate_markdown_links(root)
    svg_errors, svg_count = validate_svg_assets(root)
    web_errors, web_count = validate_web_files(root)

    all_errors = json_errors + md_errors + svg_errors + web_errors
    return {
        "ok": len(all_errors) == 0,
        "errors": all_errors,
        "summary": {
            "json_counts": json_counts,
            "markdown_files": md_stats["files"],
            "markdown_links_checked": md_stats["links"],
            "svg_files": svg_count,
            "web_files_valid": web_count,
        },
    }


def main(argv: Sequence[str] | None = None, root_dir: Path | None = None) -> int:
    """CLI giriş noktası."""
    _ = argv
    configure_stdio()
    report = validate_all(root_dir=root_dir)
    summary = report["summary"]

    print("=== Kutadgu Bilig Depo Doğrulama Raporu ===")
    print(f"JSON dosyaları        : {summary['json_counts']}")
    print(
        f"Markdown bağlantıları : {summary['markdown_files']} dosya, "
        f"{summary['markdown_links_checked']} göreli link kontrol edildi"
    )
    print(f"SVG varlıkları        : {summary['svg_files']} dosya kontrol edildi")
    print(f"Web dosyaları         : {summary['web_files_valid']}/4 geçerli")

    errors: list[str] = report["errors"]
    if errors:
        print(f"\nTOPLAM {len(errors)} HATA BULUNDU:", file=sys.stderr)
        for idx, err in enumerate(errors, start=1):
            print(f"  {idx}. {err}", file=sys.stderr)
        return 1

    print("\nSONUÇ: Tüm doğrulamalar 0 hata ile başarıyla geçti.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
