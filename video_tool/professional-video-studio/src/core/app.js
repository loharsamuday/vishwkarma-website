/**
 * Professional Video Studio - Master Application Controller
 * Bootstraps the editor, registers top toolbar actions, hotkeys, templates, and coordinates all sub-engines.
 */

import { state } from './state-manager.js';
import { events } from './event-manager.js';
import { projectManager } from './project-manager.js';
import { ProjectStorage } from '../storage/project-storage.js';
import { db } from '../storage/indexeddb.js';
import { CanvasRenderer } from '../editor/canvas-renderer.js';
import { PreviewEngine } from '../editor/preview-engine.js';
import { Timeline } from '../editor/timeline.js';
import { InspectorPanel } from '../editor/inspector.js';
import { MediaLibrary } from '../editor/media-library.js';
import { ExportEngine } from '../export/export-engine.js';
import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';
import { TemplateRegistry } from '../templates/template-registry.js';

export class VideoStudioApp {
    constructor() {
        this.canvasRenderer = null;
        this.previewEngine = null;
        this.timeline = null;
        this.inspector = null;
        this.mediaLibrary = null;
        this.exportEngine = null;
    }

    async init() {
        try {
            await db.init();

            const canvasEl = document.getElementById('studio-canvas');
            const timelineContainer = document.getElementById('studio-timeline-container');
            const inspectorContainer = document.getElementById('studio-inspector-container');
            const sidebarContainer = document.getElementById('studio-sidebar-container');

            if (!canvasEl || !timelineContainer || !inspectorContainer || !sidebarContainer) {
                console.error('Missing core studio DOM elements');
                return;
            }

            this.canvasRenderer = new CanvasRenderer(canvasEl);
            this.previewEngine = new PreviewEngine(this.canvasRenderer);
            this.timeline = new Timeline(timelineContainer);
            this.inspector = new InspectorPanel(inspectorContainer);
            this.mediaLibrary = new MediaLibrary(sidebarContainer);
            this.exportEngine = new ExportEngine(this.canvasRenderer);

            this.initMediaTimelineDrop();
            this.initToolbar();
            this.initHotkeys();
            this.initPlaybackControls();
            this.initMobileStudio();

            await this.loadInitialProject();
        } catch (err) {
            console.error('Initialization error:', err);
            Utils.showToast('Failed to initialize studio: ' + err.message, 'error');
        }
    }

    initMediaTimelineDrop() {
        window.addEventListener('studio:timeline-drop', async (event) => {
            const { assetId, startTime, trackId } = event.detail;
            try {
                const asset = await db.getAsset(assetId);
                const track = state.project && state.project.tracks.find(item => item.id === trackId);
                if (!asset || !track) {
                    Utils.showToast('The media or destination track is no longer available', 'error');
                    return;
                }

                const expectedTrackType = asset.type === 'audio' ? 'audio' : 'video';
                if (track.type !== expectedTrackType) {
                    Utils.showToast(`Drop ${asset.type} media onto a ${expectedTrackType} track`, 'warning');
                    return;
                }

                this.mediaLibrary.addAssetToProject(asset, startTime, trackId);
            } catch (error) {
                console.error('Could not add dropped media to timeline:', error);
                Utils.showToast('Could not add media to the timeline', 'error');
            }
        });
    }

    async loadInitialProject() {
        const urlParams = new URLSearchParams(window.location.search);
        const projectId = urlParams.get('id');
        const templateId = urlParams.get('template');
        const ratio = urlParams.get('ratio') || '16:9';

        if (projectId) {
            try {
                await projectManager.openProject(projectId);
                return;
            } catch (e) {
                console.warn('Could not load project from URL, creating default:', e);
            }
        }

        if (templateId) {
            await this.loadTemplate(templateId, ratio);
            return;
        }

        // Default project
        const project = await projectManager.createNewProject('Untitled Project', ratio);
        
        projectManager.addClip({
            type: 'text',
            name: 'Welcome Title',
            trackId: 'track_text_1',
            duration: 5.0,
            startTime: 0,
            text: {
                content: 'Professional Video Studio',
                font: 'Poppins',
                size: 70,
                color: '#ffffff',
                animation: 'typewriter'
            }
        });
    }

