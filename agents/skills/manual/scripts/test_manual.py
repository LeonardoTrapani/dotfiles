#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pypandoc-binary==1.17", "typst==0.15.2", "pypdfium2==5.15.2"]
# ///
"""Tests for manual.py, in throwaway folders only: uv run scripts/test_manual.py"""

import hashlib
import os
import re
import struct
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

import pypdfium2 as pdfium

HELPER = Path(__file__).with_name("manual.py")
SKILL = HELPER.parent.parent / "SKILL.md"
MM = 72 / 25.4
LONG = "x" * 120  # a token with nowhere to break

ANSWER = f"""Risposta senza titolo, con “virgolette” — à è ì ò ù € e un <path> nudo.
Note per @types/node, ~/cartella e $5.
- [ ] da fare

| Opzione | Note |
|---|---|
| A | Configurazione e documentazione in una cella che va a capo senza uscire dalla pagina |

| File | Symbol | Flag | Note |
|---|---|---|---|
| `test_manual.py` | `markdown_typst` | `--verbatim-all` | `SUPERNOTE_ROOT` |

| Uno | Due | Tre | Quattro | Cinque | Sei |
|---|---|---|---|---|---|
| l'applicazione | nell’amministrazione | un'architettura | l’amministrazione | dell'implementazione | un’applicazione |
| /Users/qualcuno/Library/CloudStorage/GoogleDrive-x/Supernote/Note | https://example.com/una/url/molto/lunga?x=1 | parolalunghissimasenzaspazi | `{LONG}` | testo | x |

Codice inline `{LONG}` e un path /Users/qualcuno/Library/CloudStorage/GoogleDrive-x/Supernote/Note/Review/file.pdf.

```python
print("una riga di codice abbastanza lunga da dover andare a capo nel margine stretto")
{LONG}
```
"""


def run(*args, stdin=None, env=None):
    return subprocess.run(
        [sys.executable, str(HELPER), *args], input=stdin, text=True, capture_output=True, env=env
    )


def delivered(r) -> Path:
    assert r.returncode == 0, r.stderr
    return Path(r.stdout.strip())


def text_of(pdf: Path) -> str:
    doc = pdfium.PdfDocument(pdf)
    return "\n".join(p.get_textpage().get_text_range() for p in doc).replace("\r\n", "\n")


def squash(s: str) -> str:
    return "".join(s.replace("\u200b", "").split())


def check_pdf(pdf: Path) -> pdfium.PdfDocument:
    """A5, titled, and no text in the writing margin or under the body except the page number."""
    doc = pdfium.PdfDocument(pdf)
    assert doc.get_metadata_dict()["Title"], "missing PDF title"
    for n, page in enumerate(doc, 1):
        w, h = page.get_size()
        assert (round(w), round(h)) == (420, 595), f"not A5: {w}x{h}"
        tp, below = page.get_textpage(), ""
        for i in range(tp.count_chars()):
            char = tp.get_text_range(i, 1)
            if not squash(char):
                continue  # spaces may hang past a wrap point, invisibly
            left, bottom, right, top = tp.get_charbox(i)
            assert right <= w - 42 * MM + 1, f"{pdf.name} p{n}: {char!r} in the writing margin"
            if bottom < 18 * MM - 4:
                below += char
        assert squash(below) == f"{n}/{len(doc)}", f"{pdf.name} p{n}: text over the footer: {below!r}"
    return doc


def tiny_png() -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    head = struct.pack(">IIBBBBB", 1, 1, 8, 0, 0, 0, 0)  # 1x1, 8-bit grey
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", head) + chunk(b"IDAT", zlib.compress(b"\0\0")) + chunk(b"IEND", b"")


def images(pdf: Path) -> int:
    doc = pdfium.PdfDocument(pdf)
    return sum(o.type == pdfium.raw.FPDF_PAGEOBJ_IMAGE for p in doc for o in p.get_objects())


