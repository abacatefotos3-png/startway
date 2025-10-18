<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'db.php';

try{
    // Determinar qual coluna de status existe na tabela mentores (para compatibilidade de esquema)
    $colStmt = $pdo->prepare('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=:schema AND TABLE_NAME=:table AND COLUMN_NAME IN ("status_validacao","status")');
    $colStmt->execute([':schema'=>DB_NAME, ':table'=>'mentores']);
    $cols = $colStmt->fetchAll(PDO::FETCH_COLUMN);
    // construir expressão segura para status_validacao
    if (in_array('status_validacao', $cols)) {
        $statusExpr = "COALESCE(m.status_validacao, '')";
    } elseif (in_array('status', $cols)) {
        $statusExpr = "COALESCE(m.status, '')";
    } elseif (in_array('estatus', $cols)) {
        $statusExpr = "COALESCE(m.estatus, '')";
    } else {
        $statusExpr = "''";
    }

    // Trazer todos os mentores (não filtrar por status) para permitir visualização após aprovação
    $mentoresSql = "SELECT m.id_mentor, m.id_usuario, u.nome AS usuario_nome, u.email AS usuario_email, m.minibio, m.competencias, m.linkedin, m.foto_url, m.anos_experiencia, m.disponibilidade_semanal, {$statusExpr} AS status_validacao FROM mentores m LEFT JOIN usuarios u ON u.id_usuario = m.id_usuario";
    // ordenar por status (mantendo pendentes primeiro) e depois por id
    $mentoresSql .= " ORDER BY FIELD({$statusExpr}, 'em andamento','pendente','', 'aprovado','negado'), m.id_mentor DESC";
    $stmt = $pdo->query($mentoresSql);
    $mentores = $stmt->fetchAll();

    // Problemas com solicitação NÃO decidida (não aprovado e não negado)
    // Trazer todos os campos de problemas e agregar públicos e impactos
    $sql = "SELECT p.*, u.nome AS usuario_nome, u.email AS usuario_email,
        GROUP_CONCAT(DISTINCT pa.nome SEPARATOR '||') AS publicos,
        GROUP_CONCAT(DISTINCT ti.nome SEPARATOR '||') AS impactos
        FROM problemas p
        LEFT JOIN usuarios u ON u.id_usuario = p.id_usuario
        LEFT JOIN problema_publicos pp ON pp.id_problema = p.id_problema
        LEFT JOIN publicos_afetados pa ON pa.id_publico = pp.id_publico
        LEFT JOIN problema_impacto pim ON pim.id_problema = p.id_problema
        LEFT JOIN tipo_impacto ti ON ti.id_impacto = pim.id_impacto
        WHERE COALESCE(p.status_validacao,'') NOT IN ('aprovado','negado')
        GROUP BY p.id_problema
        ORDER BY p.data_registro DESC";
    $stmt = $pdo->query($sql);
    $problemas = $stmt->fetchAll();

    // converter publicos/impactos concatenados em arrays
    foreach ($problemas as &$p) {
        $p['publicos'] = [];
        if (!empty($p['publicos'])) {
            $p['publicos'] = array_values(array_filter(array_map('trim', explode('||', $p['publicos']))));
        }
        $p['impactos'] = [];
        if (!empty($p['impactos'])) {
            $p['impactos'] = array_values(array_filter(array_map('trim', explode('||', $p['impactos']))));
        }
    }

    echo json_encode(['mentores'=>$mentores, 'problemas'=>$problemas]);
}catch(Exception $e){
    http_response_code(500);
    echo json_encode(['error'=>true,'message'=>'Erro: '.$e->getMessage()]);
}
