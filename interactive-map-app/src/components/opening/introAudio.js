
import bellUrl from '../../assets/audio/Opening/BELL.mp3?url';
// The bell alone, 3 s and a little louder (Dec 18): BELL.mp3 is a 2.4 s
// chime followed by 150 s of silence (3.6 MB to load before it can ring).
import bellShortUrl from '../../assets/audio/Opening/BellShort.mp3?url';
import windUrl from '../../assets/audio/Opening/Wind.mp3?url';
import riverUrl from '../../assets/audio/Opening/River.mp3?url';
import seagullUrl from '../../assets/audio/Opening/Seagull.mp3?url';
import carUrl from '../../assets/audio/Opening/CarPassing.mp3?url';
// For the flight (Dec 18): paper folding as each landmark rises, from the
// SFX Kit by Wyzowl (CC0, github.com/wyzowl/sfx-kit: props-page-turn,
// appear-flip-slow), and the compass rose's gear click, layered from the
// same kit's mechanical-ratchet-heavy, -latch-light, -switch-heavy and
// -latch-heavy, with more body and a short room echo. A lock sound at the
// end and a ship's horn were tried the same day and left out.
import paperTurnUrl from '../../assets/audio/Opening/PaperTurn.mp3?url';
import paperFoldUrl from '../../assets/audio/Opening/PaperFold.mp3?url';

// The compass as a machine (Dec 22): winding up as it rises out of the chart,
// three takes of one step (teeth, then the catch where the dial stops), the
// needle trembling, and the gears running down as it sinks. SFX Kit again.
import compassRiseUrl from '../../assets/audio/Opening/CompassRise.mp3?url';
import compassTurnUrl from '../../assets/audio/Opening/CompassTurn.mp3?url';
import compassTurn2Url from '../../assets/audio/Opening/CompassTurn2.mp3?url';
import compassTurn3Url from '../../assets/audio/Opening/CompassTurn3.mp3?url';
import compassNeedleUrl from '../../assets/audio/Opening/CompassNeedle.mp3?url';
import compassSinkUrl from '../../assets/audio/Opening/CompassSink.mp3?url';

const AUDIO_URLS = {
    'CompassRise.mp3': compassRiseUrl,
    'CompassTurn.mp3': compassTurnUrl,
    'CompassTurn2.mp3': compassTurn2Url,
    'CompassTurn3.mp3': compassTurn3Url,
    'CompassNeedle.mp3': compassNeedleUrl,
    'CompassSink.mp3': compassSinkUrl,
    'BELL.mp3': bellUrl,
    'BellShort.mp3': bellShortUrl,
    'Wind.mp3': windUrl,
    'River.mp3': riverUrl,
    'Seagull.mp3': seagullUrl,
    'CarPassing.mp3': carUrl,
    'PaperTurn.mp3': paperTurnUrl,
    'PaperFold.mp3': paperFoldUrl
};

// Filtered air and short resonances. Each layer specifies delay, rise,
// decay (seconds), starting/ending Hz, Q, gain and stereo endpoints.
const textures = {
    cables: [[0, .38, .52, 850, 350, 1.2, .18, .16, .87]],
    wake: [[0, .93, 1.51, 520, 940, .68, .13, .52, -.21]],
    wing: [[0, .54, .52, 1700, 630, .84, .13, -.84, .86]],
    steel: [[0, .27, .56, 470, 180, .91, .27, .45, -.65]],
    cargo: [[0, .012, .29, 210, 123, 3, .85, .08, .08],
            [.034, .006, .16, 1180, 980, 6, .19, .08, .08]],
    leaves: [[0, .46, .64, 920, 1960, .86, .09, -.14, -.76],
             [.19, .45, .46, 2250, 1040, .9, .065, .18, .68]],
    steam: [[0, .57, .66, 2450, 1280, .73, .074, -.17, -.9]],
    spill: [[0, 1.93, 2.32, 240, 405, .58, .24, -.34, .18],
            [.41, 1.84, 1.96, 980, 1750, .62, .086, .36, -.14]]
};

