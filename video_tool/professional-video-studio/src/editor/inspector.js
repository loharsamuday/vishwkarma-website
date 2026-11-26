/**
 * Professional Video Studio - Right Sidebar Inspector Panel
 * Real-time property inspector supporting Visuals, Text, Audio, Visualizers, Timers, Particles, and Camera Motions.
 */

import { state } from '../core/state-manager.js';
import { events } from '../core/event-manager.js';
import { projectManager } from '../core/project-manager.js';
import { Utils } from '../../assets/js/utils.js';

export class InspectorPanel {
    constructor(containerElement) {
        this.container = containerElement;
        this.init();
    }

    init() {
        events.on('clip:selected', ({ clip }) => this.render(clip));
        events.on('clip:updated', ({ clip }) => {
            if (state.selectedClipId === clip.id) {
                if (!document.activeElement || !this.container.contains(document.activeElement)) {
                    this.render(clip);
                }
            }
        });
        events.on('clip:transformed', ({ clip }) => {
            this.syncTransformInputs(clip);
        });

        this.render(null);
    }

    render(clip) {
        if (!clip) {
            this.container.innerHTML = `
                <div class="mobile-sheet-header">
                    <div class="mobile-sheet-handle"></div>
                    <span class="mobile-sheet-title">Element Inspector</span>
                    <button type="button" class="mobile-sheet-close" id="btn-close-inspector-sheet">&times;</button>
                </div>
                <div class="inspector-empty">
                    <div class="empty-icon">⚙️</div>
                    <h3>No Element Selected</h3>
                    <p>Select a clip, title, visualizer, or effect on the timeline to customize its properties.</p>
                </div>
            `;
            const closeBtn = this.container.querySelector('#btn-close-inspector-sheet');
            if (closeBtn) closeBtn.onclick = () => window.dispatchEvent(new CustomEvent('studio:close-sheets'));
            return;
        }

        const isVisual = clip.type === 'image' || clip.type === 'video' || clip.type === 'shape';
        const isText = clip.type === 'text';
        const isAudio = clip.type === 'audio';
        const isVisualizer = clip.type === 'visualizer';
        const isTimer = clip.type === 'timer';

        this.container.innerHTML = `
            <div class="mobile-sheet-header">
                <div class="mobile-sheet-handle"></div>
                <span class="mobile-sheet-title">Clip Properties</span>
                <button type="button" class="mobile-sheet-close" id="btn-close-inspector-sheet">&times;</button>
            </div>
            <div class="inspector-header">
                <span class="inspector-badge">${clip.type.toUpperCase()}</span>
                <input type="text" class="inspector-clip-name" id="inp-clip-name" value="${clip.name}" />
            </div>

            <div class="inspector-scroll">
                <!-- TIMING SECTION -->
                <div class="inspector-section">
                    <div class="section-title">⏱ Timing</div>
                    <div class="grid-2">
                        <label>Start (s)
                            <input type="number" id="inp-start-time" step="0.1" min="0" value="${clip.startTime.toFixed(2)}" />
                        </label>
                        <label>Duration (s)
                            <input type="number" id="inp-duration" step="0.1" min="0.2" value="${clip.duration.toFixed(2)}" />
                        </label>
                    </div>
                </div>

                ${isVisual || isText || isVisualizer || isTimer ? `
                <!-- TRANSFORM SECTION -->
                <div class="inspector-section">
                    <div class="section-title">📐 Transform</div>
                    <div class="grid-2">
                        <label>X Position
                            <input type="range" id="inp-pos-x" min="0" max="1" step="0.01" value="${clip.transform.x !== undefined ? clip.transform.x : 0.5}" />
                        </label>
                        <label>Y Position
                            <input type="range" id="inp-pos-y" min="0" max="1" step="0.01" value="${clip.transform.y !== undefined ? clip.transform.y : 0.5}" />
                        </label>
                    </div>
                    <div class="grid-2">
                        <label>Scale
                            <input type="range" id="inp-scale" min="0.1" max="3" step="0.05" value="${clip.transform.scale !== undefined ? clip.transform.scale : 1.0}" />
                        </label>
                        <label>Rotation (°)
                            <input type="range" id="inp-rotation" min="-180" max="180" step="1" value="${clip.transform.rotation || 0}" />
                        </label>
                    </div>
                    <label>Opacity
                        <input type="range" id="inp-opacity" min="0" max="1" step="0.02" value="${clip.transform.opacity !== undefined ? clip.transform.opacity : 1.0}" />
                    </label>
                </div>
                ` : ''}

                ${isVisualizer ? this.renderVisualizerSection(clip) : ''}
                ${isTimer ? this.renderTimerSection(clip) : ''}
                ${isText ? this.renderTextSection(clip) : ''}
                ${isVisual ? this.renderVisualSection(clip) : ''}
                ${isAudio ? this.renderAudioSection(clip) : ''}

                <!-- TRANSITIONS & MOTIONS -->
                ${isVisual || isText ? `
                <div class="inspector-section">
                    <div class="section-title">✨ Transitions & Camera</div>
                    <div class="grid-2">
                        <label>Transition In
                            <select id="sel-anim-in">
                                <option value="none" ${clip.animation.in === 'none' ? 'selected' : ''}>None</option>
                                <option value="fade" ${clip.animation.in === 'fade' ? 'selected' : ''}>Fade</option>
                                <option value="slideleft" ${clip.animation.in === 'slideleft' ? 'selected' : ''}>Slide Left</option>
                                <option value="slideright" ${clip.animation.in === 'slideright' ? 'selected' : ''}>Slide Right</option>
                                <option value="slideup" ${clip.animation.in === 'slideup' ? 'selected' : ''}>Slide Up</option>
                                <option value="slidedown" ${clip.animation.in === 'slidedown' ? 'selected' : ''}>Slide Down</option>
                                <option value="zoom" ${clip.animation.in === 'zoom' ? 'selected' : ''}>Zoom</option>
                                <option value="rotate" ${clip.animation.in === 'rotate' ? 'selected' : ''}>Rotate</option>
                                <option value="wipe" ${clip.animation.in === 'wipe' ? 'selected' : ''}>Wipe</option>
                                <option value="circlereveal" ${clip.animation.in === 'circlereveal' ? 'selected' : ''}>Circle Reveal</option>
                                <option value="diamondreveal" ${clip.animation.in === 'diamondreveal' ? 'selected' : ''}>Diamond Reveal</option>
                                <option value="barndoors" ${clip.animation.in === 'barndoors' ? 'selected' : ''}>Barn Doors</option>
                                <option value="ripple" ${clip.animation.in === 'ripple' ? 'selected' : ''}>Ripple Wave</option>
                                <option value="flash" ${clip.animation.in === 'flash' ? 'selected' : ''}>Flash</option>
                                <option value="glitch" ${clip.animation.in === 'glitch' ? 'selected' : ''}>Glitch</option>
                                <option value="flip" ${clip.animation.in === 'flip' ? 'selected' : ''}>Flip</option>
                                <option value="lightsweep" ${clip.animation.in === 'lightsweep' ? 'selected' : ''}>Light Sweep</option>
                            </select>
                        </label>
                        <label>Transition Out
                            <select id="sel-anim-out">
                                <option value="none" ${clip.animation.out === 'none' ? 'selected' : ''}>None</option>
                                <option value="fade" ${clip.animation.out === 'fade' ? 'selected' : ''}>Fade</option>
                                <option value="slideleft" ${clip.animation.out === 'slideleft' ? 'selected' : ''}>Slide Left</option>
                                <option value="slideright" ${clip.animation.out === 'slideright' ? 'selected' : ''}>Slide Right</option>
                                <option value="zoom" ${clip.animation.out === 'zoom' ? 'selected' : ''}>Zoom</option>
                            </select>
                        </label>
                    </div>

                    ${isVisual ? `
                    <label>Camera Motion
                        <select id="sel-camera-anim">
                            <option value="none" ${clip.animation.camera === 'none' ? 'selected' : ''}>Static</option>
                            <option value="kenburns" ${clip.animation.camera === 'kenburns' ? 'selected' : ''}>Ken Burns (Cinematic Drift)</option>
                            <option value="camerashake" ${clip.animation.camera === 'camerashake' ? 'selected' : ''}>Camera Shake / Beat Hit</option>
                            <option value="whippan" ${clip.animation.camera === 'whippan' ? 'selected' : ''}>Whip Pan Move</option>
                            <option value="dollyzoom" ${clip.animation.camera === 'dollyzoom' ? 'selected' : ''}>Dolly Zoom (Vertigo)</option>
                            <option value="zoomin" ${clip.animation.camera === 'zoomin' ? 'selected' : ''}>Zoom In</option>
                            <option value="zoomout" ${clip.animation.camera === 'zoomout' ? 'selected' : ''}>Zoom Out</option>
                            <option value="slowzoom" ${clip.animation.camera === 'slowzoom' ? 'selected' : ''}>Slow Zoom</option>
                            <option value="fastzoom" ${clip.animation.camera === 'fastzoom' ? 'selected' : ''}>Fast Punch Zoom</option>
                            <option value="panleft" ${clip.animation.camera === 'panleft' ? 'selected' : ''}>Pan Left</option>
                            <option value="panright" ${clip.animation.camera === 'panright' ? 'selected' : ''}>Pan Right</option>
                            <option value="cinematiczoom" ${clip.animation.camera === 'cinematiczoom' ? 'selected' : ''}>Cinematic Tilt & Zoom</option>
                            <option value="rotation" ${clip.animation.camera === 'rotation' ? 'selected' : ''}>Gentle Rotation</option>
                            <option value="parallax" ${clip.animation.camera === 'parallax' ? 'selected' : ''}>Parallax Motion</option>
                        </select>
                    </label>
                    ` : ''}
                </div>
                ` : ''}

                <!-- FILTERS & PARTICLES -->
                ${isVisual ? `
                <div class="inspector-section">
                    <div class="section-title">🎨 Color Grading & FX</div>
                    <label>Particle Overlay
                        <select id="sel-filter-particles">
                            <option value="none" ${clip.filters.particles === 'none' ? 'selected' : ''}>None</option>
                            <option value="fireworks" ${clip.filters.particles === 'fireworks' ? 'selected' : ''}>🎆 Fireworks Bursts</option>
                            <option value="embers" ${clip.filters.particles === 'embers' ? 'selected' : ''}>🔥 Fire Embers / Sparks</option>
                            <option value="matrix" ${clip.filters.particles === 'matrix' ? 'selected' : ''}>💻 Matrix Digital Rain</option>
                            <option value="filmgrain" ${clip.filters.particles === 'filmgrain' ? 'selected' : ''}>🎞 35mm Film Grain & Dust</option>
                            <option value="vhs" ${clip.filters.particles === 'vhs' ? 'selected' : ''}>📼 90s VHS Tape Scanlines</option>
                            <option value="hearts" ${clip.filters.particles === 'hearts' ? 'selected' : ''}>💖 Floating Hearts</option>
                            <option value="snow" ${clip.filters.particles === 'snow' ? 'selected' : ''}>❄️ Falling Snow</option>
                            <option value="rain" ${clip.filters.particles === 'rain' ? 'selected' : ''}>🌧 Rain Streaks</option>
                            <option value="sparkle" ${clip.filters.particles === 'sparkle' ? 'selected' : ''}>✨ Sparkles & Stars</option>
                            <option value="confetti" ${clip.filters.particles === 'confetti' ? 'selected' : ''}>🎉 Festive Confetti</option>
                            <option value="bokeh" ${clip.filters.particles === 'bokeh' ? 'selected' : ''}>🔮 Soft Bokeh Orbs</option>
                            <option value="lightleak" ${clip.filters.particles === 'lightleak' ? 'selected' : ''}>☀️ Warm Light Leak</option>
                        </select>
                    </label>
                    <div class="grid-2">
                        <label>Brightness (%)
                            <input type="range" id="inp-filter-brightness" min="0" max="200" value="${clip.filters.brightness || 100}" />
                        </label>
                        <label>Contrast (%)
                            <input type="range" id="inp-filter-contrast" min="0" max="200" value="${clip.filters.contrast || 100}" />
                        </label>
                    </div>
                    <div class="grid-2">
                        <label>Saturation (%)
                            <input type="range" id="inp-filter-saturate" min="0" max="200" value="${clip.filters.saturate || 100}" />
                        </label>
                        <label>Blur (px)
                            <input type="range" id="inp-filter-blur" min="0" max="25" value="${clip.filters.blur || 0}" />
                        </label>
                    </div>
                    <label>Vignette Intensity
                        <input type="range" id="inp-filter-vignette" min="0" max="100" value="${clip.filters.vignette || 0}" />
                    </label>
                </div>
                ` : ''}
            </div>
        `;

        this.bindEvents(clip);
    }

