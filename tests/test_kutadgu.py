"""Kutadgu Bilig CLI, paketleyici ve doğrulama araçları için birim testleri."""

from __future__ import annotations

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
TOOLS_DIR = REPO_ROOT / "tools"
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import build_web_bundle  # noqa: E402
import fetch_external_data  # noqa: E402
import kutadgu_cli  # noqa: E402
import validate_repo  # noqa: E402


def _create_synthetic_repo(root: Path) -> None:
    """Testler için geçici dizinde eksiksiz, geçerli bir sentetik depo oluşturur."""
    (root / "data").mkdir(parents=True, exist_ok=True)
    (root / "docs").mkdir(parents=True, exist_ok=True)
    (root / "assets").mkdir(parents=True, exist_ok=True)
    (root / "web").mkdir(parents=True, exist_ok=True)

    beyitler_payload = {
        "meta": {"count": 3, "version": "1.0"},
        "beyitler": [
            {
                "id": "kb-152",
                "beyit_no": 152,
                "tur": "beyit",
                "category": "akil-ve-bilgi",
                "category_label": "Akıl ve Bilgi",
                "speaker": "Yusuf Has Hacib",
                "karahanli": "Bilig birle bilnur sa'adet yolı",
                "turkce": "Saadet yolu bilgi ile bilinir.",
                "ingilizce": "The path to happiness is known through knowledge.",
                "yorum": "Epistemolojik temel beyit.",
                "etiketler": ["bilig", "saadet"],
            },
            {
                "id": "kb-2057",
                "beyit_no": "2057",
                "tur": "beyit",
                "category": "devlet-ve-adalet",
                "category_label": "Devlet ve Adalet",
                "speaker": "Kün Togdı",
                "karahanli": "Köni törü birle turur bu ajun",
                "turkce": "Bu dünya doğru kanun ile ayakta durur.",
                "ingilizce": "This world stands firm through just law.",
                "yorum": "Adalet dairesinin merkez ilkesi.",
                "etiketler": ["törü", "adalet"],
            },
            {
                "id": "kb-dortluk-1",
                "beyit_no": "Dörtlük 1",
                "tur": "dortluk",
                "category": "erdem-ve-hayat",
                "category_label": "Erdem ve Hayat",
                "speaker": "Odgurmış",
                "karahanli": "Tiriglik keçer kör bu yel teg yorıp",
                "turkce": "Ömür rüzgâr gibi akıp geçer.",
                "ingilizce": "Life passes swiftly like the wind.",
                "yorum": "Fani dünya üzerine dörtlük.",
                "etiketler": ["zaman", "akıbet"],
            },
        ],
    }

    kavramlar_payload = {
        "meta": {"count": 2},
        "kavramlar": [
            {
                "id": "kut",
                "terim": "Kut",
                "varyantlar": ["Kutadmak", "Kıv"],
                "turkce": "Saadet, devlet ikbali, siyasi meşruiyet",
                "ingilizce": "Fortune, royal charisma, bliss",
                "baglam": "Ay Toldı tarafından temsil edilir.",
            },
            {
                "id": "ilig",
                "terim": "İlig",
                "varyantlar": ["Elig"],
                "turkce": "Hükümdar, kral",
                "ingilizce": "Sovereign, king",
                "baglam": "Kün Togdı'nın unvanıdır.",
            },
        ],
    }

    bablar_payload = {
        "meta": {"count": 2},
        "bablar": [
            {
                "id": "bab-01",
                "bab_no": 1,
                "baslik": "Tanrı'ya Hamd ve Övgü",
                "baslik_en": "Praise of God",
                "beyit_araligi": "1-33",
                "ozet": "Eserin açılış bölümü.",
            },
            {
                "id": "bab-ek-1",
                "bab_no": "Ek-1",
                "baslik": "Gençliğe Ağıt",
                "baslik_en": "Lament for Youth",
                "beyit_araligi": "6521-6564",
                "ozet": "Yaşlılık ve geçen ömür üzerine ağıt.",
            },
        ],
    }

    karakterler_payload = {
        "meta": {"count": 4},
        "karakterler": [
            {"id": "kun-togdi", "ad": "Kün Togdı", "sembol": "Adalet ve Törü"},
            {"id": "ay-toldi", "ad": "Ay Toldı", "sembol": "Kut ve İkbal"},
            {"id": "ogdulmis", "ad": "Ögdülmiş", "sembol": "Akıl ve Bilgi"},
            {"id": "odgurmis", "ad": "Odgurmış", "sembol": "Akıbet ve Kanaat"},
        ],
    }

    (root / "data" / "beyitler.json").write_text(
        json.dumps(beyitler_payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (root / "data" / "kavramlar.json").write_text(
        json.dumps(kavramlar_payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (root / "data" / "bablar.json").write_text(
        json.dumps(bablar_payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (root / "data" / "karakterler.json").write_text(
        json.dumps(karakterler_payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    (root / "README.md").write_text(
        "# Test Repo\n"
        "[Giriş](docs/giris.md#baslik)\n"
        "[Dış](https://example.com)\n"
        "[Çapa](#bolum)\n"
        "```md\n[Örnek Kırık](olmayan.md)\n```\n",
        encoding="utf-8",
    )
    (root / "docs" / "giris.md").write_text(
        "# Giriş\n[Ana Sayfa](../README.md)\n",
        encoding="utf-8",
    )
    (root / "assets" / "sema.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>\n',
        encoding="utf-8",
    )
    (root / "web" / "index.html").write_text("<!doctype html><html></html>\n", encoding="utf-8")
    (root / "web" / "styles.css").write_text("body { margin: 0; }\n", encoding="utf-8")
    (root / "web" / "app.js").write_text("console.log('ok');\n", encoding="utf-8")
    build_web_bundle.build_bundle(root_dir=root)


class TestKutadguCLI(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        _create_synthetic_repo(self.root)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_load_json_and_search_couplets(self) -> None:
        data = kutadgu_cli.load_json(self.root / "data" / "beyitler.json")
        couplets = data["beyitler"]

        # Karahanlıca, Türkçe, İngilizce, etiket, yorum, beyit_no üzerinden arama
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "sa'adet")), 1)
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "doğru kanun")), 1)
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "swiftly")), 1)
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "törü")), 1)
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "Epistemolojik")), 1)
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "2057")), 1)
        self.assertEqual(len(kutadgu_cli.search_couplets(couplets, "a", limit=2)), 2)

    def test_find_concept(self) -> None:
        data = kutadgu_cli.load_json(self.root / "data" / "kavramlar.json")
        self.assertEqual(kutadgu_cli.find_concept(data, "Kut")[0]["id"], "kut")
        self.assertEqual(kutadgu_cli.find_concept(data, "Kıv")[0]["id"], "kut")
        self.assertEqual(kutadgu_cli.find_concept(data, "meşruiyet")[0]["id"], "kut")
        self.assertEqual(kutadgu_cli.find_concept(data, "ilig")[0]["id"], "ilig")

    def test_find_bab(self) -> None:
        data = kutadgu_cli.load_json(self.root / "data" / "bablar.json")
        self.assertEqual(kutadgu_cli.find_bab(data, "1")[0]["id"], "bab-01")
        self.assertEqual(kutadgu_cli.find_bab(data, "ek-1")[0]["id"], "bab-ek-1")
        self.assertEqual(kutadgu_cli.find_bab(data, "Ağıt")[0]["id"], "bab-ek-1")

    def test_get_stats(self) -> None:
        stats = kutadgu_cli.get_stats(self.root)
        self.assertEqual(stats["total_couplet_entries"], 3)
        self.assertEqual(stats["beyit_count"], 2)
        self.assertEqual(stats["dortluk_count"], 1)
        self.assertEqual(stats["kavram_count"], 2)
        self.assertEqual(stats["bab_count"], 2)
        self.assertEqual(stats["karakter_count"], 4)
        self.assertEqual(stats["categories"]["akil-ve-bilgi"], 1)

    def test_cli_main_commands(self) -> None:
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc_stats = kutadgu_cli.main(["stats"], root_dir=self.root)
        self.assertEqual(rc_stats, 0)
        self.assertIn("Beyit Sayısı", buf.getvalue())
        self.assertIn("Dörtlük Sayısı : 1", buf.getvalue())

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc_cats = kutadgu_cli.main(["list-categories"], root_dir=self.root)
        self.assertEqual(rc_cats, 0)
        self.assertIn("akil-ve-bilgi", buf.getvalue())

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc_rand = kutadgu_cli.main(
                ["random", "--category", "akil-ve-bilgi", "--speaker", "Yusuf", "--lang", "tr"],
                root_dir=self.root,
            )
        self.assertEqual(rc_rand, 0)
        self.assertIn("Saadet yolu bilgi ile bilinir", buf.getvalue())
        self.assertNotIn("The path to happiness", buf.getvalue())

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc_search = kutadgu_cli.main(["search", "2057"], root_dir=self.root)
        self.assertEqual(rc_search, 0)
        self.assertIn("Kün Togdı", buf.getvalue())

        # daily (deterministik) ve --json
        buf1 = io.StringIO()
        with contextlib.redirect_stdout(buf1):
            rc_d1 = kutadgu_cli.main(["daily", "--date", "2026-12-13", "--json"], root_dir=self.root)
        buf2 = io.StringIO()
        with contextlib.redirect_stdout(buf2):
            rc_d2 = kutadgu_cli.main(["daily", "--date", "2026-12-13", "--json"], root_dir=self.root)
        self.assertEqual(rc_d1, 0)
        self.assertEqual(rc_d2, 0)
        self.assertEqual(buf1.getvalue(), buf2.getvalue())
        self.assertIn("id", json.loads(buf1.getvalue()))

        # aruz çözümleyici
        buf_aruz = io.StringIO()
        with contextlib.redirect_stdout(buf_aruz):
            rc_aruz = kutadgu_cli.main(
                ["aruz", "Bilig birle tengizke kirmek kerek", "--json"],
                root_dir=self.root,
            )
        self.assertEqual(rc_aruz, 0)
        aruz_res = json.loads(buf_aruz.getvalue())
        self.assertEqual(aruz_res["syllable_count"], 11)
        self.assertGreaterEqual(aruz_res["match_score"], 70.0)

        # export (markdown, csv, json)
        export_md = self.root / "out.md"
        buf_exp = io.StringIO()
        with contextlib.redirect_stdout(buf_exp):
            rc_exp = kutadgu_cli.main(
                ["export", "--dataset", "beyitler", "--query", "2057", "--format", "markdown", "--output", str(export_md)],
                root_dir=self.root,
            )
        self.assertEqual(rc_exp, 0)
        self.assertTrue(export_md.is_file())
        self.assertIn("Beyit 2057", export_md.read_text(encoding="utf-8"))

        buf_csv = io.StringIO()
        with contextlib.redirect_stdout(buf_csv):
            rc_csv = kutadgu_cli.main(
                ["export", "--dataset", "kavramlar", "--format", "csv"],
                root_dir=self.root,
            )
        self.assertEqual(rc_csv, 0)
        self.assertIn("id,term,turkce", buf_csv.getvalue())

        # export (bablar)
        buf_bab_csv = io.StringIO()
        with contextlib.redirect_stdout(buf_bab_csv):
            rc_bab = kutadgu_cli.main(
                ["export", "--dataset", "bablar", "--format", "csv"],
                root_dir=self.root,
            )
        self.assertEqual(rc_bab, 0)
        self.assertIn("bab_no,act_id,title", buf_bab_csv.getvalue())

        # çok satırlı aruz (imale/zihaf tanısı dahil)
        buf_aruz_multi = io.StringIO()
        with contextlib.redirect_stdout(buf_aruz_multi):
            rc_am = kutadgu_cli.main(
                ["aruz", "Bilig birle tengizke kirmek kerek / İlig tutguka köp er at sü kerek", "--json"],
                root_dir=self.root,
            )
        self.assertEqual(rc_am, 0)
        am_res = json.loads(buf_aruz_multi.getvalue())
        self.assertEqual(am_res["line_count"], 2)
        self.assertIn("diagnostics", am_res["lines"][0])
        self.assertIn("average_score", am_res)

        # konkordans
        buf_conc = io.StringIO()
        with contextlib.redirect_stdout(buf_conc):
            rc_conc = kutadgu_cli.main(["concordance", "--top", "5", "--json"], root_dir=self.root)
        self.assertEqual(rc_conc, 0)
        conc_rows = json.loads(buf_conc.getvalue())
        self.assertTrue(len(conc_rows) > 0)
        self.assertIn("word", conc_rows[0])

    def test_office_and_quiz_commands(self) -> None:
        mak_payload = {
            "meta": {"count": 4, "version": "1.0.0"},
            "wings": [{"id": "egemenlik-ve-icra", "label": "Egemenlik ve İcra"}],
            "items": [
                {
                    "id": "mak-01",
                    "order": 1,
                    "title": "Hükümdar",
                    "karahanlica": "İlig",
                    "wing": "egemenlik-ve-icra",
                    "wing_label": "Egemenlik ve İcra",
                    "bab": 1,
                    "related_pillar": "Kün Togdı",
                    "role_summary": "Adaleti tesis eder.",
                    "liyakat_sartlari": ["Akıl", "Adalet"],
                },
                {
                    "id": "mak-02",
                    "order": 2,
                    "title": "Vezir",
                    "karahanlica": "Buyruk",
                    "wing": "egemenlik-ve-icra",
                    "wing_label": "Egemenlik ve İcra",
                    "bab": 1,
                    "related_pillar": "Ögdülmiş",
                    "role_summary": "İcrayı yönetir.",
                    "liyakat_sartlari": ["Bilgi", "Ketumiyet"],
                },
                {
                    "id": "mak-03",
                    "order": 3,
                    "title": "Hazinedar",
                    "karahanlica": "Agıcı",
                    "wing": "hazine-ve-saray",
                    "wing_label": "Hazine ve Saray",
                    "bab": 1,
                    "related_pillar": "Ay Toldı",
                    "role_summary": "Mali disiplini sağlar.",
                    "liyakat_sartlari": ["Dürüstlük", "Hesap"],
                },
                {
                    "id": "mak-04",
                    "order": 4,
                    "title": "Elçi",
                    "karahanlica": "Yalavaç",
                    "wing": "kalem-ve-diplomasi",
                    "wing_label": "Kalem ve Diplomasi",
                    "bab": 1,
                    "related_pillar": "Ögdülmiş",
                    "role_summary": "Dış temsil yürütür.",
                    "liyakat_sartlari": ["Hitabet", "Dil"],
                },
            ],
            "red_lines": [{"id": "rl-1", "term": "İçki", "karahanlica": "Bor", "risk": "Akıl perdelenir."}],
            "social_contract": {
                "bab": 38,
                "title": "Toplumsal Sözleşme",
                "halkin_haklari": [{"title": "Sağlam Para", "detail": "Arıg gümüş."}],
                "beyin_haklari": [{"title": "Vergi", "detail": "Ortak hizmet."}],
            },
        }
        (self.root / "data" / "makamlar.json").write_text(
            json.dumps(mak_payload, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        build_web_bundle.build_bundle(root_dir=self.root)

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc = kutadgu_cli.main(["office", "agıcı", "--json"], root_dir=self.root)
        self.assertEqual(rc, 0)
        self.assertEqual(json.loads(buf.getvalue())[0]["id"], "mak-03")

        buf_w = io.StringIO()
        with contextlib.redirect_stdout(buf_w):
            rc_w = kutadgu_cli.main(["office", "--wing", "egemenlik-ve-icra", "--json"], root_dir=self.root)
        self.assertEqual(rc_w, 0)
        self.assertEqual(len(json.loads(buf_w.getvalue())), 2)

        buf_rl = io.StringIO()
        with contextlib.redirect_stdout(buf_rl):
            rc_rl = kutadgu_cli.main(["office", "--red-lines"], root_dir=self.root)
        self.assertEqual(rc_rl, 0)
        self.assertIn("Bor", buf_rl.getvalue())

        buf_sc = io.StringIO()
        with contextlib.redirect_stdout(buf_sc):
            rc_sc = kutadgu_cli.main(["office", "--contract"], root_dir=self.root)
        self.assertEqual(rc_sc, 0)
        self.assertIn("Sağlam Para", buf_sc.getvalue())

        buf_exp = io.StringIO()
        with contextlib.redirect_stdout(buf_exp):
            rc_exp = kutadgu_cli.main(["export", "--dataset", "makamlar", "--format", "csv"], root_dir=self.root)
        self.assertEqual(rc_exp, 0)
        self.assertIn("Agıcı", buf_exp.getvalue())

        # deterministik quiz
        q1 = io.StringIO()
        q2 = io.StringIO()
        with contextlib.redirect_stdout(q1):
            rc_q1 = kutadgu_cli.main(["quiz", "--count", "3", "--seed", "42", "--json"], root_dir=self.root)
        with contextlib.redirect_stdout(q2):
            rc_q2 = kutadgu_cli.main(["quiz", "--count", "3", "--seed", "42", "--json"], root_dir=self.root)
        self.assertEqual(rc_q1, 0)
        self.assertEqual(rc_q2, 0)
        self.assertEqual(q1.getvalue(), q2.getvalue())
        self.assertEqual(len(json.loads(q1.getvalue())), 3)

        report = validate_repo.validate_all(self.root)
        self.assertTrue(report["ok"], msg=f"Beklenmeyen hatalar: {report['errors']}")

    def test_debate_command_with_munazaralar(self) -> None:
        mun_payload = {
            "meta": {"count": 1, "version": "1.0.0"},
            "items": [
                {
                    "id": "mun-01",
                    "scene_no": 1,
                    "title": "Kün Togdı ve Ay Toldı",
                    "subtitle": "Top ve Taht",
                    "bab_range": "Bab 15-18",
                    "participants": ["Kün Togdı", "Ay Toldı"],
                    "concepts": ["Törü", "Kut"],
                    "setting": "İlk karşılaşma.",
                    "turns": [
                        {
                            "turn_no": 1,
                            "speaker": "Kün Togdı",
                            "karahanlica": "Neçük top üze sen olturdunğ körüp",
                            "turkce": "Neden top üzerine oturdun?",
                        }
                    ],
                    "synthesis": "Adalet ve talih dengesi.",
                }
            ],
        }
        (self.root / "data" / "munazaralar.json").write_text(
            json.dumps(mun_payload, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        build_web_bundle.build_bundle(root_dir=self.root)

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc = kutadgu_cli.main(["debate", "1"], root_dir=self.root)
        self.assertEqual(rc, 0)
        self.assertIn("Kün Togdı ve Ay Toldı", buf.getvalue())
        self.assertIn("Adalet ve talih dengesi.", buf.getvalue())

        report = validate_repo.validate_all(self.root)
        self.assertTrue(report["ok"], msg=f"Beklenmeyen hatalar: {report['errors']}")


class TestBuildWebBundle(unittest.TestCase):
    def test_build_bundle_success_and_missing_error(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _create_synthetic_repo(root)
            bundle_path = root / "web" / "data-bundle.js"
            bundle_path.unlink()

            out = build_web_bundle.build_bundle(root_dir=root)
            self.assertEqual(out, bundle_path)
            content = out.read_text(encoding="utf-8")
            self.assertTrue(content.startswith("window.KUTADGU_DATA = "))
            self.assertTrue(content.endswith(";\n"))
            self.assertIn("Saadet yolu bilgi ile bilinir", content)

            payload = json.loads(content.removeprefix("window.KUTADGU_DATA = ").removesuffix(";\n"))
            self.assertEqual(set(payload.keys()), {"beyitler", "kavramlar", "bablar", "karakterler"})

        with tempfile.TemporaryDirectory() as empty_tmp:
            empty_root = Path(empty_tmp)
            with self.assertRaises(FileNotFoundError):
                build_web_bundle.build_bundle(root_dir=empty_root)
            err_buf = io.StringIO()
            with contextlib.redirect_stderr(err_buf):
                rc = build_web_bundle.main(root_dir=empty_root)
            self.assertEqual(rc, 1)
            self.assertIn("HATA", err_buf.getvalue())


class TestValidateRepo(unittest.TestCase):
    def test_extract_markdown_links_skips_code(self) -> None:
        sample = (
            "Metin [Geçerli](docs/a.md#sec) ve `[Satır İçi](sahte.md)`\n"
            "```markdown\n[Kod Bloğu](sahte2.md)\n```\n"
            "[Dış](https://example.org)\n"
        )
        links = validate_repo.extract_markdown_links(sample)
        self.assertEqual(links, ["docs/a.md#sec", "https://example.org"])

    def test_validate_all_passes_on_valid_repo(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _create_synthetic_repo(root)
            report = validate_repo.validate_all(root)
            self.assertTrue(report["ok"], msg=f"Beklenmeyen hatalar: {report['errors']}")
            self.assertEqual(report["errors"], [])

    def test_validate_detects_broken_link_count_mismatch_bad_svg_and_empty_web(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _create_synthetic_repo(root)

            # 1. Kırık markdown linki
            (root / "docs" / "kirik.md").write_text(
                "[Eksik](olmayan-dosya.md#bolum)\n", encoding="utf-8"
            )
            # 2. meta.count uyuşmazlığı ve tekrarlanan id
            bad_bablar = {
                "meta": {"count": 99},
                "bablar": [
                    {"id": "dup", "bab_no": 1, "baslik": "A"},
                    {"id": "dup", "bab_no": 2, "baslik": "B"},
                ],
            }
            (root / "data" / "bablar.json").write_text(
                json.dumps(bad_bablar, ensure_ascii=False), encoding="utf-8"
            )
            # 3. Bozuk SVG
            (root / "assets" / "bozuk.svg").write_text("<svg><unclosed></svg>", encoding="utf-8")
            # 4. Boş web dosyası
            (root / "web" / "styles.css").write_text("   \n", encoding="utf-8")

            report = validate_repo.validate_all(root)
            self.assertFalse(report["ok"])
            joined = "\n".join(report["errors"])
            self.assertIn("Kırık bağlantı", joined)
            self.assertIn("meta.count=99", joined)
            self.assertIn("tekrarlanan id: 'dup'", joined)
            self.assertIn("geçersiz XML", joined)
            self.assertIn("styles.css dosyası boş", joined)

    def test_validate_detects_stale_bundle_and_bad_cross_ref(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _create_synthetic_repo(root)

            # Beyit kaydına geçersiz bab referansı ekle ve bundle'ı yenilemeden bırak
            beyit_path = root / "data" / "beyitler.json"
            payload = json.loads(beyit_path.read_text(encoding="utf-8"))
            payload["beyitler"].append(
                {
                    "id": "kb-bad",
                    "beyit_no": 9999,
                    "bab": 999,
                    "category": "akil-ve-bilgi",
                    "turkce": "Geçersiz bab testi.",
                }
            )
            payload["meta"]["count"] = len(payload["beyitler"])
            beyit_path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")

            report = validate_repo.validate_all(root)
            self.assertFalse(report["ok"])
            joined = "\n".join(report["errors"])
            self.assertIn("Bayat paket", joined)
            self.assertIn("geçersiz bab referansı: 999", joined)


class TestFetchExternalData(unittest.TestCase):
    def test_relevance_filter_and_deduplication(self) -> None:
        self.assertTrue(fetch_external_data.is_relevant_work("Kutadgu Bilig Dizini Üzerine"))
        self.assertTrue(fetch_external_data.is_relevant_work("Wisdom of Royal Glory", authors=["Yusuf Khass Hajib"]))
        self.assertFalse(fetch_external_data.is_relevant_work("Antedon mediterranea sea lily taxonomy"))

        raw = [
            {
                "source": "openlibrary",
                "title": "Kutadgu Bilig: Metin ve Çeviri",
                "authors": ["Reşit Rahmeti Arat"],
                "year": 1947,
                "type": "book",
                "venue": "",
                "publisher": "TDK",
                "doi": "",
                "url": "https://openlibrary.org/works/OL1W",
                "citations": 0,
                "downloads": 0,
                "language": "tur",
                "identifiers": ["OL:OL1W"],
            },
            {
                "source": "crossref",
                "title": "Kutadgu Bilig: Metin ve Çeviri",
                "authors": ["Reşit Rahmeti Arat"],
                "year": 1947,
                "type": "book",
                "venue": "TDK Yayınları",
                "publisher": "TDK",
                "doi": "10.1234/kb-1947",
                "url": "https://doi.org/10.1234/kb-1947",
                "citations": 15,
                "downloads": 0,
                "language": "tr",
                "identifiers": ["DOI:10.1234/kb-1947"],
            },
        ]
        deduped = fetch_external_data.deduplicate_literature(raw)
        self.assertEqual(len(deduped), 1)
        self.assertEqual(deduped[0]["id"], "lit-001")
        self.assertEqual(deduped[0]["source"], "crossref")
        self.assertEqual(deduped[0]["citations"], 15)
        self.assertIn("OL:OL1W", deduped[0]["identifiers"])


class TestRealRepositoryIntegration(unittest.TestCase):
    def test_full_repo_when_data_and_web_exist(self) -> None:
        required = [
            REPO_ROOT / "data" / "beyitler.json",
            REPO_ROOT / "data" / "kavramlar.json",
            REPO_ROOT / "data" / "bablar.json",
            REPO_ROOT / "data" / "karakterler.json",
            REPO_ROOT / "data" / "makamlar.json",
            REPO_ROOT / "data" / "literatur.json",
            REPO_ROOT / "data" / "dunya_arsivi.json",
            REPO_ROOT / "data" / "kozmoloji_ve_toplum.json",
            REPO_ROOT / "data" / "senaryolar.json",
            REPO_ROOT / "data" / "karsilastirma.json",
            REPO_ROOT / "docs" / "15-ekonomi-maliye-ve-toplumsal-sozlesme.md",
            REPO_ROOT / "docs" / "16-nushalar-kuresel-literatur-ve-dijital-beseri-bilimler.md",
            REPO_ROOT / "docs" / "17-hukuk-felsefesi-yargi-etigi-ve-kurumsal-denetim.md",
            REPO_ROOT / "docs" / "18-estetik-metafor-evreni-ve-medeniyet-sentezi.md",
            REPO_ROOT / "assets" / "nushalar-ve-kozmoloji.svg",
            REPO_ROOT / "assets" / "hukuk-ve-karar-mimarisi.svg",
            REPO_ROOT / "assets" / "medeniyetler-ve-metafor-evreni.svg",
            REPO_ROOT / "assets" / "images" / "ay-toldi-dolunay-kure.png",
            REPO_ROOT / "assets" / "images" / "ogdulmis-odgurmis-munazara.png",
            REPO_ROOT / "assets" / "images" / "odgurmis-elli-basamakli-ruya.png",
            REPO_ROOT / "assets" / "images" / "yeti-kok-kozmoloji-usturlab.png",
            REPO_ROOT / "web" / "index.html",
            REPO_ROOT / "web" / "styles.css",
            REPO_ROOT / "web" / "app.js",
            REPO_ROOT / "web" / "data-bundle.js",
        ]
        if not all(p.is_file() for p in required):
            self.skipTest("Paralel ajanların üreteceği data/web dosyaları henüz tamamlanmadı.")

        report = validate_repo.validate_all(REPO_ROOT)
        self.assertTrue(report["ok"], msg=f"Depo doğrulama hataları: {report['errors']}")
        self.assertGreaterEqual(report["summary"]["svg_files"], 9)
        self.assertGreaterEqual(report["summary"]["png_files"], 8)

        stats = kutadgu_cli.get_stats(REPO_ROOT)
        self.assertGreaterEqual(stats["total_couplet_entries"], 315)
        self.assertGreaterEqual(stats["kavram_count"], 140)
        self.assertGreater(stats["bab_count"], 0)
        self.assertGreater(stats["karakter_count"], 0)
        self.assertGreaterEqual(stats["munazara_count"], 10)
        self.assertEqual(stats["makam_count"], 12)
        self.assertGreaterEqual(stats["literatur_count"], 100)
        self.assertEqual(stats["nusha_count"], 3)
        self.assertEqual(stats["toplum_sinifi_count"], 11)
        self.assertEqual(stats["senaryo_count"], 12)
        self.assertEqual(stats["thinker_count"], 10)
        self.assertGreaterEqual(stats["concept_link_count"], 24)
        self.assertGreaterEqual(stats["png_count"], 8)

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc_lit = kutadgu_cli.main(["literature", "Kutadgu", "--limit", "3"], root_dir=REPO_ROOT)
        self.assertEqual(rc_lit, 0)
        self.assertIn("Kutadgu", buf.getvalue())

        buf_ms = io.StringIO()
        with contextlib.redirect_stdout(buf_ms):
            rc_ms = kutadgu_cli.main(["manuscripts", "--languages"], root_dir=REPO_ROOT)
        self.assertEqual(rc_ms, 0)
        self.assertIn("Qutadg", buf_ms.getvalue())

        buf_koz = io.StringIO()
        with contextlib.redirect_stdout(buf_koz):
            rc_koz = kutadgu_cli.main(["cosmology", "--section", "planets"], root_dir=REPO_ROOT)
        self.assertEqual(rc_koz, 0)
        self.assertIn("Sekentir", buf_koz.getvalue())

        buf_sc = io.StringIO()
        with contextlib.redirect_stdout(buf_sc):
            rc_sc = kutadgu_cli.main(["scenario", "sikke", "--json"], root_dir=REPO_ROOT)
        self.assertEqual(rc_sc, 0)
        sc_rows = json.loads(buf_sc.getvalue())
        self.assertGreaterEqual(len(sc_rows), 1)
        self.assertEqual(sc_rows[0]["id"], "sen-02")

        buf_sc_exp = io.StringIO()
        with contextlib.redirect_stdout(buf_sc_exp):
            rc_sc_exp = kutadgu_cli.main(
                ["export", "--dataset", "senaryolar", "--format", "csv", "--limit", "2"],
                root_dir=REPO_ROOT,
            )
        self.assertEqual(rc_sc_exp, 0)
        self.assertIn("id,order,title,category", buf_sc_exp.getvalue())

        buf_cmp = io.StringIO()
        with contextlib.redirect_stdout(buf_cmp):
            rc_cmp = kutadgu_cli.main(["compare", "machiavelli"], root_dir=REPO_ROOT)
        self.assertEqual(rc_cmp, 0)
        self.assertIn("Machiavelli", buf_cmp.getvalue())

        buf_graph = io.StringIO()
        with contextlib.redirect_stdout(buf_graph):
            rc_graph = kutadgu_cli.main(["compare", "--graph", "--json"], root_dir=REPO_ROOT)
        self.assertEqual(rc_graph, 0)
        g_payload = json.loads(buf_graph.getvalue())
        self.assertEqual(len(g_payload["concept_nodes"]), 16)
        self.assertEqual(len(g_payload["concept_links"]), 24)


class TestKarsilastirmaAndPngValidation(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        _create_synthetic_repo(self.root)
        cmp_payload = {
            "meta": {"count": 2, "version": "1.0.0"},
            "axes": [
                {"id": "hukuk", "label": "Hukuk", "short_label": "Hukuk"},
                {"id": "ahlak", "label": "Ahlak", "short_label": "Ahlak"},
                {"id": "realizm", "label": "Realizm", "short_label": "Realizm"},
            ],
            "thinkers": [
                {
                    "id": "yusuf",
                    "name": "Yusuf Has Hacib",
                    "work": "Kutadgu Bilig",
                    "year": "1069",
                    "era": "11. yy",
                    "tradition": "Türk-İslam",
                    "region": "Balasagun",
                    "is_reference": True,
                    "core_ideal": "Adalet",
                    "kutadgu_parallels": ["Ortak"],
                    "kutadgu_contrasts": ["Yok"],
                    "related_babs": [1],
                    "scores": {"hukuk": 96, "ahlak": 94, "realizm": 88},
                },
                {
                    "id": "mach",
                    "name": "Machiavelli",
                    "work": "Prens",
                    "year": "1513",
                    "era": "Rönesans",
                    "tradition": "Realpolitik",
                    "region": "Floransa",
                    "is_reference": False,
                    "core_ideal": "İktidar",
                    "kutadgu_parallels": ["Talih yönetimi"],
                    "kutadgu_contrasts": ["Ahlak ayrılığı"],
                    "related_babs": [1],
                    "scores": {"hukuk": 50, "ahlak": 34, "realizm": 99},
                },
            ],
            "concept_nodes": [
                {"id": "toru", "label": "Törü", "turkce": "Kanun", "group": "hukuk", "x": 100, "y": 100},
                {"id": "kut", "label": "Kut", "turkce": "Talih", "group": "hukuk", "x": 200, "y": 100},
            ],
            "concept_links": [
                {"id": "l1", "source": "toru", "target": "kut", "relation": "kosuludur", "label": "korur", "note": "test"}
            ],
        }
        (self.root / "data" / "karsilastirma.json").write_text(
            json.dumps(cmp_payload, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        (self.root / "assets" / "images").mkdir(parents=True, exist_ok=True)
        (self.root / "assets" / "images" / "valid.png").write_bytes(b"\x89PNG\r\n\x1a\n" + b"\x00" * 16)
        build_web_bundle.build_bundle(root_dir=self.root)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_valid_karsilastirma_and_cli_compare(self) -> None:
        rep = validate_repo.validate_all(self.root)
        self.assertTrue(rep["ok"], msg=f"Hatalar: {rep['errors']}")
        self.assertEqual(rep["summary"]["png_files"], 1)

        buf_list = io.StringIO()
        with contextlib.redirect_stdout(buf_list):
            rc = kutadgu_cli.main(["compare", "--list"], root_dir=self.root)
        self.assertEqual(rc, 0)
        self.assertIn("Machiavelli", buf_list.getvalue())

        buf_exp = io.StringIO()
        with contextlib.redirect_stdout(buf_exp):
            rc_exp = kutadgu_cli.main(
                ["export", "--dataset", "karsilastirma", "--format", "csv"],
                root_dir=self.root,
            )
        self.assertEqual(rc_exp, 0)
        self.assertIn("id,name,work,year", buf_exp.getvalue())

    def test_detects_bad_score_broken_link_bad_bab_and_bad_png(self) -> None:
        path = self.root / "data" / "karsilastirma.json"
        payload = json.loads(path.read_text(encoding="utf-8"))
        payload["thinkers"][1]["scores"]["hukuk"] = 150
        payload["thinkers"][1]["related_babs"] = [999]
        payload["concept_links"][0]["target"] = "olmayan-dugum"
        path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        (self.root / "assets" / "images" / "corrupt.png").write_bytes(b"NOTAPNG!")

        rep = validate_repo.validate_all(self.root)
        self.assertFalse(rep["ok"])
        joined = "\n".join(rep["errors"])
        self.assertIn("150", joined)
        self.assertIn("999", joined)
        self.assertIn("olmayan-dugum", joined)
        self.assertIn("corrupt.png", joined)


if __name__ == "__main__":
    unittest.main()
