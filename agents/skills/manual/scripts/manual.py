#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pypandoc-binary==1.17", "typst==0.15.2"]
# ///
"""Turn a text into an e-ink PDF with room to write and drop it in Supernote's Note/Review.

    manual.py [SOURCE|-] [--title TITLE] [--verbatim] [--root SUPERNOTE_ROOT]

SOURCE is a file or `-` for stdin. Markdown is typeset; --verbatim keeps every
character as written, with line numbers. The root is --root, else $SUPERNOTE_ROOT,
else the only Google Drive folder matching */Supernote on this Mac. Never overwrites:
a taken name gets " (2)", " (3)"... Prints the path of the delivered PDF.
"""

from __future__ import annotations

import argparse
import os
import re
import sys
import tempfile
from pathlib import Path

PREAMBLE = r"""
#let title = sys.inputs.title
#set document(title: title)
#set page(
  paper: "a5",
  margin: (left: 13mm, right: 42mm, top: 17mm, bottom: 18mm),
  header: context if counter(page).get().first() > 1 {
    set text(7.5pt, fill: luma(90))
    title
  },
  footer: context {
    set text(7.5pt, fill: luma(90))
    h(1fr)
    counter(page).display("1 / 1", both: true)
  },
)
#set text(font: ("Libertinus Serif", "DejaVu Sans Mono"), size: 11pt, lang: "it", fill: black)
#set par(leading: 0.72em, spacing: 1.05em)
#set heading(numbering: none)
#show heading: set block(above: 1.3em, below: 0.7em)
#show heading.where(level: 1): set text(15pt)
#show heading.where(level: 2): set text(13pt)
#set raw(theme: none)
#show raw: set text(font: "DejaVu Sans Mono", size: 8.5pt)
#show raw.where(block: true): block.with(width: 100%, inset: 5pt, stroke: (left: 1.5pt + luma(140)))
#set table(inset: 3.5pt, stroke: 0.5pt + luma(90))
#let wrap-token(it) = it.text.clusters().join("\u{200B}")
#show regex("[^\\s\u{200B}]{24,}"): wrap-token
#show table: it => {
  set text(size: 8.5pt, hyphenate: true)
  // Keep Italian hyphenation for prose. Allow technical tokens to wrap in narrow cells.
  let token = regex("[^\\s\u{200B}]{7,}")
  show raw: code => {
    show token: wrap-token
    code
  }
  // Give the Italian hyphenator a fresh word after an apostrophe.
  show regex("['\u{2019}]"): a => [#a#box[]]
  show token: word => {
    let identifier = regex("[_/\\\\=@~$0-9]|[:.][A-Za-z0-9]|[a-z][A-Z]|[A-Z].*[A-Z]")
    if word.text.contains(identifier) { wrap-token(word) } else { word }
  }
  it
}
#show table.cell: set align(left)
#show figure.where(kind: table): set block(breakable: true)
#show link: underline
#show quote.where(block: true): it => block(inset: (left: 8pt, y: 2pt), stroke: (left: 1.5pt + luma(140)), it.body)
#let horizontalrule = line(length: 100%, stroke: 0.5pt + luma(90))
#show terms.item: it => block(breakable: false)[
  #text(weight: "bold")[#it.term]
  #block(inset: (left: 1.5em, top: -0.4em))[#it.description]
]
"""

TITLE = r"""
#text(17pt, weight: "bold", title)
#v(0.6em)
"""

VERBATIM = r"""
#show raw.where(block: true): it => grid(
  columns: (auto, 1fr),
  column-gutter: 0.7em,
  row-gutter: 0.45em,
  ..it.lines.map(l => (text(fill: luma(110), str(l.number)), l)).flatten(),
)
#raw(read("source.txt"), block: true)
"""

# Pandoc markdown, made forgiving for chat answers: <x>, @x, $, ~ and \\ stay literal.
MARKDOWN = (
    "markdown-raw_html-raw_tex-raw_attribute-citations-yaml_metadata_block-pandoc_title_block"
    "-subscript-superscript-tex_math_dollars-example_lists-multiline_tables"
    "+lists_without_preceding_blankline+autolink_bare_uris"
)
HEADING = re.compile(r"#{1,3}\s+(.+?)\s*#*\s*$")
# YAML frontmatter: `key:` on the first line, then only keys, indented or `-` lines.
KEY = r"[A-Za-z_][\w.-]*:(?:[ \t].*)?"
FRONTMATTER = re.compile(rf"\A---[ \t]*\n{KEY}\n(?:(?:{KEY}|[ \t-].*|)\n)*?---[ \t]*(?:\n|\Z)")
FENCE = re.compile(r" {0,3}(`{3,}|~{3,})")


