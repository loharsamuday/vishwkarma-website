<?php
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/session.php';
require_once __DIR__ . '/includes/software_helper.php';
softwareEnsureTable($pdo);

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if (!$id) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Invalid software ID.';
    exit;
}
$stmt = $pdo->prepare("SELECT * FROM software_downloads WHERE id = ? AND status = 'active'");
$stmt->execute([$id]);
$item = $stmt->fetch();
if (!$item) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Software not found or unavailable.';
    exit;
}
$storage = softwareStorageDirectory();
$path = realpath($storage . DIRECTORY_SEPARATOR . basename($item['apk_filename']));
$storageReal = realpath($storage);
if (!$path || !$storageReal || !is_file($path) || str_starts_with($path, rtrim($storageReal, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) === false) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'The APK file is missing.';
    exit;
}
$safeName = preg_replace('/[^A-Za-z0-9._-]+/', '_', basename($item['apk_original_name']));
if (!$safeName || strtolower(pathinfo($safeName, PATHINFO_EXTENSION)) !== 'apk') {
    $safeName = softwareSlug($item['software_name']) . '-v' . preg_replace('/[^A-Za-z0-9._-]+/', '-', $item['version']) . '.apk';
}
$pdo->prepare('UPDATE software_downloads SET download_count = download_count + 1 WHERE id = ?')->execute([$id]);
$size = filesize($path);
header('Content-Type: application/vnd.android.package-archive');
header('Content-Disposition: attachment; filename="' . str_replace('"', '', $safeName) . '"');
header('Content-Length: ' . $size);
header('Accept-Ranges: none');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: private, no-store, no-cache, must-revalidate');
header('Pragma: no-cache');
while (ob_get_level() > 0) {
    ob_end_clean();
}
$handle = fopen($path, 'rb');
if (!$handle) {
    http_response_code(500);
    echo 'Unable to read the APK file.';
    exit;
}
while (!feof($handle)) {
    echo fread($handle, 1024 * 1024);
    if (function_exists('flush')) flush();
}
fclose($handle);
