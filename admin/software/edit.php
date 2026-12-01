<?php
$page_title = 'Edit Software';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/software_helper.php';
if (!isset($_SESSION['admin_id'])) { header('Location: ../index.php'); exit; }
softwareEnsureTable($pdo);
$apkMaxBytes = softwareApkMaxUploadBytes();
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if (!$id) { header('Location: manage.php'); exit; }
$stmt = $pdo->prepare('SELECT * FROM software_downloads WHERE id = ?');
$stmt->execute([$id]);
$item = $stmt->fetch();
if (!$item) { header('Location: manage.php'); exit; }
$errors = [];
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
        if ($name === '') $errors[] = 'Software name is required.';
        if ($version === '') $errors[] = 'Version number is required.';
        if ($short === '') $errors[] = 'Short description is required.';

        $newApk = null;
        $newIcon = null;
        if (!$errors && !empty($_FILES['apk']['name'])) {
            $newApk = softwareSaveApk($_FILES['apk']);
            if (!$newApk['success']) $errors[] = $newApk['message'];
        }
        if (!$errors && !empty($_FILES['software_icon']['name'])) {
            $newIcon = softwareSaveIcon($_FILES['software_icon']);
            if (!$newIcon['success']) $errors[] = $newIcon['message'];
        }
        if (!$errors) {
            $slug = softwareUniqueSlug($pdo, $name, $id);
            $apkFilename = $newApk['filename'] ?? $item['apk_filename'];
            $apkOriginal = $newApk['original_name'] ?? $item['apk_original_name'];
            $fileSize = $newApk['size'] ?? $item['file_size'];
            $iconFilename = $newIcon['filename'] ?? $item['software_icon'];
            $update = $pdo->prepare('UPDATE software_downloads SET software_name=?, slug=?, version=?, short_description=?, full_description=?, software_icon=?, apk_filename=?, apk_original_name=?, file_size=?, status=?, featured=? WHERE id=?');
            try {
                $update->execute([$name, $slug, $version, $short, $full ?: null, $iconFilename, $apkFilename, $apkOriginal, $fileSize, $status, $featured, $id]);
                if ($newApk) softwareSafeUnlink(softwareStorageDirectory(), $item['apk_filename']);
                if ($newIcon && $item['software_icon']) softwareSafeUnlink(softwareIconDirectory(), $item['software_icon']);
                header('Location: manage.php?message=' . urlencode('Software updated successfully.'));
                exit;
            } catch (Throwable $e) {
                if ($newApk) softwareSafeUnlink(softwareStorageDirectory(), $newApk['filename']);
                if ($newIcon) softwareSafeUnlink(softwareIconDirectory(), $newIcon['filename']);
                error_log('Software update failed: ' . $e->getMessage());
                $errors[] = 'The software could not be updated.';
            }
        } else {
            if (!empty($newApk['success'])) softwareSafeUnlink(softwareStorageDirectory(), $newApk['filename']);
            if (!empty($newIcon['success'])) softwareSafeUnlink(softwareIconDirectory(), $newIcon['filename']);
        }
    }
}
require_once __DIR__ . '/../includes/header.php';
?>
<div class="main-content">
    <div class="d-flex justify-content-between align-items-center mb-4 bg-white p-3 shadow-sm rounded">
        <button class="btn btn-dark d-md-none me-3" id="sidebarToggle"><i class="fa-solid fa-bars"></i></button>
        <h3 class="mb-0">View / Edit Software</h3>
        <a href="manage.php" class="btn btn-outline-secondary"><i class="fa-solid fa-arrow-left me-1"></i> Manage</a>
    </div>
    <?php foreach ($errors as $error): ?><div class="alert alert-danger"><?= htmlspecialchars($error) ?></div><?php endforeach; ?>
    <div class="card border-0 shadow-sm"><div class="card-body p-4">
        <form method="POST" enctype="multipart/form-data" id="softwareUploadForm" data-max-apk-size="<?= (int)$apkMaxBytes ?>">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars(softwareCsrfToken()) ?>">
            <div class="row g-3">
                <div class="col-md-8"><label class="form-label fw-bold">Software / Application Name *</label><input type="text" name="software_name" class="form-control" required maxlength="255" value="<?= htmlspecialchars($_POST['software_name'] ?? $item['software_name']) ?>"></div>
                <div class="col-md-4"><label class="form-label fw-bold">Version Number *</label><input type="text" name="version" class="form-control" required maxlength="100" value="<?= htmlspecialchars($_POST['version'] ?? $item['version']) ?>"></div>
                <div class="col-md-6"><label class="form-label fw-bold">Update Application Icon</label><input type="file" name="software_icon" class="form-control" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"><?php if ($item['software_icon']): ?><div class="mt-2"><img src="<?= BASE_URL ?>uploads/software/<?= htmlspecialchars($item['software_icon']) ?>" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px;"></div><?php endif; ?></div>
                <div class="col-md-6"><label class="form-label fw-bold">Replace APK</label><input type="file" name="apk" class="form-control" accept=".apk,application/vnd.android.package-archive"><div class="small text-muted mt-2">Maximum: <?= htmlspecialchars(softwareFormatBytes($apkMaxBytes)) ?> (based on server upload settings). Current: <?= htmlspecialchars($item['apk_original_name']) ?> (<?= htmlspecialchars(softwareFormatBytes((int)$item['file_size'])) ?>)</div></div>
                <div class="col-12"><label class="form-label fw-bold">Short Description *</label><textarea name="short_description" class="form-control" rows="3" required maxlength="1000"><?= htmlspecialchars($_POST['short_description'] ?? $item['short_description']) ?></textarea></div>
                <div class="col-12"><label class="form-label fw-bold">Full Description</label><textarea name="full_description" class="form-control" rows="5"><?= htmlspecialchars($_POST['full_description'] ?? $item['full_description']) ?></textarea></div>
                <div class="col-md-6"><label class="form-label fw-bold">Status</label><select name="status" class="form-select"><?php $status = $_POST['status'] ?? $item['status']; ?><option value="active" <?= $status === 'active' ? 'selected' : '' ?>>Active</option><option value="inactive" <?= $status === 'inactive' ? 'selected' : '' ?>>Inactive</option></select></div>
                <div class="col-md-6"><label class="form-label fw-bold">Featured Software</label><select name="featured" class="form-select"><?php $featured = $_POST['featured'] ?? $item['featured']; ?><option value="0" <?= (string)$featured === '0' ? 'selected' : '' ?>>No</option><option value="1" <?= (string)$featured === '1' ? 'selected' : '' ?>>Yes</option></select></div>
                <div class="col-12"><button type="submit" class="btn btn-warning fw-bold px-4" data-upload-submit><i class="fa-solid fa-save me-2"></i>Save Changes</button></div>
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