def find_root(explicit: str | None) -> Path:
    if explicit or os.environ.get("SUPERNOTE_ROOT"):
        root = Path(explicit or os.environ["SUPERNOTE_ROOT"]).expanduser()
    else:
        hits = sorted((Path.home() / "Library/CloudStorage").glob("GoogleDrive-*/*/Supernote"))
        hits = [h for h in hits if (h / "Note").is_dir()]
        if len(hits) != 1:
            found = ", ".join(map(str, hits)) or "nessuna"
            sys.exit(f"Root Supernote non univoca ({found}): passa --root o SUPERNOTE_ROOT.")
        root = hits[0]
    if not (root / "Note").is_dir():
        sys.exit(f"{root} non contiene Note/: non sembra la root Supernote.")
    return root


def guess_title(text: str, source: str, verbatim: bool) -> str:
    if verbatim and source != "-":
        return Path(source).name
    fence, first = None, ""
    for line in FRONTMATTER.sub("", text).splitlines():
        if m := FENCE.match(line):  # `# x` inside a code block is a comment, not a heading
            mark, rest = m.group(1), line[m.end():].strip()
            if fence is None:
                if mark[0] != "`" or "`" not in rest:
                    fence = mark
            elif not rest and mark[0] == fence[0] and len(mark) >= len(fence):
                fence = None
        elif fence is None:
            if h := HEADING.match(line):
                return h.group(1).replace("`", "").replace("*", "")
            first = first or line.strip()
    if source != "-":
        return Path(source).name
    return first[:60] or "Manual"


def safe_name(title: str) -> str:
    name = re.sub(r'[\x00-\x1f/\\:*?"<>|]+', " ", title)
    name = re.sub(r"\s+", " ", name).strip(" .")[:80].strip()
    return name or "Manual"


def markdown_to_typst(text: str) -> str:
    import pypandoc

    head = ""
    if m := FRONTMATTER.match(text):
        fence = "`" * max(3, max((len(r) for r in re.findall(r"`+", m.group())), default=0) + 1)
        head = f"{fence}yaml\n{m.group().rstrip()}\n{fence}\n\n"
        text = text[m.end():]
    return pypandoc.convert_text(head + text, "typst", format=MARKDOWN, extra_args=["--wrap=preserve"])


def render(text: str, title: str, verbatim: bool, work: Path) -> bytes:
    import typst

    if verbatim:
        (work / "source.txt").write_text(text.removesuffix("\n"), encoding="utf-8")
        body = TITLE + VERBATIM
    else:
        body = markdown_to_typst(text)
        first = next((l for l in FRONTMATTER.sub("", text).splitlines() if l.strip()), "")
        if not HEADING.match(first):
            body = TITLE + body
    (work / "doc.typ").write_text(PREAMBLE + body, encoding="utf-8")
    try:  # root=work: the document can read nothing outside its own temp folder
        return typst.compile(str(work / "doc.typ"), root=str(work), sys_inputs={"title": title})
    except typst.TypstError as e:
        if verbatim:
            raise
        # Images or Markdown Typst can't typeset: send the whole text as written instead.
        print(f"Markdown non impaginabile ({str(e).partition(chr(10))[0]}): invio integrale --verbatim.", file=sys.stderr)
        return render(text, title, True, work)


def deliver(pdf: bytes, folder: Path, name: str) -> Path:
    folder.mkdir(exist_ok=True)
    for n in range(1, 1000):
        dest = folder / (f"{name}.pdf" if n == 1 else f"{name} ({n}).pdf")
        try:
            with open(dest, "xb") as f:
                f.write(pdf)
            return dest
        except FileExistsError:
            continue
    sys.exit(f"Troppi file chiamati {name} in {folder}.")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("source", nargs="?", default="-", help="file da inviare, o - per stdin")
    ap.add_argument("--title", help="titolo leggibile (default: primo heading o nome file)")
    ap.add_argument("--verbatim", action="store_true", help="testo identico all'originale, con numeri di riga")
    ap.add_argument("--root", help="root Supernote sincronizzata (contiene Note/)")
    args = ap.parse_args()

    text = sys.stdin.read() if args.source == "-" else Path(args.source).read_text(encoding="utf-8")
    if not text.strip():
        sys.exit("Niente da inviare: il testo è vuoto.")
    root = find_root(args.root)
    title = (args.title or guess_title(text, args.source, args.verbatim)).strip()
    with tempfile.TemporaryDirectory() as tmp:
        pdf = render(text, title, args.verbatim, Path(tmp))
    print(deliver(pdf, root / "Note" / "Review", safe_name(title)))


if __name__ == "__main__":
    main()
