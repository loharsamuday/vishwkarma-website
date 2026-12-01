<?php
$page_title = 'Manage Software';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/software_helper.php';
if (!isset($_SESSION['admin_id'])) {
    header('Location: ../index.php');
    exit;
}
softwareEnsureTable($pdo);
$software = $pdo->query('SELECT * FROM software_downloads ORDER BY created_at DESC, id DESC')->fetchAll();
$message = $_GET['message'] ?? '';
require_once __DIR__ . '/../includes/header.php';
?>
<div class="main-content">
    <div class="d-flex justify-content-between align-items-center mb-4 bg-white p-3 shadow-sm rounded">
        <button class="btn btn-dark d-md-none me-3" id="sidebarToggle"><i class="fa-solid fa-bars"></i></button>
        <h3 class="mb-0">Manage Software</h3>
        <a href="add.php" class="btn btn-warning fw-bold"><i class="fa-solid fa-plus me-1"></i> Add New Software</a>
    </div>
    <?php if ($message): ?><div class="alert alert-success"><?= htmlspecialchars($message) ?></div><?php endif; ?>
    <div class="card border-0 shadow-sm">
        <div class="card-body p-0">
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-dark"><tr><th>ID</th><th>Software Name</th><th>Version</th><th>APK File</th><th>File Size</th><th>Upload Date</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                    <?php if (!$software): ?>
                        <tr><td colspan="8" class="text-center py-5 text-muted">No software has been uploaded.</td></tr>
                    <?php endif; ?>
                    <?php foreach ($software as $item): ?>
                        <tr>
                            <td><?= (int)$item['id'] ?></td>
                            <td class="fw-bold"><?= htmlspecialchars($item['software_name']) ?></td>
                            <td><?= htmlspecialchars($item['version']) ?></td>
                            <td class="text-break"><small><?= htmlspecialchars($item['apk_original_name']) ?></small></td>
                            <td><?= htmlspecialchars(softwareFormatBytes((int)$item['file_size'])) ?></td>
                            <td><?= htmlspecialchars(date('d M Y', strtotime($item['created_at']))) ?></td>
                            <td><span class="badge <?= $item['status'] === 'active' ? 'bg-success' : 'bg-secondary' ?>"><?= ucfirst(htmlspecialchars($item['status'])) ?></span></td>
                            <td class="text-nowrap">
                                <a href="edit.php?id=<?= (int)$item['id'] ?>" class="btn btn-sm btn-outline-primary" title="View/Edit"><i class="fa-solid fa-eye"></i></a>
                                <form method="POST" action="delete.php" class="d-inline" onsubmit="return confirm('Delete this software and its files permanently?');">
                                    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars(softwareCsrfToken()) ?>">
                                    <input type="hidden" name="id" value="<?= (int)$item['id'] ?>">
                                    <button type="submit" class="btn btn-sm btn-outline-danger" title="Delete"><i class="fa-solid fa-trash"></i></button>
                                </form>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
