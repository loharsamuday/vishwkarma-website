/**
 * Professional Video Studio - 20 Ready-to-Use 60-Second Video Templates
 * Production-ready, fully editable multi-track templates across Social, Business, Personal, and Educational categories.
 * Every template is calibrated to exactly 60.0 seconds with customized multi-scene timeline architecture.
 */

import { Utils } from '../../assets/js/utils.js';

export const TEMPLATE_CATEGORIES = {
    all: 'All Templates (20)',
    social: 'Social Media & Reels (5)',
    business: 'Business & Marketing (5)',
    creative: 'Personal & Creative (5)',
    educational: 'Educational & Professional (5)'
};

/**
 * Generate a sample SVG canvas data URL for rich, beautiful scene backgrounds
 */
function createSceneGradient(color1, color2, label = '') {
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
            <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${color1}"/>
                <stop offset="100%" stop-color="${color2}"/>
            </linearGradient>
            <radialGradient id="r" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stop-color="rgba(255,255,255,0.15)"/>
                <stop offset="100%" stop-color="rgba(0,0,0,0.6)"/>
            </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#g)"/>
        <rect width="1080" height="1920" fill="url(#r)"/>
        ${label ? `<text x="540" y="960" fill="rgba(255,255,255,0.18)" font-family="sans-serif" font-weight="900" font-size="72" text-anchor="middle" dominant-baseline="middle">${label}</text>` : ''}
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const TEMPLATES = [
    // ==========================================
    // CATEGORY A: SOCIAL MEDIA & INSTAGRAM REELS
    // ==========================================
    {
        id: 'cinematic-instagram-reel',
        name: 'Cinematic Instagram Reel',
        category: 'social',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
        description: 'Atmospheric cinematic travel & lifestyle reel with slow Ken Burns pans, light leaks, and elegant animated titles.',
        tags: ['cinematic', 'reels', 'travel', 'instagram', 'ken burns'],
        sceneTimeline: '0-6s Hook &bull; 6-18s Discovery &bull; 18-32s Core Story &bull; 32-46s Climax &bull; 46-55s Reflection &bull; 55-60s Outro',
        createProject: () => ({
            id: Utils.generateId('proj_cinematic_reel'),
            title: 'Cinematic Instagram Reel',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0a0a0f',
            overlayParticle: 'lightleak',
            tracks: [
                { id: 'track_text_1', name: 'Cinematic Titles', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Atmosphere & FX', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Visual Scenes', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Soundtrack', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                // Audio Track (0 - 60s)
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Cinematic Ambient Chill', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.5, fadeOut: 2.0 } },

                // Visual Scenes (6 scenes spanning 60 seconds)
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 1: Golden Dawn', src: createSceneGradient('#1e293b', '#0f172a', 'SCENE 01'), startTime: 0, duration: 8.0, transform: { fit: 'cover', scale: 1.0 }, animation: { camera: 'kenburns', cameraIntensity: 0.12, in: 'fade', inDuration: 0.8 } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 2: Mountain Ridge', src: createSceneGradient('#064e3b', '#022c22', 'SCENE 02'), startTime: 8.0, duration: 12.0, transform: { fit: 'cover', scale: 1.0 }, animation: { camera: 'panright', in: 'crossfade', inDuration: 0.8 } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 3: Deep Forest', src: createSceneGradient('#312e81', '#1e1b4b', 'SCENE 03'), startTime: 20.0, duration: 14.0, transform: { fit: 'cover', scale: 1.0 }, animation: { camera: 'slowzoom', in: 'crossfade', inDuration: 0.8 } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 4: Midnight Canyon', src: createSceneGradient('#4c0519', '#1f030b', 'SCENE 04'), startTime: 34.0, duration: 12.0, transform: { fit: 'cover', scale: 1.0 }, animation: { camera: 'cinematiczoom', in: 'crossfade', inDuration: 0.8 } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 5: Ocean Horizon', src: createSceneGradient('#0f172a', '#1e3a8a', 'SCENE 05'), startTime: 46.0, duration: 9.0, transform: { fit: 'cover', scale: 1.0 }, animation: { camera: 'panleft', in: 'crossfade', inDuration: 0.8 } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 6: Final Vista', src: createSceneGradient('#18181b', '#09090b', 'OUTRO'), startTime: 55.0, duration: 5.0, transform: { fit: 'cover', scale: 1.0 }, animation: { camera: 'slowzoom', in: 'crossfade', inDuration: 0.8 } },

                // Animated Text Layers
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Opening Title', startTime: 1.0, duration: 6.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'FIND YOUR\nHORIZON', font: 'Montserrat', size: 78, color: '#ffffff', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Discovery Subtitle', startTime: 9.0, duration: 9.0, transform: { x: 0.5, y: 0.75 }, text: { content: 'Every journey begins with a single step', font: 'Poppins', size: 42, color: '#cbd5e1', bgColor: 'rgba(0,0,0,0.5)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Narrative Lead', startTime: 22.0, duration: 10.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'UNFILTERED\nMOMENTS', font: 'Montserrat', size: 72, color: '#f8fafc', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Climax Text', startTime: 36.0, duration: 9.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'FEEL THE ADVENTURE', font: 'Bebas Neue', size: 84, color: '#38bdf8', animation: 'bounce' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Closing Handle', startTime: 55.0, duration: 5.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Follow @YourHandle\nfor more stories', font: 'Poppins', size: 48, color: '#ffffff', animation: 'fade' } }
            ]
        })
    },

    {
        id: 'trending-instagram-reel',
        name: 'Trending Instagram Reel',
        category: 'social',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #3b82f6 100%)',
        description: 'High-energy vertical reel with fast-paced beat sync cuts, flash transitions, camera shake impacts, and bold hooks.',
        tags: ['trending', 'viral', 'fast cuts', 'reels', 'tiktok'],
        sceneTimeline: '0-5s Hook &bull; 5-18s Point 1 &bull; 18-32s Point 2 &bull; 32-45s Point 3 &bull; 45-55s Pro Tip &bull; 55-60s Share CTA',
        createProject: () => ({
            id: Utils.generateId('proj_trending_reel'),
            title: 'Trending Instagram Reel',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0c0a1a',
            tracks: [
                { id: 'track_text_1', name: 'Dynamic Hooks', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Impact FX', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Fast Scenes', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Beat Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Upbeat Energy Beat', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.9, fadeIn: 0.5, fadeOut: 1.5 } },

                // 6 Rapid-paced scenes
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Hook Scene', src: createSceneGradient('#be185d', '#831843', 'HOOK'), startTime: 0, duration: 6.0, animation: { camera: 'fastzoom', in: 'flash' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Point 1 Scene', src: createSceneGradient('#4338ca', '#312e81', 'POINT 1'), startTime: 6.0, duration: 12.0, animation: { camera: 'camerashake', in: 'slideleft' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Point 2 Scene', src: createSceneGradient('#065f46', '#022c22', 'POINT 2'), startTime: 18.0, duration: 14.0, animation: { camera: 'whippan', in: 'zoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Point 3 Scene', src: createSceneGradient('#854d0e', '#713f12', 'POINT 3'), startTime: 32.0, duration: 13.0, animation: { camera: 'fastzoom', in: 'glitch' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Secret Pro Tip', src: createSceneGradient('#6b21a8', '#3b0764', 'PRO TIP'), startTime: 45.0, duration: 10.0, animation: { camera: 'camerashake', in: 'flash' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'CTA Scene', src: createSceneGradient('#1e293b', '#0f172a', 'SAVE REEL'), startTime: 55.0, duration: 5.0, animation: { in: 'crossfade' } },

                // Kinetic Text
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Viral Hook Text', startTime: 0.5, duration: 5.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'STOP SCROLLING! ⚡\n3 SECRETS REVEALED', font: 'Montserrat', size: 68, color: '#facc15', bgColor: 'rgba(0,0,0,0.7)', animation: 'bounce' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Secret 1 Text', startTime: 7.0, duration: 10.0, transform: { x: 0.5, y: 0.5 }, text: { content: '#1: AUTOMATE YOUR WORKFLOW', font: 'Poppins', size: 54, color: '#ffffff', animation: 'karaoke' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Secret 2 Text', startTime: 19.0, duration: 11.0, transform: { x: 0.5, y: 0.5 }, text: { content: '#2: FOCUS ON QUALITY NOT NOISE', font: 'Poppins', size: 52, color: '#38bdf8', animation: 'glitch' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Secret 3 Text', startTime: 33.0, duration: 11.0, transform: { x: 0.5, y: 0.5 }, text: { content: '#3: CONSISTENCY ALWAYS WINS', font: 'Poppins', size: 54, color: '#4ade80', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Callout Text', startTime: 55.0, duration: 5.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'SAVE THIS REEL & SHARE 📲\nComment "INFO" below', font: 'Montserrat', size: 54, color: '#ffffff', animation: 'bounce' } }
            ]
        })
    },

    {
        id: 'photo-slideshow-reel',
        name: 'Photo Slideshow Reel (12 Photos)',
        category: 'social',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)',
        description: 'Full 12-photo story slideshow (5 seconds per photo) with smooth Ken Burns drifts, crossfades, and elegant memory captions.',
        tags: ['slideshow', 'photos', 'reels', 'memories', '12 photos'],
        sceneTimeline: '12 Photo Slots &bull; 5 Seconds Each &bull; Perfectly timed to 60.0s total duration',
        createProject: () => {
            const project = {
                id: Utils.generateId('proj_photo_slideshow'),
                title: 'Photo Slideshow Reel (12 Photos)',
                aspectRatio: '9:16',
                width: 1080,
                height: 1920,
                fps: 30,
                duration: 60.0,
                backgroundColor: '#0a0a0f',
                tracks: [
                    { id: 'track_text_1', name: 'Photo Captions', type: 'text', visible: true, locked: false, muted: false },
                    { id: 'track_video_1', name: '12 Photo Slots', type: 'video', visible: true, locked: false, muted: false },
                    { id: 'track_audio_1', name: 'Acoustic Sound', type: 'audio', visible: true, locked: false, muted: false }
                ],
                clips: [
                    { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Acoustic Ambient Harmony', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.0, fadeOut: 2.0 } }
                ]
            };

            const colors = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#e11d48', '#0284c7', '#059669', '#d97706', '#7c3aed', '#0891b2'];
            const captions = [
                'Chapter 1: The Beginning',
                'Golden Sunset Glow',
                'Wandering New Paths',
                'Cherished Laughs',
                'Unfiltered Smiles',
                'Campfire Whispers',
                'Starlit Skies Above',
                'Chasing Big Dreams',
                'Moments of Peace',
                'Together Across Miles',
                'Forever in our Hearts',
                'The Story Continues...'
            ];

            for (let i = 0; i < 12; i++) {
                const startTime = i * 5.0;
                project.clips.push({
                    id: Utils.generateId('clip'),
                    trackId: 'track_video_1',
                    type: 'image',
                    name: `Photo Slot ${i + 1}`,
                    src: createSceneGradient(colors[i], '#0f172a', `PHOTO ${i + 1}`),
                    startTime,
                    duration: 5.0,
                    transform: { fit: 'cover' },
                    animation: { camera: i % 2 === 0 ? 'kenburns' : 'slowzoom', in: 'crossfade', inDuration: 0.6 }
                });

                project.clips.push({
                    id: Utils.generateId('clip'),
                    trackId: 'track_text_1',
                    type: 'text',
                    name: `Caption ${i + 1}`,
                    startTime: startTime + 0.3,
                    duration: 4.4,
                    transform: { x: 0.5, y: 0.82 },
                    text: { content: captions[i], font: 'Poppins', size: 44, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'fade' }
                });
            }

            return project;
        }
    },

    {
        id: 'motivational-reel',
        name: 'Motivational Reel',
        category: 'social',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #18181b 0%, #27272a 50%, #09090b 100%)',
        description: 'Powerful inspirational quote reel with rising fire embers, high-contrast monochrome visuals, and cinematic typographic reveal.',
        tags: ['motivation', 'fitness', 'mindset', 'quotes', 'inspiration'],
        sceneTimeline: '0-8s The Struggle &bull; 8-22s The Sacrifice &bull; 22-38s The Transformation &bull; 38-52s The Victory &bull; 52-60s Action',
        createProject: () => ({
            id: Utils.generateId('proj_motivational'),
            title: 'Motivational Reel',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#050505',
            overlayParticle: 'embers',
            tracks: [
                { id: 'track_text_1', name: 'Bold Quotes', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Embers & Mood', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Visual Scenes', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Epic Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Motivational Ambient Beat', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.9, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 1: The Dark', src: createSceneGradient('#18181b', '#000000', 'STAGE 1'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom', in: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 2: The Grind', src: createSceneGradient('#3f3f46', '#18181b', 'STAGE 2'), startTime: 12.0, duration: 15.0, animation: { camera: 'panup', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 3: Breakthrough', src: createSceneGradient('#713f12', '#18181b', 'STAGE 3'), startTime: 27.0, duration: 18.0, animation: { camera: 'fastzoom', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Scene 4: Greatness', src: createSceneGradient('#022c22', '#000000', 'STAGE 4'), startTime: 45.0, duration: 15.0, animation: { camera: 'kenburns', in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Quote 1', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'WHEN YOU FEEL\nLIKE QUITTING...', font: 'Montserrat', size: 66, color: '#f8fafc', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Quote 2', startTime: 13.0, duration: 12.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'REMEMBER WHY\nYOU STARTED', font: 'Montserrat', size: 70, color: '#facc15', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Quote 3', startTime: 28.0, duration: 15.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'CHAMPIONS ARE BUILT\nIN THE SHADOWS', font: 'Bebas Neue', size: 88, color: '#38bdf8', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Quote 4', startTime: 46.0, duration: 13.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'BE RELENTLESS.\nWAKE UP & CONQUER.', font: 'Montserrat', size: 64, color: '#4ade80', animation: 'bounce' } }
            ]
        })
    },

    {
        id: 'business-promotion-reel',
        name: 'Business Promotion Reel',
        category: 'social',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #0284c7 0%, #0369a1 50%, #075985 100%)',
        description: 'Corporate and SME business promotional reel showcasing services, discount banners, client satisfaction badges, and contact CTA.',
        tags: ['business', 'promo', 'agency', 'marketing', 'sales'],
        sceneTimeline: '0-8s Brand Hook &bull; 8-22s Services &bull; 22-38s Offer Details &bull; 38-50s Trust &bull; 50-60s Contact CTA',
        createProject: () => ({
            id: Utils.generateId('proj_business_promo'),
            title: 'Business Promotion Reel',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#080c14',
            tracks: [
                { id: 'track_text_1', name: 'Promo Copy', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Badges & Tags', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Product Slides', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Promo Sound', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Energetic Business Track', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 0.8, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Intro Slide', src: createSceneGradient('#0369a1', '#082f49', 'BUSINESS PROMO'), startTime: 0, duration: 10.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Services Slide', src: createSceneGradient('#1e293b', '#0f172a', 'SERVICES'), startTime: 10.0, duration: 14.0, animation: { camera: 'panleft', in: 'slideleft' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Special Offer Slide', src: createSceneGradient('#4338ca', '#1e1b4b', 'SPECIAL OFFER'), startTime: 24.0, duration: 16.0, animation: { camera: 'fastzoom', in: 'zoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Testimonials Slide', src: createSceneGradient('#065f46', '#022c22', 'CLIENT REVIEWS'), startTime: 40.0, duration: 12.0, animation: { camera: 'panright', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Contact Slide', src: createSceneGradient('#0f172a', '#020617', 'CONTACT US'), startTime: 52.0, duration: 8.0, animation: { in: 'crossfade' } },

                // Badge overlay
                { id: Utils.generateId('clip'), trackId: 'track_overlay_1', type: 'shape', name: 'Discount Badge', shapeType: 'rectangle', shapeSize: 280, shapeColor: '#ef4444', startTime: 25.0, duration: 14.0, transform: { x: 0.5, y: 0.3 }, animation: { in: 'bounce' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Promo Headline', startTime: 1.0, duration: 8.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'SCALE YOUR BUSINESS\nTO NEW HEIGHTS', font: 'Montserrat', size: 66, color: '#ffffff', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Services List', startTime: 11.0, duration: 12.0, transform: { x: 0.5, y: 0.5 }, text: { content: '✔ Full Digital Marketing\n✔ High-Converting Funnels\n✔ 24/7 Dedicated Support', font: 'Poppins', size: 48, color: '#f8fafc', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Offer Text', startTime: 25.0, duration: 14.0, transform: { x: 0.5, y: 0.55 }, text: { content: 'SPECIAL 40% OFF\nTHIS MONTH ONLY!', font: 'Montserrat', size: 68, color: '#facc15', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Callout', startTime: 52.0, duration: 8.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Visit yourwebsite.com\nCall +1 (800) 123-4567', font: 'Poppins', size: 46, color: '#38bdf8', animation: 'fade' } }
            ]
        })
    },

    // ==========================================
    // CATEGORY B: BUSINESS & MARKETING
    // ==========================================
    {
        id: 'product-advertisement',
        name: 'Product Advertisement',
        category: 'business',
        aspectRatio: '1:1',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)',
        description: 'Square 1:1 product commercial with 360 feature highlights, pricing discounts, warranty guarantees, and shop-now ending.',
        tags: ['product', 'ad', 'ecommerce', 'square', 'sales'],
        sceneTimeline: '0-8s Reveal &bull; 8-22s Specs &bull; 22-38s In Action &bull; 38-50s Price Deal &bull; 50-60s Shop Now',
        createProject: () => ({
            id: Utils.generateId('proj_product_ad'),
            title: 'Product Advertisement',
            aspectRatio: '1:1',
            width: 1080,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0b0f19',
            tracks: [
                { id: 'track_text_1', name: 'Product Copy', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Price Badges', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Product Angles', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Modern Beat', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.0, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Hero Reveal', src: createSceneGradient('#1e293b', '#0f172a', 'PRODUCT 360'), startTime: 0, duration: 12.0, animation: { camera: 'kenburns' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Specs Showcase', src: createSceneGradient('#312e81', '#1e1b4b', 'TECH SPECS'), startTime: 12.0, duration: 16.0, animation: { camera: 'slowzoom', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Real Life Use', src: createSceneGradient('#065f46', '#022c22', 'IN ACTION'), startTime: 28.0, duration: 16.0, animation: { camera: 'panleft', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Special Price', src: createSceneGradient('#831843', '#4c0519', 'DEAL'), startTime: 44.0, duration: 16.0, animation: { camera: 'fastzoom', in: 'zoom' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Title', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.35 }, text: { content: 'NEXT-GEN PRO AUDIO', font: 'Montserrat', size: 58, color: '#ffffff', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Specs', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'Active Noise Cancelling\n40-Hour Battery Life\nUltra-Soft Memory Foam', font: 'Poppins', size: 42, color: '#cbd5e1', bgColor: 'rgba(0,0,0,0.6)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Price', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'NOW ONLY $199\nRegular Price $299', font: 'Montserrat', size: 62, color: '#facc15', animation: 'bounce' } }
            ]
        })
    },

    {
        id: 'grocery-store-promotion',
        name: 'Grocery Store Promotion',
        category: 'business',
        aspectRatio: '1:1',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
        description: 'Fresh supermarket grocery promotions with price discounts, fresh fruits & vegetable highlights, and WhatsApp home delivery.',
        tags: ['grocery', 'supermarket', 'vegetables', 'discounts', 'delivery'],
        sceneTimeline: '0-8s Store Welcome &bull; 8-22s Fresh Produce &bull; 22-38s Daily Essentials &bull; 38-50s Delivery &bull; 50-60s Address',
        createProject: () => ({
            id: Utils.generateId('proj_grocery_promo'),
            title: 'Grocery Store Promotion',
            aspectRatio: '1:1',
            width: 1080,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#042f2e',
            tracks: [
                { id: 'track_text_1', name: 'Deals & Prices', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Icons & Badges', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Grocery Slides', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Background Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Happy Chimes', presetMusic: 'birthday', startTime: 0, duration: 60.0, audio: { volume: 0.75, fadeIn: 0.5, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Store Welcome', src: createSceneGradient('#065f46', '#022c22', 'FRESH MART'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Fresh Fruits', src: createSceneGradient('#9a3412', '#431407', 'FRESH FRUITS'), startTime: 12.0, duration: 15.0, animation: { camera: 'panright', in: 'slideleft' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Dairy & Grains', src: createSceneGradient('#1e3a8a', '#0f172a', 'DAILY ESSENTIALS'), startTime: 27.0, duration: 16.0, animation: { camera: 'slowzoom', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Delivery Info', src: createSceneGradient('#111827', '#030712', 'HOME DELIVERY'), startTime: 43.0, duration: 17.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Grocery Welcome', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'SUPER SAVINGS GROCERY 🛒\nFresh Stock Daily!', font: 'Montserrat', size: 56, color: '#facc15', animation: 'bounce' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Fruits Discount', startTime: 13.0, duration: 13.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'FLAT 30% OFF\nOn All Fresh Fruits & Veggies', font: 'Poppins', size: 48, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Essentials Deal', startTime: 28.0, duration: 14.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'BUY 1 GET 1 FREE\nOn Rice, Grains & Spices', font: 'Poppins', size: 48, color: '#4ade80', bgColor: 'rgba(0,0,0,0.6)', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Delivery Callout', startTime: 44.0, duration: 15.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'FREE 30-MIN HOME DELIVERY 🚚\nWhatsApp: +91 98765 43210\nMain Market Road, City Center', font: 'Poppins', size: 42, color: '#38bdf8', animation: 'typewriter' } }
            ]
        })
    },

    {
        id: 'grand-opening',
        name: 'Grand Opening / Relaunching',
        category: 'business',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 50%, #7c3aed 100%)',
        description: 'Cinematic grand opening video featuring film countdown, fireworks, venue showcase, VIP inaugural offers, and date announcement.',
        tags: ['grand opening', 'launch', 'countdown', 'fireworks', 'celebration'],
        sceneTimeline: '0-6s Film Countdown &bull; 6-18s Big Announcement &bull; 18-35s Venue Tour &bull; 35-48s VIP Offer &bull; 48-60s Date & Location',
        createProject: () => ({
            id: Utils.generateId('proj_grand_opening'),
            title: 'Grand Opening & Launching',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0a0a0f',
            overlayParticle: 'fireworks',
            tracks: [
                { id: 'track_text_1', name: 'Announcements', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Timer & FX', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Venue Scenes', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Soundtrack', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Upbeat Energy', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.9, fadeIn: 1.0, fadeOut: 2.0 } },

                // Countdown Timer (0 - 5s)
                { id: Utils.generateId('clip'), trackId: 'track_overlay_1', type: 'timer', name: '35mm Film Leader', timerStyle: 'cinematic', timerStartNumber: 5, timerColor: '#f59e0b', startTime: 0, duration: 5.0 },

                // Venue Slides (6 - 60s)
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Building Exterior', src: createSceneGradient('#1e293b', '#0f172a', 'EXTERIOR'), startTime: 5.0, duration: 15.0, animation: { camera: 'fastzoom', in: 'flash' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Interior Tour', src: createSceneGradient('#312e81', '#1e1b4b', 'LUXURY INTERIOR'), startTime: 20.0, duration: 18.0, animation: { camera: 'kenburns', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Special VIP Offer', src: createSceneGradient('#831843', '#4c0519', 'VIP OFFER'), startTime: 38.0, duration: 14.0, animation: { camera: 'slowzoom', in: 'diamondreveal' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Date & Address', src: createSceneGradient('#0f172a', '#020617', 'ALL WELCOME'), startTime: 52.0, duration: 8.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Announcement', startTime: 6.0, duration: 13.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'WE ARE OFFICIALLY LIVE!\nGRAND OPENING 🎉', font: 'Montserrat', size: 76, color: '#facc15', animation: 'bounce' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Tour Text', startTime: 21.0, duration: 16.0, transform: { x: 0.5, y: 0.75 }, text: { content: 'Experience Luxury Dining & Shopping\nUnder One Magnificent Roof', font: 'Poppins', size: 48, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Inaugural Discount', startTime: 39.0, duration: 12.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'FIRST 100 GUESTS GET\nFLAT 50% DISCOUNT VOUCHERS!', font: 'Montserrat', size: 68, color: '#f43f5e', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Address Text', startTime: 52.0, duration: 8.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Join Us Saturday, 10:00 AM\nOpposite Central Mall, City Square', font: 'Poppins', size: 54, color: '#38bdf8', animation: 'fade' } }
            ]
        })
    },

    {
        id: 'festival-offer-reel',
        name: 'Festival Offer Reel (Diwali/Holi)',
        category: 'business',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 50%, #e11d48 100%)',
        description: 'Vibrant festival discount reel with traditional Hindi greetings (शुभ दीपावली), sparkles, gold ribbons, and mega festival offers.',
        tags: ['festival', 'diwali', 'holi', 'hindi', 'offers', 'sale'],
        sceneTimeline: '0-8s Traditional Wishes &bull; 8-24s Festival Sale &bull; 24-40s Top Categories &bull; 40-52s Free Gifts &bull; 52-60s Shop CTA',
        createProject: () => ({
            id: Utils.generateId('proj_festival_offer'),
            title: 'Festival Offer Reel',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#1f1300',
            overlayParticle: 'sparkle',
            tracks: [
                { id: 'track_text_1', name: 'Hindi & English Copy', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Festive FX', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Festive Slides', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Festive Harmony', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Diwali Welcome', src: createSceneGradient('#7c2d12', '#451a03', 'शुभ दीपावली'), startTime: 0, duration: 12.0, animation: { camera: 'kenburns' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Dhamaka Sale', src: createSceneGradient('#b45309', '#78350f', 'DHAMAKA SALE'), startTime: 12.0, duration: 16.0, animation: { camera: 'slowzoom', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Fashion & Gold', src: createSceneGradient('#831843', '#500724', 'SPECIAL COLLECTIONS'), startTime: 28.0, duration: 16.0, animation: { camera: 'panleft', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Store Offer CTA', src: createSceneGradient('#1e1b4b', '#0f172a', 'SHOP NOW'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Hindi Wishes', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'शुभ दीपावली एवं त्योहारों की\nहार्दिक शुभकामनाएँ 🪔', font: 'Rozha One', size: 68, color: '#facc15', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Mega Sale Text', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.55 }, text: { content: 'MEGA FESTIVAL SALE IS LIVE!\nFlat 50% - 70% Off Everything', font: 'Montserrat', size: 64, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Assured Gifts', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.55 }, text: { content: 'हर खरीद पर सुनिश्चित उपहार 🎁\nAssured Silver Coin on ₹5000+', font: 'Noto Sans Devanagari', size: 54, color: '#38bdf8', bgColor: 'rgba(0,0,0,0.6)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'CTA Ending', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'ऑफर सीमित समय के लिए\nVisit our Store or Shop Online!', font: 'Poppins', size: 54, color: '#facc15', animation: 'bounce' } }
            ]
        })
    },

    {
        id: 'corporate-business-intro',
        name: 'Corporate Business Introduction',
        category: 'business',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0284c7 100%)',
        description: 'High-level executive enterprise video presentation with mission statement, core pillars, global statistics, and client trust logos.',
        tags: ['corporate', 'presentation', 'company profile', 'enterprise', 'b2b'],
        sceneTimeline: '0-8s Corporate Identity &bull; 8-22s Mission &bull; 22-38s Services &bull; 38-50s Global Stats &bull; 50-60s Contact',
        createProject: () => ({
            id: Utils.generateId('proj_corporate_intro'),
            title: 'Corporate Business Introduction',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#070a12',
            tracks: [
                { id: 'track_text_1', name: 'Corporate Slides', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Executive Footage', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Soundtrack', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Executive Ambient Pad', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.8, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 1: Skyline', src: createSceneGradient('#0f172a', '#1e293b', 'GLOBAL ENTERPRISE'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 2: Technology Hub', src: createSceneGradient('#1e1b4b', '#0f172a', 'INNOVATION'), startTime: 12.0, duration: 16.0, animation: { camera: 'panleft', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 3: Solutions', src: createSceneGradient('#022c22', '#0f172a', 'SOLUTIONS'), startTime: 28.0, duration: 16.0, animation: { camera: 'panright', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 4: World Presence', src: createSceneGradient('#172554', '#0f172a', 'WORLDWIDE'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Headline 1', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'EMPOWERING GLOBAL ENTERPRISES\nTHROUGH ADVANCED TECHNOLOGY', font: 'Montserrat', size: 66, color: '#ffffff', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Mission', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: '15+ Years of Excellence\nTransforming Ideas into Resilient Scalable Systems', font: 'Poppins', size: 52, color: '#93c5fd', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Stats', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: '500+ Enterprise Clients &bull; 30 Countries\n99.99% Uptime & Industry Leader 2026', font: 'Poppins', size: 54, color: '#4ade80', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Closing', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Let\'s Build the Future Together\ncontact@company.com &bull; www.company.com', font: 'Montserrat', size: 52, color: '#ffffff', animation: 'fade' } }
            ]
        })
    },

    // ==========================================
    // CATEGORY C: PERSONAL & CREATIVE
    // ==========================================
    {
        id: 'birthday-celebration',
        name: 'Birthday Celebration Video',
        category: 'creative',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #f43f5e 0%, #ec4899 50%, #a855f7 100%)',
        description: 'Joyful birthday greeting card with confetti bursts, Happy Birthday melody soundtrack, heartfelt wishes in English & Hindi, and photo frames.',
        tags: ['birthday', 'celebration', 'party', 'confetti', 'hindi wishes'],
        sceneTimeline: '0-8s Happy Birthday Song &bull; 8-22s Photo Memories &bull; 22-38s Wishes & Hindi Blessings &bull; 38-52s Celebration Moments &bull; 52-60s Love & Hugs',
        createProject: () => ({
            id: Utils.generateId('proj_birthday'),
            title: 'Happy Birthday Celebration',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#160411',
            overlayParticle: 'confetti',
            tracks: [
                { id: 'track_text_1', name: 'Wishes & Greetings', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Festive Confetti', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Birthday Photos', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Birthday Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Birthday Chimes', presetMusic: 'birthday', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 0.5, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 1: Cake Time', src: createSceneGradient('#be123c', '#4c0519', 'HAPPY BIRTHDAY'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 2: Special Memories', src: createSceneGradient('#86198f', '#4a044e', 'MEMORIES'), startTime: 12.0, duration: 16.0, animation: { camera: 'kenburns', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 3: Joy & Smiles', src: createSceneGradient('#1d4ed8', '#1e1b4b', 'CELEBRATE'), startTime: 28.0, duration: 16.0, animation: { camera: 'panleft', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Slide 4: Best Wishes', src: createSceneGradient('#047857', '#022c22', 'WISHES'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Happy Birthday Name', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'HAPPY BIRTHDAY! 🎂\nWishing You All The Joy', font: 'Montserrat', size: 76, color: '#facc15', animation: 'bounce' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Memories Text', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'May your day be filled with warm smiles,\nlaughs, and unforgettable moments!', font: 'Poppins', size: 48, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Hindi Blessing', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'जन्मदिन की अनंत शुभकामनाएँ! ✨\nईश्वर आपको सदा स्वस्थ एवं प्रसन्न रखे', font: 'Noto Sans Devanagari', size: 64, color: '#38bdf8', animation: 'wave' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Closing Love', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'With Lots of Love & Hugs ❤️\nFrom Family & Best Friends', font: 'Pacifico', size: 68, color: '#fda4af', animation: 'fade' } }
            ]
        })
    },

    {
        id: 'wedding-invitation',
        name: 'Wedding Invitation Video',
        category: 'creative',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #78350f 0%, #b45309 50%, #f59e0b 100%)',
        description: 'Royal Indian wedding invitation with Rozha One Devanagari calligraphy, gold motifs, floating hearts, and romantic ambient harmony.',
        tags: ['wedding', 'invitation', 'royal', 'hindi', 'marriage', 'anniversary'],
        sceneTimeline: '0-8s Auspicious Invocation &bull; 8-22s Bride & Groom &bull; 22-38s Events Schedule &bull; 38-52s Venue & Time &bull; 52-60s RSVP',
        createProject: () => ({
            id: Utils.generateId('proj_wedding'),
            title: 'Royal Wedding Invitation',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#140c03',
            overlayParticle: 'hearts',
            tracks: [
                { id: 'track_text_1', name: 'Royal Calligraphy', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Hearts & Flares', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Royal Backgrounds', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Shehnai / Music', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Romantic Harmony', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.5, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Ganesh Invocation', src: createSceneGradient('#78350f', '#451a03', 'शुभ विवाह'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Couple Slide', src: createSceneGradient('#831843', '#500724', 'TWO SOULS'), startTime: 12.0, duration: 16.0, animation: { camera: 'kenburns', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Ceremony Events', src: createSceneGradient('#451a03', '#1c1917', 'RITUALS'), startTime: 28.0, duration: 16.0, animation: { camera: 'panleft', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Venue Card', src: createSceneGradient('#1c1917', '#0c0a09', 'VENUE & RSVP'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Ganesh Shlok', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.45 }, text: { content: '॥ श्री गणेशाय नमः ॥\nTwo Hearts Unite in Eternal Love', font: 'Rozha One', size: 68, color: '#facc15', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Couple Names', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'ROHAN &bull; WEDS &bull; ANANYA\nTogether With Their Families', font: 'Rozha One', size: 76, color: '#ffffff', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Events', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: '✨ Mehendi & Sangeet: Dec 11, 6:00 PM\n💍 Wedding Ceremony: Dec 12, 11:00 AM\n🎉 Grand Reception: Dec 12, 7:00 PM', font: 'Poppins', size: 48, color: '#fde68a', bgColor: 'rgba(0,0,0,0.65)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Venue RSVP', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'The Grand Palace Heritage, Udaipur\nउपस्थिति एवं आशीर्वाद सादर प्रार्थनीय है\nRSVP: +91 98765 12345', font: 'Noto Sans Devanagari', size: 54, color: '#facc15', animation: 'fade' } }
            ]
        })
    },

    {
        id: 'travel-cinematic-reel',
        name: 'Travel Cinematic Reel',
        category: 'creative',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 50%, #1e3a8a 100%)',
        description: 'Breathtaking wanderlust travel video with location stamp badges, parallax pans, ocean sunrises, and wanderlust quotes.',
        tags: ['travel', 'wanderlust', 'drone', 'cinematic', 'vacation'],
        sceneTimeline: '0-8s Flight & Departure &bull; 8-22s Paradise Coast &bull; 22-38s Ancient Temples &bull; 38-50s Local Flavors &bull; 50-60s Bucket List',
        createProject: () => ({
            id: Utils.generateId('proj_travel_reel'),
            title: 'Travel Cinematic Reel',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#04121a',
            overlayParticle: 'lightleak',
            tracks: [
                { id: 'track_text_1', name: 'Location Titles', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Destination Scenes', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Soundtrack', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Wanderlust Chimes', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Takeoff Slide', src: createSceneGradient('#0891b2', '#164e63', 'TAKE OFF'), startTime: 0, duration: 12.0, animation: { camera: 'fastzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Turquoise Waters', src: createSceneGradient('#0284c7', '#0c4a6e', 'ISLAND COAST'), startTime: 12.0, duration: 16.0, animation: { camera: 'kenburns', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Mountain Hike', src: createSceneGradient('#065f46', '#022c22', 'ALPINE PEAKS'), startTime: 28.0, duration: 16.0, animation: { camera: 'panright', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Golden Sunset', src: createSceneGradient('#9a3412', '#431407', 'SUNSET MEMORIES'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Destination Stamp', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'ESCAPE THE ORDINARY\nDestination: Bali, Indonesia ✈️', font: 'Montserrat', size: 64, color: '#ffffff', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Coast Quote', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.75 }, text: { content: 'Crystal waters & endless tides\nWhere every sunset tells a story', font: 'Poppins', size: 44, color: '#e0f2fe', bgColor: 'rgba(0,0,0,0.5)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Summit Text', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'CHASING HIGH PEAKS\nAlive in the wild unknown', font: 'Bebas Neue', size: 84, color: '#facc15', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Bucket List Callout', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Add this to your 2026 bucket list 📍\nFollow @TravelAdventures', font: 'Poppins', size: 48, color: '#38bdf8', animation: 'bounce' } }
            ]
        })
    },

    {
        id: 'memories-slideshow',
        name: 'Memories Slideshow',
        category: 'creative',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #475569 0%, #334155 50%, #1e293b 100%)',
        description: 'Heartfelt nostalgic tribute slideshow for family milestones, reunions, anniversaries, and childhood memories.',
        tags: ['memories', 'family', 'nostalgia', 'slideshow', 'anniversary'],
        sceneTimeline: '0-8s Pages of Time &bull; 8-22s The Early Years &bull; 22-38s Adventures Together &bull; 38-50s Deep Bond &bull; 50-60s Forever In Heart',
        createProject: () => ({
            id: Utils.generateId('proj_memories'),
            title: 'Memories Slideshow',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0a0d14',
            overlayParticle: 'sparkle',
            tracks: [
                { id: 'track_text_1', name: 'Memory Captions', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Photo Albums', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Acoustic Sound', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Nostalgic Harmony', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Album 1', src: createSceneGradient('#334155', '#0f172a', 'CHILDHOOD'), startTime: 0, duration: 14.0, animation: { camera: 'kenburns' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Album 2', src: createSceneGradient('#1e3a8a', '#0f172a', 'GROWING UP'), startTime: 14.0, duration: 16.0, animation: { camera: 'slowzoom', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Album 3', src: createSceneGradient('#065f46', '#022c22', 'MILESTONES'), startTime: 30.0, duration: 16.0, animation: { camera: 'panleft', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Album 4', src: createSceneGradient('#4c0519', '#1f030b', 'FOREVER'), startTime: 46.0, duration: 14.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Intro', startTime: 1.0, duration: 12.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'PAGES OF TIME &bull; CHERISHED MEMORIES\nWhere Every Picture Tells A Story', font: 'Montserrat', size: 66, color: '#f8fafc', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Mid Quote', startTime: 15.0, duration: 14.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'Through every triumph and challenge,\nfamily has been our anchor.', font: 'Poppins', size: 48, color: '#cbd5e1', bgColor: 'rgba(0,0,0,0.5)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Heart Quote', startTime: 31.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'TIME PASSES, BUT LOVE REMAINS.\nGrateful for every single moment.', font: 'Montserrat', size: 64, color: '#facc15', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Sign Off', startTime: 47.0, duration: 12.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Forever Cherished in Our Hearts ❤️', font: 'Pacifico', size: 70, color: '#fda4af', animation: 'fade' } }
            ]
        })
    },

    {
        id: 'news-information-reel',
        name: 'News & Information Reel',
        category: 'creative',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #dc2626 0%, #991b1b 50%, #0f172a 100%)',
        description: 'Broadcast television style news bulletin with animated breaking news ticker, headline strap, and bulleted facts.',
        tags: ['news', 'bulletin', 'broadcast', 'ticker', 'information'],
        sceneTimeline: '0-7s Breaking Intro &bull; 7-22s Major Story &bull; 22-38s Key Data & Bullseye &bull; 38-52s Expert Quotes &bull; 52-60s News Outro',
        createProject: () => ({
            id: Utils.generateId('proj_news'),
            title: 'News & Information Bulletin',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#070913',
            tracks: [
                { id: 'track_text_1', name: 'Headlines & Ticker', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Lower Third Straps', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'News Footage', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Theme', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'News Beat', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 0.5, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Studio Feed 1', src: createSceneGradient('#991b1b', '#0f172a', 'BREAKING NEWS'), startTime: 0, duration: 15.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Studio Feed 2', src: createSceneGradient('#1e293b', '#0f172a', 'GLOBAL REPORT'), startTime: 15.0, duration: 16.0, animation: { camera: 'panleft', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Studio Feed 3', src: createSceneGradient('#0c4a6e', '#0f172a', 'ANALYSIS'), startTime: 31.0, duration: 16.0, animation: { camera: 'panright', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Studio Outro', src: createSceneGradient('#111827', '#030712', 'NEWS DESK'), startTime: 47.0, duration: 13.0, animation: { in: 'crossfade' } },

                // Continuous bottom ticker (0 - 60s)
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Bottom News Ticker', startTime: 0, duration: 60.0, transform: { x: 0.5, y: 0.92 }, text: { content: 'LIVE UPDATES &bull; GLOBAL MARKETS SURGE &bull; CLOUD INNOVATIONS ANNOUNCED &bull; STAY CONNECTED FOR REAL-TIME COVERAGE', font: 'Montserrat', size: 36, color: '#facc15', bgColor: 'rgba(0,0,0,0.85)', animation: 'scrolling' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Breaking Header', startTime: 0.5, duration: 14.0, transform: { x: 0.5, y: 0.25 }, text: { content: '🚨 BREAKING NEWS\nMAJOR ADVANCEMENT IN BROWSER AI', font: 'Montserrat', size: 66, color: '#ffffff', bgColor: '#dc2626', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Story Details', startTime: 16.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: '• Zero Server Uploads Required\n• 100% Client-Side Private Media Processing\n• Full HD 60 FPS Export Capabilities', font: 'Poppins', size: 48, color: '#ffffff', bgColor: 'rgba(0,0,0,0.65)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Quote', startTime: 32.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: '"This changes everything for creators worldwide."\n— Leading Tech Analysts', font: 'Poppins', size: 52, color: '#38bdf8', animation: 'rubberband' } }
            ]
        })
    },

    // ==========================================
    // CATEGORY D: EDUCATIONAL & PROFESSIONAL
    // ==========================================
    {
        id: 'educational-explainer',
        name: 'Educational Explainer',
        category: 'educational',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 50%, #1e1b4b 100%)',
        description: 'Structured educational explainer with animated step-by-step concepts, diagram cards, bulleted takeaways, and summary signoff.',
        tags: ['education', 'explainer', 'tutorial', 'learning', 'science'],
        sceneTimeline: '0-8s Question Hook &bull; 8-22s Step 1: Input &bull; 22-38s Step 2: Processing &bull; 38-50s Step 3: Result &bull; 50-60s Summary',
        createProject: () => ({
            id: Utils.generateId('proj_explainer'),
            title: 'Educational Explainer',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0c0e1a',
            tracks: [
                { id: 'track_text_1', name: 'Lesson Content', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Diagram Highlights', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Visual Slides', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Background Audio', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Learning Harmony', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.8, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Intro Slide', src: createSceneGradient('#312e81', '#1e1b4b', 'LESSON 101'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Step 1 Slide', src: createSceneGradient('#065f46', '#022c22', 'STEP 01'), startTime: 12.0, duration: 16.0, animation: { camera: 'panleft', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Step 2 Slide', src: createSceneGradient('#0369a1', '#082f49', 'STEP 02'), startTime: 28.0, duration: 16.0, animation: { camera: 'panright', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Summary Slide', src: createSceneGradient('#1e293b', '#0f172a', 'SUMMARY'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Lesson Title', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'HOW DOES BROWSER RENDERING WORK?\nA 60-Second Crash Course', font: 'Montserrat', size: 64, color: '#facc15', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Step 1 Text', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'STEP 1: DOM & CSSOM TREE CONSTRUCTION\nThe browser parses HTML tags and builds the visual model', font: 'Poppins', size: 48, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Step 2 Text', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'STEP 2: LAYOUT & HARDWARE COMPOSITING\nCoordinates are calculated and sent to GPU memory', font: 'Poppins', size: 48, color: '#38bdf8', bgColor: 'rgba(0,0,0,0.6)', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Summary Text', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'KEY TAKEAWAY:\nOffload work to GPU for 60 FPS silky smooth playback!\nSubscribe for weekly science explainers 📚', font: 'Montserrat', size: 52, color: '#4ade80', animation: 'bounce' } }
            ]
        })
    },

    {
        id: 'youtube-shorts',
        name: 'YouTube Shorts Creator',
        category: 'educational',
        aspectRatio: '9:16',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 50%, #1e1b4b 100%)',
        description: 'Fast vertical YouTube Shorts with animated bold hooks, auto-style captions, high retention transitions, and subscribe bell button.',
        tags: ['youtube shorts', 'vertical', 'retention', 'subscribe', 'viral'],
        sceneTimeline: '0-6s Hook Question &bull; 6-20s Demonstration &bull; 20-38s Pro Tip &bull; 38-50s Result &bull; 50-60s Subscribe Bell',
        createProject: () => ({
            id: Utils.generateId('proj_yt_shorts'),
            title: 'YouTube Shorts Creator',
            aspectRatio: '9:16',
            width: 1080,
            height: 1920,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#0d0914',
            tracks: [
                { id: 'track_text_1', name: 'Shorts Captions', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Subscribe Bell Pill', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Demo Footage', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Shorts Beat', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Shorts Energy', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.9, fadeIn: 0.5, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Hook Slide', src: createSceneGradient('#b91c1c', '#450a0a', 'DID YOU KNOW?'), startTime: 0, duration: 10.0, animation: { camera: 'fastzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Demo Slide 1', src: createSceneGradient('#312e81', '#1e1b4b', 'TECH SECRET'), startTime: 10.0, duration: 18.0, animation: { camera: 'camerashake', in: 'slideleft' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Demo Slide 2', src: createSceneGradient('#065f46', '#022c22', 'BOOST SPEED'), startTime: 28.0, duration: 18.0, animation: { camera: 'whippan', in: 'zoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Outro Slide', src: createSceneGradient('#1e293b', '#0f172a', 'SUBSCRIBE'), startTime: 46.0, duration: 14.0, animation: { in: 'crossfade' } },

                // Subscribe Pill Overlay (48 - 60s)
                { id: Utils.generateId('clip'), trackId: 'track_overlay_1', type: 'shape', name: 'Subscribe Pill', shapeType: 'rectangle', shapeSize: 260, shapeColor: '#ef4444', startTime: 48.0, duration: 12.0, transform: { x: 0.5, y: 0.8 }, animation: { in: 'bounce' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Hook Question', startTime: 0.5, duration: 9.0, transform: { x: 0.5, y: 0.4 }, text: { content: 'DID YOU KNOW THIS\nHIDDEN TECH SECRET? 📱', font: 'Montserrat', size: 68, color: '#facc15', bgColor: 'rgba(0,0,0,0.7)', animation: 'bounce' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Step 1', startTime: 11.0, duration: 16.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Turn on this single setting\nto double your performance instantly', font: 'Poppins', size: 54, color: '#ffffff', animation: 'karaoke' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Pro Tip', startTime: 29.0, duration: 16.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'Notice how all apps load\nwith zero latency!', font: 'Poppins', size: 54, color: '#38bdf8', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Subscribe Callout', startTime: 48.0, duration: 12.0, transform: { x: 0.5, y: 0.8 }, text: { content: '🔔 SUBSCRIBE FOR DAILY TIPS', font: 'Montserrat', size: 44, color: '#ffffff', animation: 'rubberband' } }
            ]
        })
    },

    {
        id: 'promotional-text-animation',
        name: 'Promotional Text Animation',
        category: 'educational',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 50%, #9333ea 100%)',
        description: 'Kinetic typography studio video with neon glows, 3D flips, typewriter, sine waves, and animated gradient mesh background.',
        tags: ['typography', 'kinetic', 'text animation', 'neon', 'intro'],
        sceneTimeline: '0-10s Neon Punch &bull; 10-24s 3D Kinetic Flip &bull; 24-38s Sine Wave Flow &bull; 38-50s Typewriter Manifesto &bull; 50-60s Logo',
        createProject: () => ({
            id: Utils.generateId('proj_text_anim'),
            title: 'Promotional Kinetic Typography',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundType: 'stars',
            backgroundColor: '#050711',
            tracks: [
                { id: 'track_text_1', name: 'Kinetic Words', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Audio Equalizer', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Background Motion', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Synthesizer', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Electronic Energy', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 0.5, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Cyber Wave 1', src: createSceneGradient('#0f172a', '#1e1b4b', 'CYBERSPACE'), startTime: 0, duration: 20.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Cyber Wave 2', src: createSceneGradient('#1e1b4b', '#312e81', 'INNOVATION'), startTime: 20.0, duration: 20.0, animation: { camera: 'camerashake', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Cyber Wave 3', src: createSceneGradient('#312e81', '#0f172a', 'FUTURE'), startTime: 40.0, duration: 20.0, animation: { in: 'zoom' } },

                { id: Utils.generateId('clip'), trackId: 'track_overlay_1', type: 'visualizer', name: 'Beat Spectrum', visualizerStyle: 'bars', visualizerBars: 36, visualizerColor1: '#00f0ff', visualizerColor2: '#ec4899', startTime: 0, duration: 60.0, transform: { x: 0.5, y: 0.88 } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Part 1: Punch', startTime: 1.0, duration: 11.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'BIGGER. FASTER. BOLDER.', font: 'Montserrat', size: 84, color: '#00f0ff', animation: 'neon' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Part 2: 3D Flip', startTime: 13.0, duration: 13.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'A REVOLUTION IN VIDEO CREATION', font: 'Bebas Neue', size: 92, color: '#facc15', animation: 'flip3d' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Part 3: Sine Wave', startTime: 27.0, duration: 14.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'CRAFTED WITH PRECISION', font: 'Poppins', size: 68, color: '#ec4899', animation: 'wave' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Part 4: Manifesto', startTime: 42.0, duration: 17.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'NO SERVERS &bull; NO SUBSCRIPTIONS\n100% PURE CLIENT-SIDE POWER', font: 'Montserrat', size: 64, color: '#4ade80', animation: 'rubberband' } }
            ]
        })
    },

    {
        id: 'before-after-transformation',
        name: 'Before & After Transformation',
        category: 'educational',
        aspectRatio: '1:1',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #059669 0%, #10b981 50%, #3b82f6 100%)',
        description: 'Split comparison video showcasing dramatic transformations (fitness, home remodel, design, video color grading) with split reveals.',
        tags: ['before after', 'transformation', 'comparison', 'fitness', 'redesign'],
        sceneTimeline: '0-10s The Challenge &bull; 10-24s The BEFORE State &bull; 24-38s The Work & Process &bull; 38-50s The AFTER Reveal &bull; 50-60s Results',
        createProject: () => ({
            id: Utils.generateId('proj_before_after'),
            title: 'Before & After Transformation',
            aspectRatio: '1:1',
            width: 1080,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#08111e',
            tracks: [
                { id: 'track_text_1', name: 'Transformation Labels', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_overlay_1', name: 'Dividers & Badges', type: 'overlay', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Before & After Scenes', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Soundtrack', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Inspirational Beat', presetMusic: 'upbeat', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 0.8, fadeOut: 1.5 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Intro Hook', src: createSceneGradient('#334155', '#1e293b', 'THE CHALLENGE'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'BEFORE Scene', src: createSceneGradient('#451a03', '#1c1917', 'BEFORE'), startTime: 12.0, duration: 15.0, animation: { camera: 'panleft', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'PROCESS Scene', src: createSceneGradient('#1e3a8a', '#0f172a', 'TRANSFORMATION'), startTime: 27.0, duration: 15.0, animation: { camera: 'slowzoom', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'AFTER Scene', src: createSceneGradient('#065f46', '#022c22', 'AFTER (STUNNING)'), startTime: 42.0, duration: 18.0, animation: { camera: 'fastzoom', in: 'flash' } },

                // Badge for BEFORE
                { id: Utils.generateId('clip'), trackId: 'track_overlay_1', type: 'shape', name: 'Before Tag', shapeType: 'rectangle', shapeSize: 220, shapeColor: '#ef4444', startTime: 12.0, duration: 15.0, transform: { x: 0.5, y: 0.2 }, animation: { in: 'fade' } },
                // Badge for AFTER
                { id: Utils.generateId('clip'), trackId: 'track_overlay_1', type: 'shape', name: 'After Tag', shapeType: 'rectangle', shapeSize: 220, shapeColor: '#10b981', startTime: 42.0, duration: 18.0, transform: { x: 0.5, y: 0.2 }, animation: { in: 'bounce' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Hook', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'WHERE WE STARTED VS\nWHERE WE ARE TODAY ✨', font: 'Montserrat', size: 58, color: '#facc15', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Before Text', startTime: 13.0, duration: 13.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'Day 1: Outdated, slow & cluttered', font: 'Poppins', size: 44, color: '#ffffff', bgColor: 'rgba(0,0,0,0.6)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'After Text', startTime: 43.0, duration: 16.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'Day 60: 100% Modern, Sleek & Scalable!\nReady for your transformation?', font: 'Montserrat', size: 52, color: '#ffffff', bgColor: 'rgba(0,0,0,0.7)', animation: 'rubberband' } }
            ]
        })
    },

    {
        id: 'professional-portfolio',
        name: 'Professional Portfolio Showcase',
        category: 'educational',
        aspectRatio: '16:9',
        duration: 60.0,
        gradientBanner: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
        description: 'Elite designer, developer, or agency portfolio showcase presenting project case studies, client accolades, and hire-me contact.',
        tags: ['portfolio', 'showcase', 'designer', 'developer', 'resume', 'hire'],
        sceneTimeline: '0-8s Name & Intro &bull; 8-22s Project 1 &bull; 22-38s Project 2 &bull; 38-50s Skills & Metrics &bull; 50-60s Hire Me CTA',
        createProject: () => ({
            id: Utils.generateId('proj_portfolio'),
            title: 'Professional Portfolio Showcase',
            aspectRatio: '16:9',
            width: 1920,
            height: 1080,
            fps: 30,
            duration: 60.0,
            backgroundColor: '#090b14',
            tracks: [
                { id: 'track_text_1', name: 'Case Studies', type: 'text', visible: true, locked: false, muted: false },
                { id: 'track_video_1', name: 'Project Screens', type: 'video', visible: true, locked: false, muted: false },
                { id: 'track_audio_1', name: 'Soundtrack', type: 'audio', visible: true, locked: false, muted: false }
            ],
            clips: [
                { id: Utils.generateId('clip'), trackId: 'track_audio_1', type: 'audio', name: 'Chill Portfolio Pad', presetMusic: 'ambient', startTime: 0, duration: 60.0, audio: { volume: 0.85, fadeIn: 1.0, fadeOut: 2.0 } },

                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Intro Card', src: createSceneGradient('#1e1b4b', '#0f172a', 'PORTFOLIO 2026'), startTime: 0, duration: 12.0, animation: { camera: 'slowzoom' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Project 1 Screen', src: createSceneGradient('#065f46', '#022c22', 'FINTECH APP'), startTime: 12.0, duration: 16.0, animation: { camera: 'panleft', in: 'crossfade' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Project 2 Screen', src: createSceneGradient('#831843', '#4c0519', 'BRAND IDENTITY'), startTime: 28.0, duration: 16.0, animation: { camera: 'kenburns', in: 'wipe' } },
                { id: Utils.generateId('clip'), trackId: 'track_video_1', type: 'image', name: 'Hire Me Card', src: createSceneGradient('#1e293b', '#0f172a', 'LET\'S TALK'), startTime: 44.0, duration: 16.0, animation: { in: 'crossfade' } },

                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Name Title', startTime: 1.0, duration: 10.0, transform: { x: 0.5, y: 0.45 }, text: { content: 'ALEX RIVERA\nSenior UI/UX Designer & Motion Director', font: 'Montserrat', size: 68, color: '#f8fafc', animation: 'fade' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Project 1 Details', startTime: 13.0, duration: 14.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'CASE STUDY 01: Global Fintech Mobile App\n2,000,000+ Active Users &bull; 4.9 App Store Rating', font: 'Poppins', size: 48, color: '#ffffff', bgColor: 'rgba(0,0,0,0.65)', animation: 'typewriter' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Project 2 Details', startTime: 29.0, duration: 14.0, transform: { x: 0.5, y: 0.65 }, text: { content: 'CASE STUDY 02: Luxury Fashion Identity\nDesign Systems &bull; 3D Animation &bull; Web Platform', font: 'Poppins', size: 48, color: '#fde047', bgColor: 'rgba(0,0,0,0.65)', animation: 'rubberband' } },
                { id: Utils.generateId('clip'), trackId: 'track_text_1', type: 'text', name: 'Contact Callout', startTime: 45.0, duration: 14.0, transform: { x: 0.5, y: 0.5 }, text: { content: 'AVAILABLE FOR SELECT PROJECTS 💼\nalex@portfolio.design &bull; alexrivera.com', font: 'Montserrat', size: 54, color: '#38bdf8', animation: 'bounce' } }
            ]
        })
    }
];

export class TemplateRegistry {
    static getAll() {
        return TEMPLATES;
    }

    static getById(id) {
        return TEMPLATES.find(t => t.id === id) || null;
    }

    static getByCategory(category) {
        if (!category || category === 'all') return TEMPLATES;
        return TEMPLATES.filter(t => t.category === category);
    }
}
