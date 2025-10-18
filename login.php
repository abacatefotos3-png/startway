<?php
// auth/login.php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Requisição inválida.']);
    exit;
}

$email = trim($data['email'] ?? '');
$senha = $data['senha'] ?? '';
$remember = !empty($data['remember']) ? true : false;

if (!$email || !$senha) {
    echo json_encode(['success' => false, 'message' => 'Preencha todos os campos.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Email inválido.']);
    exit;
}

try {
    $stmt = $pdo->prepare('SELECT id_usuario, nome, email, senha_hash FROM usuarios WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'Credenciais inválidas.']);
        exit;
    }

    if (!password_verify($senha, $user['senha_hash'])) {
        echo json_encode(['success' => false, 'message' => 'Credenciais inválidas.']);
        exit;
    }

    // Ajustar tempo de cookie se "remember me" estiver marcado
    if ($remember) {
        // 30 dias em segundos
        $lifetime = 60 * 60 * 24 * 30;
        session_set_cookie_params([
            'lifetime' => $lifetime,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
    } else {
        // Sessão padrão (até fechar navegador)
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
    }

    session_start();
    session_regenerate_id(true);

    $_SESSION['user'] = [
        'id_usuario' => (int)$user['id_usuario'],
        'nome' => $user['nome'],
        'email' => $user['email'],
        'login_time' => date('Y-m-d H:i:s')
    ];

    echo json_encode([
        'success' => true,
        'message' => 'Login realizado com sucesso.',
        'user' => $_SESSION['user']
    ]);
    exit;

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erro no servidor: ' . $e->getMessage()]);
    exit;
}
