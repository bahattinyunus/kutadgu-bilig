#!/usr/bin/env python3
"""Kutadgu Bilig JSON veri dosyalarını web/data-bundle.js altında tek pakette birleştirir."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any, Sequence

DEFAULT_ROOT = Path(__file__).resolve().parent.parent

DATA_FILES = (
    ("beyitler", "beyitler.json"),
    ("kavramlar", "kavramlar.json"),
    ("bablar", "bablar.json"),
    ("karakterler", "karakterler.json"),
)

OPTIONAL_DATA_FILES = (
    ("munazaralar", "munazaralar.json"),
    ("makamlar", "makamlar.json"),
    ("literatur", "literatur.json"),
    ("dunya_arsivi", "dunya_arsivi.json"),
    ("kozmoloji_ve_toplum", "kozmoloji_ve_toplum.json"),
    ("senaryolar", "senaryolar.json"),
    ("karsilastirma", "karsilastirma.json"),
)


def configure_stdio() -> None:
    """Windows konsollarında UTF-8 çıktısını güvenli hâle getirir."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")


def build_bundle(
    root_dir: Path | None = None,
    output_path: Path | None = None,
) -> Path:
    """data/*.json dosyalarını okuyarak web/data-bundle.js dosyasını üretir."""
    root = Path(root_dir).resolve() if root_dir is not None else DEFAULT_ROOT
    data_dir = root / "data"
    out_file = Path(output_path) if output_path is not None else root / "web" / "data-bundle.js"

    missing_files: list[Path] = []
    bundle: dict[str, Any] = {}

    for key, filename in DATA_FILES:
        file_path = data_dir / filename
        if not file_path.is_file():
            missing_files.append(file_path)
            continue
        with file_path.open("r", encoding="utf-8") as fh:
            bundle[key] = json.load(fh)

    if missing_files:
        missing_str = ", ".join(str(p) for p in missing_files)
        raise FileNotFoundError(
            f"Eksik veri dosyaları nedeniyle web paketi oluşturulamadı: {missing_str}"
        )

    for key, filename in OPTIONAL_DATA_FILES:
        file_path = data_dir / filename
        if file_path.is_file():
            with file_path.open("r", encoding="utf-8") as fh:
                bundle[key] = json.load(fh)

    out_file.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(bundle, ensure_ascii=False, indent=None)
    content = f"window.KUTADGU_DATA = {serialized};\n"
    out_file.write_text(content, encoding="utf-8")
    return out_file


def main(argv: Sequence[str] | None = None, root_dir: Path | None = None) -> int:
    """CLI giriş noktası."""
    _ = argv
    configure_stdio()
    try:
        out_file = build_bundle(root_dir=root_dir)
    except FileNotFoundError as exc:
        print(f"HATA: {exc}", file=sys.stderr)
        return 1
    except json.JSONDecodeError as exc:
        print(f"HATA: Geçersiz JSON dosyası: {exc}", file=sys.stderr)
        return 1
    except OSError as exc:
        print(f"HATA: Dosya yazma/okuma hatası: {exc}", file=sys.stderr)
        return 1

    size_bytes = out_file.stat().st_size
    print(f"Web veri paketi başarıyla oluşturuldu: {out_file} ({size_bytes} bayt)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
