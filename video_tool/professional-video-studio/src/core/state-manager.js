/**
 * Professional Video Studio - State Manager
 * Reactive state store with comprehensive Undo/Redo history tracking.
 */

import { events } from './event-manager.js';

export class StateManager {
    constructor() {
        this.project = null;

        // Playback state
        this.currentTime = 0;
        this.isPlaying = false;
        this.duration = 10;
        this.playbackRate = 1.0;
        this.loop = false;

        // Selection & UI state
        this.selectedClipId = null;
        this.selectedTrackId = null;
        this.timelineZoom = 50; // pixels per second
        this.snapEnabled = true;
        this.isScrubbing = false;
        this.isExporting = false;

        // Undo / Redo History
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistory = 50;
        this.isApplyingHistory = false;
    }

    /**
     * Set the current project and reset history
     */
    setProject(project) {
        this.project = project;
        this.duration = project.duration || 10;
        this.currentTime = 0;
        this.selectedClipId = null;
        this.selectedTrackId = null;
        this.undoStack = [];
        this.redoStack = [];

        events.emit('project:loaded', this.project);
        events.emit('timeline:seek', { time: 0 });
    }

    /**
     * Get active project
     */
    getProject() {
        return this.project;
    }

    /**
     * Get selected clip object
     */
    getSelectedClip() {
        if (!this.project || !this.selectedClipId) return null;
        return this.project.clips.find(c => c.id === this.selectedClipId) || null;
    }

    /**
     * Select a clip
     */
    selectClip(clipId) {
        if (this.selectedClipId === clipId) return;
        this.selectedClipId = clipId;
        const clip = this.getSelectedClip();
        events.emit('clip:selected', { clipId, clip });
    }

    /**
     * Deselect current clip
     */
    deselectClip() {
        if (!this.selectedClipId) return;
        this.selectedClipId = null;
        events.emit('clip:selected', { clipId: null, clip: null });
    }

    /**
     * Set current playhead time
     */
    setCurrentTime(time, source = 'user') {
        const clamped = Math.max(0, Math.min(time, this.duration));
        this.currentTime = clamped;
        events.emit('timeline:seek', { time: clamped, source });
    }

    /**
     * Set playback state
     */
    setIsPlaying(playing) {
        if (this.isPlaying === playing) return;
        this.isPlaying = playing;
        events.emit('playback:change', { isPlaying: playing });
    }

    /**
     * Toggle play/pause
     */
    togglePlay() {
        if (this.currentTime >= this.duration && !this.isPlaying) {
            this.setCurrentTime(0);
        }
        this.setIsPlaying(!this.isPlaying);
    }

    /**
     * Save snapshot of project for Undo
     */
    recordSnapshot(actionName = 'Edit') {
        if (this.isApplyingHistory || !this.project) return;

        // Clone project state
        const snapshot = JSON.stringify(this.project);
        this.undoStack.push({
            name: actionName,
            data: snapshot,
            selectedClipId: this.selectedClipId,
            time: this.currentTime
        });

        if (this.undoStack.length > this.maxHistory) {
            this.undoStack.shift();
        }

        // Clear redo stack on new action
        this.redoStack = [];
        events.emit('history:change', {
            canUndo: this.undoStack.length > 0,
            canRedo: false
        });
    }

    /**
     * Undo last action
     */
    undo() {
        if (this.undoStack.length === 0 || !this.project) return;

        this.isApplyingHistory = true;

        // Push current state to redo
        this.redoStack.push({
            data: JSON.stringify(this.project),
            selectedClipId: this.selectedClipId,
            time: this.currentTime
        });

        const state = this.undoStack.pop();
        this.project = JSON.parse(state.data);
        this.selectedClipId = state.selectedClipId;
        this.duration = this.project.duration;

        this.isApplyingHistory = false;

        events.emit('project:updated', this.project);
        events.emit('clip:selected', { clipId: this.selectedClipId, clip: this.getSelectedClip() });
        events.emit('history:change', {
            canUndo: this.undoStack.length > 0,
            canRedo: this.redoStack.length > 0
        });
    }

    /**
     * Redo previously undone action
     */
    redo() {
        if (this.redoStack.length === 0 || !this.project) return;

        this.isApplyingHistory = true;

        // Push current state to undo
        this.undoStack.push({
            data: JSON.stringify(this.project),
            selectedClipId: this.selectedClipId,
            time: this.currentTime
        });

        const state = this.redoStack.pop();
        this.project = JSON.parse(state.data);
        this.selectedClipId = state.selectedClipId;
        this.duration = this.project.duration;

        this.isApplyingHistory = false;

        events.emit('project:updated', this.project);
        events.emit('clip:selected', { clipId: this.selectedClipId, clip: this.getSelectedClip() });
        events.emit('history:change', {
            canUndo: this.undoStack.length > 0,
            canRedo: this.redoStack.length > 0
        });
    }
}

export const state = new StateManager();
