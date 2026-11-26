<?php
function softwareStorageDirectory(): string {
    $directory = dirname(__DIR__) . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'software_storage';
    $directory = realpath($directory) ?: $directory;
    if (!is_dir($directory)) {
        mkdir($directory, 0750, true);
    }
    $htaccess = $directory . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccess)) {
        file_put_contents($htaccess, "Require all denied\nDeny from all\n");
    }
    $index = $directory . DIRECTORY_SEPARATOR . 'index.html';
    if (!file_exists($index)) {
        file_put_contents($index, '');
    }
    return rtrim($directory, DIRECTORY_SEPARATOR);
}

function softwareIconDirectory(): string {
    $directory = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'software';
    if (!is_dir($directory)) {
        mkdir($directory, 0755, true);
    }
    return $directory;
}

function softwareEnsureTable(PDO $pdo): void {
    $sql = file_get_contents(dirname(__DIR__) . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'software_downloads_migration.sql');
    if ($sql !== false) {
        $pdo->exec($sql);
    }
}

function softwareCsrfToken(): string {
    if (empty($_SESSION['software_csrf'])) {
        $_SESSION['software_csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['software_csrf'];
}

function softwareValidateCsrf(): bool {
    $token = $_POST['csrf_token'] ?? '';
    return $token !== '' && isset($_SESSION['software_csrf']) && hash_equals($_SESSION['software_csrf'], $token);
}

function softwareSlug(string $name): string {
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $name), '-'));
    return $slug !== '' ? $slug : 'software';
}

function softwareUniqueSlug(PDO $pdo, string $name, ?int $excludeId = null): string {
    $base = softwareSlug($name);
    $slug = $base;
    $suffix = 2;
    while (true) {
        $sql = 'SELECT id FROM software_downloads WHERE slug = ?' . ($excludeId ? ' AND id <> ?' : '') . ' LIMIT 1';
        $stmt = $pdo->prepare($sql);
        $excludeId ? $stmt->execute([$slug, $excludeId]) : $stmt->execute([$slug]);
        if (!$stmt->fetchColumn()) {
            return $slug;
        }
        $slug = $base . '-' . $suffix++;
    }
}

function softwareValidateApk(array $file): ?string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return 'The APK upload failed. Check the PHP upload size limits.';
    }
    $maxSize = defined('SOFTWARE_MAX_UPLOAD_BYTES') ? SOFTWARE_MAX_UPLOAD_BYTES : 100 * 1024 * 1024;
    if (($file['size'] ?? 0) <= 0) {
        return 'The uploaded APK is empty.';
    }
    if (($file['size'] ?? 0) > $maxSize) {
        return 'The APK exceeds the maximum allowed size.';
    }
    $name = basename($file['name'] ?? '');
    $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
    if ($extension !== 'apk') {
        return 'Only APK files are allowed.';
    }
    $tmp = $file['tmp_name'] ?? '';
    if (!is_uploaded_file($tmp)) {
        return 'The uploaded APK could not be verified.';
    }
    $handle = fopen($tmp, 'rb');
    $signature = $handle ? fread($handle, 4) : '';
    if (is_resource($handle)) fclose($handle);
    if ($signature !== "PK\x03\x04" && $signature !== "PK\x05\x06" && $signature !== "PK\x07\x08") {
        return 'The uploaded file is not a valid APK/ZIP archive.';
    }
    if (class_exists('ZipArchive')) {
        $zip = new ZipArchive();
        if ($zip->open($tmp) !== true || $zip->locateName('AndroidManifest.xml') === false) {
            if ($zip instanceof ZipArchive) $zip->close();
            return 'The uploaded file is not a valid Android APK package.';
        }
        $zip->close();
    }
    return null;
}

function softwareSaveApk(array $file): array {
    $error = softwareValidateApk($file);
    if ($error) return ['success' => false, 'message' => $error];
    $directory = softwareStorageDirectory();
    $filename = 'apk_' . bin2hex(random_bytes(16)) . '.apk';
    $target = $directory . DIRECTORY_SEPARATOR . $filename;
    if (!move_uploaded_file($file['tmp_name'], $target)) {
        return ['success' => false, 'message' => 'Failed to save the APK file. Check server permissions.'];
    }
    chmod($target, 0640);
    return [
        'success' => true,
        'filename' => $filename,
        'original_name' => basename($file['name']),
        'size' => filesize($target)
    ];
}

function softwareValidateIcon(array $file): ?string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) return null;
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) return 'The icon upload failed.';
    if (($file['size'] ?? 0) > 3 * 1024 * 1024) return 'The icon must be 3 MB or smaller.';
    $tmp = $file['tmp_name'] ?? '';
    if (!is_uploaded_file($tmp)) return 'The uploaded icon could not be verified.';
    $image = getimagesize($tmp);
    if ($image === false) return 'Only valid JPG, PNG or WEBP images are allowed.';
    $allowed = [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP];
    if (!in_array($image[2], $allowed, true)) return 'Only JPG, PNG or WEBP icons are allowed.';
    return null;
}

function softwareSaveIcon(array $file): array {
    $error = softwareValidateIcon($file);
    if ($error !== null) return ['success' => false, 'message' => $error];
    $extensionMap = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
    $image = getimagesize($file['tmp_name']);
    $extension = $extensionMap[$image[2]];
    $filename = 'icon_' . bin2hex(random_bytes(16)) . '.' . $extension;
    $target = softwareIconDirectory() . DIRECTORY_SEPARATOR . $filename;
    if (!move_uploaded_file($file['tmp_name'], $target)) {
        return ['success' => false, 'message' => 'Failed to save the application icon.'];
    }
    chmod($target, 0644);
    return ['success' => true, 'filename' => $filename];
}

function softwareFormatBytes(?int $bytes): string {
    $bytes = (int)$bytes;
    if ($bytes <= 0) return '0 B';
    $units = ['B', 'KB', 'MB', 'GB'];
    $power = (int)floor(log($bytes, 1024));
    $power = min($power, count($units) - 1);
    return round($bytes / (1024 ** $power), 2) . ' ' . $units[$power];
}

function softwareSafeUnlink(string $directory, string $filename): void {
    $filename = basename($filename);
    $path = rtrim($directory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $filename;
    $realDirectory = realpath($directory);
    $realPath = realpath($path);
    if ($realDirectory && $realPath && str_starts_with($realPath, rtrim($realDirectory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) && is_file($realPath)) {
        @unlink($realPath);
    }
}