    renderVisualizerSection(clip) {
        return `
            <div class="inspector-section">
                <div class="section-title">📊 Audio Visualizer Properties</div>
                <label>Spectrum Style
                    <select id="sel-vis-style">
                        <option value="bars" ${clip.visualizerStyle === 'bars' ? 'selected' : ''}>Equalizer Bars (Classic)</option>
                        <option value="circle" ${clip.visualizerStyle === 'circle' ? 'selected' : ''}>Circular Spectrum Ring (Trap/Podcast)</option>
                        <option value="wave" ${clip.visualizerStyle === 'wave' ? 'selected' : ''}>Glowing Waveform Ribbon</option>
                        <option value="dots" ${clip.visualizerStyle === 'dots' ? 'selected' : ''}>Dot Matrix Equalizer</option>
                    </select>
                </label>
                <label>Bar Count (${clip.visualizerBars || 48})
                    <input type="range" id="inp-vis-bars" min="16" max="96" step="8" value="${clip.visualizerBars || 48}" />
                </label>
                <div class="grid-2">
                    <label>Gradient Start
                        <input type="color" id="inp-vis-col1" value="${clip.visualizerColor1 || '#38bdf8'}" />
                    </label>
                    <label>Gradient End
                        <input type="color" id="inp-vis-col2" value="${clip.visualizerColor2 || '#ec4899'}" />
                    </label>
                </div>
            </div>
        `;
    }

