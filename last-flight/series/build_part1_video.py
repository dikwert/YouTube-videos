#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР, часть 1: сведение видео (черновик 1440x2560, 30 fps).

  python3 last-flight/series/build_part1_video.py    (из корня репозитория)

Кадры: part1_v2 (30 битов). Озвучка: временный премиум-голос ElevenLabs (Brian), eleven_v3,
/with-timestamps. Тайминг субтитров по словам: строка текста = один субтитр (2–4 слова).
Баннер «БУБА VPN» на 30.00–35.03 с, речь до баннера растянута/сжата atempo до 29.6 с.
Пишет scratchpad/part1_video и last-flight/series/out/part1_draft.mp4.
Ключ ElevenLabs подставляет прокси, в файлы он не пишется.
"""
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

sys.path.insert(0, 'late-short/voice')
sys.path.insert(0, 'last-flight/series')
import gen  # noqa: E402
import part1_v2 as v2  # noqa: E402
import part1_frames as v1  # noqa: E402
from part1_frames import BANNER, BANNER_AT, BANNER_DUR  # noqa: E402

SCR = Path('/tmp/claude-0/-home-user-YouTube-videos/9c5669ff-1d27-5adb-98e6-22959caca78e/scratchpad/part1_video')
CACHE, FRAMES, SUBS = SCR / 'cache', SCR / 'frames', SCR / 'subs'
for d in (CACHE, FRAMES, SUBS):
    d.mkdir(parents=True, exist_ok=True)
OUT = Path('last-flight/series/out')
OUT.mkdir(parents=True, exist_ok=True)
VOICE = 'nPczCjzI2devNBz1zQrb'  # Brian (premade, доступен на бесплатном тарифе)
SR = 48000
FPS = 30
TAG = re.compile(r'\[[^\]]*\]')
PRE_SPEECH = 29.6   # речь до баннера заканчивается раньше стоп-кадра 30.00
POST_LEAD = 0.25

# строки = субтитры (2–4 слова), как в брифе
PRE_LINES = ['Если твой вертолёт', 'упал в тайге…', 'и ночью', 'к тебе идёт', 'свет фонаря —', 'слушай внимательно.',
             'Ты ещё можешь выжить.', 'Если не ошибёшься.', 'Ты летел на север', 'с пилотом Витей.',
             'Двигатель заглох.', 'Удар.', 'Витю зажало.', 'Рация молчит.', 'Минус тридцать.', 'Прошло два часа.',
             'И между деревьями —', 'фонарь.', 'Это не спасатели.', 'Улика номер один:', 'спасатели не летают',
             'ночью в метель.', 'Улика номер два:', 'нет звука мотора.', 'Они пришли пешком.', 'Улика номер три:',
             'Витя смотрит', 'не на свет.', 'А на железный ящик.']
POST_LINES = ['Ошибка первая —', 'кричать «мы здесь!»', 'Не делай.', 'Засыпь костёр снегом.', 'Спрячься',
              'за обломками.', 'Шаги.', 'Всё ближе.', '[whispers] «Пилот…', 'где ящик?»', 'Фонарь погас.',
              'Что делаешь?', 'Один — отдать ящик.', 'Два — молчать.']
RED = {'спасатели', 'шаги', 'пилот', 'тихо', 'погас'}


def alnum(w):
    return any(c.isalnum() for c in w)


def norm(w):
    return re.sub(r'[^0-9a-zа-яё]', '', w.lower())


def line_tokens(line):
    return [t for t in TAG.sub('', line).split() if alnum(t)]


def words_skip_tags(al):
    words, cur, inside = [], None, False
    for ch, s, e in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if ch == '[':
            inside = True
            continue
        if ch == ']':
            inside = False
            continue
        if inside:
            continue
        if ch.isspace():
            if cur is not None:
                words.append(cur)
                cur = None
            continue
        if cur is None:
            cur = {'w': '', 's': s, 'e': e}
        cur['w'] += ch
        cur['e'] = e
    if cur is not None:
        words.append(cur)
    return [w for w in words if alnum(w['w'])]


def map_lines(ws, lines):
    out, k = [], 0
    for ln in lines:
        n = len(line_tokens(ln))
        out.append(ws[k:k + n])
        k += n
    if k != len(ws):
        print('внимание: слов в тексте', k, 'в озвучке', len(ws), flush=True)
    return out


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def write_wav(path, x):
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def read_wav(path):
    with wave.open(str(path), 'rb') as wf:
        return np.frombuffer(wf.readframes(wf.getnframes()), dtype='<i2').astype(np.float64) / 32768


def atempo(x, factor):
    a, b = SCR / 'tmp_in.wav', SCR / 'tmp_out.wav'
    write_wav(a, x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(a), '-af', f'atempo={factor:.6f}', '-ar', str(SR),
                    '-ac', '1', str(b)], check=True)
    return read_wav(b)


def align(text, name):
    base = CACHE / name
    if not Path(str(base) + '.json').exists():
        gen.tts(VOICE, text, base)
    d = json.loads(Path(str(base) + '.json').read_text(encoding='utf-8'))
    return d['alignment'], Path(str(base) + '.mp3')


def svg_wrap(body, dark=0.0):
    return v2.svg(body, dark)


def sub_svg(parts):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">'
            f'{v1.defs()}{v1.subtitle(parts) if parts else ""}</svg>')


def main():
    # ---- голос ----
    al_pre, mp3_pre = align(' '.join(PRE_LINES), 'pre')
    al_post, mp3_post = align(' '.join(POST_LINES), 'post')
    ws_pre = words_skip_tags(al_pre)
    ws_post = words_skip_tags(al_post)
    lines_pre = map_lines(ws_pre, PRE_LINES)
    lines_post = map_lines(ws_post, POST_LINES)

    pcm_pre = decode(mp3_pre)
    t0 = max(0.0, ws_pre[0]['s'] - 0.03)
    t1 = ws_pre[-1]['e'] + 0.06
    seg_pre = pcm_pre[int(t0 * SR):int(t1 * SR)]
    nat = len(seg_pre) / SR
    f = nat / PRE_SPEECH
    seg_pre_fit = atempo(seg_pre, f)

    pcm_post = decode(mp3_post)
    q0 = max(0.0, ws_post[0]['s'] - 0.03)
    q1 = ws_post[-1]['e'] + 0.06
    seg_post = pcm_post[int(q0 * SR):int(q1 * SR)]
    dur_post = len(seg_post) / SR
    post_start = BANNER_AT + BANNER_DUR + POST_LEAD
    total = post_start + dur_post + 0.6

    N = int(round(total * SR))
    audio = np.zeros(N)
    audio[:len(seg_pre_fit)] += seg_pre_fit[:N]
    p0 = int(round(post_start * SR))
    audio[p0:p0 + len(seg_post)] += seg_post[:N - p0]
    peak = np.max(np.abs(audio))
    if peak > 0.95:
        audio *= 0.95 / peak
    voice_wav = SCR / 'voice_full.wav'
    write_wav(voice_wav, audio)
    print(f'речь до баннера {nat / f:.2f} с (atempo {f:.3f}), речь после {dur_post:.2f} с, всего {total:.2f} с', flush=True)

    # ---- субтитры по строкам ----
    def blocks_of(lines, adj):
        out = []
        for toks in lines:
            if not toks:
                continue
            words = [t['w'] for t in toks]
            key = max(words, key=lambda w: len(norm(w)))
            parts = [(w, 'r' if norm(w) in RED else ('y' if w == key else 'w')) for w in words]
            out.append({'parts': parts, 'start': adj(toks[0]['s']), 'end': adj(toks[-1]['e'])})
        return out

    blocks = blocks_of(lines_pre, lambda t: (t - t0) / f)
    blocks += blocks_of(lines_post, lambda t: post_start + (t - q0))
    # на карточке выбора субтитры не нужны: кнопки 1 и 2 уже написаны на экране
    blocks = [b for b in blocks if b['start'] < total - 5.0 - 0.05]
    manifest = []
    for i, b in enumerate(blocks):
        svg_p = SUBS / f'sub_{i:02d}.svg'
        png_p = SUBS / f'sub_{i:02d}.png'
        svg_p.write_text(sub_svg(b['parts']), encoding='utf-8')
        manifest.append({'svg': str(svg_p.resolve()), 'png': str(png_p.resolve()), 'transparent': True})
    blank_svg = SUBS / 'blank.svg'
    blank_svg.write_text(sub_svg([]), encoding='utf-8')
    manifest.append({'svg': str(blank_svg.resolve()), 'png': str((SUBS / 'blank.png').resolve()), 'transparent': True})

    # ---- кадры ----
    pre = v2.frames_pre()
    post = v2.frames_post()
    pre_sum = sum(d for _, d, _, _ in pre)
    beats = []  # (id, dur, svg_body, dark)
    for bid, d, _, vis in pre:
        beats.append((bid, d * BANNER_AT / pre_sum, vis(), 0.0))
    last_body = beats[-1][2]
    beats.append(('banner', BANNER_DUR, last_body + f'<image href="{BANNER}" x="90" y="700" width="900" height="357"/>', 0.45))
    fixed = {'lamp_out': 0.4, 'title_flash': 0.6, 'choice': 5.0}
    post_video = total - (BANNER_AT + BANNER_DUR)
    others = [(bid, d, vis, dk) for bid, d, _, vis, *rest in post for dk in [rest[0] if rest else 0.0]
              if bid not in fixed]
    default_others = sum(d for _, d, _, _ in others)
    factor = (post_video - sum(fixed.values())) / default_others
    for bid, d, _, vis, *rest in post:
        dark = rest[0] if rest else 0.0
        dur = fixed.get(bid, d * factor)
        beats.append((bid, dur, vis(), dark))
    # id, длительность, тело, затемнение
    beat_paths = []
    for i, (bid, dur, body, dark) in enumerate(beats):
        svg_p = FRAMES / f'beat_{i:02d}_{bid}.svg'
        png_p = FRAMES / f'beat_{i:02d}_{bid}.png'
        svg_p.write_text(svg_wrap(body, dark), encoding='utf-8')
        manifest.append({'svg': str(svg_p.resolve()), 'png': str(png_p.resolve()), 'transparent': False})
        beat_paths.append((bid, dur, png_p))
    man_p = SCR / 'manifest.json'
    man_p.write_text(json.dumps(manifest, ensure_ascii=False), encoding='utf-8')
    subprocess.run(['node', 'last-flight/series/shot_hd.js', str(man_p)], check=True)

    # ---- сегменты видео ----
    segs = []
    for i, (bid, dur, png_p) in enumerate(beat_paths):
        seg = SCR / f'seg_{i:02d}.mp4'
        if bid in ('banner', 'lamp_out', 'title_flash'):
            vf = 'format=yuv420p'
        else:
            vf = ("zoompan=z='min(zoom+0.0005,1.06)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                  "s=1440x2560:fps=30,format=yuv420p")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', str(FPS), '-t', f'{dur:.3f}', '-i',
                        str(png_p), '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-r', str(FPS),
                        str(seg)], check=True)
        segs.append(seg)
    lst = SCR / 'segs.txt'
    lst.write_text(''.join(f"file '{s.resolve()}'\n" for s in segs), encoding='utf-8')
    video_nosub = SCR / 'video_nosub.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy',
                    str(video_nosub)], check=True)

    # ---- дорожка субтитров: прозрачные PNG с таймингом ----
    blank = (SUBS / 'blank.png').resolve()
    lines_out, t = [], 0.0
    for i, b in enumerate(sorted(range(len(blocks)), key=lambda k: blocks[k]['start'])):
        bl = blocks[b]
        if bl['start'] > t + 1e-6:
            lines_out.append((blank, bl['start'] - t))
        dur = max(0.05, bl['end'] - bl['start'])
        lines_out.append(((SUBS / f'sub_{b:02d}.png').resolve(), dur))
        t = bl['start'] + dur
    if total > t:
        lines_out.append((blank, total - t))
    sub_lst = SCR / 'subs.txt'
    txt = ''.join(f"file '{p}'\nduration {d:.3f}\n" for p, d in lines_out)
    txt += f"file '{lines_out[-1][0]}'\n"
    sub_lst.write_text(txt, encoding='utf-8')
    subtrack = SCR / 'subtrack.mov'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(sub_lst), '-vf',
                    f'fps={FPS},format=rgba', '-c:v', 'png', '-r', str(FPS), str(subtrack)], check=True)

    # ---- сведение ----
    out_mp4 = OUT / 'part1_draft.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video_nosub), '-i', str(subtrack), '-i', str(voice_wav),
                    '-filter_complex', '[0:v][1:v]overlay=format=auto,format=yuv420p[v]', '-map', '[v]', '-map', '2:a',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', str(out_mp4)], check=True)
    print('готово', out_mp4, 'блоков субтитров', len(blocks), 'битов', len(beats), flush=True)


if __name__ == '__main__':
    main()
