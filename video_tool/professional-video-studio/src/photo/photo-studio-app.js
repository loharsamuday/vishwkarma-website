/**
 * Master Photo Studio Orchestrator & Interactive Controller
 * Coordinates canvas rendering, interactive crop manipulation, sliders,
 * presets, before/after preview, binary-search compression, and multi-format export.
 */
(function(global) {
    'use strict';

    class PhotoStudioApp {
        constructor(config = {}) {
            this.activeTool = config.activeTool || 'passport-photo';
            this.currentImage = null;       // Loaded ImageProcessor data
            this.processedCanvas = null;    // Rendered output canvas
            this.originalCanvas = null;     // Clean copy of original
            this.currentPreset = null;      // PresetManager object

            // Crop state (normalized 0..1)
            this.crop = {
                x: 0.1,
                y: 0.05,
                width: 0.8,
                height: 0.9,
                lockAspect: true,
                aspectRatio: 35 / 45
            };

            // Transformation state
            this.transform = {
                rotation: 0,
                flipH: false,
                flipV: false,
                zoom: 1.0,
                brightness: 0,
                contrast: 0,
                sharpness: 0,
                saturation: 0,
                bgColor: '#ffffff',
                replaceBg: false,
                mode: 'crop' // 'crop', 'fit', 'fill', 'stretch', 'maintain'
            };

            // Export parameters
            this.exportParams = {
                width: 413,
                height: 531,
                unit: 'mm',
                widthVal: 35,
                heightVal: 45,
                dpi: 300,
                format: 'image/jpeg',
                quality: 0.92,
                targetKb: 0,
                maxKb: 0,
                minKb: 0,
                stampName: '',
                stampDate: ''
            };

            // View state
            this.showBefore = false;
            this.isDraggingCrop = false;
            this.dragHandle = null;
            this.dragStart = { x: 0, y: 0 };
            this.cropStart = null;

            // DOM elements
            this.dom = {};

            this.init();
        }

        init() {
            // Check query parameter for active tool override
            const urlParams = new URLSearchParams(window.location.search);
            const toolParam = urlParams.get('tool');
            if (toolParam) {
                this.activeTool = toolParam;
            }

            this.cacheDom();
            this.setupToolSidebar();
            this.applyToolPreset(this.activeTool);
            this.bindEvents();
        }

        cacheDom() {
            this.dom.dropzone = document.getElementById('photo-dropzone');
            this.dom.fileInput = document.getElementById('photo-file-input');
            this.dom.viewport = document.getElementById('photo-viewport');
            this.dom.canvasWrapper = document.getElementById('canvas-wrapper');
            this.dom.previewCanvas = document.getElementById('photo-preview-canvas');
            this.dom.cropOverlay = document.getElementById('crop-overlay');

            // Inspector fields
            this.dom.origDim = document.getElementById('orig-dimensions');
            this.dom.origSize = document.getElementById('orig-filesize');
            this.dom.finalDim = document.getElementById('final-dimensions');
            this.dom.finalSize = document.getElementById('final-filesize');
            this.dom.reductionBadge = document.getElementById('reduction-badge');
            this.dom.dpiBadge = document.getElementById('dpi-badge');

            // Controls
            this.dom.widthInput = document.getElementById('ctrl-width');
            this.dom.heightInput = document.getElementById('ctrl-height');
            this.dom.unitSelect = document.getElementById('ctrl-unit');
            this.dom.dpiSelect = document.getElementById('ctrl-dpi');
            this.dom.qualitySlider = document.getElementById('ctrl-quality');
            this.dom.qualityVal = document.getElementById('ctrl-quality-val');
            this.dom.targetKbInput = document.getElementById('ctrl-target-kb');
            this.dom.formatSelect = document.getElementById('ctrl-format');

            // Buttons
            this.dom.btnDownload = document.getElementById('btn-download-image');
            this.dom.btnDownloadJpg = document.getElementById('btn-download-jpg');
            this.dom.btnDownloadPng = document.getElementById('btn-download-png');
            this.dom.btnDownloadWebp = document.getElementById('btn-download-webp');
            this.dom.btnPrint = document.getElementById('btn-print-direct');
            this.dom.btnMakeSheet = document.getElementById('btn-make-4x6-sheet');
            this.dom.btnRotateLeft = document.getElementById('btn-rotate-left');
            this.dom.btnRotateRight = document.getElementById('btn-rotate-right');
            this.dom.btnFlipH = document.getElementById('btn-flip-h');
            this.dom.btnFlipV = document.getElementById('btn-flip-v');
            this.dom.btnBeforeAfter = document.getElementById('btn-before-after');
            this.dom.btnReset = document.getElementById('btn-reset-photo');
        }

        setupToolSidebar() {
            const sidebarLinks = document.querySelectorAll('.photo-nav-item');
            sidebarLinks.forEach(link => {
                const tool = link.getAttribute('data-tool');
                if (tool === this.activeTool) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        }

        /**
         * Apply configuration according to tool / preset
         */
        applyToolPreset(toolId) {
            let preset = PresetManager.getPresetById(toolId);
            if (!preset) {
                // Default fallback
                preset = PresetManager.PASSPORTS[0];
            }
            this.currentPreset = preset;

            // Configure dimensions
            if (preset.widthMm && preset.heightMm) {
                this.exportParams.unit = 'mm';
                this.exportParams.widthVal = preset.widthMm;
                this.exportParams.heightVal = preset.heightMm;
                this.exportParams.dpi = preset.defaultDpi || 300;
                this.exportParams.width = PresetManager.toPixels(preset.widthMm, 'mm', this.exportParams.dpi);
                this.exportParams.height = PresetManager.toPixels(preset.heightMm, 'mm', this.exportParams.dpi);
                this.crop.aspectRatio = preset.widthMm / preset.heightMm;
            } else if (preset.widthCm && preset.heightCm) {
                this.exportParams.unit = 'cm';
                this.exportParams.widthVal = preset.widthCm;
                this.exportParams.heightVal = preset.heightCm;
                this.exportParams.dpi = preset.defaultDpi || 300;
                this.exportParams.width = PresetManager.toPixels(preset.widthCm, 'cm', this.exportParams.dpi);
                this.exportParams.height = PresetManager.toPixels(preset.heightCm, 'cm', this.exportParams.dpi);
                this.crop.aspectRatio = preset.widthCm / preset.heightCm;
            } else if (preset.widthIn && preset.heightIn) {
                this.exportParams.unit = 'in';
                this.exportParams.widthVal = preset.widthIn;
                this.exportParams.heightVal = preset.heightIn;
                this.exportParams.dpi = preset.defaultDpi || 300;
                this.exportParams.width = PresetManager.toPixels(preset.widthIn, 'in', this.exportParams.dpi);
                this.exportParams.height = PresetManager.toPixels(preset.heightIn, 'in', this.exportParams.dpi);
                this.crop.aspectRatio = preset.widthIn / preset.heightIn;
            } else if (preset.widthPx && preset.heightPx) {
                this.exportParams.unit = 'px';
                this.exportParams.widthVal = preset.widthPx;
                this.exportParams.heightVal = preset.heightPx;
                this.exportParams.dpi = preset.defaultDpi || 300;
                this.exportParams.width = preset.widthPx;
                this.exportParams.height = preset.heightPx;
                this.crop.aspectRatio = preset.widthPx / preset.heightPx;
            }

            if (preset.maxKb) {
                this.exportParams.maxKb = preset.maxKb;
                this.exportParams.targetKb = preset.maxKb;
            }

            if (preset.bgColor) {
                this.transform.bgColor = preset.bgColor;
            }

            this.updateControlInputs();
            if (this.currentImage) {
                this.centerCrop();
                this.render();
            }
        }

        updateControlInputs() {
            if (this.dom.widthInput) this.dom.widthInput.value = this.exportParams.widthVal;
            if (this.dom.heightInput) this.dom.heightInput.value = this.exportParams.heightVal;
            if (this.dom.unitSelect) this.dom.unitSelect.value = this.exportParams.unit;
            if (this.dom.dpiSelect) this.dom.dpiSelect.value = this.exportParams.dpi;
            if (this.dom.targetKbInput && this.exportParams.targetKb) {
                this.dom.targetKbInput.value = this.exportParams.targetKb;
            }
        }

        bindEvents() {
            // Drag and drop upload
            if (this.dom.dropzone) {
                this.dom.dropzone.addEventListener('click', () => {
                    if (this.dom.fileInput) this.dom.fileInput.click();
                });

                this.dom.dropzone.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    this.dom.dropzone.classList.add('drag-over');
                });

                this.dom.dropzone.addEventListener('dragleave', () => {
                    this.dom.dropzone.classList.remove('drag-over');
                });

                this.dom.dropzone.addEventListener('drop', (e) => {
                    e.preventDefault();
                    this.dom.dropzone.classList.remove('drag-over');
                    if (e.dataTransfer.files && e.dataTransfer.files.length) {
                        this.handleFileUpload(e.dataTransfer.files[0]);
                    }
                });
            }

            if (this.dom.fileInput) {
                this.dom.fileInput.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files.length) {
                        this.handleFileUpload(e.target.files[0]);
                    }
                });
            }

            // Interactive crop overlay drag & handles
            if (this.dom.cropOverlay) {
                this.bindCropEvents();
            }

            // Toolbar rotation & flips
            if (this.dom.btnRotateLeft) {
                this.dom.btnRotateLeft.addEventListener('click', () => {
                    this.transform.rotation = (this.transform.rotation - 90 + 360) % 360;
                    this.render();
                });
            }

            if (this.dom.btnRotateRight) {
                this.dom.btnRotateRight.addEventListener('click', () => {
                    this.transform.rotation = (this.transform.rotation + 90) % 360;
                    this.render();
                });
            }

            if (this.dom.btnFlipH) {
                this.dom.btnFlipH.addEventListener('click', () => {
                    this.transform.flipH = !this.transform.flipH;
                    this.render();
                });
            }

            if (this.dom.btnFlipV) {
                this.dom.btnFlipV.addEventListener('click', () => {
                    this.transform.flipV = !this.transform.flipV;
                    this.render();
                });
            }

            if (this.dom.btnBeforeAfter) {
                this.dom.btnBeforeAfter.addEventListener('mousedown', () => {
                    this.showBefore = true;
                    this.render();
                });
                window.addEventListener('mouseup', () => {
                    if (this.showBefore) {
                        this.showBefore = false;
                        this.render();
                    }
                });
            }

            if (this.dom.btnReset) {
                this.dom.btnReset.addEventListener('click', () => {
                    this.resetSettings();
                });
            }

            // Quality slider
            if (this.dom.qualitySlider) {
                this.dom.qualitySlider.addEventListener('input', (e) => {
                    this.exportParams.quality = Number(e.target.value) / 100;
                    if (this.dom.qualityVal) this.dom.qualityVal.textContent = `${e.target.value}%`;
                    this.render();
                });
            }

            // Dimension input changes
            if (this.dom.widthInput) {
                this.dom.widthInput.addEventListener('change', () => this.handleDimensionChange('width'));
            }
            if (this.dom.heightInput) {
                this.dom.heightInput.addEventListener('change', () => this.handleDimensionChange('height'));
            }
            if (this.dom.unitSelect) {
                this.dom.unitSelect.addEventListener('change', () => this.handleUnitChange());
            }
            if (this.dom.dpiSelect) {
                this.dom.dpiSelect.addEventListener('change', () => {
                    this.exportParams.dpi = Number(this.dom.dpiSelect.value);
                    this.recalculatePixels();
                    this.render();
                });
            }

            // Format dropdown
            if (this.dom.formatSelect) {
                this.dom.formatSelect.addEventListener('change', (e) => {
                    this.exportParams.format = e.target.value;
                    this.render();
                });
            }

            // Target KB
            if (this.dom.targetKbInput) {
                this.dom.targetKbInput.addEventListener('change', (e) => {
                    this.exportParams.targetKb = Number(e.target.value) || 0;
                    this.render();
                });
            }

            // Export buttons
            if (this.dom.btnDownload) {
                this.dom.btnDownload.addEventListener('click', () => this.downloadCurrent());
            }
            if (this.dom.btnDownloadJpg) {
                this.dom.btnDownloadJpg.addEventListener('click', () => this.downloadAsFormat('image/jpeg', 'jpg'));
            }
            if (this.dom.btnDownloadPng) {
                this.dom.btnDownloadPng.addEventListener('click', () => this.downloadAsFormat('image/png', 'png'));
            }
            if (this.dom.btnDownloadWebp) {
                this.dom.btnDownloadWebp.addEventListener('click', () => this.downloadAsFormat('image/webp', 'webp'));
            }
            if (this.dom.btnPrint) {
                this.dom.btnPrint.addEventListener('click', () => window.print());
            }
            if (this.dom.btnMakeSheet) {
                this.dom.btnMakeSheet.addEventListener('click', () => {
                    window.location.href = `print-sheet-4x6.html`;
                });
            }
        }

        async handleFileUpload(file) {
            try {
                if (window.Utils) window.Utils.showToast('Loading photo...', 'info');
                const loaded = await ImageProcessor.loadImage(file);
                this.currentImage = loaded;

                if (this.dom.dropzone) this.dom.dropzone.style.display = 'none';
                if (this.dom.canvasWrapper) this.dom.canvasWrapper.style.display = 'block';

                this.centerCrop();
                this.render();
                if (window.Utils) window.Utils.showToast(`Loaded ${loaded.name} (${loaded.width}x${loaded.height})`, 'success');
            } catch (err) {
                if (window.Utils) window.Utils.showToast(`Upload failed: ${err.message}`, 'error');
            }
        }

        centerCrop() {
            if (!this.currentImage) return;

            const imgRatio = this.currentImage.width / this.currentImage.height;
            const targetRatio = this.crop.aspectRatio || (35 / 45);

            let cw, ch;
            if (imgRatio > targetRatio) {
                // Image is wider than crop box
                ch = 0.85;
                cw = (ch * targetRatio) / imgRatio;
            } else {
                // Image is taller than crop box
                cw = 0.85;
                ch = (cw / targetRatio) * imgRatio;
            }

            this.crop.width = Math.min(0.95, cw);
            this.crop.height = Math.min(0.95, ch);
            this.crop.x = (1.0 - this.crop.width) / 2;
            this.crop.y = (1.0 - this.crop.height) / 2;
        }

        bindCropEvents() {
            const overlay = this.dom.cropOverlay;

            const onPointerDown = (e) => {
                const target = e.target;
                const rect = overlay.getBoundingClientRect();
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;

                if (target.classList.contains('crop-handle')) {
                    this.dragHandle = target.getAttribute('data-handle');
                    this.isDraggingCrop = true;
                } else if (target === overlay || overlay.contains(target)) {
                    this.dragHandle = 'move';
                    this.isDraggingCrop = true;
                }

                if (this.isDraggingCrop) {
                    e.preventDefault();
                    this.dragStart = { x: clientX, y: clientY };
                    this.cropStart = { ...this.crop };
                }
            };

            const onPointerMove = (e) => {
                if (!this.isDraggingCrop) return;
                e.preventDefault();

                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;

                const wrapperRect = this.dom.canvasWrapper.getBoundingClientRect();
                const dx = (clientX - this.dragStart.x) / wrapperRect.width;
                const dy = (clientY - this.dragStart.y) / wrapperRect.height;

                if (this.dragHandle === 'move') {
                    this.crop.x = Math.max(0, Math.min(1 - this.crop.width, this.cropStart.x + dx));
                    this.crop.y = Math.max(0, Math.min(1 - this.crop.height, this.cropStart.y + dy));
                } else if (this.dragHandle) {
                    this.handleResizeHandleDrag(this.dragHandle, dx, dy);
                }

                this.updateCropOverlayDom();
                this.render();
            };

            const onPointerUp = () => {
                this.isDraggingCrop = false;
                this.dragHandle = null;
            };

            overlay.addEventListener('mousedown', onPointerDown);
            overlay.addEventListener('touchstart', onPointerDown, { passive: false });

            window.addEventListener('mousemove', onPointerMove);
            window.addEventListener('touchmove', onPointerMove, { passive: false });

            window.addEventListener('mouseup', onPointerUp);
            window.addEventListener('touchend', onPointerUp);
        }

        handleResizeHandleDrag(handle, dx, dy) {
            const s = this.cropStart;
            let newX = s.x;
            let newY = s.y;
            let newW = s.width;
            let newH = s.height;

            const ratio = this.crop.lockAspect ? this.crop.aspectRatio : null;

            if (handle.includes('e')) newW = Math.max(0.1, Math.min(1 - s.x, s.width + dx));
            if (handle.includes('s')) newH = Math.max(0.1, Math.min(1 - s.y, s.height + dy));
            if (handle.includes('w')) {
                const maxDx = s.width - 0.1;
                const clampedDx = Math.max(-s.x, Math.min(maxDx, dx));
                newX = s.x + clampedDx;
                newW = s.width - clampedDx;
            }
            if (handle.includes('n')) {
                const maxDy = s.height - 0.1;
                const clampedDy = Math.max(-s.y, Math.min(maxDy, dy));
                newY = s.y + clampedDy;
                newH = s.height - clampedDy;
            }

            if (ratio && this.currentImage) {
                const imgRatio = this.currentImage.width / this.currentImage.height;
                newH = (newW / ratio) * imgRatio;
            }

            this.crop.x = Math.max(0, newX);
            this.crop.y = Math.max(0, newY);
            this.crop.width = Math.min(1 - this.crop.x, newW);
            this.crop.height = Math.min(1 - this.crop.y, newH);
        }

        updateCropOverlayDom() {
            if (!this.dom.cropOverlay) return;
            const overlay = this.dom.cropOverlay;
            overlay.style.left = `${this.crop.x * 100}%`;
            overlay.style.top = `${this.crop.y * 100}%`;
            overlay.style.width = `${this.crop.width * 100}%`;
            overlay.style.height = `${this.crop.height * 100}%`;
        }

        handleDimensionChange(changedField) {
            const unit = this.exportParams.unit;
            const dpi = this.exportParams.dpi;

            if (changedField === 'width') {
                this.exportParams.widthVal = Number(this.dom.widthInput.value) || 1;
                if (this.crop.lockAspect && this.crop.aspectRatio) {
                    this.exportParams.heightVal = Number((this.exportParams.widthVal / this.crop.aspectRatio).toFixed(1));
                    if (this.dom.heightInput) this.dom.heightInput.value = this.exportParams.heightVal;
                }
            } else if (changedField === 'height') {
                this.exportParams.heightVal = Number(this.dom.heightInput.value) || 1;
                if (this.crop.lockAspect && this.crop.aspectRatio) {
                    this.exportParams.widthVal = Number((this.exportParams.heightVal * this.crop.aspectRatio).toFixed(1));
                    if (this.dom.widthInput) this.dom.widthInput.value = this.exportParams.widthVal;
                }
            }

            this.recalculatePixels();
            this.render();
        }

        handleUnitChange() {
            const oldUnit = this.exportParams.unit;
            const newUnit = this.dom.unitSelect.value;
            this.exportParams.unit = newUnit;

            // Convert widthVal and heightVal to new unit
            const pxW = this.exportParams.width;
            const pxH = this.exportParams.height;
            this.exportParams.widthVal = PresetManager.fromPixels(pxW, newUnit, this.exportParams.dpi);
            this.exportParams.heightVal = PresetManager.fromPixels(pxH, newUnit, this.exportParams.dpi);

            this.updateControlInputs();
        }

        recalculatePixels() {
            this.exportParams.width = PresetManager.toPixels(this.exportParams.widthVal, this.exportParams.unit, this.exportParams.dpi);
            this.exportParams.height = PresetManager.toPixels(this.exportParams.heightVal, this.exportParams.unit, this.exportParams.dpi);
        }

        resetSettings() {
            this.transform.rotation = 0;
            this.transform.flipH = false;
            this.transform.flipV = false;
            this.transform.brightness = 0;
            this.transform.contrast = 0;
            this.transform.sharpness = 0;
            this.transform.saturation = 0;
            this.centerCrop();
            this.render();
            if (window.Utils) window.Utils.showToast('Reset all adjustments', 'info');
        }

        /**
         * Render the processed canvas and update inspector
         */
        async render() {
            if (!this.currentImage) return;

            const canvas = this.dom.previewCanvas;
            if (!canvas) return;

            // Update crop box overlay positioning
            this.updateCropOverlayDom();

            // If user is holding Before button, render raw original
            if (this.showBefore) {
                canvas.width = this.currentImage.width;
                canvas.height = this.currentImage.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(this.currentImage.img, 0, 0);
                return;
            }

            // Render via ImageProcessor
            const rendered = ImageProcessor.render(this.currentImage.img, {
                crop: this.crop,
                targetWidth: this.exportParams.width,
                targetHeight: this.exportParams.height,
                rotation: this.transform.rotation,
                flipH: this.transform.flipH,
                flipV: this.transform.flipV,
                brightness: this.transform.brightness,
                contrast: this.transform.contrast,
                sharpness: this.transform.sharpness,
                saturation: this.transform.saturation,
                bgColor: this.transform.bgColor,
                mode: this.transform.mode,
                stamp: {
                    name: this.exportParams.stampName,
                    date: this.exportParams.stampDate
                }
            });

            this.processedCanvas = rendered;

            // Draw to viewport preview canvas
            canvas.width = rendered.width;
            canvas.height = rendered.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(rendered, 0, 0);

            // Compute export compression and inspector metadata
            await this.updateInspector(rendered);
        }

        async updateInspector(canvas) {
            if (!this.currentImage || !canvas) return;

            // Original dimensions
            if (this.dom.origDim) {
                this.dom.origDim.textContent = `${this.currentImage.width} × ${this.currentImage.height} px`;
            }
            if (this.dom.origSize) {
                this.dom.origSize.textContent = window.Utils ? window.Utils.formatBytes(this.currentImage.sizeBytes) : `${Math.round(this.currentImage.sizeBytes / 1024)} KB`;
            }

            // Target dimensions
            if (this.dom.finalDim) {
                this.dom.finalDim.textContent = `${canvas.width} × ${canvas.height} px (${this.exportParams.widthVal} × ${this.exportParams.heightVal} ${this.exportParams.unit})`;
            }

            if (this.dom.dpiBadge) {
                this.dom.dpiBadge.textContent = `${this.exportParams.dpi} DPI`;
            }

            // Calculate output compression
            let compressResult;
            if (this.exportParams.targetKb > 0) {
                compressResult = await ImageCompressor.compress(canvas, {
                    targetKb: this.exportParams.targetKb,
                    mimeType: this.exportParams.format
                });
            } else {
                compressResult = await ImageCompressor.compress(canvas, {
                    fixedQuality: this.exportParams.quality,
                    mimeType: this.exportParams.format
                });
            }

            if (this.dom.finalSize && compressResult) {
                this.dom.finalSize.textContent = `${compressResult.sizeKb} KB`;
            }

            if (this.dom.reductionBadge && compressResult) {
                const origKb = this.currentImage.sizeBytes / 1024;
                if (origKb > 0) {
                    const diff = Math.round(((origKb - compressResult.sizeKb) / origKb) * 100);
                    if (diff > 0) {
                        this.dom.reductionBadge.textContent = `-${diff}% Size`;
                        this.dom.reductionBadge.style.display = 'inline-flex';
                    } else {
                        this.dom.reductionBadge.style.display = 'none';
                    }
                }
            }

            this.latestBlob = compressResult ? compressResult.blob : null;
        }

        async downloadCurrent() {
            if (!this.latestBlob && this.processedCanvas) {
                this.latestBlob = await ImageProcessor.exportToBlob(
                    this.processedCanvas,
                    this.exportParams.format,
                    this.exportParams.quality,
                    this.exportParams.dpi
                );
            }

            if (!this.latestBlob) {
                if (window.Utils) window.Utils.showToast('Please upload an image first.', 'warning');
                return;
            }

            const ext = this.exportParams.format.split('/')[1] === 'jpeg' ? 'jpg' : this.exportParams.format.split('/')[1];
            const filename = ImageProcessor.getExportFilename(
                this.currentImage.name,
                this.activeTool,
                this.exportParams.widthVal,
                this.exportParams.heightVal,
                this.exportParams.unit,
                ext
            );

            if (window.Utils) {
                window.Utils.downloadBlob(this.latestBlob, filename);
                window.Utils.showToast(`Downloaded ${filename}`, 'success');
            }
        }

        async downloadAsFormat(mimeType, ext) {
            if (!this.processedCanvas) {
                if (window.Utils) window.Utils.showToast('Please upload an image first.', 'warning');
                return;
            }

            const blob = await ImageProcessor.exportToBlob(
                this.processedCanvas,
                mimeType,
                this.exportParams.quality,
                this.exportParams.dpi
            );

            if (blob && window.Utils) {
                const filename = ImageProcessor.getExportFilename(
                    this.currentImage.name,
                    this.activeTool,
                    this.exportParams.widthVal,
                    this.exportParams.heightVal,
                    this.exportParams.unit,
                    ext
                );
                window.Utils.downloadBlob(blob, filename);
                window.Utils.showToast(`Downloaded ${filename}`, 'success');
            }
        }
    }

    global.PhotoStudioApp = PhotoStudioApp;
})(typeof window !== 'undefined' ? window : this);
