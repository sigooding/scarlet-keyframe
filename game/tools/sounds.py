"""The walk's sounds, all from the film: single footsteps cut out of its running and walking sounds, loops, short sounds and one line for each place.
Run: python sounds.py <repo>/public/film <repo>/game/stage-one/audio"""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from concurrent.futures import ThreadPoolExecutor
FILM, OUT = sys.argv[1:3]; SR = 44100; os.makedirs(OUT, exist_ok=True)
def load(f, ch=1, start=0, secs=None):
    a = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(secs)] if secs else []) + ['-i', f'{FILM}/{f}', '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, 'f4').reshape(-1, ch).copy()
def save(name, a, rate):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(a.shape[1]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{rate}k', f'{OUT}/{name}.mp3'], input=a.astype('f4').tobytes(), check=True); return round(len(a) / SR, 3)
def fades(a, i=.004, o=.05):
    n, m = int(i * SR), int(o * SR); a = a.copy(); a[:n] *= np.linspace(0, 1, n)[:, None]; a[-m:] *= np.linspace(1, 0, m)[:, None] ** 2; return a
def loud(a): return 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
def level(a, to, peak=.89): g = 10 ** ((to - loud(a)) / 20); return a * min(g, peak / (np.abs(a).max() + 1e-9))
def even(a, over=3.):   # bring down a loop's loudest moments: coming round every twenty seconds, they give it away
    w = int(.2 * SR); e = np.array([loud(a[max(0, i - w):i + w]) for i in range(0, len(a) + w, w)]); c = np.minimum(0, np.median(e) + over - e); c = np.pad(c, 3, 'edge'); c = np.min([c[i:len(c) - 2 + i] for i in range(3)], 0); c = np.convolve(c, np.ones(5) / 5, 'valid'); return a * (10 ** (np.interp(np.arange(len(a)), np.arange(len(c)) * w, c) / 20))[:, None]
# ---- footsteps: find where each foot lands, cut it out, bring them all to one level
def steps(f, secs, n, rise=9):
    a = load(f); w = SR // 200; e = np.sqrt((a[:len(a) // w * w, 0].reshape(-1, w) ** 2).mean(1)); d = 20 * np.log10(np.convolve(e, np.ones(4) / 4, 'same') + 1e-6); hit, k = [], 0; top = np.percentile(d, 97)
    while k < len(d):
        if d[k] > top - 13 and d[k] - d[max(0, k - 14):k + 1].min() > rise:
            j = k; lo = d[max(0, k - 14):k + 1].min()
            while j > 0 and d[j] > lo + 4: j -= 1
            p = d[j:j + 50]; j += int(np.argmax(p > p.max() - 9)); hit.append(max(0, j * w - int(.010 * SR))); k += int(.2 * 200)      # start where it is nearly at its loudest, so the sound and the foot land together
        else: k += 1
    m = int(secs * SR); cut = [fades(a[h:h + m], .002, .10) for h in hit if h + m <= len(a)]; mid = np.median([loud(x) for x in cut]); cut.sort(key=lambda c: abs(loud(c) - mid)); return [level(c, -23) for c in cut[:n]]
# the film's running sounds smear into a dull thud (the user: "don't like running sound on jack"), so a run is the crisp walking step, quicker, shorter and with some weight under it
def running(L, rate, body, secs):
    t = np.arange(int(secs * SR)); out = []
    for c in L:
        a = c[:, 0]; quick = np.interp(t * rate, np.arange(len(a)), a, right=0); deep = signal.sosfilt(signal.butter(2, 420, 'low', fs=SR, output='sos'), np.interp(t * rate * .6, np.arange(len(a)), a, right=0)); x = (quick + body * deep) * np.exp(-np.maximum(0, t / SR - .09) / .055); out.append(level(fades(x[:, None], .001, .05), -23))
    return out
walk, heel = steps('sfx/footsteps-wet.mp3', .40, 6), steps('sfx/heels-running-wet.mp3', .24, 10, 7); sets = {'jack.walk': walk, 'jack.run': running(walk, 1.05, .9, .28), 'vera.walk': heel, 'vera.run': running(heel, 1.03, .5, .22), 'mara.run': running(walk, 1.22, .3, .25)}
gap = np.zeros((int(.05 * SR), 1)); tick = np.zeros((int(.12 * SR), 1)); tick[int(.06 * SR):int(.06 * SR) + 40] = .7; parts, at, info = [tick], len(tick), {'tick': .06, 'sets': {}}      # a tick at the start tells the page how far the decoder moved everything
for k, L in sets.items():
    info['sets'][k] = []
    for c in L: info['sets'][k].append([round(at / SR, 4), round(len(c) / SR, 3)]); parts += [c, gap]; at += len(c) + len(gap)
print({k: len(v) for k, v in sets.items()}); jobs = [lambda: ('steps', save('steps', np.concatenate(parts), 96))]
# ---- loops and short sounds: name, file, start, seconds, channels, level, kbps
LOOPS = [('rain', 'sfx/loop-wet-street.mp3', 1.7, 7.4, 2, -24, 112), ('roof', 'sfx/rain-tin-roof.mp3', 0, None, 1, -26, 80), ('city', 'sfx/amb-city-traffic.mp3', 0, None, 2, -27, 80), ('rumble', 'sfx/loop-viaduct.mp3', 0, 16.3, 1, -22, 96), ('machine', 'sfx/vending-hum.mp3', 0, None, 1, -26, 64), ('izakaya', 'sfx/walla-izakaya.mp3', 0, None, 1, -24, 72), ('pachinko', 'sfx/pachinko-parlour.mp3', 0, None, 1, -22, 88),
         ('grill', 'sfx/loop-yakitori-grill.mp3', 0, 14, 1, -24, 72), ('counter', 'sfx/loop-noodle-counter.mp3', 0, 16, 1, -24, 72), ('violin', 'sfx/violin-practice.mp3', 0, None, 1, -23, 72), ('baseball', 'sfx/radio-baseball.mp3', 0, None, 1, -24, 64), ('bar', 'audio/it-aint-easy-wall.mp3', 0, 82, 1, -23, 56), ('piano', 'audio/bad-guy-piano.mp3', 187.472, 42.7, 1, -23, 80), ('title', 'audio/title-song.mp3', 0, 44, 2, -20, 128)]
SHOTS = [('car', 'sfx/loop-wet-street.mp3', 9.2, 14.6, 1, -26, 72), ('train', 'sfx/train.mp3', 0, None, 1, -20, 96), ('chime', 'sfx/crossing.mp3', 0, None, 1, -24, 72), ('coin', 'sfx/vending-coin-can.mp3', 0, None, 1, -20, 88), ('thanks', 'voice/s45/180-vendingmachine-thank-you-very-much.mp3', 0, None, 1, -20, 80), ('lighter', 'sfx/festival/lighter-lid-open.mp3', 0, None, 1, -22, 80), ('lid', 'sfx/festival/lighter-lid-shut.mp3', 0, None, 1, -22, 80), ('torch', 'sfx/flashlights-snap-on.mp3', 0, .6, 1, -24, 80), ('siren', 'sfx/sirens-distant.mp3', 0, None, 1, -27, 64), ('phone', 'sfx/phone-distant.mp3', 0, None, 1, -27, 64)]
def one(q): n, f, a, secs, ch, lv, kb = q; x = load(f, ch, a, secs); x = level(even(x) if n in ('rain', 'rumble', 'izakaya', 'pachinko') else x, lv); return n, save(n, fades(x, *((1.5, 2.5) if n == 'car' else (.01, .03 if q in SHOTS else .01))), kb)      # the rain is the steady part of the film's wet street; the car that then goes by is a sound of its own
jobs += [lambda q=q: one(q) for q in LOOPS + SHOTS]
# ---- one moment of the film for each place: who, the words, the voice file
L = {'lane': [('The barber', 'One car. Twice. It left. Then it came back.', 's12/247-barber-one-car-twice-pause-it-left')], 'bar': [('Okada', 'He found my daughter once. When no one else would look.', 's9/165-okada-he-found-my-daughter-once-pause--aged')], 'mara': [('Vera', 'I told her to go, then. Go home.', 's14/270-vera-quietly-i-told-her-to-go')], 'vera': [('Vera', 'I just… You left your umbrella. You’ll get soaked.', 's4/39-vera-voice-breaking-you-left-your-umbrella')], 'office': [('Jack', 'Depends who’s calling.', 's10/166-jack-dryly-depends-who-s-calling')], 'hotel': [('Vera', 'I’m waiting for someone.', 's66/235-vera-i-m-waiting-for-someone-pause')], 'run': [('Jack', 'The old hotel by the station. The lounge. Ten o’clock.', 's62/231-jack-old-hotel-repaced'), ('Vera', 'Ten o’clock.', 's62/231-vera-ten-oclock')],
     'police': [('Ishida', 'Voss. You grew up here?', 's6/322-ishida-voss-you-grew-up-here-repaced')], 'toto': [('Jack', 'Start with my part.', 's82/108-jack-firmly-start-with-my-part')], 'hive': [('Jack', 'The Hive looks after its own.', 's92/137-jack-evenly-the-hive-looks-after-its')], 'kaneko': [('Kaneko', 'You got old.', 's17/189-kaneko-dryly-you-got-old')], 'road': [('Mara', 'The bar. His voice.', 's70/239-mara-the-bar-his-voice')], 'arches': [('Vera', 'You’re very easy to talk to. It’s annoying.', 's22/285-vera-you-re-very-easy-to-talk')], 'lockers': [('Jack', 'Somewhere he paid for. For a long time.', 's25/258-jack-somewhere-he-paid-for-for-a')],
     'kurose': [('Vera', 'It’s just a face.', 's83/113-vera-firmly-it-s-just-a-face')], 'avenue': [('Jack', 'Maybe that was a mistake.', 's77a/nw_b1301-jack-maybe-a-mistake'), ('Kurose', 'Everyone is allowed one.', 's77a/nw_b1302-kurose-everyone-is-allowed-one')], 'eating': [('Mara', 'Is she eating?', 's25/258-mara-is-she-eating')], 'station': [('Vera', 'I don’t eat breakfast.', 's25a/287-vera-i-don-t-eat-breakfast'), ('Jack', 'You drink coffee until the afternoon and then you forget to eat.', 's25a/287-jack-you-drink-coffee-until-the-afternoon')]}
def line(k, v):
    out, t, say = [np.zeros((int(.05 * SR), 1))], .05, []
    for who, words, f in v: x = fades(level(load(f'voice/{f}.mp3'), -20), .005, .04); say.append([who, words, round(t, 2), round(t + len(x) / SR, 2)]); out += [x, np.zeros((int(.35 * SR), 1))]; t += len(x) / SR + .35
    save(f'say-{k}', np.concatenate(out), 88); return k, say
with ThreadPoolExecutor(4) as ex: secs = dict(ex.map(lambda j: j(), jobs)); info['say'] = dict(ex.map(lambda kv: line(*kv), L.items()))
info['secs'] = secs; json.dump(info, open(f'{OUT}/sounds.json', 'w'), separators=(',', ':'), ensure_ascii=False); print(len(os.listdir(OUT)), 'files', round(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) / 1e6, 2), 'MB'); print(secs)
