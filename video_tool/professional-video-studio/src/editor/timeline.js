/**
 * Professional Video Studio - Interactive Multi-Track Timeline
 * Handles playhead scrubbing, clip trimming, dragging, splitting, snapping, and waveform rendering.
 */

import { state } from '../core/state-manager.js';
import { events } from '../core/event-manager.js';
import { projectManager } from '../core/project-manager.js';
import { WaveformRenderer } from '../audio/waveform.js';
import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';

export class Timeline {
    constructor(containerElement) {
        this.container = containerElement;
        this.pxPerSec = 60; // Zoom scale: pixels per second
        this.rulerCanvas = null;
        this.tracksContainer = null;
        this.playheadEl = null;

        this.isScrubbing = false;
        this.draggedClipId = null;
        this.trimMode = null; // 'left' | 'right' | 'move'
        this.dragStartX = 0;
        this.clipStartSnapshot = null;

        this.initDOM();
        this.initListeners();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="timeline-toolbar">
                <div class="timeline-tools-left">
                    <button class="tool-btn" id="btn-timeline-split" title="Split Clip at Playhead (S)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8l-5-5z"/><line x1="12" y1="3" x2="12" y2="21"/></svg>
                        Split
                    </button>
                    <button class="tool-btn" id="btn-timeline-duplicate" title="Duplicate Clip (Ctrl+D)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        Duplicate
                    </button>
                    <button class="tool-btn btn-danger" id="btn-timeline-delete" title="Delete Clip (Del)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        Delete
                    </button>
                    <span class="timeline-divider"></span>
                    <button class="tool-btn" id="btn-add-track" title="Add Track">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        Track
                    </button>
                </div>
                <div class="timeline-tools-right">
                    <span class="timeline-time-display" id="timeline-time-display">00:00:00 / 00:10:00</span>
                    <span class="timeline-divider"></span>
                    <label class="zoom-label" title="Timeline Zoom">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                        <input type="range" id="timeline-zoom-slider" min="20" max="150" value="60" />
                    </label>
                    <label class="snap-toggle" title="Snap to playhead & edges">
                        <input type="checkbox" id="timeline-snap-check" checked /> Snap
                    </label>
                </div>
            </div>
            <div class="timeline-body">
                <div class="timeline-headers" id="timeline-headers"></div>
                <div class="timeline-scroll-area" id="timeline-scroll-area">
                    <div class="timeline-ruler-wrapper" id="timeline-ruler-wrapper">
                        <canvas id="timeline-ruler-canvas"></canvas>
                        <div class="timeline-playhead" id="timeline-playhead">
                            <div class="playhead-needle"></div>
                        </div>
                    </div>
                    <div class="timeline-tracks-lanes" id="timeline-tracks-lanes"></div>
                </div>
            </div>
        `;

        this.rulerCanvas = this.container.querySelector('#timeline-ruler-canvas');
        this.tracksContainer = this.container.querySelector('#timeline-tracks-lanes');
        this.headersContainer = this.container.querySelector('#timeline-headers');
        this.playheadEl = this.container.querySelector('#timeline-playhead');
        this.scrollArea = this.container.querySelector('#timeline-scroll-area');
        this.timeDisplay = this.container.querySelector('#timeline-time-display');

        this.initToolbarHandlers();
        this.initMediaDrop();
    }

    initMediaDrop() {
        this.container.addEventListener('dragover', (event) => {
            if (Array.from(event.dataTransfer.types).includes('application/x-studio-asset') &&
                event.target.closest('.timeline-lane')) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
            }
        });

        this.container.addEventListener('drop', (event) => {
            const lane = event.target.closest('.timeline-lane');
            const assetId = event.dataTransfer.getData('application/x-studio-asset');
            if (!lane || !assetId) return;

            event.preventDefault();
            const rect = this.scrollArea.getBoundingClientRect();
            const startTime = Math.max(0, (event.clientX - rect.left + this.scrollArea.scrollLeft) / this.pxPerSec);
            window.dispatchEvent(new CustomEvent('studio:timeline-drop', {
                detail: { assetId, startTime, trackId: lane.dataset.trackId }
            }));
        });
    }

    initToolbarHandlers() {
        this.container.querySelector('#btn-timeline-split').addEventListener('click', () => {
            if (state.selectedClipId) {
                projectManager.splitClipAtPlayhead();
            } else {
                Utils.showToast('Please select a clip to split', 'warning');
            }
        });

        this.container.querySelector('#btn-timeline-duplicate').addEventListener('click', () => {
            if (state.selectedClipId) {
                projectManager.duplicateClip(state.selectedClipId);
            } else {
                Utils.showToast('Please select a clip to duplicate', 'warning');
            }
        });

        this.container.querySelector('#btn-timeline-delete').addEventListener('click', () => {
            if (state.selectedClipId) {
                projectManager.deleteClip(state.selectedClipId);
            } else {
                Utils.showToast('Please select a clip to delete', 'warning');
            }
        });

        this.container.querySelector('#btn-add-track').addEventListener('click', () => {
            projectManager.addTrack('New Video Track', 'video');
        });

        this.container.querySelector('#timeline-zoom-slider').addEventListener('input', (e) => {
            this.pxPerSec = parseInt(e.target.value, 10);
            state.timelineZoom = this.pxPerSec;
            this.render();
        });

        this.container.querySelector('#timeline-snap-check').addEventListener('change', (e) => {
            state.snapEnabled = e.target.checked;
        });

        // Playhead scrubbing on ruler with Touch & Mouse support + 2-finger Pinch Zoom
        const rulerWrapper = this.container.querySelector('#timeline-ruler-wrapper');
        const handleRulerScrub = (clientX) => {
            const rect = rulerWrapper.getBoundingClientRect();
            const clickX = clientX - rect.left;
            const newTime = Math.max(0, Math.min(clickX / this.pxPerSec, state.duration));
            state.setCurrentTime(newTime, 'user');
        };

        let initialPinchDist = 0;
        let initialPxPerSec = 60;
        let isPinchZooming = false;

        rulerWrapper.addEventListener('mousedown', (e) => {
            this.isScrubbing = true;
            state.isScrubbing = true;
            handleRulerScrub(e.clientX);
        });

        window.addEventListener('mousemove', (e) => {
            if (this.isScrubbing) {
                handleRulerScrub(e.clientX);
            }
        });

        window.addEventListener('mouseup', () => {
            if (this.isScrubbing) {
                this.isScrubbing = false;
                state.isScrubbing = false;
            }
        });

        // Mobile Touch Listeners on Ruler
        rulerWrapper.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this.isScrubbing = true;
                state.isScrubbing = true;
                isPinchZooming = false;
                handleRulerScrub(e.touches[0].clientX);
                if (navigator.vibrate) navigator.vibrate(10);
            } else if (e.touches.length === 2) {
                this.isScrubbing = false;
                state.isScrubbing = false;
                isPinchZooming = true;
                initialPinchDist = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
                initialPxPerSec = this.pxPerSec;
                e.preventDefault();
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (this.isScrubbing && e.touches.length === 1) {
                handleRulerScrub(e.touches[0].clientX);
            } else if (isPinchZooming && e.touches.length === 2) {
                e.preventDefault();
                const dist = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
                if (initialPinchDist > 0) {
                    const factor = dist / initialPinchDist;
                    this.pxPerSec = Math.round(Utils.clamp(initialPxPerSec * factor, 20, 200));
                    state.timelineZoom = this.pxPerSec;
                    const zoomSlider = this.container.querySelector('#timeline-zoom-slider');
                    if (zoomSlider) zoomSlider.value = this.pxPerSec;
                    this.render();
                }
            }
        }, { passive: false });

        window.addEventListener('touchend', () => {
            this.isScrubbing = false;
            state.isScrubbing = false;
            isPinchZooming = false;
        });
    }

    initListeners() {
        events.on('project:loaded', () => this.render());
        events.on('project:updated', () => this.render());
        events.on('clip:selected', () => this.highlightSelectedClip());

        events.on('timeline:seek', ({ time }) => {
            this.updatePlayheadPosition(time);
            this.updateTimeDisplay(time);
        });
    }

    updateTimeDisplay(time) {
        if (!this.timeDisplay) return;
        const currentStr = Utils.formatTime(time, true, (state.project && state.project.fps) || 30);
        const durationStr = Utils.formatTime(state.duration, true, (state.project && state.project.fps) || 30);
        this.timeDisplay.textContent = `${currentStr} / ${durationStr}`;
    }

    updatePlayheadPosition(time) {
        if (!this.playheadEl) return;
        const leftPx = time * this.pxPerSec;
        this.playheadEl.style.left = `${leftPx}px`;

        // Auto-scroll if playhead moves beyond right edge during playback
        if (state.isPlaying && this.scrollArea) {
            const scrollLeft = this.scrollArea.scrollLeft;
            const viewWidth = this.scrollArea.clientWidth;
            if (leftPx > scrollLeft + viewWidth - 50) {
                this.scrollArea.scrollLeft = leftPx - 100;
            }
        }
    }

    /**
     * Master render function for the timeline
     */
    render() {
        const project = state.project;
        if (!project) return;

        const totalWidth = Math.max(project.duration * this.pxPerSec + 200, 800);

        // 1. Render Ruler Canvas
        this.renderRuler(totalWidth, project.duration);

        // 2. Render Track Headers
        this.renderTrackHeaders(project.tracks);

        // 3. Render Track Lanes & Clips
        this.renderTrackLanes(project.tracks, project.clips, totalWidth);

        // 4. Update Playhead
        this.updatePlayheadPosition(state.currentTime);
        this.updateTimeDisplay(state.currentTime);
        this.highlightSelectedClip();
    }

    /**
     * Draw Time Ruler
     */
    renderRuler(totalWidth, duration) {
        if (!this.rulerCanvas) return;
        this.rulerCanvas.width = totalWidth;
        this.rulerCanvas.height = 28;
        const ctx = this.rulerCanvas.getContext('2d');

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, totalWidth, 28);

        ctx.strokeStyle = '#334155';
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px Inter, sans-serif';
        ctx.lineWidth = 1;

        // Dynamic tick interval based on zoom
        let majorSec = 1;
        if (this.pxPerSec < 35) majorSec = 5;
        if (this.pxPerSec > 90) majorSec = 0.5;

        const maxSec = Math.ceil(duration) + 5;
        for (let s = 0; s <= maxSec; s += (majorSec / 4)) {
            const x = s * this.pxPerSec;
            const isMajor = Math.abs(s % majorSec) < 0.01;
            const tickHeight = isMajor ? 14 : 6;

            ctx.beginPath();
            ctx.moveTo(x, 28);
            ctx.lineTo(x, 28 - tickHeight);
            ctx.stroke();

            if (isMajor) {
                const timeText = Utils.formatTime(s, false);
                ctx.fillText(timeText, x + 3, 14);
            }
        }
    }

    /**
     * Render Left Track Headers
     */
    renderTrackHeaders(tracks) {
        if (!this.headersContainer) return;
        this.headersContainer.innerHTML = tracks.map(track => {
            const typeIcons = {
                video: '🎬',
                text: '🔤',
                overlay: '✨',
                audio: '🎵'
            };
            return `
                <div class="track-header" data-track-id="${track.id}">
                    <span class="track-type-icon">${typeIcons[track.type] || '📁'}</span>
                    <span class="track-title" title="${track.name}">${track.name}</span>
                    <div class="track-controls">
                        <button class="track-btn ${track.visible ? '' : 'is-off'}" data-action="toggle-visible" title="Toggle Visibility">👁</button>
                        <button class="track-btn ${track.locked ? 'is-active' : ''}" data-action="toggle-lock" title="Toggle Lock">🔒</button>
                        ${track.type === 'audio' ? `<button class="track-btn ${track.muted ? 'is-active' : ''}" data-action="toggle-mute" title="Mute Track">🔇</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        // Attach header button events
        this.headersContainer.querySelectorAll('.track-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const trackId = btn.closest('.track-header').dataset.trackId;
                const action = btn.dataset.action;
                if (action === 'toggle-visible') projectManager.toggleTrackProp(trackId, 'visible');
                if (action === 'toggle-lock') projectManager.toggleTrackProp(trackId, 'locked');
                if (action === 'toggle-mute') projectManager.toggleTrackProp(trackId, 'muted');
            });
        });
    }

    /**
     * Render Timeline Track Lanes & Clip Elements
     */
    renderTrackLanes(tracks, clips, totalWidth) {
        if (!this.tracksContainer) return;

        this.tracksContainer.style.width = `${totalWidth}px`;
        this.tracksContainer.innerHTML = tracks.map(track => `
            <div class="timeline-lane ${track.type}-lane" data-track-id="${track.id}" style="width: ${totalWidth}px;"></div>
        `).join('');

        // Place clips inside their respective lanes
        for (const clip of clips) {
            const lane = this.tracksContainer.querySelector(`.timeline-lane[data-track-id="${clip.trackId}"]`);
            if (!lane) continue;

            const clipEl = document.createElement('div');
            clipEl.className = `timeline-clip clip-${clip.type}`;
            clipEl.dataset.clipId = clip.id;

            const leftPx = clip.startTime * this.pxPerSec;
            const widthPx = Math.max(12, clip.duration * this.pxPerSec);

            clipEl.style.left = `${leftPx}px`;
            clipEl.style.width = `${widthPx}px`;

            let innerPreview = '';
            if (clip.type === 'audio') {
                innerPreview = `<canvas class="audio-waveform-canvas" width="${Math.floor(widthPx)}" height="36"></canvas>`;
            } else if (clip.thumbnail) {
                innerPreview = `<img class="clip-thumb" src="${clip.thumbnail}" alt="" />`;
            }

            clipEl.innerHTML = `
                <div class="clip-trim-handle trim-left" title="Trim Start"></div>
                <div class="clip-content">
                    ${innerPreview}
                    <span class="clip-label">${clip.name}</span>
                    <span class="clip-dur-badge">${clip.duration.toFixed(1)}s</span>
                </div>
                <div class="clip-trim-handle trim-right" title="Trim End"></div>
            `;

            lane.appendChild(clipEl);

            // Render waveform if audio
            if (clip.type === 'audio') {
                const canvas = clipEl.querySelector('.audio-waveform-canvas');
                this.renderClipWaveform(clip, canvas);
            }

            this.attachClipEvents(clipEl, clip);
        }
    }

    /**
     * Draw waveform for audio clips
     */
    async renderClipWaveform(clip, canvas) {
        if (!canvas) return;
        let buffer = audioEngine.bufferCache.get(clip.src || clip.id);
        if (!buffer && clip.presetMusic) {
            buffer = await audioEngine.getSynthesizedTrack(clip.presetMusic);
        }
        if (buffer) {
            const peaks = WaveformRenderer.extractPeaks(buffer, Math.floor(canvas.width / 3));
            WaveformRenderer.drawWaveform(canvas, peaks, '#0284c7', '#38bdf8', 0);
        }
    }

    /**
     * Attach dragging and trimming handlers to clip DOM with Touch and Mouse support
     */
    attachClipEvents(clipEl, clip) {
        const handleStart = (clientX, targetEl) => {
            state.selectClip(clip.id);
            if (navigator.vibrate) navigator.vibrate(10);

            if (targetEl.classList.contains('trim-left')) {
                this.startTrim(clientX, clip, 'left');
            } else if (targetEl.classList.contains('trim-right')) {
                this.startTrim(clientX, clip, 'right');
            } else {
                this.startMove(clientX, clip);
            }
        };

        // Mouse click/drag
        clipEl.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            handleStart(e.clientX, e.target);
        });

        // Touch tap/drag
        clipEl.addEventListener('touchstart', (e) => {
            e.stopPropagation();
            if (e.touches.length === 1) {
                handleStart(e.touches[0].clientX, e.target);
            }
        }, { passive: true });
    }

    startTrim(startX, clip, side) {
        this.trimMode = side;
        this.draggedClipId = clip.id;
        this.dragStartX = startX;
        this.clipStartSnapshot = {
            startTime: clip.startTime,
            duration: clip.duration,
            sourceStart: clip.sourceStart || 0
        };

        const onMove = (clientX) => {
            const deltaSec = (clientX - this.dragStartX) / this.pxPerSec;
            if (this.trimMode === 'left') {
                const playbackRate = clip.type === 'video' ? (Number(clip.playbackRate) || 1) : 1;
                const earliestStart = clip.type === 'video'
                    ? Math.max(0, this.clipStartSnapshot.startTime - this.clipStartSnapshot.sourceStart / playbackRate)
                    : 0;
                const newStart = Math.max(earliestStart, this.clipStartSnapshot.startTime + deltaSec);
                const newDur = Math.max(0.2, this.clipStartSnapshot.duration - (newStart - this.clipStartSnapshot.startTime));
                const updates = { startTime: newStart, duration: newDur };
                if (clip.type === 'video') {
                    updates.sourceStart = this.clipStartSnapshot.sourceStart + (newStart - this.clipStartSnapshot.startTime) * playbackRate;
                }
                projectManager.updateClip(clip.id, updates, false);
            } else if (this.trimMode === 'right') {
                let newDur = Math.max(0.2, this.clipStartSnapshot.duration + deltaSec);
                if (clip.type === 'video' && clip.sourceDuration) {
                    const playbackRate = Number(clip.playbackRate) || 1;
                    const availableDuration = (clip.sourceDuration - this.clipStartSnapshot.sourceStart) / playbackRate;
                    newDur = Math.max(0.05, Math.min(newDur, availableDuration));
                }
                projectManager.updateClip(clip.id, { duration: newDur }, false);
            }
        };

        const onMouseMove = (e) => onMove(e.clientX);
        const onTouchMove = (e) => {
            if (e.touches.length === 1) onMove(e.touches[0].clientX);
        };

        const onEnd = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onEnd);
            this.trimMode = null;
            this.draggedClipId = null;
            state.recordSnapshot('Trim Clip');
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchend', onEnd);
    }

    startMove(startX, clip) {
        this.trimMode = 'move';
        this.draggedClipId = clip.id;
        this.dragStartX = startX;
        this.clipStartSnapshot = { startTime: clip.startTime, trackId: clip.trackId };

        let hasSnapped = false;

        const onMove = (clientX) => {
            let deltaSec = (clientX - this.dragStartX) / this.pxPerSec;
            let targetStart = Math.max(0, this.clipStartSnapshot.startTime + deltaSec);

            // Snapping to playhead or 0
            if (state.snapEnabled) {
                if (Math.abs(targetStart - state.currentTime) < 0.15) {
                    targetStart = state.currentTime;
                    if (!hasSnapped && navigator.vibrate) navigator.vibrate(8);
                    hasSnapped = true;
                } else if (Math.abs(targetStart - 0) < 0.15) {
                    targetStart = 0;
                    if (!hasSnapped && navigator.vibrate) navigator.vibrate(8);
                    hasSnapped = true;
                } else {
                    hasSnapped = false;
                }
            }

            projectManager.updateClip(clip.id, { startTime: targetStart }, false);
        };

        const onMouseMove = (e) => onMove(e.clientX);
        const onTouchMove = (e) => {
            if (e.touches.length === 1) onMove(e.touches[0].clientX);
        };

        const onEnd = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onEnd);
            this.trimMode = null;
            this.draggedClipId = null;
            state.recordSnapshot('Move Clip');
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchend', onEnd);
    }

    highlightSelectedClip() {
        if (!this.tracksContainer) return;
        this.tracksContainer.querySelectorAll('.timeline-clip').forEach(el => {
            if (el.dataset.clipId === state.selectedClipId) {
                el.classList.add('selected');
            } else {
                el.classList.remove('selected');
            }
        });
    }
}
