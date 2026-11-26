/**
 * Professional Video Studio - High-Performance Canvas Renderer
 * Renders multi-layer composite frames with camera animation, transitions, filters, audio visualizers, and timers.
 */

import { state } from '../core/state-manager.js';
import { events } from '../core/event-manager.js';
import { animationEngine } from '../animation/animation-engine.js';
import { db } from '../storage/indexeddb.js';
import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';

export class CanvasRenderer {
    constructor(canvasElement) {
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d', { alpha: false, desynchronized: true });
        this.imageElementCache = new Map();
        this.videoElementCache = new Map();
        this.selectedClipBounds = null;

        this.isInteracting = false;
        this.dragMode = null;
        this.dragStart = { mouseX: 0, mouseY: 0, clipX: 0, clipY: 0 };

        this.initCanvasEvents();
        events.on('project:loaded', () => this.cleanupVideoCache());
        events.on('project:updated', () => this.cleanupVideoCache());
        events.on('playback:change', ({ isPlaying }) => {
            if (!isPlaying) this.pauseVideoElements();
        });
    }

    async getImage(src) {
        if (!src) return null;
        if (this.imageElementCache.has(src)) {
            return this.imageElementCache.get(src);
        }
        try {
            const img = await Utils.loadImage(src);
            this.imageElementCache.set(src, img);
            return img;
        } catch (err) {
            console.warn('Failed to load image for canvas:', err);
            return null;
        }
    }

    setDimensions(width, height) {
        if (this.canvas.width !== width || this.canvas.height !== height) {
            this.canvas.width = width;
            this.canvas.height = height;
        }
    }

    ensureVideoElement(clip) {
        if (this.videoElementCache.has(clip.id)) {
            return this.videoElementCache.get(clip.id);
        }

        const video = document.createElement('video');
        video.preload = 'auto';
        video.playsInline = true;
        video.muted = false;
        video.setAttribute('aria-hidden', 'true');
        const record = {
            element: video,
            ready: false,
            error: null,
            objectUrl: null,
            audioConnectionPromise: null,
            playPending: false
        };
        this.videoElementCache.set(clip.id, record);

        record.promise = (async () => {
            let source = clip.src || '';
            if (clip.assetId) {
                const asset = await db.getAsset(clip.assetId);
                if (!asset) throw new Error(`Video media "${clip.name}" is no longer in the library`);
                if (asset.blob instanceof Blob) {
                    record.objectUrl = URL.createObjectURL(asset.blob);
                    source = record.objectUrl;
                } else if (asset.src) {
                    source = asset.src;
                }
            }
            if (!source) throw new Error(`Video media "${clip.name}" has no playable source`);

            await new Promise((resolve, reject) => {
                video.addEventListener('loadeddata', resolve, { once: true });
                video.addEventListener('error', () => reject(new Error(`The browser could not decode "${clip.name}"`)), { once: true });
                video.addEventListener('seeked', () => {
                    if (!state.isPlaying && !state.isExporting) this.renderFrame(state.currentTime);
                });
                video.src = source;
                video.load();
            });

            record.ready = true;
            this.renderFrame(state.currentTime);
            return video;
        })().catch(error => {
            record.error = error;
            console.error('Video preview load failed:', error);
            Utils.showToast(error.message, 'error');
            return null;
        });

        return record;
    }

    connectVideoAudio(record, clip) {
        if (!record.audioConnectionPromise) {
            const volume = clip.audio && clip.audio.mute ? 0 : (clip.audio && clip.audio.volume !== undefined ? clip.audio.volume : 1);
            record.audioConnectionPromise = audioEngine.connectMediaElement(record.element, clip.id, volume)
                .catch(error => {
                    console.warn('Video audio could not be connected to the studio mixer:', error);
                    return null;
                });
        }
        return record.audioConnectionPromise;
    }

    getVideoTime(clip, timelineTime, video) {
        const rate = Utils.clamp(Number(clip.playbackRate) || 1, 0.25, 4);
        const sourceTime = Math.max(0, (Number(clip.sourceStart) || 0) + (timelineTime - clip.startTime) * rate);
        return Number.isFinite(video.duration) ? Math.min(sourceTime, Math.max(0, video.duration - 0.04)) : sourceTime;
    }

