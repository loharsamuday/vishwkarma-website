(() => {
    const form = document.getElementById('softwareUploadForm');
    if (!form || !window.XMLHttpRequest) return;

    const progressContainer = form.querySelector('[data-upload-progress-container]');
    const progressBar = form.querySelector('[data-upload-progress]');
    const progressTrack = progressBar.parentElement;
    const status = form.querySelector('[data-upload-status]');
    const percentage = form.querySelector('[data-upload-percent]');
    const submitButton = form.querySelector('[data-upload-submit]');
    const maxApkSize = Number(form.dataset.maxApkSize) || 100 * 1024 * 1024;

    const compressIcon = async (file) => {
        const imageUrl = URL.createObjectURL(file);
        const image = new Image();
        try {
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = () => reject(new Error('The selected icon could not be opened.'));
                image.src = imageUrl;
            });
        } finally {
            URL.revokeObjectURL(imageUrl);
        }

        if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 12000000) {
            throw new Error('The icon dimensions are too large to process safely.');
        }

        let scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
        let width = Math.max(1, Math.round(image.naturalWidth * scale));
        let height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');

        while (Math.max(width, height) >= 64) {
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Icon compression is not supported by this browser.');
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, width, height);
            context.drawImage(image, 0, 0, width, height);

            for (let quality = 0.85; quality >= 0.45; quality -= 0.1) {
                const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
                if (blob && blob.size <= 100 * 1024) return blob;
            }
            if (Math.max(width, height) === 64) break;
            width = Math.max(1, Math.floor(width * 0.8));
            height = Math.max(1, Math.floor(height * 0.8));
        }
        throw new Error('The icon could not be compressed below 100 KB. Try a simpler image.');
    };

    form.addEventListener('submit', (event) => {
        const apk = form.querySelector('input[name="apk"]');
        const icon = form.querySelector('input[name="software_icon"]');
        if (apk && apk.files[0] && apk.files[0].size > maxApkSize) {
            event.preventDefault();
            alert('The APK exceeds the maximum allowed size of ' + Math.round(maxApkSize / (1024 * 1024)) + ' MB based on the server upload settings.');
            return;
        }
        if (icon && icon.files[0] && icon.files[0].size > 3 * 1024 * 1024) {
            event.preventDefault();
            alert('The icon must be 3 MB or smaller before compression.');
            return;
        }

        event.preventDefault();
        const request = new XMLHttpRequest();
        request.open('POST', form.action || window.location.href);
        request.upload.addEventListener('progress', (progressEvent) => {
            if (!progressEvent.lengthComputable) {
                status.textContent = 'Uploading files…';
                return;
            }
            const percent = Math.min(100, Math.round(progressEvent.loaded * 100 / progressEvent.total));
            progressBar.style.width = percent + '%';
            progressTrack.setAttribute('aria-valuenow', String(percent));
            percentage.textContent = percent + '%';
            status.textContent = 'Uploading files…';
        });
        request.upload.addEventListener('load', () => {
            progressBar.style.width = '100%';
            progressTrack.setAttribute('aria-valuenow', '100');
            percentage.textContent = '100%';
            status.textContent = 'Upload complete. Saving software…';
        });
        request.addEventListener('load', () => {
            let destination;
            try {
                destination = new URL(request.responseURL);
            } catch (error) {
                destination = null;
            }
            if (request.status >= 200 && request.status < 300 && destination && destination.pathname.endsWith('/manage.php')) {
                window.location.assign(request.responseURL);
                return;
            }
            if (request.status >= 200 && request.status < 300 && request.responseText) {
                document.open();
                document.write(request.responseText);
                document.close();
                return;
            }
            let message = 'Upload failed. Please check the server upload limits and try again.';
            if (request.responseText) {
                const responseDocument = new DOMParser().parseFromString(request.responseText, 'text/html');
                const responseMessage = responseDocument.body.textContent.trim();
                if (responseMessage) message = responseMessage.slice(0, 500);
            }
            status.textContent = message;
            progressBar.classList.remove('bg-warning', 'progress-bar-animated');
            progressBar.classList.add('bg-danger');
            if (submitButton) submitButton.disabled = false;
        });
        request.addEventListener('error', () => {
            status.textContent = 'The connection failed during upload. Check your connection and try again.';
            progressBar.classList.remove('bg-warning', 'progress-bar-animated');
            progressBar.classList.add('bg-danger');
            if (submitButton) submitButton.disabled = false;
        });

        progressContainer.classList.remove('d-none');
        progressBar.style.width = '0%';
        progressBar.classList.remove('bg-danger');
        progressBar.classList.add('bg-warning', 'progress-bar-animated');
        progressTrack.setAttribute('aria-valuenow', '0');
        percentage.textContent = '0%';
        status.textContent = icon && icon.files[0] ? 'Compressing icon…' : 'Preparing upload…';
        if (submitButton) submitButton.disabled = true;

        (async () => {
            try {
                const formData = new FormData(form);
                if (icon && icon.files[0]) {
                    const compressedIcon = await compressIcon(icon.files[0]);
                    formData.set('software_icon', compressedIcon, 'software-icon.jpg');
                }
                request.send(formData);
            } catch (error) {
                status.textContent = error.message || 'The icon could not be processed.';
                progressBar.classList.remove('bg-warning', 'progress-bar-animated');
                progressBar.classList.add('bg-danger');
                if (submitButton) submitButton.disabled = false;
            }
        })();
    });
})();
