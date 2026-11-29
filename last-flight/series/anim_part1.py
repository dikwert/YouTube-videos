#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР, часть 1: все 30 битов в манере ШАТУНА с движением (без синхронизации с голосом).

  python3 last-flight/series/anim_part1.py     (из корня репозитория)

Каждый бит — функция сцены scene(t), t — локальное время бита, секунды. Движение: камера, дыхание,
моргание, пар, снег, пламя, качание фонаря, пружинные появления, тряска и вспышка на ударе.
Пишет кадры контрольного листа в last-flight/series/part1_anim/ (PNG 1440x2560 для просмотра).
"""
import math
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, 'last-flight/series')
import anim_v3 as a3  # noqa: E402
import part1_frames as v1  # noqa: E402
import part1_v2 as v2  # noqa: E402
from part1_frames import BANNER  # noqa: E402

W, H = 1080, 1920
INK = '#111111'
OUT = Path('last-flight/series/part1_anim')
OUT.mkdir(parents=True, exist_ok=True)


def wrap(body, t, start=0.0, rate=0.09, punch=0.0, punch_t=None):
    return f'<g transform="{a3.cam(t, start, rate, punch, punch_t)}">' + body + '</g>'


def spring_group(x, y, t, t0, inner, dur=0.42):
    sc = a3.spring(t, t0, dur)
    if sc <= 0:
        return ''
    return f'<g transform="translate({x} {y}) scale({sc:.3f}) translate({-x} {-y})">{inner}</g>'


def sound(text, x, y, size, rot, t, t0):
    inner = (f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{size}" fill="#FFD60A" stroke="{INK}" '
             f'stroke-width="14" paint-order="stroke" transform="rotate({rot} {x} {y})">{text}</text>')
    return spring_group(x, y, t, t0, inner, 0.3)


def xmark(x, y, t, t0):
    inner = (f'<text x="{x}" y="{y}" text-anchor="middle" font-size="160" fill="#ff2b2b" stroke="#000" '
             f'stroke-width="10" paint-order="stroke">✕</text>')
    return spring_group(x, y, t, t0, inner)


def sticker(text, kind, x, y, w, t, t0):
    col = '#d92d20' if kind == 'no' else '#1fa35b'
    left = x - w / 2
    icon = (f'<circle cx="{left + 50:.0f}" cy="{y}" r="22" fill="none" stroke="#fff" stroke-width="8"/>'
            f'<line x1="{left + 36:.0f}" y1="{y + 14}" x2="{left + 64:.0f}" y2="{y - 14}" stroke="#fff" stroke-width="8"/>'
            if kind == 'no' else
            f'<path d="M{left + 36:.0f} {y} L{left + 48:.0f} {y + 12} L{left + 66:.0f} {y - 12}" stroke="#fff" '
            f'stroke-width="9" fill="none" stroke-linecap="round"/>')
    inner = (f'<rect x="{left:.0f}" y="{y - 44}" width="{w}" height="88" rx="24" fill="{col}" stroke="{INK}" stroke-width="8"/>'
             + icon + f'<text x="{x + 30}" y="{y + 16}" text-anchor="middle" font-size="44" fill="#fff">{text}</text>')
    return spring_group(x, y, t, t0, inner)


def badge(title, sub, t, t0, x=40, y=150, w=600):
    inner = (f'<rect x="{x}" y="{y}" width="{w}" height="104" rx="18" fill="#d92d20" stroke="{INK}" stroke-width="7"/>'
             f'<line x1="{x + 24}" y1="{y + 22}" x2="{x + 52}" y2="{y + 50}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
             f'<line x1="{x + 52}" y1="{y + 22}" x2="{x + 24}" y2="{y + 50}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
             f'<text x="{x + 74}" y="{y + 52}" font-size="40" fill="#fff">{title}</text>'
             f'<text x="{x + 74}" y="{y + 86}" font-size="24" fill="#ffd6d1">{sub}</text>')
    return spring_group(x + w / 2, y + 52, t, t0, inner)


def hero_room(t, mouth='talk', emotion=0.3, extra=''):
    body = [a3.log_wall(), '<circle cx="150" cy="620" r="760" fill="url(#warm)"/>',
            a3.window(640, 180, 340, 360, t, seed=21),
            a3.hero(540, 760, 2.05, t, mouth=mouth, emotion=emotion), extra]
    return wrap(''.join(body), t)


def scene_hero_calm(t):
    return a3.scene_hero(t)


def scene_hero_worry(t):
    return hero_room(t, 'calm', 0.8)


def scene_hero_mistake(t):
    extra = xmark(200, 620, t, 0.1) + xmark(820, 620, t, 0.3)
    return hero_room(t, 'smile', 0.6, extra)


def cabin_scene(t):
    body = [a3.log_wall('url(#wall)'), '<rect x="0" y="0" width="1080" height="150" fill="#3e2615"/>',
            '<rect x="0" y="1520" width="1080" height="400" fill="#4f2f18" stroke="#2a180b" stroke-width="8"/>',
            a3.window(600, 260, 400, 380, t, seed=11),
            f'<rect x="40" y="330" width="330" height="330" rx="22" fill="#2a2f38" stroke="{INK}" stroke-width="10"/>']
    for k, (cx_, cy_) in enumerate(((105, 400), (235, 400), (105, 530), (235, 530))):
        ang = math.radians(60 + 40 * math.sin(2 * math.pi * t / 2.4 + k))
        body.append(f'<circle cx="{cx_}" cy="{cy_}" r="50" fill="#0f141c" stroke="#8a95a3" stroke-width="7"/>')
        body.append(f'<line x1="{cx_}" y1="{cy_}" x2="{cx_ + 38 * math.cos(ang):.1f}" y2="{cy_ - 38 * math.sin(ang):.1f}" '
                    f'stroke="#ff5a4a" stroke-width="6"/>')
    lamp = 0.5 + 0.5 * math.sin(2 * math.pi * t / 1.1)
    body.append(f'<circle cx="200" cy="610" r="60" fill="url(#glow)" opacity="{0.4 + 0.5 * lamp:.2f}"/>')
    body.append(f'<circle cx="200" cy="610" r="22" fill="#ff3b2e" stroke="{INK}" stroke-width="5"/>')
    body.append(v1.vitya(540, 780, 200, 0))
    body.append(f'<rect x="300" y="1000" width="480" height="92" rx="10" fill="url(#wood)" stroke="{INK}" stroke-width="8"/>'
                '<text x="540" y="1060" text-anchor="middle" font-size="34" fill="#fff3da">ТАЙГА · 300 КМ ДО ЛЮДЕЙ</text>')
    body.append(a3.heli_part(540, 1000))
    return wrap(''.join(body), t)


def dashboard_scene(t):
    g = ['<rect width="1080" height="1920" fill="#2a2f38"/>']
    for i in range(0, 1920, 80):
        g.append(f'<line x1="0" y1="{i}" x2="1080" y2="{i}" stroke="#20252d" stroke-width="4"/>')
    for k, (cx_, cy_, r_) in enumerate(((270, 520, 170), (810, 520, 170), (270, 1080, 170), (810, 1080, 170))):
        g.append(f'<circle cx="{cx_}" cy="{cy_}" r="{r_}" fill="#0f141c" stroke="#8a95a3" stroke-width="14"/>')
        for tt in range(12):
            a = tt * 30 * math.pi / 180
            g.append(f'<line x1="{cx_ + (r_ - 26) * math.cos(a):.0f}" y1="{cy_ + (r_ - 26) * math.sin(a):.0f}" '
                     f'x2="{cx_ + (r_ - 8) * math.cos(a):.0f}" y2="{cy_ + (r_ - 8) * math.sin(a):.0f}" stroke="#8a95a3" stroke-width="5"/>')
        na = math.radians(40 + 70 * math.sin(2 * math.pi * t / (1.8 + 0.4 * k)))
        g.append(f'<line x1="{cx_}" y1="{cy_}" x2="{cx_ + (r_ - 40) * math.cos(na):.0f}" '
                 f'y2="{cy_ + (r_ - 40) * math.sin(na):.0f}" stroke="#ff4a3a" stroke-width="10" stroke-linecap="round"/>')
    flash = 0.4 + 0.6 * max(0.0, math.sin(2 * math.pi * t / 0.7))
    g.append(f'<circle cx="540" cy="260" r="58" fill="#ff3b2e" stroke="{INK}" stroke-width="10" opacity="{flash:.2f}"/>')
    g.append(f'<circle cx="540" cy="260" r="150" fill="url(#redglow)" opacity="{flash:.2f}"/>')
    g.append(sound('ТРЕСК', 540, 1120, 170, -6, t, 0.1))
    return wrap(''.join(g), t)


def falling_scene(t):
    x = 640 - 170 * t
    y = 600 + 420 * t * t
    body = [a3.sky_moon(), a3.spruce_band(6, 1150, 16, 230, 400, '#10263a'), a3.snow_ground(1200),
            a3.heli_big(x, y, 1.45, -28 + 12 * t, broken=True), a3.smoke(x + 420, y - 30, t, n=6, rise=200, s=1.2)]
    for k in range(10):
        ly = 300 + 140 * k
        body.append(f'<line x1="{120 + 40 * k}" y1="{ly}" x2="{260 + 40 * k}" y2="{ly + 180}" stroke="#ffffff" '
                    f'stroke-width="7" opacity="0.45" stroke-linecap="round"/>')
    body.append(a3.snowfall(t, n=160, seed=8, speed=340, wind=-90, alpha=0.8))
    body.append(sound('ЗАГЛОХ', 540, 220, 110, -4, t, 0.2))
    return wrap(''.join(body), t, rate=0.09)


def impact_scene(t):
    dx, dy = a3.shake(t, 0.0, amp=22.0, dur=0.35)
    flash = max(0.0, 1 - t / 0.12)
    body = [a3.sky_moon(), a3.spruce_band(9, 1150, 14, 240, 420, '#0e2338'), a3.snow_ground(1180)]
    body.append(spring_group(540, 960, t, 0.0, v2.snow_burst(540, 960, 520), 0.25))
    body.append(a3.heli_big(560, 1190, 1.2, -22, True))
    body.append(sound('БУМ', 540, 560, 210, -8, t, 0.05))
    return (f'<g transform="translate({dx:.1f} {dy:.1f})">' + wrap(''.join(body), t, rate=0.05) + '</g>'
            f'<rect width="{W}" height="{H}" fill="#ffffff" opacity="{flash:.2f}"/>')


def legs_scene(t):
    body = [a3.sky_moon(), a3.spruce_band(10, 1100, 14, 200, 360, '#0d2135'), a3.snow_ground(1160),
            '<rect x="0" y="780" width="1080" height="120" fill="#7a8694" stroke="#111" stroke-width="12"/>']
    sway = 4 * math.sin(2 * math.pi * t / 2.2)
    legs = ('<rect x="200" y="900" width="250" height="620" rx="60" fill="#2d3b55" stroke="#111" stroke-width="10"/>'
            '<rect x="560" y="900" width="250" height="620" rx="60" fill="#2d3b55" stroke="#111" stroke-width="10"/>'
            + v2.boot(330, 1560, 1.8, 0) + v2.boot(680, 1560, 1.8, 0))
    body.append(f'<g transform="translate({sway:.1f} 0)">' + legs + '</g>')
    body.append(a3.snowfall(t, n=120, seed=12, speed=240, wind=30))
    body.append(sound('ХРУСТ', 540, 1000, 120, -5, t, 0.2))
    return wrap(''.join(body), t)


def radio_scene(t):
    body = [a3.log_wall('#2a180b'), f'<g transform="translate(540 960) scale(2.0) translate(-540 -900)">'
            + v1.radio(540, 900) + '</g>']
    led = 0.5 + 0.5 * math.sin(2 * math.pi * t / 0.6)
    body.append(f'<circle cx="{540 + 2.0 * 120 - 540:.0f}" cy="768" r="20" fill="#2ee06b" opacity="{led:.2f}"/>')
    body.append(sound('Ш-Ш-Ш', 540, 480, 150, 0, t, 0.15))
    body.append(xmark(540, 1500, t, 0.5))
    return wrap(''.join(body), t)


def thermo_scene(t):
    body = [a3.sky_moon(), a3.spruce_band(13, 1150, 12, 200, 340, '#0e2238'), a3.snow_ground(1200),
            f'<rect x="440" y="260" width="200" height="1200" rx="100" fill="#e9f2fb" stroke="{INK}" stroke-width="14"/>']
    level = 600 + 120 * (0.5 + 0.5 * math.sin(2 * math.pi * t / 3.0))
    body.append(f'<rect x="500" y="{1460 - level:.0f}" width="80" height="{level:.0f}" fill="#e4352b" stroke="{INK}" stroke-width="8"/>')
    body.append(f'<circle cx="540" cy="1520" r="170" fill="#e4352b" stroke="{INK}" stroke-width="14"/>')
    body.append(spring_group(540, 1080, t, 0.2, '<text x="540" y="1080" text-anchor="middle" font-size="150" fill="#fff" '
                                                  'stroke="#000" stroke-width="10" paint-order="stroke">−30°</text>'))
    for k, (x, y) in enumerate(((150, 360), (880, 520), (170, 1180), (900, 1300), (120, 760), (930, 880))):
        tw = 0.5 + 0.5 * math.sin(2 * math.pi * t / 1.3 + k)
        body.append(f'<path d="M{x} {y} l12 -18 l-12 -18 l-12 18 Z" fill="#fff" stroke="{INK}" stroke-width="3" opacity="{tw:.2f}"/>')
    body.append(a3.snowfall(t, n=100, seed=14, speed=200, wind=20))
    return wrap(''.join(body), t)


def timer_scene(t):
    hand = 360 * t / 6.0
    card = (f'<rect x="140" y="640" width="800" height="420" rx="36" fill="#14110d" stroke="#ff9f1c" stroke-width="14"/>'
            f'<circle cx="300" cy="850" r="90" fill="#0f141c" stroke="#ff9f1c" stroke-width="10"/>'
            f'<line x1="300" y1="850" x2="{300 + 60 * math.sin(math.radians(hand)):.1f}" '
            f'y2="{850 - 60 * math.cos(math.radians(hand)):.1f}" stroke="#ffd27a" stroke-width="10" stroke-linecap="round"/>'
            '<text x="640" y="880" text-anchor="middle" font-size="110" fill="#fff">02:00</text>'
            '<text x="540" y="1010" text-anchor="middle" font-size="60" fill="#ffffff">2 ЧАСА СПУСТЯ</text>')
    body = [f'<rect width="{W}" height="{H}" fill="#0b0f16"/>', spring_group(540, 850, t, 0.1, card, 0.5)]
    return wrap(''.join(body), t)


def clue1_scene(t):
    body = [f'<rect width="{W}" height="{H}" fill="#101b2a"/>']
    drift = 20 * t
    for x_, y_, r_ in ((220, 360, 150), (420, 300, 190), (680, 340, 160), (860, 420, 120)):
        body.append(f'<circle cx="{(x_ + drift) % 1200 - 60:.0f}" cy="{y_}" r="{r_}" fill="#4a5a6e" stroke="{INK}" stroke-width="10"/>')
    body.append(a3.snowfall(t, n=220, seed=21, speed=300, wind=80))
    bob = 6 * math.sin(2 * math.pi * t / 2.5)
    body.append(f'<g transform="translate(0 {bob:.1f})">' + a3.heli_big(540, 1040, 1.2, -8, broken=False) + '</g>')
    end = 880 + 440 * min(1.0, t / 0.5)
    body.append(f'<line x1="180" y1="780" x2="{end:.0f}" y2="{780 + 540 * min(1.0, t / 0.5):.0f}" stroke="#ff2b2b" '
                f'stroke-width="40" stroke-linecap="round"/>')
    body.append(badge('УЛИКА №1', 'спасатели не летают ночью', t, 0.1, x=240, y=1420, w=600))
    return wrap(''.join(body), t)


def clue2_scene(t):
    body = ['<rect width="1080" height="1920" fill="#dfeaf5"/>']
    for x_ in range(0, 1080, 36):
        body.append(f'<circle cx="{x_ + (x_ * 7) % 21}" cy="{(x_ * 13) % 1920}" r="3" fill="#b9cde0"/>')
    body.append('<rect x="0" y="0" width="1080" height="360" fill="#1d2a3c"/>')
    body.append(v2.heli2(540, 1000, 1.1, 90, 'lying'))
    for k, (x_, y_) in enumerate(((120, 520), (200, 680), (290, 800), (380, 880), (460, 920))):
        foot = f'<g transform="translate({x_} {y_}) scale(2.4) translate({-x_} {-y_})">' + v1.footprint(x_, y_, 30 + k * 4) + '</g>'
        body.append(spring_group(x_, y_, t, 0.2 + 0.35 * k, foot, 0.3))
    body.append(f'<path d="M120 520 Q300 760 520 900" stroke="#ff2b2b" stroke-width="12" stroke-dasharray="26 18" '
                f'stroke-dashoffset="{-120 * t:.1f}" fill="none"/>')
    body.append(badge('УЛИКА №2', 'вид сверху', t, 0.0, x=60, y=110, w=520))
    return wrap(''.join(body), t)


def vitya_scene(t):
    look = -1 + 2 * (0.5 + 0.5 * math.sin(2 * math.pi * t / 4.0))
    body = [f'<rect width="{W}" height="{H}" fill="#0b1626"/>',
            f'<g transform="translate(540 900) scale(2.2) translate(-540 -900)">' + v1.vitya(540, 900, 210, look)]
    if a3.blink_open(t) < 0.5:
        body.append('<rect x="480" y="868" width="120" height="22" fill="#f0c9a0"/>')
    body.append('</g>')
    return wrap(''.join(body), t)


def crate_scene(t):
    glow = 0.5 + 0.5 * math.sin(2 * math.pi * t / 1.6)
    body = [f'<rect width="{W}" height="{H}" fill="#0b1626"/>',
            f'<circle cx="540" cy="1040" r="520" fill="url(#redglow)" opacity="{0.4 + 0.5 * glow:.2f}"/>',
            f'<g transform="translate(540 960) scale(2.0) translate(-540 -1040)">' + v1.crate(540, 1040) + '</g>']
    return wrap(''.join(body), t)


def window_red_scene(t):
    flick = 0.55 + 0.45 * math.sin(2 * math.pi * t / 0.45)
    body = [a3.log_wall('#4a2c16'), a3.window(190, 380, 700, 900, t, seed=9),
            f'<circle cx="330" cy="900" r="120" fill="#ff3b2e" opacity="{flick * 0.6:.2f}"/>',
            f'<circle cx="760" cy="820" r="100" fill="#ff3b2e" opacity="{flick * 0.5:.2f}"/>']
    return wrap(''.join(body), t)


def banner_scene(t):
    base = window_red_scene(0.0)
    banner = (f'<image href="{BANNER}" x="90" y="700" width="900" height="357" '
              f'transform="{"" if a3.spring(t, 0.0) >= 1 else ""}"/>')
    sc = a3.spring(t, 0.0)
    banner_g = f'<g transform="translate(540 878) scale({sc:.3f}) translate(-540 -878)">{banner}</g>'
    return base + f'<rect width="{W}" height="{H}" fill="#000" opacity="0.45"/>' + banner_g


def error_scene(t):
    line_w = 580 * min(1.0, t / 0.4)
    body = [f'<rect width="{W}" height="{H}" fill="#0a1220"/>',
            spring_group(540, 790, t, 0.0,
                         f'<rect x="150" y="640" width="780" height="300" rx="36" fill="#ffd21f" stroke="{INK}" stroke-width="14"/>'
                         f'<text x="540" y="840" text-anchor="middle" font-size="150" fill="{INK}">ОШИБКА 1</text>', 0.45),
            f'<text x="540" y="1040" text-anchor="middle" font-size="46" fill="#fff">КРИЧАТЬ «МЫ ЗДЕСЬ!»</text>',
            f'<rect x="250" y="1062" width="{line_w:.0f}" height="8" fill="#ff2b2b"/>']
    return ''.join(body)


def shout_scene(t):
    body = [a3.sky_moon(), a3.spruce_band(15, 1150, 12, 220, 380, '#0f2236'), a3.snow_ground(1420),
            a3.hero(540, 640, 2.2, t, mouth='shout', emotion=0.9)]
    body.append(sticker('НЕ ДЕЛАЙ', 'no', 540, 1650, 860, t, 0.2))
    return wrap(''.join(body), t, rate=0.09)


def campfire_scene(t):
    flick = 1 + 0.08 * math.sin(2 * math.pi * t / 0.25)
    fire = (f'<g transform="translate(540 1200) scale(1.7) translate(-540 -1200)">'
            f'<g transform="translate(540 1200) scale(1 {flick:.3f}) translate(-540 -1200)">'
            + v1.campfire(540, 1200) + '</g></g>')
    body = [a3.sky_moon(), a3.spruce_band(16, 1150, 12, 220, 380, '#0f2236'), a3.snow_ground(1280), fire]
    body.append(a3.smoke(540, 900, t, n=5, rise=260, s=1.4))
    shake_m = 6 * math.sin(2 * math.pi * t / 0.8)
    body.append(f'<g transform="translate({shake_m:.1f} 0)">' + v2.mitten(230, 1050, -18) + v2.mitten(860, 1040, 14) + '</g>')
    body.append(a3.snowfall(t, n=140, seed=17, speed=240, wind=40))
    body.append(sticker('ДЕЛАЙ: ПОТУШИ ОГОНЬ', 'do', 540, 1620, 900, t, 0.3))
    return wrap(''.join(body), t)


def hide_scene(t):
    body = [a3.sky_moon(), a3.spruce_band(18, 1150, 12, 220, 380, '#0f2236'), a3.snow_ground(1300),
            a3.hero(330, 760, 2.0, t, mouth='calm', emotion=0.2), v2.fence_panel(980)]
    return wrap(''.join(body), t)


def boots_scene(t):
    bob = 2 * math.sin(2 * math.pi * t / 1.2)
    body = [a3.sky_moon(), a3.snow_ground(1280),
            f'<g transform="translate(0 {bob:.1f})">' + v2.boot(260, 1280, 3.0, -6) + v2.boot(780, 1300, 3.0, 7) + '</g>',
            a3.snowfall(t, n=120, seed=23, speed=220, wind=30)]
    body.append(sound('ХРУСТ', 540, 760, 180, -6, t, 0.1))
    return wrap(''.join(body), t)


def bandits_scene(t):
    body = [a3.sky_moon(), a3.spruce_band(4, 1150, 18, 240, 420, '#0f2236'), a3.spruce_band(5, 1270, 14, 360, 560, '#09192a'),
            a3.snow_ground(1210), f'<circle cx="540" cy="900" r="620" fill="url(#warm)" opacity="0.35"/>',
            a3.bandit_fig(240, 760, 1.45, lantern=True), a3.bandit_fig(560, 640, 1.65, lantern=True),
            a3.bandit_fig(860, 790, 1.4, lantern=False), a3.snowfall(t, n=140, seed=19, speed=220, wind=30)]
    return wrap(''.join(body), t)


def glove_scene(t):
    pulse = 0.6 + 0.4 * math.sin(2 * math.pi * t / 1.4)
    body = [a3.sky_moon(), a3.spruce_band(19, 1150, 12, 220, 380, '#0f2236'), a3.snow_ground(1240),
            v2.glove(700, 1300, 2.0, -10), v1.lantern(560, 1080, True, 300),
            f'<circle cx="560" cy="1080" r="300" fill="url(#glow)" opacity="{pulse * 0.6:.2f}"/>']
    body.append(v1.bubble(120, 300, 'ПИЛОТ… ГДЕ ЯЩИК?', 760, 150))
    return wrap(''.join(body), t)


def dark_scene(t):
    fade = max(0.0, 1 - t / 0.4)
    body = [f'<rect width="{W}" height="{H}" fill="#050912"/>',
            f'<circle cx="540" cy="960" r="200" fill="url(#glow)" opacity="{fade:.2f}"/>']
    return ''.join(body)


def title_scene(t):
    pulse = 0.7 + 0.3 * math.sin(2 * math.pi * t / 0.5)
    body = [f'<rect width="{W}" height="{H}" fill="#050000"/>',
            f'<circle cx="540" cy="960" r="520" fill="url(#redglow)" opacity="{pulse:.2f}"/>',
            spring_group(540, 960, t, 0.0,
                         '<text x="540" y="960" text-anchor="middle" font-size="88" fill="#ff2b2b" stroke="#000" '
                         'stroke-width="12" paint-order="stroke">ПОСЛЕДНИЙ РЕЙС</text>', 0.4)]
    return ''.join(body)


def choice_scene(t):
    body = [a3.sky_moon(), a3.spruce_band(20, 1150, 12, 220, 380, '#0f2236'), a3.snow_ground(1220),
            a3.hero(540, 500, 1.5, t, mouth='smile', emotion=0.2)]
    body.append('<rect x="60" y="1100" width="960" height="330" rx="34" fill="#000" opacity="0.6"/>')
    body.append('<text x="540" y="1200" text-anchor="middle" font-size="50" fill="#fff">ЧТО ДЕЛАЕШЬ? ПИШИ 1 ИЛИ 2</text>')
    pulse = 1 + 0.02 * math.sin(2 * math.pi * t / 0.9)
    body.append(f'<g transform="translate(540 1280) scale({pulse:.3f}) translate(-540 -1280)">'
                '<rect x="120" y="1230" width="840" height="100" rx="24" fill="#1f63d8" stroke="' + INK + '" stroke-width="8"/>'
                '<text x="540" y="1298" text-anchor="middle" font-size="50" fill="#fff">1 · ОТДАТЬ ЯЩИК</text></g>')
    body.append('<rect x="120" y="1350" width="840" height="100" rx="24" fill="#d92d20" stroke="' + INK + '" stroke-width="8"/>'
                '<text x="540" y="1418" text-anchor="middle" font-size="50" fill="#fff">2 · МОЛЧАТЬ</text>')
    return wrap(''.join(body), t)


def scene_street_wreck(t):
    return a3.scene_street(t)


def scene_trunks(t):
    return a3.scene_trunks(t)


SCENES = {
    'street_wreck': scene_street_wreck, 'trunks_glow': scene_trunks, 'hero_calm': scene_hero_calm,
    'hero_worry': scene_hero_worry, 'hero_mistake': scene_hero_mistake, 'cabin': cabin_scene,
    'dashboard': dashboard_scene, 'falling': falling_scene, 'impact': impact_scene, 'legs_pinned': legs_scene,
    'radio': radio_scene, 'thermo': thermo_scene, 'timer_card': timer_scene, 'lantern_near': scene_trunks,
    'clue_one': clue1_scene, 'clue_two': clue2_scene, 'vitya_eyes': vitya_scene, 'iron_box': crate_scene,
    'window_red': window_red_scene, 'banner': banner_scene, 'error_one': error_scene, 'hero_shout': shout_scene,
    'campfire_mittens': campfire_scene, 'hide_panel': hide_scene, 'boots_snow': boots_scene,
    'bandits_three': bandits_scene, 'glove_lantern': glove_scene, 'lamp_out': dark_scene,
    'title_flash': title_scene, 'choice': choice_scene,
}


REDGLOW = ('<radialGradient id="redglow"><stop offset="0" stop-color="#ff3b2e" stop-opacity="0.9"/>'
          '<stop offset="1" stop-color="#ff3b2e" stop-opacity="0"/></radialGradient>')


def make_svg(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'{a3.defs().replace("</defs>", REDGLOW + "</defs>")}{body}{v1.label()}</svg>')


def main():
    frames = []
    durations = {bid: d for bid, d, _, _ in v2.frames_pre()}
    durations.update({item[0]: item[1] for item in v2.frames_post()})
    durations['banner'] = 5.033
    for bid, fn in SCENES.items():
        t_mid = durations.get(bid, 2.0) / 2
        svg_p = OUT / f'{bid}.svg'
        svg_p.write_text(make_svg(fn(t_mid)), encoding='utf-8')
        frames.append({'svg': str(svg_p.resolve()), 'png': str((OUT / f'{bid}.png').resolve()), 'transparent': False})
    import json
    man = OUT / 'manifest.json'
    man.write_text(json.dumps(frames, ensure_ascii=False), encoding='utf-8')
    subprocess.run(['node', 'last-flight/series/shot_hd.js', str(man)], check=True)
    print('битов', len(frames), flush=True)


if __name__ == '__main__':
    main()
