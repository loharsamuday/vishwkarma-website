<?php
session_start();
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';

$page_title = '60-Second Battle';
require_once __DIR__ . '/../includes/header.php';
?>
<div class="container py-5 text-center">
    <h2><i class="fas fa-khanda text-danger mb-3"></i><br>60-Second Battle</h2>
    <p class="text-muted">Coming soon in Phase 9...</p>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
