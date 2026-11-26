<?php
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(['error' => 'method_not_allowed']);
    exit;
}

function respond($status, array $payload)
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

$videoId = isset($_GET['id']) ? (string) $_GET['id'] : '';
if (!preg_match('/^[A-Za-z0-9_-]{11}$/', $videoId)) {
    respond(400, ['error' => 'invalid_video_id']);
}

if (!function_exists('curl_init')) {
    respond(503, ['error' => 'official_metadata_unavailable']);
}

$oembedUrl = 'https://www.youtube.com/oembed?' . http_build_query([
    'url' => 'https://www.youtube.com/watch?v=' . $videoId,
    'format' => 'json',
]);
$curl = curl_init($oembedUrl);
if ($curl === false) {
    respond(503, ['error' => 'official_metadata_unavailable']);
}
$body = '';
curl_setopt_array($curl, [
    CURLOPT_RETURNTRANSFER => false,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT => 4,
    CURLOPT_TIMEOUT => 8,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_HTTPHEADER => ['Accept: application/json'],
    CURLOPT_USERAGENT => 'VishwkarmaVideoDownloader/1.0',
    CURLOPT_WRITEFUNCTION => static function ($handle, $chunk) use (&$body) {
        if (strlen($body) + strlen($chunk) > 65536) {
            return 0;
        }
        $body .= $chunk;
        return strlen($chunk);
    },
]);
$curlResult = curl_exec($curl);
$status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
$contentType = (string) curl_getinfo($curl, CURLINFO_CONTENT_TYPE);
$curlError = curl_errno($curl);
curl_close($curl);

if ($curlError !== 0 || $curlResult !== true || $status !== 200 || stripos($contentType, 'application/json') !== 0) {
    respond(502, ['error' => 'official_metadata_unavailable']);
}

$metadata = json_decode($body, true);
if (!is_array($metadata) || !isset($metadata['title'], $metadata['author_name'])) {
    respond(502, ['error' => 'official_metadata_unavailable']);
}

header('Cache-Control: public, max-age=900');
respond(200, [
    'title' => substr((string) $metadata['title'], 0, 300),
    'author' => substr((string) $metadata['author_name'], 0, 200),
]);
