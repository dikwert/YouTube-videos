#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР, часть 1: бит-лист, кадры SVG и таймлайн для контакт-листа.

  python3 last-flight/series/part1_frames.py
  node last-flight/style/shot.js last-flight/series/svg last-flight/series/png

Структура: 21 бит до баннера (сумма 30.00 с), баннер 30.00–35.03 (стоп-кадр + баннер БУБА VPN),
9 битов после баннера. Длительности до баннера пропорциональны числу слов в субтитрах.
Пишет svg/beat_NN.svg и part1_beats.json. Контакт-лист собирается отдельно (см. README в этой папке).
"""
import json
import random
from pathlib import Path

W, H = 1080, 1920
INK = '#111111'
SKIN = '#f2c49b'
FONT = 'file:///home/user/YouTube-videos/public/late/Montserrat-ExtraBold-latin.woff2'
BANNER = 'file:///home/user/YouTube-videos/last-flight/assets/buba_vpn_card.png'
BANNER_AT, BANNER_DUR = 30.0, 5.033333
OUT = Path('last-flight/series/svg')
OUT.mkdir(parents=True, exist_ok=True)


# ---------- общие элементы ----------

def defs():
    return ('<defs>'
            "<style>@font-face{font-family:'MontserratEB';src:url('" + FONT + "') format('woff2');}"
            "text{font-family:'MontserratEB',sans-serif;}</style>"
            '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#081524"/><stop offset="0.55" stop-color="#15304f"/>'
            '<stop offset="1" stop-color="#2d4f73"/></linearGradient>'
            '<radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.95"/>'
            '<stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="redglow"><stop offset="0" stop-color="#ff3b2e" stop-opacity="0.9"/>'
            '<stop offset="1" stop-color="#ff3b2e" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="moon"><stop offset="0" stop-color="#f4efcf" stop-opacity="0.35"/>'
            '<stop offset="1" stop-color="#f4efcf" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="vign" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/>'
            '<stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient>'
            '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a33"/>'
            '<stop offset="1" stop-color="#5a3a20"/></linearGradient>'
            '</defs>')


def svg(body, dark=0.0):
    d = f'<rect width="{W}" height="{H}" fill="#000" opacity="{dark}"/>' if dark else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'{defs()}{body}{d}<rect width="{W}" height="{H}" fill="url(#vign)"/></svg>')


def pine(x, base, h, w, color):
    t = base - h
    d = (f'M{x:.0f} {t:.0f} L{x - w * 0.35:.0f} {t + h * 0.35:.0f} L{x - w * 0.2:.0f} {t + h * 0.35:.0f} '
         f'L{x - w * 0.5:.0f} {t + h * 0.7:.0f} L{x - w * 0.25:.0f} {t + h * 0.7:.0f} L{x - w * 0.6:.0f} {base:.0f} '
         f'L{x + w * 0.6:.0f} {base:.0f} L{x + w * 0.25:.0f} {t + h * 0.7:.0f} L{x + w * 0.5:.0f} {t + h * 0.7:.0f} '
         f'L{x + w * 0.2:.0f} {t + h * 0.35:.0f} L{x + w * 0.35:.0f} {t + h * 0.35:.0f} Z')
    return f'<path d="{d}" fill="{color}"/>'


def night(seed=7, moon=True, snow=160):
    rnd = random.Random(seed)
    p = [f'<rect width="{W}" height="{H}" fill="url(#sky)"/>']
    if moon:
        p += ['<circle cx="840" cy="250" r="230" fill="url(#moon)"/>', '<circle cx="840" cy="250" r="92" fill="#f4efcf"/>']
    for _ in range(40):
        x = rnd.uniform(-60, W + 60)
        base = rnd.uniform(1020, 1150)
        h = rnd.uniform(240, 420)
        p.append(pine(x, base, h, h * 0.55, '#0b1b2a'))
    p.append('<path d="M0 1090 Q270 1035 540 1080 T1080 1065 V1920 H0 Z" fill="#e3eef8"/>')
    p.append('<path d="M0 1420 Q520 1370 1080 1440 V1920 H0 Z" fill="#c3d7ea"/>')
    for _ in range(snow):
        x = rnd.uniform(0, W)
        y = rnd.uniform(0, H)
        r = rnd.uniform(2, 6)
        p.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#fff" opacity="{rnd.uniform(0.35, 0.9):.2f}"/>')
    return ''.join(p)


def blizzard(seed=3, n=200):
    rnd = random.Random(seed)
    out = []
    for _ in range(n):
        x = rnd.uniform(0, W)
        y = rnd.uniform(0, H)
        ln = rnd.uniform(60, 160)
        out.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x + ln * 0.45:.0f}" y2="{y + ln:.0f}" stroke="#fff" '
                   f'stroke-width="{rnd.uniform(2, 5):.1f}" opacity="{rnd.uniform(0.2, 0.6):.2f}" stroke-linecap="round"/>')
    return ''.join(out)


def label(text='ПОСЛЕДНИЙ РЕЙС · ЧАСТЬ 1'):
    return (f'<rect x="250" y="34" width="580" height="56" rx="28" fill="#000" opacity="0.55"/>'
            f'<text x="540" y="72" text-anchor="middle" font-size="28" fill="#fff">{text}</text>')


def subtitle(parts, y=1250):
    """parts: [(текст, 'w'|'y'|'r')] — белый, жёлтый ключевой, красный опасный. Капслок, тёмная плашка."""
    col = {'w': '#ffffff', 'y': '#FFD60A', 'r': '#FF2B2B'}
    chars = sum(len(t) for t, _ in parts) + len(parts) - 1
    bw = min(980, 90 + chars * 38)
    box = f'<rect x="{540 - bw / 2:.0f}" y="{y - 62}" width="{bw:.0f}" height="104" rx="26" fill="#000" opacity="0.5"/>'
    spans = ''.join(f'<tspan fill="{col[k]}">{"" if i == 0 else " "}{t.upper()}</tspan>' for i, (t, k) in enumerate(parts))
    return box + f'<text x="540" y="{y + 12}" text-anchor="middle" font-size="62">{spans}</text>'


# ---------- персонажи и предметы ----------

def hero(cx, cy, s=1.0, mouth='talk', steam=False):
    """ТЫ: круглые очки, вязаная шапка с помпоном, красный пуховик, жёлтый шарф."""
    rx, ry = 100 * s, 108 * s
    p = []
    p.append(f'<path d="M{cx - 1.25 * rx:.1f} {cy + 0.9 * ry:.1f} Q{cx - 1.5 * rx:.1f} {cy + 2 * ry:.1f} '
             f'{cx - 1.35 * rx:.1f} {cy + 3.4 * ry:.1f} L{cx + 1.35 * rx:.1f} {cy + 3.4 * ry:.1f} '
             f'Q{cx + 1.5 * rx:.1f} {cy + 2 * ry:.1f} {cx + 1.25 * rx:.1f} {cy + 0.9 * ry:.1f} Z" '
             f'fill="#d62d2d" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    p.append(f'<line x1="{cx:.1f}" y1="{cy + 1.0 * ry:.1f}" x2="{cx:.1f}" y2="{cy + 3.2 * ry:.1f}" '
             f'stroke="#9e1f1f" stroke-width="{4 * s:.1f}"/>')
    p.append(f'<path d="M{cx - 0.95 * rx:.1f} {cy + 0.85 * ry:.1f} Q{cx:.1f} {cy + 1.2 * ry:.1f} {cx + 0.95 * rx:.1f} {cy + 0.85 * ry:.1f} '
             f'L{cx + 1.0 * rx:.1f} {cy + 1.35 * ry:.1f} Q{cx:.1f} {cy + 1.62 * ry:.1f} {cx - 1.0 * rx:.1f} {cy + 1.35 * ry:.1f} Z" '
             f'fill="#f5b82e" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    p.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{SKIN}" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    p.append(f'<path d="M{cx - 1.02 * rx:.1f} {cy - 0.1 * ry:.1f} Q{cx - 1.05 * rx:.1f} {cy - 1.2 * ry:.1f} {cx:.1f} {cy - 1.18 * ry:.1f} '
             f'Q{cx + 1.05 * rx:.1f} {cy - 1.2 * ry:.1f} {cx + 1.02 * rx:.1f} {cy - 0.1 * ry:.1f} '
             f'Q{cx:.1f} {cy + 0.25 * ry:.1f} {cx - 1.02 * rx:.1f} {cy - 0.1 * ry:.1f} Z" '
             f'fill="#23324f" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
    p.append(f'<circle cx="{cx:.1f}" cy="{cy - 1.22 * ry:.1f}" r="{24 * s:.1f}" fill="#fff" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    for sx in (-0.42, 0.42):
        gx = cx + sx * rx
        p.append(f'<circle cx="{gx:.1f}" cy="{cy + 0.02 * ry:.1f}" r="{0.36 * rx:.1f}" fill="#fff" fill-opacity="0.85" '
                 f'stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
        p.append(f'<circle cx="{gx + 4 * s:.1f}" cy="{cy + 0.04 * ry:.1f}" r="{0.13 * rx:.1f}" fill="{INK}"/>')
    p.append(f'<line x1="{cx - 0.06 * rx:.1f}" y1="{cy:.1f}" x2="{cx + 0.06 * rx:.1f}" y2="{cy:.1f}" '
             f'stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    my = cy + 0.55 * ry
    if mouth == 'shout':
        p.append(f'<ellipse cx="{cx:.1f}" cy="{my + 8 * s:.1f}" rx="{0.22 * rx:.1f}" ry="{0.2 * ry:.1f}" fill="#4a0f10" '
                 f'stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
    elif mouth == 'talk':
        p.append(f'<ellipse cx="{cx:.1f}" cy="{my:.1f}" rx="{0.16 * rx:.1f}" ry="{0.1 * ry:.1f}" fill="#5a1f1f" '
                 f'stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
    elif mouth == 'smile':
        p.append(f'<path d="M{cx - 0.2 * rx:.1f} {my:.1f} Q{cx:.1f} {my + 0.14 * ry:.1f} {cx + 0.2 * rx:.1f} {my:.1f}" '
                 f'stroke="{INK}" stroke-width="{6 * s:.1f}" fill="none" stroke-linecap="round"/>')
    else:
        p.append(f'<line x1="{cx - 0.14 * rx:.1f}" y1="{my:.1f}" x2="{cx + 0.14 * rx:.1f}" y2="{my:.1f}" '
                 f'stroke="{INK}" stroke-width="{6 * s:.1f}" stroke-linecap="round"/>')
    if steam:
        for dx, dy, r in ((-0.1, 0.25, 16), (0.02, 0.35, 22), (0.16, 0.2, 14)):
            p.append(f'<circle cx="{cx + dx * rx:.1f}" cy="{my + dy * ry:.1f}" r="{r * s:.1f}" fill="#fff" opacity="0.55"/>')
    return '<g>' + ''.join(p) + '</g>'


def vitya(cx, cy, r=210, look=0):
    """Портрет-медальон пилота Вити: жёлтый круг, седые волосы, щетина, лётная куртка."""
    cid = f'med{int(cx)}_{int(cy)}'
    inner = [f'<circle cx="{cx}" cy="{cy}" r="{r - 10}" fill="#1f3350"/>']
    inner.append(f'<path d="M{cx - 190} {cy + r} Q{cx - 170} {cy + 70} {cx - 70} {cy + 40} L{cx + 70} {cy + 40} '
                 f'Q{cx + 170} {cy + 70} {cx + 190} {cy + r} Z" fill="#4b5a3a" stroke="{INK}" stroke-width="8"/>')
    inner.append(f'<path d="M{cx - 60} {cy + 42} L{cx} {cy + 100} L{cx + 60} {cy + 42} Z" fill="#2a3424" stroke="{INK}" stroke-width="6"/>')
    inner.append(f'<ellipse cx="{cx}" cy="{cy - 10}" rx="78" ry="90" fill="#f0c9a0" stroke="{INK}" stroke-width="8"/>')
    inner.append(f'<path d="M{cx - 80} {cy - 20} Q{cx - 86} {cy - 120} {cx} {cy - 108} Q{cx + 86} {cy - 120} {cx + 80} {cy - 20} '
                 f'Q{cx + 40} {cy - 60} {cx} {cy - 62} Q{cx - 40} {cy - 60} {cx - 80} {cy - 20} Z" fill="#a9b2bc" stroke="{INK}" stroke-width="6"/>')
    rnd = random.Random(int(cx) + int(cy))
    for _ in range(40):
        x = cx + rnd.uniform(-60, 60)
        y = cy + rnd.uniform(30, 80)
        if ((x - cx) / 70) ** 2 + ((y - cy - 10) / 80) ** 2 < 1:
            inner.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="2.6" fill="#5e6772"/>')
    ex = look * 10
    inner.append(f'<circle cx="{cx - 30 + ex}" cy="{cy - 18}" r="7" fill="{INK}"/><circle cx="{cx + 30 + ex}" cy="{cy - 18}" r="7" fill="{INK}"/>')
    inner.append(f'<line x1="{cx - 48}" y1="{cy - 40}" x2="{cx - 14}" y2="{cy - 34}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    inner.append(f'<line x1="{cx + 14}" y1="{cy - 34}" x2="{cx + 48}" y2="{cy - 40}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    inner.append(f'<path d="M{cx - 26} {cy + 40} Q{cx} {cy + 50} {cx + 26} {cy + 40}" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>')
    return (f'<defs><clipPath id="{cid}"><circle cx="{cx}" cy="{cy}" r="{r - 10}"/></clipPath></defs>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#f5c542" stroke="{INK}" stroke-width="14"/>'
            f'<g clip-path="url(#{cid})">' + ''.join(inner) + '</g>')


def viktor_lying(cx, cy):
    g = [f'<path d="M{cx + 60} {cy - 40} L{cx - 330} {cy + 20} Q{cx - 360} {cy + 70} {cx - 320} {cy + 95} L{cx + 70} {cy + 75} Z" '
         f'fill="#4b5a3a" stroke="{INK}" stroke-width="10"/>']
    g.append(f'<circle cx="{cx}" cy="{cy}" r="80" fill="#f0c9a0" stroke="{INK}" stroke-width="10"/>')
    g.append(f'<path d="M{cx - 82} {cy - 6} Q{cx - 70} {cy - 95} {cx} {cy - 88} Q{cx + 70} {cy - 95} {cx + 82} {cy - 6} '
             f'Q{cx + 40} {cy - 40} {cx} {cy - 38} Q{cx - 40} {cy - 40} {cx - 82} {cy - 6} Z" fill="#a9b2bc" stroke="{INK}" stroke-width="6"/>')
    g.append(f'<path d="M{cx - 44} {cy - 8} Q{cx - 32} {cy - 2} {cx - 20} {cy - 8}" stroke="{INK}" stroke-width="5" fill="none"/>')
    g.append(f'<path d="M{cx + 20} {cy - 8} Q{cx + 32} {cy - 2} {cx + 44} {cy - 8}" stroke="{INK}" stroke-width="5" fill="none"/>')
    g.append(f'<path d="M{cx - 20} {cy + 36} Q{cx} {cy + 30} {cx + 20} {cy + 36}" stroke="{INK}" stroke-width="5" fill="none"/>')
    return ''.join(g)


def heli(cx, cy, s=1.0, tilt=-10, mode='lying', smoke=False):
    """Вертолёт без логотипов. mode='lying' — лежит на боку, 'flying' — в воздухе."""
    b = []
    if smoke:
        for i in range(6):
            b.append(f'<circle cx="{520 + i * 70}" cy="{-40 - i * 16 + (i % 2) * 10}" r="{30 + i * 8}" fill="#dfe6ee" '
                     f'opacity="{0.6 - i * 0.08:.2f}"/>')
    b.append(f'<path d="M200 -30 L470 -70 L470 -30 L200 30 Z" fill="#cfd8e3" stroke="{INK}" stroke-width="8"/>')
    b.append(f'<path d="M420 -70 L470 -170 L490 -60 Z" fill="#cfd8e3" stroke="{INK}" stroke-width="8"/>')
    b.append(f'<line x1="-120" y1="110" x2="-130" y2="170" stroke="{INK}" stroke-width="12"/>')
    b.append(f'<line x1="120" y1="110" x2="130" y2="170" stroke="{INK}" stroke-width="12"/>')
    b.append(f'<line x1="-200" y1="170" x2="250" y2="180" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>')
    b.append(f'<ellipse cx="0" cy="0" rx="250" ry="125" fill="#cfd8e3" stroke="{INK}" stroke-width="10"/>')
    b.append(f'<path d="M-240 -10 Q-215 -105 -150 -95 L-150 0 Z" fill="#2a5b7a" stroke="{INK}" stroke-width="8"/>')
    if mode == 'lying':
        b.append(f'<line x1="-330" y1="-150" x2="-60" y2="-120" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>')
        b.append(f'<line x1="40" y1="-135" x2="310" y2="-190" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>')
    else:
        b.append(f'<line x1="-330" y1="-140" x2="330" y2="-140" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>')
    b.append(f'<circle cx="0" cy="-130" r="18" fill="#333" stroke="{INK}" stroke-width="6"/>')
    return f'<g transform="translate({cx} {cy}) rotate({tilt}) scale({s})">' + ''.join(b) + '</g>'


def lantern(x, y, on=True, r=170):
    g = []
    if on:
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#glow)"/>')
    fill = '#ffd27a' if on else '#3a3a3a'
    g.append(f'<rect x="{x - 12}" y="{y - 44}" width="24" height="14" rx="5" fill="#333" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<circle cx="{x}" cy="{y}" r="26" fill="{fill}" stroke="{INK}" stroke-width="6"/>')
    return ''.join(g)


def campfire(x, y, snow=False):
    g = [f'<circle cx="{x}" cy="{y - 40}" r="260" fill="url(#glow)" opacity="0.4"/>']
    g.append(f'<rect x="{x - 90}" y="{y}" width="180" height="22" rx="11" fill="#6b4226" stroke="{INK}" stroke-width="6" '
             f'transform="rotate(-12 {x} {y})"/>')
    g.append(f'<rect x="{x - 90}" y="{y}" width="180" height="22" rx="11" fill="#7d4e2d" stroke="{INK}" stroke-width="6" '
             f'transform="rotate(14 {x} {y})"/>')
    if not snow:
        g.append(f'<path d="M{x - 40} {y} Q{x - 62} {y - 70} {x - 10} {y - 112} Q{x - 20} {y - 60} {x + 10} {y - 92} '
                 f'Q{x + 32} {y - 44} {x + 40} {y} Z" fill="#ffb020" stroke="{INK}" stroke-width="6"/>')
        g.append(f'<path d="M{x - 18} {y} Q{x - 20} {y - 40} {x + 2} {y - 56} Q{x + 10} {y - 30} {x + 18} {y} Z" fill="#ffe27a"/>')
    else:
        for dx, r in ((-60, 34), (-10, 40), (50, 30)):
            g.append(f'<circle cx="{x + dx}" cy="{y - 6}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="5"/>')
    return ''.join(g)


def bandit(x, y, s=1.0, lamp=True):
    """Бандит: балаклава, красные глаза, фонарь в руке."""
    g = [f'<path d="M{x - 70 * s:.1f} {y + 300 * s:.1f} Q{x - 80 * s:.1f} {y + 80 * s:.1f} {x - 50 * s:.1f} {y + 40 * s:.1f} '
         f'L{x + 50 * s:.1f} {y + 40 * s:.1f} Q{x + 80 * s:.1f} {y + 80 * s:.1f} {x + 70 * s:.1f} {y + 300 * s:.1f} Z" '
         f'fill="#0b0f16" stroke="{INK}" stroke-width="6"/>',
         f'<circle cx="{x}" cy="{y}" r="{60 * s:.1f}" fill="#0b0f16" stroke="{INK}" stroke-width="6"/>',
         f'<rect x="{x - 52 * s:.1f}" y="{y - 8 * s:.1f}" width="{104 * s:.1f}" height="{22 * s:.1f}" fill="#1c2430"/>',
         f'<circle cx="{x - 18 * s:.1f}" cy="{y + 4 * s:.1f}" r="{6 * s:.1f}" fill="#ff3b2e"/>',
         f'<circle cx="{x + 18 * s:.1f}" cy="{y + 4 * s:.1f}" r="{6 * s:.1f}" fill="#ff3b2e"/>']
    if lamp:
        g.append(f'<circle cx="{x + 120 * s:.1f}" cy="{y + 120 * s:.1f}" r="{150 * s:.1f}" fill="url(#glow)"/>')
        g.append(f'<circle cx="{x + 120 * s:.1f}" cy="{y + 120 * s:.1f}" r="{22 * s:.1f}" fill="#ffd27a" stroke="{INK}" stroke-width="5"/>')
    return ''.join(g)


def badge(title, sub, x=40, y=150, w=560):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="104" rx="18" fill="#d92d20" stroke="{INK}" stroke-width="7"/>'
            f'<line x1="{x + 24}" y1="{y + 22}" x2="{x + 52}" y2="{y + 50}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
            f'<line x1="{x + 52}" y1="{y + 22}" x2="{x + 24}" y2="{y + 50}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
            f'<text x="{x + 74}" y="{y + 52}" font-size="40" fill="#fff">{title.upper()}</text>'
            f'<text x="{x + 74}" y="{y + 86}" font-size="24" fill="#ffd6d1">{sub.upper()}</text>')


def sticker(text, kind='no', x=540, y=640, w=760):
    col = '#d92d20' if kind == 'no' else '#1fa35b'
    left = x - w / 2
    icon = (f'<circle cx="{left + 50:.0f}" cy="{y}" r="22" fill="none" stroke="#fff" stroke-width="8"/>'
            f'<line x1="{left + 36:.0f}" y1="{y + 14}" x2="{left + 64:.0f}" y2="{y - 14}" stroke="#fff" stroke-width="8"/>'
            if kind == 'no' else
            f'<path d="M{left + 36:.0f} {y} L{left + 48:.0f} {y + 12} L{left + 66:.0f} {y - 12}" stroke="#fff" '
            f'stroke-width="9" fill="none" stroke-linecap="round"/>')
    return (f'<rect x="{left:.0f}" y="{y - 44}" width="{w}" height="88" rx="24" fill="{col}" stroke="{INK}" stroke-width="8"/>'
            + icon + f'<text x="{x + 30}" y="{y + 16}" text-anchor="middle" font-size="44" fill="#fff">{text.upper()}</text>')


def timer(text, x=540, y=560):
    return (f'<rect x="{x - 170}" y="{y - 50}" width="340" height="100" rx="20" fill="#14110d" stroke="#ff9f1c" stroke-width="10"/>'
            f'<circle cx="{x - 110}" cy="{y}" r="22" fill="none" stroke="#ff9f1c" stroke-width="6"/>'
            f'<line x1="{x - 110}" y1="{y}" x2="{x - 110}" y2="{y - 12}" stroke="#ff9f1c" stroke-width="5"/>'
            f'<line x1="{x - 110}" y1="{y}" x2="{x - 98}" y2="{y}" stroke="#ff9f1c" stroke-width="5"/>'
            f'<text x="{x + 20}" y="{y + 18}" text-anchor="middle" font-size="56" fill="#fff">{text}</text>')


def wood_sign(text, x=540, y=300, w=780):
    return (f'<rect x="{x - w / 2:.0f}" y="{y - 46}" width="{w}" height="92" rx="10" fill="url(#wood)" stroke="{INK}" stroke-width="8"/>'
            f'<text x="{x}" y="{y + 14}" text-anchor="middle" font-size="36" fill="#fff3da">{text.upper()}</text>')


def sound(text, x=540, y=900, size=140, rot=-6):
    return (f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{size}" fill="#FFD60A" stroke="{INK}" stroke-width="14" '
            f'paint-order="stroke" transform="rotate({rot} {x} {y})">{text.upper()}</text>')


def bubble(x, y, text, w=600, h=120):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="30" fill="#fff" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M{x + 60} {y + h - 4} L{x + 30} {y + h + 46} L{x + 120} {y + h - 4} Z" fill="#fff" stroke="{INK}" '
            f'stroke-width="8" stroke-linejoin="round"/>'
            f'<rect x="{x + 62}" y="{y + h - 12}" width="56" height="12" fill="#fff"/>'
            f'<text x="{x + w / 2}" y="{y + h / 2 + 13}" text-anchor="middle" font-size="36" fill="{INK}">{text.upper()}</text>')


def radio(cx, cy):
    return (f'<line x1="{cx + 120}" y1="{cy - 150}" x2="{cx + 160}" y2="{cy - 330}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            f'<rect x="{cx - 180}" y="{cy - 140}" width="360" height="260" rx="34" fill="#2b2f36" stroke="{INK}" stroke-width="10"/>'
            + ''.join(f'<circle cx="{cx - 120 + i * 40}" cy="{cy - 60 + j * 34}" r="9" fill="#55606c"/>'
                      for i in range(6) for j in range(3))
            + f'<circle cx="{cx + 120}" cy="{cy - 96}" r="14" fill="#2ee06b" stroke="{INK}" stroke-width="5"/>'
            f'<rect x="{cx - 120}" y="{cy + 40}" width="140" height="44" rx="10" fill="#ffd27a" stroke="{INK}" stroke-width="5"/>')


def crate(cx, cy):
    return (f'<circle cx="{cx}" cy="{cy}" r="260" fill="url(#redglow)" opacity="0.7"/>'
            f'<rect x="{cx - 170}" y="{cy - 120}" width="340" height="240" rx="10" fill="#6b7480" stroke="{INK}" stroke-width="12"/>'
            f'<line x1="{cx - 170}" y1="{cy}" x2="{cx + 170}" y2="{cy}" stroke="{INK}" stroke-width="8"/>'
            f'<line x1="{cx - 60}" y1="{cy - 120}" x2="{cx - 60}" y2="{cy + 120}" stroke="{INK}" stroke-width="8"/>'
            f'<line x1="{cx + 60}" y1="{cy - 120}" x2="{cx + 60}" y2="{cy + 120}" stroke="{INK}" stroke-width="8"/>'
            f'<rect x="{cx - 26}" y="{cy - 22}" width="52" height="44" rx="6" fill="#ffd27a" stroke="{INK}" stroke-width="5"/>')


def footprint(x, y, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot})">'
            f'<ellipse cx="0" cy="0" rx="26" ry="40" fill="#5d7893" stroke="{INK}" stroke-width="5"/>'
            + ''.join(f'<circle cx="{tx}" cy="{ty}" r="6" fill="#5d7893" stroke="{INK}" stroke-width="3"/>'
                      for tx, ty in ((-14, -48), (-4, -52), (6, -50), (16, -44)))
            + '</g>')


def hide_wreck(cx, cy):
    """Обломок вертолёта на переднем плане: закрывает героя снизу."""
    return heli(cx, cy, 0.7, -16, 'lying')


# ---------- биты ----------

def beats_pre():
    """21 бит до баннера: (id, субтитры, визуал). Визуал — функция, возвращает SVG-тело."""
    return [
        ('hook', [('ЕСЛИ ТВОЙ ВЕРТОЛЁТ', 'w')],
         lambda: night(3) + blizzard(5, 120) + lantern(230, 900, True, 280) + label()),
        ('wreck', [('УПАЛ В ТАЙГЕ', 'w')],
         lambda: night(7) + heli(560, 1080, 1.0, -14, 'lying') + blizzard(9, 60) + label()),
        ('lantern', [('СВЕТ', 'w'), ('ФОНАРЯ', 'y')],
         lambda: night(9) + heli(520, 1120, 0.85, -12, 'lying') + lantern(330, 980, True, 300) + label()),
        ('hero_listen', [('СЛУШАЙ', 'w'), ('ВНИМАТЕЛЬНО', 'y')],
         lambda: night(11, moon=False) + hero(540, 560, 1.5, 'talk') + label()),
        ('hero_survive', [('ТЫ ЕЩЁ МОЖЕШЬ', 'w'), ('ВЫЖИТЬ', 'y')],
         lambda: night(12, moon=False) + hero(540, 560, 1.5, 'smile') + label()),
        ('hero_mistake', [('ЕСЛИ НЕ', 'w'), ('ОШИБЁШЬСЯ', 'y')],
         lambda: night(14, moon=False) + hero(540, 560, 1.6, 'calm') + label()),
        ('flight_sign', [('ТЫ ЛЕТЕЛ НА СЕВЕР', 'w')],
         lambda: night(13) + wood_sign('ТАЙГА · 300 КМ ДО ЛЮДЕЙ', 540, 420) + heli(560, 1040, 0.6, -4, 'flying') + label()),
        ('vitya_portrait', [('С ПИЛОТОМ', 'w'), ('ВИТЕЙ', 'y')],
         lambda: night(15) + vitya(540, 640, 260, 0) + wood_sign('ВИТЯ · ПИЛОТ', 540, 1000) + label()),
        ('engine_fail', [('ДВИГАТЕЛЬ', 'w'), ('ЗАГЛОХ', 'y')],
         lambda: night(17) + heli(540, 1000, 1.0, -6, 'flying', smoke=True) + sound('ТРЕСК', 540, 640, 120) + label()),
        ('impact', [('УДАР', 'y')],
         lambda: night(19) + heli(540, 1040, 1.1, -22, 'lying') + sound('БУМ', 540, 620, 190, -8) + label()),
        ('vitya_pinned', [('ВИТЮ', 'w'), ('ЗАЖАЛО', 'y')],
         lambda: night(21) + viktor_lying(300, 1160) + heli(600, 1080, 0.95, -18, 'lying') + label()),
        ('radio_silent', [('РАЦИЯ', 'w'), ('МОЛЧИТ', 'y')],
         lambda: night(23, moon=False) + radio(540, 900) + label()),
        ('minus_thirty', [('МИНУС', 'w'), ('ТРИДЦАТЬ', 'y')],
         lambda: night(25) + f'<rect x="300" y="700" width="480" height="150" rx="30" fill="#2a6fd6" stroke="{INK}" stroke-width="10"/>'
                 f'<text x="540" y="800" text-anchor="middle" font-size="110" fill="#fff">−30 °C</text>' + label()),
        ('two_hours', [('ПРОШЛО', 'w'), ('ДВА ЧАСА', 'y')],
         lambda: night(27) + timer('02:00', 540, 820) + label()),
        ('lantern_trees', [('И МЕЖДУ ДЕРЕВЬЯМИ', 'w'), ('ФОНАРЬ', 'y')],
         lambda: night(29) + lantern(540, 900, True, 300) + label()),
        ('not_rescuers', [('ЭТО НЕ', 'w'), ('СПАСАТЕЛИ', 'r')],
         lambda: night(31) + bandit(540, 560, 1.0, True) + label()),
        ('clue_one', [('НОЧЬЮ В МЕТЕЛЬ', 'y')],
         lambda: night(33) + blizzard(35, 260) + badge('УЛИКА №1', 'спасатели не летают ночью') + label()),
        ('clue_two', [('НЕТ ЗВУКА', 'w'), ('МОТОРА', 'y')],
         lambda: night(37) + badge('УЛИКА №2', 'нет звука мотора') + label()),
        ('walked', [('ОНИ ПРИШЛИ', 'w'), ('ПЕШКОМ', 'y')],
         lambda: night(39) + footprint(380, 1200, 8) + footprint(470, 1130, -6) + footprint(560, 1190, 10)
                 + footprint(650, 1120, -4) + label()),
        ('clue_three', [('ВИТЯ СМОТРИТ', 'w'), ('НЕ НА СВЕТ', 'y')],
         lambda: night(41) + badge('УЛИКА №3', 'витя смотрит не на свет') + vitya(540, 800, 180, -1) + label()),
        ('iron_box', [('А НА', 'w'), ('ЖЕЛЕЗНЫЙ ЯЩИК', 'y')],
         lambda: night(43) + crate(540, 1040) + label()),
    ]


def beats_post():
    """9 битов после баннера. Длительности фиксированы, последний — карточка выбора (5 с)."""
    return [
        ('error_one', 2.2, None,
         lambda: svg_error(1, 'КРИЧАТЬ «МЫ ЗДЕСЬ!»')),
        ('hero_shout', 1.8, [('МЫ ЗДЕСЬ!', 'r')],
         lambda: night(45, moon=False) + hero(540, 540, 1.4, 'shout') + sticker('НЕ ДЕЛАЙ', 'no', 540, 1010) + label()),
        ('fire_snow', 2.0, [('ЗАСЫПЬ КОСТЁР', 'y'), ('СНЕГОМ', 'w')],
         lambda: night(47) + campfire(540, 1260, snow=True) + sticker('ДЕЛАЙ: ЗАСЫПЬ КОСТЁР', 'do', 540, 640, 900) + label()),
        ('hide', 1.8, [('СПРЯЧЬСЯ', 'y'), ('ЗА ОБЛОМКАМИ', 'w')],
         lambda: night(49) + hero(300, 760, 1.1, 'calm') + heli(760, 1080, 0.8, -10, 'lying') + label()),
        ('steps', 1.8, [('ШАГИ', 'y')],
         lambda: night(51) + bandit(250, 700, 0.8, True) + bandit(830, 690, 0.8, True)
                 + sound('ХРУСТ', 540, 900, 130, -4) + label()),
        ('closer', 1.8, [('ВСЁ БЛИЖЕ', 'w')],
         lambda: night(53) + bandit(280, 700, 0.8, True) + bandit(540, 640, 1.0, True) + bandit(800, 700, 0.8, True) + label()),
        ('where_box', 2.4, [('ГДЕ ЯЩИК?', 'r')],
         lambda: night(55, moon=False) + bandit(540, 640, 1.2, False)
                 + bubble(300, 380, 'ПИЛОТ… ГДЕ ЯЩИК?', 560, 120) + label()),
        ('lamp_out', 1.4, [('ФОНАРЬ ПОГАС', 'w')],
         lambda: night(57, moon=False) + lantern(540, 900, False, 0) + label(), 0.7),
        ('choice', 5.0, None,
         lambda: svg_choice()),
    ]


def svg_error(num, text):
    return (f'<rect width="{W}" height="{H}" fill="#0a1220"/>'
            f'<rect x="150" y="640" width="780" height="300" rx="36" fill="#ffd21f" stroke="{INK}" stroke-width="14"/>'
            f'<text x="540" y="840" text-anchor="middle" font-size="150" fill="{INK}">ОШИБКА {num}</text>'
            f'<text x="540" y="1040" text-anchor="middle" font-size="46" fill="#fff">{text.upper()}</text>'
            f'<rect x="250" y="1062" width="580" height="8" fill="#ff2b2b"/>' + label())


def svg_choice():
    return (night(59, moon=False) + hero(540, 520, 1.2, 'smile')
            + '<rect x="90" y="1080" width="900" height="300" rx="34" fill="#000" opacity="0.6"/>'
            + '<text x="540" y="1160" text-anchor="middle" font-size="58" fill="#fff">ЧТО ДЕЛАЕШЬ? ПИШИ 1 ИЛИ 2</text>'
            + '<rect x="180" y="1200" width="720" height="84" rx="22" fill="#1f63d8" stroke="' + INK + '" stroke-width="8"/>'
            + '<text x="540" y="1258" text-anchor="middle" font-size="42" fill="#fff">1 · ОТДАТЬ ЯЩИК</text>'
            + '<rect x="180" y="1300" width="720" height="84" rx="22" fill="#d92d20" stroke="' + INK + '" stroke-width="8"/>'
            + '<text x="540" y="1358" text-anchor="middle" font-size="42" fill="#fff">2 · МОЛЧАТЬ</text>'
            + label())


def banner_frame(base_body):
    return (base_body
            + f'<image href="{BANNER}" x="90" y="700" width="900" height="357"/>')


def build():
    pre = beats_pre()
    post = beats_post()
    words = [max(1, sum(len(t.split()) for t, _ in subs)) for _, subs, _ in pre]
    total = sum(words)
    timeline, t = [], 0.0
    OUT.mkdir(parents=True, exist_ok=True)
    idx = 0
    for (bid, subs, vis), w in zip(pre, words):
        dur = BANNER_AT * w / total
        body = vis() + subtitle(subs)
        (OUT / f'beat_{idx:02d}_{bid}.svg').write_text(svg(body), encoding='utf-8')
        timeline.append({'idx': idx, 'id': bid, 'start': round(t, 3), 'end': round(t + dur, 3), 'subs': [s for s, _ in subs]})
        t += dur
        idx += 1
    # баннер: стоп-кадр последнего бита до баннера, затемнение, баннер БУБА VPN
    last_pre = pre[-1][2]()
    (OUT / f'beat_{idx:02d}_banner.svg').write_text(svg(banner_frame(last_pre), dark=0.45), encoding='utf-8')
    timeline.append({'idx': idx, 'id': 'banner', 'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3), 'subs': []})
    idx += 1
    t = BANNER_AT + BANNER_DUR
    for bid, dur, subs, vis in [(p[0], p[1], p[2], p[3]) for p in post]:
        extra = 0.0
        body = vis()
        if subs:
            body += subtitle(subs)
        dark = 0.0
        if bid == 'lamp_out':
            dark = 0.7
        (OUT / f'beat_{idx:02d}_{bid}.svg').write_text(svg(body, dark=dark), encoding='utf-8')
        timeline.append({'idx': idx, 'id': bid, 'start': round(t, 3), 'end': round(t + dur, 3),
                         'subs': [s for s, _ in subs] if subs else []})
        t += dur
        idx += 1
    Path('last-flight/series').mkdir(parents=True, exist_ok=True)
    Path('last-flight/series/part1_beats.json').write_text(json.dumps(
        {'part': 1, 'banner': {'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3)},
         'duration': round(t, 3), 'beats': timeline}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('битов', len(timeline), 'длительность', round(t, 2), 'баннер', BANNER_AT, flush=True)


if __name__ == '__main__':
    build()
