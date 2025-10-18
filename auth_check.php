<?php
// auth/auth_check.php
session_start();
if (empty($_SESSION['user'])) {
    // Se for request AJAX, retornar JSON
    if (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest') {
        header('Content-Type: application/json; charset=utf-8', true, 401);
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado.']);
    } else {
        header('Location: /index.html');
    }
    exit;
}
