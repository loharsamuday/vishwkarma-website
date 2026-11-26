/**
 * Professional Video Studio - Audio Visualizer & Spectrum Engine
 * Renders animated, audio-reactive frequency bars, circular spectrum rings, and waveform ribbons.
 */

import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';

export const AudioVisualizer = {
    /**
     * Compute simulated or real frequency spectrum energy at timestamp
     */
    getFrequencyData(time, numBins = 64, audioBuffer = null) {
        const bins = new Float32Array(numBins);

        if (audioBuffer) {
            const channelData = audioBuffer.getChannelData(0);
            const sampleRate = audioBuffer.sampleRate;
            const currentSample = Math.floor(time * sampleRate);
            const windowSize = 512;
            const start = Math.max(0, currentSample - windowSize / 2);
            const end = Math.min(channelData.length, start + windowSize);

            // Compute approximate energy across frequency bins
            const subChunk = Math.floor((end - start) / numBins);
            for (let i = 0; i < numBins; i++) {
                let sum = 0;
                const chunkStart = start + i * subChunk;
                const chunkEnd = Math.min(channelData.length, chunkStart + subChunk);
                for (let j = chunkStart; j < chunkEnd; j++) {
                    sum += Math.abs(channelData[j]);
                }
                const avg = chunkEnd > chunkStart ? sum / (chunkEnd - chunkStart) : 0;
                bins[i] = Utils.clamp(avg * 2.5, 0.05, 1.0);
            }
            return bins;
        }

        // Procedural harmonic simulation (deterministic based on time)
        for (let i = 0; i < numBins; i++) {
            const bass = Math.sin(time * 8) * 0.4 + 0.5;
            const mid = Math.cos(time * 12 + i * 0.15) * 0.3 + 0.4;
            const treble = Math.sin(time * 18 + i * 0.3) * 0.2 + 0.3;

            let val = 0;
            if (i < numBins * 0.25) {
                val = bass * (1.0 - (i / (numBins * 0.25)) * 0.3);
            } else if (i < numBins * 0.7) {
                val = mid;
            } else {
                val = treble;
            }

            // Add rhythmic beat pulse
            const beatPulse = Math.pow(Math.max(0, Math.sin(time * 4 * Math.PI)), 3) * 0.3;
            val += beatPulse * (1 - i / numBins);

            bins[i] = Utils.clamp(val, 0.08, 1.0);
        }

        return bins;
    },

    /**
     * Master render function for audio spectrum overlays
     */
    render(ctx, clip, currentTime, canvasWidth, canvasHeight) {
        const style = clip.visualizerStyle || 'bars'; // 'bars' | 'circle' | 'wave' | 'dots'
        const barCount = clip.visualizerBars || 48;
        const color1 = clip.visualizerColor1 || '#38bdf8';
        const color2 = clip.visualizerColor2 || '#ec4899';
        const scale = clip.transform.scale || 1.0;

        // Position coordinates
        const posX = (clip.transform.x !== undefined ? clip.transform.x : 0.5) * canvasWidth;
        const posY = (clip.transform.y !== undefined ? clip.transform.y : 0.8) * canvasHeight;

        // Try getting buffer from cache if audio track exists
        const buffer = audioEngine.bufferCache.get(clip.audioSrc || clip.id);
        const freqData = this.getFrequencyData(currentTime, barCount, buffer);

        ctx.save();
        ctx.translate(posX, posY);
        if (clip.transform.rotation) {
            ctx.rotate((clip.transform.rotation * Math.PI) / 180);
        }
        ctx.globalAlpha = clip.transform.opacity !== undefined ? clip.transform.opacity : 1.0;

        switch (style) {
            case 'circle':
                this.renderCircularSpectrum(ctx, freqData, scale, color1, color2, currentTime);
                break;
            case 'wave':
                this.renderWaveformRibbon(ctx, freqData, scale, color1, color2, canvasWidth * 0.6);
                break;
            case 'dots':
                this.renderDotMatrix(ctx, freqData, scale, color1, color2, canvasWidth * 0.6);
                break;
            case 'bars':
            default:
                this.renderBars(ctx, freqData, scale, color1, color2, canvasWidth * 0.6);
                break;
        }

        ctx.restore();
    },

    /**
     * Render classic vertical bouncing equalizer bars
     */
    renderBars(ctx, freqData, scale, color1, color2, totalWidth) {
        const numBars = freqData.length;
        const width = totalWidth * scale;
        const barWidth = width / numBars;
        const gap = Math.max(2, barWidth * 0.25);
        const effectiveBarW = Math.max(2, barWidth - gap);
        const maxHeight = 160 * scale;

        const grad = ctx.createLinearGradient(0, 0, 0, -maxHeight);
        grad.addColorStop(0, color1);
        grad.addColorStop(1, color2);
        ctx.fillStyle = grad;

        const startX = -width / 2;

        for (let i = 0; i < numBars; i++) {
            const energy = freqData[i];
            const barH = Math.max(4, energy * maxHeight);
            const x = startX + i * barWidth;
            const y = -barH;

            // Draw rounded top bar
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(x, y, effectiveBarW, barH, [4, 4, 0, 0]) : ctx.rect(x, y, effectiveBarW, barH);
            ctx.fill();

            // Glow cap peak
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x, y - 4, effectiveBarW, 2);
            ctx.fillStyle = grad;
        }
    },

    /**
     * Render circular radial audio ring (popular in music podcasts / trap nation style)
     */
    renderCircularSpectrum(ctx, freqData, scale, color1, color2, time) {
        const baseRadius = 80 * scale;
        const maxSpike = 90 * scale;
        const count = freqData.length;
        const angleStep = (Math.PI * 2) / count;

        ctx.rotate(time * 0.2); // Slow continuous rotation

        // Glowing center core
        const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, baseRadius);
        coreGrad.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
        coreGrad.addColorStop(0.85, 'rgba(15, 23, 42, 0.9)');
        coreGrad.addColorStop(1, color1);

        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
        ctx.fill();

        // Radiating spikes
        ctx.lineWidth = Math.max(2, 4 * scale);
        ctx.lineCap = 'round';

        for (let i = 0; i < count; i++) {
            const angle = i * angleStep;
            const energy = freqData[i];
            const spikeLen = Math.max(6, energy * maxSpike);

            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            const x1 = cos * baseRadius;
            const y1 = sin * baseRadius;
            const x2 = cos * (baseRadius + spikeLen);
            const y2 = sin * (baseRadius + spikeLen);

            // Interpolate color from color1 to color2
            const grad = ctx.createLinearGradient(x1, y1, x2, y2);
            grad.addColorStop(0, color1);
            grad.addColorStop(1, color2);
            ctx.strokeStyle = grad;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
    },

    /**
     * Render smooth glowing waveform ribbon
     */
    renderWaveformRibbon(ctx, freqData, scale, color1, color2, totalWidth) {
        const width = totalWidth * scale;
        const numPoints = freqData.length;
        const stepX = width / (numPoints - 1);
        const startX = -width / 2;
        const maxAmp = 80 * scale;

        ctx.strokeStyle = color1;
        ctx.lineWidth = 3 * scale;
        ctx.shadowColor = color2;
        ctx.shadowBlur = 15;

        ctx.beginPath();
        for (let i = 0; i < numPoints; i++) {
            const x = startX + i * stepX;
            const sign = (i % 2 === 0) ? 1 : -1;
            const y = sign * freqData[i] * maxAmp;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                const prevX = startX + (i - 1) * stepX;
                const prevSign = ((i - 1) % 2 === 0) ? 1 : -1;
                const prevY = prevSign * freqData[i - 1] * maxAmp;
                const midX = (prevX + x) / 2;
                const midY = (prevY + y) / 2;
                ctx.quadraticCurveTo(prevX, prevY, midX, midY);
            }
        }
        ctx.stroke();
    },

    /**
     * Render matrix of pulsing audio dots
     */
    renderDotMatrix(ctx, freqData, scale, color1, color2, totalWidth) {
        const numCols = freqData.length;
        const width = totalWidth * scale;
        const colWidth = width / numCols;
        const startX = -width / 2;
        const numRows = 8;
        const rowHeight = 16 * scale;

        for (let c = 0; c < numCols; c++) {
            const energy = freqData[c];
            const activeRows = Math.floor(energy * numRows);
            const x = startX + c * colWidth;

            for (let r = 0; r < numRows; r++) {
                const y = -r * rowHeight;
                ctx.fillStyle = r <= activeRows ? (r > numRows * 0.7 ? color2 : color1) : 'rgba(255,255,255,0.1)';
                ctx.beginPath();
                ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
};
