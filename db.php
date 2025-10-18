<?php
// auth/db.php
// Ajuste as constantes conforme seu ambiente XAMPP (host, dbname, user, pass).
define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'startway_bd'); // adapte o nome do banco
define('DB_USER', 'root');
define('DB_PASS', '');

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
];

try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        $options
    );
} catch (PDOException $e) {
    // Em produção, não exibir erro cru
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Erro de conexão com o banco: ' . $e->getMessage()]);
    exit;
}

$servername = "localhost";
$username = "root";
$password = ""; // ajuste conforme necessário
$dbname = "startway_bd"; // troque pelo nome real do banco

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Falha na conexão: " . $conn->connect_error);
}
?>