def main():
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        root = tmp / "Supernote"
        (root / "Note").mkdir(parents=True)
        review = root / "Note" / "Review"

        def send(*args, stdin=None):
            return delivered(run("--root", str(root), *args, stdin=stdin))

        # 1. An answer from stdin: every character kept, wide table and long tokens inside the page.
        first = send("--title", "Piano: Drive/Supernote", stdin=ANSWER)
        assert first == review / "Piano Drive Supernote.pdf", first
        check_pdf(first)
        extracted = text_of(first)
        assert "Configurazione" in extracted, "ordinary words should not contain invisible breaks"
        body = squash(extracted)
        for bit in ["virgolette", "àèìòù€", "<path>", "@types/node", "~/cartella", "$5", "andareacapo", LONG]:
            assert squash(bit) in body, bit
        digest = hashlib.sha256(first.read_bytes()).hexdigest()

        # 2. Same title again: a new file, the old one untouched.
        assert send("--title", "Piano: Drive/Supernote", stdin=ANSWER) == review / "Piano Drive Supernote (2).pdf"
        assert hashlib.sha256(first.read_bytes()).hexdigest() == digest

        # 3. SKILL.md sent as itself: named after the file, every line, no phantom last number, two pages.
        pdf = send(str(SKILL), "--verbatim")
        assert pdf.name == "SKILL.md.pdf", pdf
        assert len(check_pdf(pdf)) <= 2, "SKILL.md no longer fits two A5 pages"
        text = text_of(pdf)
        lines = SKILL.read_text().splitlines()
        for line in lines:
            assert squash(line) in squash(text), f"lost line: {line!r}"
        numbers = [int(m) for m in re.findall(r"^(\d+)\b", text, re.M)]
        assert max(numbers) == len(lines), (max(numbers), len(lines))

        # 4. Long verbatim tokens wrap inside the page too.
        raw = tmp / "lungo.txt"
        raw.write_text(f"{LONG}\n/Users/qualcuno/Library/CloudStorage/GoogleDrive-x/Supernote/Note/Review/file.pdf\n")
        check_pdf(send(str(raw), "--verbatim"))

        # 5. A Markdown file with frontmatter, titled from its first heading.
        md = tmp / "nota.md"
        md.write_text("---\nname: prova\n---\n\n# Titolo dal testo\n\nCorpo.\n")
        pdf = send(str(md))
        assert pdf.name == "Titolo dal testo.pdf", pdf
        assert "name: prova" in text_of(pdf)

        # 6. Two horizontal rules are not frontmatter; `% line` is text, not a title block.
        pdf = send(stdin="---\nIntro tra due righe.\n\n---\n\n# Dopo le righe\n")
        assert pdf.name == "Dopo le righe.pdf", pdf
        text = text_of(pdf)
        assert "---" not in text and "Intro tra due righe" in text, text
        assert "% Autore" in text_of(send("--title", "Autore", stdin="% Autore\n\nTesto.\n"))

        # 7. `# comment` inside a code fence is not a title.
        code = tmp / "script.md"
        code.write_text("```bash\n# installa tutto\nmake\n```\n")
        assert send(str(code)).name == "script.md.pdf"
        assert send(stdin="```foo```\n\n# Titolo vero\n").name == "Titolo vero.pdf"
        fenced = "```python\n```not-close\n# commento\n```\n# Titolo\n"
        assert send(stdin=fenced).name == "Titolo.pdf"
        assert send(stdin="```python\n# commento\n```\nTesto dopo il codice\n").name == "Testo dopo il codice.pdf"

        # 8. A 40-row table breaks across pages instead of running over the footer.
        rows = "".join(f"| riga {i} | valore {i} |\n" for i in range(1, 41))
        pdf = send(stdin=f"# Tabella lunga\n\n| Nome | Valore |\n|---|---|\n{rows}")
        assert len(check_pdf(pdf)) >= 2
        assert all(f"riga {i}" in text_of(pdf) for i in range(1, 41))

        # 9. Images, local or remote, are never read or fetched: the whole text goes out --verbatim.
        png = tmp / "foto.png"
        png.write_bytes(tiny_png())
        for pic in [f"![locale]({png})", "![relativa](foto.png)", "![remota](https://example.com/x.png)"]:
            r = run("--root", str(root), stdin=f"# Immagine\n\n{pic}\n")
            pdf = delivered(r)
            assert "--verbatim" in r.stderr, (pic, r.stderr)
            check_pdf(pdf)
            assert images(pdf) == 0, f"embedded {pic}"
            assert squash(pic) in squash(text_of(pdf)), pic

        # 10. Nothing to send: fail and write nothing.
        r = run("--root", str(root), "--title", "Vuoto", stdin=" \n\n")
        assert r.returncode != 0 and not (review / "Vuoto.pdf").exists(), r.stdout

        # 11. A wrong root fails and writes nothing.
        bad = tmp / "NotSupernote"
        bad.mkdir()
        r = run("--root", str(bad), stdin=ANSWER)
        assert r.returncode != 0 and not any(bad.rglob("*")), r.stdout

        # 12. $SUPERNOTE_ROOT is used, and --root wins over it.
        other = tmp / "Altra" / "Supernote"
        (other / "Note").mkdir(parents=True)
        env = os.environ | {"SUPERNOTE_ROOT": str(other)}
        assert delivered(run(stdin="# Env\n", env=env)) == other / "Note" / "Review" / "Env.pdf"
        assert delivered(run("--root", str(root), stdin="# Flag\n", env=env)) == review / "Flag.pdf"

        # 13. Root found under a fake home's Google Drive; never the real one.
        home = tmp / "home"
        drive = home / "Library/CloudStorage/GoogleDrive-x/Il mio Drive/Supernote/Note"
        drive.mkdir(parents=True)
        env = {k: v for k, v in os.environ.items() if k != "SUPERNOTE_ROOT"} | {"HOME": str(home)}
        assert delivered(run(stdin="# Auto\n\nok\n", env=env)) == drive / "Review" / "Auto.pdf"

        # 14. Two candidate roots: stop instead of guessing.
        (home / "Library/CloudStorage/GoogleDrive-y/My Drive/Supernote/Note").mkdir(parents=True)
        r = run(stdin="# Auto\n\nok\n", env=env)
        assert r.returncode != 0 and "--root" in r.stderr, r.stderr

    print("ok: 14 checks passed")


if __name__ == "__main__":
    main()
