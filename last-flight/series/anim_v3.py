#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС, часть 1, v3: кадры с движением для проверки (без голоса).

  python3 last-flight/series/anim_v3.py      (из корня репозитория)

Что движется: камера (наезд 0.25% за кадр, толчок на ключевом слове), дыхание, моргание каждые
~3.2 с, пар изо рта, рот (условный ритм — синхрона с голосом пока нет), качание головы и лампы,
снег и дым, пружинные появления знака, тряска на ударе. Клип 0–5 с, без звука.
Персонажи: герой с бровями, ушами, румянцем, радужкой, шапкой с отворотом, стёганым пуховиком,
молнией и шарфом с двумя концами; бандиты в балаклавах и куртках с фонарями.
"""
import math
import random
import subprocess
from pathlib import Path

W, H = 1080, 1920
INK = '#111111'
SKIN, SKIN_SH = '#f3c79c', '#d59f72'
FONT = 'file:///home/user/YouTube-videos/public/late/Montserrat-ExtraBold-latin.woff2'
OUT = Path('last-flight/series/v3')
FRAMES = OUT / 'frames'
FRAMES.mkdir(parents=True, exist_ok=True)
import sys
sys.path.insert(0, 'last-flight/series')
import part1_frames as v1  # noqa: E402  медальон Вити
FPS = 30
CLIP_SEC = 5.0


def defs():
    return ('<defs>'
            "<style>@font-face{font-family:'MontserratEB';src:url('" + FONT + "') format('woff2');}"
            "text{font-family:'MontserratEB',sans-serif;}</style>"
            '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050d18"/>'
            '<stop offset="0.6" stop-color="#14304f"/><stop offset="1" stop-color="#2c4d72"/></linearGradient>'
            '<radialGradient id="moon"><stop offset="0" stop-color="#fff6d6" stop-opacity="0.6"/>'
            '<stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.95"/>'
            '<stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="warm"><stop offset="0" stop-color="#ff9a3c" stop-opacity="0.6"/>'
            '<stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>'
            '<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f5d34"/>'
            '<stop offset="0.5" stop-color="#6d4325"/><stop offset="1" stop-color="#3a2212"/></linearGradient>'
            '<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7fbff"/>'
            '<stop offset="1" stop-color="#b3cbe3"/></linearGradient>'
            '<linearGradient id="jacket" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e84545"/>'
            '<stop offset="1" stop-color="#a51f1f"/></linearGradient>'
            '<linearGradient id="hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e4470"/>'
            '<stop offset="1" stop-color="#1a2640"/></linearGradient>'
            '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a33"/><stop offset="1" stop-color="#5a3a20"/></linearGradient>'
            '<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7edf4"/>'
            '<stop offset="1" stop-color="#8e9bab"/></linearGradient>'
            '</defs>')


# ---------- движение ----------

def spring(t, t0, dur=0.42):
    if t < t0:
        return 0.0
    x = min(1.0, (t - t0) / dur)
    return 1.0 if x >= 1.0 else 1 - math.exp(-6 * x) * math.cos(9 * x)


def cam(t, t_start, rate=0.09, punch=0.0, punch_t=None):  # 0.09 за секунду = ~0.3% за кадр при 30 fps
    z = 1 + rate * max(0.0, t - t_start)
    if punch_t is not None:
        z += punch * max(0.0, 1 - abs(t - punch_t) / 0.2)
    return f'translate(540 960) scale({z:.4f}) translate(-540 -960)'


def shake(t, t_imp, amp=16.0, dur=0.3):
    if not (t_imp <= t < t_imp + dur):
        return 0.0, 0.0
    a = amp * (1 - (t - t_imp) / dur)
    return a * math.sin(97 * t), a * math.cos(113 * t)


def blink_open(t, period=3.2, close=0.13):
    """1 — глаз открыт, 0 — закрыт (моргание каждые ~3.2 с)."""
    p = t % period
    return 0.0 if p < close else 1.0


def snowfall(t, n=180, seed=7, speed=230.0, wind=38.0, alpha=0.9, box=None):
    rnd = random.Random(seed)
    out = []
    x0, y0_, x1, y1 = box if box else (0, 0, W, H)
    for _ in range(n):
        x_s = rnd.uniform(x0, x1)
        y_s = rnd.uniform(y0_, y1)
        r = rnd.uniform(2.2, 6.5)
        ph = rnd.uniform(0, 6.28)
        y = y0_ + ((y_s - y0_ + speed * (r / 4) * t) % (y1 - y0_))
        x = x0 + ((x_s - x0 + wind * t + 26 * math.sin(1.7 * t + ph)) % (x1 - x0))
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#ffffff" opacity="{alpha * rnd.uniform(0.5, 1):.2f}"/>')
    return ''.join(out)


def smoke(x, y, t, n=6, period=1.6, rise=170.0, s=1.0):
    out = []
    for k in range(n):
        age = (t + k * period / n) % period
        yy = y - rise * s * age / period
        r = (30 + 60 * age / period) * s
        op = 0.55 * (1 - age / period)
        out.append(f'<circle cx="{x + 18 * s * math.sin(3 * age + k):.1f}" cy="{yy:.1f}" r="{r:.1f}" fill="#e6ecf2" opacity="{op:.2f}"/>')
    return ''.join(out)


def steam(x, y, t, s=1.0, n=3):
    out = []
    for k in range(n):
        age = (t + k * 0.5) % 1.5
        xx = x + math.sin(age * 4 + k) * 20 * s
        yy = y - age * 120 * s
        r = (14 + 30 * age / 1.5) * s
        op = max(0.0, 0.6 * (1 - age / 1.5))
        out.append(f'<circle cx="{xx:.1f}" cy="{yy:.1f}" r="{r:.1f}" fill="#ffffff" opacity="{op:.2f}"/>')
    return ''.join(out)


def lantern_hang(x, y, t, s=1.0, on=True):
    sway = 2.5 * math.sin(2 * math.pi * t / 2.1)
    g = [f'<g transform="rotate({sway:.2f} {x} {y - 120 * s})">',
         f'<line x1="{x}" y1="{y - 120 * s}" x2="{x}" y2="{y - 30 * s}" stroke="{INK}" stroke-width="{6 * s}"/>']
    if on:
        g.append(f'<circle cx="{x}" cy="{y}" r="{200 * s}" fill="url(#glow)"/>')
    g.append(f'<rect x="{x - 16 * s}" y="{y - 44 * s}" width="{32 * s}" height="{18 * s}" rx="{6 * s}" fill="#333" stroke="{INK}" stroke-width="{5 * s}"/>')
    g.append(f'<circle cx="{x}" cy="{y}" r="{30 * s}" fill="{"#ffd27a" if on else "#3a3a3a"}" stroke="{INK}" stroke-width="{7 * s}"/>')
    g.append('</g>')
    return ''.join(g)


# ---------- фон ----------

def tree(x, base, h, w, color):
    t = base - h
    d = (f'M{x:.0f} {t:.0f} L{x - w * 0.42:.0f} {t + h * 0.32:.0f} L{x - w * 0.25:.0f} {t + h * 0.32:.0f} '
         f'L{x - w * 0.55:.0f} {t + h * 0.62:.0f} L{x - w * 0.3:.0f} {t + h * 0.62:.0f} L{x - w * 0.62:.0f} {base:.0f} '
         f'L{x + w * 0.62:.0f} {base:.0f} L{x + w * 0.3:.0f} {t + h * 0.62:.0f} L{x + w * 0.55:.0f} {t + h * 0.62:.0f} '
         f'L{x + w * 0.25:.0f} {t + h * 0.32:.0f} L{x + w * 0.42:.0f} {t + h * 0.32:.0f} Z')
    light = (f'M{x:.0f} {t:.0f} L{x + w * 0.42:.0f} {t + h * 0.32:.0f} L{x + w * 0.25:.0f} {t + h * 0.32:.0f} Z')
    return (f'<path d="{d}" fill="{color}"/>'
            f'<path d="{light}" fill="#2d5376" opacity="0.45"/>')


def spruce_band(seed, base, count, hmin, hmax, color):
    rnd = random.Random(seed)
    return ''.join(tree(rnd.uniform(-60, W + 60), base + rnd.uniform(-20, 20), rnd.uniform(hmin, hmax),
                        rnd.uniform(hmin, hmax) * 0.5, color) for _ in range(count))


def sky_moon():
    return ('<rect width="1080" height="1920" fill="url(#sky)"/>'
            '<circle cx="840" cy="250" r="260" fill="url(#moon)"/>'
            '<circle cx="840" cy="250" r="92" fill="#f4efcf"/>'
            '<circle cx="818" cy="232" r="14" fill="#e4dcb4" opacity="0.7"/>'
            '<circle cx="862" cy="276" r="20" fill="#e4dcb4" opacity="0.6"/>')


def snow_ground(y_top=1080):
    g = [f'<path d="M0 {y_top} Q270 {y_top - 50} 540 {y_top - 8} T1080 {y_top - 22} V1920 H0 Z" fill="url(#snow)"/>']
    g.append(f'<ellipse cx="260" cy="{y_top + 130}" rx="340" ry="70" fill="#8ea9c4" opacity="0.35"/>')
    g.append(f'<ellipse cx="820" cy="{y_top + 260}" rx="380" ry="80" fill="#8ea9c4" opacity="0.3"/>')
    g.append(f'<path d="M0 1420 Q520 1370 1080 1440 V1920 H0 Z" fill="#c3d7ea" opacity="0.5"/>')
    return ''.join(g)


def log_wall(base='url(#wall)'):
    g = [f'<rect width="{W}" height="{H}" fill="{base}"/>']
    for i in range(0, H, 92):
        g.append(f'<rect x="0" y="{i}" width="{W}" height="86" fill="#7b4b28" opacity="0.45"/>')
        g.append(f'<line x1="0" y1="{i + 14}" x2="{W}" y2="{i + 14}" stroke="#4a2c16" stroke-width="5" opacity="0.8"/>')
        g.append(f'<line x1="0" y1="{i + 64}" x2="{W}" y2="{i + 66}" stroke="#b07a44" stroke-width="3" opacity="0.35"/>')
        g.append(f'<line x1="0" y1="{i + 30}" x2="{W}" y2="{i + 34}" stroke="#2a180b" stroke-width="2" opacity="0.4"/>')
    return ''.join(g)


def window(x, y, w, h, t, seed=5):
    g = [f'<rect x="{x - 18}" y="{y - 18}" width="{w + 36}" height="{h + 36}" fill="#6b4226" stroke="{INK}" stroke-width="10"/>',
         f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#0c1f33"/>']
    g.append(f'<clipPath id="win{x}_{y}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath>')
    g.append(f'<g clip-path="url(#win{x}_{y})">' + snowfall(t, n=70, seed=seed, speed=260, wind=30, alpha=0.8,
                                                             box=(x, y, x + w, y + h)) + '</g>')
    g.append(f'<rect x="{x + w / 2 - 9}" y="{y}" width="18" height="{h}" fill="#6b4226" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<rect x="{x}" y="{y + h / 2 - 9}" width="{w}" height="18" fill="#6b4226" stroke="{INK}" stroke-width="5"/>')
    return ''.join(g)


def trunk(x, w, base='#1d1309'):
    g = [f'<rect x="{x}" y="0" width="{w}" height="{H}" fill="{base}" stroke="{INK}" stroke-width="10"/>']
    for i in range(7):
        xx = x + 20 + i * (w - 40) / 6
        g.append(f'<line x1="{xx:.0f}" y1="0" x2="{xx + 7:.0f}" y2="{H}" stroke="#3b2a1c" stroke-width="5" opacity="0.8"/>')
    return ''.join(g)


# ---------- вертолёт ----------

def heli_big(cx, cy, s=1.0, tilt=-10, broken=True):
    g = [f'<g transform="translate({cx} {cy}) rotate({tilt}) scale({s})">']
    g.append(f'<path d="M230 -40 L520 -90 L520 -36 L230 36 Z" fill="#cfd8e3" stroke="{INK}" stroke-width="9"/>')
    g.append(f'<path d="M470 -92 L528 -210 L552 -84 Z" fill="#cfd8e3" stroke="{INK}" stroke-width="9"/>')
    g.append(f'<circle cx="548" cy="-60" r="34" fill="#9aa6b2" stroke="{INK}" stroke-width="7"/>')
    g.append(f'<line x1="-120" y1="120" x2="-130" y2="190" stroke="{INK}" stroke-width="13"/>')
    g.append(f'<line x1="130" y1="120" x2="140" y2="190" stroke="{INK}" stroke-width="13"/>')
    g.append(f'<line x1="-230" y1="190" x2="260" y2="200" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>')
    g.append(f'<ellipse cx="0" cy="0" rx="260" ry="130" fill="url(#metal)" stroke="{INK}" stroke-width="11"/>')
    g.append('<ellipse cx="-30" cy="60" rx="200" ry="56" fill="#7f93aa" opacity="0.35"/>')
    g.append('<ellipse cx="-60" cy="-70" rx="160" ry="34" fill="#ffffff" opacity="0.55"/>')
    for i in range(5):
        g.append(f'<rect x="{-130 + i * 58}" y="-48" width="44" height="50" rx="10" fill="#2a5b7a" stroke="{INK}" stroke-width="6"/>')
    g.append(f'<path d="M-250 -10 Q-225 -118 -150 -110 L-150 6 Z" fill="#1f4f6e" stroke="{INK}" stroke-width="9"/>')
    g.append('<path d="M-226 -40 Q-200 -90 -170 -92" stroke="#9fd4f0" stroke-width="6" fill="none" opacity="0.8"/>')
    for i in range(16):
        g.append(f'<circle cx="{-220 + i * 28}" cy="78" r="4" fill="#7a8694"/>')
    g.append(f'<circle cx="0" cy="-138" r="22" fill="#333" stroke="{INK}" stroke-width="7"/>')
    if broken:
        g.append(f'<line x1="-360" y1="-160" x2="-40" y2="-132" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>')
        g.append(f'<line x1="30" y1="-132" x2="290" y2="-215" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>')
        g.append(f'<line x1="290" y1="-215" x2="338" y2="-246" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>')
    else:
        g.append(f'<line x1="-360" y1="-140" x2="360" y2="-140" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>')
    g.append('</g>')
    return ''.join(g)


# ---------- герой ----------

def hero(cx, cy, s, t, mouth='talk', emotion=0.3):
    """Герой: брови, уши, румянец, радужка, шапка с отворотом и вязкой, стёганый пуховик, молния, шарф."""
    rx, ry = 100 * s, 108 * s
    breath = 1 + 0.008 * math.sin(2 * math.pi * t / 2.6)
    lift = -5 * s * math.sin(2 * math.pi * t / 2.6)
    sway = 1.2 * math.sin(2 * math.pi * t / 3.4)
    blink = blink_open(t)
    if mouth == 'talk':
        mo = max(0.0, 0.5 + 0.5 * math.sin(2 * math.pi * 4.2 * t)) * (0.6 + 0.4 * math.sin(2 * math.pi * 0.9 * t + 1))
    elif mouth == 'shout':
        mo = 0.85
    else:
        mo = 0.0
    yb, yE = cy + 0.9 * ry, cy + 3.4 * ry
    g = [f'<g transform="translate(0 {lift:.2f})">']
    # пуховик со стёжкой, молнией
    body = (f'M{cx - 1.25 * rx:.1f} {yb:.1f} Q{cx - 1.55 * rx:.1f} {cy + 2 * ry:.1f} {cx - 1.4 * rx:.1f} {yE:.1f} '
            f'L{cx + 1.4 * rx:.1f} {yE:.1f} Q{cx + 1.55 * rx:.1f} {cy + 2 * ry:.1f} {cx + 1.25 * rx:.1f} {yb:.1f} Z')
    g.append(f'<path d="{body}" fill="url(#jacket)" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    for k in range(1, 6):
        yy = yb + (yE - yb) * k / 6
        g.append(f'<path d="M{cx - 1.42 * rx:.1f} {yy:.1f} Q{cx:.1f} {yy + 8 * s:.1f} {cx + 1.42 * rx:.1f} {yy:.1f}" '
                 f'stroke="#7d1717" stroke-width="{4 * s:.1f}" fill="none" opacity="0.7"/>')
    g.append(f'<path d="M{cx + 0.45 * rx:.1f} {yb + 10 * s:.1f} Q{cx + 1.45 * rx:.1f} {cy + 2 * ry:.1f} '
             f'{cx + 1.36 * rx:.1f} {yE - 8 * s:.1f} L{cx + 1.1 * rx:.1f} {yE - 8 * s:.1f} Z" fill="#4e0d0d" opacity="0.28"/>')
    g.append(f'<line x1="{cx:.1f}" y1="{yb + 0.4 * ry:.1f}" x2="{cx:.1f}" y2="{yE:.1f}" stroke="#6e1313" stroke-width="{5 * s:.1f}"/>')
    g.append(f'<rect x="{cx - 8 * s:.1f}" y="{yb + 0.9 * ry:.1f}" width="{16 * s:.1f}" height="{24 * s:.1f}" rx="{4 * s:.1f}" '
             f'fill="#c9ced6" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
    # шарф с двумя концами
    g.append(f'<path d="M{cx - 0.98 * rx:.1f} {yb + 0.02 * ry:.1f} Q{cx:.1f} {yb + 0.36 * ry:.1f} {cx + 0.98 * rx:.1f} {yb + 0.02 * ry:.1f} '
             f'L{cx + 1.02 * rx:.1f} {yb + 0.42 * ry:.1f} Q{cx:.1f} {yb + 0.72 * ry:.1f} {cx - 1.02 * rx:.1f} {yb + 0.42 * ry:.1f} Z" '
             f'fill="#f5b82e" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 0.36 * rx:.1f} {yb + 0.5 * ry:.1f} L{cx - 0.5 * rx:.1f} {yb + 1.7 * ry:.1f} '
             f'L{cx - 0.18 * rx:.1f} {yb + 1.75 * ry:.1f} L{cx - 0.1 * rx:.1f} {yb + 0.56 * ry:.1f} Z" fill="#f5b82e" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    g.append(f'<path d="M{cx + 0.2 * rx:.1f} {yb + 0.56 * ry:.1f} L{cx + 0.42 * rx:.1f} {yb + 1.55 * ry:.1f} '
             f'L{cx + 0.66 * rx:.1f} {yb + 1.5 * ry:.1f} L{cx + 0.36 * rx:.1f} {yb + 0.5 * ry:.1f} Z" fill="#f5b82e" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    for k in range(3):
        yy = yb + (0.8 + k * 0.3) * ry
        g.append(f'<line x1="{cx - 0.5 * rx:.1f}" y1="{yy:.1f}" x2="{cx - 0.2 * rx:.1f}" y2="{yy + 4 * s:.1f}" stroke="#b9851d" stroke-width="{4 * s:.1f}"/>')
    # голова с покачиванием
    g.append(f'<g transform="rotate({sway:.2f} {cx:.1f} {yb:.1f})">')
    g.append(f'<ellipse cx="{cx - rx * 1.0:.1f}" cy="{cy + 0.12 * ry:.1f}" rx="{0.22 * rx:.1f}" ry="{0.3 * ry:.1f}" fill="{SKIN}" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx + rx * 1.0:.1f}" cy="{cy + 0.12 * ry:.1f}" rx="{0.22 * rx:.1f}" ry="{0.3 * ry:.1f}" fill="{SKIN}" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{SKIN_SH}" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx - 0.1 * rx:.1f}" cy="{cy:.1f}" rx="{0.92 * rx:.1f}" ry="{0.98 * ry:.1f}" fill="{SKIN}"/>')
    g.append(f'<ellipse cx="{cx - 0.5 * rx:.1f}" cy="{cy - 0.4 * ry:.1f}" rx="{0.22 * rx:.1f}" ry="{0.1 * ry:.1f}" fill="#fff" opacity="0.35"/>')
    g.append(f'<ellipse cx="{cx - 0.62 * rx:.1f}" cy="{cy + 0.28 * ry:.1f}" rx="{0.22 * rx:.1f}" ry="{0.13 * ry:.1f}" fill="#ff8a8a" opacity="0.45"/>')
    g.append(f'<ellipse cx="{cx + 0.62 * rx:.1f}" cy="{cy + 0.28 * ry:.1f}" rx="{0.22 * rx:.1f}" ry="{0.13 * ry:.1f}" fill="#ff8a8a" opacity="0.45"/>')
    # шапка с отворотом и вязкой, помпон
    g.append(f'<path d="M{cx - 1.02 * rx:.1f} {cy - 0.1 * ry:.1f} Q{cx - 1.05 * rx:.1f} {cy - 1.2 * ry:.1f} {cx:.1f} {cy - 1.18 * ry:.1f} '
             f'Q{cx + 1.05 * rx:.1f} {cy - 1.2 * ry:.1f} {cx + 1.02 * rx:.1f} {cy - 0.1 * ry:.1f} '
             f'Q{cx:.1f} {cy + 0.22 * ry:.1f} {cx - 1.02 * rx:.1f} {cy - 0.1 * ry:.1f} Z" fill="url(#hat)" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 1.04 * rx:.1f} {cy - 0.24 * ry:.1f} Q{cx:.1f} {cy - 0.02 * ry:.1f} {cx + 1.04 * rx:.1f} {cy - 0.24 * ry:.1f} '
             f'L{cx + 1.06 * rx:.1f} {cy + 0.06 * ry:.1f} Q{cx:.1f} {cy + 0.26 * ry:.1f} {cx - 1.06 * rx:.1f} {cy + 0.06 * ry:.1f} Z" '
             f'fill="#34497a" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    for k in range(-5, 6):
        xx = cx + k * 0.19 * rx
        g.append(f'<line x1="{xx:.1f}" y1="{cy - 0.2 * ry:.1f}" x2="{xx + 3 * s:.1f}" y2="{cy + 0.12 * ry:.1f}" stroke="#4d6696" stroke-width="{3 * s:.1f}" opacity="0.8"/>')
    g.append(f'<circle cx="{cx:.1f}" cy="{cy - 1.22 * ry:.1f}" r="{26 * s:.1f}" fill="#f7f7f7" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    for k in range(4):
        g.append(f'<path d="M{cx - 16 * s + k * 9 * s:.1f} {cy - 1.22 * ry - 10 * s:.1f} q{4 * s:.1f} {8 * s:.1f} 0 {16 * s:.1f}" '
                 f'stroke="#cfd4da" stroke-width="{2.5 * s:.1f}" fill="none"/>')
    # очки, радужка, веко (моргание), брови
    for sx in (-0.42, 0.42):
        gx, gy = cx + sx * rx, cy + 0.02 * ry
        g.append(f'<circle cx="{gx:.1f}" cy="{gy:.1f}" r="{0.36 * rx:.1f}" fill="#fff" fill-opacity="0.9" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
        g.append(f'<circle cx="{gx + 3 * s:.1f}" cy="{gy + 3 * s:.1f}" r="{0.19 * rx:.1f}" fill="#4a7fbf"/>')
        g.append(f'<circle cx="{gx + 5 * s:.1f}" cy="{gy + 5 * s:.1f}" r="{0.09 * rx:.1f}" fill="{INK}"/>')
        g.append(f'<circle cx="{gx - 0.06 * rx:.1f}" cy="{gy - 0.08 * ry:.1f}" r="{0.035 * rx:.1f}" fill="#fff"/>')
        if blink < 0.5:
            g.append(f'<rect x="{gx - 0.4 * rx:.1f}" y="{gy - 0.4 * rx:.1f}" width="{0.8 * rx:.1f}" height="{0.8 * rx:.1f}" fill="{SKIN}"/>'
                     f'<line x1="{gx - 0.3 * rx:.1f}" y1="{gy + 0.02 * rx:.1f}" x2="{gx + 0.3 * rx:.1f}" y2="{gy + 0.02 * rx:.1f}" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
        by = cy - 0.46 * ry - 6 * s * emotion
        g.append(f'<path d="M{gx - 0.42 * rx:.1f} {by:.1f} Q{gx:.1f} {by - 14 * s:.1f} {gx + 0.4 * rx:.1f} {by:.1f}" '
                 f'stroke="#2b1d14" stroke-width="{9 * s:.1f}" fill="none" stroke-linecap="round"/>')
    g.append(f'<line x1="{cx - 0.06 * rx:.1f}" y1="{cy + 0.02 * ry:.1f}" x2="{cx + 0.06 * rx:.1f}" y2="{cy + 0.02 * ry:.1f}" stroke="{INK}" stroke-width="{7 * s:.1f}"/>')
    g.append(f'<path d="M{cx + 0.02 * rx:.1f} {cy + 0.2 * ry:.1f} Q{cx + 0.1 * rx:.1f} {cy + 0.32 * ry:.1f} {cx - 0.04 * rx:.1f} {cy + 0.34 * ry:.1f}" '
             f'stroke="{INK}" stroke-width="{5 * s:.1f}" fill="none"/>')
    my = cy + 0.56 * ry
    if mouth == 'shout':
        g.append(f'<ellipse cx="{cx:.1f}" cy="{my + 6 * s:.1f}" rx="{0.22 * rx:.1f}" ry="{0.2 * ry:.1f}" fill="#4a0f10" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
    elif mouth == 'talk':
        ry_m = (0.04 + 0.13 * mo) * ry
        g.append(f'<ellipse cx="{cx:.1f}" cy="{my:.1f}" rx="{0.2 * rx:.1f}" ry="{ry_m:.1f}" fill="#5a1f1f" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
        if mo > 0.4:
            g.append(f'<rect x="{cx - 0.16 * rx:.1f}" y="{my - ry_m * 0.9:.1f}" width="{0.32 * rx:.1f}" height="{4 * s:.1f}" fill="#fff"/>')
    else:
        g.append(f'<path d="M{cx - 0.2 * rx:.1f} {my:.1f} Q{cx:.1f} {my + 0.14 * ry:.1f} {cx + 0.2 * rx:.1f} {my:.1f}" '
                 f'stroke="{INK}" stroke-width="{6 * s:.1f}" fill="none" stroke-linecap="round"/>')
    if mouth != 'none':
        g.append(steam(cx, my - 0.2 * ry, t, s))
    g.append('</g></g>')
    return ''.join(g)


# ---------- бандиты ----------

def bandit_fig(cx, cy, s=1.0, lantern=True, t=0.0):
    rx, ry = 88 * s, 98 * s
    g = []
    g.append(f'<path d="M{cx - 1.2 * rx:.1f} {cy + 0.9 * ry:.1f} Q{cx - 1.5 * rx:.1f} {cy + 2.2 * ry:.1f} {cx - 1.3 * rx:.1f} {cy + 3.6 * ry:.1f} '
             f'L{cx + 1.3 * rx:.1f} {cy + 3.6 * ry:.1f} Q{cx + 1.5 * rx:.1f} {cy + 2.2 * ry:.1f} {cx + 1.2 * rx:.1f} {cy + 0.9 * ry:.1f} Z" '
             f'fill="#2b2f36" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    g.append(f'<path d="M{cx - 0.6 * rx:.1f} {cy + 0.95 * ry:.1f} L{cx:.1f} {cy + 1.5 * ry:.1f} L{cx + 0.6 * rx:.1f} {cy + 0.95 * ry:.1f} '
             f'Z" fill="#1a1d23" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    g.append(f'<line x1="{cx:.1f}" y1="{cy + 1.5 * ry:.1f}" x2="{cx:.1f}" y2="{cy + 3.5 * ry:.1f}" stroke="#7d848f" stroke-width="{4 * s:.1f}"/>')
    g.append(f'<rect x="{cx - 1.0 * rx:.1f}" y="{cy + 2.2 * ry:.1f}" width="{0.7 * rx:.1f}" height="{0.4 * ry:.1f}" rx="{8 * s:.1f}" '
             f'fill="#23272e" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
    g.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="#1d2636" stroke="{INK}" stroke-width="{10 * s:.1f}"/>')
    for k in range(-4, 5):
        g.append(f'<line x1="{cx - rx * 0.9:.1f}" y1="{cy + k * 0.2 * ry:.1f}" x2="{cx + rx * 0.9:.1f}" y2="{cy + k * 0.2 * ry:.1f}" '
                 f'stroke="#3a4a66" stroke-width="{3 * s:.1f}" opacity="0.6"/>')
    g.append(f'<ellipse cx="{cx:.1f}" cy="{cy + 0.12 * ry:.1f}" rx="{0.6 * rx:.1f}" ry="{0.52 * ry:.1f}" fill="#e6b088" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')
    for sx in (-0.3, 0.3):
        g.append(f'<ellipse cx="{cx + sx * rx:.1f}" cy="{cy - 0.04 * ry:.1f}" rx="{0.16 * rx:.1f}" ry="{0.12 * ry:.1f}" fill="#fff" stroke="{INK}" stroke-width="{3 * s:.1f}"/>')
        g.append(f'<circle cx="{cx + sx * rx:.1f}" cy="{cy - 0.04 * ry:.1f}" r="{0.06 * rx:.1f}" fill="#111"/>')
        g.append(f'<path d="M{cx + sx * rx - 0.2 * rx:.1f} {cy - 0.2 * ry:.1f} Q{cx + sx * rx:.1f} {cy - 0.31 * ry:.1f} '
                 f'{cx + sx * rx + 0.2 * rx:.1f} {cy - 0.2 * ry:.1f}" stroke="{INK}" stroke-width="{5 * s:.1f}" fill="none"/>')
    g.append(f'<path d="M{cx - 0.2 * rx:.1f} {cy + 0.42 * ry:.1f} Q{cx:.1f} {cy + 0.36 * ry:.1f} {cx + 0.2 * rx:.1f} {cy + 0.42 * ry:.1f}" '
             f'stroke="{INK}" stroke-width="{5 * s:.1f}" fill="none"/>')
    if lantern:
        hx, hy = cx + 1.25 * rx, cy + 2.4 * ry
        g.append(f'<line x1="{hx:.1f}" y1="{hy:.1f}" x2="{hx + 30 * s:.1f}" y2="{hy - 120 * s:.1f}" stroke="{INK}" stroke-width="{8 * s:.1f}"/>')
        g.append(f'<circle cx="{hx + 30 * s:.1f}" cy="{hy - 120 * s:.1f}" r="{230 * s:.1f}" fill="url(#glow)"/>')
        g.append(f'<rect x="{hx + 18 * s:.1f}" y="{hy - 170 * s:.1f}" width="{24 * s:.1f}" height="{14 * s:.1f}" fill="#333" stroke="{INK}" stroke-width="{4 * s:.1f}"/>')
        g.append(f'<circle cx="{hx + 30 * s:.1f}" cy="{hy - 120 * s:.1f}" r="{28 * s:.1f}" fill="#ffd27a" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
        g.append(f'<ellipse cx="{hx:.1f}" cy="{hy:.1f}" rx="{34 * s:.1f}" ry="{30 * s:.1f}" fill="#15181e" stroke="{INK}" stroke-width="{6 * s:.1f}"/>')
    return ''.join(g)


# ---------- кадры ----------

def top_label(text='ПОСЛЕДНИЙ РЕЙС · ЧАСТЬ 1'):
    return (f'<rect x="250" y="34" width="580" height="56" rx="28" fill="#000" opacity="0.55"/>'
            f'<text x="540" y="72" text-anchor="middle" font-size="28" fill="#fff">{text}</text>')


def scene_street(t):
    """0–2 с: улица ночью, вертолёт крупно на снегу, дым, снег, фонарь качается, знак входит пружиной."""
    body = [sky_moon(), spruce_band(1, 1150, 16, 230, 400, '#10263a'), spruce_band(2, 1280, 14, 340, 520, '#0b1c2c'),
            snow_ground(1120), heli_big(560, 1270, 1.7, -9)]
    body.append(smoke(900, 1080, t, n=7, rise=260, s=1.5))
    body.append(lantern_hang(200, 900, t, 1.0))
    body.append(snowfall(t, n=220, seed=3, speed=260, wind=50))
    sc = spring(t, 0.2)
    if sc > 0:
        body.append(f'<g transform="translate(330 360) scale({sc:.3f}) translate(-330 -360)">'
                    f'<rect x="60" y="300" width="540" height="120" rx="16" fill="#1fa35b" stroke="{INK}" stroke-width="10"/>'
                    f'<text x="330" y="378" text-anchor="middle" font-size="62" fill="#fff">ВЕРТОЛЁТ УПАЛ?</text>'
                    f'<rect x="60" y="430" width="540" height="56" rx="14" fill="#000" opacity="0.5"/>'
                    f'<text x="330" y="470" text-anchor="middle" font-size="30" fill="#fff">ночью к тебе идёт свет</text></g>')
    return f'<g transform="{cam(t, 0.0, punch=0.0)}">' + ''.join(body) + '</g>'


def scene_trunks(t):
    """2–3.5 с: ели и брёвна, фонарь в центре, метель, наезд."""
    body = [log_wall('#120c07'), trunk(40, 220), trunk(420, 170), trunk(800, 240)]
    body.append(f'<circle cx="540" cy="960" r="480" fill="url(#warm)" opacity="0.8"/>')
    body.append(lantern_hang(540, 960, t, 1.6))
    body.append(snowfall(t, n=160, seed=11, speed=320, wind=-60, alpha=0.7))
    return f'<g transform="{cam(t, 0.0, rate=0.1)}">' + ''.join(body) + '</g>'


def scene_hero(t):
    """3.5–5 с: герой крупно, дыхание, моргание, пар, рот, качание; в окне — снег; толчок на слове."""
    body = [log_wall(), f'<circle cx="150" cy="620" r="760" fill="url(#warm)"/>',
            window(640, 180, 340, 360, t, seed=21)]
    body.append(hero(540, 760, 2.05, t, mouth='talk', emotion=0.3))
    punch_t = 4.25 - 3.5
    return f'<g transform="{cam(t, 0.0, rate=0.09, punch=0.07, punch_t=punch_t)}">' + ''.join(body) + '</g>'


def cabin_still():
    body = [log_wall('url(#wall)'), '<rect x="0" y="0" width="1080" height="150" fill="#3e2615"/>',
            '<rect x="0" y="1520" width="1080" height="400" fill="#4f2f18" stroke="#2a180b" stroke-width="8"/>']
    body.append(window(600, 260, 400, 380, 0.0, seed=11))
    body.append(f'<rect x="40" y="330" width="330" height="330" rx="22" fill="#2a2f38" stroke="{INK}" stroke-width="10"/>')
    for cx_, cy_ in ((105, 400), (235, 400), (105, 530), (235, 530)):
        body.append(f'<circle cx="{cx_}" cy="{cy_}" r="50" fill="#0f141c" stroke="#8a95a3" stroke-width="7"/>')
        body.append(f'<line x1="{cx_}" y1="{cy_}" x2="{cx_ + 34}" y2="{cy_ - 26}" stroke="#ff5a4a" stroke-width="6"/>')
    body.append(f'<circle cx="200" cy="610" r="60" fill="url(#glow)" opacity="0.6"/>')
    body.append(f'<circle cx="200" cy="610" r="22" fill="#ff3b2e" stroke="{INK}" stroke-width="5"/>')
    body.append(heli_part(540, 1000))
    body.append(v1.vitya(540, 780, 200, 0))
    body.append('<rect x="300" y="1000" width="480" height="92" rx="10" fill="url(#wood)" stroke="' + INK + '" stroke-width="8"/>'
                '<text x="540" y="1060" text-anchor="middle" font-size="34" fill="#fff3da">ТАЙГА · 300 КМ ДО ЛЮДЕЙ</text>')
    return ''.join(body)


def heli_part(cx, cy):
    """Сиденья, ремни и приборы кабины: два кресла с ремнями, железный ящик под сиденьем."""
    g = []
    for x in (60, 620):
        g.append(f'<rect x="{x}" y="1080" width="400" height="380" rx="60" fill="#2b2f36" stroke="{INK}" stroke-width="10"/>')
        g.append(f'<rect x="{x + 24}" y="1300" width="352" height="150" rx="30" fill="#3d4450" stroke="{INK}" stroke-width="8"/>')
        g.append(f'<line x1="{x + 60}" y1="1100" x2="{x + 340}" y2="1290" stroke="#e8b531" stroke-width="14"/>')
        g.append(f'<line x1="{x + 340}" y1="1100" x2="{x + 60}" y2="1290" stroke="#e8b531" stroke-width="14"/>')
        g.append(f'<rect x="{x + 176}" y="1150" width="48" height="56" rx="8" fill="#c9a33a" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<rect x="420" y="1400" width="240" height="150" rx="10" fill="#6b7480" stroke="{INK}" stroke-width="10"/>')
    g.append(f'<rect x="446" y="1426" width="188" height="10" fill="{INK}" opacity="0.6"/>')
    g.append(f'<rect x="490" y="1470" width="100" height="44" rx="8" fill="#ffd27a" stroke="{INK}" stroke-width="5"/>')
    return ''.join(g)


def bandits_still():
    body = [sky_moon(), spruce_band(4, 1150, 18, 240, 420, '#0f2236'), spruce_band(5, 1270, 14, 360, 560, '#09192a'),
            snow_ground(1210)]
    body.append(f'<circle cx="540" cy="900" r="620" fill="url(#warm)" opacity="0.35"/>')
    body.append(bandit_fig(240, 760, 1.45, lantern=True))
    body.append(bandit_fig(560, 640, 1.65, lantern=True))
    body.append(bandit_fig(860, 790, 1.4, lantern=False))
    body.append(snowfall(0.0, n=140, seed=19, speed=220, wind=30))
    return ''.join(body)


def make_svg(body, extra=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'{defs()}{body}{extra}</svg>')


def clip_frame(t):
    if t < 2.0:
        body = scene_street(t)
    elif t < 3.5:
        body = scene_trunks(t - 2.0)
    else:
        body = scene_hero(t - 3.5)
    shx, shy = shake(t, 2.5, amp=0.0)  # тряски на этом отрезке нет (удара в 0–5 с)
    return make_svg(f'<g transform="translate({shx:.1f} {shy:.1f})">' + body + '</g>', top_label())


def write_manifest(items, path):
    import json
    path.write_text(json.dumps(items, ensure_ascii=False), encoding='utf-8')


def main():
    frames = []
    n = int(round(CLIP_SEC * FPS))
    for i in range(n):
        t = i / FPS
        svg_p = FRAMES / f'clip_{i:03d}.svg'
        png_p = FRAMES / f'clip_{i:03d}.png'
        svg_p.write_text(clip_frame(t), encoding='utf-8')
        frames.append({'svg': str(svg_p.resolve()), 'png': str(png_p.resolve()), 'transparent': False})
    stills = {
        'still_hero': make_svg(hero_still_body()),
        'still_cabin': make_svg(cabin_still() + top_label()),
        'still_bandits': make_svg(bandits_still() + top_label()),
    }
    for name, body in stills.items():
        svg_p = FRAMES / f'{name}.svg'
        svg_p.write_text(body, encoding='utf-8')
        frames.append({'svg': str(svg_p.resolve()), 'png': str((FRAMES / f'{name}.png').resolve()), 'transparent': False})
    man = OUT / 'manifest.json'
    write_manifest(frames, man)
    subprocess.run(['node', 'last-flight/series/shot_hd.js', str(man)], check=True)
    clip = OUT / 'clip_0_5s.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', str(FRAMES / 'clip_%03d.png'),
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-r', str(FPS), str(clip)], check=True)
    print('клип', clip, 'кадров', n, flush=True)


def hero_still_body():
    return (log_wall() + f'<circle cx="150" cy="620" r="760" fill="url(#warm)"/>'
            + window(640, 180, 340, 360, 0.6, seed=21) + hero(540, 760, 2.05, 0.8, mouth='talk', emotion=0.3)
            + top_label())


if __name__ == '__main__':
    main()
