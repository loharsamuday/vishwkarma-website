<?php
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/session.php';
require_once __DIR__ . '/../../includes/software_helper.php';
if (!isset($_SESSION['admin_id'])) { header('Location: ../index.php'); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !softwareValidateCsrf()) {
    header('Location: manage.php');
    exit;
}
$id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
if (!$id) { header('Location: manage.php'); exit; }
$stmt = $pdo->prepare('SELECT * FROM software_downloads WHERE id = ?');
$stmt->execute([$id]);
$item = $stmt->fetch();
if ($item) {
    $delete = $pdo->prepare('DELETE FROM software_downloads WHERE id = ?');
    if ($delete->execute([$id])) {
        softwareSafeUnlink(softwareStorageDirectory(), $item['apk_filename']);
        if ($item['software_icon']) softwareSafeUnlink(softwareIconDirectory(), $item['software_icon']);
        header('Location: manage.php?message=' . urlencode('Software deleted successfully.'));
        exit;
    }
}
header('Location: manage.php');
