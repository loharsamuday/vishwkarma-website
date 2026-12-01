<?php
require __DIR__ . '/includes/db.php';
$stmt = $pdo->query('DESCRIBE settings');
print_r($stmt->fetchAll());
?>
