"""Fabrique les phrases de la vue enfant (voix/*.mp3) à partir de enfants.js.
Voix : Kokoro 82M, « ff_siwis » (licence Apache 2.0), lue par sherpa-onnx < 1.13 (la 2.0 ne phonétise plus le français).
  pip install "sherpa-onnx<1.13" numpy soundfile ; ffmpeg et node doivent être installés.
  Modèle : https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2
  python3 outils/voix.py <dossier du modèle>
Seules les phrases nouvelles sont refaites ; les sons devenus inutiles sont supprimés."""
import json, pathlib, subprocess, sys, tempfile
import numpy as np, sherpa_onnx as so, soundfile as sf
R = pathlib.Path(__file__).resolve().parent.parent; M = sys.argv[1].rstrip('/') + '/'; V = R / 'voix'; V.mkdir(exist_ok=True)
L = json.loads(subprocess.check_output(['node', '-e', "const E=require('./enfants.js');console.log(JSON.stringify(E.toutes().map(t=>[E.cle(t),t])))"], cwd=R))
for f in V.glob('*.mp3'):
    if f.stem not in {k for k, _ in L}: f.unlink()
k = so.OfflineTtsKokoroModelConfig(model=M + 'model.onnx', voices=M + 'voices.bin', tokens=M + 'tokens.txt', data_dir=M + 'espeak-ng-data', dict_dir=M + 'dict', lexicon='', lang='fr')
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=k, num_threads=2)))
for c, t in L:
    if (V / (c + '.mp3')).exists(): continue
    a = tts.generate(t, sid=30, speed=.92)
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        sf.write(w.name, np.concatenate([np.zeros(2400, np.float32), np.array(a.samples, np.float32), np.zeros(4800, np.float32)]), a.sample_rate)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w.name, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(V / (c + '.mp3'))], check=True)
print(len(L), 'phrases')
