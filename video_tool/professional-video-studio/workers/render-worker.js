/**
 * Professional Video Studio - Background Render & Audio Processing Worker
 * Performs CPU-intensive pixel filters, waveform downsampling, and batch frame calculations.
 */

self.onmessage = function (e) {
    const { type, payload, taskId } = e.data;

    switch (type) {
        case 'EXTRACT_WAVEFORM_PEAKS': {
            const { channelData, numBars } = payload;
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

            self.postMessage({ taskId, type: 'WAVEFORM_PEAKS_RESULT', payload: peaks }, [peaks.buffer]);
            break;
        }

        case 'APPLY_COLOR_LUT': {
            const { imageData, brightness, contrast, saturation } = payload;
            const data = imageData.data;
            const len = data.length;

            const bMult = brightness / 100;
            const cFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));
            const sMult = saturation / 100;

            for (let i = 0; i < len; i += 4) {
                let r = data[i] * bMult;
                let g = data[i + 1] * bMult;
                let b = data[i + 2] * bMult;

                // Contrast
                r = cFactor * (r - 128) + 128;
                g = cFactor * (g - 128) + 128;
                b = cFactor * (b - 128) + 128;

                // Saturation
                const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
                r = gray + (r - gray) * sMult;
                g = gray + (g - gray) * sMult;
                b = gray + (b - gray) * sMult;

                data[i] = Math.min(255, Math.max(0, r));
                data[i + 1] = Math.min(255, Math.max(0, g));
                data[i + 2] = Math.min(255, Math.max(0, b));
            }

            self.postMessage({ taskId, type: 'COLOR_LUT_RESULT', payload: imageData }, [imageData.data.buffer]);
            break;
        }

        default:
            self.postMessage({ taskId, error: 'Unknown worker task type' });
    }
};
