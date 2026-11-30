#!/usr/bin/env python3
"""Старый текст (Аня), сцены с движением. Каждая функция scene(t) возвращает тело SVG для локального
времени t (секунды от начала бита). Персонажи: Аня (рыжие волосы из-под шапки, красный пуховик), Виктор
(пилот, щетина, лётная куртка), Матвей (борода, тулуп, ружьё, лайка), бандиты (балаклавы, фонари, снегоходы).
"""
import math
import random
import sys

sys.path.insert(0, 'last-flight/series')
import anim_v3 as a3  # noqa: E402
import anim_part1 as ap  # noqa: E402
import part1_frames as v1  # noqa: E402
import part1_v2 as v2  # noqa: E402

W, H = 1080, 1920
INK = '#111111'
SKIN, SKIN_SH = '#f3c79c', '#d59f72'


def wrap(body, t, start=0.0, rate=0.09, punch=0.0, punch_t=None):
    return f'<g transform="{a3.cam(t, start, rate, punch, punch_t)}">' + body + '</g>'


def sound(text, x, y, size, rot, t, t0):
    return ap.sound(text, x, y, size, rot, t, t0)


def sticker(text, kind, x, y, w, t, t0):
    return ap.sticker(text, kind, x, y, w, t, t0)


# ---------- Аня ----------

