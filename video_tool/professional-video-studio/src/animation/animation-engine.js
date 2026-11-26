/**
 * Professional Video Studio - Master Animation Engine
 * Coordinates visual filters, color grading, camera moves, transitions, particles, audio visualizers, and timers.
 */

import { CameraEffects } from './camera-effects.js';
import { TextEffects } from './text-effects.js';
import { ParticleEffects } from './particle-effects.js';
import { TransitionEngine } from './transition-engine.js';
import { AudioVisualizer } from './audio-visualizer.js';
import { TimerEffects } from './timer-effects.js';
import { Utils } from '../../assets/js/utils.js';

export class AnimationEngine {
    constructor() {
        this.camera = CameraEffects;
        this.text = TextEffects;
        this.particles = ParticleEffects;
        this.transitions = TransitionEngine;
        this.visualizer = AudioVisualizer;
        this.timer = TimerEffects;
    }

    /**
     * Compute CSS filter string for a clip's color grading properties
     */
    buildFilterString(filters) {
        if (!filters) return 'none';

        const parts = [];
        if (filters.brightness !== undefined && filters.brightness !== 100) parts.push(`brightness(${filters.brightness}%)`);
        if (filters.contrast !== undefined && filters.contrast !== 100) parts.push(`contrast(${filters.contrast}%)`);
        if (filters.saturate !== undefined && filters.saturate !== 100) parts.push(`saturate(${filters.saturate}%)`);
        if (filters.blur !== undefined && filters.blur > 0) parts.push(`blur(${filters.blur}px)`);
        if (filters.sepia !== undefined && filters.sepia > 0) parts.push(`sepia(${filters.sepia}%)`);
        if (filters.grayscale !== undefined && filters.grayscale > 0) parts.push(`grayscale(${filters.grayscale}%)`);
        if (filters.invert !== undefined && filters.invert > 0) parts.push(`invert(${filters.invert}%)`);

        return parts.length > 0 ? parts.join(' ') : 'none';
    }

    /**
     * Render vignette overlay on top of clip or canvas
     */
    renderVignette(ctx, intensity, width, height) {
        if (!intensity || intensity <= 0) return;

        ctx.save();
        const radius = Math.hypot(width / 2, height / 2);
        const grad = ctx.createRadialGradient(width / 2, height / 2, radius * 0.4, width / 2, height / 2, radius);
        const alpha = Utils.clamp(intensity / 100, 0, 1) * 0.85;

        grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(1, `rgba(0, 0, 0, ${alpha})`);

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }
}

export const animationEngine = new AnimationEngine();
