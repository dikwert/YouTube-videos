#!/usr/bin/env python3
"""Старый текст (Аня), видео по частям: кадры с движением, субтитры по строкам (таймкоды ElevenLabs STT),
баннер «БУБА VPN» ровно на 30.00 с, голос — ваши mp3.

  python3 last-flight/old/build_old.py 1          (одна часть; 1–5)
  python3 last-flight/old/build_old.py all

Пишет last-flight/old/out/part{N}.mp4 (1440x2560, 30 fps). Кадры — в scratchpad.
"""
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, 'last-flight/series')
sys.path.insert(0, 'last-flight/old')
import anim_v3 as a3  # noqa: E402
import anim_part1 as ap  # noqa: E402
import part1_frames as v1  # noqa: E402
import old_scenes as os_  # noqa: E402

W, H = 1080, 1920
FPS = 30
BANNER_AT, BANNER_DUR = 30.0, 5.033333
SCR = Path('/tmp/claude-0/-home-user-YouTube-videos/9c5669ff-1d27-5adb-98e6-22959caca78e/scratchpad/old')
OUT = Path('last-flight/old/out')
OUT.mkdir(parents=True, exist_ok=True)
MARK = '— 30 сек: БУБА —'
LIGHT_OFF = 0.05  # свет гаснет через 0.05 с после последнего слова части
LOUD = 'loudnorm=I=-16:TP=-2.0:LRA=11'  # громкость −16 LUFS, пик не выше −2.0 dBTP
DANGER = {1: ['не спасатели', 'тихо'], 2: ['золото', 'темно'], 3: ['отдай золото'],
          4: ['выстрел', 'исчез'], 5: ['утонуло', 'погас']}

# соответствия: подстрока строки текста -> сцена (до баннера и после)
PLAN = {
    1: {'pre': [('Нас нашли', 'anya', {'mouth': 'whisper', 'emotion': 0.2}), ('Но это были', 'lantern', {}),
                ('За шесть часов', 'cabin', {}), ('Пилот Виктор', 'viktor', {}), ('Последний рейс', 'dawn_heli', {}),
                ('Под сиденьем', 'crate', {}), ('Двигатель кашлянул', 'cabin_smoke', {}),
                ('Потом — тишина', 'cabin_flicker', {}), ('Держись', 'impact', {})],
        'post': [('Я очнулась', 'street_old', {}), ('Виктор живой', 'legs', {}), ('Рация молчит', 'radio', {}),
                 ('Минус тридцать', 'thermo', {}), ('Я развела костёр', 'campfire_plain', {}),
                 ('Между деревьями', 'lantern', {}), ('Мы здесь', 'anya_shout', {}),
                 ('Свет остановился', 'lantern', {}), ('И погас', 'dark', {}), ('А за спиной', 'bandits', {})]},
    2: {'pre': [('Прошлый раз: крушение', 'street_old', {}), ('Я обернулась', 'matvey', {'mouth': 'calm'}),
                ('Не кричи, дочка', 'matvey', {'mouth': 'talk'}), ('Его звали', 'matvey', {'mouth': 'calm'}),
                ('С фонарём', 'window_beam', {}),
                ('Им нужен', 'bandit_shout', {}), ('Я посмотрела', 'viktor', {})],
        'post': [('Я открыла ящик', 'gold', {}), ('Ты вёз золото', 'viktor', {}),
                 ('Вдали загудел мотор', 'headlights', {}), ('Гасите костёр', 'campfire_plain', {}),
                 ('И стало темно', 'dark', {})]},
    3: {'pre': [('Прошлый раз: старик', 'headlights', {}), ('Они были', 'bandits', {}),
                ('Мы лежали в снегу', 'street_old', {}), ('Вертолёт пустой', 'bandit_shout', {}),
                ('Матвей тащил Виктора', 'sled', {}), ('Я несла ящик', 'sled', {})],
        'post': [('К утру', 'hut', {}), ('Матвей зашил', 'hut', {}), ('И тут', 'dog', {'bark': True}),
                 ('В окно ударил', 'window_beam', {}), ('Старик! Отдай золото', 'bandit_shout', {}),
                 ('Матвей молча', 'dark', {})]},
    4: {'pre': [('Прошлый раз: собаки', 'dog', {'bark': True}), ('Матвей открыл', 'trapdoor', {}),
                ('Лаз ведёт к реке', 'matvey', {'mouth': 'talk'}), ('Мы ползли', 'tunnel', {}),
                ('Потом выстрел', 'shot', {}), ('Потом тишина', 'tunnel', {})],
        'post': [('Мы вылезли у реки', 'river', {}), ('Я тащила Виктора', 'sled', {}),
                 ('Лёд трещал', 'ice_crack', {}), ('Брось меня', 'viktor', {}), ('Сзади — фары', 'headlights', {}),
                 ('Лёд треснул', 'ice_crack', {}), ('Он исчез', 'splash', {}), ('Фонарик ушёл', 'dark', {}),
                 ('И погас', 'dark', {})]},
    5: {'pre': [('Прошлый раз: погоня', 'ice_crack', {}), ('Я легла на лёд', 'hand_water', {}),
                ('Схватила за капюшон', 'hood', {}), ('Снегоход был рядом', 'chase', {}),
                ('Им нужен ящик', 'crate', {}), ('Я толкнула его', 'ice_crack', {}), ('Снегоход рванул', 'chase', {})],
        'post': [('Лёд не выдержал', 'splash', {}), ('Утром прилетели', 'dawn_heli', {}),
                 ('И Матвей с ними', 'matvey', {}), ('Я поднялась на борт', 'cabin', {}),
                 ('Пилот обернулся', 'viktor', {}), ('Я никому', 'cabin_flicker', {}), ('И погас', 'dark', {})]},
}


