<?php
$page_title = 'Add New Software';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/software_helper.php';
if (!isset($_SESSION['admin_id'])) { header('Location: ../index.php'); exit; }
softwareEnsureTable($pdo);
$apkMaxBytes = softwareApkMaxUploadBytes();
$errors = [];
$success = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (softwareRequestExceedsPostMaxSize()) {
        $errors[] = 'The upload exceeds the server post_max_size limit (' . ini_get('post_max_size') . '). Increase post_max_size in PHP settings and try again.';
    } elseif (!softwareValidateCsrf()) {
        $errors[] = 'Your session token is invalid. Please refresh and try again.';
    } else {
        $name = trim($_POST['software_name'] ?? '');
        $version = trim($_POST['version'] ?? '');
        $short = trim($_POST['short_description'] ?? '');
        $full = trim($_POST['full_description'] ?? '');
        $status = ($_POST['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active';
        $featured = isset($_POST['featured']) && $_POST['featured'] === '1' ? 1 : 0;
        if ($name === '' || mb_strlen($name) > 255) $errors[] = 'Software name is required.';
        if ($version === '' || mb_strlen($version) > 100) $errors[] = 'Version number is required.';
        if ($short === '' || mb_strlen($short) > 1000) $errors[] = 'Short description is required.';
        if (empty($_FILES['apk']['name'])) $errors[] = 'An APK file is required.';
        $apk = null;
        $icon = null;
        if (!$errors && !empty($_FILES['apk']['name'])) {
            $apk = softwareSaveApk($_FILES['apk']);
            if (!$apk['success']) $errors[] = $apk['message'];
        }
        if (!$errors && !empty($_FILES['software_icon']['name'])) {
            $icon = softwareSaveIcon($_FILES['software_icon']);
            if (!$icon['success']) $errors[] = $icon['message'];
        }
        if (!$errors) {
            $slug = softwareUniqueSlug($pdo, $name);
            $stmt = $pdo->prepare('INSERT INTO software_downloads
                (software_name, slug, version, short_description, full_description, software_icon, apk_filename, apk_original_name, file_size, status, featured, release_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())');
            try {
                $stmt->execute([$name, $slug, $version, $short, $full ?: null, $icon['filename'] ?? null, $apk['filename'], $apk['original_name'], $apk['size'], $status, $featured]);
                header('Location: manage.php?message=' . urlencode('Software uploaded successfully.'));
                exit;
            } catch (Throwable $e) {
                softwareSafeUnlink(softwareStorageDirectory(), $apk['filename']);
                if (!empty($icon['filename'])) softwareSafeUnlink(softwareIconDirectory(), $icon['filename']);
                error_log('Software insert failed: ' . $e->getMessage());
                $errors[] = 'The software could not be saved.';
            }
        } elseif (!empty($apk['success'])) {
            softwareSafeUnlink(softwareStorageDirectory(), $apk['filename']);
            if (!empty($icon['filename'])) softwareSafeUnlink(softwareIconDirectory(), $icon['filename']);
        }
    }
}
require_once __DIR__ . '/../includes/header.php';
?>
<div class="main-content">
    <div class="d-flex justify-content-between align-items-center mb-4 bg-white p-3 shadow-sm rounded">
        <button class="btn btn-dark d-md-none me-3" id="sidebarToggle"><i class="fa-solid fa-bars"></i></button>
        <h3 class="mb-0">Add New Software</h3>
        <a href="manage.php" class="btn btn-outline-secondary"><i class="fa-solid fa-arrow-left me-1"></i> Manage</a>
    </div>
    <?php foreach ($errors as $error): ?><div class="alert alert-danger"><?= htmlspecialchars($error) ?></div><?php endforeach; ?>
    <div class="card border-0 shadow-sm"><div class="card-body p-4">
        <form method="POST" enctype="multipart/form-data" id="softwareUploadForm" data-max-apk-size="<?= (int)$apkMaxBytes ?>">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars(softwareCsrfToken()) ?>">
            <div class="row g-3">
                <div class="col-md-8"><label class="form-label fw-bold">Software / Application Name *</label><input type="text" name="software_name" class="form-control" required maxlength="255" value="<?= htmlspecialchars($_POST['software_name'] ?? '') ?>"></div>
                <div class="col-md-4"><label class="form-label fw-bold">Version Number *</label><input type="text" name="version" class="form-control" required maxlength="100" value="<?= htmlspecialchars($_POST['version'] ?? '') ?>"></div>
                <div class="col-md-6"><label class="form-label fw-bold">Application Logo / Icon</label><input type="file" name="software_icon" class="form-control" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                <div class="col-md-6"><label class="form-label fw-bold">APK File *</label><input type="file" name="apk" class="form-control" required accept=".apk,application/vnd.android.package-archive"><div class="small text-muted mt-1">Maximum: <?= htmlspecialchars(softwareFormatBytes($apkMaxBytes)) ?> (based on server upload settings)</div></div>
                <div class="col-12"><label class="form-label fw-bold">Short Description *</label><textarea name="short_description" class="form-control" rows="3" required maxlength="1000"><?= htmlspecialchars($_POST['short_description'] ?? '') ?></textarea></div>
                <div class="col-12"><label class="form-label fw-bold">Full Description</label><textarea name="full_description" class="form-control" rows="5"><?= htmlspecialchars($_POST['full_description'] ?? '') ?></textarea></div>
                <div class="col-md-6"><label class="form-label fw-bold">Status</label><select name="status" class="form-select"><option value="active">Active</option><option value="inactive" <?= (($_POST['status'] ?? '') === 'inactive') ? 'selected' : '' ?>>Inactive</option></select></div>
                <div class="col-md-6"><label class="form-label fw-bold">Featured Software</label><select name="featured" class="form-select"><option value="0">No</option><option value="1" <?= (($_POST['featured'] ?? '') === '1') ? 'selected' : '' ?>>Yes</option></select></div>
                <div class="col-12"><button type="submit" class="btn btn-warning fw-bold px-4" data-upload-submit><i class="fa-solid fa-upload me-2"></i>Upload Software</button></div>
                <div class="col-12 d-none" data-upload-progress-container aria-live="polite">
                    <div class="d-flex justify-content-between small mb-1"><span data-upload-status>Preparing upload…</span><span data-upload-percent>0%</span></div>
                    <div class="progress" role="progressbar" aria-label="Software upload progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                        <div class="progress-bar progress-bar-striped progress-bar-animated bg-warning" data-upload-progress style="width:0%"></div>
                    </div>
                </div>
            </div>
        </form>
    </div></div>
</div>
<script src="upload.js"></script>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