def anya(cx, cy, s, t, mouth='talk', emotion=0.3):
    rx, ry = 100 * s, 108 * s
    breath = math.sin(2 * math.pi * t / 2.6)
    lift = -5 * s * breath
    yb, yE = cy + 0.9 * ry, cy + 3.4 * ry
    g = [f'<g transform="translate(0 {lift:.2f})">']
    body = (f'M{cx - 1.25 * rx:.1f} {yb:.1f} Q{cx - 1.55 * rx:.1f} {cy + 2 * ry:.1f} {cx - 1.4 * rx:.1f} {yE:.1f} '
            f'L{cx + 1.4 * rx:.1f} {yE:.1f} Q{cx + 1.55 * rx:.1f} {cy + 2 * ry:.1f} {cx + 1.25 * rx:.1f} {yb:.1f} Z')
    g.append(f'<path d="{body}" fill="url(#jacket)" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    for k in range(1, 6):
        yy = yb + (yE - yb) * k / 6
        g.append(f'<path d="M{cx - 1.42 * rx:.1f} {yy:.1f} Q{cx:.1f} {yy + 8 * s:.1f} {cx + 1.42 * rx:.1f} {yy:.1f}" '
                 f'stroke="#7d1717" stroke-width="{4 * s:.1f}" fill="none" opacity="0.7"/>')
    g.append(f'<line x1="{cx:.1f}" y1="{yb + 0.4 * ry:.1f}" x2="{cx:.1f}" y2="{yE:.1f}" stroke="#6e1313" stroke-width="{5 * s:.1f}"/>')
    g.append(f'<g transform="rotate({1.2 * math.sin(2 * math.pi * t / 3.4):.2f} {cx:.1f} {yb:.1f})">')
    # рыжие волосы из-под шапки до плеч
    for sx in (-1, 1):
        g.append(f'<path d="M{cx + sx * 0.9 * rx:.1f} {cy - 0.2 * ry:.1f} Q{cx + sx * 1.35 * rx:.1f} {cy + 0.8 * ry:.1f} '
                 f'{cx + sx * 1.1 * rx:.1f} {cy + 1.6 * ry:.1f} L{cx + sx * 0.8 * rx:.1f} {cy + 1.2 * ry:.1f} Z" '
                 f'fill="#b5562f" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{SKIN_SH}" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx - 0.1 * rx:.1f}" cy="{cy:.1f}" rx="{0.92 * rx:.1f}" ry="{0.98 * ry:.1f}" fill="{SKIN}"/>')
    # шапка с отворотом
    g.append(f'<path d="M{cx - 1.0 * rx:.1f} {cy - 0.1 * ry:.1f} Q{cx - 1.02 * rx:.1f} {cy - 1.18 * ry:.1f} {cx:.1f} {cy - 1.15 * ry:.1f} '
             f'Q{cx + 1.02 * rx:.1f} {cy - 1.18 * ry:.1f} {cx + 1.0 * rx:.1f} {cy - 0.1 * ry:.1f} Q{cx:.1f} {cy + 0.2 * ry:.1f} '
             f'{cx - 1.0 * rx:.1f} {cy - 0.1 * ry:.1f} Z" fill="#c2402c" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 1.02 * rx:.1f} {cy - 0.24 * ry:.1f} Q{cx:.1f} {cy - 0.02 * ry:.1f} {cx + 1.02 * rx:.1f} {cy - 0.24 * ry:.1f} '
             f'L{cx + 1.04 * rx:.1f} {cy + 0.04 * ry:.1f} Q{cx:.1f} {cy + 0.24 * ry:.1f} {cx - 1.04 * rx:.1f} {cy + 0.04 * ry:.1f} Z" '
             f'fill="#e25a40" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    blink = a3.blink_open(t)
    for sx in (-0.4, 0.4):
        ex, ey = cx + sx * rx, cy + 0.04 * ry
        g.append(f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="{0.2 * rx:.1f}" ry="{0.26 * ry:.1f}" fill="#fff" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
        g.append(f'<circle cx="{ex + 3 * s:.1f}" cy="{ey + 4 * s:.1f}" r="{0.1 * rx:.1f}" fill="#2c4a6a"/>')
        g.append(f'<circle cx="{ex + 5 * s:.1f}" cy="{ey + 6 * s:.1f}" r="{0.05 * rx:.1f}" fill="{INK}"/>')
        if blink < 0.5:
            g.append(f'<rect x="{ex - 0.22 * rx:.1f}" y="{ey - 0.3 * ry:.1f}" width="{0.44 * rx:.1f}" height="{0.6 * ry:.1f}" fill="{SKIN}"/>'
                     f'<line x1="{ex - 0.2 * rx:.1f}" y1="{ey + 0.02 * ry:.1f}" x2="{ex + 0.2 * rx:.1f}" y2="{ey + 0.02 * ry:.1f}" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
        by = cy - 0.44 * ry - 6 * s * emotion
        g.append(f'<path d="M{ex - 0.3 * rx:.1f} {by:.1f} Q{ex:.1f} {by - 12 * s:.1f} {ex + 0.3 * rx:.1f} {by:.1f}" '
                 f'stroke="#5a3520" stroke-width="{7 * s:.1f}" fill="none" stroke-linecap="round"/>')
    g.append(f'<circle cx="{cx - 0.62 * rx:.1f}" cy="{cy + 0.3 * ry:.1f}" r="{0.16 * rx:.1f}" fill="#ff8a8a" opacity="0.4"/>')
    g.append(f'<circle cx="{cx + 0.62 * rx:.1f}" cy="{cy + 0.3 * ry:.1f}" r="{0.16 * rx:.1f}" fill="#ff8a8a" opacity="0.4"/>')
    my = cy + 0.56 * ry
    if mouth == 'shout':
        g.append(f'<ellipse cx="{cx:.1f}" cy="{my + 6 * s:.1f}" rx="{0.22 * rx:.1f}" ry="{0.2 * ry:.1f}" fill="#4a0f10" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
    elif mouth == 'whisper':
        g.append(f'<ellipse cx="{cx:.1f}" cy="{my:.1f}" rx="{0.1 * rx:.1f}" ry="{0.07 * ry:.1f}" fill="#5a1f1f" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
    elif mouth == 'talk':
        mo = max(0.0, 0.5 + 0.5 * math.sin(2 * math.pi * 4.2 * t)) * (0.6 + 0.4 * math.sin(2 * math.pi * 0.9 * t + 1))
        ry_m = (0.04 + 0.13 * mo) * ry
        g.append(f'<ellipse cx="{cx:.1f}" cy="{my:.1f}" rx="{0.2 * rx:.1f}" ry="{ry_m:.1f}" fill="#5a1f1f" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
    else:
        g.append(f'<path d="M{cx - 0.2 * rx:.1f} {my:.1f} Q{cx:.1f} {my + 0.14 * ry:.1f} {cx + 0.2 * rx:.1f} {my:.1f}" '
                 f'stroke="{INK}" stroke-width="{6 * s:.1f}" fill="none" stroke-linecap="round"/>')
    g.append(a3.steam(cx, my - 0.2 * ry, t, s))
    g.append('</g></g>')
    return ''.join(g)


def anya_room(t, mouth='talk', emotion=0.3, extra=''):
    body = [a3.log_wall(), '<circle cx="150" cy="620" r="760" fill="url(#warm)"/>',
            a3.window(640, 180, 340, 360, t, seed=21), anya(540, 760, 2.05, t, mouth, emotion), extra]
    return wrap(''.join(body), t)


# ---------- Матвей, лайка, снегоход ----------

def matvey(cx, cy, s, t, mouth='calm'):
    rx, ry = 100 * s, 108 * s
    yb, yE = cy + 0.9 * ry, cy + 3.4 * ry
    g = []
    g.append(f'<path d="M{cx - 1.5 * rx:.1f} {yb:.1f} Q{cx - 1.8 * rx:.1f} {cy + 2 * ry:.1f} {cx - 1.6 * rx:.1f} {yE:.1f} '
             f'L{cx + 1.6 * rx:.1f} {yE:.1f} Q{cx + 1.8 * rx:.1f} {cy + 2 * ry:.1f} {cx + 1.5 * rx:.1f} {yb:.1f} Z" '
             f'fill="#6b4a2a" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 1.2 * rx:.1f} {yb:.1f} Q{cx:.1f} {yb - 0.4 * ry:.1f} {cx + 1.2 * rx:.1f} {yb:.1f} '
             f'L{cx + 1.3 * rx:.1f} {yb + 0.5 * ry:.1f} Q{cx:.1f} {yb + 0.2 * ry:.1f} {cx - 1.3 * rx:.1f} {yb + 0.5 * ry:.1f} Z" '
             f'fill="#e9e2d0" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{SKIN}" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 1.02 * rx:.1f} {cy + 0.1 * ry:.1f} Q{cx - 0.9 * rx:.1f} {cy + 1.25 * ry:.1f} {cx:.1f} {cy + 1.2 * ry:.1f} '
             f'Q{cx + 0.9 * rx:.1f} {cy + 1.25 * ry:.1f} {cx + 1.02 * rx:.1f} {cy + 0.1 * ry:.1f} '
             f'Q{cx:.1f} {cy + 0.5 * ry:.1f} {cx - 1.02 * rx:.1f} {cy + 0.1 * ry:.1f} Z" fill="#d9d4c7" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 1.05 * rx:.1f} {cy - 0.5 * ry:.1f} Q{cx:.1f} {cy - 1.25 * ry:.1f} {cx + 1.05 * rx:.1f} {cy - 0.5 * ry:.1f} '
             f'L{cx + 1.0 * rx:.1f} {cy - 0.15 * ry:.1f} Q{cx:.1f} {cy - 0.35 * ry:.1f} {cx - 1.0 * rx:.1f} {cy - 0.15 * ry:.1f} Z" '
             f'fill="#7a5632" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
    for sx in (-0.42, 0.42):
        gx, gy = cx + sx * rx, cy + 0.02 * ry
        g.append(f'<circle cx="{gx:.1f}" cy="{gy:.1f}" r="{0.2 * rx:.1f}" fill="#fff" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
        g.append(f'<circle cx="{gx + 3 * s:.1f}" cy="{gy + 3 * s:.1f}" r="{0.09 * rx:.1f}" fill="{INK}"/>')
        g.append(f'<path d="M{gx - 0.3 * rx:.1f} {gy - 0.3 * ry:.1f} Q{gx:.1f} {gy - 0.38 * ry:.1f} {gx + 0.3 * rx:.1f} {gy - 0.3 * ry:.1f}" '
                 f'stroke="#8a8a8a" stroke-width="{8 * s:.1f}" fill="none" stroke-linecap="round"/>')
    g.append(f'<path d="M{cx - 0.2 * rx:.1f} {cy + 0.5 * ry:.1f} Q{cx:.1f} {cy + 0.42 * ry:.1f} {cx + 0.2 * rx:.1f} {cy + 0.5 * ry:.1f}" '
             f'stroke="{INK}" stroke-width="{5 * s:.1f}" fill="none"/>')
    g.append(f'<line x1="{cx + 1.1 * rx:.1f}" y1="{cy + 3.4 * ry:.1f}" x2="{cx - 1.0 * rx:.1f}" y2="{cy - 0.6 * ry:.1f}" '
             f'stroke="#3a2a1a" stroke-width="{16 * s:.1f}" stroke-linecap="round"/>')
    g.append(f'<line x1="{cx + 1.1 * rx:.1f}" y1="{cy + 3.4 * ry:.1f}" x2="{cx - 1.0 * rx:.1f}" y2="{cy - 0.6 * ry:.1f}" '
             f'stroke="#999" stroke-width="{4 * s:.1f}" stroke-linecap="round" opacity="0.6"/>')
    return ''.join(g)


def dog(x, y, s=1.0, bark=False, t=0.0):
    g = [f'<g transform="translate({x} {y}) scale({s})">',
         f'<path d="M-120 60 Q-150 -40 -60 -90 Q0 -130 80 -90 Q150 -40 130 60 Z" fill="#d7dde6" stroke="{INK}" stroke-width="10"/>',
         f'<path d="M-60 -60 L-70 -180 L-30 -110 Z" fill="#8e98a6" stroke="{INK}" stroke-width="8"/>',
         f'<path d="M30 -110 L60 -190 L80 -100 Z" fill="#8e98a6" stroke="{INK}" stroke-width="8"/>',
         f'<circle cx="-10" cy="-70" r="8" fill="#5ab4ff"/><circle cx="50" cy="-70" r="8" fill="#5ab4ff"/>',
         f'<path d="M-30 -40 Q0 -20 30 -40" stroke="{INK}" stroke-width="6" fill="none"/>']
    if bark:
        mo = 0.5 + 0.5 * math.sin(2 * math.pi * 5 * t)
        g.append(f'<ellipse cx="10" cy="-30" rx="26" ry="{8 + 18 * mo:.1f}" fill="#5a1f1f" stroke="{INK}" stroke-width="5"/>')
    g.append('</g>')
    return ''.join(g)


def snowmobile(x, y, s=1.0, lights=True, t=0.0):
    g = [f'<g transform="translate({x} {y}) scale({s})">']
    if lights:
        g.append(f'<circle cx="170" cy="-20" r="150" fill="url(#glow)"/>')
    g.append(f'<path d="M-160 20 Q-120 -60 0 -50 L130 -40 Q170 -20 160 30 L-140 40 Z" fill="#c63a2c" stroke="{INK}" stroke-width="10"/>')
    g.append(f'<path d="M-90 -40 Q-40 -110 40 -90 L40 -40 Z" fill="#2a2f38" stroke="{INK}" stroke-width="8"/>')
    g.append(f'<line x1="120" y1="-60" x2="150" y2="-130" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>')
    g.append(f'<line x1="-180" y1="60" x2="180" y2="60" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>')
    g.append(f'<circle cx="165" cy="-20" r="22" fill="#fff6c4" stroke="{INK}" stroke-width="6"/>')
    g.append('</g>')
    return ''.join(g)


def bandit_shout(cx, cy, s, t):
    body = a3.bandit_fig(cx, cy, s, lantern=True, t=t)
    mo = 0.5 + 0.5 * math.sin(2 * math.pi * 6 * t)
    mouth = (f'<ellipse cx="{cx:.1f}" cy="{cy + 0.42 * 98 * s:.1f}" rx="{0.16 * 88 * s:.1f}" ry="{(0.06 + 0.12 * mo) * 98 * s:.1f}" '
             f'fill="#4a0f10" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
    return body + mouth


# ---------- места и предметы ----------

def headlights_scene(t, n=3):
    g = [f'<rect width="{W}" height="{H}" fill="#070d18"/>', a3.spruce_band(31, 1150, 14, 240, 420, '#0b1b2c'),
         a3.snow_ground(1200)]
    for k in range(n):
        x = 200 + k * 300 + 40 * math.sin(t * 2 + k)
        g.append(snowmobile(x, 980 + 30 * k, 1.0 + 0.1 * k, True, t))
    g.append(a3.snowfall(t, n=160, seed=31, speed=240, wind=60))
    return wrap(''.join(g), t, rate=0.05)


def gold_scene(t):
    lid = -30 * min(1.0, t / 0.6)
    g = [a3.log_wall('#3e2615'),
         '<rect x="170" y="1080" width="740" height="360" fill="#6b4226" stroke="#111" stroke-width="12"/>']
    for k in range(4):
        x = 230 + k * 170
        shine = 0.5 + 0.5 * math.sin(2 * math.pi * t / 1.2 + k)
        g.append(f'<rect x="{x}" y="1200" width="150" height="90" rx="14" fill="#f2c230" stroke="#111" stroke-width="8"/>')
        g.append(f'<rect x="{x + 16}" y="1214" width="60" height="16" rx="6" fill="#fff6c4" opacity="{0.4 + 0.5 * shine:.2f}"/>')
    g.append(f'<g transform="rotate({lid:.1f} 170 1080)"><rect x="170" y="1040" width="740" height="40" fill="#8a5a33" stroke="#111" stroke-width="10"/></g>')
    return wrap(''.join(g), t)


def hut_scene(t, stove=True, dark_lamp=False):
    fl = 0.7 + 0.3 * math.sin(2 * math.pi * t / 0.4)
    g = [a3.log_wall('#5a3a20'), '<rect x="0" y="1420" width="1080" height="500" fill="#4f2f18" stroke="#2a180b" stroke-width="8"/>',
         '<rect x="120" y="1030" width="520" height="90" rx="14" fill="#8a5a33" stroke="#111" stroke-width="8"/>',
         '<rect x="80" y="980" width="600" height="60" rx="10" fill="#6b4226" stroke="#111" stroke-width="8"/>']
    g.append(v1.viktor_lying(380, 1000))
    if stove:
        g.append('<rect x="700" y="1000" width="260" height="360" rx="20" fill="#2e3440" stroke="#111" stroke-width="10"/>')
        g.append(f'<circle cx="830" cy="1220" r="180" fill="url(#glow)" opacity="{fl:.2f}"/>')
        g.append('<rect x="790" y="1150" width="80" height="120" rx="8" fill="#15181e" stroke="#111" stroke-width="6"/>')
        g.append(f'<path d="M800 1270 Q790 1200 820 1170 Q818 1220 840 1210 Q860 1180 866 1270 Z" fill="#ffb020" opacity="{fl:.2f}"/>')
    if dark_lamp:
        g.append('<rect width="1080" height="1920" fill="#000" opacity="0.5"/>')
    return wrap(''.join(g), t)


def trapdoor_scene(t):
    g = ['<rect width="1080" height="1920" fill="#4f2f18"/>']
    for i in range(0, 1920, 90):
        g.append(f'<line x1="0" y1="{i}" x2="1080" y2="{i}" stroke="#2a180b" stroke-width="6"/>')
    open_ = min(1.0, t / 0.8)
    g.append('<rect x="170" y="860" width="740" height="520" rx="10" fill="#050505" stroke="#111" stroke-width="12"/>')
    g.append(f'<g transform="rotate({-100 * open_:.1f} 170 860)"><rect x="170" y="840" width="740" height="30" fill="#7a4f2a" stroke="#111" stroke-width="8"/></g>')
    g.append('<line x1="300" y1="900" x2="300" y2="1300" stroke="#8a5a33" stroke-width="16"/>')
    g.append(f'<circle cx="540" cy="1020" r="60" fill="#e6b088" stroke="#111" stroke-width="8"/>')
    g.append(a3.heli_part(540, 1000))
    return wrap(''.join(g), t)


def tunnel_scene(t):
    g = ['<rect width="1080" height="1920" fill="#120c07"/>']
    rnd = random.Random(44)
    for k in range(18):
        x = rnd.uniform(0, 1080)
        y = rnd.uniform(0, 1920)
        g.append(f'<path d="M{x:.0f} {y:.0f} q{rnd.uniform(-80, 80):.0f} {rnd.uniform(60, 180):.0f} {rnd.uniform(-60, 60):.0f} {rnd.uniform(120, 260):.0f}" '
                 f'stroke="#4a3320" stroke-width="{rnd.uniform(6, 16):.0f}" fill="none" stroke-linecap="round"/>')
    g.append(f'<rect x="0" y="0" width="1080" height="1920" fill="url(#warm)" opacity="0.15"/>')
    g.append(a3.hero(540, 900, 1.6, t, mouth='whisper', emotion=0.6))
    return wrap(''.join(g), t, rate=0.05)


def river_scene(t, crack=1.0):
    g = [a3.sky_moon(), '<rect x="0" y="1000" width="1080" height="920" fill="#a9d7f0"/>',
         '<rect x="0" y="1000" width="1080" height="40" fill="#7fb9dd"/>']
    for k in range(5):
        x = 80 + k * 200
        g.append(f'<path d="M{x} 1040 L{x + 60 + 20 * k} {1300 + 40 * k} L{x + 20} {1500}" stroke="#2f5f80" stroke-width="5" fill="none" '
                 f'stroke-dasharray="{300 * crack:.0f} 9999"/>')
    g.append(a3.snowfall(t, n=60, seed=45, speed=120, wind=20))
    return wrap(''.join(g), t, rate=0.04)


def splash_scene(t):
    g = [f'<rect width="{W}" height="{H}" fill="#0c2a3e"/>']
    g.append(v2.snow_burst(540, 1000, 420 * min(1.0, t / 0.3) + 60, color='#e8f6ff'))
    for k in range(8):
        y = 1500 - 120 * ((t * 1.5 + k * 0.2) % 1.0)
        g.append(f'<circle cx="{200 + k * 100}" cy="{y:.0f}" r="{14 + k % 3 * 6}" fill="none" stroke="#e8f6ff" stroke-width="6" opacity="0.8"/>')
    return wrap(''.join(g), t, rate=0.05)


def hand_water_scene(t):
    g = [f'<rect width="{W}" height="{H}" fill="#0c2a3e"/>',
         '<rect x="0" y="1120" width="1080" height="800" fill="#1b4a66" stroke="#0a1f2e" stroke-width="6"/>']
    reach = min(1.0, t / 0.6)
    g.append(f'<rect x="{480 - 80 * reach:.0f}" y="600" width="220" height="{600 * reach:.0f}" rx="60" fill="#2b3a4f" stroke="#111" stroke-width="10"/>')
    g.append(f'<ellipse cx="{540 - 60 * reach:.0f}" cy="{600 + 600 * reach:.0f}" rx="90" ry="70" fill="#e6b088" stroke="#111" stroke-width="8"/>')
    for k in range(3):
        r = 40 + 60 * ((t * 1.2 + k * 0.3) % 1.0)
        g.append(f'<circle cx="540" cy="1180" r="{r:.0f}" fill="none" stroke="#bfe6ff" stroke-width="5" opacity="0.7"/>')
    return wrap(''.join(g), t, rate=0.05)


def dawn_heli_scene(t):
    g = ['<defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3f66"/>'
         '<stop offset="0.6" stop-color="#e88a4a"/><stop offset="1" stop-color="#ffd6a0"/></linearGradient></defs>',
         '<rect width="1080" height="1920" fill="url(#dawn)"/>', a3.spruce_band(46, 1220, 14, 240, 400, '#1a2c3e'),
         a3.snow_ground(1300), a3.heli_big(560 - 60 * t, 760 + 20 * math.sin(t), 1.1, -6, broken=False)]
    g.append(a3.snowfall(t, n=120, seed=47, speed=200, wind=30))
    return wrap(''.join(g), t, rate=0.05)


def window_beam_scene(t):
    beam = min(1.0, t / 0.8)
    g = [a3.log_wall('#4a2c16'), a3.window(190, 380, 700, 900, t, seed=9),
         f'<polygon points="540,1280 260,380 820,380" fill="#ffd27a" opacity="{0.25 * beam:.2f}"/>']
    return wrap(''.join(g), t)


def cabin_flicker_scene(t):
    # свет мигает и гаснет: провал яркости не длиннее полупериода (≈0.09 с), сплошной черноты нет
    flick = 0.5 + 0.5 * math.sin(2 * math.pi * t / 0.18)
    amp = min(0.55, 0.2 + 0.35 * t / 1.2)
    g = [ap.cabin_scene(t), f'<rect width="1080" height="1920" fill="#000" opacity="{(1 - flick) * amp:.2f}"/>']
    return ''.join(g)


def cabin_smoke_scene(t):
    g = [ap.cabin_scene(t), a3.smoke(900, 900, t, n=6, rise=200, s=1.3),
         sound('КАШЛЯНУЛ', 540, 1120, 130, -5, t, 0.2)]
    return ''.join(g)


def dark_scene(t):
    # свет погас, ночь за окном видна: тёмно-синий кадр со снегом (не чёрный)
    fade = max(0.0, 1 - t / 0.4)
    g = ['<rect width="1080" height="1920" fill="#132440"/>',
         f'<circle cx="540" cy="960" r="260" fill="url(#glow)" opacity="{0.6 * fade:.2f}"/>',
         a3.snowfall(t, n=150, seed=29, speed=200, wind=30)]
    return ''.join(g)


def banner_scene(t):
    # стоп-кадр баннера: окно, мерцание и снег продолжают двигаться, баннер чуть покачивается
    sc = a3.spring(t, 0.0)
    bob = 5 * math.sin(2 * math.pi * t / 1.6)
    banner = f'<image href="{ap.BANNER}" x="90" y="700" width="900" height="357"/>'
    banner_g = (f'<g transform="translate(0 {bob:.1f}) translate(540 878) scale({sc:.3f}) translate(-540 -878)">'
                f'{banner}</g>')
    return (ap.window_red_scene(t) + '<rect width="1080" height="1920" fill="#000" opacity="0.45"/>'
            + a3.snowfall(t, n=160, seed=31, speed=260, wind=40) + banner_g)


def crate_scene(t):
    # ящик под сиденьем: пульсирующий красный свет, покачивание и снег, чтобы кадр не замирал
    glow = 0.5 + 0.5 * math.sin(2 * math.pi * t / 1.6)
    bob = 6 * math.sin(2 * math.pi * t / 1.3)
    body = ['<rect width="1080" height="1920" fill="#0b1626"/>',
            f'<circle cx="540" cy="1040" r="520" fill="url(#redglow)" opacity="{0.4 + 0.5 * glow:.2f}"/>',
            f'<g transform="translate(0 {bob:.1f}) translate(540 960) scale(2.0) translate(-540 -1040)">'
            + v1.crate(540, 1040) + '</g>',
            a3.snowfall(t, n=120, seed=41, speed=240, wind=40)]
    return ap.wrap(''.join(body), t)


def viktor_scene(t):
    # портрет пилота: снег продолжает падать, кадр не замирает
    return ap.vitya_scene(t) + a3.snowfall(t, n=160, seed=13, speed=260, wind=40)


def blackout(t):
    # свет погас: чистая чернота 0.3–0.5 с в конце части
    return '<rect width="1080" height="1920" fill="#000"/>'


def ice_crack_scene(t):
    return river_scene(t, crack=min(1.0, t / 0.5)) + sound('ТРЕСК', 540, 900, 170, -6, t, 0.1)


def hood_scene(t):
    g = [f'<rect width="{W}" height="{H}" fill="#0c2a3e"/>',
         f'<path d="M280 760 Q540 520 800 760 L820 1500 L260 1500 Z" fill="url(#jacket)" stroke="#111" stroke-width="12"/>',
         f'<path d="M360 800 Q540 640 720 800 Q540 740 360 800 Z" fill="#7d1717" stroke="#111" stroke-width="8"/>']
    for k in range(5):
        g.append(f'<line x1="{300 + k * 110}" y1="{1200 + 40 * math.sin(t * 3 + k)}" x2="{320 + k * 110}" y2="{1520}" stroke="#bfe6ff" stroke-width="6" opacity="0.8"/>')
    return wrap(''.join(g), t, rate=0.05)


def chase_scene(t):
    g = [a3.sky_moon(), a3.snow_ground(1200), snowmobile(300 + 300 * t, 1000, 1.1, True, t),
         snowmobile(60 + 250 * t, 1200, 1.0, True, t), a3.snowfall(t, n=140, seed=48, speed=260, wind=80)]
    g.append(sound('ВЖУХ', 540, 860, 140, -6, t, 0.1))
    return wrap(''.join(g), t, rate=0.06)


def sled_scene(t):
    g = [a3.sky_moon(), a3.spruce_band(49, 1150, 16, 240, 420, '#0f2236'), a3.snow_ground(1280),
         '<rect x="260" y="1120" width="560" height="60" rx="18" fill="#8a5a33" stroke="#111" stroke-width="10"/>',
         '<path d="M240 1180 Q260 1260 340 1260 L740 1260 Q820 1260 820 1180 Z" fill="#6b4226" stroke="#111" stroke-width="10"/>',
         f'<g transform="translate({-40 * math.sin(t):.1f} 0)">' + v1.viktor_lying(540, 1080) + '</g>',
         a3.snowfall(t, n=120, seed=50, speed=220, wind=40)]
    return wrap(''.join(g), t)


def gold_only_scene(t):
    return gold_scene(t)


SCENES_EXTRA = {
    'headlights': headlights_scene, 'gold': gold_scene, 'hut': hut_scene, 'trapdoor': trapdoor_scene,
    'tunnel': tunnel_scene, 'river': river_scene, 'splash': splash_scene, 'hand_water': hand_water_scene,
    'dawn_heli': dawn_heli_scene, 'window_beam': window_beam_scene, 'cabin_flicker': cabin_flicker_scene,
    'cabin_smoke': cabin_smoke_scene, 'dark': dark_scene, 'ice_crack': ice_crack_scene, 'hood': hood_scene,
    'chase': chase_scene, 'sled': sled_scene,
}
