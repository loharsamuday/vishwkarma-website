/**
 * Print Sheet Arrangement Engine
 * Generates 4x6", 5x7", 6x8", A4, A5, and Letter sheets with multiple passport photo copies,
 * cutting guide lines, customizable spacing, and high-resolution 300 DPI output.
 */
(function(global) {
    'use strict';

    const PrintSheetEngine = {
        /**
         * Render a full print sheet canvas
         * @param {HTMLImageElement|HTMLCanvasElement|Array<HTMLImageElement|HTMLCanvasElement>} photos
         * @param {Object} options
         * @param {string} [options.sheetType] - 'sheet-4x6', 'sheet-5x7', 'sheet-6x8', 'sheet-a4', 'sheet-a5', 'sheet-letter'
         * @param {number} [options.copies] - Number of copies to arrange (e.g. 2, 4, 6, 8, 12, 16)
         * @param {number} [options.photoWidthMm] - Photo width in mm (default 35)
         * @param {number} [options.photoHeightMm] - Photo height in mm (default 45)
         * @param {number} [options.gapMm] - Gap between photos in mm (default 3.0)
         * @param {number} [options.marginMm] - Outer margin in mm (default 5.0)
         * @param {boolean} [options.cuttingGuides] - Draw cutting lines (default true)
         * @param {string} [options.guideColor] - Guide line color (default '#d1d5db')
         * @param {string} [options.orientation] - 'landscape' or 'portrait' (default auto)
         * @returns {HTMLCanvasElement}
         */
        renderSheet(photos, options = {}) {
            const sheetPreset = PresetManager.getPresetById(options.sheetType || 'sheet-4x6') || PresetManager.PRINT_SHEETS[0];
            const dpi = options.dpi || sheetPreset.dpi || 300;

            const photoWidthMm = options.photoWidthMm || 35;
            const photoHeightMm = options.photoHeightMm || 45;
            const gapMm = options.gapMm !== undefined ? options.gapMm : 2.5;
            const marginMm = options.marginMm !== undefined ? options.marginMm : 4.0;
            const cuttingGuides = options.cuttingGuides !== false;
            const guideColor = options.guideColor || '#9ca3af';

            // Convert mm to pixels at target DPI
            const photoW = PresetManager.toPixels(photoWidthMm, 'mm', dpi);
            const photoH = PresetManager.toPixels(photoHeightMm, 'mm', dpi);
            const gap = PresetManager.toPixels(gapMm, 'mm', dpi);
            const margin = PresetManager.toPixels(marginMm, 'mm', dpi);

            // Sheet dimensions in pixels
            let sheetW = sheetPreset.widthPx;
            let sheetH = sheetPreset.heightPx;

            // Auto orientation: if photo fits better in landscape, orient sheet
            const copiesRequested = options.copies || sheetPreset.copiesDefault || 8;

            // Determine optimal orientation (portrait vs landscape)
            let orientation = options.orientation || 'auto';
            if (orientation === 'auto') {
                // Test which orientation fits more copies comfortably
                const testLandscapeCols = Math.floor((sheetH - 2 * margin + gap) / (photoW + gap));
                const testLandscapeRows = Math.floor((sheetW - 2 * margin + gap) / (photoH + gap));
                const testPortraitCols = Math.floor((sheetW - 2 * margin + gap) / (photoW + gap));
                const testPortraitRows = Math.floor((sheetH - 2 * margin + gap) / (photoH + gap));

                if (testLandscapeCols * testLandscapeRows >= copiesRequested &&
                    (testPortraitCols * testPortraitRows < copiesRequested || (sheetPreset.id === 'sheet-4x6' && copiesRequested <= 8))) {
                    orientation = 'landscape';
                } else {
                    orientation = 'portrait';
                }
            }

            if (orientation === 'landscape' && sheetW < sheetH) {
                const tmp = sheetW;
                sheetW = sheetH;
                sheetH = tmp;
            } else if (orientation === 'portrait' && sheetW > sheetH) {
                const tmp = sheetW;
                sheetW = sheetH;
                sheetH = tmp;
            }

            // Create canvas
            const canvas = document.createElement('canvas');
            canvas.width = sheetW;
            canvas.height = sheetH;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });

            // High quality smoothing
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Pure white paper background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, sheetW, sheetH);

            // Calculate max columns and rows that fit on sheet
            const availW = sheetW - 2 * margin;
            const availH = sheetH - 2 * margin;

            const maxCols = Math.max(1, Math.floor((availW + gap) / (photoW + gap)));
            const maxRows = Math.max(1, Math.floor((availH + gap) / (photoH + gap)));
            const maxFitTotal = maxCols * maxRows;

            const totalPhotos = Math.min(copiesRequested, maxFitTotal);

            // Determine actual grid configuration
            let cols = Math.min(totalPhotos, maxCols);
            let rows = Math.ceil(totalPhotos / cols);

            // Optimize grid layout if fewer items
            if (totalPhotos === 4) {
                cols = 2; rows = 2;
            } else if (totalPhotos === 6) {
                cols = 3; rows = 2;
            } else if (totalPhotos === 8) {
                cols = 4; rows = 2;
            } else if (totalPhotos === 12) {
                cols = 4; rows = 3;
            } else if (totalPhotos === 16) {
                cols = 4; rows = 4;
            }

            // Ensure columns don't exceed maxCols
            if (cols > maxCols) {
                cols = maxCols;
                rows = Math.ceil(totalPhotos / cols);
            }

            // Calculate centered start offsets
            const gridW = cols * photoW + (cols - 1) * gap;
            const gridH = rows * photoH + (rows - 1) * gap;
            const startX = Math.round((sheetW - gridW) / 2);
            const startY = Math.round((sheetH - gridH) / 2);

            // Normalize photo list into array
            const photoList = Array.isArray(photos) ? photos : [photos];

            // Render each photo copy
            let drawnCount = 0;
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (drawnCount >= totalPhotos) break;

                    const curPhoto = photoList[drawnCount % photoList.length];
                    const px = startX + c * (photoW + gap);
                    const py = startY + r * (photoH + gap);

                    if (curPhoto) {
                        ctx.drawImage(curPhoto, 0, 0, curPhoto.naturalWidth || curPhoto.width, curPhoto.naturalHeight || curPhoto.height, px, py, photoW, photoH);
                    }

                    // Optional cutting guide line around each photo
                    if (cuttingGuides) {
                        ctx.save();
                        ctx.strokeStyle = guideColor;
                        ctx.lineWidth = 1;
                        ctx.setLineDash([4, 4]); // Dashed cutting lines
                        ctx.strokeRect(px - 0.5, py - 0.5, photoW + 1, photoH + 1);

                        // Draw tiny scissors corner marks on outer edges
                        this._drawCornerCropMarks(ctx, px, py, photoW, photoH, 12);
                        ctx.restore();
                    }

                    drawnCount++;
                }
            }

            // Sheet metadata imprint (small text outside printable area)
            ctx.fillStyle = '#9ca3af';
            ctx.font = '12px "Inter", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`${sheetPreset.name} • ${photoWidthMm}x${photoHeightMm} mm • ${totalPhotos} Copies • 300 DPI`, 20, sheetH - 15);

            return canvas;
        },

        /**
         * Corner crop marks for precision trimming
         */
        _drawCornerCropMarks(ctx, x, y, w, h, len) {
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 1;
            ctx.setLineDash([]); // Solid crop marks

            // Top-left
            ctx.beginPath();
            ctx.moveTo(x - len, y);
            ctx.lineTo(x, y);
            ctx.moveTo(x, y - len);
            ctx.lineTo(x, y);
            ctx.stroke();

            // Top-right
            ctx.beginPath();
            ctx.moveTo(x + w + len, y);
            ctx.lineTo(x + w, y);
            ctx.moveTo(x + w, y - len);
            ctx.lineTo(x + w, y);
            ctx.stroke();

            // Bottom-left
            ctx.beginPath();
            ctx.moveTo(x - len, y + h);
            ctx.lineTo(x, y + h);
            ctx.moveTo(x, y + h + len);
            ctx.lineTo(x, y + h);
            ctx.stroke();

            // Bottom-right
            ctx.beginPath();
            ctx.moveTo(x + w + len, y + h);
            ctx.lineTo(x + w, y + h);
            ctx.moveTo(x + w, y + h + len);
            ctx.lineTo(x + w, y + h);
            ctx.stroke();
        }
    };

    global.PrintSheetEngine = PrintSheetEngine;
})(typeof window !== 'undefined' ? window : this);
