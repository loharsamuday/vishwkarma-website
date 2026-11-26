/**
 * Professional Video Studio - Project Storage & Schema Manager
 * Handles project creation, serialization, autosave, JSON export/import and template hydration.
 */

import { db } from './indexeddb.js';
import { Utils } from '../../assets/js/utils.js';

export const ASPECT_RATIOS = {
    '16:9': { width: 1920, height: 1080, label: 'YouTube / Widescreen (16:9)' },
    '9:16': { width: 1080, height: 1920, label: 'TikTok / Instagram Reels (9:16)' },
    '1:1':  { width: 1080, height: 1080, label: 'Square Post (1:1)' },
    '4:5':  { width: 1080, height: 1350, label: 'Portrait Feed (4:5)' }
};

export class ProjectStorage {
    /**
     * Create a brand new project structure with default tracks
     */
    static createDefaultProject(title = 'Untitled Project', aspectRatio = '16:9') {
        const dims = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];
        const projectId = Utils.generateId('proj');

        return {
            id: projectId,
            version: '1.0.0',
            title,
            aspectRatio,
            width: dims.width,
            height: dims.height,
            fps: 30,
            duration: 10.0,
            backgroundColor: '#0a0a0f',
            backgroundType: 'color', // 'color' | 'gradient' | 'stars'
            backgroundGradient: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
            tracks: [
                { id: 'track_text_1', name: 'Text & Titles', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Overlays & FX', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Main Video / Images', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Background Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [],
            thumbnail: '',
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
    }

    /**
     * Save active project to IndexedDB
     */
    static async save(project) {
        if (!project || !project.id) throw new Error('Invalid project structure');
        project.updatedAt = Date.now();
        return await db.saveProject(project);
    }

    /**
     * Load project by ID
     */
    static async load(id) {
        const project = await db.getProject(id);
        if (!project) throw new Error(`Project ${id} not found`);
        return project;
    }

    /**
     * List all saved projects
     */
    static async listAll() {
        return await db.getAllProjects();
    }

    /**
     * Delete project by ID
     */
    static async delete(id) {
        return await db.deleteProject(id);
    }

    /**
     * Duplicate a project with new ID and "(Copy)" in title
     */
    static async duplicate(id) {
        const original = await this.load(id);
        const copy = JSON.parse(JSON.stringify(original));
        copy.id = Utils.generateId('proj');
        copy.title = `${original.title} (Copy)`;
        copy.createdAt = Date.now();
        copy.updatedAt = Date.now();
        await this.save(copy);
        return copy;
    }

    /**
     * Export project to downloadable JSON (.vproj)
     */
    static exportToJSON(project) {
        const dataStr = JSON.stringify(project, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const filename = `${project.title.toLowerCase().replace(/[^a-z0-9_-]/g, '_')}.vproj`;
        Utils.downloadBlob(blob, filename);
    }

    /**
     * Import project from a JSON / .vproj file
     */
    static async importFromJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const parsed = JSON.parse(e.target.result);
                    if (!parsed.tracks || !parsed.clips) {
                        throw new Error('Invalid project file: missing tracks or clips');
                    }
                    // Generate fresh ID so it doesn't overwrite accidentally
                    parsed.id = Utils.generateId('proj');
                    parsed.title = parsed.title ? `${parsed.title} (Imported)` : 'Imported Project';
                    parsed.createdAt = Date.now();
                    parsed.updatedAt = Date.now();
                    await this.save(parsed);
                    resolve(parsed);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }
}
