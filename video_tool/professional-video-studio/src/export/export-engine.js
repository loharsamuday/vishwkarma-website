/**
 * Professional Video Studio - Master Export Coordinator & UI
 * Handles export presets, progress modal, cancellation, time estimation, and file download.
 */

import { state } from '../core/state-manager.js';
import { MediaRecorderExport } from './mediarecorder-export.js';
import { OfflineFrameExport } from './webcodecs-export.js';
import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';

export class ExportEngine {
    constructor(canvasRenderer) {
        this.renderer = canvasRenderer;
        this.recorder = new MediaRecorderExport();
        this.offlineExporter = new OfflineFrameExport();
        this.modalEl = null;
        this.isExporting = false;
        this.initModal();
    }

    initModal() {
        const modal = document.createElement('div');
        modal.id = 'studio-export-modal';
        modal.className = 'studio-modal-overlay';
        modal.style.display = 'none';

        modal.innerHTML = `
            <div class="studio-modal-box">
                <div class="modal-header">
                    <h3>🎬 Export Video</h3>
                    <button class="modal-close-btn" id="btn-export-close">✕</button>
                </div>

                <div class="modal-body" id="export-settings-body">
                    <div class="form-group">
                        <label>Resolution</label>
                        <select id="export-sel-resolution">
                            <option value="1080" selected>1080p (Full HD - High Quality)</option>
                            <option value="720">720p (HD - Standard Quality)</option>
                            <option value="480">480p (SD - Fast / Small File)</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Frame Rate (FPS)</label>
                        <select id="export-sel-fps">
                            <option value="30" selected>30 FPS (Standard Video)</option>
                            <option value="60">60 FPS (Ultra Smooth Motion)</option>
                            <option value="24">24 FPS (Cinematic Look)</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Format</label>
                        <select id="export-sel-format">
                            <option value="video/webm;codecs=vp9,opus">WebM (VP9 - Recommended)</option>
                            <option value="video/mp4;codecs=avc1">MP4 (H.264 - If browser supported)</option>
                        </select>
                    </div>

                    <div class="export-privacy-note">
                        <span class="lock-icon">🔒</span>
                        <span>100% Local Rendering. Your media never leaves your computer.</span>
                    </div>

                    <div class="modal-actions">
                        <button class="btn-secondary" id="btn-export-cancel-init">Cancel</button>
                        <button class="btn-primary" id="btn-export-start">Start Export</button>
                    </div>
                </div>

                <!-- PROGRESS VIEW -->
                <div class="modal-body" id="export-progress-body" style="display: none;">
                    <div class="export-progress-container">
                        <div class="progress-bar-outer">
                            <div class="progress-bar-inner" id="export-progress-bar"></div>
                        </div>
                        <div class="progress-stats">
                            <span id="export-percent-label">0%</span>
                            <span id="export-time-left">Estimating time...</span>
                        </div>
                        <p class="progress-hint" id="export-hint">Encoding video frames in browser...</p>
                    </div>

                    <div class="modal-actions">
                        <button class="btn-danger" id="btn-export-cancel-running">Cancel Export</button>
                    </div>
                </div>

                <!-- SUCCESS VIEW -->
                <div class="modal-body" id="export-success-body" style="display: none;">
                    <div class="export-success-banner">
                        <div class="success-icon">✓</div>
                        <h4>Video Export Complete!</h4>
                        <p id="export-file-details">File size: --</p>
                    </div>

                    <div class="modal-actions">
                        <button class="btn-secondary" id="btn-export-done">Done</button>
                        <button class="btn-primary" id="btn-export-download">Download Again</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.modalEl = modal;
        this.bindModalEvents();
    }

    bindModalEvents() {
        const closeBtn = this.modalEl.querySelector('#btn-export-close');
        const cancelInitBtn = this.modalEl.querySelector('#btn-export-cancel-init');
        const cancelRunBtn = this.modalEl.querySelector('#btn-export-cancel-running');
        const startBtn = this.modalEl.querySelector('#btn-export-start');
        const doneBtn = this.modalEl.querySelector('#btn-export-done');

        const closeModal = () => {
            if (this.isExporting) {
                if (!confirm('An export is currently in progress. Do you want to cancel it?')) {
                    return;
                }
                this.cancel();
            }
            this.modalEl.style.display = 'none';
        };

        closeBtn.onclick = closeModal;
        cancelInitBtn.onclick = closeModal;
        doneBtn.onclick = closeModal;

        cancelRunBtn.onclick = () => {
            this.cancel();
            closeModal();
        };

        startBtn.onclick = () => this.runExport();
    }

    open() {
        if (!state.project) return;
        this.modalEl.querySelector('#export-settings-body').style.display = 'block';
        this.modalEl.querySelector('#export-progress-body').style.display = 'none';
        this.modalEl.querySelector('#export-success-body').style.display = 'none';
        this.modalEl.style.display = 'flex';
    }

    cancel() {
        this.isExporting = false;
        state.isExporting = false;
        this.recorder.cancel();
        this.offlineExporter.cancel();
        audioEngine.pause();
        this.renderer.pauseVideoElements();
    }

    async runExport() {
        const project = state.project;
        if (!project) return;

        this.isExporting = true;
        state.isExporting = true;

        const resChoice = parseInt(this.modalEl.querySelector('#export-sel-resolution').value, 10);
        const fps = parseInt(this.modalEl.querySelector('#export-sel-fps').value, 10);
        const formatMime = this.modalEl.querySelector('#export-sel-format').value;

        // Switch to progress view
        this.modalEl.querySelector('#export-settings-body').style.display = 'none';
        this.modalEl.querySelector('#export-progress-body').style.display = 'block';

        const progressBar = this.modalEl.querySelector('#export-progress-bar');
        const percentLabel = this.modalEl.querySelector('#export-percent-label');
        const timeLeftLabel = this.modalEl.querySelector('#export-time-left');

        progressBar.style.width = '0%';
        percentLabel.textContent = '0%';
        timeLeftLabel.textContent = 'Initializing media streams...';

        const startTime = Date.now();
        const duration = project.duration;

        // Scale canvas dimensions if needed
        const baseWidth = project.width;
        const baseHeight = project.height;
        const scale = resChoice / (project.aspectRatio === '9:16' ? 1920 : 1080);
        const exportWidth = Math.round(baseWidth * scale);
        const exportHeight = Math.round(baseHeight * scale);

        // Prepare export canvas
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = exportWidth;
        exportCanvas.height = exportHeight;
        const exportCtx = exportCanvas.getContext('2d');

        // Start playback from 0
        state.setIsPlaying(false);
        state.setCurrentTime(0, 'export');
        await audioEngine.play(0);

        let lastBlob = null;

        try {
            await this.renderer.prepareFrame(0, true);
        } catch (error) {
            this.isExporting = false;
            state.isExporting = false;
            audioEngine.pause();
            this.renderer.pauseVideoElements();
            console.error('Could not prepare video frames for export:', error);
            alert(`Export failed: ${error.message || 'Video could not be prepared'}`);
            this.modalEl.style.display = 'none';
            return;
        }

        await this.recorder.startExport({
            canvas: exportCanvas,
            duration,
            fps,
            mimeType: formatMime,
            onProgress: () => {},
            onComplete: (blob, finalType) => {
                this.isExporting = false;
                state.isExporting = false;
                audioEngine.pause();
                this.renderer.pauseVideoElements();
                lastBlob = blob;

                // Download video file
                const ext = finalType.includes('mp4') ? 'mp4' : 'webm';
                const filename = `${project.title.toLowerCase().replace(/[^a-z0-9_-]/g, '_')}_${resChoice}p.${ext}`;
                Utils.downloadBlob(blob, filename);

                // Show success view
                this.modalEl.querySelector('#export-progress-body').style.display = 'none';
                this.modalEl.querySelector('#export-success-body').style.display = 'block';
                this.modalEl.querySelector('#export-file-details').textContent = 
                    `Size: ${Utils.formatBytes(blob.size)} | Format: ${ext.toUpperCase()} (${resChoice}p @ ${fps}fps)`;

                const downloadAgainBtn = this.modalEl.querySelector('#btn-export-download');
                downloadAgainBtn.onclick = () => Utils.downloadBlob(lastBlob, filename);
            },
            onError: (err) => {
                this.isExporting = false;
                state.isExporting = false;
                audioEngine.pause();
                this.renderer.pauseVideoElements();
                console.error('Export error:', err);
                alert(`Export failed: ${err.message || 'Unknown error'}`);
                this.modalEl.style.display = 'none';
            }
        });

        // Loop through the video duration and render each frame into exportCanvas
        const totalFrames = Math.ceil(duration * fps);
        const frameIntervalMs = 1000 / fps;

        for (let frame = 0; frame < totalFrames; frame++) {
            if (!this.isExporting) break;

            const curTime = frame / fps;
            state.setCurrentTime(curTime, 'export');

            try {
                await this.renderer.prepareFrame(curTime, true);
                this.renderer.renderFrame(curTime, exportCtx, true);
            } catch (error) {
                this.isExporting = false;
                state.isExporting = false;
                this.recorder.cancel();
                audioEngine.pause();
                this.renderer.pauseVideoElements();
                console.error('Could not render video frame:', error);
                alert(`Export failed: ${error.message || 'Video frame rendering failed'}`);
                this.modalEl.style.display = 'none';
                return;
            }

            // Progress stats
            const percent = Math.min(100, Math.round(((frame + 1) / totalFrames) * 100));
            progressBar.style.width = `${percent}%`;
            percentLabel.textContent = `${percent}%`;

            const elapsedSec = (Date.now() - startTime) / 1000;
            const framesRemaining = totalFrames - (frame + 1);
            const rate = (frame + 1) / elapsedSec;
            const estSecondsLeft = Math.ceil(framesRemaining / (rate || 1));
            timeLeftLabel.textContent = `Rendering frame ${frame + 1}/${totalFrames} (ETA: ${estSecondsLeft}s)`;

            await new Promise(r => setTimeout(r, frameIntervalMs));
        }

        // Stop recording after reaching duration
        if (this.isExporting) {
            this.recorder.stop();
        }
    }
}
