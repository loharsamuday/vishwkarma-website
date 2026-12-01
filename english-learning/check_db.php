<?php
require_once __DIR__ . '/config/database.php';
$stmt = $pdo->query("DESCRIBE study_routines");
$columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
print_r($columns);
