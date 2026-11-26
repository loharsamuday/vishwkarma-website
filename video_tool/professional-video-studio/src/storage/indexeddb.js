/**
 * Professional Video Studio - IndexedDB Storage Engine
 * High-performance, 100% client-side local database for projects, assets, and settings.
 */

const DB_NAME = 'ProfessionalVideoStudioDB';
const DB_VERSION = 2;

export class StudioDB {
    constructor() {
        this.db = null;
        this.initPromise = null;
    }

    /**
     * Initialize connection to IndexedDB
     */
    async init() {
        if (this.db) return this.db;
        if (this.initPromise) return this.initPromise;

        this.initPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Projects Store
                if (!db.objectStoreNames.contains('projects')) {
                    const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
                    projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
                    projectStore.createIndex('title', 'title', { unique: false });
                }

                // Media Assets Store (Stores raw user files locally)
                if (!db.objectStoreNames.contains('mediaAssets')) {
                    const assetStore = db.createObjectStore('mediaAssets', { keyPath: 'id' });
                    assetStore.createIndex('type', 'type', { unique: false });
                    assetStore.createIndex('createdAt', 'createdAt', { unique: false });
                }

                // Settings Store
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                resolve(this.db);
            };

            request.onerror = (event) => {
                console.error('IndexedDB open error:', event.target.error);
                reject(event.target.error);
            };
        });

        return this.initPromise;
    }

    /**
     * Generic transaction helper
     */
    async getStore(storeName, mode = 'readonly') {
        const db = await this.init();
        const tx = db.transaction(storeName, mode);
        return tx.objectStore(storeName);
    }

    // ==================== PROJECTS CRUD ====================

    async saveProject(project) {
        const store = await this.getStore('projects', 'readwrite');
        project.updatedAt = Date.now();
        if (!project.createdAt) project.createdAt = Date.now();

        return new Promise((resolve, reject) => {
            const req = store.put(project);
            req.onsuccess = () => resolve(project);
            req.onerror = () => reject(req.error);
        });
    }

    async getProject(id) {
        const store = await this.getStore('projects', 'readonly');
        return new Promise((resolve, reject) => {
            const req = store.get(id);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async getAllProjects() {
        const store = await this.getStore('projects', 'readonly');
        return new Promise((resolve, reject) => {
            const req = store.getAll();
            req.onsuccess = () => {
                const projects = req.result || [];
                // Sort by most recently updated
                projects.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
                resolve(projects);
            };
            req.onerror = () => reject(req.error);
        });
    }

    async deleteProject(id) {
        const store = await this.getStore('projects', 'readwrite');
        return new Promise((resolve, reject) => {
            const req = store.delete(id);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    // ==================== MEDIA ASSETS ====================

    async saveAsset(asset) {
        const store = await this.getStore('mediaAssets', 'readwrite');
        asset.createdAt = asset.createdAt || Date.now();
        return new Promise((resolve, reject) => {
            const req = store.put(asset);
            req.onsuccess = () => resolve(asset);
            req.onerror = () => reject(req.error);
        });
    }

    async getAsset(id) {
        const store = await this.getStore('mediaAssets', 'readonly');
        return new Promise((resolve, reject) => {
            const req = store.get(id);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async getAllAssets() {
        const store = await this.getStore('mediaAssets', 'readonly');
        return new Promise((resolve, reject) => {
            const req = store.getAll();
            req.onsuccess = () => {
                const list = req.result || [];
                list.sort((a, b) => b.createdAt - a.createdAt);
                resolve(list);
            };
            req.onerror = () => reject(req.error);
        });
    }

    async deleteAsset(id) {
        const store = await this.getStore('mediaAssets', 'readwrite');
        return new Promise((resolve, reject) => {
            const req = store.delete(id);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    // ==================== SETTINGS ====================

    async getSetting(key, defaultValue = null) {
        const store = await this.getStore('settings', 'readonly');
        return new Promise((resolve, reject) => {
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result ? req.result.value : defaultValue);
            req.onerror = () => reject(req.error);
        });
    }

    async setSetting(key, value) {
        const store = await this.getStore('settings', 'readwrite');
        return new Promise((resolve, reject) => {
            const req = store.put({ key, value });
            req.onsuccess = () => resolve(value);
            req.onerror = () => reject(req.error);
        });
    }

    // ==================== STORAGE ESTIMATE ====================

    async getStorageUsage() {
        if (navigator.storage && navigator.storage.estimate) {
            const estimate = await navigator.storage.estimate();
            return {
                usage: estimate.usage || 0,
                quota: estimate.quota || 0,
                percentUsed: estimate.quota ? Math.round((estimate.usage / estimate.quota) * 100) : 0
            };
        }
        return { usage: 0, quota: 0, percentUsed: 0 };
    }

    async clearAllData() {
        const db = await this.init();
        const stores = ['projects', 'mediaAssets', 'settings'];
        const tx = db.transaction(stores, 'readwrite');
        stores.forEach(name => tx.objectStore(name).clear());
        return new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => reject(tx.error);
        });
    }
}

export const db = new StudioDB();
