/**
 * Professional Video Studio - Text Animation Engine
 * Handles typographic animations, Unicode/Hindi grapheme segmentation, and rendering:
 * Fade, Typewriter, Word by Word, Slide, Bounce, Zoom, Rotate, Neon, Wave, Scrolling, Karaoke, Glitch, Rubber Band, 3D Flip.
 */

import { Utils } from '../../assets/js/utils.js';

export const TextEffects = {
    /**
     * Safely split text into grapheme clusters (essential for Hindi Devanagari matras/conjuncts)
     */
    splitGraphemes(text) {
        if (!text) return [];
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
            const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
            return Array.from(segmenter.segment(text), s => s.segment);
        }
        return Array.from(text);
    },

    /**
     * Safely split text into words while keeping whitespace intact
     */
    splitWords(text) {
        if (!text) return [];
        return text.split(/(\s+)/);
    },

    /**
     * Render animated text onto canvas context
     */
    render(ctx, clip, currentTime, canvasWidth, canvasHeight) {
        if (!clip.text || !clip.text.content) return;

        const textConfig = clip.text;
        const animType = textConfig.animation || 'none';
        const clipElapsed = currentTime - clip.startTime;
        const clipProgress = Utils.clamp(clipElapsed / clip.duration, 0, 1);

        // Position coordinates
        const posX = (clip.transform.x !== undefined ? clip.transform.x : 0.5) * canvasWidth;
        const posY = (clip.transform.y !== undefined ? clip.transform.y : 0.5) * canvasHeight;

        // Base font setup
        const fontSize = (textConfig.size || 60) * (clip.transform.scale || 1.0);
        const fontWeight = textConfig.weight || '700';
        const fontFamily = textConfig.font || 'Poppins';
        const fullFontStack = `"${fontFamily}", "Noto Sans Devanagari", "Rozha One", "Nirmala UI", "Mangal", sans-serif`;

        ctx.save();
        ctx.font = `${fontWeight} ${fontSize}px ${fullFontStack}`;
        ctx.textAlign = textConfig.align || 'center';
        ctx.textBaseline = 'middle';

        // Apply clip rotation & opacity
        ctx.translate(posX, posY);
        if (clip.transform.rotation) {
            ctx.rotate((clip.transform.rotation * Math.PI) / 180);
        }
        let alpha = clip.transform.opacity !== undefined ? clip.transform.opacity : 1.0;

        switch (animType) {
            case 'fade': {
                const inDur = 0.5;
                const outDur = 0.5;
                if (clipElapsed < inDur) {
                    alpha *= (clipElapsed / inDur);
                } else if (clip.duration - clipElapsed < outDur) {
                    alpha *= ((clip.duration - clipElapsed) / outDur);
                }
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'fadein': {
                const inDur = 0.6;
                if (clipElapsed < inDur) {
                    alpha *= Utils.easing.easeOutQuad(clipElapsed / inDur);
                }
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'typewriter': {
                const graphemes = this.splitGraphemes(textConfig.content);
                const revealProgress = Utils.clamp(clipElapsed / (clip.duration * 0.6), 0, 1);
                const count = Math.floor(graphemes.length * revealProgress);
                const partialText = graphemes.slice(0, count).join('');
                
                const showCursor = revealProgress < 1.0 && (Math.floor(currentTime * 4) % 2 === 0);
                const displayText = showCursor ? partialText + '|' : partialText;

                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, displayText, 0, 0, textConfig, fontSize);
                break;
            }

            case 'wordbyword': {
                const words = textConfig.content.split(' ');
                const revealProgress = Utils.clamp(clipElapsed / (clip.duration * 0.5), 0, 1);
                const count = Math.min(words.length, Math.floor(words.length * revealProgress) + 1);
                const displayText = words.slice(0, count).join(' ');

                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, displayText, 0, 0, textConfig, fontSize);
                break;
            }

            case 'karaoke': {
                // CapCut style active word highlighting
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.renderKaraokeWords(ctx, textConfig.content, textConfig, fontSize, clipProgress);
                break;
            }

            case 'glitch': {
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                const jitter = (Math.sin(currentTime * 30) > 0.3) ? 6 : 0;

                // Red channel shifted
                ctx.save();
                ctx.fillStyle = '#f43f5e';
                this.drawTextLines(ctx, textConfig.content, -jitter, 0, textConfig, fontSize);
                ctx.restore();

                // Cyan channel shifted
                ctx.save();
                ctx.fillStyle = '#06b6d4';
                this.drawTextLines(ctx, textConfig.content, jitter, 0, textConfig, fontSize);
                ctx.restore();

                // Main white text on top
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'rubberband': {
                const animDuration = 0.8;
                let scaleX = 1.0;
                let scaleY = 1.0;
                if (clipElapsed < animDuration) {
                    const p = clipElapsed / animDuration;
                    const bounce = Math.sin(p * Math.PI * 4) * Math.exp(-p * 4);
                    scaleX = 1.0 + bounce * 0.3;
                    scaleY = 1.0 - bounce * 0.25;
                }
                ctx.scale(scaleX, scaleY);
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'flip3d': {
                const animDuration = 0.7;
                let scaleY = 1.0;
                if (clipElapsed < animDuration) {
                    const p = Utils.clamp(clipElapsed / animDuration, 0, 1);
                    scaleY = Math.sin(p * (Math.PI / 2));
                    alpha *= p;
                }
                ctx.scale(1.0, Math.max(0.01, scaleY));
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'slidein': {
                const animDuration = 0.6;
                const progress = Utils.clamp(clipElapsed / animDuration, 0, 1);
                const eased = Utils.easing.easeOutCubic(progress);
                const offsetY = (1.0 - eased) * 100;
                alpha *= progress;

                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, offsetY, textConfig, fontSize);
                break;
            }

            case 'bounce': {
                const animDuration = 0.8;
                let scaleVal = 1.0;
                if (clipElapsed < animDuration) {
                    const progress = clipElapsed / animDuration;
                    scaleVal = Utils.easing.easeOutBounce(progress);
                }
                ctx.scale(scaleVal, scaleVal);
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'zoom': {
                const animDuration = 0.6;
                let scaleVal = 1.0;
                if (clipElapsed < animDuration) {
                    const progress = clipElapsed / animDuration;
                    scaleVal = Utils.lerp(0.2, 1.0, Utils.easing.easeOutBack(progress));
                    alpha *= progress;
                }
                ctx.scale(scaleVal, scaleVal);
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'rotate': {
                const animDuration = 0.7;
                if (clipElapsed < animDuration) {
                    const progress = clipElapsed / animDuration;
                    const rot = Utils.lerp(-Math.PI / 4, 0, Utils.easing.easeOutBack(progress));
                    ctx.rotate(rot);
                    alpha *= progress;
                }
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'glow':
            case 'neon': {
                const pulse = (Math.sin(currentTime * 6) + 1) * 0.5;
                const blurAmount = 15 + pulse * 25;
                ctx.shadowColor = textConfig.color || '#00e5ff';
                ctx.shadowBlur = blurAmount;
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
            }

            case 'wave': {
                const graphemes = this.splitGraphemes(textConfig.content);
                const totalWidth = ctx.measureText(textConfig.content).width;
                let currentX = -totalWidth / 2;

                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                for (let i = 0; i < graphemes.length; i++) {
                    const char = graphemes[i];
                    const charWidth = ctx.measureText(char).width;
                    const waveY = Math.sin(currentTime * 5 + i * 0.4) * 15;
                    this.drawSingleGrapheme(ctx, char, currentX + charWidth / 2, waveY, textConfig);
                    currentX += charWidth;
                }
                break;
            }

            case 'scrolling': {
                const textWidth = ctx.measureText(textConfig.content).width;
                const scrollSpeed = 180;
                const offset = ((clipElapsed * scrollSpeed) % (canvasWidth + textWidth)) - textWidth;
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, -offset + canvasWidth / 2, 0, textConfig, fontSize);
                break;
            }

            case 'none':
            default:
                ctx.globalAlpha = Utils.clamp(alpha, 0, 1);
                this.drawTextLines(ctx, textConfig.content, 0, 0, textConfig, fontSize);
                break;
        }

        ctx.restore();
    },

    /**
     * Render karaoke word-by-word highlights
     */
    renderKaraokeWords(ctx, content, config, fontSize, progress) {
        const words = content.split(' ');
        const activeWordIndex = Math.min(words.length - 1, Math.floor(progress * words.length));

        // Measure widths
        const spaceWidth = ctx.measureText(' ').width;
        const wordWidths = words.map(w => ctx.measureText(w).width);
        const totalWidth = wordWidths.reduce((a, b) => a + b, 0) + (words.length - 1) * spaceWidth;

        let curX = -totalWidth / 2;

        for (let i = 0; i < words.length; i++) {
            const w = words[i];
            const wWidth = wordWidths[i];
            const isActive = i === activeWordIndex;
            const isPast = i < activeWordIndex;

            ctx.save();
            if (isActive) {
                // Active word highlight: bright yellow with scale bounce and glow
                ctx.fillStyle = '#facc15';
                ctx.shadowColor = '#facc15';
                ctx.shadowBlur = 12;
                ctx.translate(curX + wWidth / 2, 0);
                ctx.scale(1.15, 1.15);
                ctx.fillText(w, 0, 0);
            } else if (isPast) {
                ctx.fillStyle = '#ffffff';
                ctx.fillText(w, curX + wWidth / 2, 0);
            } else {
                // Future words muted
                ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
                ctx.fillText(w, curX + wWidth / 2, 0);
            }
            ctx.restore();

            curX += wWidth + spaceWidth;
        }
    },

    /**
     * Draw text with multiline support, background pill, outline stroke, and fill
     */
    drawTextLines(ctx, text, offsetX, offsetY, config, fontSize) {
        const lines = String(text).split('\n');
        const lineHeight = fontSize * (config.lineHeight || 1.25);
        const totalHeight = lines.length * lineHeight;
        const startY = offsetY - (totalHeight / 2) + (lineHeight / 2);

        lines.forEach((line, index) => {
            const lineY = startY + (index * lineHeight);
            const lineWidth = ctx.measureText(line).width;

            // Background pill
            if (config.bgColor && config.bgColor !== 'transparent') {
                ctx.save();
                ctx.fillStyle = config.bgColor;
                const padX = fontSize * 0.3;
                const padY = fontSize * 0.15;
                const rectX = offsetX - (lineWidth / 2) - padX;
                const rectY = lineY - (lineHeight / 2) - padY;
                const rectW = lineWidth + (padX * 2);
                const rectH = lineHeight + (padY * 2);
                
                ctx.beginPath();
                ctx.roundRect ? ctx.roundRect(rectX, rectY, rectW, rectH, 8) : ctx.rect(rectX, rectY, rectW, rectH);
                ctx.fill();
                ctx.restore();
            }

            // Outline / Stroke
            if (config.strokeWidth > 0 && config.strokeColor) {
                ctx.save();
                ctx.strokeStyle = config.strokeColor;
                ctx.lineWidth = config.strokeWidth;
                ctx.lineJoin = 'round';
                ctx.strokeText(line, offsetX, lineY);
                ctx.restore();
            }

            // Text Shadow
            if (config.shadowBlur > 0) {
                ctx.shadowColor = config.shadowColor || 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = config.shadowBlur;
                ctx.shadowOffsetX = 2;
                ctx.shadowOffsetY = 2;
            }

            // Main Text Fill
            ctx.fillStyle = config.color || '#ffffff';
            ctx.fillText(line, offsetX, lineY);
        });
    },

    /**
     * Draw a single grapheme
     */
    drawSingleGrapheme(ctx, char, x, y, config) {
        if (config.strokeWidth > 0 && config.strokeColor) {
            ctx.save();
            ctx.strokeStyle = config.strokeColor;
            ctx.lineWidth = config.strokeWidth;
            ctx.strokeText(char, x, y);
            ctx.restore();
        }
        ctx.fillStyle = config.color || '#ffffff';
        ctx.fillText(char, x, y);
    }
};
