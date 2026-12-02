<?php
function softwareStorageDirectory(): string {
    $directory = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'software_storage';
    if (!is_dir($directory) && !@mkdir($directory, 0750, true) && !is_dir($directory)) {
        throw new RuntimeException('Unable to create the APK storage directory.');
    }
    $directory = realpath($directory) ?: $directory;
    if (!is_writable($directory)) {
        throw new RuntimeException('The APK storage directory is not writable.');
    }
    $htaccess = $directory . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccess)) {
        if (@file_put_contents($htaccess, "Require all denied\nDeny from all\n") === false) {
            throw new RuntimeException('Unable to protect the APK storage directory.');
        }
    }
    $index = $directory . DIRECTORY_SEPARATOR . 'index.html';
    if (!file_exists($index)) {
        if (@file_put_contents($index, '') === false) {
            throw new RuntimeException('Unable to initialize the APK storage directory.');
        }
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

function softwareUploadErrorMessage(int $error, string $label): string {
    switch ($error) {
        case UPLOAD_ERR_INI_SIZE:
            return "The {$label} exceeds the server's upload_max_filesize limit.";
        case UPLOAD_ERR_FORM_SIZE:
            return "The {$label} exceeds the maximum size allowed by the form.";
        case UPLOAD_ERR_PARTIAL:
            return "The {$label} was only partially uploaded. Please try again.";
        case UPLOAD_ERR_NO_FILE:
            return "Please choose a {$label}.";
        case UPLOAD_ERR_NO_TMP_DIR:
            return 'The server is missing its temporary upload directory.';
        case UPLOAD_ERR_CANT_WRITE:
            return 'The server could not write the uploaded file. Check server storage permissions.';
        case UPLOAD_ERR_EXTENSION:
            return 'A server extension stopped the upload.';
        default:
            return "The {$label} upload failed (error {$error}). Please try again.";
    }
}

function softwareIniSizeToBytes(string $value): int {
    $value = trim($value);
    if ($value === '') return 0;
    $unit = strtolower(substr($value, -1));
    $size = (int)$value;
    if ($unit === 'g') return $size * 1024 * 1024 * 1024;
    if ($unit === 'm') return $size * 1024 * 1024;
    if ($unit === 'k') return $size * 1024;
    return $size;
}

function softwareRequestExceedsPostMaxSize(): bool {
    $contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    $postMaxSize = softwareIniSizeToBytes((string)ini_get('post_max_size'));
    return $contentLength > 0 && $postMaxSize > 0 && $contentLength > $postMaxSize
        && empty($_POST) && empty($_FILES);
}

function softwareApkMaxUploadBytes(): int {
    $maxSize = defined('SOFTWARE_MAX_UPLOAD_BYTES') ? SOFTWARE_MAX_UPLOAD_BYTES : 100 * 1024 * 1024;
    $uploadMaxSize = softwareIniSizeToBytes((string)ini_get('upload_max_filesize'));
    if ($uploadMaxSize > 0) $maxSize = min($maxSize, $uploadMaxSize);
    $postMaxSize = softwareIniSizeToBytes((string)ini_get('post_max_size'));
    if ($postMaxSize > 0) $maxSize = min($maxSize, max(0, $postMaxSize - 1024 * 1024));
    return $maxSize;
}

function softwareValidateApk(array $file): ?string {
    $uploadError = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($uploadError !== UPLOAD_ERR_OK) return softwareUploadErrorMessage($uploadError, 'APK file');
    $maxSize = softwareApkMaxUploadBytes();
    if (($file['size'] ?? 0) <= 0) {
        return 'The uploaded APK is empty.';
    }
    if (($file['size'] ?? 0) > $maxSize) {
        return 'The APK exceeds the maximum allowed size of ' . softwareFormatBytes($maxSize) . ' based on the server upload settings.';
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
    $reference = bin2hex(random_bytes(6));
    $target = null;
    try {
        $directory = softwareStorageDirectory();
        $filename = 'apk_' . bin2hex(random_bytes(16)) . '.apk';
        $target = $directory . DIRECTORY_SEPARATOR . $filename;
        if (!move_uploaded_file($file['tmp_name'], $target)) {
            throw new RuntimeException('move_uploaded_file returned false.');
        }
        if (!@chmod($target, 0640)) {
            throw new RuntimeException('Unable to set APK file permissions.');
        }
        $size = filesize($target);
        if ($size === false) {
            throw new RuntimeException('Unable to read the saved APK file size.');
        }
    } catch (Throwable $e) {
        if ($target !== null && is_file($target)) @unlink($target);
        error_log('Software APK storage failed [' . $reference . ']: ' . $e->getMessage());
        return [
            'success' => false,
            'message' => 'The server could not save the APK. Contact support with reference ' . $reference . '.'
        ];
    }
    return [
        'success' => true,
        'filename' => $filename,
        'original_name' => basename($file['name']),
        'size' => $size
    ];
}

function softwareValidateIcon(array $file): ?string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) return null;
    $uploadError = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($uploadError !== UPLOAD_ERR_OK) return softwareUploadErrorMessage($uploadError, 'application icon');
    if (($file['size'] ?? 0) > 3 * 1024 * 1024) return 'The icon must be 3 MB or smaller.';
    $tmp = $file['tmp_name'] ?? '';
    if (!is_uploaded_file($tmp)) return 'The uploaded icon could not be verified.';
    $image = getimagesize($tmp);
    if ($image === false) return 'Only valid JPG, PNG or WEBP images are allowed.';
    $allowed = [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP];
    if (!in_array($image[2], $allowed, true)) return 'Only JPG, PNG or WEBP icons are allowed.';
    if ($image[0] < 1 || $image[1] < 1 || $image[0] * $image[1] > 12000000) {
        return 'The icon dimensions are too large to process safely.';
    }
    return null;
}

