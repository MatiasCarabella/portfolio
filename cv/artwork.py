"""Small vector marks drawn directly on the A4 page."""

from math import atan2, cos, degrees, hypot, pi, sin

from reportlab.lib.pagesizes import A4

H = A4[1]


def knot(c, accent):
    rings = []
    for i in range(66):
        t = i * pi / 33
        dx = cos(t) + 4 * cos(2 * t)
        dy = -sin(t) + 4 * sin(2 * t)
        dz = -3 * cos(3 * t)
        rings.append(
            (
                -sin(3 * t),
                sin(t) + 2 * sin(2 * t),
                cos(t) - 2 * cos(2 * t),
                degrees(atan2(-dy, dx)),
                abs(dz) / hypot(dx, dy, dz),
            )
        )
    c.saveState()
    c.translate(544, H - 53)
    c.rotate(20)
    c.setStrokeColor(accent)
    c.setFillColor("#ffffff")
    c.setLineWidth(0.49)
    for _, x, y, angle, r in sorted(rings):
        c.saveState()
        c.translate(x * 6.9, -y * 6.9)
        c.rotate(angle)
        c.ellipse(-5.7 * r, -5.7, 5.7 * r, 5.7, fill=1, stroke=1)
        c.restoreState()
    c.restoreState()


def orbit(line, circle, ink):
    x, y = 544, 53
    for r in [18, 23, 24]:
        circle(x, y, r, "#777777", False, 0.38)
    for i in range(6):
        a = i * pi / 3
        circle(x + 9 * cos(a), y + 9 * sin(a), 9, "#777777", False, 0.35)
    for a, b, u, v in [
        (x - 21, y - 12, x + 21, y - 12),
        (x - 21, y - 12, x, y + 24),
        (x, y + 24, x + 21, y - 12),
        (x, y - 27, x, y + 27),
    ]:
        line(a, b, u, v, ink, 0.52)
    for a, b in [(x - 21, y - 12), (x + 21, y - 12), (x, y + 24)]:
        circle(a, b, 1.1, ink, True)


def afterglow(c, line):
    c.setFillColor("#df542c")
    c.wedge(527, H - 74, 561, H - 40, 0, 180, fill=1, stroke=0)
    for i, (a, b) in enumerate(
        [(517, 571), (526, 559), (533, 564), (530, 553), (538, 558), (536, 548)]
    ):
        line(a, 57 + i * 2.7, b, 57 + i * 2.7, "#bc4925", 0.8)


def ridges(c):
    for layer, color in enumerate(["#e5c49c", "#c99065", "#975f46", "#543a32"]):
        path = c.beginPath()
        path.moveTo(0, 0)
        for x in range(221):
            u = x / 220
            noise = sum(
                sin(u * n * 9 + layer * 41 + n) / n**0.84
                for n in (1, 2, 4, 8, 16, 32, 64)
            )
            path.lineTo(x, 36 + 28 * u - 11 * layer - 8 * noise)
        path.lineTo(220, 0)
        path.close()
        c.setFillColor(color)
        c.drawPath(path, stroke=0, fill=1)


def stripes(c, x, y, color, height=10):
    c.saveState()
    c.translate(x, H - y)
    c.skew(0, 19)
    c.setFillColor(color)
    for i in range(3):
        c.rect(i * 4, 0, 2.3, height, stroke=0, fill=1)
    c.restoreState()


def race_car(c, ink):
    # A painted half and a drafting half share a single outline.
    c.saveState()
    c.translate(542, H - 54)
    c.rotate(-30)
    c.setLineWidth(0.38)
    c.setStrokeColor("#a5a7ae")
    for x in (-16, 16):
        c.line(x, -30, x, 30)
    for y in range(-29, 30, 3):
        c.line(16, y, 19 if y % 2 else 17.5, y)
    for side in [-1, 1]:
        c.saveState()
        c.scale(side, 1)
        painted = side == -1
        c.setStrokeColor(ink)
        c.setFillColor(ink)
        c.setLineWidth(0.65)
        for y in (16, -17):
            for dy in [-3, 3]:
                c.line(1, y + dy, 11, y)
            c.roundRect(8.5, y - 4.5, 5.4, 9, 1.2, fill=int(painted))
        c.setFillColor("#ed422c")
        c.setLineWidth(0.55)
        for points in [
            [
                (0, 27),
                (2, 26),
                (2.5, 11),
                (6, 6),
                (7, -4),
                (3, -15),
                (2, -24),
                (0, -24),
            ],
            [(0, 28), (12, 27), (12, 23), (4, 24), (0, 24)],
            [(0, -23), (8, -23), (8, -28), (0, -28)],
        ]:
            p = c.beginPath()
            p.moveTo(*points[0])
            for point in points[1:]:
                p.lineTo(*point)
            p.close()
            c.drawPath(p, stroke=int(not painted), fill=int(painted))
        c.setStrokeColor("#ffffff" if painted else ink)
        c.line(3, -8, 5, 4)
        c.line(3, 25.5, 11, 25)
        c.restoreState()
    c.setFillColor(ink)
    c.ellipse(-2.4, -4, 2.4, 4, stroke=0, fill=1)
    c.setFillColor("#ffffff")
    c.circle(0, 1, 1.45, stroke=0, fill=1)
    c.setStrokeColor("#e4412d")
    c.line(0, -31, 0, 31)
    c.restoreState()


def finish_line(c):
    c.saveState()
    c.setStrokeColor("#363b48")
    c.setLineWidth(0.32)
    for x in range(0, 221, 11):
        c.line(x, 0, x, 55)
    for y in range(0, 56, 11):
        c.line(0, y, 220, y)
    c.setFillColor("#ee4832")
    c.skew(0, 19)
    for x in range(0, 206, 20):
        c.rect(x, 0, 10, 7, stroke=0, fill=1)
    c.restoreState()


def eclipse(c, ink, accent):
    def glint(size, color):
        c.saveState()
        c.translate(0, -17)
        c.scale(size, size)
        c.setFillColor(color)
        p = c.beginPath()
        p.moveTo(0, 1)
        p.curveTo(0.1, 0.15, 0.1, 0.1, 0.76, 0)
        p.curveTo(0.1, -0.1, 0.1, -0.15, 0, -1)
        p.curveTo(-0.1, -0.15, -0.1, -0.1, -0.76, 0)
        p.curveTo(-0.1, 0.1, -0.1, 0.15, 0, 1)
        c.drawPath(p, fill=1, stroke=0)
        c.restoreState()

    violet = "#a17ae9"
    c.saveState()
    c.translate(523, H - 71)
    c.setLineWidth(0.55)
    c.setStrokeColor(accent)
    c.setFillColor(ink)
    c.rotate(27)
    for i in range(72):
        t = i * pi / 36
        radius = 34 if i % 6 == 0 else 30 if i % 2 == 0 else 27
        c.setStrokeColor(violet if i % 2 else accent)
        c.line(23 * cos(t), 23 * sin(t), radius * cos(t), radius * sin(t))
    for y, radius, color in [(0, 20.6, accent), (0.75, 19, "#ffffff"), (2.6, 17.5, ink)]:
        c.setFillColor(color)
        c.circle(0, y, radius, fill=1, stroke=0)
    glint(7, "#ffffff")
    glint(3.5, violet)
    c.restoreState()
