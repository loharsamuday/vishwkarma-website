/**
 * Professional Video Studio - Particle Effects Engine
 * Deterministic, frame-accurate particle systems for overlays:
 * Snow, Rain, Sparkle, Confetti, Stars, Light Leak, Bokeh, Fireworks, Embers, Matrix Rain, Film Grain, VHS, Hearts.
 */

import { Utils } from '../../assets/js/utils.js';

export const ParticleEffects = {
    // Deterministic pseudo-random generator based on seed
    pseudoRandom(seed) {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    },

    /**
     * Render particle overlay
     */
    render(ctx, effectType, currentTime, width, height) {
        if (!effectType || effectType === 'none') return;

        ctx.save();
        switch (effectType) {
            case 'snow':
                this.renderSnow(ctx, currentTime, width, height);
                break;
            case 'rain':
                this.renderRain(ctx, currentTime, width, height);
                break;
            case 'sparkle':
                this.renderSparkles(ctx, currentTime, width, height);
                break;
            case 'confetti':
                this.renderConfetti(ctx, currentTime, width, height);
                break;
            case 'stars':
                this.renderStars(ctx, currentTime, width, height);
                break;
            case 'lightleak':
                this.renderLightLeak(ctx, currentTime, width, height);
                break;
            case 'bokeh':
                this.renderBokeh(ctx, currentTime, width, height);
                break;
            case 'fireworks':
                this.renderFireworks(ctx, currentTime, width, height);
                break;
            case 'embers':
                this.renderEmbers(ctx, currentTime, width, height);
                break;
            case 'matrix':
                this.renderMatrixRain(ctx, currentTime, width, height);
                break;
            case 'filmgrain':
                this.renderFilmGrain(ctx, currentTime, width, height);
                break;
            case 'vhs':
                this.renderVHS(ctx, currentTime, width, height);
                break;
            case 'hearts':
                this.renderHearts(ctx, currentTime, width, height);
                break;
            default:
                break;
        }
        ctx.restore();
    },

    /**
     * Falling Snow
     */
    renderSnow(ctx, time, width, height) {
        const count = 75;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';

        for (let i = 0; i < count; i++) {
            const seed = i * 133.7;
            const speed = 40 + this.pseudoRandom(seed + 1) * 60;
            const radius = 2 + this.pseudoRandom(seed + 2) * 4;
            const driftSpeed = 1.5 + this.pseudoRandom(seed + 3) * 2;

            const initialX = this.pseudoRandom(seed) * width;
            const y = (time * speed + this.pseudoRandom(seed + 4) * height) % (height + 20) - 10;
            const x = (initialX + Math.sin(time * driftSpeed + seed) * 30 + width) % width;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    /**
     * Fast Rain
     */
    renderRain(ctx, time, width, height) {
        const count = 100;
        ctx.strokeStyle = 'rgba(180, 210, 255, 0.6)';
        ctx.lineWidth = 1.5;

        for (let i = 0; i < count; i++) {
            const seed = i * 219.3;
            const speed = 700 + this.pseudoRandom(seed + 1) * 400;
            const length = 20 + this.pseudoRandom(seed + 2) * 25;

            const x = (this.pseudoRandom(seed) * width + Math.sin(seed) * 50) % width;
            const y = (time * speed + this.pseudoRandom(seed + 3) * height) % (height + 50) - 25;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 5, y + length);
            ctx.stroke();
        }
    },

    /**
     * Twinkling Sparkles
     */
    renderSparkles(ctx, time, width, height) {
        const count = 40;
        for (let i = 0; i < count; i++) {
            const seed = i * 49.1;
            const x = this.pseudoRandom(seed) * width;
            const y = this.pseudoRandom(seed + 1) * height;
            const phase = time * (3 + this.pseudoRandom(seed + 2) * 4) + seed;
            const alpha = Math.max(0, Math.sin(phase));

            if (alpha > 0.05) {
                const size = (6 + this.pseudoRandom(seed + 3) * 12) * alpha;
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(time + seed);
                ctx.fillStyle = `rgba(255, 235, 150, ${alpha * 0.9})`;
                ctx.shadowColor = 'rgba(255, 220, 100, 0.8)';
                ctx.shadowBlur = 10;

                ctx.beginPath();
                ctx.moveTo(0, -size);
                ctx.quadraticCurveTo(0, 0, size, 0);
                ctx.quadraticCurveTo(0, 0, 0, size);
                ctx.quadraticCurveTo(0, 0, -size, 0);
                ctx.quadraticCurveTo(0, 0, 0, -size);
                ctx.fill();
                ctx.restore();
            }
        }
    },

    /**
     * Festive Confetti
     */
    renderConfetti(ctx, time, width, height) {
        const count = 60;
        const colors = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

        for (let i = 0; i < count; i++) {
            const seed = i * 97.4;
            const speed = 80 + this.pseudoRandom(seed + 1) * 120;
            const color = colors[Math.floor(this.pseudoRandom(seed + 2) * colors.length)];
            const size = 8 + this.pseudoRandom(seed + 3) * 8;

            const initialX = this.pseudoRandom(seed) * width;
            const y = (time * speed + this.pseudoRandom(seed + 4) * height) % (height + 30) - 15;
            const sway = Math.sin(time * 3 + seed) * 40;
            const x = (initialX + sway + width) % width;
            const rot = time * (2 + this.pseudoRandom(seed + 5) * 4) + seed;

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.fillStyle = color;
            ctx.fillRect(-size / 2, -size / 4, size, size / 2);
            ctx.restore();
        }
    },

    /**
     * Deep Space Stars
     */
    renderStars(ctx, time, width, height) {
        const count = 80;
        for (let i = 0; i < count; i++) {
            const seed = i * 333.1;
            const x = this.pseudoRandom(seed) * width;
            const y = this.pseudoRandom(seed + 1) * height;
            const size = 1 + this.pseudoRandom(seed + 2) * 2.5;
            const twinkle = (Math.sin(time * 2 + seed) + 1) * 0.5;

            ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + twinkle * 0.6})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    /**
     * Warm Cinematic Light Leak
     */
    renderLightLeak(ctx, time, width, height) {
        const pulse = (Math.sin(time * 1.5) + 1) * 0.5;
        const x = width * (0.2 + Math.sin(time * 0.8) * 0.15);
        const y = height * (0.1 + Math.cos(time * 0.6) * 0.1);
        const radius = Math.min(width, height) * (0.6 + pulse * 0.2);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, 'rgba(255, 120, 50, 0.45)');
        gradient.addColorStop(0.4, 'rgba(255, 190, 80, 0.25)');
        gradient.addColorStop(0.8, 'rgba(255, 80, 150, 0.1)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    },

    /**
     * Soft Bokeh Orbs
     */
    renderBokeh(ctx, time, width, height) {
        const count = 25;
        ctx.globalCompositeOperation = 'screen';

        for (let i = 0; i < count; i++) {
            const seed = i * 71.3;
            const radius = 30 + this.pseudoRandom(seed + 1) * 60;
            const x = (this.pseudoRandom(seed) * width + Math.sin(time * 0.5 + seed) * 50 + width) % width;
            const y = (this.pseudoRandom(seed + 2) * height + Math.cos(time * 0.4 + seed) * 40 + height) % height;
            const alpha = 0.15 + (Math.sin(time + seed) + 1) * 0.1;

            const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
            grad.addColorStop(0, `rgba(255, 220, 180, ${alpha * 1.5})`);
            grad.addColorStop(0.7, `rgba(255, 180, 200, ${alpha})`);
            grad.addColorStop(1, 'rgba(255, 180, 200, 0)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    /**
     * Celebratory Fireworks Bursts
     */
    renderFireworks(ctx, time, width, height) {
        const numBursts = 4;
        const colors = ['#f43f5e', '#38bdf8', '#fbbf24', '#a855f7', '#10b981'];

        for (let b = 0; b < numBursts; b++) {
            const burstCycle = 2.0; // Explosion repeats every 2 seconds
            const burstOffset = b * 0.5;
            const burstProgress = ((time + burstOffset) % burstCycle) / burstCycle; // [0, 1]

            const seed = b * 411.2;
            const originX = (0.2 + this.pseudoRandom(seed) * 0.6) * width;
            const originY = (0.15 + this.pseudoRandom(seed + 1) * 0.4) * height;
            const color = colors[b % colors.length];

            const particlesPerBurst = 32;
            const explosionRadius = 140 * Utils.easing.easeOutCubic(burstProgress);
            const alpha = Math.max(0, 1.0 - burstProgress);

            if (burstProgress < 0.1) {
                // Flash core
                ctx.save();
                ctx.fillStyle = `rgba(255, 255, 255, ${(1.0 - burstProgress * 10) * 0.8})`;
                ctx.beginPath();
                ctx.arc(originX, originY, 20 * (1 - burstProgress * 10), 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            ctx.save();
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 12;
            ctx.globalAlpha = alpha;

            for (let p = 0; p < particlesPerBurst; p++) {
                const angle = (p / particlesPerBurst) * Math.PI * 2;
                const speedVar = 0.7 + this.pseudoRandom(seed + p) * 0.5;
                const r = explosionRadius * speedVar;
                const gravity = burstProgress * burstProgress * 40; // falling gravity

                const px = originX + Math.cos(angle) * r;
                const py = originY + Math.sin(angle) * r + gravity;

                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    },

    /**
     * Floating Warm Fire Embers
     */
    renderEmbers(ctx, time, width, height) {
        const count = 45;
        ctx.globalCompositeOperation = 'screen';

        for (let i = 0; i < count; i++) {
            const seed = i * 83.9;
            const speed = 70 + this.pseudoRandom(seed + 1) * 90;
            const initialX = this.pseudoRandom(seed) * width;
            const sway = Math.sin(time * 2.5 + seed) * 25;
            const x = (initialX + sway + width) % width;
            const y = height - ((time * speed + this.pseudoRandom(seed + 2) * height) % (height + 20));

            const life = (height - y) / height; // Fades out as it floats up
            const alpha = Math.max(0, 1.0 - life) * 0.9;
            const size = (1.5 + this.pseudoRandom(seed + 3) * 3);

            ctx.save();
            ctx.fillStyle = `rgba(255, ${Math.floor(100 + life * 120)}, 40, ${alpha})`;
            ctx.shadowColor = 'rgba(255, 120, 20, 0.8)';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    },

    /**
     * Matrix Digital Rain
     */
    renderMatrixRain(ctx, time, width, height) {
        const colWidth = 24;
        const numCols = Math.floor(width / colWidth);
        const chars = '0123456789ABCDEF$#@%&*';

        ctx.font = '12px monospace';
        ctx.textAlign = 'center';

        for (let c = 0; c < numCols; c++) {
            const seed = c * 67.3;
            const speed = 120 + this.pseudoRandom(seed + 1) * 160;
            const x = c * colWidth + colWidth / 2;
            const headY = (time * speed + this.pseudoRandom(seed + 2) * height) % (height + 300);

            const trailLen = 14;
            for (let t = 0; t < trailLen; t++) {
                const charY = headY - t * 16;
                if (charY > 0 && charY < height) {
                    const charIndex = Math.floor((time * 8 + c + t) % chars.length);
                    const char = chars[charIndex];

                    if (t === 0) {
                        ctx.fillStyle = '#ffffff'; // Glowing white leader head
                        ctx.shadowColor = '#22c55e';
                        ctx.shadowBlur = 8;
                    } else {
                        const alpha = 1.0 - (t / trailLen);
                        ctx.fillStyle = `rgba(34, 197, 94, ${alpha * 0.8})`;
                        ctx.shadowBlur = 0;
                    }
                    ctx.fillText(char, x, charY);
                }
            }
        }
    },

    /**
     * 35mm Cinematic Film Grain & Dust Scratches
     */
    renderFilmGrain(ctx, time, width, height) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        // Draw randomized grain specks based on frame time
        const speckCount = 120;
        const frameSeed = Math.floor(time * 24); // 24 FPS flicker

        for (let i = 0; i < speckCount; i++) {
            const seed = frameSeed * 1000 + i;
            const x = this.pseudoRandom(seed) * width;
            const y = this.pseudoRandom(seed + 1) * height;
            ctx.fillRect(x, y, 1.5, 1.5);
        }

        // Random vertical hair / scratch
        if (this.pseudoRandom(frameSeed * 3.7) > 0.6) {
            const scratchX = this.pseudoRandom(frameSeed * 5.1) * width;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(scratchX, 0);
            ctx.lineTo(scratchX + (this.pseudoRandom(frameSeed) - 0.5) * 8, height);
            ctx.stroke();
        }
        ctx.restore();
    },

    /**
     * Vintage 80s/90s VHS Tape Scanlines & Tracking Glitch
     */
    renderVHS(ctx, time, width, height) {
        ctx.save();
        // Horizontal scanlines
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        for (let y = 0; y < height; y += 4) {
            ctx.fillRect(0, y, width, 1.5);
        }

        // Moving tracking distortion band
        const bandCycle = 3.0;
        const bandProgress = (time % bandCycle) / bandCycle;
        const bandY = bandProgress * height;
        const bandHeight = 24;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(0, bandY, width, bandHeight);

        // Subtle CRT vignette
        const grad = ctx.createRadialGradient(width / 2, height / 2, width * 0.4, width / 2, height / 2, width * 0.7);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // PLAY on screen display
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('PLAY ▶', 40, 50);

        // Timecode display
        const pad = (n) => String(Math.floor(n)).padStart(2, '0');
        const tc = `SP ${pad(time / 60)}:${pad(time % 60)}:${pad((time % 1) * 30)}`;
        ctx.fillText(tc, 40, height - 40);

        ctx.restore();
    },

    /**
     * Floating Romantic Hearts
     */
    renderHearts(ctx, time, width, height) {
        const count = 30;
        ctx.globalCompositeOperation = 'screen';

        for (let i = 0; i < count; i++) {
            const seed = i * 117.1;
            const speed = 50 + this.pseudoRandom(seed + 1) * 60;
            const initialX = this.pseudoRandom(seed) * width;
            const sway = Math.sin(time * 2 + seed) * 30;
            const x = (initialX + sway + width) % width;
            const y = height - ((time * speed + this.pseudoRandom(seed + 2) * height) % (height + 30));

            const size = 10 + this.pseudoRandom(seed + 3) * 16;
            const alpha = 0.3 + (Math.sin(time * 3 + seed) + 1) * 0.25;

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.sin(time + seed) * 0.2);
            ctx.fillStyle = `rgba(244, 63, 94, ${alpha})`;
            ctx.shadowColor = '#f43f5e';
            ctx.shadowBlur = 10;

            // Draw Heart Shape
            ctx.beginPath();
            const topCurveHeight = size * 0.3;
            ctx.moveTo(0, topCurveHeight);
            ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
            ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
            ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
            ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }
};
