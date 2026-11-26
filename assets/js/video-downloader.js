(() => {
    'use strict';

    const app = document.getElementById('video-downloader-app');
    if (!app) return;

    const allowedHosts = new Set(JSON.parse(app.dataset.authorizedHosts || '[]').map(host => String(host).toLowerCase()));
    const maxDownloadBytes = Number(app.dataset.maxDownloadBytes) || 150 * 1024 * 1024;
    const metadataEndpoint = app.dataset.metadataEndpoint;
    const form = document.getElementById('video-url-form');
    const urlInput = document.getElementById('video-url');
    const message = document.getElementById('downloader-message');
    const result = document.getElementById('video-result');
    const video = document.getElementById('video-preview');
    const iframe = document.getElementById('youtube-preview');
    const placeholder = document.getElementById('preview-placeholder');
    const title = document.getElementById('video-title');
    const sourceBadge = document.getElementById('video-source');
    const duration = document.getElementById('video-duration');
    const resolution = document.getElementById('video-resolution');
    const fileSize = document.getElementById('video-size');
    const description = document.getElementById('video-description');
    const downloadDescription = document.getElementById('download-description');
    const downloadOption = document.getElementById('download-option');
    const downloadButton = document.getElementById('download-button');
    const cancelButton = document.getElementById('cancel-download');
    const progressWrap = document.getElementById('download-progress-wrap');
    const progressLabel = document.getElementById('download-progress-label');
    const progressValue = document.getElementById('download-progress-value');
    const progressBar = document.getElementById('download-progress-bar');
    const officialLink = document.getElementById('official-video-link');
    const copyButton = document.getElementById('copy-video-url');
    const activeUrl = { value: '' };
    let activeController = null;
    let currentFormat = '';
    let currentFilename = '';
    const historyKey = 'vishwkarma_video_downloader_history_v1';

    function setMessage(text, kind) {
        message.textContent = text;
        message.className = `alert alert-${kind} mt-3 mb-0`;
    }

    function clearMessage() {
        message.textContent = '';
        message.className = 'alert d-none mt-3 mb-0';
    }

    function resetResult() {
        if (activeController) activeController.abort();
        activeController = null;
        currentFormat = '';
        currentFilename = '';
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.onloadedmetadata = null;
        video.onloadeddata = null;
        video.onerror = null;
        video.removeAttribute('poster');
        video.classList.add('d-none');
        iframe.src = 'about:blank';
        iframe.classList.add('d-none');
        placeholder.classList.remove('d-none');
        result.classList.add('d-none');
        downloadOption.classList.add('d-none');
        officialLink.classList.add('d-none');
        description.classList.add('d-none');
        duration.textContent = '—';
        resolution.textContent = '—';
        fileSize.textContent = '—';
        activeUrl.value = '';
        progressWrap.classList.add('d-none');
        cancelButton.classList.add('d-none');
        downloadButton.disabled = false;
        progressBar.style.width = '0%';
        progressBar.classList.add('progress-bar-animated');
    }

    function hostIsPrivate(host) {
        const normalized = host.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
        if (normalized === 'localhost' || normalized.endsWith('.localhost') || normalized.endsWith('.local') || normalized.endsWith('.internal') || normalized === 'host.docker.internal') {
            return true;
        }
        if (normalized.includes(':')) {
            return normalized === '::' || normalized === '::1' || normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb') || normalized.startsWith('ff');
        }
        const pieces = normalized.split('.');
        if (pieces.length !== 4 || pieces.some(piece => !/^\d{1,3}$/.test(piece) || Number(piece) > 255)) return false;
        const ip = pieces.map(Number);
        return ip[0] === 0 || ip[0] === 10 || ip[0] === 127 || ip[0] >= 224 ||
            (ip[0] === 100 && ip[1] >= 64 && ip[1] <= 127) ||
            (ip[0] === 169 && ip[1] === 254) ||
            (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31) ||
            (ip[0] === 192 && (ip[1] === 168 || (ip[1] === 0 && (ip[2] === 0 || ip[2] === 2)))) ||
            (ip[0] === 198 && ((ip[1] === 18 || ip[1] === 19) || (ip[1] === 51 && ip[2] === 100))) ||
            (ip[0] === 203 && ip[1] === 0 && ip[2] === 113);
    }

    function parseInput(value) {
        let candidate = value.trim();
        if (!candidate) throw new Error('Paste a video URL to continue.');
        if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
        let parsed;
        try {
            parsed = new URL(candidate);
        } catch (_error) {
            throw new Error('Enter a valid HTTP or HTTPS URL.');
        }
        if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
            throw new Error('Only public HTTP or HTTPS video URLs are accepted.');
        }
        if (window.location.protocol === 'https:' && parsed.protocol !== 'https:') {
            throw new Error('Use an HTTPS video URL on this secure page.');
        }
        if (hostIsPrivate(parsed.hostname)) {
            throw new Error('Localhost and private-network URLs are not supported.');
        }
        if (parsed.hostname.startsWith('[') || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(parsed.hostname)) {
            throw new Error('Use an approved public hostname, not a direct IP address.');
        }
        return parsed;
    }

    function getYoutubeId(parsed) {
        const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
        let id = '';
        if (host === 'youtu.be') {
            id = parsed.pathname.split('/').filter(Boolean)[0] || '';
        } else if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
            if (parsed.pathname === '/watch') id = parsed.searchParams.get('v') || '';
            else id = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})(?:\/|$)/)?.[1] || '';
        }
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    }

    function formatBytes(bytes) {
        const units = ['B', 'KB', 'MB', 'GB'];
        let value = bytes;
        let unit = 0;
        while (value >= 1024 && unit < units.length - 1) {
            value /= 1024;
            unit++;
        }
        return `${value.toFixed(unit > 0 ? 1 : 0)} ${units[unit]}`;
    }

    function hasExpectedVideoSignature(format, prefix) {
        if (format === 'mp4') {
            return prefix.length >= 8 && String.fromCharCode(...prefix.slice(4, 8)) === 'ftyp';
        }
        return prefix.length >= 4 && prefix[0] === 0x1a && prefix[1] === 0x45 && prefix[2] === 0xdf && prefix[3] === 0xa3;
    }

    function formatDuration(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return 'Unavailable';
        const total = Math.floor(seconds);
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        const remainder = total % 60;
        return hours > 0
            ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
            : `${minutes}:${String(remainder).padStart(2, '0')}`;
    }

    function setProgress(received, total) {
        progressWrap.classList.remove('d-none');
        progressWrap.querySelector('.progress').setAttribute('aria-valuenow', total ? String(Math.min(100, Math.round(received / total * 100))) : '0');
        progressLabel.textContent = total ? 'Downloading…' : `Downloaded ${formatBytes(received)}`;
        progressValue.textContent = total ? `${Math.min(100, Math.round(received / total * 100))}%` : '';
        progressBar.style.width = total ? `${Math.min(100, received / total * 100)}%` : '100%';
        progressBar.classList.toggle('progress-bar-animated', !total);
    }

    function drawHistory() {
        const container = document.getElementById('download-history');
        let items = [];
        try {
            items = JSON.parse(localStorage.getItem(historyKey) || '[]');
            if (!Array.isArray(items)) items = [];
        } catch (_error) {
            items = [];
        }
        container.replaceChildren();
        if (!items.length) {
            const empty = document.createElement('p');
            empty.className = 'text-secondary small mb-0';
            empty.textContent = 'Completed downloads will appear here. History stores names only, not video files or full URLs.';
            container.appendChild(empty);
            return;
        }
        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'history-item';
            const name = document.createElement('strong');
            name.textContent = item.name;
            const date = document.createElement('small');
            date.textContent = new Date(item.date).toLocaleDateString();
            row.append(name, date);
            container.appendChild(row);
        });
    }

    function saveHistory(name) {
        let items = [];
        try {
            items = JSON.parse(localStorage.getItem(historyKey) || '[]');
            if (!Array.isArray(items)) items = [];
        } catch (_error) {
            items = [];
        }
        items.unshift({ name, date: new Date().toISOString() });
        try {
            localStorage.setItem(historyKey, JSON.stringify(items.slice(0, 8)));
        } catch (_error) {
            setMessage('Download completed. Browser storage is unavailable, so recent history was not saved.', 'warning');
        }
        drawHistory();
    }

    async function checkDirectMedia(parsed, format) {
        const expectedType = format === 'mp4' ? 'video/mp4' : 'video/webm';
        const sameOrigin = parsed.origin === window.location.origin;
        const hostAllowed = sameOrigin || allowedHosts.has(parsed.hostname.toLowerCase());
        if (!hostAllowed) throw new Error('This host is not approved for direct video downloads.');

        const videoCanPlay = video.canPlayType(expectedType);
        if (!videoCanPlay) throw new Error(`This browser cannot play ${format.toUpperCase()} video.`);

        activeUrl.value = parsed.href;
        currentFormat = format;
        let sourceName = parsed.pathname.split('/').filter(Boolean).pop() || '';
        try { sourceName = decodeURIComponent(sourceName); } catch (_error) {}
        sourceName = sourceName.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '').slice(0, 100);
        currentFilename = sourceName.toLowerCase().endsWith(`.${format}`) ? sourceName : `video.${format}`;
        sourceBadge.textContent = parsed.hostname;
        title.textContent = currentFilename;
        downloadDescription.textContent = 'Verifying the direct media response…';

        try {
            const headController = new AbortController();
            const headTimeout = window.setTimeout(() => headController.abort(), 10000);
            let response;
            try {
                response = await fetch(parsed.href, {
                    method: 'HEAD',
                    mode: 'cors',
                    credentials: 'omit',
                    redirect: 'error',
                    referrerPolicy: 'no-referrer',
                    signal: headController.signal
                });
            } finally {
                window.clearTimeout(headTimeout);
            }
            if (!response.ok) throw new Error('Video metadata request failed.');
            const finalUrl = new URL(response.url);
            if (finalUrl.origin !== parsed.origin || finalUrl.pathname !== parsed.pathname) {
                throw new Error('Redirected media URLs are not supported.');
            }
            const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
            if (contentType !== expectedType) throw new Error(`The source reports ${contentType || 'an unknown type'}, not ${expectedType}.`);
            const length = Number(response.headers.get('content-length'));
            if (Number.isFinite(length) && length > 0) {
                fileSize.textContent = formatBytes(length);
                if (length > maxDownloadBytes) throw new Error(`This file exceeds the ${formatBytes(maxDownloadBytes)} browser-download limit.`);
            } else {
                fileSize.textContent = 'Not provided';
            }

            result.classList.remove('d-none');
            downloadDescription.textContent = 'Only the original file is available. No format conversion or upscaling is performed.';
            document.getElementById('download-format').textContent = `Original ${format.toUpperCase()}`;
            document.getElementById('download-details').textContent = `${fileSize.textContent} · source quality`;
            downloadOption.classList.remove('d-none');
            downloadButton.disabled = false;
            video.classList.remove('d-none');
            placeholder.classList.add('d-none');
            video.onloadedmetadata = () => {
                duration.textContent = formatDuration(video.duration);
                resolution.textContent = video.videoWidth && video.videoHeight ? `${video.videoWidth} × ${video.videoHeight}` : 'Unavailable';
                document.getElementById('download-details').textContent = `${resolution.textContent} · source quality`;
            };
            video.onloadeddata = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = 480;
                    canvas.height = 270;
                    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
                    video.setAttribute('poster', canvas.toDataURL('image/jpeg', 0.78));
                } catch (_error) {
                    // Cross-origin video frames cannot be exported as a thumbnail without CORS permission.
                }
            };
            video.onerror = () => {
                setMessage('Preview decoding is unavailable in this browser. The verified original file can still be downloaded.', 'warning');
            };
            video.src = parsed.href;
            video.load();
        } catch (error) {
            downloadOption.classList.add('d-none');
            result.classList.remove('d-none');
            if (fileSize.textContent === '—') fileSize.textContent = 'Unavailable';
            if (error.name === 'AbortError') {
                downloadDescription.textContent = 'The source metadata check timed out. No download option is shown.';
            } else if (error.name === 'TypeError' || error.name === 'NetworkError') {
                downloadDescription.textContent = 'The host must allow browser CORS access for safe preview and download verification. No download option is shown.';
            } else {
                downloadDescription.textContent = error.message || 'The source does not expose a verifiable direct download.';
            }
            setMessage(downloadDescription.textContent, 'warning');
        }
    }

    async function showYoutube(id) {
        const watchUrl = `https://www.youtube.com/watch?v=${id}`;
        activeUrl.value = watchUrl;
        result.classList.remove('d-none');
        sourceBadge.textContent = 'YouTube';
        title.textContent = 'YouTube video';
        duration.textContent = 'Not provided by public metadata';
        resolution.textContent = 'YouTube player';
        fileSize.textContent = 'Not applicable';
        downloadDescription.textContent = 'Downloading from YouTube is not offered. Use the official player or an owner-provided authorized file.';
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
        iframe.classList.remove('d-none');
        placeholder.classList.add('d-none');
        officialLink.href = watchUrl;
        officialLink.classList.remove('d-none');
        video.classList.add('d-none');

        try {
            const response = await fetch(`${metadataEndpoint}?id=${encodeURIComponent(id)}`, {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) throw new Error('Official metadata is temporarily unavailable.');
            const metadata = await response.json();
            title.textContent = metadata.title || 'YouTube video';
            if (metadata.author) {
                description.textContent = `Channel: ${metadata.author}. Public YouTube metadata does not include duration or downloadable formats.`;
                description.classList.remove('d-none');
            }
        } catch (_error) {
            description.textContent = 'The official preview is available, but video details could not be loaded right now.';
            description.classList.remove('d-none');
        }
    }

    async function findVideo(rawUrl) {
        clearMessage();
        resetResult();
        const parsed = parseInput(rawUrl);
        const youtubeId = getYoutubeId(parsed);
        if (youtubeId) {
            await showYoutube(youtubeId);
            return;
        }

        const hostAllowed = allowedHosts.has(parsed.hostname.toLowerCase());
        if (!hostAllowed) throw new Error('Unsupported host. Direct downloads are limited to this site and administrator-approved hosts.');
        const path = parsed.pathname.toLowerCase();
        const format = path.endsWith('.mp4') ? 'mp4' : (path.endsWith('.webm') ? 'webm' : '');
        if (!format) throw new Error('Only direct .mp4 and .webm URLs are supported. Other hosting pages are not scraped.');
        await checkDirectMedia(parsed, format);
    }

    async function downloadOriginal() {
        if (!activeUrl.value || !currentFormat) return;
        const downloadUrl = activeUrl.value;
        const downloadFormat = currentFormat;
        const downloadFilename = currentFilename || `video.${currentFormat}`;
        const controller = new AbortController();
        activeController = controller;
        downloadButton.disabled = true;
        cancelButton.classList.remove('d-none');
        progressWrap.classList.remove('d-none');
        progressLabel.textContent = 'Connecting…';
        progressValue.textContent = '';
        progressBar.style.width = '0%';
        const expectedType = downloadFormat === 'mp4' ? 'video/mp4' : 'video/webm';
        let reader;
        let inactivityTimer = null;
        let downloadTimedOut = false;
        const armInactivityTimeout = () => {
            window.clearTimeout(inactivityTimer);
            inactivityTimer = window.setTimeout(() => {
                downloadTimedOut = true;
                controller.abort();
            }, 30000);
        };

        try {
            armInactivityTimeout();
            const response = await fetch(downloadUrl, {
                method: 'GET',
                mode: 'cors',
                credentials: 'omit',
                redirect: 'error',
                referrerPolicy: 'no-referrer',
                headers: { Accept: expectedType },
                signal: controller.signal
            });
            if (!response.ok) throw new Error(`The video host returned HTTP ${response.status}.`);
            const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
            if (contentType !== expectedType) throw new Error(`Download stopped: expected ${expectedType}, received ${contentType || 'unknown content'}.`);
            const total = Number(response.headers.get('content-length')) || 0;
            if (total > maxDownloadBytes) throw new Error(`This file exceeds the ${formatBytes(maxDownloadBytes)} browser-download limit.`);
            if (!response.body || typeof response.body.getReader !== 'function') {
                throw new Error('This browser does not support safe streamed downloads.');
            }

            reader = response.body.getReader();
            const chunks = [];
            const signature = [];
            let received = 0;
            while (true) {
                const part = await reader.read();
                armInactivityTimeout();
                if (part.done) break;
                received += part.value.byteLength;
                if (received > maxDownloadBytes) {
                    await reader.cancel();
                    throw new Error(`This file exceeds the ${formatBytes(maxDownloadBytes)} browser-download limit.`);
                }
                chunks.push(part.value);
                for (let index = 0; index < part.value.length && signature.length < 12; index++) {
                    signature.push(part.value[index]);
                }
                setProgress(received, total);
            }
            if (!hasExpectedVideoSignature(downloadFormat, signature)) {
                throw new Error('The downloaded bytes do not match a valid MP4/WebM container signature.');
            }
            const blob = new Blob(chunks, { type: expectedType });
            if (blob.size === 0) throw new Error('The video host returned an empty file.');
            const objectUrl = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = objectUrl;
            anchor.download = downloadFilename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
            setProgress(blob.size, blob.size);
            progressLabel.textContent = 'Download ready';
            saveHistory(anchor.download);
            setMessage(`Prepared ${formatBytes(blob.size)} ${downloadFormat.toUpperCase()} file for download.`, 'success');
        } catch (error) {
            progressWrap.classList.add('d-none');
            if (error.name === 'AbortError') {
                setMessage(downloadTimedOut ? 'Download timed out after 30 seconds without data.' : 'Download cancelled.', downloadTimedOut ? 'danger' : 'secondary');
            } else {
                setMessage(error.message || 'Download failed. Check source permissions and CORS settings.', 'danger');
            }
        } finally {
            window.clearTimeout(inactivityTimer);
            if (reader) {
                try { reader.releaseLock(); } catch (_error) {}
            }
            if (activeController === controller) {
                activeController = null;
                downloadButton.disabled = false;
                cancelButton.classList.add('d-none');
            }
        }
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const button = document.getElementById('find-video');
        button.disabled = true;
        button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Checking…';
        try {
            await findVideo(urlInput.value);
        } catch (error) {
            resetResult();
            setMessage(error.message || 'Unable to inspect this video URL.', 'danger');
        } finally {
            button.disabled = false;
            button.innerHTML = '<i class="fa-solid fa-magnifying-glass me-2"></i>Find Video';
        }
    });

    document.getElementById('paste-url').addEventListener('click', async () => {
        try {
            if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('Clipboard access is unavailable.');
            urlInput.value = await navigator.clipboard.readText();
            urlInput.focus();
            clearMessage();
        } catch (_error) {
            setMessage('Clipboard access was denied. Paste the URL into the field manually.', 'warning');
            urlInput.focus();
        }
    });

    document.getElementById('clear-url').addEventListener('click', () => {
        urlInput.value = '';
        resetResult();
        clearMessage();
        urlInput.focus();
    });

    downloadButton.addEventListener('click', downloadOriginal);
    cancelButton.addEventListener('click', () => {
        if (activeController) activeController.abort();
    });

    copyButton.addEventListener('click', async () => {
        if (!activeUrl.value) {
            setMessage('Find a video before copying its URL.', 'warning');
            return;
        }
        try {
            await navigator.clipboard.writeText(activeUrl.value);
            setMessage('Video URL copied.', 'success');
        } catch (_error) {
            setMessage('Clipboard access was denied by the browser.', 'warning');
        }
    });

    document.getElementById('share-page').addEventListener('click', async () => {
        const shareData = { title: 'Ultra Video Downloader', url: window.location.href };
        try {
            if (navigator.share) await navigator.share(shareData);
            else {
                await navigator.clipboard.writeText(shareData.url);
                setMessage('Page link copied.', 'success');
            }
        } catch (error) {
            if (error.name !== 'AbortError') setMessage('Could not share this page from the current browser.', 'warning');
        }
    });

    document.getElementById('clear-history').addEventListener('click', () => {
        try {
            localStorage.removeItem(historyKey);
            drawHistory();
        } catch (_error) {
            setMessage('Browser storage is unavailable, so recent history could not be cleared.', 'warning');
        }
    });

    drawHistory();
})();