    syncVideoElements(time) {
        const project = state.project;
        if (!project) return;
        const activeClips = project.clips.filter(clip =>
            clip.type === 'video' && time >= clip.startTime && time < clip.startTime + clip.duration
        );
        const activeIds = new Set(activeClips.map(clip => clip.id));

        for (const [clipId, record] of this.videoElementCache) {
            if (!activeIds.has(clipId)) record.element.pause();
        }

        for (const clip of activeClips) {
            const record = this.ensureVideoElement(clip);
            if (!record.ready) continue;

            const video = record.element;
            const targetTime = this.getVideoTime(clip, time, video);
            video.playbackRate = Utils.clamp(Number(clip.playbackRate) || 1, 0.25, 4);

            if (state.isPlaying) {
                if (Math.abs(video.currentTime - targetTime) > 0.4 && !video.seeking) {
                    video.currentTime = targetTime;
                }
                if (video.paused && !record.playPending) {
                    record.playPending = true;
                    this.connectVideoAudio(record, clip)
                        .then(() => state.isPlaying ? video.play() : null)
                        .catch(error => console.warn('Video preview playback was blocked:', error))
                        .finally(() => { record.playPending = false; });
                }
            } else {
                video.pause();
                if (Math.abs(video.currentTime - targetTime) > 0.04 && !video.seeking) {
                    video.currentTime = targetTime;
                }
            }
        }
    }

    async prepareFrame(time, shouldPlay = false) {
        const project = state.project;
        if (!project) return;

        const activeClips = project.clips.filter(clip =>
            clip.type === 'video' && time >= clip.startTime && time < clip.startTime + clip.duration
        );
        const activeIds = new Set(activeClips.map(clip => clip.id));

        for (const [clipId, record] of this.videoElementCache) {
            if (!activeIds.has(clipId)) record.element.pause();
        }

        for (const clip of activeClips) {
            const record = this.ensureVideoElement(clip);
            const video = await record.promise;
            if (!video) throw record.error || new Error(`Unable to prepare "${clip.name}" for export`);

            const targetTime = this.getVideoTime(clip, time, video);
            video.playbackRate = Utils.clamp(Number(clip.playbackRate) || 1, 0.25, 4);
            if (video.seeking || Math.abs(video.currentTime - targetTime) > 0.04) {
                video.pause();
                await new Promise((resolve, reject) => {
                    const timeout = setTimeout(() => reject(new Error(`Timed out seeking "${clip.name}"`)), 5000);
                    const finish = () => {
                        clearTimeout(timeout);
                        video.removeEventListener('seeked', finish);
                        resolve();
                    };
                    video.addEventListener('seeked', finish, { once: true });
                    if (!video.seeking) video.currentTime = targetTime;
                });
            }

            if (shouldPlay) {
                await this.connectVideoAudio(record, clip);
                await video.play();
            } else {
                video.pause();
            }
        }
    }

    cleanupVideoCache() {
        const activeIds = new Set((state.project && state.project.clips || [])
            .filter(clip => clip.type === 'video')
            .map(clip => clip.id));

        for (const [clipId, record] of this.videoElementCache) {
            if (activeIds.has(clipId)) continue;
            record.element.pause();
            audioEngine.disconnectMediaElement(clipId);
            if (record.objectUrl) URL.revokeObjectURL(record.objectUrl);
            this.videoElementCache.delete(clipId);
        }
    }

    pauseVideoElements() {
        for (const record of this.videoElementCache.values()) record.element.pause();
    }

    renderFrame(time = state.currentTime, targetCtx = this.ctx, isExport = false) {
        const project = state.project;
        if (!project) return;
        if (!isExport && !state.isExporting) this.syncVideoElements(time);

        const width = project.width || 1920;
        const height = project.height || 1080;

        if (targetCtx === this.ctx) {
            this.setDimensions(width, height);
        }

        // 1. Draw Background
        this.drawBackground(targetCtx, project, width, height, time);

        // 2. Tracks rendering from bottom to top
        const tracks = [...project.tracks].reverse();
        this.selectedClipBounds = null;

        for (const track of tracks) {
            if (!track.visible) continue;

            const activeClips = project.clips.filter(c => 
                c.trackId === track.id &&
                time >= c.startTime &&
                time <= (c.startTime + c.duration)
            );

            for (const clip of activeClips) {
                targetCtx.save();
                this.renderClip(targetCtx, clip, time, width, height, isExport);
                targetCtx.restore();
            }
        }

        // 3. Render Canvas Particle Overlay (Project level)
        if (project.overlayParticle && project.overlayParticle !== 'none') {
            animationEngine.particles.render(targetCtx, project.overlayParticle, time, width, height);
        }

        // 4. Draw Interactive Transform Controls
        if (!isExport && state.selectedClipId && this.selectedClipBounds) {
            this.drawSelectionHandles(targetCtx, this.selectedClipBounds);
        }
    }