    async loadTemplate(templateId, preferredRatio = '16:9') {
        // Alias mapping for dashboard shortcuts and legacy links
        const aliases = {
            'reels': 'trending-instagram-reel',
            'shorts': 'youtube-shorts',
            'birthday': 'birthday-celebration',
            'wedding': 'wedding-invitation',
            'product': 'product-advertisement',
            'grocery': 'grocery-store-promotion',
            'festival': 'festival-offer-reel',
            'educational': 'educational-explainer',
            'portfolio': 'professional-portfolio',
            'travel': 'travel-cinematic-reel',
            'motivational': 'motivational-reel',
            'slideshow': 'photo-slideshow-reel',
            'business': 'business-promotion-reel',
            'opening': 'grand-opening',
            'corporate': 'corporate-intro',
            'memories': 'memories-slideshow',
            'news': 'news-information-reel',
            'typography': 'promotional-text-animation',
            'transformation': 'before-after-transformation'
        };

        const resolvedId = aliases[templateId] || templateId;
        const regTemplate = TemplateRegistry.getById(resolvedId);

        if (regTemplate) {
            const project = regTemplate.createProject();
            if (preferredRatio && preferredRatio !== project.aspectRatio) {
                project.aspectRatio = preferredRatio;
                if (preferredRatio === '9:16') {
                    project.width = 1080;
                    project.height = 1920;
                } else if (preferredRatio === '1:1') {
                    project.width = 1080;
                    project.height = 1080;
                } else if (preferredRatio === '16:9') {
                    project.width = 1920;
                    project.height = 1080;
                }
            }
            await ProjectStorage.save(project);
            state.setProject(project);
            projectManager.isDirty = false;
            Utils.showToast(`Loaded Template: ${regTemplate.name} (60s)`, 'success');
            return project;
        }

        let title = 'New Template Project';
        let ratio = preferredRatio;

        if (templateId === 'reels' || templateId === 'shorts') {
            ratio = '9:16';
            title = templateId === 'reels' ? 'Instagram Reel Promo' : 'YouTube Shorts Maker';
        } else if (templateId === 'birthday') {
            title = 'Birthday Celebration Video';
        } else if (templateId === 'wedding') {
            title = 'Wedding Invitation Video';
        } else if (templateId === 'lyrics') {
            title = 'Hindi Lyrics & Karaoke Video';
        } else if (templateId === 'vhs') {
            title = 'Cinematic Glitch & Retro VHS Video';
        } else if (templateId === 'timer') {
            title = 'Countdown & Timer Video';
        } else if (templateId === 'lowerthirds') {
            title = 'Social Media Callouts & Lower Thirds';
        } else if (templateId === 'meme') {
            ratio = '1:1';
            title = 'Viral Meme Video';
        }

        const project = await projectManager.createNewProject(title, ratio);

        // Pre-populate template tracks
        if (templateId === 'vhs') {
            project.overlayParticle = 'vhs';
            projectManager.addClip({
                type: 'text',
                name: 'Retro 80s Title',
                trackId: 'track_text_1',
                duration: 6.0,
                startTime: 0,
                text: { content: 'SYNTHWAVE 1984', font: 'Bebas Neue', size: 84, color: '#06b6d4', animation: 'glitch' }
            });
            projectManager.addClip({
                type: 'audio',
                name: 'Synthwave Energy',
                presetMusic: 'upbeat',
                trackId: 'track_audio_1',
                duration: 10.0
            });
        } else if (templateId === 'timer') {
            project.backgroundType = 'gradient';
            projectManager.addClip({
                type: 'timer',
                name: 'Film Leader Countdown',
                timerStyle: 'cinematic',
                timerStartNumber: 5,
                timerColor: '#38bdf8',
                trackId: 'track_overlay_1',
                duration: 5.0,
                startTime: 0
            });
            projectManager.addClip({
                type: 'audio',
                name: 'Ambient Ticking',
                presetMusic: 'ambient',
                trackId: 'track_audio_1',
                duration: 5.0
            });
        } else if (templateId === 'lowerthirds') {
            projectManager.addClip({
                type: 'shape',
                name: 'Subscribe Button Pill',
                shapeType: 'rectangle',
                shapeSize: 280,
                shapeColor: '#ef4444',
                trackId: 'track_overlay_1',
                duration: 5.0,
                startTime: 1.0,
                transform: { x: 0.5, y: 0.85, scale: 1.0 },
                animation: { in: 'slideup' }
            });
            projectManager.addClip({
                type: 'text',
                name: 'Subscribe Callout',
                trackId: 'track_text_1',
                duration: 5.0,
                startTime: 1.0,
                transform: { x: 0.5, y: 0.85, scale: 0.8 },
                text: { content: '🔔 SUBSCRIBE & LIKE', font: 'Montserrat', size: 38, color: '#ffffff', animation: 'rubberband' }
            });
        } else if (templateId === 'meme') {
            projectManager.addClip({
                type: 'text',
                name: 'Top Caption',
                trackId: 'track_text_1',
                duration: 6.0,
                startTime: 0,
                transform: { x: 0.5, y: 0.15 },
                text: { content: 'WHEN THE CODE COMPILES\nON FIRST TRY', font: 'Montserrat', size: 54, color: '#ffffff', strokeColor: '#000000', strokeWidth: 4, animation: 'bounce' }
            });
        } else if (templateId === 'reels' || templateId === 'shorts') {
            projectManager.addClip({
                type: 'text',
                name: 'Bold Hook',
                trackId: 'track_text_1',
                duration: 4.0,
                startTime: 0,
                text: { content: 'DON’T MISS THIS! 🔥', font: 'Montserrat', size: 68, color: '#facc15', animation: 'bounce' }
            });
            projectManager.addClip({
                type: 'audio',
                name: 'Upbeat Energy',
                presetMusic: 'upbeat',
                trackId: 'track_audio_1',
                duration: 10.0
            });
        } else if (templateId === 'birthday') {
            project.overlayParticle = 'confetti';
            projectManager.addClip({
                type: 'text',
                name: 'Birthday Greeting',
                trackId: 'track_text_1',
                duration: 6.0,
                startTime: 0,
                text: { content: 'Happy Birthday! 🎉\nजन्मदिन मुबारक', font: 'Noto Sans Devanagari', size: 62, color: '#f43f5e', animation: 'wave' }
            });
            projectManager.addClip({
                type: 'audio',
                name: 'Birthday Melody',
                presetMusic: 'birthday',
                trackId: 'track_audio_1',
                duration: 10.0
            });
        } else if (templateId === 'lyrics') {
            projectManager.addClip({
                type: 'visualizer',
                name: 'Equalizer Spectrum',
                visualizerStyle: 'bars',
                visualizerBars: 48,
                visualizerColor1: '#38bdf8',
                visualizerColor2: '#ec4899',
                trackId: 'track_overlay_1',
                duration: 12.0,
                startTime: 0,
                transform: { x: 0.5, y: 0.82 }
            });
            projectManager.addClip({
                type: 'text',
                name: 'Karaoke Verse',
                trackId: 'track_text_1',
                duration: 6.0,
                startTime: 0,
                transform: { x: 0.5, y: 0.45 },
                text: { content: 'Sing along with rhythm and heart', font: 'Poppins', size: 58, color: '#ffffff', animation: 'karaoke' }
            });
            projectManager.addClip({
                type: 'audio',
                name: 'Ambient Soundtrack',
                presetMusic: 'ambient',
                trackId: 'track_audio_1',
                duration: 12.0
            });
        }
    }

