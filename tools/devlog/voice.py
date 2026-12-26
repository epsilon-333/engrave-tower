"""개발 과정 영상 나레이션: python3 tools/devlog/voice.py <모델 폴더> <나올 폴더> [main|short1…] [ko|en] [목소리 번호] [빠르기]
모델: Supertonic 3 (OpenRAIL-M · 상업 이용 됨) — https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models 의 sherpa-onnx-supertonic-3-tts-int8-2026-05-11 · pip install sherpa-onnx soundfile
장면마다 wav 하나(앞뒤 조용한 데를 자른다)와 길이 len.json. 말이 장면보다 길면 fit.py가 장면을 늘린다"""
import json, os, re, sys
import numpy as np, sherpa_onnx as so, soundfile as sf
M, OUT = sys.argv[1:3]; KEY = sys.argv[3] if len(sys.argv) > 3 else 'main'; LANG = sys.argv[4] if len(sys.argv) > 4 else 'ko'; SID = int(sys.argv[5]) if len(sys.argv) > 5 else 0; SPD = float(sys.argv[6]) if len(sys.argv) > 6 else 1.05
# 숫자 · 영어는 소리 나는 대로 (자막은 그대로)
SAY = [('AI', '에이아이'), ('116마리', '백열여섯 마리'), ('100층', '백 층'), ('10층', '십 층'), ('1층', '일 층'), ('…', ', ')] if LANG == 'ko' else [('AI', 'A.I.'), ('116', 'one hundred sixteen'), ('100', 'one hundred'), ('3D', 'three D'), ('…', ', ')]
def tts():
    f = lambda n: f'{M}/{n}'; c = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=f('duration_predictor.int8.onnx'), text_encoder=f('text_encoder.int8.onnx'), vector_estimator=f('vector_estimator.int8.onnx'), vocoder=f('vocoder.int8.onnx'), tts_json=f('tts.json'), unicode_indexer=f('unicode_indexer.bin'), voice_style=f('voice.bin')), num_threads=2, provider='cpu')); assert c.validate(); return so.OfflineTts(c)
def say(t, text):
    for a, b in SAY: text = text.replace(a, b)
    g = so.GenerationConfig(); g.sid = SID; g.speed = SPD; g.num_steps = 12; g.extra['lang'] = LANG; r = t.generate(text, g); x = np.asarray(r.samples, 'float32'); n = r.sample_rate // 100; e = np.array([np.abs(x[i:i + n]).max() for i in range(0, len(x), n)]); k = np.where(e > .012)[0]; x = x[max(0, k[0] - 3) * n:(k[-1] + 8) * n]; return x / max(.01, np.abs(x).max()) * .85, r.sample_rate
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'script.json')
if __name__ == '__main__':
    D = json.load(open(P)); C = D[KEY]; T = tts(); os.makedirs(OUT, exist_ok=True); L = {}
    for i, c in enumerate(C):
        s = c['t'][0 if LANG == 'ko' else 1]
        if s: x, r = say(T, s); sf.write(f'{OUT}/{i:02d}.wav', x, r); L[i] = round(len(x) / r, 2)
    json.dump(L, open(f'{OUT}/len.json', 'w')); print(KEY, LANG, L)
