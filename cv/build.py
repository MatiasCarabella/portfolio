"""Generate all CVs from the bilingual master, validating before replacing any files."""

import argparse
import json
import os
from io import BytesIO
from pathlib import Path

from artwork import afterglow, eclipse, finish_line, knot, orbit, race_car, ridges, stripes
from pypdf import PdfReader
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT.parent / "public" / "cvs"
H = A4[1]


def localize(value, lang):
    if isinstance(value, list):
        return [localize(item, lang) for item in value]
    if isinstance(value, dict):
        if "en" in value or "es" in value:
            return value[lang]
        return {key: localize(item, lang) for key, item in value.items()}
    return value


def render(data, lang, theme):
    stream = BytesIO()
    c = Canvas(stream, pagesize=A4, invariant=1, lang=lang)
    name = data["firstName"] + " " + data["lastName"]
    c.setAuthor(name)
    c.setTitle(f"{name} | {data['role']} | {theme} | {lang.upper()}")
    headings = data["headings"]
    flux = theme == "Flux"
    ink = "#0a2423" if flux else "#151515"
    accent = "#006653" if flux else ink
    bg = "#091f1d" if flux else "#f2f2f0"
    rule = "#a1c7bf" if flux else "#acacac"
    subrule = "#3b645b" if flux else "#b5b5b1"
    highlight = "#79efca" if flux else ink
    body = "#eef8f5" if flux else ink
    muted = "#bed5ce" if flux else "#4b4b4b"
    solstice = theme == "Solstice"
    apex = theme == "Apex"
    umbra = theme == "Umbra"
    if umbra:
        ink, accent, bg = "#21162e", "#6735ad", "#110c21"
        rule, subrule = "#c6b3df", "#624e81"
        highlight, body, muted = "#cbb0ff", "#faf7ff", "#d4c9ea"
    if solstice:
        ink, accent, bg = "#33241f", "#a33717", "#faf3e4"
        rule = subrule = "#cdac94"
        highlight, body, muted = accent, ink, "#654b3e"
    if apex:
        ink, accent, bg = "#17181e", "#bc2816", "#14161c"
        rule, subrule = "#b3b5bc", "#555965"
        highlight, body, muted = "#ff725e", "#fafafa", "#cbccd3"

    def line(x, y, u, v, col, w=0.55):
        c.setStrokeColor(col)
        c.setLineWidth(w)
        c.line(x, H - y, u, H - v)

    def circle(x, y, r, col, fill=False, w=0.6):
        c.setFillColor(col)
        c.setStrokeColor(col)
        c.setLineWidth(w)
        c.circle(x, H - y, r, stroke=int(not fill), fill=int(fill))

    def text(x, y, s, size=10, font="segoeui", col=None, space=0, right=False):
        width = fm.stringWidth(s, font, size) + space * (len(s) - 1)
        if right:
            x -= width
        if x + width > (210 if x < 220 else 575):
            raise ValueError(f"Line too wide: {s}")
        c.setFillColor(col or ink)
        t = c.beginText(x, H - y)
        t.setFont(font, size)
        t.setCharSpace(space)
        t.textOut(s)
        t.setCharSpace(0)
        c.drawText(t)
        return x + width

    def heading(y, label, side=True):
        x = 22 if side else 247
        color = highlight if side else accent
        if umbra:
            end = text(x, y, label, 11, "segoeui", color, 1.55)
        elif solstice:
            end = text(x, y, label.capitalize(), 14, "georgiai", color)
        elif apex:
            stripes(c, x, y, color, 8)
            end = text(x + 17, y, label, 11, "segoeuiz", body if side else ink, 0.7)
        elif flux:
            text(x, y, ">", 12, "consolab", color)
            end = text(x + 14, y, label, 11.4, "consolab", color, 1.65)
        else:
            end = text(x, y, label, 11.7, "timesbd", color, 1.7)
        line(end + 10, y - 4, 198 if side else 570, y - 4, subrule if side else rule)

    def marker(y, first):
        if umbra:
            circle(250, y, 3.3, accent, first, 0.9)
            if first:
                c.saveState()
                c.translate(250, H - y)
                c.rotate(32)
                c.setLineWidth(0.55)
                c.ellipse(-6, -1.6, 6, 1.6)
                c.restoreState()
        elif solstice:
            circle(250, y, 3.5, accent, first, 0.85)
        elif apex:
            c.setFillColor("#ec442e" if first else "#ffffff")
            c.setStrokeColor(accent)
            c.setLineWidth(0.9)
            c.rect(247, H - y - 3, 6, 6, stroke=1, fill=1)
        elif flux:
            if first:
                circle(250, y, 5.3, "#b9ebdc", True)
            circle(250, y, 3.1, accent, first, 0.95)
        else:
            c.saveState()
            c.translate(250, H - y)
            c.rotate(45)
            c.setFillColor(ink)
            c.setStrokeColor(ink)
            c.setLineWidth(0.8)
            c.rect(-2.6, -2.6, 5.2, 5.2, fill=int(first), stroke=1)
            c.restoreState()

    c.setFillColor(bg)
    c.rect(0, 0, 220, H, stroke=0, fill=1)
    c.drawImage(str(ROOT / "portrait.jpg"), 22, H - 200, 176, 176)
    if umbra:
        eclipse(c, ink, accent)
        text(245, 67, data["firstName"], 51, "segoeuil", ink, -2.2)
        text(245, 114, data["lastName"], 51, "segoeuil", ink, -2.2)
        text(247, 140, data["role"].upper(), 11, "segoeui", accent, 1.8)
    elif solstice:
        afterglow(c, line)
        text(245, 67, data["firstName"], 51, "georgia", ink, -2.2)
        text(245, 114, data["lastName"], 51, "georgia", ink, -2.2)
        text(247, 140, data["role"], 14, "georgiai", accent)
    elif apex:
        race_car(c, ink)
        text(243, 68, data["firstName"], 48, "seguibli", ink, -2.3)
        text(243, 114, data["lastName"], 48, "seguibli", ink, -2.3)
        stripes(c, 247, 140, "#e73e28")
        text(266, 140, data["role"].upper(), 12, "consolab", ink, 1.8)
        line(22, 201, 198, 201, "#ef4936", 2)
    elif flux:
        for x, y, d in [(17, 19, 1), (203, 205, -1)]:
            line(x, y, x + 13 * d, y, highlight, 1)
            line(x, y, x, y + 13 * d, highlight, 1)
        knot(c, accent)
        text(244, 68, data["firstName"], 49, "seguibl", ink, -2.4)
        text(244, 114, data["lastName"], 49, "seguibl", ink, -2.4)
        text(247, 140, data["role"].upper(), 12, "consolab", accent, 2.15)
        line(409, 141, 417, 141, accent, 1.8)
    else:
        for x in [18, 202]:
            for y in [20, 204]:
                line(x - 3, y, x + 3, y, "#555555")
                line(x, y - 3, x, y + 3, "#555555")
        orbit(line, circle, ink)
        text(245, 67, data["firstName"], 57, "times", ink, -2.45)
        text(245, 114, data["lastName"], 57, "times", ink, -2.45)
        line(247, 136, 272, 136, ink, 0.8)
        text(281, 140, data["role"].upper(), 11.5, "consola", ink, 2)
    text(22, 230, data["location"], 10.6, "segoeuib", body)
    urls = [
        contact["url"].replace("{theme}", theme.lower()) for contact in data["links"]
    ]
    for i, contact in enumerate(data["links"]):
        label, url = contact["label"], urls[i]
        if i >= 5:
            raise ValueError("Too many contact links")
        y = 252 + i * 18
        end = text(22, y, label, 9.4, "segoeui", body)
        line(22, y + 2.5, end, y + 2.5, subrule, 0.55)
        c.linkURL(url, (22, H - y - 4, end, H - y + 10), relative=0, thickness=0)
    heading(344, headings["skills"].upper())

    y = 366
    for group in data["skills"]:
        for row in group:
            for item in simpleSplit(row, "segoeui", 9.5, 178):
                text(22, y, item, 9.5, "segoeui", body)
                y += 14
        y += 6
    if y - 20 > 552:
        raise ValueError("Tech stack exceeds sidebar space")
    heading(570, headings["education"].upper())
    for i, education in enumerate(data["education"]):
        y = 596 + i * 60
        if y + 33 > 711:
            raise ValueError("Education exceeds sidebar space")
        text(22, y, education["program"], 10 if i == 0 else 9.4, "segoeuib", body)
        text(22, y + 17, education["school"], 9.5, "segoeui", body)
        text(22, y + 33, education["dates"], 9.2, "segoeui", muted)
    heading(729, headings["languages"].upper())
    text(22, 754, data["languages"], 10.3, "segoeui", body)
    if umbra:
        c.setStrokeColor(highlight)
        c.setLineWidth(0.6)
        c.arc(-40, -85, 260, 32, 43, 94)
        for x, y, radius in [(34, 792, 1), (68, 811, 0.55), (151, 787, 0.8), (180, 800, 1.1)]:
            circle(x, y, radius, highlight, True)
    elif solstice:
        ridges(c)
    elif apex:
        finish_line(c)
    elif flux:
        for i in range(17):
            for j in range(4):
                circle(24 + i * 10, 788 + j * 10, 0.6, "#39635c", True)
        c.setFillColor(bg)
        c.rect(168, H - 825, 42, 46, stroke=0, fill=1)
        text(171, 817, "</>", 14, "consolab", highlight)
    else:
        for i in range(5):
            x = 74 + i * 18
            circle(x, 803, 4.2, "#484848", i == 2, 0.55)
            if i in (1, 3):
                c.setFillColor("#484848")
                c.wedge(
                    x - 4.2,
                    H - 807.2,
                    x + 4.2,
                    H - 798.8,
                    90 if i == 1 else -90,
                    180,
                    stroke=0,
                    fill=1,
                )

    intro = simpleSplit(data["summary"], "segoeui", 10.4, 321)
    if len(intro) > 5:
        raise ValueError("Summary exceeds five lines")
    for i, s in enumerate(intro):
        text(247, 167 + i * 14.4, s, 10.4, "segoeui", "#252828")
    heading(245, headings["experience"].upper(), False)
    size = 10.4 if lang == "en" else 10
    jobs = data["experience"]
    blocks = [
        [simpleSplit(s, "segoeui", size, 295) for s in job["bullets"]] for job in jobs
    ]
    # Reserve space for titles, job transitions and gaps between bullets.
    count = sum(len(block) for group in blocks for block in group)
    gaps = sum(len(group) - 1 for group in blocks)
    available = 805 - 276 - len(jobs) * 34 - gaps * 4 - (len(jobs) - 1) * 21
    lead = min(15.5, available / max(1, count - 1))
    if lead < size * 1.25:
        raise ValueError(f"{lang} experience needs fewer lines for A4")
    y = 276
    previous = None
    title_font, title_size = {
        "Flux": ("segoeuib", 12.4),
        "Lethe": ("timesbd", 14),
        "Solstice": ("georgia", 13),
        "Apex": ("segoeuiz", 12.4),
        "Umbra": ("seguisb", 12.4),
    }[theme]
    date_font = "consola" if flux or apex else "segoeui"
    for job, paragraphs in zip(jobs, blocks):
        title, company, date = job["title"], job["company"], job["dates"]
        if previous is not None:
            line(250, previous + 4.5, 250, y - 9, rule, 0.7)
        marker(y - 4, previous is None)
        previous = y - 4
        text(264, y, title, title_size, title_font)
        end = text(264, y + 16, company, 10, "seguisb", accent)
        if end + 8 + fm.stringWidth(date, date_font, 9.4) > 569:
            raise ValueError(f"Dates overlap {company}")
        text(
            569,
            y + 16,
            date,
            9.4,
            date_font,
            "#444444",
            right=True,
        )
        y += 34
        for block in paragraphs:
            circle(266, y - 3.5, 1.2, accent, True)
            for s in block:
                text(274, y, s, size, "segoeui", "#202323")
                y += lead
            y += 4
        y += 17

    c.save()
    reader = PdfReader(stream)
    page = reader.pages[0]
    embedded = [a.get_object()["/A"]["/URI"] for a in page["/Annots"]]
    if len(reader.pages) != 1 or embedded != urls:
        raise ValueError("Page count or contact links changed")
    return stream.getvalue()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--preview",
        action="store_true",
        help="Build all designs in output/pdf for local review",
    )
    preview = parser.parse_args().preview
    target = ROOT.parent / "output" / "pdf" if preview else OUTPUT
    themes = ["Flux", "Solstice", "Apex", "Lethe", "Umbra"]
    fonts = Path(os.environ.get("CV_FONTS", "C:/Windows/Fonts"))
    faces = [
        "segoeui",
        "segoeuil",
        "seguisb",
        "segoeuib",
        "seguibl",
        "consola",
        "consolab",
        "times",
        "timesbd",
        "georgia",
        "georgiai",
        "seguibli",
        "segoeuiz",
    ]
    for f in faces:
        fm.registerFont(TTFont(f, str(fonts / (f + ".ttf"))))
    content = json.loads((ROOT / "content.json").read_text(encoding="utf8"))
    results = {}
    for lang in ["en", "es"]:
        data = localize(content, lang)
        for theme in themes:
            # Preserve existing public URLs for the default Flux documents.
            suffix = "" if theme == "Flux" else " - " + theme
            path = target / (
                f"Matias-Carabella-{theme}-{lang.upper()}.pdf"
                if preview
                else f"CV - Matías Carabella{suffix} - {lang.upper()}.pdf"
            )
            results[path] = render(data, lang, theme)
    target.mkdir(parents=True, exist_ok=True)
    for path, content in results.items():
        path.write_bytes(content)
        print(path.name)


if __name__ == "__main__":
    main()
