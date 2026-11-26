/**
 * Professional Video Studio - Countdown & Timer Animation Engine
 * Renders circular countdowns, cinematic film leaders, digital stopwatches, and timer pills.
 */

import { Utils } from '../../assets/js/utils.js';

export const TimerEffects = {
    /**
     * Render countdown / timer overlay
     */
    render(ctx, clip, currentTime, canvasWidth, canvasHeight) {
        const style = clip.timerStyle || 'circle'; // 'circle' | 'cinematic' | 'stopwatch' | 'badge'
        const startNumber = clip.timerStartNumber || 5;
        const countDirection = clip.timerDirection || 'down'; // 'down' | 'up'
        const color = clip.timerColor || '#38bdf8';
        const scale = clip.transform.scale || 1.0;

        const posX = (clip.transform.x !== undefined ? clip.transform.x : 0.5) * canvasWidth;
        const posY = (clip.transform.y !== undefined ? clip.transform.y : 0.5) * canvasHeight;

        const clipElapsed = currentTime - clip.startTime;
        const clipProgress = Utils.clamp(clipElapsed / clip.duration, 0, 1);

        ctx.save();
        ctx.translate(posX, posY);
        if (clip.transform.rotation) {
            ctx.rotate((clip.transform.rotation * Math.PI) / 180);
        }
        ctx.globalAlpha = clip.transform.opacity !== undefined ? clip.transform.opacity : 1.0;

        switch (style) {
            case 'cinematic':
                this.renderCinematicLeader(ctx, clipElapsed, clip.duration, startNumber, scale, color);
                break;
            case 'stopwatch':
                this.renderDigitalStopwatch(ctx, clipElapsed, scale, color);
                break;
            case 'badge':
                this.renderTimerBadge(ctx, clipElapsed, clip.duration, scale, color);
                break;
            case 'circle':
            default:
                this.renderCircularCountdown(ctx, clipProgress, clipElapsed, startNumber, scale, color);
                break;
        }

        ctx.restore();
    },

    /**
     * Modern circular progress countdown
     */
    renderCircularCountdown(ctx, progress, elapsed, startNum, scale, color) {
        const radius = 90 * scale;
        const currentCount = Math.max(1, Math.ceil(startNum * (1.0 - progress)));
        const secondFraction = (elapsed % 1.0); // 0 to 1 for current second

        // Background ring
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 10 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Active animated arc (smooth continuous progress)
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (1.0 - progress) * (Math.PI * 2);
        ctx.arc(0, 0, radius, startAngle, endAngle);
        ctx.stroke();

        // Pulsing Number in center
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${64 * scale}px Poppins, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Subtle scale pulse on each second tick
        const tickScale = 1.0 + Math.pow(1.0 - secondFraction, 2) * 0.15;
        ctx.save();
        ctx.scale(tickScale, tickScale);
        ctx.fillText(String(currentCount), 0, 0);
        ctx.restore();
    },

    /**
     * Vintage 35mm film countdown leader
     */
    renderCinematicLeader(ctx, elapsed, duration, startNum, scale, color) {
        const radius = 120 * scale;
        const progress = Utils.clamp(elapsed / duration, 0, 1);
        const currentCount = Math.max(1, Math.ceil(startNum * (1.0 - progress)));
        const armAngle = (elapsed * Math.PI * 2) - Math.PI / 2;

        // Outer concentric rings
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.arc(0, 0, radius * 0.75, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshairs
        ctx.beginPath();
        ctx.moveTo(-radius * 1.2, 0); ctx.lineTo(radius * 1.2, 0);
        ctx.moveTo(0, -radius * 1.2); ctx.lineTo(0, radius * 1.2);
        ctx.stroke();

        // Rotating clock sweep arm
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, -Math.PI / 2, armAngle);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = color;
        ctx.lineWidth = 4 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(armAngle) * radius, Math.sin(armAngle) * radius);
        ctx.stroke();

        // Large countdown digit
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${72 * scale}px "Bebas Neue", Impact, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(currentCount), 0, 0);
    },

    /**
     * Athletic digital stopwatch format 00:00.00
     */
    renderDigitalStopwatch(ctx, elapsed, scale, color) {
        const mins = Math.floor(elapsed / 60);
        const secs = Math.floor(elapsed % 60);
        const ms = Math.floor((elapsed % 1) * 100);

        const pad = (n, len = 2) => String(n).padStart(len, '0');
        const timeStr = `${pad(mins)}:${pad(secs)}.${pad(ms)}`;

        // Background dark pill
        const w = 260 * scale;
        const h = 70 * scale;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-w / 2, -h / 2, w, h, 12) : ctx.rect(-w / 2, -h / 2, w, h);
        ctx.fill();
        ctx.stroke();

        // Digital display
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.font = `700 ${36 * scale}px monospace, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(timeStr, 0, 0);
    },

    /**
     * Clean minimal timer badge pill
     */
    renderTimerBadge(ctx, elapsed, duration, scale, color) {
        const remaining = Math.max(0, duration - elapsed);
        const text = `${remaining.toFixed(1)}s`;

        const w = 110 * scale;
        const h = 42 * scale;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-w / 2, -h / 2, w, h, 20) : ctx.rect(-w / 2, -h / 2, w, h);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${18 * scale}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`⏱ ${text}`, 0, 0);
    }
};