    initToolbar() {
        const titleInp = document.getElementById('project-title-input');
        if (titleInp) {
            events.on('project:loaded', (p) => { titleInp.value = p.title; });
            titleInp.addEventListener('change', (e) => {
                if (state.project) {
                    state.project.title = e.target.value || 'Untitled Project';
                    events.emit('project:updated', state.project);
                }
            });
        }

        const ratioSel = document.getElementById('aspect-ratio-selector');
        if (ratioSel) {
            events.on('project:loaded', (p) => { ratioSel.value = p.aspectRatio; });
            ratioSel.addEventListener('change', (e) => {
                projectManager.setAspectRatio(e.target.value);
            });
        }

        const undoBtn = document.getElementById('btn-undo');
        const redoBtn = document.getElementById('btn-redo');

        if (undoBtn) undoBtn.onclick = () => state.undo();
        if (redoBtn) redoBtn.onclick = () => state.redo();

        events.on('history:change', ({ canUndo, canRedo }) => {
            if (undoBtn) undoBtn.disabled = !canUndo;
            if (redoBtn) redoBtn.disabled = !canRedo;
        });

        const saveBtn = document.getElementById('btn-save');
        if (saveBtn) saveBtn.onclick = () => projectManager.saveCurrentProject(false);

        const exportBtn = document.getElementById('btn-export');
        if (exportBtn) exportBtn.onclick = () => this.exportEngine.open();

        const exportJsonBtn = document.getElementById('btn-export-json');
        if (exportJsonBtn) {
            exportJsonBtn.onclick = () => {
                if (state.project) ProjectStorage.exportToJSON(state.project);
            };
        }

        const importJsonInput = document.getElementById('import-json-input');
        if (importJsonInput) {
            importJsonInput.onchange = async (e) => {
                if (e.target.files.length) {
                    try {
                        const imported = await ProjectStorage.importFromJSON(e.target.files[0]);
                        state.setProject(imported);
                        Utils.showToast('Project imported successfully!', 'success');
                    } catch (err) {
                        Utils.showToast('Failed to import project: ' + err.message, 'error');
                    }
                }
            };
        }
    }

