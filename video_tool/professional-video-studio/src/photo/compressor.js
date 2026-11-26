/**
 * Intelligent Image KB/MB Compressor
 * Uses binary-search optimization to target exact file sizes in KB/MB
 * while preserving maximum visual fidelity and dimensions.
 */
(function(global) {
    'use strict';

    const ImageCompressor = {
        /**
         * Compress an image canvas to meet a target file size (KB or MB)
         * @param {HTMLCanvasElement} canvas - Canvas containing the image
         * @param {Object} options
         * @param {number} [options.targetKb] - Exact target file size in KB
         * @param {number} [options.maxKb] - Maximum allowed file size in KB
         * @param {number} [options.minKb] - Minimum desired file size in KB
         * @param {number} [options.fixedQuality] - Manual quality override (0.01 to 1.0)
         * @param {string} [options.mimeType] - 'image/jpeg' or 'image/webp'
         * @param {boolean} [options.allowDownscale] - Allow slight downscaling if quality limit is reached
         * @returns {Promise<{blob: Blob, quality: number, sizeBytes: number, sizeKb: number, reductionPercent: number, dimensions: {width: number, height: number}}>}
         */
        async compress(canvas, options = {}) {
            const mimeType = options.mimeType || 'image/jpeg';
            const allowDownscale = !!options.allowDownscale;

            // Target size in bytes
            let targetBytes = 0;
            if (options.targetKb) {
                targetBytes = options.targetKb * 1024;
            } else if (options.targetMb) {
                targetBytes = options.targetMb * 1024 * 1024;
            } else if (options.maxKb) {
                targetBytes = options.maxKb * 1024;
            }

            // If manual quality is requested without target KB
            if (options.fixedQuality !== undefined && !targetBytes) {
                const q = Math.max(0.01, Math.min(1.0, options.fixedQuality));
                const blob = await ImageProcessor.exportToBlob(canvas, mimeType, q);
                return {
                    blob,
                    quality: q,
                    sizeBytes: blob.size,
                    sizeKb: Number((blob.size / 1024).toFixed(1)),
                    reductionPercent: 0,
                    dimensions: { width: canvas.width, height: canvas.height }
                };
            }

            // Binary search for optimal quality
            let low = 0.05;
            let high = 0.98;
            let bestBlob = null;
            let bestQuality = 0.85;
            let iterations = 0;
            const maxIterations = 8;

            // First test high quality
            const highBlob = await ImageProcessor.exportToBlob(canvas, mimeType, high);
            if (targetBytes && highBlob.size <= targetBytes) {
                return {
                    blob: highBlob,
                    quality: high,
                    sizeBytes: highBlob.size,
                    sizeKb: Number((highBlob.size / 1024).toFixed(1)),
                    reductionPercent: 0,
                    dimensions: { width: canvas.width, height: canvas.height }
                };
            }

            bestBlob = highBlob;

            // Binary search loop
            while (iterations < maxIterations && (high - low) > 0.02) {
                iterations++;
                const mid = (low + high) / 2;
                const blob = await ImageProcessor.exportToBlob(canvas, mimeType, mid);

                if (!blob) break;

                if (blob.size <= targetBytes) {
                    // Fits under target: try higher quality to improve fidelity
                    bestBlob = blob;
                    bestQuality = mid;
                    low = mid;
                } else {
                    // Too big: lower quality
                    high = mid;
                }
            }

            // If still too large and allowDownscale is enabled, scale resolution slightly
            let currentCanvas = canvas;
            let currentWidth = canvas.width;
            let currentHeight = canvas.height;

            if (bestBlob && targetBytes && bestBlob.size > targetBytes && allowDownscale) {
                let scaleFactor = 0.9;
                let downscaleAttempts = 0;

                while (downscaleAttempts < 5 && bestBlob.size > targetBytes && scaleFactor >= 0.4) {
                    downscaleAttempts++;
                    const scaledCanvas = document.createElement('canvas');
                    scaledCanvas.width = Math.round(canvas.width * scaleFactor);
                    scaledCanvas.height = Math.round(canvas.height * scaleFactor);
                    const sctx = scaledCanvas.getContext('2d');
                    sctx.imageSmoothingEnabled = true;
                    sctx.imageSmoothingQuality = 'high';
                    sctx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

                    const scaledBlob = await ImageProcessor.exportToBlob(scaledCanvas, mimeType, Math.max(0.65, bestQuality));
                    if (scaledBlob) {
                        bestBlob = scaledBlob;
                        currentWidth = scaledCanvas.width;
                        currentHeight = scaledCanvas.height;
                    }
                    scaleFactor -= 0.15;
                }
            }

            const initialBlobSize = highBlob ? highBlob.size : bestBlob.size;
            const reduction = initialBlobSize > 0 ?
                Math.max(0, Math.round(((initialBlobSize - bestBlob.size) / initialBlobSize) * 100)) : 0;

            return {
                blob: bestBlob,
                quality: Number(bestQuality.toFixed(2)),
                sizeBytes: bestBlob.size,
                sizeKb: Number((bestBlob.size / 1024).toFixed(1)),
                reductionPercent: reduction,
                dimensions: { width: currentWidth, height: currentHeight }
            };
        }
    };

    global.ImageCompressor = ImageCompressor;
})(typeof window !== 'undefined' ? window : this);
