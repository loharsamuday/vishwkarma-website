/**
 * Signature Processing Engine
 * Specialized contrast thresholding, background cleansing (pure white #ffffff),
 * and ink stroke enhancement for black and blue ink signatures.
 */
(function(global) {
    'use strict';

    const SignatureProcessor = {
        /**
         * Clean and enhance signature image
         * @param {HTMLCanvasElement} canvas
         * @param {Object} options
         * @param {string} [options.inkMode] - 'auto', 'black', 'blue', 'original'
         * @param {number} [options.threshold] - Background threshold 0 to 100 (default 70)
         * @param {number} [options.sharpness] - Stroke intensity 0 to 100 (default 60)
         * @param {boolean} [options.cleanWhiteBg] - Force paper background to pure #ffffff
         * @returns {HTMLCanvasElement}
         */
        enhance(canvas, options = {}) {
            const inkMode = options.inkMode || 'auto';
            const threshold = options.threshold !== undefined ? options.threshold : 70;
            const cleanWhiteBg = options.cleanWhiteBg !== false;

            const w = canvas.width;
            const h = canvas.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            const imgData = ctx.getImageData(0, 0, w, h);
            const data = imgData.data;

            // Threshold luminance level (0 to 255)
            // Pixels brighter than this luminance become pure white #ffffff
            const lumThreshold = 140 + (threshold / 100) * 85; // ~140 to 225

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                const a = data[i + 3];

                // If pixel is already transparent, make it white
                if (a < 20) {
                    data[i] = 255;
                    data[i + 1] = 255;
                    data[i + 2] = 255;
                    data[i + 3] = 255;
                    continue;
                }

                // Standard perceptual luminance
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;

                // Check if pixel belongs to background paper
                if (cleanWhiteBg && lum >= lumThreshold) {
                    data[i] = 255;
                    data[i + 1] = 255;
                    data[i + 2] = 255;
                    data[i + 3] = 255;
                    continue;
                }

                // Pixel is part of signature stroke: apply ink enhancement
                if (inkMode === 'black') {
                    // Deepen black/dark gray ink
                    const darkVal = Math.max(0, Math.min(255, lum * 0.7 - 20));
                    data[i] = darkVal;
                    data[i + 1] = darkVal;
                    data[i + 2] = darkVal;
                } else if (inkMode === 'blue') {
                    // Intensify blue ballpoint/gel pen ink
                    // Blue ink usually has b > r and b > g
                    const blueFactor = Math.max(0, Math.min(255, (255 - lum) * 0.95));
                    data[i] = Math.max(0, Math.min(255, Math.round(blueFactor * 0.15)));
                    data[i + 1] = Math.max(0, Math.min(255, Math.round(blueFactor * 0.35)));
                    data[i + 2] = Math.max(120, Math.min(255, Math.round(blueFactor * 1.05 + 40)));
                } else if (inkMode === 'auto') {
                    // Detect if blue ink exists (blue channel substantially higher than red)
                    const isBlueInk = (b > r + 15) && (b > g + 5);
                    if (isBlueInk) {
                        data[i] = Math.max(0, Math.round(r * 0.6));
                        data[i + 1] = Math.max(0, Math.round(g * 0.7));
                        data[i + 2] = Math.min(255, Math.round(b * 1.2));
                    } else {
                        // Deepen black ink
                        const stroke = Math.max(0, Math.round(lum * 0.75));
                        data[i] = stroke;
                        data[i + 1] = stroke;
                        data[i + 2] = stroke;
                    }
                }
            }

            ctx.putImageData(imgData, 0, 0);
            return canvas;
        }
    };

    global.SignatureProcessor = SignatureProcessor;
})(typeof window !== 'undefined' ? window : this);
