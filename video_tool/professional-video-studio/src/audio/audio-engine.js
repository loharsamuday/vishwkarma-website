/**
 * Professional Video Studio - Web Audio Engine
 * Multi-track audio mixer, decoder, dynamic envelope control, and built-in procedural synthesizer.
 */

import { events } from '../core/event-manager.js';
import { state } from '../core/state-manager.js';
import { WaveformRenderer } from './waveform.js';
import { Utils } from '../../assets/js/utils.js';

export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.destinationNode = null; // Used for canvas stream export

        this.bufferCache = new Map(); // url/id -> AudioBuffer
        this.activeSources = new Map(); // clipId -> AudioBufferSourceNode
        this.videoSources = new Map(); // clipId -> HTMLMediaElementAudioSourceNode
        this.isMuted = false;

        this.initListeners();
    }

    /**
     * Ensure AudioContext is initialized and resumed (needs user gesture)
     */
    async ensureContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 1.0;

            // Destination for MediaRecorder stream export
            this.destinationNode = this.ctx.createMediaStreamDestination();
            this.masterGain.connect(this.ctx.destination);
            this.masterGain.connect(this.destinationNode);
        }

        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
        return this.ctx;
    }

    initListeners() {
        events.on('playback:change', ({ isPlaying }) => {
            if (isPlaying) {
                this.play(state.currentTime);
            } else {
                this.pause();
            }
        });

        events.on('timeline:seek', ({ time, source }) => {
            if (source === 'user') {
                if (state.isPlaying) {
                    this.play(time);
                } else {
                    this.pause();
                }
            }
        });
    }

    /**
     * Decode audio file or blob into AudioBuffer and cache it
     */
    async decodeAudio(source, cacheKey) {
        await this.ensureContext();

        if (cacheKey && this.bufferCache.has(cacheKey)) {
            return this.bufferCache.get(cacheKey);
        }

        let arrayBuffer;
        if (source instanceof ArrayBuffer) {
            arrayBuffer = source;
        } else if (source instanceof Blob || source instanceof File) {
            arrayBuffer = await Utils.fileToArrayBuffer(source);
        } else if (typeof source === 'string') {
            // Data URL or remote URL
            const res = await fetch(source);
            arrayBuffer = await res.arrayBuffer();
        } else {
            throw new Error('Unsupported audio source');
        }

        const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
        if (cacheKey) {
            this.bufferCache.set(cacheKey, audioBuffer);
        }
        return audioBuffer;
    }

    /**
     * Start playing all audio clips active at given time
     */
    async play(startTime = state.currentTime) {
        await this.ensureContext();
        this.pause(); // Clear any running sources

        const project = state.project;
        if (!project || this.isMuted) return;

        // Find all audio tracks
        const audioTracks = new Set(project.tracks.filter(t => t.type === 'audio' && !t.muted && t.visible).map(t => t.id));
        const audioClips = project.clips.filter(c => c.type === 'audio' && audioTracks.has(c.trackId));

        for (const clip of audioClips) {
            const clipEnd = clip.startTime + clip.duration;
            if (startTime >= clip.startTime && startTime < clipEnd) {
                this.startClipPlayback(clip, startTime);
            }
        }
    }

    /**
     * Start playback of an individual clip
     */
    async startClipPlayback(clip, currentTime) {
        let buffer = this.bufferCache.get(clip.src || clip.id);
        if (!buffer && clip.presetMusic) {
            buffer = await this.getSynthesizedTrack(clip.presetMusic);
        }
        if (!buffer) return;

        const clipOffset = Math.max(0, currentTime - clip.startTime);
        const remainingDuration = clip.duration - clipOffset;
        if (remainingDuration <= 0) return;

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = !!(clip.audio && clip.audio.loop);

        const gainNode = this.ctx.createGain();
        const baseVolume = (clip.audio && clip.audio.volume !== undefined) ? clip.audio.volume : 1.0;
        gainNode.gain.setValueAtTime(baseVolume, this.ctx.currentTime);

        // Apply Fade In envelope
        const fadeIn = clip.audio ? (clip.audio.fadeIn || 0) : 0;
        if (fadeIn > 0 && clipOffset < fadeIn) {
            const currentFadeProgress = clipOffset / fadeIn;
            gainNode.gain.setValueAtTime(baseVolume * currentFadeProgress, this.ctx.currentTime);
            gainNode.gain.linearRampToValueAtTime(baseVolume, this.ctx.currentTime + (fadeIn - clipOffset));
        }

        // Apply Fade Out envelope
        const fadeOut = clip.audio ? (clip.audio.fadeOut || 0) : 0;
        if (fadeOut > 0) {
            const fadeOutStartTime = clip.duration - fadeOut;
            if (clipOffset >= fadeOutStartTime) {
                const elapsedInFade = clipOffset - fadeOutStartTime;
                const progressRemaining = 1.0 - (elapsedInFade / fadeOut);
                gainNode.gain.setValueAtTime(baseVolume * progressRemaining, this.ctx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + (fadeOut - elapsedInFade));
            } else {
                const timeUntilFade = fadeOutStartTime - clipOffset;
                gainNode.gain.setValueAtTime(baseVolume, this.ctx.currentTime + timeUntilFade);
                gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + timeUntilFade + fadeOut);
            }
        }

        source.connect(gainNode);
        gainNode.connect(this.masterGain);

        // Start playback with offset into the buffer
        const bufferOffset = clipOffset % buffer.duration;
        source.start(0, bufferOffset, remainingDuration);

        this.activeSources.set(clip.id, { source, gainNode });

        source.onended = () => {
            if (this.activeSources.get(clip.id)?.source === source) {
                this.activeSources.delete(clip.id);
            }
        };
    }

    /**
     * Stop all currently playing audio sources
     */
    pause() {
        for (const [id, item] of this.activeSources.entries()) {
            try {
                item.source.stop();
                item.source.disconnect();
                item.gainNode.disconnect();
            } catch (e) {
                // Ignore already stopped
            }
        }
        this.activeSources.clear();
        for (const connection of this.videoSources.values()) {
            connection.mediaElement.pause();
        }
    }

    /**
     * Set master volume
     */
    setMasterVolume(val) {
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(Utils.clamp(val, 0, 1), this.ctx.currentTime);
        }
    }

    async connectMediaElement(mediaElement, clipId, volume = 1) {
        await this.ensureContext();
        const existing = this.videoSources.get(clipId);
        if (existing && existing.mediaElement === mediaElement) {
            existing.gainNode.gain.setValueAtTime(Utils.clamp(volume, 0, 1), this.ctx.currentTime);
            return existing;
        }

        if (existing) this.disconnectMediaElement(clipId);

        const sourceNode = this.ctx.createMediaElementSource(mediaElement);
        const gainNode = this.ctx.createGain();
        gainNode.gain.value = Utils.clamp(volume, 0, 1);
        sourceNode.connect(gainNode);
        gainNode.connect(this.masterGain);

        const connection = { mediaElement, sourceNode, gainNode };
        this.videoSources.set(clipId, connection);
        return connection;
    }

    disconnectMediaElement(clipId) {
        const connection = this.videoSources.get(clipId);
        if (!connection) return;
        connection.mediaElement.pause();
        connection.sourceNode.disconnect();
        connection.gainNode.disconnect();
        this.videoSources.delete(clipId);
    }

    /**
     * Toggle master mute
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        this.setMasterVolume(this.isMuted ? 0 : 1);
        return this.isMuted;
    }

    // ==================== PROCEDURAL MUSIC SYNTHESIZER ====================
    // Provides rich royalty-free background soundtracks generated directly in browser!

    async getSynthesizedTrack(presetName = 'ambient', duration = 30) {
        const cacheKey = `synth_${presetName}_${duration}`;
        if (this.bufferCache.has(cacheKey)) {
            return this.bufferCache.get(cacheKey);
        }

        await this.ensureContext();
        const sampleRate = this.ctx.sampleRate;
        const totalSamples = Math.floor(sampleRate * duration);
        const buffer = this.ctx.createBuffer(2, totalSamples, sampleRate);
        const left = buffer.getChannelData(0);
        const right = buffer.getChannelData(1);

        // Notes frequencies in Hz
        const notes = {
            C3: 130.81, E3: 164.81, G3: 196.00, B3: 246.94,
            C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
            G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25
        };

        let chordProgression = [
            [notes.C4, notes.E4, notes.G4],
            [notes.A4, notes.C4, notes.E4],
            [notes.F4, notes.A4, notes.C4],
            [notes.G4, notes.B3, notes.D4]
        ];

        if (presetName === 'birthday') {
            // Happy Birthday melody notes
            const melody = [
                { note: notes.C4, dur: 0.75 }, { note: notes.C4, dur: 0.25 }, { note: notes.D4, dur: 1.0 }, { note: notes.C4, dur: 1.0 }, { note: notes.F4, dur: 1.0 }, { note: notes.E4, dur: 2.0 },
                { note: notes.C4, dur: 0.75 }, { note: notes.C4, dur: 0.25 }, { note: notes.D4, dur: 1.0 }, { note: notes.C4, dur: 1.0 }, { note: notes.G4, dur: 1.0 }, { note: notes.F4, dur: 2.0 }
            ];
            let timeCursor = 0;
            melody.forEach(item => {
                const startSample = Math.floor(timeCursor * sampleRate);
                const noteSamples = Math.floor(item.dur * sampleRate);
                for (let s = 0; s < noteSamples && (startSample + s) < totalSamples; s++) {
                    const t = s / sampleRate;
                    const env = Math.exp(-t * 2.5);
                    const wave = Math.sin(2 * Math.PI * item.note * t) * 0.25 * env;
                    left[startSample + s] += wave;
                    right[startSample + s] += wave;
                }
                timeCursor += item.dur;
            });
        } else {
            // Ambient / Upbeat Synth
            const chordDuration = 2.0; // 2 seconds per chord
            for (let i = 0; i < totalSamples; i++) {
                const t = i / sampleRate;
                const chordIndex = Math.floor(t / chordDuration) % chordProgression.length;
                const currentChord = chordProgression[chordIndex];
                const chordTime = t % chordDuration;
                const env = Math.sin((chordTime / chordDuration) * Math.PI) * 0.18;

                let sampleL = 0;
                let sampleR = 0;

                // Warm synth pad
                for (let n = 0; n < currentChord.length; n++) {
                    const freq = currentChord[n];
                    sampleL += Math.sin(2 * Math.PI * freq * t) * env;
                    sampleR += Math.sin(2 * Math.PI * (freq * 1.002) * t) * env; // subtle stereo detune
                }

                // Add subtle bass pulse
                const bassFreq = currentChord[0] * 0.5;
                const bassEnv = Math.exp(-(chordTime % 0.5) * 6) * 0.15;
                sampleL += Math.sin(2 * Math.PI * bassFreq * t) * bassEnv;
                sampleR += Math.sin(2 * Math.PI * bassFreq * t) * bassEnv;

                left[i] = sampleL;
                right[i] = sampleR;
            }
        }

        this.bufferCache.set(cacheKey, buffer);
        return buffer;
    }
}

export const audioEngine = new AudioEngine();
