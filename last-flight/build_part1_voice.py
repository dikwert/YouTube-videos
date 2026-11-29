#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР, часть 1: озвучка голосом George (eleven_v3, with-timestamps).

  python3 last-flight/build_part1_voice.py        (запускать из корня репозитория)

Читает last-flight/part1/part1.txt. Озвучивает по фразам, по словам берёт таймкоды.
Между фразами ставит паузы так, чтобы история до баннера заканчивалась раньше 30.00 с.
Баннер «БУБА VPN» идёт ровно с 30.00 с на длину клипа: голос на паузе, после баннера история
продолжается. Пишет last-flight/part1/voice.wav и last-flight/part1/timeline.json.
Ключ ElevenLabs подставляет сетевой прокси, в файлы он не пишется.
"""
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

sys.path.insert(0, 'late-short/voice')
import gen  # tts(voice_id, text, base): with-timestamps, eleven_v3, те же настройки голоса

PART = Path('last-flight/part1')
TMP = Path('/tmp/claude-0/-home-user-YouTube-videos/9c5669ff-1d27-5adb-98e6-22959caca78e/scratchpad/part1_clips')
VOICE = 'JBFqnCBsd6RMkjVDRZzb'   # George - Warm, Captivating Storyteller (premade, доступен на бесплатном тарифе)
SR = 48000
MARK = '— 30 сек: БУБА —'
BANNER_AT = 30.0
BANNER_DUR = 5.033333            # длина клипа баннера (7e64dd9f-28.MP4)
PRE_END = 29.3                   # история до баннера заканчивается раньше 30.00
POST_GAP = 0.35
RED = ('не спасатели', 'тихо')
TAG = re.compile(r'\[[^\]]*\]')


def spoken(s):
    return TAG.sub('', s).strip()


def read_lines():
    lines = [l.strip() for l in (PART / 'part1.txt').read_text(encoding='utf-8').splitlines() if l.strip()]
    i = lines.index(MARK)
    return lines[:i], lines[i + 1:]


def clips_of(lines):
    """Фразы: строки копятся до знака конца фразы или до следующего тега эмоции."""
    out, cur = [], []
    for ln in lines:
        if cur and ln.startswith('['):
            out.append(cur)
            cur = []
        cur.append(ln)
        if re.search(r'[.!?…:]$', spoken(ln)):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def words_skip_tags(al):
    """Слова с секундами; символы внутри [тегов] пропускаются."""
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
    return words


def decode(mp3):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp3), '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def main():
    pre_lines, post_lines = read_lines()
    clips = [('pre', c) for c in clips_of(pre_lines)] + [('post', c) for c in clips_of(post_lines)]
    TMP.mkdir(parents=True, exist_ok=True)
    results = []
    for k, (part, cl) in enumerate(clips):
        text = ' '.join(cl)
        base = TMP / f'clip_{k:02d}'
        d = gen.tts(VOICE, text, base)
        ws = words_skip_tags(d['alignment'])
        want = ' '.join(spoken(l) for l in cl).split()
        if len(ws) != len(want):
            print('внимание: фраза', k, 'слов в озвучке', len(ws), 'в тексте', len(want), flush=True)
        pcm = decode(Path(str(base) + '.mp3'))
        t0 = max(0.0, ws[0]['s'] - 0.03)
        t1 = ws[-1]['e'] + 0.06
        seg = pcm[int(t0 * SR): int(t1 * SR)]
        results.append({'part': part, 'lines': cl, 'ws': ws, 't0': t0, 'seg': seg})
        print(f'фраза {k:02d} [{part}] {len(seg) / SR:.2f} с: {" ".join(cl)[:60]}', flush=True)

    pre = [r for r in results if r['part'] == 'pre']
    post = [r for r in results if r['part'] == 'post']
    sum_pre = sum(len(r['seg']) / SR for r in pre)
    gap_pre = (PRE_END - sum_pre) / max(1, len(pre) - 1)
    print(f'до баннера: {len(pre)} фраз, речь {sum_pre:.2f} с, пауза между фразами {gap_pre:.2f} с', flush=True)

    t = 0.0
    for r in pre:
        r['start'] = t
        t += len(r['seg']) / SR + gap_pre
    pre_end = pre[-1]['start'] + len(pre[-1]['seg']) / SR
    assert pre_end <= BANNER_AT - 0.4, f'история до баннера кончается {pre_end:.2f} с, слишком поздно'

    t_post = BANNER_AT + BANNER_DUR + POST_GAP
    for r in post:
        r['start'] = t_post
        t_post += len(r['seg']) / SR + POST_GAP
    total = t_post + 0.5

    N = int(round(total * SR))
    out = np.zeros(N)
    for r in results:
        s0 = int(round(r['start'] * SR))
        seg = r['seg']
        out[s0:s0 + len(seg)] += seg[:N - s0]
    peak = np.max(np.abs(out))
    if peak > 0.95:
        out *= 0.95 / peak
    wav = PART / 'voice.wav'
    with wave.open(str(wav), 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())

    blocks = []
    for r in results:
        k = 0
        for ln in r['lines']:
            n = len(spoken(ln).split())
            chunk = r['ws'][k:k + n]
            k += n
            if not chunk:
                continue
            text_ln = spoken(ln)
            blocks.append({
                'text': text_ln,
                'start': round(r['start'] + chunk[0]['s'] - r['t0'], 3),
                'end': round(r['start'] + chunk[-1]['e'] - r['t0'], 3),
                'red': any(w in text_ln.lower() for w in RED),
            })
    timeline = {
        'part': 1,
        'voice': VOICE,
        'duration': round(total, 3),
        'pre_end': round(pre_end, 3),
        'banner': {'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3),
                   'asset': 'last-flight/assets/buba_banner_alpha.webm'},
        'blocks': blocks,
    }
    (PART / 'timeline.json').write_text(json.dumps(timeline, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'готово: блоков {len(blocks)}, конец истории до баннера {pre_end:.2f} с, всего {total:.2f} с', flush=True)


if __name__ == '__main__':
    main()
