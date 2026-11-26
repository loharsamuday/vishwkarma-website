<?php
require_once __DIR__ . '/../includes/db.php';
$sql = file_get_contents(__DIR__ . '/software_downloads_migration.sql');
try {
    $pdo->exec($sql);
    echo "Software downloads table migration completed successfully.\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
