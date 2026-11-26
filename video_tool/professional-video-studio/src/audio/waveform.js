/**
 * Professional Video Studio - Audio Waveform Renderer
 * Extracts audio peaks from AudioBuffers and renders smooth waveforms on timeline clips.
 */

export class WaveformRenderer {
    /**
     * Extract normalized peak array from AudioBuffer
     */
    static extractPeaks(audioBuffer, numBars = 100) {
        if (!audioBuffer) return new Float32Array(numBars);

        const channelData = audioBuffer.getChannelData(0); // Left channel
        const totalSamples = channelData.length;
        const blockSize = Math.floor(totalSamples / numBars);
        const peaks = new Float32Array(numBars);

        for (let i = 0; i < numBars; i++) {
            const start = i * blockSize;
            const end = Math.min(start + blockSize, totalSamples);
            let max = 0;

            for (let j = start; j < end; j++) {
                const val = Math.abs(channelData[j]);
                if (val > max) max = val;
            }
            peaks[i] = max;
        }

        return peaks;
    }

    /**
     * Render waveform onto an HTMLCanvasElement
     */
    static drawWaveform(canvas, peaks, color = '#38bdf8', activeColor = '#0284c7', progress = 0) {
        if (!canvas || !peaks || peaks.length === 0) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const midY = height / 2;

        ctx.clearRect(0, 0, width, height);

        const barWidth = width / peaks.length;
        const gap = Math.max(1, barWidth * 0.2);
        const effectiveBarW = Math.max(1, barWidth - gap);

        const activeIndex = Math.floor(peaks.length * progress);

        for (let i = 0; i < peaks.length; i++) {
            const peak = Math.max(0.05, peaks[i]);
            const barHeight = peak * (height * 0.85);
            const x = i * barWidth;
            const y = midY - barHeight / 2;

            ctx.fillStyle = i <= activeIndex ? activeColor : color;
            ctx.fillRect(x, y, effectiveBarW, barHeight);
        }
    }
}
