#!/usr/bin/env python3
"""ПОСЛЕДНИЙ РЕЙС НА СЕВЕР: готовая озвучка (ElevenLabs, Prince Nur) → баннер «БУБА VPN» ровно на 30.00 с.

  python3 last-flight/align_banner.py        (из корня репозитория)

Части сопоставлены по времени генерации в интерфейсе: 10:48 → часть 1, 10:51 → часть 2 и т.д.
Баннер ставится в паузу между фразами, которая начинается раньше 30.00 с и ближе всего к нему.
Слова не режутся: речь до паузы идёт как есть, пауза растягивается до 30.00 с, дальше баннер
5.03 с (голос на паузе), потом речь продолжается с того же места.
Пишет last-flight/part{N}/voice_banner.mp3 и timeline_banner.json.
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np

SRC = Path('/root/.claude/uploads/9c5669ff-1d27-5adb-98e6-22959caca78e')
ROOT = Path('last-flight')
SR = 48000
BANNER_AT = 30.0
BANNER_DUR = 5.033333            # клип баннера 7e64dd9f-28.MP4
MAP = {1: 'c6cf3444', 2: '331234e8', 3: 'caa9e790', 4: '6f9c5a9f', 5: '4a1ca7bb'}


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def pauses(path):
    txt = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'silencedetect=noise=-35dB:d=0.25',
                          '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', txt)]
    e = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', txt)]
    return list(zip(s, e))


def main():
    for part, prefix in MAP.items():
        src = next(SRC.glob(f'{prefix}*Prince_Nur*.mp3'))
        x = decode(src)
        dur = len(x) / SR
        cand = [g for g in pauses(src) if g[0] < BANNER_AT and g[1] > g[0]]
        gs, ge = max(cand, key=lambda g: g[0])
        pad = BANNER_AT - gs
        banner = np.zeros(int(round(BANNER_DUR * SR)))
        out = np.concatenate([x[:int(round(gs * SR))], np.zeros(int(round(pad * SR))), banner, x[int(round(ge * SR)):]])
        peak = np.max(np.abs(out))
        if peak > 0.95:
            out *= 0.95 / peak
        d = ROOT / f'part{part}'
        d.mkdir(parents=True, exist_ok=True)
        tmp = Path('/tmp/part_banner.wav')
        import wave
        with wave.open(str(tmp), 'wb') as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-c:a', 'libmp3lame', '-b:a', '128k',
                        str(d / 'voice_banner.mp3')], check=True)
        total = len(out) / SR
        info = {'part': part, 'source_prefix': prefix, 'source_duration': round(dur, 3),
                'pre_speech_end': round(gs, 3), 'pad_to_banner': round(pad, 3),
                'banner': {'start': BANNER_AT, 'end': round(BANNER_AT + BANNER_DUR, 3)},
                'post_start': round(BANNER_AT + BANNER_DUR, 3), 'duration': round(total, 3)}
        (d / 'timeline_banner.json').write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f'часть {part}: речь до паузы {gs:.2f} с, пауза до баннера {pad:.2f} с, всего {total:.2f} с', flush=True)


if __name__ == '__main__':
    main()
