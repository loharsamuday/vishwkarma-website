/**
 * Professional Video Studio - MediaRecorder Export Pipeline
 * Captures canvas stream combined with Web Audio stream for high-speed local video export.
 */

import { audioEngine } from '../audio/audio-engine.js';
import { Utils } from '../../assets/js/utils.js';

export class MediaRecorderExport {
    constructor() {
        this.mediaRecorder = null;
        this.recordedChunks = [];
        this.isCancelled = false;
    }

    /**
     * Start capturing canvas stream and audio into video
     */
    async startExport({ canvas, duration, fps = 30, mimeType, onProgress, onComplete, onError }) {
        this.isCancelled = false;
        this.recordedChunks = [];

        try {
            // Determine best supported mimeType
            let selectedMime = mimeType;
            if (!selectedMime || !MediaRecorder.isTypeSupported(selectedMime)) {
                const candidates = [
                    'video/webm;codecs=vp9,opus',
                    'video/webm;codecs=vp8,opus',
                    'video/webm',
                    'video/mp4;codecs=avc1',
                    'video/mp4'
                ];
                selectedMime = candidates.find(t => MediaRecorder.isTypeSupported(t)) || '';
            }

            const canvasStream = canvas.captureStream(fps);

            // Mix in Web Audio stream if available
            await audioEngine.ensureContext();
            if (audioEngine.destinationNode && audioEngine.destinationNode.stream) {
                const audioTracks = audioEngine.destinationNode.stream.getAudioTracks();
                audioTracks.forEach(track => canvasStream.addTrack(track));
            }

            const options = selectedMime ? { mimeType: selectedMime } : {};
            this.mediaRecorder = new MediaRecorder(canvasStream, options);

            this.mediaRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    this.recordedChunks.push(e.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                if (this.isCancelled) {
                    onError(new Error('Export cancelled by user'));
                    return;
                }

                const finalType = selectedMime || 'video/webm';
                const blob = new Blob(this.recordedChunks, { type: finalType });
                onComplete(blob, finalType);
            };

            this.mediaRecorder.onerror = (e) => {
                onError(e.error || new Error('MediaRecorder encountered an error'));
            };

            // Start recording in chunks of 500ms
            this.mediaRecorder.start(500);

        } catch (err) {
            onError(err);
        }
    }

    cancel() {
        this.isCancelled = true;
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }
    }

    stop() {
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }
    }
}