    drawBackground(ctx, project, width, height, time) {
        ctx.save();
        if (project.backgroundType === 'gradient' && project.backgroundGradient) {
            const grad = ctx.createLinearGradient(0, 0, width, height);
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = grad;
        } else if (project.backgroundType === 'stars') {
            ctx.fillStyle = '#050508';
            ctx.fillRect(0, 0, width, height);
            animationEngine.particles.render(ctx, 'stars', time, width, height);
            ctx.restore();
            return;
        } else {
            ctx.fillStyle = project.backgroundColor || '#0a0a0f';
        }
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    renderClip(ctx, clip, time, canvasWidth, canvasHeight, isExport) {
        const clipElapsed = time - clip.startTime;
        const progress = clipElapsed / clip.duration;
        const isSelected = !isExport && state.selectedClipId === clip.id;

        const posX = (clip.transform.x !== undefined ? clip.transform.x : 0.5) * canvasWidth;
        const posY = (clip.transform.y !== undefined ? clip.transform.y : 0.5) * canvasHeight;
        const scale = clip.transform.scale !== undefined ? clip.transform.scale : 1.0;
        const rotation = (clip.transform.rotation || 0) * (Math.PI / 180);
        let opacity = clip.transform.opacity !== undefined ? clip.transform.opacity : 1.0;

        // Apply In / Out transitions
        const transInDur = clip.animation.inDuration || 0.5;
        if (clipElapsed < transInDur && clip.animation.in && clip.animation.in !== 'none') {
            animationEngine.transitions.apply(ctx, clip.animation.in, clipElapsed / transInDur, 'in', canvasWidth, canvasHeight);
        }

        const remaining = clip.duration - clipElapsed;
        const transOutDur = clip.animation.outDuration || 0.5;
        if (remaining < transOutDur && clip.animation.out && clip.animation.out !== 'none') {
            animationEngine.transitions.apply(ctx, clip.animation.out, remaining / transOutDur, 'out', canvasWidth, canvasHeight);
        }

        // Apply Camera Effects
        if (clip.animation.camera && clip.animation.camera !== 'none') {
            animationEngine.camera.apply(ctx, clip.animation.camera, progress, clip.animation.cameraIntensity || 0.15, canvasWidth, canvasHeight);
        }

        // Audio Visualizer Clip
        if (clip.type === 'visualizer') {
            animationEngine.visualizer.render(ctx, clip, time, canvasWidth, canvasHeight);
            if (isSelected) {
                this.selectedClipBounds = {
                    x: posX,
                    y: posY,
                    width: 320 * scale,
                    height: 180 * scale,
                    rotation: clip.transform.rotation || 0,
                    clip
                };
            }
            return;
        }

        // Countdown / Timer Clip
        if (clip.type === 'timer') {
            animationEngine.timer.render(ctx, clip, time, canvasWidth, canvasHeight);
            if (isSelected) {
                this.selectedClipBounds = {
                    x: posX,
                    y: posY,
                    width: 220 * scale,
                    height: 220 * scale,
                    rotation: clip.transform.rotation || 0,
                    clip
                };
            }
            return;
        }

        // Text Clip
        if (clip.type === 'text') {
            animationEngine.text.render(ctx, clip, time, canvasWidth, canvasHeight);
            if (isSelected) {
                this.selectedClipBounds = {
                    x: posX,
                    y: posY,
                    width: 400 * scale,
                    height: 120 * scale,
                    rotation: clip.transform.rotation || 0,
                    clip
                };
            }
            return;
        }

        // Visual Image / Video
        if (clip.type === 'image' || clip.type === 'video') {
            this.renderVisualClip(ctx, clip, posX, posY, scale, rotation, opacity, canvasWidth, canvasHeight, isSelected);
        }

        // Shape / Badge
        if (clip.type === 'shape') {
            this.renderShapeClip(ctx, clip, posX, posY, scale, rotation, opacity, canvasWidth, canvasHeight, isSelected);
        }

        // Particle Overlay attached to clip
        if (clip.filters && clip.filters.particles && clip.filters.particles !== 'none') {
            animationEngine.particles.render(ctx, clip.filters.particles, time, canvasWidth, canvasHeight);
        }

        // Vignette Filter
        if (clip.filters && clip.filters.vignette > 0) {
            animationEngine.renderVignette(ctx, clip.filters.vignette, canvasWidth, canvasHeight);
        }
    }

    renderVisualClip(ctx, clip, posX, posY, scale, rotation, opacity, canvasWidth, canvasHeight, isSelected) {
        let mediaElement;
        let isVideoFrame = false;
        if (clip.type === 'video') {
            const record = this.ensureVideoElement(clip);
            mediaElement = record.ready ? record.element : null;
            isVideoFrame = !!mediaElement;
            if (!mediaElement && clip.thumbnail) {
                mediaElement = this.imageElementCache.get(clip.thumbnail);
                if (!mediaElement) this.getImage(clip.thumbnail);
            }
        } else {
            mediaElement = this.imageElementCache.get(clip.src);
            if (!mediaElement && clip.src) this.getImage(clip.src);
        }
        if (!mediaElement) return;

        const natW = isVideoFrame ? mediaElement.videoWidth : mediaElement.naturalWidth;
        const natH = isVideoFrame ? mediaElement.videoHeight : mediaElement.naturalHeight;
        if (!natW || !natH || (!isVideoFrame && !mediaElement.complete)) return;
        const fit = clip.transform.fit || 'cover';

        let drawW = canvasWidth;
        let drawH = canvasHeight;

        if (fit === 'cover') {
            const canvasRatio = canvasWidth / canvasHeight;
            const imgRatio = natW / natH;
            if (imgRatio > canvasRatio) {
                drawH = canvasHeight;
                drawW = canvasHeight * imgRatio;
            } else {
                drawW = canvasWidth;
                drawH = canvasWidth / imgRatio;
            }
        } else if (fit === 'contain') {
            const canvasRatio = canvasWidth / canvasHeight;
            const imgRatio = natW / natH;
            if (imgRatio > canvasRatio) {
                drawW = canvasWidth;
                drawH = canvasWidth / imgRatio;
            } else {
                drawH = canvasHeight;
                drawW = canvasHeight * imgRatio;
            }
        }

        drawW *= scale;
        drawH *= scale;

        ctx.translate(posX, posY);
        ctx.rotate(rotation);
        ctx.globalAlpha *= Utils.clamp(opacity, 0, 1);

        const filterStr = animationEngine.buildFilterString(clip.filters);
        if (filterStr !== 'none') {
            ctx.filter = filterStr;
        }

        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

        if (isSelected) {
            this.selectedClipBounds = {
                x: posX,
                y: posY,
                width: drawW,
                height: drawH,
                rotation: clip.transform.rotation || 0,
                clip
            };
        }
    }

    renderShapeClip(ctx, clip, posX, posY, scale, rotation, opacity, canvasWidth, canvasHeight, isSelected) {
        const size = (clip.shapeSize || 200) * scale;
        const shapeType = clip.shapeType || 'rectangle';

        ctx.translate(posX, posY);
        ctx.rotate(rotation);
        ctx.globalAlpha *= Utils.clamp(opacity, 0, 1);
        ctx.fillStyle = clip.shapeColor || '#3b82f6';

        if (shapeType === 'rectangle') {
            ctx.fillRect(-size / 2, -size / 4, size, size / 2);
        } else if (shapeType === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
            ctx.fill();
        } else if (shapeType === 'star') {
            this.drawStar(ctx, 0, 0, 5, size / 2, size / 4);
            ctx.fill();
        }

        if (isSelected) {
            this.selectedClipBounds = {
                x: posX,
                y: posY,
                width: size,
                height: size,
                rotation: clip.transform.rotation || 0,
                clip
            };
        }
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
    }

    drawSelectionHandles(ctx, bounds) {
        ctx.save();
        ctx.translate(bounds.x, bounds.y);
        ctx.rotate((bounds.rotation * Math.PI) / 180);

        const hw = bounds.width / 2;
        const hh = bounds.height / 2;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 4]);
        ctx.strokeRect(-hw, -hh, bounds.width, bounds.height);

