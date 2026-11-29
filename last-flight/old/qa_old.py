#!/usr/bin/env python3
"""QA готовой части: формат, статика (<5%), чернота >0.5 с, громкость (−16 LUFS, пик ≤ −1.5)."""
import json
import re
import subprocess
import sys
from pathlib import Path

TMP = Path('last-flight/old/out/qa_tmp')
TMP.mkdir(parents=True, exist_ok=True)


def probe(p):
    j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(p)],
                                  capture_output=True, text=True, check=True).stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    a = next(s for s in j['streams'] if s['codec_type'] == 'audio')
    return {'size': f"{v['width']}x{v['height']}", 'fps': v['r_frame_rate'], 'dur': round(float(j['format']['duration']), 3),
            'audio': f"{a['codec_name']} {a['sample_rate']} Hz {a['channels']} ch"}


def per_frame(p, vf, key):
    f = TMP / f'{p.stem}_{key.split(".")[-1]}.txt'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-an', '-vf',
                    f'{vf},signalstats,metadata=mode=print:key={key}:file={f}', '-f', 'null', '-'], check=True)
    vals = []
    for line in f.read_text().splitlines():
        if line.startswith(key + '='):
            vals.append(float(line.split('=', 1)[1]))
    return vals


def runs(flags, fps):
    out, start = [], None
    for i, fl in enumerate(flags + [False]):
        if fl and start is None:
            start = i
        if not fl and start is not None:
            if (i - start) / fps > 0.0:
                out.append((start / fps, i / fps))
            start = None
    return out


def loudness(p):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, text=True, check=True).stderr
    i = re.findall(r'I:\s+(-?\d+\.\d+) LUFS', err)[-1]
    pk = re.findall(r'Peak:\s+(-?\d+\.\d+) dBFS', err)[-1]
    return float(i), float(pk)


def main(p):
    p = Path(p)
    info = probe(p)
    fps = 30.0
    diff = per_frame(p, 'tblend=all_mode=difference', 'lavfi.signalstats.YAVG')  # средняя разница с предыдущим кадром
    n = len(diff)
    st1 = [d < 1.0 for d in diff]
    st05 = [d < 0.5 for d in diff]
    ymax = per_frame(p, 'null', 'lavfi.signalstats.YMAX')  # яркость самого светлого пикселя кадра
    black = [y <= 24 for y in ymax]
    static_runs = [(round(a, 2), round(b, 2)) for a, b in runs(st1, fps) if (b - a) >= 0.25]
    black_runs = [(round(a, 2), round(b, 2), round(b - a, 2)) for a, b in runs(black, fps) if (b - a) > 0.5]
    I, pk = loudness(p)
    print(f"== {p.name}: {info}")
    print(f"   статика <1.0: {100 * sum(st1) / n:.1f}% ({sum(st1)} из {n}); <0.5: {100 * sum(st05) / n:.1f}%")
    print(f"   отрезки статики >=0.25 с: {static_runs}")
    print(f"   чернота >0.5 с: {black_runs if black_runs else 'нет'}; чёрных кадров всего {sum(black)}")
    print(f"   громкость: {I} LUFS, пик {pk} dBFS  (цель −16 / ≤ −1.5)")


if __name__ == '__main__':
    for arg in sys.argv[1:]:
        main(arg)
