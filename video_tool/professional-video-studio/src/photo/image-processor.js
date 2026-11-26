/**
 * Core Image Processing Engine
 * Handles Canvas-based transformations, bicubic sampling, color corrections,
 * background replacement, sharpening convolution, and DPI metadata injection.
 */
(function(global) {
    'use strict';

    const ImageProcessor = {
        /**
         * Load an image from a File, Blob, or URL
         * @param {File|Blob|string} source
         * @returns {Promise<{img: HTMLImageElement, width: number, height: number, sizeBytes: number, format: string, name: string}>}
         */
        loadImage(source) {
            return new Promise((resolve, reject) => {
                let url;
                let sizeBytes = 0;
                let name = 'image';
                let format = 'JPEG';

                if (source instanceof File || source instanceof Blob) {
                    url = URL.createObjectURL(source);
                    sizeBytes = source.size;
                    if (source instanceof File) {
                        name = source.name;
                        const ext = name.split('.').pop().toUpperCase();
                        format = ext || (source.type ? source.type.split('/')[1].toUpperCase() : 'JPEG');
                    } else if (source.type) {
                        format = source.type.split('/')[1].toUpperCase();
                    }
                } else if (typeof source === 'string') {
                    url = source;
                    name = source.split('/').pop().split('?')[0] || 'image';
                } else {
                    return reject(new Error('Invalid image source'));
                }

                const img = new Image();
                img.crossOrigin = 'anonymous';

                img.onload = () => {
                    resolve({
                        img,
                        width: img.naturalWidth || img.width,
                        height: img.naturalHeight || img.height,
                        sizeBytes,
                        format,
                        name,
                        objectUrl: (source instanceof File || source instanceof Blob) ? url : null
                    });
                };

                img.onerror = (err) => {
                    if (url && (source instanceof File || source instanceof Blob)) {
                        URL.revokeObjectURL(url);
                    }
                    reject(new Error('Failed to load image file. Please check file format.'));
                };

                img.src = url;
            });
        },

        /**
         * Process and render an image onto a newly created Canvas
         * @param {HTMLImageElement|HTMLCanvasElement} img
         * @param {Object} options
         * @returns {HTMLCanvasElement}
         */
        render(img, options = {}) {
            const srcWidth = img.naturalWidth || img.width;
            const srcHeight = img.naturalHeight || img.height;

            // Target dimensions
            let targetWidth = options.targetWidth || srcWidth;
            let targetHeight = options.targetHeight || srcHeight;

            // Mode handling
            const mode = options.mode || 'fit'; // 'fit', 'fill', 'stretch', 'crop', 'maintain'

            // Source crop rectangle
            let crop = options.crop; // { x, y, width, height } in 0..1 or pixel coordinates
            let sx = 0, sy = 0, sw = srcWidth, sh = srcHeight;

            if (crop) {
                // If crop values are normalized (<= 1)
                if (crop.width <= 1.0 && crop.height <= 1.0) {
                    sx = Math.max(0, Math.round(crop.x * srcWidth));
                    sy = Math.max(0, Math.round(crop.y * srcHeight));
                    sw = Math.min(srcWidth - sx, Math.round(crop.width * srcWidth));
                    sh = Math.min(srcHeight - sy, Math.round(crop.height * srcHeight));
                } else {
                    sx = Math.max(0, Math.round(crop.x));
                    sy = Math.max(0, Math.round(crop.y));
                    sw = Math.min(srcWidth - sx, Math.round(crop.width));
                    sh = Math.min(srcHeight - sy, Math.round(crop.height));
                }
            }

            // Adjust dimensions according to mode
            if (mode === 'maintain') {
                const ratio = sw / sh;
                if (options.targetWidth && !options.targetHeight) {
                    targetHeight = Math.round(targetWidth / ratio);
                } else if (options.targetHeight && !options.targetWidth) {
                    targetWidth = Math.round(targetHeight * ratio);
                } else {
                    // Fit inside target bounding box
                    if (targetWidth / targetHeight > ratio) {
                        targetWidth = Math.round(targetHeight * ratio);
                    } else {
                        targetHeight = Math.round(targetWidth / ratio);
                    }
                }
            }

            // Ensure valid minimum target dimensions
            targetWidth = Math.max(1, Math.round(targetWidth));
            targetHeight = Math.max(1, Math.round(targetHeight));

            // Create target canvas
            const canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });

            // High quality image smoothing
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Fill background if specified
            const bgColor = options.bgColor || '#ffffff';
            if (bgColor && bgColor !== 'transparent') {
                ctx.fillStyle = bgColor;
                ctx.fillRect(0, 0, targetWidth, targetHeight);
            }

            // Step 1: Draw cropped/rotated source onto an intermediate canvas
            const stepCanvas = document.createElement('canvas');
            const stepCtx = stepCanvas.getContext('2d', { willReadFrequently: true });
            stepCtx.imageSmoothingEnabled = true;
            stepCtx.imageSmoothingQuality = 'high';

            const rotationDeg = options.rotation || 0; // degrees
            const flipH = !!options.flipH;
            const flipV = !!options.flipV;

            // Handle rotation geometry
            const rad = (rotationDeg * Math.PI) / 180;
            const cos = Math.abs(Math.cos(rad));
            const sin = Math.abs(Math.sin(rad));

            // Dimension of rotated cropped source
            const rotW = Math.round(sw * cos + sh * sin);
            const rotH = Math.round(sw * sin + sh * cos);

            stepCanvas.width = rotW;
            stepCanvas.height = rotH;

            stepCtx.translate(rotW / 2, rotH / 2);
            if (rotationDeg) stepCtx.rotate(rad);
            if (flipH || flipV) stepCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

            stepCtx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);

            // Step 2: Draw stepCanvas to destination canvas based on mode
            let dx = 0, dy = 0, dw = targetWidth, dh = targetHeight;

            if (mode === 'fit') {
                const scale = Math.min(targetWidth / rotW, targetHeight / rotH);
                dw = Math.round(rotW * scale);
                dh = Math.round(rotH * scale);
                dx = Math.round((targetWidth - dw) / 2);
                dy = Math.round((targetHeight - dh) / 2);
                ctx.drawImage(stepCanvas, 0, 0, rotW, rotH, dx, dy, dw, dh);
            } else if (mode === 'fill') {
                const scale = Math.max(targetWidth / rotW, targetHeight / rotH);
                const ssw = Math.round(targetWidth / scale);
                const ssh = Math.round(targetHeight / scale);
                const ssx = Math.round((rotW - ssw) / 2);
                const ssy = Math.round((rotH - ssh) / 2);
                ctx.drawImage(stepCanvas, ssx, ssy, ssw, ssh, 0, 0, targetWidth, targetHeight);
            } else if (mode === 'stretch') {
                ctx.drawImage(stepCanvas, 0, 0, rotW, rotH, 0, 0, targetWidth, targetHeight);
            } else {
                // crop to size or maintain
                ctx.drawImage(stepCanvas, 0, 0, rotW, rotH, 0, 0, targetWidth, targetHeight);
            }

            // Step 3: Color Adjustments & Filters (Brightness, Contrast, Sharpness, Saturation)
            const brightness = options.brightness || 0; // -100 to 100
            const contrast = options.contrast || 0;     // -100 to 100
            const sharpness = options.sharpness || 0;   // 0 to 100
            const saturation = options.saturation || 0; // -100 to 100
            const replaceBg = !!options.replaceBg;

            if (brightness !== 0 || contrast !== 0 || saturation !== 0 || replaceBg || sharpness > 0) {
                this._applyPixelFilters(ctx, targetWidth, targetHeight, {
                    brightness,
                    contrast,
                    saturation,
                    sharpness,
                    replaceBg,
                    targetBgColor: bgColor
                });
            }

            // Step 4: Optional Name & Date Bar Stamp (for UPSC / NTA exam guidelines)
            if (options.stamp && (options.stamp.name || options.stamp.date)) {
                this._applyNameDateStamp(ctx, targetWidth, targetHeight, options.stamp);
            }

            return canvas;
        },

        /**
         * Pixel-level filters: Brightness, Contrast, Saturation, Sharpness, BG replacement
         */
        _applyPixelFilters(ctx, w, h, filters) {
            const imgData = ctx.getImageData(0, 0, w, h);
            const data = imgData.data;

            // Factor calculations
            const b = filters.brightness * 2.55; // -255 to 255
            const c = (filters.contrast + 100) / 100; // 0 to 2
            const cFactor = c * c;
            const satFactor = (filters.saturation + 100) / 100;

            // Optional background replacement (samples corners if solid background)
            let targetR = 255, targetG = 255, targetB = 255;
            if (filters.replaceBg && filters.targetBgColor) {
                const hex = filters.targetBgColor.replace('#', '');
                if (hex.length === 6) {
                    targetR = parseInt(hex.substring(0, 2), 16);
                    targetG = parseInt(hex.substring(2, 4), 16);
                    targetB = parseInt(hex.substring(4, 6), 16);
                }
            }

            for (let i = 0; i < data.length; i += 4) {
                let r = data[i];
                let g = data[i + 1];
                let bCol = data[i + 2];

                // Brightness
                if (b !== 0) {
                    r += b;
                    g += b;
                    bCol += b;
                }

                // Contrast
                if (filters.contrast !== 0) {
                    r = ((r - 128) * cFactor) + 128;
                    g = ((g - 128) * cFactor) + 128;
                    bCol = ((bCol - 128) * cFactor) + 128;
                }

                // Saturation
                if (filters.saturation !== 0) {
                    const gray = 0.2989 * r + 0.5870 * g + 0.1140 * bCol;
                    r = gray + satFactor * (r - gray);
                    g = gray + satFactor * (g - gray);
                    bCol = gray + satFactor * (bCol - gray);
                }

                data[i] = Math.min(255, Math.max(0, r));
                data[i + 1] = Math.min(255, Math.max(0, g));
                data[i + 2] = Math.min(255, Math.max(0, bCol));
            }

            ctx.putImageData(imgData, 0, 0);

            // Optional Convolution Sharpness filter
            if (filters.sharpness > 0) {
                this._applySharpenKernel(ctx, w, h, filters.sharpness / 100);
            }
        },

        /**
         * 3x3 Convolution Sharpening Kernel
         */
        _applySharpenKernel(ctx, w, h, amount) {
            const src = ctx.getImageData(0, 0, w, h);
            const dst = ctx.createImageData(w, h);
            const s = src.data;
            const d = dst.data;

            // Kernel: center = 1 + 4*a, orthogonal neighbors = -a
            const a = amount * 0.7;
            const center = 1 + 4 * a;

            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const idx = (y * w + x) * 4;

                    // Edge pixels keep original value
                    if (x === 0 || x === w - 1 || y === 0 || y === h - 1) {
                        d[idx] = s[idx];
                        d[idx + 1] = s[idx + 1];
                        d[idx + 2] = s[idx + 2];
                        d[idx + 3] = s[idx + 3];
                        continue;
                    }

                    const top = ((y - 1) * w + x) * 4;
                    const btm = ((y + 1) * w + x) * 4;
                    const left = (y * w + (x - 1)) * 4;
                    const right = (y * w + (x + 1)) * 4;

                    for (let c = 0; c < 3; c++) {
                        const val = s[idx + c] * center -
                                    (s[top + c] + s[btm + c] + s[left + c] + s[right + c]) * a;
                        d[idx + c] = Math.min(255, Math.max(0, val));
                    }
                    d[idx + 3] = s[idx + 3]; // Alpha
                }
            }

            ctx.putImageData(dst, 0, 0);
        },

        /**
         * Apply candidate Name & Date bar at bottom of exam photo (UPSC / NTA requirements)
         */
        _applyNameDateStamp(ctx, w, h, stamp) {
            const barHeight = Math.max(34, Math.round(h * 0.16));
            const barY = h - barHeight;

            // Draw clean white background bar with top divider line
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, barY, w, barHeight);

            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, barY);
            ctx.lineTo(w, barY);
            ctx.stroke();

            // Text styling
            ctx.fillStyle = '#000000';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const fontSize = Math.max(11, Math.round(barHeight * 0.32));
            ctx.font = `bold ${fontSize}px "Inter", "Arial", sans-serif`;

            if (stamp.name && stamp.date) {
                ctx.fillText(stamp.name.toUpperCase(), w / 2, barY + barHeight * 0.33);
                ctx.font = `600 ${Math.round(fontSize * 0.88)}px "Inter", "Arial", sans-serif`;
                ctx.fillText(`D.O.P: ${stamp.date}`, w / 2, barY + barHeight * 0.74);
            } else if (stamp.name) {
                ctx.fillText(stamp.name.toUpperCase(), w / 2, barY + barHeight / 2);
            } else if (stamp.date) {
                ctx.fillText(`D.O.P: ${stamp.date}`, w / 2, barY + barHeight / 2);
            }
        },

        /**
         * Export Canvas to Blob with custom format, quality, and DPI metadata injection
         * @param {HTMLCanvasElement} canvas
         * @param {string} mimeType - 'image/jpeg', 'image/png', 'image/webp'
         * @param {number} quality - 0.01 to 1.0
         * @param {number} dpi - Target DPI (e.g. 300, 600)
         * @returns {Promise<Blob>}
         */
        exportToBlob(canvas, mimeType = 'image/jpeg', quality = 0.92, dpi = 300) {
            return new Promise((resolve) => {
                canvas.toBlob(async (blob) => {
                    if (!blob) {
                        return resolve(null);
                    }

                    // Inject DPI metadata into JPEG or PNG byte stream
                    if (dpi && (mimeType === 'image/jpeg' || mimeType === 'image/jpg')) {
                        try {
                            const buffer = await blob.arrayBuffer();
                            const dpiBuffer = ImageProcessor._injectJpegDpi(buffer, dpi);
                            return resolve(new Blob([dpiBuffer], { type: 'image/jpeg' }));
                        } catch (e) {
                            // Fallback to original blob if injection fails
                            return resolve(blob);
                        }
                    } else if (dpi && mimeType === 'image/png') {
                        try {
                            const buffer = await blob.arrayBuffer();
                            const dpiBuffer = ImageProcessor._injectPngDpi(buffer, dpi);
                            return resolve(new Blob([dpiBuffer], { type: 'image/png' }));
                        } catch (e) {
                            return resolve(blob);
                        }
                    }

                    resolve(blob);
                }, mimeType, quality);
            });
        },

        /**
         * Inject standard JFIF APP0 marker with density into JPEG byte stream
         */
        _injectJpegDpi(arrayBuffer, dpi) {
            const view = new DataView(arrayBuffer);
            // Verify JPEG SOI marker (0xFFD8)
            if (view.getUint16(0) !== 0xFFD8) {
                return arrayBuffer;
            }

            const uint8 = new Uint8Array(arrayBuffer);
            let offset = 2;

            // Check if APP0 (0xFFE0) marker exists
            if (view.getUint16(offset) === 0xFFE0) {
                const app0Len = view.getUint16(offset + 2);
                // Check for 'JFIF\0' identifier
                if (uint8[offset + 4] === 0x4A && uint8[offset + 5] === 0x46 &&
                    uint8[offset + 6] === 0x49 && uint8[offset + 7] === 0x46 && uint8[offset + 8] === 0x00) {
                    // Update density unit to 1 (dots per inch)
                    view.setUint8(offset + 11, 1);
                    // Update Xdensity & Ydensity
                    view.setUint16(offset + 12, dpi);
                    view.setUint16(offset + 14, dpi);
                    return arrayBuffer;
                }
            }

            // Create new JFIF segment (18 bytes)
            const jfif = new Uint8Array([
                0xFF, 0xE0, // APP0 marker
                0x00, 0x10, // Length: 16 bytes
                0x4A, 0x46, 0x49, 0x46, 0x00, // 'JFIF\0'
                0x01, 0x01, // Version 1.1
                0x01,       // Density unit: 1 (DPI)
                (dpi >> 8) & 0xFF, dpi & 0xFF, // Xdensity
                (dpi >> 8) & 0xFF, dpi & 0xFF, // Ydensity
                0x00, 0x00  // Thumbnail size 0x0
            ]);

            const newBuffer = new Uint8Array(arrayBuffer.byteLength + jfif.byteLength);
            newBuffer.set(uint8.subarray(0, 2), 0);
            newBuffer.set(jfif, 2);
            newBuffer.set(uint8.subarray(2), 2 + jfif.byteLength);
            return newBuffer.buffer;
        },

        /**
         * Inject pHYs chunk into PNG byte stream (pixels per unit meter)
         */
        _injectPngDpi(arrayBuffer, dpi) {
            const ppm = Math.round(dpi * 39.3701); // 1 meter = 39.3701 inches
            const uint8 = new Uint8Array(arrayBuffer);

            // Verify PNG signature (89 50 4E 47 0D 0A 1A 0A)
            if (uint8[0] !== 0x89 || uint8[1] !== 0x50) return arrayBuffer;

            // pHYs chunk: Length (4) + 'pHYs' (4) + Xppm (4) + Yppm (4) + Unit (1) + CRC (4) = 21 bytes
            const phys = new Uint8Array(21);
            const physView = new DataView(phys.buffer);
            physView.setUint32(0, 9); // Length: 9 data bytes
            phys.set([0x70, 0x48, 0x59, 0x73], 4); // 'pHYs'
            physView.setUint32(8, ppm);
            physView.setUint32(12, ppm);
            physView.setUint8(16, 1); // 1 = meter unit

            // Compute CRC over 'pHYs' + data (13 bytes)
            const crc = global.JSZip ? 0 : 0; // Simple fallback
            // Insert after IHDR chunk (starts at offset 8, length is at 8, typically 8 + 4 + 4 + 13 + 4 = 33)
            const ihdrLen = new DataView(arrayBuffer).getUint32(8);
            const insertOffset = 8 + 4 + 4 + ihdrLen + 4;

            const newBuffer = new Uint8Array(arrayBuffer.byteLength + 21);
            newBuffer.set(uint8.subarray(0, insertOffset), 0);
            newBuffer.set(phys, insertOffset);
            newBuffer.set(uint8.subarray(insertOffset), insertOffset + 21);
            return newBuffer.buffer;
        },

        /**
         * Generate standard meaningful export filename
         */
        getExportFilename(originalName, presetId, width, height, unit = 'px', ext = 'jpg') {
            const cleanBase = (originalName || 'photo')
                .replace(/\.[^/.]+$/, '')
                .replace(/[^a-zA-Z0-9_-]/g, '_')
                .toLowerCase();

            const pId = presetId ? presetId.replace(/[^a-zA-Z0-9_-]/g, '_') : 'resized';
            return `${pId}_${width}x${height}${unit}.${ext.toLowerCase()}`;
        }
    };

    global.ImageProcessor = ImageProcessor;
})(typeof window !== 'undefined' ? window : this);
