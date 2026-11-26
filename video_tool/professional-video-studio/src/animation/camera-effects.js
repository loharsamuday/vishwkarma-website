/**
 * Professional Video Studio - Camera Effects Engine
 * Calculates transform matrices (scale, translation, rotation) for camera motions:
 * Ken Burns, Zoom In/Out, Slow/Fast Zoom, Pan Left/Right/Up/Down, Tilt, Parallax, Camera Shake, Whip Pan, Dolly Zoom.
 */

import { Utils } from '../../assets/js/utils.js';

export const CameraEffects = {
    /**
     * Compute camera transform matrix parameters at normalized time t (0.0 to 1.0)
     */
    computeTransform(effectName, t, intensity = 0.15, canvasWidth = 1920, canvasHeight = 1080) {
        t = Utils.clamp(t, 0, 1);
        const eased = Utils.easing.easeInOutQuad(t);
        const easedCubic = Utils.easing.easeInOutCubic(t);

        let scale = 1.0;
        let translateX = 0;
        let translateY = 0;
        let rotate = 0; // in radians

        const maxPanX = canvasWidth * intensity;
        const maxPanY = canvasHeight * intensity;

        switch (effectName) {
            case 'zoomin':
                scale = 1.0 + (intensity * 1.5) * eased;
                break;

            case 'zoomout':
                scale = 1.0 + (intensity * 1.5) * (1.0 - eased);
                break;

            case 'slowzoom':
                scale = 1.0 + (intensity * 0.8) * t;
                break;

            case 'fastzoom':
                scale = 1.0 + (intensity * 2.5) * easedCubic;
                break;

            case 'panleft':
                scale = 1.0 + intensity;
                translateX = Utils.lerp(maxPanX * 0.5, -maxPanX * 0.5, eased);
                break;

            case 'panright':
                scale = 1.0 + intensity;
                translateX = Utils.lerp(-maxPanX * 0.5, maxPanX * 0.5, eased);
                break;

            case 'panup':
                scale = 1.0 + intensity;
                translateY = Utils.lerp(maxPanY * 0.5, -maxPanY * 0.5, eased);
                break;

            case 'pandown':
                scale = 1.0 + intensity;
                translateY = Utils.lerp(-maxPanY * 0.5, maxPanY * 0.5, eased);
                break;

            case 'kenburns':
                scale = Utils.lerp(1.05, 1.05 + intensity, t);
                translateX = Utils.lerp(-maxPanX * 0.3, maxPanX * 0.3, eased);
                translateY = Utils.lerp(-maxPanY * 0.2, maxPanY * 0.2, eased);
                break;

            case 'cinematiczoom':
                scale = Utils.lerp(1.0, 1.2, easedCubic);
                rotate = Utils.lerp(-0.02, 0.02, eased);
                break;

            case 'rotation':
                scale = 1.08;
                rotate = Utils.lerp(-0.05, 0.05, Math.sin(t * Math.PI));
                break;

            case 'tilt':
                scale = 1.05;
                rotate = Utils.lerp(-0.04, 0.04, eased);
                translateX = Utils.lerp(-maxPanX * 0.2, maxPanX * 0.2, eased);
                break;

            case 'parallax':
                scale = 1.1 + Math.sin(t * Math.PI) * intensity * 0.5;
                translateX = Math.sin(t * Math.PI * 2) * maxPanX * 0.3;
                translateY = Math.cos(t * Math.PI * 2) * maxPanY * 0.2;
                break;

            case 'camerashake':
                scale = 1.08;
                translateX = (Math.sin(t * 45) + Math.cos(t * 70)) * 12 * (intensity / 0.15);
                translateY = (Math.cos(t * 50) + Math.sin(t * 85)) * 10 * (intensity / 0.15);
                rotate = Math.sin(t * 30) * 0.02;
                break;

            case 'whippan':
                scale = 1.15;
                // Whip pan accelerates dramatically in the middle
                const whipProgress = Math.sin(t * Math.PI);
                translateX = -whipProgress * maxPanX * 2.5;
                break;

            case 'dollyzoom':
                // Vertigo effect: scaling in while compensating translation
                scale = Utils.lerp(1.0, 1.45, easedCubic);
                translateY = (scale - 1.0) * -100;
                break;

            case 'none':
            default:
                break;
        }

        return { scale, translateX, translateY, rotate };
    },

    /**
     * Apply camera transform to canvas context
     */
    apply(ctx, effectName, t, intensity, width, height) {
        if (!effectName || effectName === 'none') return;
        const transform = this.computeTransform(effectName, t, intensity, width, height);

        ctx.translate(width / 2 + transform.translateX, height / 2 + transform.translateY);
        ctx.rotate(transform.rotate);
        ctx.scale(transform.scale, transform.scale);
        ctx.translate(-width / 2, -height / 2);
    }
};