# ---------- недостающие сцены ----------

def street_old(t):
    body = [a3.sky_moon(), a3.spruce_band(1, 1150, 16, 230, 400, '#10263a'), a3.spruce_band(2, 1280, 14, 340, 520, '#0b1c2c'),
            a3.snow_ground(1120), a3.heli_big(560, 1270, 1.7, -9), a3.smoke(900, 1080, t, n=7, rise=260, s=1.5),
            a3.lantern_hang(200, 900, t, 1.0), a3.snowfall(t, n=220, seed=3, speed=260, wind=50)]
    return os_.wrap(''.join(body), t)


def campfire_plain(t):
    flick = 1 + 0.08 * math.sin(2 * math.pi * t / 0.25)
    fire = ('<g transform="translate(540 1200) scale(1.7) translate(-540 -1200)">'
            f'<g transform="translate(540 1200) scale(1 {flick:.3f}) translate(-540 -1200)">' + v1.campfire(540, 1200) + '</g></g>')
    body = [a3.sky_moon(), a3.spruce_band(16, 1150, 12, 220, 380, '#0f2236'), a3.snow_ground(1280), fire,
            a3.smoke(540, 900, t, n=5, rise=260, s=1.4), a3.snowfall(t, n=140, seed=17, speed=240, wind=40)]
    return os_.wrap(''.join(body), t)


def matvey_room(t, mouth='calm'):
    # свет лампы мерцает двумя тонами (0.9 и 0.37 с), комната не замирает
    glow = 0.9 + 0.06 * math.sin(2 * math.pi * t / 0.9) + 0.04 * math.sin(2 * math.pi * t / 0.37)
    body = [a3.log_wall('#5a3a20'), f'<circle cx="150" cy="620" r="760" fill="url(#warm)" opacity="{glow:.3f}"/>',
            a3.window(640, 180, 340, 360, t, seed=23), os_.matvey(540, 760, 2.05, t, mouth)]
    return os_.wrap(''.join(body), t)


def dog_room(t, bark=True):
    body = [a3.log_wall('#4a2c16'), a3.window(180, 300, 720, 820, t, seed=25), os_.dog(540, 1150, 2.2, bark, t),
            a3.snowfall(t, n=60, seed=26, speed=200, wind=30)]
    return os_.wrap(''.join(body), t)


def shot_scene(t):
    flash = max(0.0, 1 - t / 0.15)
    body = ['<rect width="1080" height="1920" fill="#0a1424"/>', a3.spruce_band(51, 1150, 14, 240, 420, '#0f2236'),
            a3.snow_ground(1200), a3.snowfall(t, n=160, seed=23, speed=240, wind=40), ap.sound('ВЫСТРЕЛ', 540, 900, 150, -4, t, 0.0)]
    return os_.wrap(''.join(body), t) + f'<rect width="1080" height="1920" fill="#fff" opacity="{flash:.2f}"/>'


