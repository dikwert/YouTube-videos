#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР, часть 1: образец стиля, 6 кадров в плоской манере ШАТУНА.

  python3 last-flight/style/make_sample.py
  node last-flight/style/shot.js last-flight/style/svg last-flight/style/png

Жирный контур, плоские заливки, ночная тайга, снег, пар от костра. Субтитры Montserrat ExtraBold,
жёлтые с чёрной обводкой, центр блока около 68% высоты. Баннер «БУБА VPN» на 30.00 — стоп-кадр.
Это образец направления, не финал: персонажи упрощены.
"""
import random
from pathlib import Path

W, H = 1080, 1920
INK = '#111111'
FONT = 'file:///home/user/YouTube-videos/public/late/Montserrat-ExtraBold-latin.woff2'
BANNER = 'file:///home/user/YouTube-videos/last-flight/assets/buba_vpn_card.png'
SVG = Path('last-flight/style/svg')
SVG.mkdir(parents=True, exist_ok=True)


def defs():
    return (
        '<defs>'
        "<style>@font-face { font-family: 'MontserratEB'; src: url('" + FONT + "') format('woff2'); }</style>"
        '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#07121f"/><stop offset="0.6" stop-color="#17304d"/>'
        '<stop offset="1" stop-color="#2a4a6b"/></linearGradient>'
        '<radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.9"/>'
        '<stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>'
        '<radialGradient id="moon"><stop offset="0" stop-color="#f4efcf" stop-opacity="0.25"/>'
        '<stop offset="1" stop-color="#f4efcf" stop-opacity="0"/></radialGradient>'
        '</defs>'
    )


def frame(body, dark=0.0):
    shade = f'<rect width="{W}" height="{H}" fill="#000" opacity="{dark}"/>' if dark else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{W}" height="{H}" viewBox="0 0 {W} {H}">{defs()}{body}{shade}</svg>')


def label(text='ПОСЛЕДНИЙ РЕЙС НА СЕВЕР · ЧАСТЬ 1'):
    return (f'<rect x="200" y="48" width="680" height="58" rx="29" fill="#000" opacity="0.5"/>'
            f'<text x="540" y="88" text-anchor="middle" font-family="MontserratEB" font-size="28" fill="#ffffff">{text}</text>')


def subtitle(parts):
    spans = ''.join(f'<tspan fill="{c}">{t}</tspan>' for t, c in parts)
    return (f'<text x="540" y="1306" text-anchor="middle" font-family="MontserratEB" font-size="72" '
            f'stroke="#000" stroke-width="10" paint-order="stroke" stroke-linejoin="round">{spans}</text>')


def pine(x, base, h, w, color):
    t = base - h
    d = (f'M{x:.0f} {t:.0f} L{x - w * 0.35:.0f} {t + h * 0.35:.0f} L{x - w * 0.2:.0f} {t + h * 0.35:.0f} '
         f'L{x - w * 0.5:.0f} {t + h * 0.7:.0f} L{x - w * 0.25:.0f} {t + h * 0.7:.0f} L{x - w * 0.6:.0f} {base:.0f} '
         f'L{x + w * 0.6:.0f} {base:.0f} L{x + w * 0.25:.0f} {t + h * 0.7:.0f} L{x + w * 0.5:.0f} {t + h * 0.7:.0f} '
         f'L{x + w * 0.2:.0f} {t + h * 0.35:.0f} L{x + w * 0.35:.0f} {t + h * 0.35:.0f} Z')
    return f'<path d="{d}" fill="{color}"/>'


def background(seed=7):
    rnd = random.Random(seed)
    p = [f'<rect width="{W}" height="{H}" fill="url(#sky)"/>',
         '<circle cx="860" cy="260" r="200" fill="url(#moon)"/>',
         '<circle cx="860" cy="260" r="95" fill="#f4efcf"/>']
    for _ in range(34):
        x = rnd.uniform(-60, W + 60)
        base = rnd.uniform(1010, 1130)
        h = rnd.uniform(220, 400)
        p.append(pine(x, base, h, h * 0.55, '#0c1f2e'))
    p.append('<path d="M0 1080 Q260 1030 540 1075 T1080 1060 V1920 H0 Z" fill="#dfeaf5"/>')
    p.append('<path d="M0 1420 Q500 1370 1080 1440 V1920 H0 Z" fill="#c4d8ec"/>')
    for _ in range(120):
        x = rnd.uniform(0, W)
        y = rnd.uniform(0, 1000)
        r = rnd.uniform(2, 5)
        p.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#ffffff" opacity="{rnd.uniform(0.35, 0.85):.2f}"/>')
    return ''.join(p)


def blizzard(seed=3, n=160):
    rnd = random.Random(seed)
    out = []
    for _ in range(n):
        x = rnd.uniform(0, W)
        y = rnd.uniform(0, H)
        ln = rnd.uniform(40, 120)
        out.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x + ln * 0.5:.0f}" y2="{y + ln:.0f}" stroke="#ffffff" '
                   f'stroke-width="{rnd.uniform(2, 4):.1f}" opacity="{rnd.uniform(0.25, 0.6):.2f}" stroke-linecap="round"/>')
    return ''.join(out)


def heli(cx, cy, s=1.0, tilt=-10):
    """Вертолёт без логотипов, лежит на боку. Локальные координаты, центр в (cx, cy)."""
    return (f'<g transform="translate({cx} {cy}) rotate({tilt}) scale({s})">'
            f'<path d="M200 -30 L470 -70 L470 -30 L200 30 Z" fill="#cfd8e3" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M420 -70 L470 -170 L490 -60 Z" fill="#cfd8e3" stroke="{INK}" stroke-width="8"/>'
            f'<line x1="-120" y1="110" x2="-130" y2="170" stroke="{INK}" stroke-width="12"/>'
            f'<line x1="120" y1="110" x2="130" y2="170" stroke="{INK}" stroke-width="12"/>'
            f'<line x1="-200" y1="170" x2="250" y2="180" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            f'<ellipse cx="0" cy="0" rx="250" ry="125" fill="#cfd8e3" stroke="{INK}" stroke-width="10"/>'
            f'<path d="M-240 -10 Q-215 -105 -150 -95 L-150 0 Z" fill="#2a5b7a" stroke="{INK}" stroke-width="8"/>'
            f'<line x1="-330" y1="-150" x2="-60" y2="-120" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            f'<line x1="40" y1="-135" x2="310" y2="-190" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            f'<circle cx="0" cy="-130" r="18" fill="#333" stroke="{INK}" stroke-width="6"/>'
            '</g>')


def anya(cx, cy, mouth='smile'):
    """Аня: рыжие пряди, вязаная шапка с помпоном, красный пуховик, жёлтый шарф."""
    r = 92
    g = [f'<ellipse cx="{cx}" cy="{cy + 8}" rx="{r + 14}" ry="{r + 6}" fill="#b5562f" stroke="{INK}" stroke-width="8"/>']
    g.append(f'<path d="M{cx - 150} {cy + 110} Q{cx - 175} {cy + 230} {cx - 140} {cy + 330} L{cx + 140} {cy + 330} '
             f'Q{cx + 175} {cy + 230} {cx + 150} {cy + 110} Z" fill="#d52f2f" stroke="{INK}" stroke-width="10"/>')
    g.append(f'<path d="M{cx - 78} {cy + 112} Q{cx} {cy + 145} {cx + 78} {cy + 112} L{cx + 84} {cy + 150} '
             f'Q{cx} {cy + 182} {cx - 84} {cy + 150} Z" fill="#f0b429" stroke="{INK}" stroke-width="6"/>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fbe0c4" stroke="{INK}" stroke-width="10"/>')
    g.append(f'<path d="M{cx - r - 6} {cy - 8} Q{cx - r} {cy - r - 30} {cx} {cy - r - 22} '
             f'Q{cx + r} {cy - r - 30} {cx + r + 6} {cy - 8} Z" fill="#2b3f66" stroke="{INK}" stroke-width="8"/>')
    g.append(f'<path d="M{cx - r - 8} {cy - 8} Q{cx} {cy + 6} {cx + r + 8} {cy - 8} L{cx + r + 8} {cy + 6} '
             f'Q{cx} {cy + 20} {cx - r - 8} {cy + 6} Z" fill="#1d2c48" stroke="{INK}" stroke-width="6"/>')
    g.append(f'<circle cx="{cx}" cy="{cy - r - 26}" r="20" fill="#f5f5f5" stroke="{INK}" stroke-width="6"/>')
    g.append(f'<circle cx="{cx - 32}" cy="{cy + 4}" r="12" fill="#fff" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<circle cx="{cx + 32}" cy="{cy + 4}" r="12" fill="#fff" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<circle cx="{cx - 29}" cy="{cy + 7}" r="6" fill="{INK}"/><circle cx="{cx + 35}" cy="{cy + 7}" r="6" fill="{INK}"/>')
    g.append(f'<path d="M{cx - 44} {cy - 18} Q{cx - 32} {cy - 30} {cx - 20} {cy - 20}" stroke="{INK}" stroke-width="6" fill="none"/>')
    g.append(f'<path d="M{cx + 44} {cy - 18} Q{cx + 32} {cy - 30} {cx + 20} {cy - 20}" stroke="{INK}" stroke-width="6" fill="none"/>')
    if mouth == 'shout':
        g.append(f'<ellipse cx="{cx}" cy="{cy + 46}" rx="16" ry="18" fill="#3a0d0d" stroke="{INK}" stroke-width="5"/>')
    else:
        g.append(f'<path d="M{cx - 22} {cy + 38} Q{cx} {cy + 58} {cx + 22} {cy + 38}" stroke="{INK}" stroke-width="6" fill="none"/>')
    return ''.join(g)


def viktor_lying(cx, cy):
    """Виктор лежит в снегу: седые волосы, щетина, лётная куртка."""
    g = [f'<path d="M{cx + 60} {cy - 40} L{cx - 330} {cy + 20} Q{cx - 360} {cy + 70} {cx - 320} {cy + 95} '
         f'L{cx + 70} {cy + 75} Z" fill="#4b5a3a" stroke="{INK}" stroke-width="10"/>']
    g.append(f'<circle cx="{cx}" cy="{cy}" r="80" fill="#fbe0c4" stroke="{INK}" stroke-width="10"/>')
    g.append(f'<path d="M{cx - 82} {cy - 6} Q{cx - 70} {cy - 95} {cx} {cy - 88} Q{cx + 70} {cy - 95} {cx + 82} {cy - 6} '
             f'Q{cx + 40} {cy - 40} {cx} {cy - 38} Q{cx - 40} {cy - 40} {cx - 82} {cy - 6} Z" fill="#9aa3ad" '
             f'stroke="{INK}" stroke-width="6"/>')
    rnd = random.Random(5)
    for _ in range(18):
        x = cx + rnd.uniform(-50, 50)
        y = cy + rnd.uniform(30, 70)
        g.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3" fill="#6b7480"/>')
    g.append(f'<path d="M{cx - 44} {cy - 8} Q{cx - 32} {cy - 2} {cx - 20} {cy - 8}" stroke="{INK}" stroke-width="5" fill="none"/>')
    g.append(f'<path d="M{cx + 20} {cy - 8} Q{cx + 32} {cy - 2} {cx + 44} {cy - 8}" stroke="{INK}" stroke-width="5" fill="none"/>')
    g.append(f'<path d="M{cx - 20} {cy + 36} Q{cx} {cy + 30} {cx + 20} {cy + 36}" stroke="{INK}" stroke-width="5" fill="none"/>')
    return ''.join(g)


def campfire(x, y):
    g = [f'<circle cx="{x}" cy="{y - 40}" r="280" fill="url(#glow)" opacity="0.35"/>']
    g.append(f'<rect x="{x - 90}" y="{y}" width="180" height="22" rx="11" fill="#6b4226" stroke="{INK}" stroke-width="6" transform="rotate(-12 {x} {y})"/>')
    g.append(f'<rect x="{x - 90}" y="{y}" width="180" height="22" rx="11" fill="#7d4e2d" stroke="{INK}" stroke-width="6" transform="rotate(14 {x} {y})"/>')
    g.append(f'<path d="M{x - 40} {y} Q{x - 62} {y - 70} {x - 10} {y - 112} Q{x - 20} {y - 60} {x + 10} {y - 92} '
             f'Q{x + 32} {y - 44} {x + 40} {y} Z" fill="#ffb020" stroke="{INK}" stroke-width="6"/>')
    g.append(f'<path d="M{x - 18} {y} Q{x - 20} {y - 40} {x + 2} {y - 56} Q{x + 10} {y - 30} {x + 18} {y} Z" fill="#ffe27a"/>')
    return ''.join(g)


def lantern(x, y, on=True):
    g = []
    if on:
        g.append(f'<circle cx="{x}" cy="{y}" r="170" fill="url(#glow)"/>')
    fill = '#ffd27a' if on else '#3a3a3a'
    g.append(f'<rect x="{x - 14}" y="{y - 50}" width="28" height="16" rx="6" fill="#333" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<circle cx="{x}" cy="{y}" r="28" fill="{fill}" stroke="{INK}" stroke-width="6"/>')
    return ''.join(g)


def subtitle_bar_free():
    return ''


def build():
    frames = {}

    # 1. хук: метель, фонарь идёт к обломкам
    frames['f1_hook'] = frame(
        background(3) + blizzard(3, 180) + heli(560, 1010, 0.8, -8) + lantern(250, 880) + label(),
        dark=0.35)

    # 2. Аня у костра
    frames['f2_anya'] = frame(
        background(7) + heli(840, 1000, 0.5, -8) + campfire(330, 1250) + anya(330, 800)
        + label() + subtitle([('Нас нашли', '#FFD60A')]))

    # 3. Виктор в снегу, вертолёт рядом
    frames['f3_viktor'] = frame(
        background(9) + heli(300, 1100, 0.85, -6) + viktor_lying(680, 1040)
        + label() + subtitle([('Виктор живой.', '#FFD60A')]))

    # 4. вертолёт крупно
    frames['f4_heli'] = frame(
        background(11) + heli(540, 1000, 1.0, -10) + label()
        + subtitle([('Вертолёт', '#FFD60A'), (' на север.', '#FFD60A')]))

    # 5. стоп-кадр на 30.00 с, баннер «БУБА VPN»
    frames['f5_banner'] = frame(
        background(7) + campfire(330, 1250) + anya(330, 800)
        + f'<image href="{BANNER}" x="90" y="720" width="900" height="357"/>',
        dark=0.45)

    # 6. финал части: фонарь гаснет, тьма
    frames['f6_dark'] = frame(
        background(13) + heli(560, 1010, 0.8, -8) + lantern(560, 700, on=False) + label()
        + subtitle([('И погас.', '#FFD60A')]),
        dark=0.7)

    for name, body in frames.items():
        (SVG / f'{name}.svg').write_text(body, encoding='utf-8')
        print('записан', name, flush=True)


if __name__ == '__main__':
    build()
