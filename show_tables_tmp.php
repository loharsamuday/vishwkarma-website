<?php
require __DIR__ . '/includes/db.php';
$res = $conn->query('SHOW TABLES');
while ($row = $res->fetch_row()) {
    echo $row[0] . "\n";
}
