#!/usr/bin/env python3
"""Старый текст (Аня), пять частей: сопоставление текста с распознаванием ElevenLabs (STT, пословно),
баннер «БУБА VPN» ровно на 30.00 с, сборка голоса из ваших mp3.

  python3 last-flight/old/align_old.py      (из корня репозитория)

Если речь до баннера короче 30 с, недостающее время распределяется поровну по паузам между фразами
(слова не режутся, тишины подряд нет). Пишет part{N}_voice.wav и part{N}_align.json.
Голос — только ваши mp3 (Prince Nur). Ничего не генерируется.
"""
import difflib
import glob
import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 48000
BANNER_AT, BANNER_DUR, POST_LEAD = 30.0, 5.033333, 0.25
UP = Path('/root/.claude/uploads/9c5669ff-1d27-5adb-98e6-22959caca78e')
OUT = Path('last-flight/old')
MAP = {1: 'c6cf3444', 2: '331234e8', 3: 'caa9e790', 4: '6f9c5a9f', 5: '4a1ca7bb'}
TAG = re.compile(r'\[[^\]]*\]')
MARK = '— 30 сек: БУБА —'
PRE_PAD = 0.06


def norm(s):
    return re.sub(r'[^0-9a-zа-я]+', '', s.lower().replace('ё', 'е'))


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


def align_part(lines, stt_words):
    toks = []  # (line_index, raw_token, norm)
    for li, ln in enumerate(lines):
        if ln == MARK:
            continue
        for t in TAG.sub('', ln).split():
            n = norm(t)
            if n:
                toks.append((li, t, n))
    S = [(norm(w['text']), w['start'], w['end']) for w in stt_words if norm(w['text'])]
    sm = difflib.SequenceMatcher(None, [t[2] for t in toks], [s[0] for s in S], autojunk=False)
    times = [None] * len(toks)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ('equal', 'replace') and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                times[i1 + k] = (S[j1 + k][1], S[j1 + k][2])
    unmatched = sum(1 for t in times if t is None)
    for i, t in enumerate(times):
        if t is None:
            prev = next((times[k] for k in range(i - 1, -1, -1) if times[k] is not None), (0.0, 0.0))
            nxt = next((times[k] for k in range(i + 1, len(times)) if times[k] is not None), (prev[1], prev[1] + 0.2))
            times[i] = (prev[1], min(nxt[0], prev[1] + 0.25))
    return toks, times, unmatched


def main():
    texts = json.loads((OUT / 'texts.json').read_text(encoding='utf-8'))
    for part, pref in MAP.items():
        lines = texts[str(part)]
        stt = json.loads((OUT / 'stt' / f'{pref}.json').read_text(encoding='utf-8'))
        words = [w for w in stt['words'] if w.get('type') == 'word']
        toks, times, unmatched = align_part(lines, words)
        mk = lines.index(MARK)
        # отрезок каждой строки в исходном mp3
        spans = {}
        for (li, _, _), (s, e) in zip(toks, times):
            a, b = spans.get(li, (s, e))
            spans[li] = (min(a, s), max(b, e))
        pre = [(li, *spans[li]) for li in sorted(spans) if li < mk]
        post = [(li, *spans[li]) for li in sorted(spans) if li > mk]
        t_end_pre = pre[-1][2]
        t_start_post = post[0][1]
        src = Path(glob.glob(str(UP / f'{pref}*Prince_Nur*.mp3'))[0])
        pcm = decode(src)
        n = len(pre)
        extra = max(0.0, BANNER_AT - (t_end_pre + PRE_PAD))
        E = extra / (n - 1) if n > 1 else extra
        segs, cur = [], 0.0
        for k, (li, s, e) in enumerate(pre):
            if k < n - 1:
                cut = (e + pre[k + 1][1]) / 2
            else:
                cut = t_end_pre + PRE_PAD
            segs.append(pcm[int(round(cur * SR)):int(round(cut * SR))])
            if k < n - 1:
                segs.append(np.zeros(int(round(E * SR))))
            cur = cut
        pre_pcm = np.concatenate(segs)[:int(round(BANNER_AT * SR))]
        post_from = max(0.0, t_start_post - PRE_PAD)
        post_pcm = pcm[int(round(post_from * SR)):]
        post_start_out = BANNER_AT + BANNER_DUR + POST_LEAD
        # конец видео: 0.5 с после последнего слова части (там свет гаснет и идёт чернота)
        total = post_start_out + (post[-1][2] - post_from) + 0.5
        N = int(round(total * SR))
        out = np.zeros(N)
        out[:len(pre_pcm)] += pre_pcm
        p0 = int(round(post_start_out * SR))
        out[p0:p0 + len(post_pcm)] += post_pcm[:N - p0]
        peak = np.max(np.abs(out))
        if peak > 0.95:
            out *= 0.95 / peak
        write_wav(OUT / f'part{part}_voice.wav', out)
        out_lines = []
        for k, (li, s, e) in enumerate(pre):
            out_lines.append({'text': TAG.sub('', lines[li]).strip(), 'tags': re.findall(r'\[[^\]]*\]', lines[li]),
                              'start': round(s + E * k, 3), 'end': round(e + E * k, 3), 'pre': True})
        for li, s, e in post:
            out_lines.append({'text': TAG.sub('', lines[li]).strip(), 'tags': re.findall(r'\[[^\]]*\]', lines[li]),
                              'start': round(post_start_out + (s - post_from), 3),
                              'end': round(post_start_out + (e - post_from), 3), 'pre': False})
        info = {'part': part, 'source': src.name, 'extra_per_gap': round(E, 4), 'gaps': n - 1,
                'unmatched_tokens': unmatched, 'banner': {'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3)},
                'duration': round(total, 3), 'lines': out_lines}
        (OUT / f'part{part}_align.json').write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f'часть {part}: речь до баннера {t_end_pre:.2f} с, добавлено пауз по {E:.3f} с на {n - 1} промежутков, '
              f'не совпало слов {unmatched}, строк {len(out_lines)}, всего {total:.2f} с', flush=True)


if __name__ == '__main__':
    main()
