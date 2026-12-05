#!/usr/bin/env python3
"""Generate a complete, original 3+ minute light ambient theme.
Soft pad + felt-piano arpeggio + gentle bass, C major, no vocals.
"""
import numpy as np, wave, os, subprocess

SR = 44100
DUR = 200.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

# Cmaj7, Am7, Fmaj7, G6 (12-bar loop: 3 bars each)
chords = [
    [48, 55, 59, 64, 67],  # Cmaj7
    [45, 52, 55, 60, 64],  # Am7
    [41, 48, 52, 57, 60],  # Fmaj7
    [43, 50, 55, 59, 62],  # G6
]
BAR = 3.6
loop = BAR * 12

def add(sig, start, note, dur, amp, pan=0.0, kind='pad'):
    i0 = int(start * SR)
    if i0 >= N: return
    nn = min(N - i0, int(dur * SR))
    if nn <= 0: return
    tt = np.arange(nn) / SR
    f = midi(note)
    x = np.zeros(nn)
    if kind == 'pad':
        x += np.sin(2*np.pi*f*tt) * 0.55
        x += np.sin(2*np.pi*f*2*tt + 0.3) * 0.22
        x += np.sin(2*np.pi*f*3*tt + 0.7) * 0.08
        x += np.sin(2*np.pi*f*0.5*tt) * 0.12
        env = np.minimum(1, tt / 1.4) * np.exp(-tt / 3.2)
    elif kind == 'pluck':
        x += np.sin(2*np.pi*f*tt) * 0.7
        x += np.sin(2*np.pi*f*2*tt) * 0.25
        x += np.sin(2*np.pi*f*3*tt) * 0.10
        x += np.sin(2*np.pi*f*4.02*tt) * 0.04
        env = np.exp(-tt / 0.75) * np.minimum(1, tt / 0.012)
    else:  # bass
        x += np.sin(2*np.pi*f*tt) * 0.85
        x += np.sin(2*np.pi*f*2*tt) * 0.12
        env = np.exp(-tt / 2.8) * np.minimum(1, tt / 0.35)
    x *= env * amp
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    L[i0:i0+nn] += x * l
    R[i0:i0+nn] += x * r

# Pads and bass per bar
bar = 0
start = 0.0
while start < DUR - 1:
    ch = chords[bar % 4]
    for j, note in enumerate(ch):
        add(L, start, note, BAR * 1.08, 0.028 if j else 0.033, pan=(j - 2) * 0.18, kind='pad')
        add(R, start, note, BAR * 1.08, 0.028 if j else 0.033, pan=(j - 2) * 0.18, kind='pad')
    add(L, start, ch[0] - 12, BAR * 0.98, 0.045, pan=0, kind='bass')
    add(R, start, ch[0] - 12, BAR * 0.98, 0.045, pan=0, kind='bass')
    bar += 1
    start += BAR

# Felt-piano arpeggio: eighth notes, chord tones + gentle upper extensions
scale = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 79]
rng = np.random.default_rng(21)
step = BAR / 8
bar = 0
start = 0.0
while start < DUR - 1:
    ch = chords[bar % 4]
    tones = [n + 12 for n in ch[1:]]
    for k in range(8):
        if rng.random() < 0.16:
            continue
        note = tones[(k + bar) % len(tones)]
        if rng.random() < 0.22:
            note = scale[rng.integers(0, len(scale))]
        amp = 0.050 if k % 4 == 0 else 0.034
        pan = -0.35 if k % 2 else 0.35
        st = start + k * step + (rng.random() - 0.5) * 0.018
        add(L, st, note, 2.4, amp, pan=pan, kind='pluck')
        add(R, st, note, 2.4, amp * 0.92, pan=-pan, kind='pluck')
    bar += 1
    start += BAR

# airy high sparkles
for k in range(26):
    st = 8 + k * 7.2 + rng.random() * 2.2
    note = scale[rng.integers(0, len(scale))] + 12
    add(L, st, note, 3.2, 0.013, pan=-0.6, kind='pluck')
    add(R, st, note, 3.2, 0.013, pan=0.6, kind='pluck')

# simple multi-tap reverb
def verb(x):
    out = x.copy()
    for delay, gain in [(0.17, 0.22), (0.31, 0.16), (0.47, 0.11), (0.71, 0.07)]:
        d = int(delay * SR)
        out[d:] += x[:-d] * gain
    return out
L = verb(L)
R = verb(R)

# gentle fade in/out
fade = int(3.5 * SR)
outf = int(6.0 * SR)
L[:fade] *= np.linspace(0, 1, fade)
R[:fade] *= np.linspace(0, 1, fade)
L[-outf:] *= np.linspace(1, 0, outf)
R[-outf:] *= np.linspace(1, 0, outf)

# soft limiting and normalize
peak = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-9)
L = L / peak * 0.82
R = R / peak * 0.82
# gentle low-pass-ish smoothing (3-sample)
L = (L + np.roll(L, 1) + np.roll(L, 2)) / 3
R = (R + np.roll(R, 1) + np.roll(R, 2)) / 3

stereo = np.stack([L, R], axis=1)
pcm = np.clip(stereo * 32767, -32768, 32767).astype('<i2')
wav_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/audio/light_theme.wav')
mp3_path = wav_path[:-4] + '.mp3'
with wave.open(wav_path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav_path, '-codec:a', 'libmp3lame', '-b:a', '192k', mp3_path], check=True)
os.remove(wav_path)
print(mp3_path, os.path.getsize(mp3_path), 'bytes', DUR, 's')