// Wind and River overlap consecutive AudioBufferSources. Unlike source.loop,
// the end of each recording fades out while the next copy fades in.
export function createIntroAudio(config) {
    let context;
    let generation = 0;
    let phase = 'idle';
    let disposed = false;
    let cueTimer;
    let schedulerTimer;
    let riverDucked = false;
    let air;

    const ambient = config.ambient ?? {};
    const buffers = new Map();
    const tracks = new Map();
    const pendingTracks = new Set();
    const voices = new Set();

    const number = (value, fallback) => Number.isFinite(value) ? value : fallback;
    const milliseconds = (value, fallback = 0) => Math.max(0, number(value, fallback));
    const volume = (value, fallback = 1) => Math.max(0, number(value, fallback));

    function load(name) {
        if (!buffers.has(name)) {
            const url = AUDIO_URLS[config.files[name]];
            if (!url) return Promise.reject(new Error(`Unknown audio file: ${name}`));
            buffers.set(name, fetch(url).then((response) => {
                if (!response.ok) throw new Error(`Audio unavailable: ${name}`);
                return response.arrayBuffer();
            }).then((data) => context.decodeAudioData(data)).catch((error) => {
                buffers.delete(name); // Allow a later retry if loading fails.
                throw error;
            }));
        }
        return buffers.get(name);
    }

    function ramp(param, target, durationMs) {
        if (!context) return;
        const now = context.currentTime;
        const duration = milliseconds(durationMs) / 1000;
        // cancelAndHoldAtTime preserves the current level while cancelling a
        // previous ramp (important when Seagull ducks River mid-fade).
        if (typeof param.cancelAndHoldAtTime === 'function') {
            param.cancelAndHoldAtTime(now);
        } else {
            const current = param.value;
            param.cancelScheduledValues(now);
            param.setValueAtTime(current, now);
        }
        if (duration === 0) param.setValueAtTime(target, now);
        else param.linearRampToValueAtTime(target, now + duration);
    }

    function rememberVoice(source, gain, name, startTime, endTime, track = null) {
        const voice = { source, gain, name, startTime, endTime, track };
        voices.add(voice);
        source.onended = () => {
            voices.delete(voice);
            try { source.disconnect(); gain.disconnect(); } catch { /* Already detached. */ }
        };
        return voice;
    }

    function desiredVolume(name) {
        if (phase === 'ambience') {
            return volume(ambient[`${name}Volume`], name === 'wind' ? 0.15 : 0.25);
        }
        if (name === 'wind') return volume(config.windVolume, 1);
        return riverDucked
            ? volume(config.riverDuckVolume, 0.5)
            : volume(config.riverVolume, 1);
    }

    function crossfadeSeconds(name, duration) {
        const setting = name === 'wind' ? ambient.windCrossfadeMs : ambient.riverCrossfadeMs;
        // Prevent an excessively long overlap if a short recording is used.
        return Math.min(milliseconds(setting, 1500) / 1000, duration * 0.25);
    }

    function scheduleTrack(track, lookaheadSeconds) {
        if (!context || disposed || tracks.get(track.name) !== track) return;
        const now = context.currentTime;
        const endOfWindow = now + lookaheadSeconds;
        // If a background tab throttled the scheduler for a long time,
        // restart instead of layering many already-expired copies at once.
        if (track.nextTime + track.buffer.duration < now) {
            track.nextTime = now + 0.025;
            track.first = true;
        }
        let safety = 0;

        while (track.nextTime < endOfWindow && safety++ < 60) {
            const start = track.nextTime;
            const duration = track.buffer.duration;
            const overlap = track.overlap;
            const end = start + duration;
            const source = context.createBufferSource();
            const gain = context.createGain();
            source.buffer = track.buffer;
            source.loop = false;
            source.connect(gain).connect(track.master);

            // The first copy starts normally. Later copies fade in over the
            // tail of the previous copy, which simultaneously fades out.
            gain.gain.setValueAtTime(track.first ? 1 : 0, start);
            if (!track.first && overlap > 0) {
                gain.gain.linearRampToValueAtTime(1, start + overlap);
            }
            if (overlap > 0) {
                gain.gain.setValueAtTime(1, end - overlap);
                gain.gain.linearRampToValueAtTime(0, end);
            }

            rememberVoice(source, gain, track.name, start, end, track);
            source.start(start);
            source.stop(end);

            track.first = false;
            track.nextTime += track.period;
        }
    }

    function scheduleAllTracks() {
        if (!context || context.state !== 'running') return;
        for (const track of tracks.values()) {
            // Scheduling ahead on the audio clock reduces seams caused by
            // timer delays or React rendering pauses.
            const ahead = Math.max(3, Math.min(30, track.period * 2.5));
            scheduleTrack(track, ahead);
        }
    }

    function startScheduler() {
        if (schedulerTimer !== undefined) return;
        schedulerTimer = setInterval(scheduleAllTracks, 250);
    }

    async function ensureLoop(name, fadeInMs) {
        if (!context || disposed || tracks.has(name) || pendingTracks.has(name)) return;
        const run = generation;
        pendingTracks.add(name);
        try {
            const buffer = await load(name);
            if (disposed || run !== generation ||
                !['zoom', 'network', 'ambience'].includes(phase) ||
                context.state !== 'running' ||
                !Number.isFinite(buffer.duration) || buffer.duration <= 0) return;

            const overlap = crossfadeSeconds(name, buffer.duration);
            const master = context.createGain();
            // Keep the scheduled ducking and fade envelopes on the master.
            let space;
            if (config.spatial && context.createStereoPanner) {
                const pan = context.createStereoPanner();
                const level = context.createGain();
                const filter = context.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 16000;
                filter.Q.value = 0;
                master.connect(filter).connect(level).connect(pan).connect(context.destination);
                space = { pan, level, filter };
            } else master.connect(context.destination);
            const track = {
                name,
                buffer,
                master,
                space,
                overlap,
                period: buffer.duration - overlap,
                nextTime: context.currentTime + 0.025,
                first: true
            };
            tracks.set(name, track);
            master.gain.setValueAtTime(0, context.currentTime);
            ramp(master.gain, desiredVolume(name), fadeInMs);
            startScheduler();
            scheduleAllTracks();
        } catch {
            // Missing audio or unsupported decoding should not block Opening.
        } finally {
            pendingTracks.delete(name);
        }
    }

    async function playOneShot(name, fadeInMs = 0, durationMs = null, fadeOutMs = 0, levelScale = 1) {
        if (!context || disposed) return;
        const run = generation;
        const cuePhase = phase;
        try {
            const buffer = await load(name);
            if (disposed || run !== generation || cuePhase !== phase ||
                context.state !== 'running') return;

            const seconds = Math.min(buffer.duration,
                durationMs === null ? buffer.duration : milliseconds(durationMs) / 1000);
            if (seconds <= 0) return;

            const source = context.createBufferSource();
            const gain = context.createGain();
            source.buffer = buffer;
            source.loop = false;
            source.connect(gain).connect(context.destination);
            const now = context.currentTime;
            const entrance = Math.min(milliseconds(fadeInMs) / 1000, seconds / 2);
            const exit = Math.min(milliseconds(fadeOutMs) / 1000, seconds / 2);
            // Dec 18: a level per sound (config.bellVolume, seagullVolume...),
            // 1 when not set, as before.
            const level = volume(config[`${name}Volume`], 1) * levelScale;
            gain.gain.value = 0;
            gain.gain.setValueAtTime(entrance ? 0 : level, now);
            if (entrance) gain.gain.linearRampToValueAtTime(level, now + entrance);
            if (exit) {
                gain.gain.setValueAtTime(level, now + seconds - exit);
                gain.gain.linearRampToValueAtTime(0, now + seconds);
            }
            rememberVoice(source, gain, name, now, now + seconds);
            source.start(now);
            source.stop(now + seconds);
        } catch {
            // The visual experience remains usable without sound.
        }
    }

    // Dec 18: a smooth change of a loop's level through key points
    // [[ms from now, level], ...]. Each step eases in and out (smoothstep)
    // and moves evenly in decibels, so a fade sounds steady to the ear
    // instead of hanging on and then dropping, as a straight-line fade of
    // the gain does. A level of 0 is reached through -60 dB.
    // ease 'in': each step starts slowly and keeps going (a fade-out that
    // sinks gently and evenly into silence), reaching 0 through -48 dB.
    function glide(name, points, ease = 'smooth') {
        const track = tracks.get(name);
        if (!context || !track) return;
        const param = track.master.gain;
        const now = context.currentTime;
        if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
        else { const v = param.value; param.cancelScheduledValues(now); param.setValueAtTime(v, now); }
        const floor = ease === 'in' ? 0.004 : 0.001;
        let from = Math.max(floor, param.value), at = now, last = 0;
        for (const [ms, level] of points) {
            const seconds = Math.max(0.02, (milliseconds(ms) - last) / 1000);
            const to = Math.max(floor, level);
            const steps = 48, curve = new Float32Array(steps);
            for (let i = 0; i < steps; i++) {
                const x = i / (steps - 1), k = ease === 'in' ? x * x : x * x * (3 - 2 * x);
                curve[i] = from * Math.pow(to / from, k);
            }
            param.setValueCurveAtTime(curve, at, seconds);
            at += seconds; last = milliseconds(ms); from = to;
            if (level <= 0) param.setValueAtTime(0, at);
        }
    }

    function fadeOutOneShots(durationMs) {
        if (!context) return;
        const now = context.currentTime;
        const seconds = milliseconds(durationMs) / 1000;
        for (const voice of voices) {
            if (voice.track) continue;
            ramp(voice.gain.gain, 0, durationMs);
            try { voice.source.stop(Math.min(voice.endTime, now + seconds)); } catch { /* Ended. */ }
        }
    }

    function stopAll(fadeOutMs = 0) {
        generation += 1; // Invalidate asynchronous loads and one-shot cues.
        phase = 'idle';
        riverDucked = false;
        clearTimeout(cueTimer);
        cueTimer = undefined;
        clearInterval(schedulerTimer);
        schedulerTimer = undefined;
        const seconds = milliseconds(fadeOutMs) / 1000;
        const now = context?.currentTime ?? 0;

        for (const track of tracks.values()) {
            ramp(track.master.gain, 0, fadeOutMs);
            // Disconnect after fading. Every scheduled source expires on its own.
            setTimeout(() => {
                try { track.master.disconnect(); } catch { /* Context disposed. */ }
            }, milliseconds(fadeOutMs) + 50);
        }
        tracks.clear();
        pendingTracks.clear();
        for (const voice of voices) {
            if (voice.track) continue; // Its track's master is fading out.
            ramp(voice.gain.gain, 0, fadeOutMs);
            try { voice.source.stop(Math.min(voice.endTime, now + seconds)); } catch { /* Ended. */ }
        }
    }

    function enterAmbience(quick) {
        if (!context || disposed || phase === 'ambience') return;
        phase = 'ambience';
        clearTimeout(cueTimer);
        cueTimer = undefined;
        fadeOutOneShots(quick ? config.skipFadeOutMs : config.finalFadeOutMs);
        const transition = milliseconds(ambient.transitionMs, 1800);

        for (const name of ['wind', 'river']) {
            const track = tracks.get(name);
            if (track) ramp(track.master.gain, desiredVolume(name), transition);
            else ensureLoop(name, transition); // Covers Skip before either sound starts.
        }
    }

    return {
        begin() {
            if (disposed) return;
            stopAll(milliseconds(ambient.replayFadeOutMs, 450));
            try {
                context ??= new AudioContext();
                // The visitor's click unlocks browser audio playback.
                const resumed = context.resume();
                const run = generation;
                phase = 'start';
                for (const name of Object.keys(config.files)) load(name).catch(() => {});
                resumed.then(() => {
                    if (!disposed && run === generation && phase === 'start') playOneShot('bell');
                }).catch(() => {});
            } catch { /* Audio support is optional. */ }
        },
        zoom() {
            if (!context || disposed) return;
            phase = 'zoom';
            ensureLoop('wind', config.windFadeInMs);
        },
        position({ pan, water, breeze = 1 }) {
            if (!context || !['zoom', 'network'].includes(phase) || disposed) return;
            const now = context.currentTime;
            for (const track of tracks.values()) {
                const space = track.space;
                if (!space || now - (track.lastSpace ?? -1) < .05) continue;
                track.lastSpace = now;
                const river = track.name === 'river';
                space.pan.pan.setTargetAtTime(river ? pan : -.32 * pan, now, .15);
                space.level.gain.setTargetAtTime(river ? .74 + .26 * water : breeze * (1 - .2 * water), now, .22);
                space.filter.frequency.setTargetAtTime(river ? 3600 + 10500 * water : 14000 - 6000 * water, now, .24);
            }
        },
        foley(kind) {
            if (disposed || context?.state !== 'running' || phase !== 'network') return;
            if (!air) {
                air = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
                const samples = air.getChannelData(0);
                for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
            }
            const now = context.currentTime;
            for (const [delay, rise, tail, from, to, q, level, left, right] of textures[kind]) {
                const start = now + delay, peak = start + rise, end = peak + tail;
                const source = context.createBufferSource(), filter = context.createBiquadFilter();
                source.buffer = air;
                filter.type = 'bandpass';
                filter.Q.value = q;
                filter.frequency.setValueAtTime(from, start);
                filter.frequency.exponentialRampToValueAtTime(to, end);
                const gain = context.createGain();
                // Skip can cancel the scheduled attack before a delayed layer starts.
                gain.gain.value = 0;
                source.connect(filter).connect(gain);
                if (context.createStereoPanner) {
                    const pan = context.createStereoPanner();
                    pan.pan.setValueAtTime(left, start);
                    pan.pan.linearRampToValueAtTime(right, end);
                    gain.connect(pan).connect(context.destination);
                } else gain.connect(context.destination);
                gain.gain.setValueAtTime(0, start);
                gain.gain.linearRampToValueAtTime(level, peak);
                gain.gain.linearRampToValueAtTime(0, end);
                rememberVoice(source, gain, kind, start, end);
                source.start(start, Math.random() * (air.duration - rise - tail));
                source.stop(end);
            }
        },
        echo() {
            // Reuse the opening bell, softening the strike down to a resonance.
            if (!disposed && phase === 'network') playOneShot('bell', 135, 1840, 890, .22);
        },
        daybreak() {
            if (disposed || context?.state !== 'running' || phase !== 'zoom') return;
            // One quiet open fifth, cresting as the sun clears the cloud.
            const now = context.currentTime;
            for (const [hz, level, delay] of [[146.83, .012, 0], [220, .009, .46], [293.66, .006, .92]]) {
                const note = context.createOscillator(), gain = context.createGain();
                gain.gain.value = 0;
                note.frequency.value = hz;
                note.connect(gain).connect(context.destination);
                gain.gain.setValueAtTime(0, now + delay);
                gain.gain.linearRampToValueAtTime(level, now + 4.2);
                gain.gain.exponentialRampToValueAtTime(.00001, now + 7.4);
                rememberVoice(note, gain, 'daybreak', now + delay, now + 7.5);
                note.start(now + delay);
                note.stop(now + 7.5);
            }
        },
        network() {
            if (!context || disposed) return;
            phase = 'network';
            ensureLoop('river', config.riverFadeInMs);
        },
        seagull() {
            if (!context || disposed || phase !== 'network') return;
            riverDucked = true;
            const track = tracks.get('river');
            if (track) ramp(track.master.gain,
                desiredVolume('river'), config.riverDuckFadeMs);
            playOneShot('seagull');
        },
        car() {
            if (!context || disposed || phase !== 'network') return;
            const run = generation;
            clearTimeout(cueTimer);
            cueTimer = setTimeout(() => {
                cueTimer = undefined;
                if (!disposed && run === generation && phase === 'network') {
                    playOneShot('car');
                }
            }, milliseconds(config.carDelayMs));
        },
        // Dec 18: one loop's level through key points (see glide), and the
        // short sounds still ringing faded out.
        glide(name, points, ease) { if (!disposed) glide(name, points, ease); },
        quiet(durationMs = 600) { if (!disposed) fadeOutOneShots(durationMs); },
        // Dec 18: the wind loop, if it has not started yet (as zoom()).
        wind(fadeInMs) {
            if (!context || disposed) return;
            if (phase === 'idle' || phase === 'start') phase = 'zoom';
            ensureLoop('wind', fadeInMs ?? config.windFadeInMs);
        },
        // Any short sound of config.files, once, at its level (Dec 18).
        play(name, fadeInMs = 0, durationMs = null, fadeOutMs = 0) {
            if (!context || disposed || phase === 'idle') return;
            playOneShot(name, fadeInMs, durationMs, fadeOutMs);
        },
        // The overlay is now an ambience phase, not an audio shutdown.
        finish(quick = false) { enterAmbience(quick); },
        // Called before leaving Opening; replay starts a new generation.
        stop(fadeOutMs = ambient.stopFadeMs ?? 650) { stopAll(fadeOutMs); },
        dispose() {
            if (disposed) return;
            disposed = true;
            stopAll(0);
            if (context) context.close().catch(() => {});
        }
    };
}
