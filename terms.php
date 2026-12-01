<?php
$page_title = "Terms & Conditions";
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/session.php';
$page_data = getCmsContent('terms');
if ($page_data && !empty($page_data['title'])) {
    $page_title = $page_data['title'] . " - " . SITE_NAME;
}
require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>

<?= $page_data['content'] ?? '' ?>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
