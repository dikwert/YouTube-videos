#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР, часть 1, версия 2: крупные кадры по правилам ШАТУНА.

  python3 last-flight/series/part1_v2.py
  node last-flight/style/shot.js last-flight/series/svg_v2 last-flight/series/png_v2

Правила: объект 60–90% кадра, каждый следующий кадр другого типа (улица / интерьер / крупный план /
вид сверху / портрет / карточка), интерьеры с деталями, вертолёт крупный, толстая обводка.
Баннер на 30.00 с (стоп-кадр), карточка ОШИБКА 1 на 35.03 с.
"""
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, 'last-flight/series')
import part1_frames as v1  # noqa: E402
from part1_frames import (INK, BANNER, BANNER_AT, BANNER_DUR, subtitle, label, blizzard, night,  # noqa: E402
                          hero, vitya, bandit, lantern, timer, wood_sign, sound, bubble, radio,
                          campfire, footprint, sticker, svg_error, svg_choice, defs, pine)

W, H = 1080, 1920
OUT = Path('last-flight/series/svg_v2')
OUT.mkdir(parents=True, exist_ok=True)


def svg(body, dark=0.0):
    d = f'<rect width="{W}" height="{H}" fill="#000" opacity="{dark}"/>' if dark else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'{defs()}{body}{d}<rect width="{W}" height="{H}" fill="url(#vign)"/></svg>')


# ---------- крупные элементы ----------

def trunk(x, w, base='#1f1510'):
    g = [f'<rect x="{x}" y="0" width="{w}" height="{H}" fill="{base}" stroke="{INK}" stroke-width="10"/>']
    for i in range(6):
        xx = x + 22 + i * (w - 44) / 5
        g.append(f'<line x1="{xx:.0f}" y1="0" x2="{xx + 8:.0f}" y2="{H}" stroke="#3d2c1f" stroke-width="5" opacity="0.8"/>')
    return ''.join(g)


def wall(base='#6d4325'):
    g = [f'<rect width="{W}" height="{H}" fill="{base}"/>']
    for i in range(0, H, 64):
        g.append(f'<rect x="0" y="{i}" width="{W}" height="6" fill="#4a2c16" opacity="0.75"/>')
        g.append(f'<rect x="0" y="{i + 10}" width="{W}" height="2" fill="#a8733f" opacity="0.45"/>')
    return ''.join(g)


def window(x, y, w, h, red=False, seed=5):
    g = [f'<rect x="{x - 16}" y="{y - 16}" width="{w + 32}" height="{h + 32}" fill="#6b4226" stroke="{INK}" stroke-width="10"/>',
         f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#0e2034"/>']
    rnd = random.Random(seed)
    for _ in range(90):
        sx = x + rnd.uniform(0, w)
        sy = y + rnd.uniform(0, h)
        g.append(f'<line x1="{sx:.0f}" y1="{sy:.0f}" x2="{sx + 14:.0f}" y2="{sy + 46:.0f}" stroke="#ffffff" '
                 f'stroke-width="{rnd.uniform(2, 4):.1f}" opacity="{rnd.uniform(0.3, 0.7):.2f}"/>')
    if red:
        g.append(f'<circle cx="{x + w * 0.3:.0f}" cy="{y + h * 0.65:.0f}" r="110" fill="url(#redglow)"/>')
        g.append(f'<circle cx="{x + w * 0.72:.0f}" cy="{y + h * 0.6:.0f}" r="90" fill="url(#redglow)"/>')
    g.append(f'<rect x="{x + w / 2 - 9:.0f}" y="{y}" width="18" height="{h}" fill="#6b4226" stroke="{INK}" stroke-width="5"/>')
    g.append(f'<rect x="{x}" y="{y + h / 2 - 9:.0f}" width="{w}" height="18" fill="#6b4226" stroke="{INK}" stroke-width="5"/>')
    return ''.join(g)


def seat(x, y, w=300, h=360):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="60" fill="#2b2f36" stroke="{INK}" stroke-width="10"/>'
            f'<rect x="{x + 22}" y="{y + h - 130}" width="{w - 44}" height="120" rx="30" fill="#3d4450" stroke="{INK}" stroke-width="8"/>'
            f'<line x1="{x + 46}" y1="{y + 60}" x2="{x + w - 46}" y2="{y + h - 140}" stroke="#e8b531" stroke-width="12"/>'
            f'<line x1="{x + w - 46}" y1="{y + 60}" x2="{x + 46}" y2="{y + h - 140}" stroke="#e8b531" stroke-width="12"/>')


def cabin_interior():
    g = [wall('#6d4325'), '<rect x="0" y="0" width="1080" height="150" fill="#3e2615" stroke="' + INK + '" stroke-width="8"/>']
    g.append('<rect x="0" y="1480" width="1080" height="440" fill="#4f2f18" stroke="#2a180b" stroke-width="8"/>')
    g.append(f'<rect x="40" y="330" width="330" height="330" rx="22" fill="#2a2f38" stroke="{INK}" stroke-width="10"/>')
    for cx_, cy_ in ((105, 400), (235, 400), (105, 530), (235, 530)):
        g.append(f'<circle cx="{cx_}" cy="{cy_}" r="50" fill="#0f141c" stroke="#8a95a3" stroke-width="7"/>')
        g.append(f'<line x1="{cx_}" y1="{cy_}" x2="{cx_ + 34}" y2="{cy_ - 26}" stroke="#ff5a4a" stroke-width="6"/>')
    g.append(f'<circle cx="200" cy="610" r="22" fill="#ff3b2e" stroke="{INK}" stroke-width="5"/>')
    g.append(window(600, 300, 400, 330, red=False, seed=11))
    g.append(vitya(540, 800, 200, 0))
    g.append(wood_sign('ТАЙГА · 300 КМ ДО ЛЮДЕЙ', 540, 1080, 820))
    g.append(seat(90, 1140, 320, 380))
    g.append(seat(670, 1140, 320, 380))
    g.append(f'<g transform="translate(540 1500) scale(0.8)">' + v1.crate(0, 0) + '</g>')
    return ''.join(g)


def heli2(cx, cy, s=1.0, tilt=-10, mode='lying', smoke=False):
    """Вертолёт крупно: кабина, иллюминаторы, заклёпки, винт, хвост. Без логотипов."""
    b = v1.heli(0, 0, 1.0, 0, mode, smoke)[len('<g transform="translate(0 0) rotate(0) scale(1.0)">'):-4]
    extra = []
    for i in range(5):
        extra.append(f'<rect x="{-150 + i * 62}" y="-70" width="46" height="46" rx="10" fill="#2a5b7a" stroke="{INK}" stroke-width="6"/>')
    for i in range(14):
        extra.append(f'<circle cx="{-200 + i * 32}" cy="62" r="4" fill="#7a8694"/>')
    extra.append(f'<path d="M-120 -130 L-120 -18" stroke="{INK}" stroke-width="6" fill="none"/>')
    return (f'<g transform="translate({cx} {cy}) rotate({tilt}) scale({s})">' + b + ''.join(extra) + '</g>')


def snow_burst(cx, cy, r, color='#ffffff'):
    pts = []
    n = 18
    for i in range(n * 2):
        ang = i * 3.14159 / n
        rad = r if i % 2 == 0 else r * 0.62
        pts.append(f'{cx + rad * __import__("math").cos(ang):.1f} {cy + rad * __import__("math").sin(ang):.1f}')
    return (f'<polygon points="{" ".join(pts)}" fill="{color}" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>'
            + ''.join(f'<circle cx="{cx + (r * 1.1) * ((i * 37) % 9 - 4) / 4:.0f}" cy="{cy + (r * 1.1) * ((i * 53) % 7 - 3) / 3:.0f}" '
                      f'r="{10 + (i % 3) * 6}" fill="#fff" stroke="{INK}" stroke-width="4"/>' for i in range(10)))


def panel_big():
    g = ['<rect width="1080" height="1920" fill="#2a2f38"/>']
    for i in range(0, 1920, 80):
        g.append(f'<line x1="0" y1="{i}" x2="1080" y2="{i}" stroke="#20252d" stroke-width="4"/>')
    for (cx_, cy_, r_, ang) in ((270, 520, 170, 40), (810, 520, 170, -30), (270, 1080, 170, 110), (810, 1080, 170, 200)):
        g.append(f'<circle cx="{cx_}" cy="{cy_}" r="{r_}" fill="#0f141c" stroke="#8a95a3" stroke-width="14"/>')
        for t in range(12):
            a = t * 30 * 3.14159 / 180
            g.append(f'<line x1="{cx_ + (r_ - 26) * __import__("math").cos(a):.0f}" y1="{cy_ + (r_ - 26) * __import__("math").sin(a):.0f}" '
                     f'x2="{cx_ + (r_ - 8) * __import__("math").cos(a):.0f}" y2="{cy_ + (r_ - 8) * __import__("math").sin(a):.0f}" stroke="#8a95a3" stroke-width="5"/>')
        na = ang * 3.14159 / 180
        g.append(f'<line x1="{cx_}" y1="{cy_}" x2="{cx_ + (r_ - 40) * __import__("math").cos(na):.0f}" '
                 f'y2="{cy_ + (r_ - 40) * __import__("math").sin(na):.0f}" stroke="#ff4a3a" stroke-width="10" stroke-linecap="round"/>')
    g.append(f'<circle cx="540" cy="260" r="58" fill="#ff3b2e" stroke="{INK}" stroke-width="10"/>')
    g.append('<circle cx="540" cy="260" r="150" fill="url(#redglow)"/>')
    return ''.join(g)


def trunks_lantern(lx, ly, r=300):
    g = [trunk(40, 220), trunk(420, 170), trunk(800, 240)]
    g.append(lantern(lx, ly, True, r))
    return ''.join(g)


def boot(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<path d="M-70 -200 L60 -200 L70 60 L120 110 Q130 150 90 150 L-70 150 Z" fill="#5a3a24" stroke="{INK}" stroke-width="10"/>'
            f'<path d="M-80 120 L130 120 L130 170 L-80 170 Z" fill="#2a2a2a" stroke="{INK}" stroke-width="8"/>'
            f'<line x1="-70" y1="-120" x2="60" y2="-120" stroke="#2b1b10" stroke-width="8"/>'
            '</g>')


def glove(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="150" ry="125" fill="#2b3a4f" stroke="{INK}" stroke-width="10"/>'
            + ''.join(f'<rect x="{-120 + i * 62}" y="-240" width="48" height="150" rx="22" fill="#2b3a4f" stroke="{INK}" stroke-width="8"/>'
                      for i in range(4))
            + f'<rect x="-150" y="90" width="300" height="110" rx="28" fill="#f5f5f5" stroke="{INK}" stroke-width="8"/>'
            '</g>')


def mitten(x, y, rot):
    return (f'<g transform="translate({x} {y}) rotate({rot})">'
            f'<ellipse cx="0" cy="0" rx="90" ry="110" fill="#d62d2d" stroke="{INK}" stroke-width="10"/>'
            f'<ellipse cx="-70" cy="-10" rx="36" ry="54" fill="#d62d2d" stroke="{INK}" stroke-width="8"/>'
            '</g>')


def steam(x, y, s=1.0):
    return ''.join(f'<circle cx="{x + dx * s:.0f}" cy="{y + dy * s:.0f}" r="{r * s:.0f}" fill="#fff" opacity="0.6"/>'
                   for dx, dy, r in ((-60, 0, 60), (30, -40, 80), (110, -10, 55), (-10, -120, 70)))


def fence_panel(y=880):
    g = [f'<rect x="0" y="{y}" width="1080" height="{H - y}" fill="#5f6b78" stroke="{INK}" stroke-width="12"/>']
    for i in range(6):
        g.append(f'<line x1="{60 + i * 180}" y1="{y + 30}" x2="{60 + i * 180}" y2="{H}" stroke="#46505c" stroke-width="10"/>')
    for x_ in range(40, 1080, 140):
        g.append(f'<circle cx="{x_}" cy="{y + 60}" r="12" fill="#3a4450" stroke="{INK}" stroke-width="4"/>')
    return ''.join(g)


# ---------- кадры ----------

def frames_pre():
    """Биты до баннера: (id, длительность, субтитры, тело)."""
    return [
        ('street_wreck', 2.0, [('ЕСЛИ ТВОЙ ВЕРТОЛЁТ', 'w')],
         lambda: night(3, snow=60) + heli2(540, 1300, 1.8, -10, 'lying', smoke=True)
                 + f'<rect x="60" y="120" width="420" height="120" rx="14" fill="#1fa35b" stroke="{INK}" stroke-width="10"/>'
                 + '<text x="270" y="200" text-anchor="middle" font-size="44" fill="#fff">ВЕРТОЛЁТ УПАЛ?</text>'
                 + '<text x="270" y="262" text-anchor="middle" font-size="30" fill="#e8ffe9">ночью к тебе идёт свет</text>'
                 + label()),
        ('trunks_glow', 2.0, [('И НОЧЬЮ', 'w'), ('СВЕТ ФОНАРЯ', 'y')],
         lambda: wall('#0d0a07') + trunks_lantern(560, 960, 480) + blizzard(4, 80) + label()),
        ('hero_calm', 2.0, [('СЛУШАЙ', 'w'), ('ВНИМАТЕЛЬНО', 'y')],
         lambda: night(11, moon=False, snow=40) + hero(540, 720, 2.2, 'talk') + label()),
        ('hero_worry', 1.4, [('ТЫ ЕЩЁ МОЖЕШЬ', 'w'), ('ВЫЖИТЬ', 'y')],
         lambda: night(12, moon=False, snow=40) + hero(540, 700, 2.4, 'calm') + label()),
        ('hero_mistake', 1.6, [('ЕСЛИ НЕ', 'w'), ('ОШИБЁШЬСЯ', 'y')],
         lambda: night(14, moon=False, snow=40) + hero(540, 720, 2.2, 'smile')
                 + '<text x="200" y="620" font-size="160" fill="#ff2b2b" stroke="#000" stroke-width="10" paint-order="stroke">✕</text>'
                 + '<text x="820" y="620" font-size="160" fill="#ff2b2b" stroke="#000" stroke-width="10" paint-order="stroke">✕</text>'
                 + label()),
        ('cabin', 1.6, [('С ПИЛОТОМ', 'w'), ('ВИТЕЙ', 'y')],
         lambda: cabin_interior() + label()),
        ('dashboard', 1.6, [('ДВИГАТЕЛЬ', 'w'), ('ЗАГЛОХ', 'y')],
         lambda: panel_big() + sound('ТРЕСК', 540, 1120, 170, -6) + label()),
        ('falling', 1.2, [('ЗАГЛОХ', 'y')],
         lambda: night(16, snow=100) + heli2(560, 1000, 1.35, -38, 'flying', smoke=True)
                 + ''.join(f'<line x1="{x}" y1="{y}" x2="{x + 120}" y2="{y + 220}" stroke="#fff" stroke-width="8" opacity="0.5"/>'
                           for x, y in ((120, 300), (260, 180), (820, 240), (900, 420))) + label()),
        ('impact', 1.4, [('УДАР', 'y')],
         lambda: night(18, moon=False, snow=0) + f'<g transform="rotate(-4 540 960)">'
                 + snow_burst(540, 960, 520) + '</g>' + sound('БУМ', 540, 560, 210, -8) + label()),
        ('legs_pinned', 1.4, [('ВИТЮ', 'w'), ('ЗАЖАЛО', 'y')],
         lambda: night(20, moon=False, snow=50) + f'<rect x="0" y="780" width="1080" height="120" fill="#7a8694" stroke="{INK}" stroke-width="12"/>'
                 + '<rect x="200" y="900" width="250" height="620" rx="60" fill="#2d3b55" stroke="' + INK + '" stroke-width="10"/>'
                 + '<rect x="560" y="900" width="250" height="620" rx="60" fill="#2d3b55" stroke="' + INK + '" stroke-width="10"/>'
                 + boot(330, 1560, 1.8, 0) + boot(680, 1560, 1.8, 0) + label()),
        ('radio', 1.4, [('РАЦИЯ', 'w'), ('МОЛЧИТ', 'y')],
         lambda: night(22, moon=False, snow=30) + '<g transform="translate(540 960) scale(2.0) translate(-540 -900)">'
                 + radio(540, 900) + '</g>'
                 + '<text x="540" y="520" text-anchor="middle" font-size="150" fill="#ff2b2b" stroke="#000" stroke-width="10" paint-order="stroke">Ш-Ш-Ш</text>'
                 + label()),
        ('thermo', 1.4, [('МИНУС', 'w'), ('ТРИДЦАТЬ', 'y')],
         lambda: night(24, moon=False, snow=120)
                 + f'<rect x="440" y="260" width="200" height="1200" rx="100" fill="#e9f2fb" stroke="{INK}" stroke-width="14"/>'
                 + f'<circle cx="540" cy="1520" r="170" fill="#e4352b" stroke="{INK}" stroke-width="14"/>'
                 + f'<rect x="500" y="860" width="80" height="640" fill="#e4352b" stroke="{INK}" stroke-width="8"/>'
                 + '<text x="540" y="1080" text-anchor="middle" font-size="150" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">−30°</text>'
                 + ''.join(f'<path d="M{x} {y} l12 -18 l-12 -18 l-12 18 Z" fill="#fff" stroke="{INK}" stroke-width="3"/>'
                           for x, y in ((150, 360), (880, 520), (170, 1180), (900, 1300), (120, 760), (930, 880)))
                 + label()),
        ('timer_card', 1.4, [('ПРОШЛО', 'w'), ('ДВА ЧАСА', 'y')],
         lambda: night(26, moon=False, snow=40) + '<g transform="translate(540 880) scale(2.0) translate(-540 -880)">' + timer('02:00', 540, 880) + '</g>' + '<text x="540" y="1060" text-anchor="middle" font-size="64" fill="#ffffff">2 ЧАСА СПУСТЯ</text>' + label()),
        ('lantern_near', 1.6, [('ФОНАРЬ', 'y')],
         lambda: wall('#120d09') + trunks_lantern(540, 1000, 460) + label()),
        ('clue_one', 2.0, [('СПАСАТЕЛИ НЕ ЛЕТАЮТ', 'w')],
         lambda: clue_icon_storm() + label()),
        ('clue_two', 2.4, [('ОНИ ПРИШЛИ ПЕШКОМ', 'y')],
         lambda: top_view_tracks() + label()),
        ('vitya_eyes', 1.2, [('ВИТЯ СМОТРИТ', 'w')],
         lambda: night(30, moon=False, snow=0) + '<g transform="translate(540 900) scale(2.2) translate(-540 -900)">' + vitya(540, 900, 210, -1) + '</g>' + label()),
        ('iron_box', 1.2, [('ЖЕЛЕЗНЫЙ ЯЩИК', 'y')],
         lambda: night(32, moon=False, snow=0) + '<g transform="translate(540 960) scale(2.0) translate(-540 -1040)">'
                 + v1.crate(540, 1040) + '</g>' + label()),
        ('window_red', 0.5, [],
         lambda: wall('#4a2c16') + window(190, 380, 700, 900, red=True, seed=9) + label()),
    ]


def frames_post():
    """Биты после баннера: длительность, субтитры, тело (функция)."""
    return [
        ('error_one', 2.0, None, lambda: svg_error(1, 'КРИЧАТЬ «МЫ ЗДЕСЬ!»')),
        ('hero_shout', 2.0, [('МЫ ЗДЕСЬ!', 'r')],
         lambda: night(45, moon=False, snow=0) + hero(540, 640, 2.2, 'shout')
                 + sticker('НЕ ДЕЛАЙ', 'no', 540, 1650, 860)),
        ('campfire_mittens', 2.0, [('ЗАСЫПЬ КОСТЁР', 'y'), ('СНЕГОМ', 'w')],
         lambda: night(47, moon=False, snow=0)
                 + f'<g transform="translate(540 1200) scale(1.7) translate(-540 -1200)">' + campfire(540, 1200) + '</g>'
                 + steam(540, 880, 1.6) + mitten(230, 1050, -18) + mitten(860, 1040, 14)
                 + sound('ШШШ', 540, 620, 150, -4)
                 + sticker('ДЕЛАЙ: ПОТУШИ ОГОНЬ', 'do', 540, 1620, 900)),
        ('hide_panel', 2.0, [('СПРЯЧЬСЯ', 'y'), ('ЗА ОБЛОМКАМИ', 'w')],
         lambda: night(49, moon=False, snow=0) + hero(330, 760, 2.0, 'calm') + fence_panel(980)),
        ('boots_snow', 2.0, [('ШАГИ', 'y')],
         lambda: night(51, moon=False, snow=0) + boot(260, 1280, 3.0, -6) + boot(780, 1300, 3.0, 7)
                 + sound('ХРУСТ', 540, 760, 180, -6)),
        ('bandits_three', 2.0, [('ВСЁ БЛИЖЕ', 'w')],
         lambda: night(53, moon=False, snow=0) + trunk(0, 180) + trunk(900, 180)
                 + bandit(250, 560, 1.8, True) + bandit(560, 500, 2.1, True) + bandit(860, 580, 1.7, True)),
        ('glove_lantern', 2.0, [('ГДЕ ЯЩИК?', 'r')],
         lambda: night(55, moon=False, snow=0) + glove(700, 1300, 2.0, -10)
                 + lantern(560, 1080, True, 300)
                 + bubble(120, 300, 'ПИЛОТ… ГДЕ ЯЩИК?', 760, 150)),
        ('lamp_out', 0.4, None,
         lambda: night(57, moon=False, snow=0) + lantern(540, 960, False, 0), 0.9),
        ('title_flash', 0.6, None,
         lambda: f'<rect width="{W}" height="{H}" fill="#2a0303"/>'
                 + f'<circle cx="540" cy="960" r="520" fill="url(#redglow)"/>'
                 + '<text x="540" y="960" text-anchor="middle" font-size="88" fill="#ff2b2b" stroke="#000" stroke-width="12" paint-order="stroke">ПОСЛЕДНИЙ РЕЙС</text>'),
        ('choice', 5.0, None, lambda: choice_v2()),
    ]


def clue_icon_storm():
    """УЛИКА №1: большая иконка — тучи, метель, перечёркнутый спасательный вертолёт."""
    g = ['<rect width="1080" height="1920" fill="#101b2a"/>']
    for x_, y_, r_ in ((220, 360, 150), (420, 300, 190), (680, 340, 160), (860, 420, 120)):
        g.append(f'<circle cx="{x_}" cy="{y_}" r="{r_}" fill="#4a5a6e" stroke="{INK}" stroke-width="10"/>')
    g.append(blizzard(21, 260))
    g.append(heli2(540, 1040, 1.5, -8, 'flying', smoke=False))
    g.append(f'<line x1="180" y1="780" x2="900" y2="1320" stroke="#ff2b2b" stroke-width="40" stroke-linecap="round"/>')
    g.append(f'<line x1="180" y1="780" x2="900" y2="1320" stroke="{INK}" stroke-width="12" stroke-linecap="round" opacity="0.6"/>')
    g.append('<rect x="180" y="1420" width="720" height="100" rx="20" fill="#d92d20" stroke="#111" stroke-width="8"/>'
             '<text x="540" y="1490" text-anchor="middle" font-size="50" fill="#fff">УЛИКА №1</text>')
    return ''.join(g)


def top_view_tracks():
    """УЛИКА №2: вид сверху — следы ботинок от леса к обломкам, красный пунктир."""
    g = ['<rect width="1080" height="1920" fill="#dfeaf5"/>']
    for x_ in range(0, 1080, 36):
        g.append(f'<circle cx="{x_ + (x_ * 7) % 21}" cy="{(x_ * 13) % 1920}" r="3" fill="#b9cde0"/>')
    g.append('<rect x="0" y="0" width="1080" height="360" fill="#1d2a3c"/>')
    g.append(heli2(540, 1000, 1.1, 90, 'lying', smoke=False))
    for i, (x_, y_) in enumerate(((120, 520), (200, 680), (290, 800), (380, 880), (460, 920))):
        g.append(f'<g transform="translate({x_} {y_}) scale(2.4) translate({-x_} {-y_})">' + footprint(x_, y_, 30 + i * 4) + '</g>')
    g.append('<path d="M120 520 Q300 760 520 900" stroke="#ff2b2b" stroke-width="12" stroke-dasharray="26 18" fill="none"/>')
    g.append('<rect x="60" y="110" width="520" height="100" rx="18" fill="#d92d20" stroke="#111" stroke-width="8"/>'
             '<text x="320" y="176" text-anchor="middle" font-size="52" fill="#fff">УЛИКА №2</text>')
    return ''.join(g)


def choice_v2():
    return (night(59, moon=False, snow=60) + hero(540, 500, 1.5, 'smile')
            + '<rect x="60" y="1100" width="960" height="330" rx="34" fill="#000" opacity="0.6"/>'
            + '<text x="540" y="1200" text-anchor="middle" font-size="64" fill="#fff">ЧТО ДЕЛАЕШЬ? ПИШИ 1 ИЛИ 2</text>'
            + '<rect x="120" y="1230" width="840" height="100" rx="24" fill="#1f63d8" stroke="' + INK + '" stroke-width="8"/>'
            + '<text x="540" y="1298" text-anchor="middle" font-size="50" fill="#fff">1 · ОТДАТЬ ЯЩИК</text>'
            + '<rect x="120" y="1350" width="840" height="100" rx="24" fill="#d92d20" stroke="' + INK + '" stroke-width="8"/>'
            + '<text x="540" y="1418" text-anchor="middle" font-size="50" fill="#fff">2 · МОЛЧАТЬ</text>'
            + label())


def build():
    pre = frames_pre()
    post = frames_post()
    # длительности до баннера: сумма 30.00 с, пропорционально числу слов в субтитрах (если короче заданного)
    total_pre_default = sum(d for _, d, _, _ in pre)
    scale = BANNER_AT / total_pre_default
    timeline, t = [], 0.0
    idx = 0
    for bid, dur, subs, vis in pre:
        d = dur * scale
        body = vis() + (subtitle(subs) if subs else '')
        (OUT / f'beat_{idx:02d}_{bid}.svg').write_text(svg(body), encoding='utf-8')
        timeline.append({'idx': idx, 'id': bid, 'start': round(t, 3), 'end': round(t + d, 3), 'subs': [s for s, _ in subs] if subs else []})
        t += d
        idx += 1
    # баннер: стоп-кадр последнего бита до баннера (window_red), затемнение, баннер
    last_body = pre[-1][3]()
    (OUT / f'beat_{idx:02d}_banner.svg').write_text(
        svg(last_body + f'<image href="{BANNER}" x="90" y="700" width="900" height="357"/>', dark=0.45), encoding='utf-8')
    timeline.append({'idx': idx, 'id': 'banner', 'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3), 'subs': []})
    idx += 1
    t = BANNER_AT + BANNER_DUR
    for item in post:
        bid, dur, subs, vis = item[0], item[1], item[2], item[3]
        dark = item[4] if len(item) > 4 else 0.0
        body = vis() + (subtitle(subs) if subs else '')
        (OUT / f'beat_{idx:02d}_{bid}.svg').write_text(svg(body, dark=dark), encoding='utf-8')
        timeline.append({'idx': idx, 'id': bid, 'start': round(t, 3), 'end': round(t + dur, 3),
                         'subs': [s for s, _ in subs] if subs else []})
        t += dur
        idx += 1
    Path('last-flight/series/part1_v2_beats.json').write_text(json.dumps(
        {'part': 1, 'version': 2, 'banner': {'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3)},
         'duration': round(t, 3), 'beats': timeline}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('битов', len(timeline), 'длительность', round(t, 2), 'масштаб до баннера', round(scale, 3), flush=True)


if __name__ == '__main__':
    build()