def bandit_room(t):
    body = [a3.sky_moon(), a3.spruce_band(4, 1150, 18, 240, 420, '#0f2236'), a3.snow_ground(1210),
            a3.bandit_fig(240, 760, 1.45, lantern=True, t=t), os_.bandit_shout(560, 640, 1.65, t),
            a3.bandit_fig(860, 790, 1.4, lantern=False, t=t)]
    return os_.wrap(''.join(body), t)


def scene(name, params, t):
    p = params or {}
    if name == 'street_old':
        return street_old(t)
    if name == 'cabin':
        return ap.cabin_scene(t)
    if name == 'viktor':
        return os_.viktor_scene(t)
    if name == 'dawn_heli':
        return os_.dawn_heli_scene(t)
    if name == 'crate':
        return os_.crate_scene(t)
    if name == 'cabin_smoke':
        return os_.cabin_smoke_scene(t)
    if name == 'cabin_flicker':
        return os_.cabin_flicker_scene(t)
    if name == 'impact':
        return ap.impact_scene(t)
    if name == 'legs':
        return ap.legs_scene(t)
    if name == 'radio':
        return ap.radio_scene(t)
    if name == 'thermo':
        return ap.thermo_scene(t)
    if name == 'campfire_plain':
        return campfire_plain(t)
    if name == 'lantern':
        return a3.scene_trunks(t)
    if name == 'anya':
        return os_.anya_room(t, p.get('mouth', 'talk'), p.get('emotion', 0.3))
    if name == 'anya_shout':
        return os_.anya_room(t, 'shout', 0.9)
    if name == 'bandits':
        return ap.bandits_scene(t)
    if name == 'bandit_shout':
        return bandit_room(t)
    if name == 'matvey':
        return matvey_room(t, p.get('mouth', 'calm'))
    if name == 'gold':
        return os_.gold_scene(t)
    if name == 'headlights':
        return os_.headlights_scene(t)
    if name == 'dog':
        return dog_room(t, p.get('bark', True))
    if name == 'window_beam':
        return os_.window_beam_scene(t)
    if name == 'hut':
        return os_.hut_scene(t)
    if name == 'sled':
        return os_.sled_scene(t)
    if name == 'trapdoor':
        return os_.trapdoor_scene(t)
    if name == 'tunnel':
        return os_.tunnel_scene(t)
    if name == 'shot':
        return shot_scene(t)
    if name == 'river':
        return os_.river_scene(t)
    if name == 'ice_crack':
        return os_.ice_crack_scene(t)
    if name == 'splash':
        return os_.splash_scene(t)
    if name == 'hand_water':
        return os_.hand_water_scene(t)
    if name == 'hood':
        return os_.hood_scene(t)
    if name == 'chase':
        return os_.chase_scene(t)
    if name == 'dark':
        return os_.dark_scene(t)
    if name == 'banner':
        return os_.banner_scene(t)
    if name == 'blackout':
        return os_.blackout(t)
    raise KeyError(name)


# ---------- сборка ----------

BLACK_SVG = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
             '<rect width="%d" height="%d" fill="#000"/></svg>' % (W, H))


def breathe(body, t):
    """Общее движение кадра: покачивание камеры ±6 и ±4 px (периоды 2.7 и 2.1 с), масштаб 1.02 прячет края."""
    dx = 6 * math.sin(2 * math.pi * t / 2.7)
    dy = 4 * math.sin(2 * math.pi * t / 2.1 + 1.0)
    return (f'<g transform="translate({540 + dx:.2f} {960 + dy:.2f}) scale(1.02) translate(-540 -960)">'
            f'{body}</g>')


# тёмные сцены: зерно сильнее (иначе после сжатия кадры почти не отличаются)
DARK_BOOST = {'tunnel', 'trapdoor', 'shot', 'river', 'ice_crack', 'splash', 'hand_water', 'hood', 'chase'}
GRAIN = Path('last-flight/old/out/grain.png')  # плёночное зерно, создаётся один раз (out/ не в git)


def ensure_grain():
    if not GRAIN.exists():
        GRAIN.parent.mkdir(parents=True, exist_ok=True)
        rng = np.random.default_rng(7)
        Image.fromarray(rng.normal(128, 25, size=(960, 540)).clip(0, 255).astype(np.uint8)).save(GRAIN)


