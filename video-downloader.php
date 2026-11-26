<?php
$page_title = 'Ultra Video Downloader';
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/session.php';

$downloaderConfig = require __DIR__ . '/config/video_downloader.php';
$siteHost = strtolower((string) parse_url(BASE_URL, PHP_URL_HOST));
$authorizedHosts = array_merge(
    [$siteHost],
    is_array($downloaderConfig['authorized_hosts'] ?? null) ? $downloaderConfig['authorized_hosts'] : []
);
$authorizedHosts = array_values(array_unique(array_filter(array_map(
    static function ($host) {
        $host = strtolower(trim((string) $host));
        if ($host === '' || strlen($host) > 253 || strpos($host, '.') === false) {
            return null;
        }
        if (!preg_match('/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))+$/', $host)) {
            return null;
        }
        return $host;
    },
    $authorizedHosts
))));
$maxDownloadBytes = (int) ($downloaderConfig['max_download_bytes'] ?? 0);
if ($maxDownloadBytes < 1 || $maxDownloadBytes > 500 * 1024 * 1024) {
    $maxDownloadBytes = 150 * 1024 * 1024;
}

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<main class="video-downloader-page">
    <div
        class="container py-4 py-lg-5"
        id="video-downloader-app"
        data-authorized-hosts="<?= htmlspecialchars(json_encode($authorizedHosts), ENT_QUOTES, 'UTF-8') ?>"
        data-max-download-bytes="<?= $maxDownloadBytes ?>"
        data-metadata-endpoint="<?= htmlspecialchars(BASE_URL . 'api/video-downloader/youtube-metadata.php', ENT_QUOTES, 'UTF-8') ?>"
    >
        <section class="downloader-hero text-center mb-4 mb-lg-5">
            <span class="downloader-eyebrow"><i class="fa-solid fa-shield-halved me-2"></i>Authorized media only</span>
            <h1 class="display-5 fw-bold mt-3 mb-3">Ultra Video Downloader</h1>
            <p class="lead mx-auto mb-0">Preview direct MP4 or WebM videos from this site and approved hosts. YouTube videos open through the official player.</p>
        </section>

        <section class="downloader-card downloader-search-card mb-4">
            <form id="video-url-form" novalidate>
                <label for="video-url" class="form-label fw-semibold">Paste a video URL</label>
                <div class="downloader-input-row">
                    <div class="downloader-input-wrap">
                        <i class="fa-solid fa-link" aria-hidden="true"></i>
                        <input id="video-url" name="video_url" type="url" inputmode="url" autocomplete="url" placeholder="https://example.com/video.mp4" maxlength="2048" required aria-describedby="url-help">
                    </div>
                    <button class="btn btn-outline-secondary downloader-action" type="button" id="paste-url"><i class="fa-regular fa-clipboard me-2"></i>Paste</button>
                    <button class="btn btn-outline-secondary downloader-action" type="button" id="clear-url"><i class="fa-solid fa-xmark me-2"></i>Clear</button>
                    <button class="btn btn-warning downloader-find" type="submit" id="find-video"><i class="fa-solid fa-magnifying-glass me-2"></i>Find Video</button>
                </div>
                <div id="url-help" class="form-text mt-2">Direct MP4/WebM files are supported on this site or an administrator-approved host. YouTube is preview-only.</div>
            </form>
            <div id="downloader-message" class="alert d-none mt-3 mb-0" role="status" aria-live="polite"></div>
        </section>

        <section id="video-result" class="downloader-result d-none" aria-live="polite">
            <div class="row g-4 align-items-stretch">
                <div class="col-lg-7">
                    <article class="downloader-card h-100">
                        <div class="result-heading d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <span class="downloader-eyebrow">VIDEO PREVIEW</span>
                                <h2 class="h4 fw-bold mt-1 mb-0" id="video-title">Video preview</h2>
                            </div>
                            <span class="source-badge" id="video-source">Source</span>
                        </div>
                        <div class="video-preview-frame" id="video-preview-frame">
                            <video id="video-preview" class="d-none" controls playsinline preload="metadata"></video>
                            <iframe id="youtube-preview" class="d-none" title="Official YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                            <div id="preview-placeholder" class="preview-placeholder">
                                <i class="fa-solid fa-circle-play"></i>
                                <span>Video preview</span>
                            </div>
                        </div>
                        <div class="video-facts mt-3" id="video-facts">
                            <div><span>Duration</span><strong id="video-duration">—</strong></div>
                            <div><span>Resolution</span><strong id="video-resolution">—</strong></div>
                            <div><span>File size</span><strong id="video-size">Checking…</strong></div>
                        </div>
                        <div id="video-description" class="video-description d-none"></div>
                    </article>
                </div>
                <div class="col-lg-5">
                    <article class="downloader-card download-panel h-100">
                        <span class="downloader-eyebrow">AVAILABLE ACTIONS</span>
                        <h2 class="h4 fw-bold mt-1 mb-2">Original video</h2>
                        <p id="download-description" class="text-secondary mb-4">Only options verified for this source will appear here.</p>
                        <div id="download-option" class="download-option d-none">
                            <div class="d-flex align-items-center gap-3">
                                <span class="format-icon"><i class="fa-solid fa-file-video"></i></span>
                                <div class="flex-grow-1">
                                    <strong id="download-format">Original file</strong>
                                    <div class="small text-secondary" id="download-details">Source quality · no conversion</div>
                                </div>
                            </div>
                            <button type="button" id="download-button" class="btn btn-warning w-100 fw-bold mt-3"><i class="fa-solid fa-download me-2"></i>Download original</button>
                            <button type="button" id="cancel-download" class="btn btn-outline-danger w-100 mt-2 d-none"><i class="fa-solid fa-ban me-2"></i>Cancel download</button>
                        </div>
                        <div id="download-progress-wrap" class="download-progress-wrap d-none mt-3" aria-live="polite">
                            <div class="d-flex justify-content-between small mb-1"><span id="download-progress-label">Preparing download…</span><span id="download-progress-value"></span></div>
                            <div class="progress" role="progressbar" aria-label="Download progress" aria-valuemin="0" aria-valuemax="100">
                                <div id="download-progress-bar" class="progress-bar progress-bar-striped progress-bar-animated bg-warning" style="width: 0%"></div>
                            </div>
                        </div>
                        <div class="download-divider"></div>
                        <div class="d-grid gap-2">
                            <a id="official-video-link" class="btn btn-dark d-none" href="#" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-youtube me-2"></i>Watch on YouTube</a>
                            <button type="button" id="copy-video-url" class="btn btn-outline-secondary"><i class="fa-regular fa-copy me-2"></i>Copy video URL</button>
                            <button type="button" id="share-page" class="btn btn-outline-secondary"><i class="fa-solid fa-share-nodes me-2"></i>Share this page</button>
                        </div>
                        <p class="download-safety-note mt-3 mb-0"><i class="fa-solid fa-lock me-1"></i>Video files are fetched by your browser, not uploaded or stored on our server.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="downloader-card recent-downloads mt-4">
            <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
                <div>
                    <span class="downloader-eyebrow">ON THIS DEVICE</span>
                    <h2 class="h5 fw-bold mt-1 mb-0">Recent downloads</h2>
                </div>
                <button type="button" id="clear-history" class="btn btn-sm btn-outline-secondary">Clear history</button>
            </div>
            <div id="download-history" class="download-history">
                <p class="text-secondary small mb-0">Completed downloads will appear here. History stores names only, not video files or full URLs.</p>
            </div>
        </section>
        <p class="downloader-legal text-center mt-4 mb-0">Download only videos you own or have permission to save. This tool does not bypass DRM, sign-in requirements, or platform restrictions.</p>
    </div>
</main>
<script src="<?= BASE_URL ?>assets/js/video-downloader.js?v=<?= filemtime(__DIR__ . '/assets/js/video-downloader.js') ?>" defer></script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
