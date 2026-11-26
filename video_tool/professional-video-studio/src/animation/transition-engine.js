/**
 * Professional Video Studio - Transition Engine
 * High-performance canvas transitions:
 * Fade, Slide, Zoom, Rotate, Wipe, Circle Reveal, Flash, Glitch, Flip, Push, Light Sweep, Diamond Reveal, Barn Doors, Ripple.
 */

import { Utils } from '../../assets/js/utils.js';

export const TransitionEngine = {
    /**
     * Apply transition effect to canvas context during clip start or clip exit
     */
    apply(ctx, type, progress, direction = 'in', width = 1920, height = 1080) {
        if (!type || type === 'none') return;

        const p = direction === 'in' ? progress : (1.0 - progress);
        const clampedP = Utils.clamp(p, 0, 1);
        const eased = Utils.easing.easeInOutQuad(clampedP);

        switch (type) {
            case 'fade':
            case 'crossfade':
            case 'dissolve': {
                ctx.globalAlpha *= clampedP;
                break;
            }

            case 'slideleft': {
                const offsetX = (1.0 - eased) * width;
                ctx.translate(-offsetX, 0);
                break;
            }

            case 'slideright': {
                const offsetX = (1.0 - eased) * width;
                ctx.translate(offsetX, 0);
                break;
            }

            case 'slideup': {
                const offsetY = (1.0 - eased) * height;
                ctx.translate(0, -offsetY);
                break;
            }

            case 'slidedown': {
                const offsetY = (1.0 - eased) * height;
                ctx.translate(0, offsetY);
                break;
            }

            case 'zoom': {
                const scale = Utils.lerp(0.01, 1.0, eased);
                ctx.translate(width / 2, height / 2);
                ctx.scale(scale, scale);
                ctx.translate(-width / 2, -height / 2);
                ctx.globalAlpha *= clampedP;
                break;
            }

            case 'rotate': {
                const rot = (1.0 - eased) * Math.PI;
                const scale = Utils.lerp(0.2, 1.0, eased);
                ctx.translate(width / 2, height / 2);
                ctx.rotate(rot);
                ctx.scale(scale, scale);
                ctx.translate(-width / 2, -height / 2);
                ctx.globalAlpha *= clampedP;
                break;
            }

            case 'wipe':
            case 'wipehorizontal': {
                ctx.beginPath();
                ctx.rect(0, 0, width * eased, height);
                ctx.clip();
                break;
            }

            case 'wipevertical': {
                ctx.beginPath();
                ctx.rect(0, 0, width, height * eased);
                ctx.clip();
                break;
            }

            case 'circlereveal': {
                const maxRadius = Math.hypot(width / 2, height / 2);
                const radius = maxRadius * eased;
                ctx.beginPath();
                ctx.arc(width / 2, height / 2, Math.max(0.1, radius), 0, Math.PI * 2);
                ctx.clip();
                break;
            }

            case 'diamondreveal': {
                const maxDim = Math.max(width, height) * 1.5;
                const dim = maxDim * eased;
                ctx.beginPath();
                ctx.moveTo(width / 2, height / 2 - dim);
                ctx.lineTo(width / 2 + dim, height / 2);
                ctx.lineTo(width / 2, height / 2 + dim);
                ctx.lineTo(width / 2 - dim, height / 2);
                ctx.closePath();
                ctx.clip();
                break;
            }

            case 'barndoors': {
                // Split doors opening outwards from middle
                const halfW = width / 2;
                const openW = halfW * eased;
                ctx.beginPath();
                ctx.rect(halfW - openW, 0, openW * 2, height);
                ctx.clip();
                break;
            }

            case 'ripple': {
                ctx.globalAlpha *= clampedP;
                if (clampedP < 0.8) {
                    const wavePhase = clampedP * Math.PI * 4;
                    const amp = (1.0 - clampedP) * 12;
                    ctx.translate(Math.sin(wavePhase) * amp, Math.cos(wavePhase) * amp);
                }
                break;
            }

            case 'flash': {
                ctx.globalAlpha *= clampedP;
                if (clampedP < 0.5) {
                    const flashIntensity = (1.0 - clampedP * 2);
                    ctx.save();
                    ctx.fillStyle = `rgba(255, 255, 255, ${flashIntensity * 0.8})`;
                    ctx.fillRect(0, 0, width, height);
                    ctx.restore();
                }
                break;
            }

            case 'glitch': {
                if (clampedP < 0.9) {
                    const jitter = (1.0 - clampedP) * 20;
                    ctx.translate((Math.random() - 0.5) * jitter, (Math.random() - 0.5) * jitter);
                }
                ctx.globalAlpha *= clampedP;
                break;
            }

            case 'flip': {
                const scaleX = Math.abs(Math.cos((1.0 - eased) * (Math.PI / 2)));
                ctx.translate(width / 2, height / 2);
                ctx.scale(Math.max(0.01, scaleX), 1.0);
                ctx.translate(-width / 2, -height / 2);
                ctx.globalAlpha *= clampedP;
                break;
            }

            case 'push': {
                const offsetX = (1.0 - eased) * width;
                ctx.translate(offsetX, 0);
                break;
            }

            case 'lightsweep': {
                ctx.globalAlpha *= clampedP;
                const beamX = width * eased;
                const beamGrad = ctx.createLinearGradient(beamX - 150, 0, beamX + 150, height);
                beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
                beamGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(1 - Math.abs(clampedP - 0.5) * 2) * 0.7})`);
                beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

                ctx.save();
                ctx.fillStyle = beamGrad;
                ctx.fillRect(0, 0, width, height);
                ctx.restore();
                break;
            }

            default:
                break;
        }
    }
};
