<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'db.php';

$input = json_decode(file_get_contents('php://input'), true);
if(!$input){ echo json_encode(['error'=>true,'message'=>'Requisição inválida']); exit; }

$type = $input['type'] ?? '';
$id = intval($input['id'] ?? 0);
$status = $input['status'] ?? '';

if(!in_array($status, ['aprovado','negado','em andamento','pendente'])){
    echo json_encode(['error'=>true,'message'=>'Status inválido']); exit;
}

try{
    if($type === 'mentor'){
        // checar qual coluna de status existe na tabela mentores
        // preferir status_validacao, depois status, depois estatus
        $colStmt = $pdo->prepare('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=:schema AND TABLE_NAME=:table AND COLUMN_NAME IN ("status_validacao","status","estatus")');
        $colStmt->execute([':schema'=>DB_NAME,':table'=>'mentores']);
        $cols = $colStmt->fetchAll(PDO::FETCH_COLUMN);
        if (empty($cols)){
            echo json_encode(['error'=>true,'message'=>'Nenhuma coluna de status encontrada em mentores']); exit;
        }

        // Atualizar todas as colunas de status encontradas para manter compatibilidade entre esquemas
        $updated = [];
        foreach($cols as $c){
            $c = trim($c);
            if (!in_array($c, ['status_validacao','status','estatus'])) continue;
            $sql = "UPDATE mentores SET $c = :status WHERE id_mentor = :id LIMIT 1";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([':status'=>$status, ':id'=>$id]);
            $updated[] = $c;
        }

        echo json_encode(['success'=>true,'message'=>'Mentor atualizado.','updated_columns'=>$updated]);
        exit;
    }

    if($type === 'problema'){
        // checar coluna status_validacao na tabela problemas
        $colStmt = $pdo->prepare('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=:schema AND TABLE_NAME=:table AND COLUMN_NAME = "status_validacao" LIMIT 1');
        $colStmt->execute([':schema'=>DB_NAME,':table'=>'problemas']);
        $found = $colStmt->fetch();
        if(!$found){ echo json_encode(['error'=>true,'message'=>'Coluna status_validacao não encontrada em problemas']); exit; }
        $stmt = $pdo->prepare('UPDATE problemas SET status_validacao = :status WHERE id_problema = :id LIMIT 1');
        $stmt->execute([':status'=>$status, ':id'=>$id]);
        echo json_encode(['success'=>true,'message'=>'Problema atualizado.']);
        exit;
    }

    echo json_encode(['error'=>true,'message'=>'Tipo inválido']);
}catch(Exception $e){
    http_response_code(500);
    echo json_encode(['error'=>true,'message'=>'Exceção: '.$e->getMessage()]);
}