def grain(f, strength=0.5):
    """Плёночное зерно поверх кадра (мягкий свет, 35%): шаблон сдвигается каждый кадр, кадр не замирает."""
    dx, dy = (f * 97) % 540, (f * 151) % 960
    return (f'<defs><pattern id="grainpat" patternUnits="userSpaceOnUse" width="540" height="960" '
            f'patternTransform="translate({dx} {dy})"><image href="file://{GRAIN.resolve()}" width="540" height="960"/>'
            f'</pattern></defs><rect width="{W}" height="{H}" fill="url(#grainpat)" '
            f'style="mix-blend-mode:soft-light" opacity="{strength}"/>')


def find_line(lines, sub, pre, start_from):
    for i in range(start_from, len(lines)):
        ln = lines[i]
        if ln['pre'] == pre and sub in ln['text']:
            return i
    raise ValueError(f'нет строки с «{sub}» (pre={pre})')


def make_beats(part, align):
    lines = align['lines']
    beats = []
    # до баннера
    cursor = 0
    prev_end = 0.0
    entries = PLAN[part]['pre']
    idxs = []
    for sub, name, params in entries:
        i = find_line(lines, sub, True, cursor)
        cursor = i + 1
        idxs.append((i, name, params))
    for k, (i, name, params) in enumerate(idxs):
        start = 0.0 if k == 0 else max(prev_end, lines[i]['start'] - 0.12)
        end = BANNER_AT if k == len(idxs) - 1 else max(start + 0.2, lines[idxs[k + 1][0]]['start'] - 0.12)
        beats.append({'start': start, 'end': end, 'name': name, 'params': params})
        prev_end = end
    # баннер
    beats.append({'start': BANNER_AT, 'end': BANNER_AT + BANNER_DUR, 'name': 'banner', 'params': {}})
    # после баннера
    cursor = 0
    idxs = []
    for sub, name, params in PLAN[part]['post']:
        i = find_line(lines, sub, False, cursor)
        cursor = i + 1
        idxs.append((i, name, params))
    base = BANNER_AT + BANNER_DUR
    for k, (i, name, params) in enumerate(idxs):
        start = base if k == 0 else max(base, lines[i]['start'] - 0.12)
        if k == len(idxs) - 1:
            end = lines[-1]['end'] + LIGHT_OFF  # последняя отмеченная сцена держит хвост части
        else:
            end = lines[idxs[k + 1][0]]['start'] - 0.12
        beats.append({'start': start, 'end': max(end, start + 0.2), 'name': name, 'params': params})
    # концовка: свет гаснет на последнем слове, затем чернота 0.3–0.5 с до конца видео
    beats.append({'start': lines[-1]['end'] + LIGHT_OFF, 'end': align['duration'], 'name': 'blackout', 'params': {}})
    return beats


def beat_at(beats, t):
    for b in beats:
        if b['start'] <= t < b['end']:
            return b
    return beats[-1]


def subtitle_svg(text, danger):
    tokens = text.split()
    key = max(tokens, key=lambda w: len(re.sub(r'\W', '', w))) if tokens else ''
    parts = []
    for w in tokens:
        low = re.sub(r'[^0-9a-zа-яё]', '', w.lower())
        kind = 'r' if any(low == d.replace(' ', '') or low in d.split() for d in danger) else ('y' if w == key else 'w')
        parts.append((w, kind))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'{v1.defs()}{v1.subtitle(parts) if parts else ""}</svg>')


def loudnorm(path):
    """Громкость как у коротких роликов: два прохода loudnorm, видео не перекодируется."""
    meas = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-vn',
                           '-af', LOUD + ':print_format=json', '-f', 'null', '-'],
                          capture_output=True, text=True, check=True).stderr
    j = json.loads(meas[meas.rfind('{'):meas.rfind('}') + 1])
    af = (f"{LOUD}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    tmp = path.with_name(path.stem + '_norm.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-map', '0:v', '-map', '0:a', '-c:v', 'copy',
                    '-af', af, '-c:a', 'aac', '-b:a', '192k', str(tmp)], check=True)
    tmp.replace(path)


