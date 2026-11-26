/**
 * Professional Video Studio - Project Manager
 * Coordinates project operations, clip manipulation, splitting, trimming, and autosaving.
 */

import { state } from './state-manager.js';
import { events } from './event-manager.js';
import { ProjectStorage, ASPECT_RATIOS } from '../storage/project-storage.js';
import { Utils } from '../../assets/js/utils.js';

export class ProjectManager {
    constructor() {
        this.autoSaveTimer = null;
        this.autoSaveInterval = 15000; // 15 seconds
        this.isDirty = false;
        this.initAutoSave();
    }

    initAutoSave() {
        this.autoSaveTimer = setInterval(() => {
            if (this.isDirty && state.project && !state.isExporting) {
                this.saveCurrentProject(true);
            }
        }, this.autoSaveInterval);
    }

    /**
     * Set active project
     */
    async openProject(id) {
        const project = await ProjectStorage.load(id);
        state.setProject(project);
        this.isDirty = false;
        return project;
    }

    /**
     * Create brand new project
     */
    async createNewProject(title = 'Untitled Project', aspectRatio = '16:9') {
        const project = ProjectStorage.createDefaultProject(title, aspectRatio);
        await ProjectStorage.save(project);
        state.setProject(project);
        this.isDirty = false;
        return project;
    }

    /**
     * Save active project to DB
     */
    async saveCurrentProject(isAuto = false) {
        if (!state.project) return;
        try {
            await ProjectStorage.save(state.project);
            this.isDirty = false;
            events.emit('project:saved', { project: state.project, isAuto });
            if (!isAuto) {
                Utils.showToast('Project saved successfully!', 'success');
            }
        } catch (err) {
            console.error('Save failed:', err);
            if (!isAuto) Utils.showToast('Failed to save project', 'error');
        }
    }

    /**
     * Change project aspect ratio
     */
    setAspectRatio(aspectRatio) {
        const project = state.project;
        if (!project || !ASPECT_RATIOS[aspectRatio]) return;

        state.recordSnapshot('Change Aspect Ratio');
        project.aspectRatio = aspectRatio;
        project.width = ASPECT_RATIOS[aspectRatio].width;
        project.height = ASPECT_RATIOS[aspectRatio].height;
        this.isDirty = true;

        events.emit('project:updated', project);
        events.emit('canvas:resize', { width: project.width, height: project.height });
    }

    /**
     * Set project duration
     */
    setDuration(duration) {
        const project = state.project;
        if (!project || duration <= 0) return;

        state.recordSnapshot('Change Duration');
        project.duration = Math.max(1, duration);
        state.duration = project.duration;
        this.isDirty = true;

        events.emit('project:updated', project);
    }

    // ==================== CLIP OPERATIONS ====================

    /**
     * Add a clip to a track
     */
    addClip(clipData) {
        const project = state.project;
        if (!project) return null;

        state.recordSnapshot('Add Clip');

        const clipType = clipData.type || 'image';
        const newClip = {
            id: clipData.id || Utils.generateId('clip'),
            trackId: clipData.trackId || (project.tracks[0] ? project.tracks[0].id : 'track_video_1'),
            type: clipType, // 'image' | 'video' | 'text' | 'audio' | 'shape'
            name: clipData.name || 'New Clip',
            startTime: typeof clipData.startTime === 'number' ? clipData.startTime : state.currentTime,
            duration: clipData.duration || 3.0,
            src: clipData.src || '',
            thumbnail: clipData.thumbnail || '',
            ...(clipType === 'video' ? {
                assetId: clipData.assetId || null,
                sourceDuration: clipData.sourceDuration || clipData.duration || 0,
                sourceStart: Math.max(0, Number(clipData.sourceStart) || 0),
                playbackRate: Utils.clamp(Number(clipData.playbackRate) || 1, 0.25, 4)
            } : {}),
            transform: {
                x: 0.5,
                y: 0.5,
                width: 1.0,
                height: 1.0,
                scale: 1.0,
                rotation: 0,
                opacity: 1.0,
                fit: 'cover',
                ...(clipData.transform || {})
            },
            text: {
                content: clipData.type === 'text' ? (clipData.content || 'Your Text Here') : '',
                font: 'Poppins',
                size: 60,
                weight: '700',
                color: '#ffffff',
                bgColor: 'transparent',
                align: 'center',
                strokeColor: '#000000',
                strokeWidth: 0,
                shadowColor: 'rgba(0,0,0,0.6)',
                shadowBlur: 8,
                letterSpacing: 0,
                lineHeight: 1.2,
                animation: 'fade', // 'typewriter', 'bounce', 'wave', 'glow', etc.
                ...(clipData.text || {})
            },
            animation: {
                in: 'fade',
                inDuration: 0.5,
                out: 'fade',
                outDuration: 0.5,
                camera: 'none', // 'kenburns', 'zoomin', 'zoomout', 'panleft', etc.
                cameraIntensity: 0.15,
                ...(clipData.animation || {})
            },
            transition: {
                type: 'none',
                duration: 0.5,
                ...(clipData.transition || {})
            },
            filters: {
                brightness: 100,
                contrast: 100,
                saturate: 100,
                blur: 0,
                sepia: 0,
                grayscale: 0,
                vignette: 0,
                particles: 'none',
                ...(clipData.filters || {})
            },
            audio: {
                volume: 1.0,
                fadeIn: 0.0,
                fadeOut: 0.0,
                mute: false,
                loop: false,
                ...(clipData.audio || {})
            }
        };

        // Automatically expand project duration if clip exceeds current duration
        if (newClip.startTime + newClip.duration > project.duration) {
            project.duration = Math.ceil(newClip.startTime + newClip.duration);
            state.duration = project.duration;
        }

        project.clips.push(newClip);
        this.isDirty = true;

        state.selectClip(newClip.id);
        events.emit('project:updated', project);
        events.emit('clip:added', newClip);

        return newClip;
    }

