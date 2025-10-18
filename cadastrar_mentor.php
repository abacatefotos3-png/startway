<?php
// cadastrar_mentor.php
header('Content-Type: application/json; charset=utf-8');
require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Requisição inválida.']);
    exit;
}

$nome = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$minibio = trim($data['bio'] ?? '');
$competencias = isset($data['areas']) ? implode(',', $data['areas']) : '';
$anos_experiencia = $data['experience'] ?? '';
$disponibilidade_semanal = $data['availability'] ?? '';
$foto_url = '';
$linkedin = trim($data['linkedin'] ?? '');

// Validações básicas
if (!$nome || !$email || !$minibio || !$competencias || !$anos_experiencia || !$disponibilidade_semanal) {
    echo json_encode(['success' => false, 'message' => 'Preencha todos os campos obrigatórios.']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'E-mail inválido.']);
    exit;
}

try {
    // Iniciar transação
    $pdo->beginTransaction();

    // Buscar id_usuario pelo email
    $stmt = $pdo->prepare('SELECT id_usuario FROM usuarios WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user) {
        // Criar um usuário automaticamente (senha temporária gerada)
        $tempPassword = bin2hex(random_bytes(6));
        $senha_hash = password_hash($tempPassword, PASSWORD_DEFAULT);
        $stmtIns = $pdo->prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (:nome, :email, :senha_hash)');
        $stmtIns->execute([':nome' => $nome, ':email' => $email, ':senha_hash' => $senha_hash]);
        $id_usuario = $pdo->lastInsertId();
        $user_created = true;
    } else {
        $id_usuario = $user['id_usuario'];
        $user_created = false;
    }

    // Verificar se já existe um registro de mentor para este usuário
    $stmt = $pdo->prepare('SELECT id_mentor FROM mentores WHERE id_usuario = :id_usuario LIMIT 1');
    $stmt->execute([':id_usuario' => $id_usuario]);
    $existing = $stmt->fetch();
    if ($existing) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Você já está cadastrado como mentor.']);
        exit;
    }

    // Inserir mentor: montar INSERT dinamicamente com colunas existentes na tabela
    $cols = ['id_usuario', 'minibio', 'competencias', 'anos_experiencia', 'disponibilidade_semanal', 'foto_url'];
    $params = [
        ':id_usuario' => $id_usuario,
        ':minibio' => $minibio,
        ':competencias' => $competencias,
        ':anos_experiencia' => $anos_experiencia,
        ':disponibilidade_semanal' => $disponibilidade_semanal,
        ':foto_url' => $foto_url
    ];

    // verificar se a coluna 'linkedin' existe na tabela mentores
    try {
        $colStmt = $pdo->prepare('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND COLUMN_NAME = :col LIMIT 1');
        $colStmt->execute([':schema' => DB_NAME, ':table' => 'mentores', ':col' => 'linkedin']);
        $colExists = (bool) $colStmt->fetch();
    } catch (Exception $e) {
        $colExists = false;
    }

    if ($colExists && $linkedin !== '') {
        $cols[] = 'linkedin';
        $params[':linkedin'] = $linkedin;
    }

    $sql = 'INSERT INTO mentores (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_keys($params)) . ')';
    $stmt = $pdo->prepare($sql);
    $ok = $stmt->execute($params);

    if (!$ok) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao cadastrar mentor.']);
        exit;
    }

    $id_mentor = $pdo->lastInsertId();
    $pdo->commit();

    $response = ['success' => true, 'message' => 'Mentor cadastrado com sucesso!', 'id_mentor' => $id_mentor];
    if ($user_created) {
        $response['note'] = 'Usuário criado automaticamente. Envie instruções de login ao e-mail do usuário.';
        $response['temporary_password'] = $tempPassword; // você pode remover isto em produção
    }
    if (!$colExists && $linkedin !== '') {
        $response['note'] = ($response['note'] ?? '') . ' Campo linkedin não existe na tabela mentores; o link foi ignorado.';
    }

    echo json_encode($response);
    exit;

} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Exceção: ' . $e->getMessage()]);
    exit;
}
