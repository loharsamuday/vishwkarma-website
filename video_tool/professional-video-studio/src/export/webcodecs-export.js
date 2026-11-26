/**
 * Professional Video Studio - Offline Frame-by-Frame Export Pipeline
 * Steps sequentially through every frame timestamp to guarantee zero frame drops.
 */

import { Utils } from '../../assets/js/utils.js';

export class OfflineFrameExport {
    constructor() {
        this.isCancelled = false;
    }

    /**
     * Render each frame sequentially into an offscreen canvas
     */
    async renderAllFrames({ renderer, duration, fps = 30, onFrameRendered, onProgress }) {
        this.isCancelled = false;
        const totalFrames = Math.ceil(duration * fps);
        const frameInterval = 1 / fps;

        for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
            if (this.isCancelled) {
                throw new Error('Export cancelled');
            }

            const frameTime = frameIndex * frameInterval;
            
            // Render frame
            renderer.renderFrame(frameTime, undefined, true);

            if (onFrameRendered) {
                await onFrameRendered(frameIndex, frameTime);
            }

            if (onProgress) {
                const percent = Math.round(((frameIndex + 1) / totalFrames) * 100);
                onProgress(percent, frameIndex + 1, totalFrames);
            }

            // Yield to event loop every few frames to keep browser responsive
            if (frameIndex % 5 === 0) {
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }
    }

    cancel() {
        this.isCancelled = true;
    }
}