    renderTimerSection(clip) {
        return `
            <div class="inspector-section">
                <div class="section-title">⏱ Countdown & Timer Properties</div>
                <label>Display Style
                    <select id="sel-timer-style">
                        <option value="circle" ${clip.timerStyle === 'circle' ? 'selected' : ''}>Circular Animated Ring</option>
                        <option value="cinematic" ${clip.timerStyle === 'cinematic' ? 'selected' : ''}>35mm Film Leader Countdown</option>
                        <option value="stopwatch" ${clip.timerStyle === 'stopwatch' ? 'selected' : ''}>Digital Stopwatch (00:00.00)</option>
                        <option value="badge" ${clip.timerStyle === 'badge' ? 'selected' : ''}>Workout Timer Badge</option>
                    </select>
                </label>
                <label>Start Number
                    <input type="number" id="inp-timer-start" min="1" max="100" value="${clip.timerStartNumber || 5}" />
                </label>
                <label>Accent Color
                    <input type="color" id="inp-timer-col" value="${clip.timerColor || '#38bdf8'}" />
                </label>
            </div>
        `;
    }

    renderTextSection(clip) {
        const t = clip.text;
        return `
            <div class="inspector-section">
                <div class="section-title">🔤 Typography (Hindi & English)</div>
                <label>Text Content
                    <textarea id="inp-text-content" rows="3">${t.content}</textarea>
                </label>
                <div class="grid-2">
                    <label>Font Family
                        <select id="sel-text-font">
                            <option value="Poppins" ${t.font === 'Poppins' ? 'selected' : ''}>Poppins (Modern)</option>
                            <option value="Noto Sans Devanagari" ${t.font === 'Noto Sans Devanagari' ? 'selected' : ''}>Noto Devanagari (हिंदी)</option>
                            <option value="Rozha One" ${t.font === 'Rozha One' ? 'selected' : ''}>Rozha One (हिंदी शाही)</option>
                            <option value="Montserrat" ${t.font === 'Montserrat' ? 'selected' : ''}>Montserrat (Bold)</option>
                            <option value="Bebas Neue" ${t.font === 'Bebas Neue' ? 'selected' : ''}>Bebas Neue (Cinematic)</option>
                            <option value="Pacifico" ${t.font === 'Pacifico' ? 'selected' : ''}>Pacifico (Handwritten)</option>
                            <option value="Inter" ${t.font === 'Inter' ? 'selected' : ''}>Inter (Clean)</option>
                        </select>
                    </label>
                    <label>Font Size (px)
                        <input type="number" id="inp-text-size" min="16" max="200" value="${t.size || 60}" />
                    </label>
                </div>
                <div class="grid-2">
                    <label>Text Color
                        <input type="color" id="inp-text-color" value="${t.color || '#ffffff'}" />
                    </label>
                    <label>Pill Background
                        <input type="color" id="inp-text-bg-color" value="${t.bgColor && t.bgColor !== 'transparent' ? t.bgColor : '#000000'}" />
                    </label>
                </div>
                <label>Text Animation
                    <select id="sel-text-anim">
                        <option value="none" ${t.animation === 'none' ? 'selected' : ''}>Static</option>
                        <option value="karaoke" ${t.animation === 'karaoke' ? 'selected' : ''}>⭐ Karaoke Active Word Highlight</option>
                        <option value="typewriter" ${t.animation === 'typewriter' ? 'selected' : ''}>Typewriter (Letter by Letter)</option>
                        <option value="glitch" ${t.animation === 'glitch' ? 'selected' : ''}>⚡ Glitch RGB Chromatic Split</option>
                        <option value="rubberband" ${t.animation === 'rubberband' ? 'selected' : ''}>🎈 Rubber Band / Jello Bounce</option>
                        <option value="flip3d" ${t.animation === 'flip3d' ? 'selected' : ''}>🔄 3D Perspective Flip In</option>
                        <option value="wordbyword" ${t.animation === 'wordbyword' ? 'selected' : ''}>Word by Word</option>
                        <option value="fade" ${t.animation === 'fade' ? 'selected' : ''}>Fade In / Out</option>
                        <option value="slidein" ${t.animation === 'slidein' ? 'selected' : ''}>Slide In Up</option>
                        <option value="bounce" ${t.animation === 'bounce' ? 'selected' : ''}>Bounce In</option>
                        <option value="zoom" ${t.animation === 'zoom' ? 'selected' : ''}>Zoom In</option>
                        <option value="neon" ${t.animation === 'neon' ? 'selected' : ''}>Pulsing Neon Glow</option>
                        <option value="wave" ${t.animation === 'wave' ? 'selected' : ''}>Sine Wave Motion</option>
                        <option value="scrolling" ${t.animation === 'scrolling' ? 'selected' : ''}>Marquee Scrolling</option>
                    </select>
                </label>
            </div>
        `;
    }