def render_part(part):
    ensure_grain()
    align = json.loads(Path(f'last-flight/old/part{part}_align.json').read_text(encoding='utf-8'))
    beats = make_beats(part, align)
    pdir = SCR / f'part{part}'
    (pdir / 'svg').mkdir(parents=True, exist_ok=True)
    (pdir / 'png').mkdir(parents=True, exist_ok=True)
    (pdir / 'sub').mkdir(parents=True, exist_ok=True)
    manifest = []
    dur = align['duration']
    nframes = int(math.ceil(dur * FPS))
    for f in range(nframes):
        t = f / FPS
        b = beat_at(beats, t)
        body = scene(b['name'], b['params'], max(0.0, t - b['start']))
        sp = pdir / 'svg' / f'f_{f:05d}.svg'
        strength = 1.0 if b['name'] in ('tunnel', 'shot') else (0.8 if b['name'] in DARK_BOOST else 0.5)
        svg = BLACK_SVG if b['name'] == 'blackout' else ap.make_svg(breathe(body, t) + grain(f, strength))
        sp.write_text(svg, encoding='utf-8')
        manifest.append({'svg': str(sp.resolve()), 'png': str((pdir / 'png' / f'f_{f:05d}.png').resolve()), 'transparent': False})
    # субтитры: по строкам
    sub_items = []
    for k, ln in enumerate(align['lines']):
        sp = pdir / 'sub' / f'sub_{k:03d}.svg'
        sp.write_text(subtitle_svg(ln['text'], DANGER[part]), encoding='utf-8')
        sub_items.append({'svg': str(sp.resolve()), 'png': str((pdir / 'sub' / f'sub_{k:03d}.png').resolve()), 'transparent': True,
                          'start': ln['start'], 'end': ln['end']})
    blank = pdir / 'sub' / 'blank.svg'
    blank.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"></svg>', encoding='utf-8')
    manifest_sub = [{'svg': str(blank.resolve()), 'png': str((pdir / 'sub' / 'blank.png').resolve()), 'transparent': True}]
    manifest_sub += [{k: v for k, v in it.items() if k in ('svg', 'png', 'transparent')} for it in sub_items]
    man = pdir / 'manifest.json'
    man.write_text(json.dumps(manifest + manifest_sub, ensure_ascii=False), encoding='utf-8')
    subprocess.run(['node', 'last-flight/series/shot_hd.js', str(man)], check=True)
    # дорожка субтитров
    lst = []
    t = 0.0
    blank_png = (pdir / 'sub' / 'blank.png').resolve()
    for it in sorted(sub_items, key=lambda x: x['start']):
        if it['start'] > t + 1e-6:
            lst.append((blank_png, it['start'] - t))
        d = max(0.05, it['end'] - it['start'])
        lst.append((Path(it['png']).resolve(), d))
        t = it['start'] + d
    if dur > t:
        lst.append((blank_png, dur - t))
    lines_txt = ''.join(f"file '{p}'\nduration {d:.3f}\n" for p, d in lst) + f"file '{lst[-1][0]}'\n"
    (pdir / 'subs.txt').write_text(lines_txt, encoding='utf-8')
    track = pdir / 'subtrack.mov'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(pdir / 'subs.txt'), '-vf',
                    f'fps={FPS},format=rgba', '-c:v', 'png', '-r', str(FPS), str(track)], check=True)
    # кадры -> видео, наложение субтитров, голос
    vid = pdir / 'video_nosub.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', str(pdir / 'png' / 'f_%05d.png'),
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-tune', 'grain', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(vid)],
                   check=True)
    out = OUT / f'part{part}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(vid), '-i', str(track),
                    '-i', f'last-flight/old/part{part}_voice.wav', '-filter_complex',
                    '[0:v][1:v]overlay=format=auto,format=yuv420p[v]', '-map', '[v]', '-map', '2:a', '-c:v', 'libx264',
                    '-preset', 'medium', '-crf', '26', '-tune', 'grain', '-c:a', 'aac', '-b:a', '192k', '-shortest', str(out)], check=True)
    loudnorm(out)
    # кадры части больше не нужны: удаляем сразу, чтобы не забить диск сессии (≈6 ГБ на часть)
    for d in ('svg', 'png', 'sub'):
        shutil.rmtree(pdir / d, ignore_errors=True)
    for name in ('video_nosub.mp4', 'subtrack.mov'):
        (pdir / name).unlink(missing_ok=True)
    print(f'часть {part}: готово {out}, кадров {nframes}, битов {len(beats)}', flush=True)


if __name__ == '__main__':
    arg = sys.argv[1] if len(sys.argv) > 1 else '1'
    parts = [1, 2, 3, 4, 5] if arg == 'all' else [int(arg)]
    for p in parts:
        render_part(p)