    /**
     * Update clip properties
     */
    updateClip(clipId, updates, recordHistory = true) {
        const project = state.project;
        if (!project) return;

        const clip = project.clips.find(c => c.id === clipId);
        if (!clip) return;

        if (recordHistory) {
            state.recordSnapshot('Update Clip');
        }

        // Deep merge updates
        for (const key of Object.keys(updates)) {
            if (typeof updates[key] === 'object' && updates[key] !== null && !Array.isArray(updates[key])) {
                clip[key] = { ...(clip[key] || {}), ...updates[key] };
            } else {
                clip[key] = updates[key];
            }
        }

        // Check if clip expanded project duration
        if (clip.startTime + clip.duration > project.duration) {
            project.duration = Math.ceil(clip.startTime + clip.duration);
            state.duration = project.duration;
        }

        this.isDirty = true;
        events.emit('clip:updated', { clipId, clip });
        events.emit('project:updated', project);
    }

    /**
     * Delete clip by ID
     */
    deleteClip(clipId) {
        const project = state.project;
        if (!project) return;

        const index = project.clips.findIndex(c => c.id === clipId);
        if (index === -1) return;

        state.recordSnapshot('Delete Clip');
        const [removed] = project.clips.splice(index, 1);

        if (state.selectedClipId === clipId) {
            state.deselectClip();
        }

        this.isDirty = true;
        events.emit('clip:deleted', removed);
        events.emit('project:updated', project);
    }

    /**
     * Duplicate selected clip
     */
    duplicateClip(clipId) {
        const project = state.project;
        if (!project) return null;

        const clip = project.clips.find(c => c.id === clipId);
        if (!clip) return null;

        state.recordSnapshot('Duplicate Clip');

        const clone = JSON.parse(JSON.stringify(clip));
        clone.id = Utils.generateId('clip');
        clone.name = `${clip.name} (Copy)`;
        // Place right after original or offset by 0.5s
        clone.startTime = clip.startTime + clip.duration;

        if (clone.startTime + clone.duration > project.duration) {
            project.duration = Math.ceil(clone.startTime + clone.duration);
            state.duration = project.duration;
        }

        project.clips.push(clone);
        this.isDirty = true;

        state.selectClip(clone.id);
        events.emit('clip:added', clone);
        events.emit('project:updated', project);

        return clone;
    }

    /**
     * Split clip at playhead
     */
    splitClipAtPlayhead(clipId = state.selectedClipId, splitTime = state.currentTime) {
        const project = state.project;
        if (!project) return null;

        const clip = project.clips.find(c => c.id === clipId);
        if (!clip) return null;

        // Split time must be strictly within clip boundaries
        if (splitTime <= clip.startTime + 0.1 || splitTime >= (clip.startTime + clip.duration - 0.1)) {
            Utils.showToast('Playhead must be inside the clip to split', 'warning');
            return null;
        }

        state.recordSnapshot('Split Clip');

        const originalDuration = clip.duration;
        const firstHalfDuration = splitTime - clip.startTime;
        const secondHalfDuration = originalDuration - firstHalfDuration;

        // First clip becomes the first half
        clip.duration = firstHalfDuration;

        // Create second clip
        const secondClip = JSON.parse(JSON.stringify(clip));
        secondClip.id = Utils.generateId('clip');
        secondClip.startTime = splitTime;
        secondClip.duration = secondHalfDuration;
        secondClip.name = `${clip.name} (Part 2)`;
        if (clip.type === 'video') {
            secondClip.sourceStart = (clip.sourceStart || 0) + firstHalfDuration * (Number(clip.playbackRate) || 1);
        }

        project.clips.push(secondClip);
        this.isDirty = true;

        state.selectClip(secondClip.id);
        events.emit('clip:updated', { clipId: clip.id, clip });
        events.emit('clip:added', secondClip);
        events.emit('project:updated', project);

        Utils.showToast('Clip split successfully', 'info');
        return [clip, secondClip];
    }

    // ==================== TRACK OPERATIONS ====================

    /**
     * Add new track
     */
    addTrack(name = 'New Track', type = 'video') {
        const project = state.project;
        if (!project) return null;

        state.recordSnapshot('Add Track');
        const track = {
            id: Utils.generateId('track'),
            name,
            type, // 'video' | 'text' | 'audio' | 'overlay'
            visible: true,
            locked: false,
            muted: false
        };

        // Video / text tracks go to top, audio goes to bottom
        if (type === 'audio') {
            project.tracks.push(track);
        } else {
            project.tracks.unshift(track);
        }

        this.isDirty = true;
        events.emit('project:updated', project);
        return track;
    }

    /**
     * Toggle track property (visible, locked, muted)
     */
    toggleTrackProp(trackId, prop) {
        const project = state.project;
        if (!project) return;

        const track = project.tracks.find(t => t.id === trackId);
        if (!track || typeof track[prop] === 'undefined') return;

        state.recordSnapshot(`Toggle Track ${prop}`);
        track[prop] = !track[prop];
        this.isDirty = true;
        events.emit('track:updated', { trackId, track });
        events.emit('project:updated', project);
    }
}

export const projectManager = new ProjectManager();