    renderVisualSection(clip) {
        return `
            <div class="inspector-section">
                <div class="section-title">🖼 Media Properties</div>
                <label>Fit Mode
                    <select id="sel-fit-mode">
                        <option value="cover" ${clip.transform.fit === 'cover' ? 'selected' : ''}>Cover (Crop to fill)</option>
                        <option value="contain" ${clip.transform.fit === 'contain' ? 'selected' : ''}>Contain (Letterbox)</option>
                    </select>
                </label>
            </div>
        `;
    }

    renderAudioSection(clip) {
        const a = clip.audio || {};
        return `
            <div class="inspector-section">
                <div class="section-title">🎵 Audio Properties</div>
                <label>Volume (${Math.round((a.volume !== undefined ? a.volume : 1) * 100)}%)
                    <input type="range" id="inp-audio-volume" min="0" max="1.5" step="0.05" value="${a.volume !== undefined ? a.volume : 1}" />
                </label>
                <div class="grid-2">
                    <label>Fade In (s)
                        <input type="number" id="inp-audio-fade-in" step="0.1" min="0" value="${a.fadeIn || 0}" />
                    </label>
                    <label>Fade Out (s)
                        <input type="number" id="inp-audio-fade-out" step="0.1" min="0" value="${a.fadeOut || 0}" />
                    </label>
                </div>
            </div>
        `;
    }

