<?php
require 'db.php';
$id = intval($argv[1] ?? 0);
if (!$id) { echo "usage: php tmp_check_mentor.php <id>\n"; exit(1); }
$stmt = $pdo->prepare('SELECT * FROM mentores WHERE id_mentor = :id LIMIT 1');
$stmt->execute([':id'=>$id]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);
echo json_encode($row, JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE) . "\n";