        ctx.setLineDash([]);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        const handleRadius = 7;

        const corners = [
            [-hw, -hh],
            [hw, -hh],
            [hw, hh],
            [-hw, hh]
        ];

        for (const [cx, cy] of corners) {
            ctx.beginPath();
            ctx.arc(cx, cy, handleRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(0, -hh);
        ctx.lineTo(0, -hh - 25);
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -hh - 25, handleRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    initCanvasEvents() {
        const getCanvasCoords = (clientX, clientY) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            return {
                x: (clientX - rect.left) * scaleX,
                y: (clientY - rect.top) * scaleY
            };
        };

        const handleStart = (clientX, clientY) => {
            const bounds = this.selectedClipBounds;
            if (!bounds || !bounds.clip) return false;

            const coords = getCanvasCoords(clientX, clientY);
            const dx = coords.x - bounds.x;
            const dy = coords.y - bounds.y;

            if (Math.abs(dx) <= bounds.width / 2 && Math.abs(dy) <= bounds.height / 2) {
                this.isInteracting = true;
                this.dragMode = 'move';
                this.dragStart = {
                    mouseX: coords.x,
                    mouseY: coords.y,
                    clipX: bounds.clip.transform.x !== undefined ? bounds.clip.transform.x : 0.5,
                    clipY: bounds.clip.transform.y !== undefined ? bounds.clip.transform.y : 0.5
                };
                if (navigator.vibrate) navigator.vibrate(10);
                return true;
            }
            return false;
        };

        const handleMove = (clientX, clientY) => {
            if (!this.isInteracting || !this.dragMode || !this.selectedClipBounds) return;

            const coords = getCanvasCoords(clientX, clientY);
            const clip = this.selectedClipBounds.clip;

            if (this.dragMode === 'move') {
                const deltaX = (coords.x - this.dragStart.mouseX) / this.canvas.width;
                const deltaY = (coords.y - this.dragStart.mouseY) / this.canvas.height;

                clip.transform.x = Utils.clamp(this.dragStart.clipX + deltaX, 0, 1);
                clip.transform.y = Utils.clamp(this.dragStart.clipY + deltaY, 0, 1);

                this.renderFrame();
                events.emit('clip:transformed', { clipId: clip.id, clip });
            }
        };

        const handleEnd = () => {
            if (this.isInteracting) {
                this.isInteracting = false;
                this.dragMode = null;
                events.emit('project:updated', state.project);
            }
        };

        // Mouse Events
        this.canvas.addEventListener('mousedown', (e) => {
            handleStart(e.clientX, e.clientY);
        });

        window.addEventListener('mousemove', (e) => {
            handleMove(e.clientX, e.clientY);
        });

        window.addEventListener('mouseup', handleEnd);

        // Touch & Gesture Events for Mobile
        let lastTapTime = 0;
        let initialPinchDistance = 0;
        let initialClipScale = 1.0;

        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                const touch = e.touches[0];
                const now = Date.now();
                // Double-tap to center clip
                if (now - lastTapTime < 300 && this.selectedClipBounds) {
                    const clip = this.selectedClipBounds.clip;
                    clip.transform.x = 0.5;
                    clip.transform.y = 0.5;
                    this.renderFrame();
                    events.emit('clip:transformed', { clipId: clip.id, clip });
                    if (navigator.vibrate) navigator.vibrate([15, 30, 15]);
                    e.preventDefault();
                    lastTapTime = 0;
                    return;
                }
                lastTapTime = now;

                if (handleStart(touch.clientX, touch.clientY)) {
                    e.preventDefault();
                }
            } else if (e.touches.length === 2 && this.selectedClipBounds) {
                // Two-finger pinch-to-scale gesture
                e.preventDefault();
                this.isInteracting = true;
                this.dragMode = 'pinch';
                const t1 = e.touches[0];
                const t2 = e.touches[1];
                initialPinchDistance = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
                initialClipScale = this.selectedClipBounds.clip.transform.scale !== undefined ? this.selectedClipBounds.clip.transform.scale : 1.0;
                if (navigator.vibrate) navigator.vibrate(12);
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (!this.isInteracting) return;
            if (this.dragMode === 'move' && e.touches.length === 1) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
                e.preventDefault();
            } else if (this.dragMode === 'pinch' && e.touches.length === 2 && this.selectedClipBounds) {
                e.preventDefault();
                const t1 = e.touches[0];
                const t2 = e.touches[1];
                const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
                if (initialPinchDistance > 0) {
                    const factor = currentDist / initialPinchDistance;
                    const clip = this.selectedClipBounds.clip;
                    clip.transform.scale = Math.round(Utils.clamp(initialClipScale * factor, 0.2, 5.0) * 100) / 100;
                    this.renderFrame();
                    events.emit('clip:transformed', { clipId: clip.id, clip });
                }
            }
        }, { passive: false });

        window.addEventListener('touchend', (e) => {
            if (this.isInteracting) {
                handleEnd();
            }
        });
        window.addEventListener('touchcancel', handleEnd);
    }
}
