<?php
$page_title = 'Download Software';
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/session.php';
require_once __DIR__ . '/includes/software_helper.php';
softwareEnsureTable($pdo);
$software = $pdo->query("SELECT * FROM software_downloads WHERE status = 'active' ORDER BY featured DESC, created_at DESC, id DESC")->fetchAll();
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<main class="software-download-page pb-5">
    <section class="software-download-banner text-white text-center py-5 mb-5">
        <div class="container">
            <h1 class="display-5 fw-bold mb-3">Download Software</h1>
            <p class="lead mb-0">Download official Vishwakarma applications and available software safely from this page.</p>
        </div>
    </section>
    <div class="container">
        <?php if (empty($software)): ?>
            <div class="alert alert-light border shadow-sm text-center py-5">
                <i class="fa-solid fa-box-open fs-1 text-warning mb-3"></i>
                <h4 class="fw-bold">No software is currently available</h4>
                <p class="text-muted mb-0">Please check back later for new applications.</p>
            </div>
        <?php else: ?>
            <div class="row g-4">
                <?php foreach ($software as $item): ?>
                    <div class="col-md-6 col-lg-4">
                        <article class="card software-card p-4">
                            <div class="d-flex align-items-center mb-3">
                                <?php if ($item['software_icon']): ?>
                                    <img class="software-icon me-3" src="<?= BASE_URL ?>uploads/software/<?= htmlspecialchars($item['software_icon']) ?>" alt="<?= htmlspecialchars($item['software_name']) ?>" loading="lazy" decoding="async">
                                <?php else: ?>
                                    <span class="software-icon software-placeholder me-3"><i class="fa-solid fa-mobile-screen-button"></i></span>
                                <?php endif; ?>
                                <div>
                                    <h5 class="fw-bold mb-1"><?= htmlspecialchars($item['software_name']) ?></h5>
                                    <span class="badge bg-warning text-dark">Version <?= htmlspecialchars($item['version']) ?></span>
                                </div>
                            </div>
                            <p class="text-muted"><?= nl2br(htmlspecialchars($item['short_description'])) ?></p>
                            <div class="d-flex justify-content-between small text-muted border-top border-bottom py-2 mb-3">
                                <span><i class="fa-solid fa-hard-drive me-1"></i><?= htmlspecialchars(softwareFormatBytes((int)$item['file_size'])) ?></span>
                                <span><i class="fa-solid fa-calendar me-1"></i><?= htmlspecialchars(date('d M Y', strtotime($item['release_date']))) ?></span>
                            </div>
                            <a class="btn btn-warning software-download-btn fw-bold w-100" href="<?= BASE_URL ?>download.php?id=<?= (int)$item['id'] ?>">
                                <i class="fa-solid fa-download me-2"></i> DOWNLOAD APK
                            </a>
                        </article>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </div>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
