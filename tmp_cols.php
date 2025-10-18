<?php
require 'db.php';
$q=$pdo->prepare("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=:s AND TABLE_NAME=:t");
$q->execute([':s'=>DB_NAME,':t'=>'mentores']);
$cols=$q->fetchAll(PDO::FETCH_COLUMN);
echo json_encode($cols, JSON_PRETTY_PRINT);
