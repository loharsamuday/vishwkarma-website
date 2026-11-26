/**
 * Professional Video Studio - Preview Playback Engine
 * Smooth requestAnimationFrame playback loop synchronized with Web Audio clock.
 */

import { state } from '../core/state-manager.js';
import { events } from '../core/event-manager.js';

export class PreviewEngine {
    constructor(canvasRenderer) {
        this.renderer = canvasRenderer;
        this.animationFrameId = null;
        this.lastTimestamp = 0;
        this.init();
    }

    init() {
        events.on('playback:change', ({ isPlaying }) => {
            if (isPlaying) {
                this.startLoop();
            } else {
                this.stopLoop();
            }
        });

        events.on('timeline:seek', ({ time }) => {
            this.renderer.renderFrame(time);
        });

        events.on('project:updated', () => {
            this.renderer.renderFrame(state.currentTime);
        });

        events.on('clip:selected', () => {
            this.renderer.renderFrame(state.currentTime);
        });

        events.on('canvas:resize', ({ width, height }) => {
            this.renderer.setDimensions(width, height);
            this.renderer.renderFrame(state.currentTime);
        });
    }

    startLoop() {
        this.stopLoop();
        this.lastTimestamp = performance.now();
        const loop = (now) => {
            if (!state.isPlaying) return;

            const delta = (now - this.lastTimestamp) / 1000;
            this.lastTimestamp = now;

            const newTime = state.currentTime + delta * state.playbackRate;

            if (newTime >= state.duration) {
                if (state.loop) {
                    state.setCurrentTime(0, 'playback');
                } else {
                    state.setCurrentTime(state.duration, 'playback');
                    state.setIsPlaying(false);
                    return;
                }
            } else {
                state.setCurrentTime(newTime, 'playback');
            }

            this.renderer.renderFrame(state.currentTime);
            this.animationFrameId = requestAnimationFrame(loop);
        };

        this.animationFrameId = requestAnimationFrame(loop);
    }

    stopLoop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    stepFrame(frameDelta = 1) {
        const fps = (state.project && state.project.fps) || 30;
        const timeDelta = frameDelta * (1 / fps);
        state.setCurrentTime(state.currentTime + timeDelta, 'user');
    }
}