function softwareSaveIcon(array $file): array {
    $error = softwareValidateIcon($file);
    if ($error !== null) return ['success' => false, 'message' => $error];
    $imageInfo = getimagesize($file['tmp_name']);
    $decoder = [
        IMAGETYPE_JPEG => 'imagecreatefromjpeg',
        IMAGETYPE_PNG => 'imagecreatefrompng',
        IMAGETYPE_WEBP => 'imagecreatefromwebp'
    ][$imageInfo[2]] ?? null;
    if (!$decoder || !function_exists($decoder) || !function_exists('imagejpeg')) {
        if (($file['size'] ?? 0) > 100 * 1024) {
            return ['success' => false, 'message' => 'The server cannot compress this icon. Enable the PHP GD extension or upload an icon already under 100 KB.'];
        }
        $extensionMap = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
        $filename = 'icon_' . bin2hex(random_bytes(16)) . '.' . $extensionMap[$imageInfo[2]];
        $target = softwareIconDirectory() . DIRECTORY_SEPARATOR . $filename;
        if (!move_uploaded_file($file['tmp_name'], $target)) {
            return ['success' => false, 'message' => 'Failed to save the application icon. Check server permissions.'];
        }
        chmod($target, 0644);
        return ['success' => true, 'filename' => $filename];
    }
    $source = @$decoder($file['tmp_name']);
    if (!$source) return ['success' => false, 'message' => 'The application icon could not be decoded.'];

    $sourceWidth = imagesx($source);
    $sourceHeight = imagesy($source);
    $scale = min(1, 512 / max($sourceWidth, $sourceHeight));
    $width = max(1, (int)round($sourceWidth * $scale));
    $height = max(1, (int)round($sourceHeight * $scale));
    $directory = softwareIconDirectory();
    $filename = 'icon_' . bin2hex(random_bytes(16)) . '.jpg';
    $target = $directory . DIRECTORY_SEPARATOR . $filename;
    $saved = false;

    while (max($width, $height) >= 64) {
        $canvas = imagecreatetruecolor($width, $height);
        if (!$canvas) break;
        $white = imagecolorallocate($canvas, 255, 255, 255);
        imagefill($canvas, 0, 0, $white);
        if (!imagecopyresampled($canvas, $source, 0, 0, 0, 0, $width, $height, $sourceWidth, $sourceHeight)) {
            imagedestroy($canvas);
            break;
        }

        for ($quality = 85; $quality >= 45; $quality -= 10) {
            ob_start();
            $encoded = imagejpeg($canvas, null, $quality);
            $data = ob_get_clean();
            if ($encoded && strlen($data) <= 100 * 1024) {
                $saved = file_put_contents($target, $data, LOCK_EX) === strlen($data);
                imagedestroy($canvas);
                break 2;
            }
        }
        imagedestroy($canvas);
        if (max($width, $height) === 64) break;
        $width = max(1, (int)floor($width * 0.8));
        $height = max(1, (int)floor($height * 0.8));
    }

    imagedestroy($source);
    if (!$saved) {
        if (is_file($target)) @unlink($target);
        return ['success' => false, 'message' => 'The icon could not be compressed below 100 KB. Try a simpler or smaller image.'];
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