    initPlaybackControls() {
        const playBtn = document.getElementById('btn-play-pause');
        const stepBackBtn = document.getElementById('btn-step-back');
        const stepFwdBtn = document.getElementById('btn-step-fwd');
        const loopBtn = document.getElementById('btn-toggle-loop');

        if (playBtn) {
            playBtn.onclick = () => state.togglePlay();
            events.on('playback:change', ({ isPlaying }) => {
                playBtn.innerHTML = isPlaying ? `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ` : `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                `;
            });
        }

        if (stepBackBtn) stepBackBtn.onclick = () => this.previewEngine.stepFrame(-1);
        if (stepFwdBtn) stepFwdBtn.onclick = () => this.previewEngine.stepFrame(1);

        if (loopBtn) {
            loopBtn.onclick = () => {
                state.loop = !state.loop;
                loopBtn.classList.toggle('active', state.loop);
            };
        }
    }

    initHotkeys() {
        window.addEventListener('keydown', (e) => {
            const tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.code === 'Space') {
                e.preventDefault();
                state.togglePlay();
            }

            if (e.key === 's' || e.key === 'S') {
                if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    projectManager.splitClipAtPlayhead();
                }
            }

            if (e.code === 'Delete' || e.code === 'Backspace') {
                if (state.selectedClipId) {
                    e.preventDefault();
                    projectManager.deleteClip(state.selectedClipId);
                }
            }

            if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) {
                e.preventDefault();
                state.undo();
            }

