/**
 * Professional Video Studio - Left Sidebar Media Library & Asset Manager
 * Handles local file uploads, drag & drop, stock library, typography, audio, visualizers, timers, and particle FX.
 */

import { db } from '../storage/indexeddb.js';
import { projectManager } from '../core/project-manager.js';
import { state } from '../core/state-manager.js';
import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';

const MAX_VIDEO_SIZE = 1024 * 1024 * 1024;
const MAX_DATA_URL_SIZE = 100 * 1024 * 1024;

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

export class MediaLibrary {
    constructor(containerElement) {
        this.container = containerElement;
        this.activeTab = 'media';
        this.initDOM();
        this.initTabs();
        this.loadUploadedAssets();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="mobile-sheet-header">
                <div class="mobile-sheet-handle"></div>
                <span class="mobile-sheet-title">Studio Library</span>
                <button type="button" class="mobile-sheet-close" id="btn-close-media-sheet" title="Close Sheet">&times;</button>
            </div>

            <div class="sidebar-tab-buttons">
                <button class="sidebar-tab-btn active" data-tab="media" title="Uploads">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <span>Media</span>
                </button>
                <button class="sidebar-tab-btn" data-tab="fx" title="Effects & Visualizers">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/></svg>
                    <span>FX & Viz</span>
                </button>
                <button class="sidebar-tab-btn" data-tab="stock" title="Sample Assets">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <span>Stock</span>
                </button>
                <button class="sidebar-tab-btn" data-tab="text" title="Text & Hindi Fonts">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
                    <span>Text</span>
                </button>
                <button class="sidebar-tab-btn" data-tab="audio" title="Music & Audio">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                    <span>Audio</span>
                </button>
                <button class="sidebar-tab-btn" data-tab="shapes" title="Shapes & Stickers">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    <span>Shapes</span>
                </button>
                <button class="sidebar-tab-btn" data-tab="bg" title="Backgrounds">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                    <span>BG</span>
                </button>
            </div>

            <div class="sidebar-tab-content" id="sidebar-tab-content">
            </div>
        `;
    }

    initTabs() {
        const buttons = this.container.querySelectorAll('.sidebar-tab-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeTab = btn.dataset.tab;
                this.renderTabContent(this.activeTab);
            });
        });

        this.renderTabContent('media');

        const closeBtn = this.container.querySelector('#btn-close-media-sheet');
        if (closeBtn) closeBtn.onclick = () => window.dispatchEvent(new CustomEvent('studio:close-sheets'));
    }

    renderTabContent(tab) {
        const contentEl = this.container.querySelector('#sidebar-tab-content');
        if (!contentEl) return;

        switch (tab) {
            case 'media':
                this.renderMediaTab(contentEl);
                break;
            case 'fx':
                this.renderFXTab(contentEl);
                break;
            case 'stock':
                this.renderStockTab(contentEl);
                break;
            case 'text':
                this.renderTextTab(contentEl);
                break;
            case 'audio':
                this.renderAudioTab(contentEl);
                break;
            case 'shapes':
                this.renderShapesTab(contentEl);
                break;
            case 'bg':
                this.renderBgTab(contentEl);
                break;
        }
    }

    // ==================== 1. MEDIA TAB ====================
    renderMediaTab(container) {
        container.innerHTML = `
            <div class="tab-pane">
                <div class="mobile-media-actions-row">
                    <label class="btn-secondary btn-sm" style="display:flex; align-items:center; justify-content:center; gap:6px; cursor:pointer;" title="Camera Capture (Photo/Video)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        <span>📸 Camera Take</span>
                        <input type="file" id="camera-file-input" accept="image/*,video/*" capture="environment" style="display:none;" />
                    </label>
                    <button type="button" class="btn-secondary btn-sm" id="btn-open-voiceover-modal" style="display:flex; align-items:center; justify-content:center; gap:6px;" title="Record Voiceover">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
                        <span>🎙️ Voiceover</span>
                    </button>
                </div>
                <div class="upload-dropzone" id="media-dropzone">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <h4>Upload Images, Audio or Videos</h4>
                    <p>Drag files here or click to browse (100% Local)</p>
                    <input type="file" id="media-file-input" multiple accept="image/*,audio/*,video/*" style="display:none;" />
                </div>
                <div class="media-grid-header">
                    <h4>Your Uploaded Files</h4>
                </div>
                <div class="media-grid" id="uploaded-media-grid">
                    <div class="loading-spinner">Loading assets...</div>
                </div>
            </div>
        `;

        const dropzone = container.querySelector('#media-dropzone');
        const fileInput = container.querySelector('#media-file-input');
        const cameraInput = container.querySelector('#camera-file-input');
        const btnVoiceover = container.querySelector('#btn-open-voiceover-modal');

        dropzone.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));
        if (cameraInput) {
            cameraInput.addEventListener('change', (e) => this.handleFiles(e.target.files));
        }
        if (btnVoiceover) {
            btnVoiceover.addEventListener('click', () => {
                window.dispatchEvent(new CustomEvent('studio:open-voiceover'));
            });
        }

        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('drag-active');
        });
        dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-active'));
        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('drag-active');
            if (e.dataTransfer.files.length) {
                this.handleFiles(e.dataTransfer.files);
            }
        });

        this.loadUploadedAssets();
    }

    async handleFiles(files) {
        let importedCount = 0;
        for (const file of Array.from(files)) {
            try {
                const assetId = Utils.generateId('asset');
                const isImage = file.type.startsWith('image/');
                const isAudio = file.type.startsWith('audio/');
                const isVideo = file.type.startsWith('video/');

                if (!isImage && !isAudio && !isVideo) {
                    Utils.showToast(`Unsupported media type: ${file.name}`, 'warning');
                    continue;
                }

                if (isVideo && file.size > MAX_VIDEO_SIZE) {
                    Utils.showToast(`${file.name} exceeds the 1 GB video limit`, 'error');
                    continue;
                }

                if (isVideo && navigator.storage && navigator.storage.estimate) {
                    const storage = await navigator.storage.estimate();
                    const available = (storage.quota || 0) - (storage.usage || 0);
                    if (available > 0 && file.size > available) {
                        Utils.showToast(`Not enough browser storage for ${file.name}`, 'error');
                        continue;
                    }
                }

                if (!isVideo && file.size > MAX_DATA_URL_SIZE) {
                    Utils.showToast(`${file.name} exceeds the 100 MB image/audio limit`, 'error');
                    continue;
                }

                const assetType = isImage ? 'image' : (isAudio ? 'audio' : 'video');
                const asset = {
                    id: assetId,
                    name: file.name,
                    type: assetType,
                    mimeType: file.type,
                    size: file.size,
                    createdAt: Date.now()
                };

                if (isVideo) {
                    asset.blob = file;
                    Object.assign(asset, await this.readVideoMetadata(file));
                } else {
                    asset.src = await Utils.fileToDataUrl(file);
                    asset.thumbnail = isImage ? asset.src : '';
                }

                await db.saveAsset(asset);
                importedCount++;
            } catch (err) {
                console.error('File import error:', err);
                Utils.showToast(`Failed to load ${file.name}`, 'error');
            }
        }
        if (importedCount > 0) {
            Utils.showToast(`${importedCount} file${importedCount === 1 ? '' : 's'} added to local library`, 'success');
        }
        this.loadUploadedAssets();
    }

    readVideoMetadata(file) {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            const objectUrl = URL.createObjectURL(file);
            let finished = false;
            let thumbnailTimer = null;
            video.preload = 'metadata';
            video.muted = true;
            video.playsInline = true;

            const cleanup = () => {
                if (thumbnailTimer) clearTimeout(thumbnailTimer);
                video.removeAttribute('src');
                video.load();
                URL.revokeObjectURL(objectUrl);
            };

            video.onerror = () => {
                if (finished) return;
                finished = true;
                cleanup();
                reject(new Error(`Unable to read video metadata: ${file.name}`));
            };

            video.onloadedmetadata = () => {
                if (!Number.isFinite(video.duration) || video.duration <= 0 || !video.videoWidth || !video.videoHeight) {
                    video.onerror();
                    return;
                }

                const metadata = {
                    duration: video.duration,
                    width: video.videoWidth,
                    height: video.videoHeight,
                    thumbnail: ''
                };

                const saveThumbnail = () => {
                    if (finished) return;
                    finished = true;
                    try {
                        const canvas = document.createElement('canvas');
                        canvas.width = 320;
                        canvas.height = 180;
                        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
                        metadata.thumbnail = canvas.toDataURL('image/jpeg', 0.75);
                    } catch (error) {
                        console.warn('Could not generate video thumbnail:', error);
                    }
                    cleanup();
                    resolve(metadata);
                };

                if (video.duration > 0.5) {
                    video.onseeked = saveThumbnail;
                    thumbnailTimer = setTimeout(saveThumbnail, 2000);
                    try {
                        video.currentTime = Math.min(0.5, video.duration / 2);
                    } catch (error) {
                        saveThumbnail();
                    }
                } else {
                    saveThumbnail();
                }
            };

            video.src = objectUrl;
        });
    }

    async loadUploadedAssets() {
        const grid = this.container.querySelector('#uploaded-media-grid');
        if (!grid) return;

        const assets = await db.getAllAssets();
        if (assets.length === 0) {
            grid.innerHTML = '<div class="no-assets">No files uploaded yet. Drag and drop photos or audio above!</div>';
            return;
        }

        grid.innerHTML = assets.map(a => `
            <div class="asset-card" data-asset-id="${escapeHtml(a.id)}" draggable="true">
                ${a.type === 'image' ? `<img src="${escapeHtml(a.src)}" alt="${escapeHtml(a.name)}" />` : ''}
                ${a.type === 'audio' ? `<div class="audio-asset-icon">🎵</div>` : ''}
                ${a.type === 'video' ? (a.thumbnail ? `<img src="${escapeHtml(a.thumbnail)}" alt="${escapeHtml(a.name)}" />` : `<div class="video-asset-icon">🎥</div>`) : ''}
                <span class="asset-card-title" title="${escapeHtml(a.name)}">${escapeHtml(a.name)}</span>
                <small class="asset-card-meta">${Utils.formatBytes(a.size || 0)}${a.type === 'video' && a.duration ? ` · ${Utils.formatTime(a.duration)}` : ''}${a.type === 'video' && a.width && a.height ? ` · ${a.width}×${a.height}` : ''}</small>
                <button class="asset-del-btn" title="Delete">✕</button>
            </div>
        `).join('');

        grid.querySelectorAll('.asset-card').forEach(card => {
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('application/x-studio-asset', card.dataset.assetId);
                e.dataTransfer.effectAllowed = 'copy';
            });
            card.addEventListener('click', async (e) => {
                if (e.target.classList.contains('asset-del-btn')) {
                    e.stopPropagation();
                    try {
                        const assetId = card.dataset.assetId;
                        const projects = await db.getAllProjects();
                        const isUsedInCurrentProject = state.project && state.project.clips.some(clip => clip.assetId === assetId);
                        const isUsedInSavedProject = projects.some(project =>
                            project.clips && project.clips.some(clip => clip.assetId === assetId)
                        );
                        if (isUsedInCurrentProject || isUsedInSavedProject) {
                            Utils.showToast('Remove this media from its project before deleting it', 'warning');
                            return;
                        }
                        await db.deleteAsset(assetId);
                        await this.loadUploadedAssets();
                    } catch (error) {
                        console.error('Media deletion failed:', error);
                        Utils.showToast('Could not delete this media file', 'error');
                    }
                    return;
                }

                const asset = await db.getAsset(card.dataset.assetId);
                if (asset) {
                    this.addAssetToProject(asset);
                }
            });
        });
    }

    addAssetToProject(asset, startTime = state.currentTime, trackId = null) {
        if (asset.type === 'image') {
            projectManager.addClip({
                type: 'image',
                name: asset.name,
                src: asset.src,
                thumbnail: asset.src,
                duration: 3.0,
                startTime,
                trackId: trackId || 'track_video_1',
                animation: { in: 'fade', camera: 'kenburns' }
            });
            Utils.showToast(`Added ${asset.name} to timeline`, 'success');
        } else if (asset.type === 'video') {
            if (!asset.blob && !asset.src) {
                Utils.showToast(`${asset.name} is missing its video data`, 'error');
                return;
            }
            const duration = Number.isFinite(asset.duration) && asset.duration > 0 ? asset.duration : 10;
            projectManager.addClip({
                type: 'video',
                name: asset.name,
                assetId: asset.id,
                src: asset.src || '',
                thumbnail: asset.thumbnail || '',
                sourceDuration: duration,
                sourceStart: 0,
                playbackRate: 1,
                duration,
                startTime,
                trackId: trackId || 'track_video_1'
            });
            Utils.showToast(`Added video: ${asset.name}`, 'success');
        } else if (asset.type === 'audio') {
            audioEngine.decodeAudio(asset.src, asset.src);
            projectManager.addClip({
                type: 'audio',
                name: asset.name,
                src: asset.src,
                duration: 10.0,
                startTime,
                trackId: trackId || 'track_audio_1'
            });
            Utils.showToast(`Added audio track: ${asset.name}`, 'success');
        }
    }

    // ==================== 2. FX, VISUALIZERS & TIMERS TAB ====================
    renderFXTab(container) {
        container.innerHTML = `
            <div class="tab-pane">
                <div class="tab-section-header">
                    <h4>📊 Audio Visualizers</h4>
                    <p>Reactive spectrums & waveforms for music videos</p>
                </div>
                <div class="fx-buttons-grid" style="display: flex; flex-direction: column; gap: 8px;">
                    <button class="btn-secondary add-viz-btn" data-style="bars">
                        <span>📊 Equalizer Bars Spectrum</span>
                    </button>
                    <button class="btn-secondary add-viz-btn" data-style="circle">
                        <span>⭕ Circular Spectrum Ring</span>
                    </button>
                    <button class="btn-secondary add-viz-btn" data-style="wave">
                        <span>〰️ Glowing Waveform Ribbon</span>
                    </button>
                    <button class="btn-secondary add-viz-btn" data-style="dots">
                        <span>🔘 Pulsing Dot Matrix</span>
                    </button>
                </div>

                <div class="tab-section-header" style="margin-top: 14px;">
                    <h4>⏱ Countdowns & Timers</h4>
                    <p>Animated workout timers & countdown leaders</p>
                </div>
                <div class="fx-buttons-grid" style="display: flex; flex-direction: column; gap: 8px;">
                    <button class="btn-secondary add-timer-btn" data-style="circle" data-num="5">
                        <span>⏱ 5-Second Circular Ring Countdown</span>
                    </button>
                    <button class="btn-secondary add-timer-btn" data-style="cinematic" data-num="3">
                        <span>🎬 35mm Film Leader (3-2-1)</span>
                    </button>
                    <button class="btn-secondary add-timer-btn" data-style="stopwatch">
                        <span>⏱ Digital Stopwatch (00:00.00)</span>
                    </button>
                </div>

                <div class="tab-section-header" style="margin-top: 14px;">
                    <h4>🎆 Cinematic Particle Overlays</h4>
                    <p>Apply full-screen deterministic atmospheric FX</p>
                </div>
                <div class="fx-buttons-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <button class="btn-secondary add-particle-btn" data-fx="fireworks">🎆 Fireworks</button>
                    <button class="btn-secondary add-particle-btn" data-fx="embers">🔥 Fire Embers</button>
                    <button class="btn-secondary add-particle-btn" data-fx="matrix">💻 Matrix Rain</button>
                    <button class="btn-secondary add-particle-btn" data-fx="filmgrain">🎞 Film Grain</button>
                    <button class="btn-secondary add-particle-btn" data-fx="vhs">📼 90s VHS</button>
                    <button class="btn-secondary add-particle-btn" data-fx="hearts">💖 Hearts</button>
                </div>
            </div>
        `;

        // Visualizer button handlers
        container.querySelectorAll('.add-viz-btn').forEach(btn => {
            btn.onclick = () => {
                const style = btn.dataset.style;
                projectManager.addClip({
                    type: 'visualizer',
                    name: `Audio Spectrum (${style})`,
                    visualizerStyle: style,
                    visualizerBars: 48,
                    visualizerColor1: '#38bdf8',
                    visualizerColor2: '#ec4899',
                    trackId: 'track_overlay_1',
                    duration: 10.0,
                    transform: { x: 0.5, y: style === 'circle' ? 0.5 : 0.8, scale: 1.0 }
                });
                Utils.showToast(`Added ${style} audio visualizer`, 'success');
            };
        });

        // Timer button handlers
        container.querySelectorAll('.add-timer-btn').forEach(btn => {
            btn.onclick = () => {
                const style = btn.dataset.style;
                const num = parseInt(btn.dataset.num, 10) || 5;
                projectManager.addClip({
                    type: 'timer',
                    name: `Countdown (${style})`,
                    timerStyle: style,
                    timerStartNumber: num,
                    timerColor: '#38bdf8',
                    trackId: 'track_overlay_1',
                    duration: 5.0,
                    transform: { x: 0.5, y: 0.5, scale: 1.0 }
                });
                Utils.showToast(`Added ${style} countdown timer`, 'success');
            };
        });

        // Particle button handlers
        container.querySelectorAll('.add-particle-btn').forEach(btn => {
            btn.onclick = () => {
                const fx = btn.dataset.fx;
                if (window.studioApp && window.studioApp.canvasRenderer) {
                    const project = projectManager.addClip({
                        type: 'shape',
                        name: `${fx} Overlay`,
                        shapeType: 'rectangle',
                        shapeSize: 10,
                        shapeColor: 'transparent',
                        trackId: 'track_overlay_1',
                        duration: 8.0,
                        filters: { particles: fx }
                    });
                    Utils.showToast(`Added ${fx} particle overlay`, 'success');
                }
            };
        });
    }

    // ==================== 3. STOCK ASSETS TAB ====================
    renderStockTab(container) {
        const samplePhotos = [
            { name: 'Mountain Sunrise', grad: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)' },
            { name: 'Cyberpunk Neon', grad: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #06b6d4 100%)' },
            { name: 'Emerald Forest', grad: 'linear-gradient(135deg, #10b981 0%, #064e3b 100%)' },
            { name: 'Royal Gold & Velvet', grad: 'linear-gradient(135deg, #fbbf24 0%, #78350f 100%)' },
            { name: 'Midnight Galaxy', grad: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)' },
            { name: 'Sunset Romance', grad: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }
        ];

        container.innerHTML = `
            <div class="tab-pane">
                <div class="tab-section-header">
                    <h4>Sample Gradients & Photos</h4>
                    <p>Click any card to add as a high-res scene</p>
                </div>
                <div class="stock-grid">
                    ${samplePhotos.map(p => `
                        <div class="stock-card" style="background: ${p.grad};" data-name="${p.name}">
                            <span>${p.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelectorAll('.stock-card').forEach(card => {
            card.addEventListener('click', () => {
                const name = card.dataset.name;
                const canvas = document.createElement('canvas');
                canvas.width = 1920;
                canvas.height = 1080;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = card.style.background;
                ctx.fillRect(0, 0, 1920, 1080);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

                projectManager.addClip({
                    type: 'image',
                    name,
                    src: dataUrl,
                    thumbnail: dataUrl,
                    duration: 3.5,
                    trackId: 'track_video_1',
                    animation: { camera: 'kenburns', in: 'crossfade' }
                });
                Utils.showToast(`Added ${name} to timeline`, 'success');
            });
        });
    }

    // ==================== 4. TEXT & HINDI FONTS TAB ====================
    renderTextTab(container) {
        const textPresets = [
            { label: '⭐ Karaoke Active Word Highlight', font: 'Poppins', size: 68, content: 'Highlighting each word with rhythm', anim: 'karaoke', weight: '800' },
            { label: '⚡ Glitch RGB Chromatic Title', font: 'Montserrat', size: 70, content: 'CYBERPUNK GLITCH', anim: 'glitch', weight: '900' },
            { label: '🎈 Rubber Band Bounce', font: 'Poppins', size: 66, content: 'BOUNCY ENERGY', anim: 'rubberband', weight: '800' },
            { label: 'Add Heading', font: 'Poppins', size: 72, content: 'Heading Title', anim: 'typewriter', weight: '800' },
            { label: 'Add Subtitle', font: 'Poppins', size: 44, content: 'Subtitle or description text', anim: 'fade', weight: '500' },
            { label: '🌟 हिंदी शीर्षक (Hindi Heading)', font: 'Noto Sans Devanagari', size: 68, content: 'शानदार वीडियो एडिटिंग', anim: 'wave', weight: '700' },
            { label: '👑 शाही हिंदी (Rozha One)', font: 'Rozha One', size: 74, content: 'शादी समारोह एवं उत्सव', anim: 'fade', weight: '400' },
            { label: '🎂 Birthday Wish (हिंदी)', font: 'Noto Sans Devanagari', size: 64, content: 'जन्मदिन की हार्दिक शुभकामनाएँ', anim: 'bounce', weight: '700' },
            { label: '⚡ Pulsing Neon Title', font: 'Montserrat', size: 65, color: '#00f0ff', content: 'CYBERPUNK NIGHTS', anim: 'neon', weight: '900' }
        ];

        container.innerHTML = `
            <div class="tab-pane">
                <div class="tab-section-header">
                    <h4>Text & Typography Presets</h4>
                    <p>Unicode & Hindi Devanagari supported</p>
                </div>
                <div class="text-presets-list">
                    ${textPresets.map((tp, idx) => `
                        <button class="text-preset-btn" data-idx="${idx}">
                            <span class="preset-label">${tp.label}</span>
                            <span class="preset-preview" style="font-family: '${tp.font}', sans-serif;">${tp.content}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelectorAll('.text-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const preset = textPresets[parseInt(btn.dataset.idx, 10)];
                projectManager.addClip({
                    type: 'text',
                    name: preset.label,
                    trackId: 'track_text_1',
                    duration: 4.5,
                    text: {
                        content: preset.content,
                        font: preset.font,
                        size: preset.size,
                        weight: preset.weight || '700',
                        color: preset.color || '#ffffff',
                        animation: preset.anim || 'fade'
                    }
                });
                Utils.showToast(`Added text layer`, 'success');
            });
        });
    }

    // ==================== 5. AUDIO TAB ====================
    renderAudioTab(container) {
        const audioTracks = [
            { id: 'ambient', name: 'Ambient Chill Pad', desc: 'Relaxing, elegant synth progression', dur: '0:30' },
            { id: 'birthday', name: 'Happy Birthday Melody', desc: 'Joyful celebratory chimes', dur: '0:20' },
            { id: 'upbeat', name: 'Electronic Energy Beat', desc: 'Dynamic energetic synth chords', dur: '0:30' }
        ];

        container.innerHTML = `
            <div class="tab-pane">
                <div class="tab-section-header">
                    <h4>Procedural Royalty-Free Audio</h4>
                    <p>Built-in synthesizers (No copyright issues)</p>
                </div>
                <div class="audio-list">
                    ${audioTracks.map(a => `
                        <div class="audio-item-card" data-preset="${a.id}" data-name="${a.name}">
                            <div class="audio-card-left">
                                <span class="audio-play-icon">▶</span>
                                <div>
                                    <div class="audio-name">${a.name}</div>
                                    <div class="audio-desc">${a.desc}</div>
                                </div>
                            </div>
                            <button class="add-audio-btn">+ Add</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelectorAll('.add-audio-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const card = btn.closest('.audio-item-card');
                const preset = card.dataset.preset;
                const name = card.dataset.name;

                await audioEngine.getSynthesizedTrack(preset, 30);

                projectManager.addClip({
                    type: 'audio',
                    name,
                    presetMusic: preset,
                    trackId: 'track_audio_1',
                    duration: 15.0,
                    audio: { volume: 0.8, fadeIn: 1.0, fadeOut: 1.0 }
                });
                Utils.showToast(`Added ${name} to timeline`, 'success');
            });
        });
    }

    // ==================== 6. SHAPES TAB ====================
    renderShapesTab(container) {
        const shapes = [
            { type: 'rectangle', name: 'Banner Card', color: '#3b82f6' },
            { type: 'circle', name: 'Badge Circle', color: '#f59e0b' },
            { type: 'star', name: 'Gold Star', color: '#eab308' },
            { type: 'rectangle', name: 'Crimson Tag', color: '#ef4444' }
        ];

        container.innerHTML = `
            <div class="tab-pane">
                <div class="tab-section-header">
                    <h4>Vector Shapes & Badges</h4>
                </div>
                <div class="shapes-grid">
                    ${shapes.map(s => `
                        <div class="shape-card" data-type="${s.type}" data-name="${s.name}" data-color="${s.color}">
                            <div class="shape-preview shape-${s.type}" style="background-color: ${s.color};"></div>
                            <span>${s.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelectorAll('.shape-card').forEach(card => {
            card.addEventListener('click', () => {
                projectManager.addClip({
                    type: 'shape',
                    name: card.dataset.name,
                    shapeType: card.dataset.type,
                    shapeColor: card.dataset.color,
                    shapeSize: 240,
                    trackId: 'track_overlay_1',
                    duration: 3.5,
                    animation: { in: 'zoom' }
                });
                Utils.showToast(`Added ${card.dataset.name}`, 'success');
            });
        });
    }

    // ==================== 7. BACKGROUNDS TAB ====================
    renderBgTab(container) {
        const bgOptions = [
            { type: 'color', label: 'Dark Charcoal', val: '#0a0a0f' },
            { type: 'color', label: 'Deep Blue', val: '#0f172a' },
            { type: 'color', label: 'Crimson Night', val: '#450a0a' },
            { type: 'stars', label: 'Deep Space Stars (Animated)', val: 'stars' },
            { type: 'gradient', label: 'Neon Aurora Gradient', val: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' }
        ];

        container.innerHTML = `
            <div class="tab-pane">
                <div class="tab-section-header">
                    <h4>Canvas Background</h4>
                </div>
                <div class="bg-options-list">
                    ${bgOptions.map(bg => `
                        <button class="bg-opt-btn" data-type="${bg.type}" data-val="${bg.val}">
                            ${bg.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelectorAll('.bg-opt-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.type;
                const val = btn.dataset.val;
                if (state.project) {
                    state.project.backgroundType = type;
                    if (type === 'color') state.project.backgroundColor = val;
                    if (type === 'gradient') state.project.backgroundGradient = val;
                    projectManager.isDirty = true;
                    events.emit('project:updated', state.project);
                    Utils.showToast(`Changed background style`, 'info');
                }
            });
        });
    }
}