    syncTransformInputs(clip) {
        const posX = this.container.querySelector('#inp-pos-x');
        const posY = this.container.querySelector('#inp-pos-y');
        if (posX) posX.value = clip.transform.x !== undefined ? clip.transform.x : 0.5;
        if (posY) posY.value = clip.transform.y !== undefined ? clip.transform.y : 0.5;
    }

    bindEvents(clip) {
        const update = (props) => projectManager.updateClip(clip.id, props);

        const nameInp = this.container.querySelector('#inp-clip-name');
        if (nameInp) nameInp.oninput = (e) => update({ name: e.target.value });

        const startInp = this.container.querySelector('#inp-start-time');
        if (startInp) startInp.onchange = (e) => update({ startTime: parseFloat(e.target.value) || 0 });

        const durInp = this.container.querySelector('#inp-duration');
        if (durInp) durInp.onchange = (e) => update({ duration: Math.max(0.2, parseFloat(e.target.value) || 1) });

        // Transform bindings
        const posX = this.container.querySelector('#inp-pos-x');
        if (posX) posX.oninput = (e) => update({ transform: { x: parseFloat(e.target.value) } });

        const posY = this.container.querySelector('#inp-pos-y');
        if (posY) posY.oninput = (e) => update({ transform: { y: parseFloat(e.target.value) } });

        const scale = this.container.querySelector('#inp-scale');
        if (scale) scale.oninput = (e) => update({ transform: { scale: parseFloat(e.target.value) } });

        const rot = this.container.querySelector('#inp-rotation');
        if (rot) rot.oninput = (e) => update({ transform: { rotation: parseFloat(e.target.value) } });

        const opac = this.container.querySelector('#inp-opacity');
        if (opac) opac.oninput = (e) => update({ transform: { opacity: parseFloat(e.target.value) } });

        // Visualizer bindings
        const visStyle = this.container.querySelector('#sel-vis-style');
        if (visStyle) visStyle.onchange = (e) => update({ visualizerStyle: e.target.value });

        const visBars = this.container.querySelector('#inp-vis-bars');
        if (visBars) visBars.oninput = (e) => update({ visualizerBars: parseInt(e.target.value, 10) });

        const visCol1 = this.container.querySelector('#inp-vis-col1');
        if (visCol1) visCol1.oninput = (e) => update({ visualizerColor1: e.target.value });

        const visCol2 = this.container.querySelector('#inp-vis-col2');
        if (visCol2) visCol2.oninput = (e) => update({ visualizerColor2: e.target.value });

        // Timer bindings
        const timerStyle = this.container.querySelector('#sel-timer-style');
        if (timerStyle) timerStyle.onchange = (e) => update({ timerStyle: e.target.value });

        const timerStart = this.container.querySelector('#inp-timer-start');
        if (timerStart) timerStart.onchange = (e) => update({ timerStartNumber: parseInt(e.target.value, 10) });

        const timerCol = this.container.querySelector('#inp-timer-col');
        if (timerCol) timerCol.oninput = (e) => update({ timerColor: e.target.value });

        // Text bindings
        const textContent = this.container.querySelector('#inp-text-content');
        if (textContent) textContent.oninput = (e) => update({ text: { content: e.target.value } });

        const textFont = this.container.querySelector('#sel-text-font');
        if (textFont) textFont.onchange = (e) => update({ text: { font: e.target.value } });

        const textSize = this.container.querySelector('#inp-text-size');
        if (textSize) textSize.oninput = (e) => update({ text: { size: parseInt(e.target.value, 10) } });

        const textColor = this.container.querySelector('#inp-text-color');
        if (textColor) textColor.oninput = (e) => update({ text: { color: e.target.value } });

        const textBg = this.container.querySelector('#inp-text-bg-color');
        if (textBg) textBg.oninput = (e) => update({ text: { bgColor: e.target.value } });

        const textAnim = this.container.querySelector('#sel-text-anim');
        if (textAnim) textAnim.onchange = (e) => update({ text: { animation: e.target.value } });

        // Animation & camera bindings
        const animIn = this.container.querySelector('#sel-anim-in');
        if (animIn) animIn.onchange = (e) => update({ animation: { in: e.target.value } });

        const animOut = this.container.querySelector('#sel-anim-out');
        if (animOut) animOut.onchange = (e) => update({ animation: { out: e.target.value } });

        const cameraAnim = this.container.querySelector('#sel-camera-anim');
        if (cameraAnim) cameraAnim.onchange = (e) => update({ animation: { camera: e.target.value } });

        // Filter bindings
        const filterParticles = this.container.querySelector('#sel-filter-particles');
        if (filterParticles) filterParticles.onchange = (e) => update({ filters: { particles: e.target.value } });

        const bright = this.container.querySelector('#inp-filter-brightness');
        if (bright) bright.oninput = (e) => update({ filters: { brightness: parseInt(e.target.value, 10) } });

        const contrast = this.container.querySelector('#inp-filter-contrast');
        if (contrast) contrast.oninput = (e) => update({ filters: { contrast: parseInt(e.target.value, 10) } });

        const saturate = this.container.querySelector('#inp-filter-saturate');
        if (saturate) saturate.oninput = (e) => update({ filters: { saturate: parseInt(e.target.value, 10) } });

        const blur = this.container.querySelector('#inp-filter-blur');
        if (blur) blur.oninput = (e) => update({ filters: { blur: parseInt(e.target.value, 10) } });

        const vignette = this.container.querySelector('#inp-filter-vignette');
        if (vignette) vignette.oninput = (e) => update({ filters: { vignette: parseInt(e.target.value, 10) } });

        // Fit mode
        const fitMode = this.container.querySelector('#sel-fit-mode');
        if (fitMode) fitMode.onchange = (e) => update({ transform: { fit: e.target.value } });

        // Audio volume
        const vol = this.container.querySelector('#inp-audio-volume');
        if (vol) vol.oninput = (e) => update({ audio: { volume: parseFloat(e.target.value) } });

        // Mobile sheet close
        const closeBtn = this.container.querySelector('#btn-close-inspector-sheet');
        if (closeBtn) closeBtn.onclick = () => window.dispatchEvent(new CustomEvent('studio:close-sheets'));
    }
}