            if (((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) ||
                ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'z' || e.key === 'Z'))) {
                e.preventDefault();
                state.redo();
            }

            if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
                e.preventDefault();
                projectManager.saveCurrentProject(false);
            }

            if (e.code === 'ArrowLeft') {
                e.preventDefault();
                this.previewEngine.stepFrame(-1);
            }
            if (e.code === 'ArrowRight') {
                e.preventDefault();
                this.previewEngine.stepFrame(1);
            }
        });
    }

    initMobileStudio() {
        const leftSheet = document.getElementById('studio-sidebar-container');
        const rightSheet = document.getElementById('studio-inspector-container');
        const backdrop = document.getElementById('mobile-sheet-backdrop');
        const dock = document.getElementById('mobile-bottom-dock');
        const clipBar = document.getElementById('mobile-clip-actions-bar');

        const closeAllSheets = () => {
            if (leftSheet) leftSheet.classList.remove('sheet-open');
            if (rightSheet) rightSheet.classList.remove('sheet-open');
            if (backdrop) backdrop.classList.remove('active');
            if (dock) {
                dock.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
                const tlBtn = document.getElementById('dock-btn-timeline');
                if (tlBtn) tlBtn.classList.add('active');
            }
        };

        const openLeftSheetTab = (tab) => {
            if (rightSheet) rightSheet.classList.remove('sheet-open');
            if (leftSheet) {
                leftSheet.classList.add('sheet-open');
                if (backdrop) backdrop.classList.add('active');
                if (this.mediaLibrary) {
                    this.mediaLibrary.activeTab = tab;
                    const tabBtn = leftSheet.querySelector(`.sidebar-tab-btn[data-tab="${tab}"]`);
                    if (tabBtn) {
                        leftSheet.querySelectorAll('.sidebar-tab-btn').forEach(b => b.classList.remove('active'));
                        tabBtn.classList.add('active');
                    }
                    this.mediaLibrary.renderTabContent(tab);
                }
            }
        };

        const openInspectorSheet = () => {
            if (leftSheet) leftSheet.classList.remove('sheet-open');
            if (rightSheet) {
                rightSheet.classList.add('sheet-open');
                if (backdrop) backdrop.classList.add('active');
            }
        };

        if (backdrop) {
            backdrop.onclick = closeAllSheets;
        }

        window.addEventListener('studio:close-sheets', closeAllSheets);

        // Bottom dock button clicks
        if (dock) {
            dock.querySelectorAll('.dock-btn').forEach(btn => {
                btn.onclick = () => {
                    const dockType = btn.dataset.dock;
                    dock.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    if (dockType === 'timeline') {
                        closeAllSheets();
                    } else if (dockType === 'inspector') {
                        openInspectorSheet();
                    } else {
                        openLeftSheetTab(dockType);
                    }
                };
            });
        }

        // Floating Action Bar on clip selection
        if (clipBar) {
            events.on('clip:selected', ({ clip }) => {
                if (clip) {
                    clipBar.classList.add('visible');
                } else {
                    clipBar.classList.remove('visible');
                }
            });

            const btnSplit = document.getElementById('btn-mob-split');
            if (btnSplit) {
                btnSplit.onclick = () => {
                    projectManager.splitClipAtPlayhead();
                    if (navigator.vibrate) navigator.vibrate([15, 30, 15]);
                };
            }

            const btnDup = document.getElementById('btn-mob-duplicate');
            if (btnDup) {
                btnDup.onclick = () => {
                    if (state.selectedClipId) {
                        projectManager.duplicateClip(state.selectedClipId);
                        if (navigator.vibrate) navigator.vibrate(20);
                    }
                };
            }

            const btnDel = document.getElementById('btn-mob-delete');
            if (btnDel) {
                btnDel.onclick = () => {
                    if (state.selectedClipId) {
                        projectManager.deleteClip(state.selectedClipId);
                        if (navigator.vibrate) navigator.vibrate(25);
                        clipBar.classList.remove('visible');
                    }
                };
            }

            const btnInspect = document.getElementById('btn-mob-inspect');
            if (btnInspect) {
                btnInspect.onclick = () => {
                    openInspectorSheet();
                    const inspBtn = document.getElementById('dock-btn-inspector');
                    if (inspBtn && dock) {
                        dock.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
                        inspBtn.classList.add('active');
                    }
                };
            }

            const btnAnim = document.getElementById('btn-mob-anim');
            if (btnAnim) {
                btnAnim.onclick = () => {
                    openInspectorSheet();
                    const animSelect = document.getElementById('sel-anim-in');
                    if (animSelect) animSelect.scrollIntoView({ behavior: 'smooth' });
                };
            }
        }

        // Fullscreen Mobile Preview
        this.initFullscreenPreview();

        // Voiceover recorder
        this.initVoiceoverRecorder();
    }

    initFullscreenPreview() {
        const btnFs = document.getElementById('btn-fullscreen-preview');
        const overlay = document.getElementById('fullscreen-preview-overlay');
        const closeBtn = document.getElementById('btn-close-fullscreen');
        const fsCanvas = document.getElementById('fullscreen-canvas');
        const fsPlayBtn = document.getElementById('btn-fs-play');
        const fsScrubber = document.getElementById('fs-scrubber');
        const fsTime = document.getElementById('fs-time-display');

        if (!btnFs || !overlay || !fsCanvas) return;

        let fsRafId = null;

        const openFullscreen = () => {
            overlay.classList.add('active');
            const project = state.project;
            if (!project) return;

            fsCanvas.width = project.width || 1920;
            fsCanvas.height = project.height || 1080;

            if (fsScrubber) {
                fsScrubber.max = state.duration || 60;
                fsScrubber.value = state.currentTime || 0;
            }

            const renderLoop = () => {
                if (!overlay.classList.contains('active')) return;
                this.canvasRenderer.renderFrame(state.currentTime, fsCanvas.getContext('2d'));
                if (fsScrubber) fsScrubber.value = state.currentTime;
                if (fsTime) fsTime.textContent = Utils.formatTime(state.currentTime);
                fsRafId = requestAnimationFrame(renderLoop);
            };
            fsRafId = requestAnimationFrame(renderLoop);
        };

        const closeFullscreen = () => {
            overlay.classList.remove('active');
            if (fsRafId) cancelAnimationFrame(fsRafId);
        };

        btnFs.onclick = openFullscreen;
        if (closeBtn) closeBtn.onclick = closeFullscreen;
        if (fsPlayBtn) {
            fsPlayBtn.onclick = () => {
                state.togglePlay();
            };
            events.on('playback:change', ({ isPlaying }) => {
                fsPlayBtn.innerHTML = isPlaying ? `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ` : `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                `;
            });
        }
        if (fsScrubber) {
            fsScrubber.oninput = (e) => {
                state.setCurrentTime(parseFloat(e.target.value), 'user');
            };
        }
    }

    initVoiceoverRecorder() {
        const modal = document.getElementById('mobile-recorder-modal');
        const closeBtn = document.getElementById('btn-close-recorder');
        const recBtn = document.getElementById('btn-toggle-voiceover-rec');
        const statusText = document.getElementById('voiceover-status-text');
        const timerDisplay = document.getElementById('voiceover-timer');
        const vuCanvas = document.getElementById('voiceover-vu-canvas');

        if (!modal || !recBtn) return;

        let isRecording = false;
        let mediaStream = null;
        let mediaRecorder = null;
        let recordedChunks = [];
        let audioContext = null;
        let analyser = null;
        let animId = null;
        let recStartTime = 0;
        let timerInterval = null;

        const openModal = () => {
            modal.classList.add('active');
            isRecording = false;
            recBtn.classList.remove('recording');
            statusText.textContent = 'Tap to Start Recording';
            timerDisplay.textContent = '00:00.0';
        };

        const closeModal = () => {
            if (isRecording) stopRecording();
            modal.classList.remove('active');
        };

        window.addEventListener('studio:open-voiceover', openModal);
        if (closeBtn) closeBtn.onclick = closeModal;

        const startRecording = async () => {
            try {
                mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const source = audioContext.createMediaStreamSource(mediaStream);
                analyser = audioContext.createAnalyser();
                analyser.fftSize = 64;
                source.connect(analyser);

                // VU Meter render loop
                if (vuCanvas) {
                    const ctx = vuCanvas.getContext('2d');
                    const dataArray = new Uint8Array(analyser.frequencyBinCount);
                    const drawVU = () => {
                        analyser.getByteFrequencyData(dataArray);
                        let sum = 0;
                        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
                        const avg = sum / dataArray.length;
                        ctx.clearRect(0, 0, vuCanvas.width, vuCanvas.height);
                        const w = (avg / 255) * vuCanvas.width;
                        const grad = ctx.createLinearGradient(0, 0, vuCanvas.width, 0);
                        grad.addColorStop(0, '#10b981');
                        grad.addColorStop(0.7, '#fbbf24');
                        grad.addColorStop(1, '#ef4444');
                        ctx.fillStyle = grad;
                        ctx.fillRect(0, 0, Math.max(w, 4), vuCanvas.height);
                        animId = requestAnimationFrame(drawVU);
                    };
                    drawVU();
                }

                recordedChunks = [];
                mediaRecorder = new MediaRecorder(mediaStream);
                mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) recordedChunks.push(e.data);
                };

                recStartTime = Date.now();
                timerInterval = setInterval(() => {
                    const elapsed = (Date.now() - recStartTime) / 1000;
                    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
                    const secs = String(Math.floor(elapsed % 60)).padStart(2, '0');
                    const ms = String(Math.floor((elapsed % 1) * 10));
                    timerDisplay.textContent = `${mins}:${secs}.${ms}`;
                }, 100);

                mediaRecorder.start();
                isRecording = true;
                recBtn.classList.add('recording');
                statusText.textContent = '🔴 Recording... Tap to Stop';
                if (navigator.vibrate) navigator.vibrate(20);
            } catch (err) {
                console.error(err);
                Utils.showToast('Microphone access denied or not available: ' + err.message, 'error');
            }
        };

        const stopRecording = () => {
            if (!mediaRecorder || !isRecording) return;
            isRecording = false;
            recBtn.classList.remove('recording');
            statusText.textContent = 'Saving audio clip...';
            if (timerInterval) clearInterval(timerInterval);
            if (animId) cancelAnimationFrame(animId);

            mediaRecorder.onstop = () => {
                const elapsedDur = Math.max(0.5, (Date.now() - recStartTime) / 1000);
                const blob = new Blob(recordedChunks, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.onload = () => {
                    const dataUrl = reader.result;
                    projectManager.addClip({
                        type: 'audio',
                        name: 'Voiceover Recording 🎙️',
                        src: dataUrl,
                        trackId: 'track_audio_1',
                        startTime: state.currentTime,
                        duration: elapsedDur,
                        audio: { volume: 1.0 }
                    });
                    Utils.showToast('Voiceover clip added to timeline!', 'success');
                    closeModal();
                };
                reader.readAsDataURL(blob);

                if (audioContext) audioContext.close();
                if (mediaStream) mediaStream.getTracks().forEach(t => t.stop());
            };

            mediaRecorder.stop();
            if (navigator.vibrate) navigator.vibrate([15, 30, 15]);
        };

        recBtn.onclick = () => {
            if (!isRecording) {
                startRecording();
            } else {
                stopRecording();
            }
        };
    }
}

window.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('studio-canvas')) {
        window.studioApp = new VideoStudioApp();
        window.studioApp.init();
    }
});
