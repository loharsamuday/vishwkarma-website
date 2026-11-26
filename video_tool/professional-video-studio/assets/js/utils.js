/**
 * Professional Video Studio - Utility Functions
 * Core helpers for math, time, format conversions, canvas operations, easing and device detection.
 */

export const Utils = {
    /**
     * Generate unique UUID v4
     */
    generateId(prefix = 'id') {
        const s4 = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
        return `${prefix}_${s4()}${s4()}_${Date.now().toString(36)}`;
    },

    /**
     * Format time in seconds to mm:ss or mm:ss:ff
     */
    formatTime(seconds, includeFrames = false, fps = 30) {
        if (isNaN(seconds) || seconds < 0) seconds = 0;
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const pad = (num, len = 2) => String(num).padStart(len, '0');

        if (includeFrames) {
            const frames = Math.floor((seconds % 1) * fps);
            return `${pad(mins)}:${pad(secs)}:${pad(frames)}`;
        }
        return `${pad(mins)}:${pad(secs)}`;
    },

    /**
     * Parse time string mm:ss into seconds
     */
    parseTime(str) {
        const parts = str.split(':').map(Number);
        if (parts.length === 2) {
            return parts[0] * 60 + parts[1];
        } else if (parts.length === 3) {
            return parts[0] * 60 + parts[1] + (parts[2] / 30);
        }
        return parseFloat(str) || 0;
    },

    /**
     * Clamp a number between min and max
     */
    clamp(val, min, max) {
        return Math.min(Math.max(val, min), max);
    },

    /**
     * Linear interpolation
     */
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    /**
     * Easing functions for animations and transitions
     */
    easing: {
        linear: t => t,
        easeInQuad: t => t * t,
        easeOutQuad: t => t * (2 - t),
        easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
        easeInCubic: t => t * t * t,
        easeOutCubic: t => (--t) * t * t + 1,
        easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
        easeInBack: t => {
            const s = 1.70158;
            return t * t * ((s + 1) * t - s);
        },
        easeOutBack: t => {
            const s = 1.70158;
            return --t * t * ((s + 1) * t + s) + 1;
        },
        easeOutBounce: t => {
            const n1 = 7.5625;
            const d1 = 2.75;
            if (t < 1 / d1) {
                return n1 * t * t;
            } else if (t < 2 / d1) {
                return n1 * (t -= 1.5 / d1) * t + 0.75;
            } else if (t < 2.5 / d1) {
                return n1 * (t -= 2.25 / d1) * t + 0.9375;
            } else {
                return n1 * (t -= 2.625 / d1) * t + 0.984375;
            }
        },
        easeOutElastic: t => {
            if (t === 0) return 0;
            if (t === 1) return 1;
            const p = 0.3;
            const s = p / 4;
            return Math.pow(2, -10 * t) * Math.sin((t - s) * (2 * Math.PI) / p) + 1;
        }
    },

    /**
     * Load image from URL or File into an HTMLImageElement
     */
    loadImage(source) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = (err) => reject(new Error('Failed to load image: ' + err));
            if (typeof source === 'string') {
                img.src = source;
            } else if (source instanceof Blob || source instanceof File) {
                const url = URL.createObjectURL(source);
                img.onload = () => {
                    URL.revokeObjectURL(url);
                    resolve(img);
                };
                img.src = url;
            } else {
                reject(new Error('Invalid image source'));
            }
        });
    },

    /**
     * Convert File to Data URL
     */
    fileToDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    /**
     * Convert File to ArrayBuffer
     */
    fileToArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    },

    /**
     * Format byte sizes to human readable string (KB, MB, GB)
     */
    formatBytes(bytes, decimals = 1) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    },

    /**
     * Debounce helper
     */
    debounce(fn, wait = 150) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), wait);
        };
    },

    /**
     * Download blob as file
     */
    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    },

    /**
     * Detect browser capabilities
     */
    detectCapabilities() {
        const hasWebCodecs = typeof window.VideoEncoder !== 'undefined';
        const hasMediaRecorder = typeof window.MediaRecorder !== 'undefined';
        const hasWebAudio = typeof (window.AudioContext || window.webkitAudioContext) !== 'undefined';
        const hasIndexedDB = typeof window.indexedDB !== 'undefined';
        const hasWebWorkers = typeof window.Worker !== 'undefined';
        const hasOffscreenCanvas = typeof window.OffscreenCanvas !== 'undefined';

        let supportedCodecs = [];
        if (hasMediaRecorder) {
            const testTypes = [
                'video/webm;codecs=vp9,opus',
                'video/webm;codecs=vp8,opus',
                'video/webm',
                'video/mp4;codecs=avc1',
                'video/mp4'
            ];
            supportedCodecs = testTypes.filter(type => MediaRecorder.isTypeSupported(type));
        }

        return {
            hasWebCodecs,
            hasMediaRecorder,
            hasWebAudio,
            hasIndexedDB,
            hasWebWorkers,
            hasOffscreenCanvas,
            supportedCodecs,
            hardwareConcurrency: navigator.hardwareConcurrency || 4,
            deviceMemory: navigator.deviceMemory || 4
        };
    },

    /**
     * Show notification toast
     */
    showToast(message, type = 'info', duration = 3000) {
        let container = document.getElementById('studio-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'studio-toast-container';
            container.className = 'studio-toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `studio-toast toast-${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || 'ℹ'}</span>
            <span class="toast-msg">${message}</span>
        `;

        container.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => toast.classList.add('visible'));

        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
};
