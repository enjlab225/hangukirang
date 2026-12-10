"""한국이랑 배경음악 5곡 다듬기 (FFmpeg만 사용, CapCut 불필요)

사용: python tools/bgm/build.py 곡1.mp3 곡2.mp3 곡3.mp3 곡4.mp3 곡5.mp3 --out <저장소 밖 폴더>

곡마다 하는 일
1. 앞뒤 무음 자르기
2. 음량 통일: EBU R128 두 번 측정 방식 loudnorm, 목표 -18 LUFS / 최고 -1.5 dBTP
3. 시작 1.5초 페이드인, 끝 4초 페이드아웃(게임에서 4초 겹쳐 다음 곡으로 넘어간다)
4. AAC 96kbps 스테레오 44.1kHz .m4a, faststart(앞부분만 받아도 바로 재생)

결과물(track-01.m4a ~ track-05.m4a)은 공개 저장소에 넣지 않는다. .gitignore와 check.yml이 막는다.
"""
import argparse, json, pathlib, re, subprocess, sys

TARGET_I, TARGET_TP, TARGET_LRA = -18.0, -1.5, 11.0
FADE_IN, FADE_OUT = 1.5, 4.0
TRIM = ('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.1,'
        'areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.3,areverse')


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')


def duration(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(path)])
    return float(r.stdout.strip())


def measure(src):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(src), '-af',
             f'{TRIM},loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:print_format=json', '-f', 'null', '-'])
    m = re.findall(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S)
    if not m:
        sys.exit('측정 실패: ' + str(src) + '\n' + r.stderr[-800:])
    return json.loads(m[-1])


def build(src, dst):
    m = measure(src)
    tmp = dst.with_suffix('.tmp.wav')
    norm = (f'{TRIM},loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:'
            f'measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}:'
            f'measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true,aresample=44100')
    r = run(['ffmpeg', '-hide_banner', '-y', '-i', str(src), '-af', norm, '-ac', '2', str(tmp)])
    if r.returncode:
        sys.exit(r.stderr[-800:])
    d = duration(tmp)
    r = run(['ffmpeg', '-hide_banner', '-y', '-i', str(tmp), '-af',
             f'afade=t=in:d={FADE_IN},afade=t=out:st={max(0, d - FADE_OUT):.3f}:d={FADE_OUT}',
             '-map_metadata', '-1', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-ac', '2',
             '-movflags', '+faststart', str(dst)])
    tmp.unlink(missing_ok=True)
    if r.returncode:
        sys.exit(r.stderr[-800:])
    after = measure(dst)
    return {'src': str(src), 'out': dst.name, 'seconds': round(duration(dst), 1),
            'kb': dst.stat().st_size // 1024, 'lufs_before': m['input_i'], 'lufs_after': after['input_i']}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('tracks', nargs='+')
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    report = [build(pathlib.Path(s), out / f'track-{i + 1:02d}.m4a') for i, s in enumerate(a.tracks)]
    (out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
