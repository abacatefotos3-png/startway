<?php
// Função para retornar resposta em JSON e encerrar execução
function resposta($status, $mensagem, $data = null) {
    header('Content-Type: application/json');
    $res = ['status' => $status, 'mensagem' => $mensagem];
    if ($data !== null) {
        $res['data'] = $data;
    }
    echo json_encode($res);
    exit;
}
// Conexão com MySQL (XAMPP)

header("Content-Type: application/json; charset=UTF-8");
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Tratamento global de erros para garantir resposta JSON
set_exception_handler(function($e) {
    echo json_encode([
        'status' => 'erro',
        'mensagem' => 'Exceção: ' . $e->getMessage()
    ]);
    exit;
});
   

$host = "localhost";
$user = "root";
$pass = "";
$db   = "startway_bd";

$conn = new mysqli($host, $user, $pass, $db);

// Iniciar sessão para detectar usuário autenticado (se houver)
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}


// Captura os dados do POST conforme campos da tabela problemas

$id_usuario = isset($_POST['id_usuario']) ? $_POST['id_usuario'] : null;
$titulo = isset($_POST['titulo']) ? $_POST['titulo'] : '';
$descricao = isset($_POST['descricao']) ? $_POST['descricao'] : '';
$publico_afetado = isset($_POST['publico_afetado']) ? $_POST['publico_afetado'] : '';
$localizacao = isset($_POST['localizacao']) ? $_POST['localizacao'] : '';
$tempo_existencia = isset($_POST['tempoExistencia']) ? $_POST['tempoExistencia'] : '';
$gravidade_percebida = isset($_POST['gravidade']) ? $_POST['gravidade'] : null;
$custo_nao_resolver = isset($_POST['custoNaoResolver']) ? $_POST['custoNaoResolver'] : null;
$solucoes_semelhantes = isset($_POST['solucoesSemelhantes']) ? $_POST['solucoesSemelhantes'] : 0;
$solucoes_semelhantes_text = isset($_POST['solucoes_semelhantes_text']) ? $_POST['solucoes_semelhantes_text'] : '';
$score_tdy = isset($_POST['score_tdy']) ? $_POST['score_tdy'] : 0.0;
$categoria = isset($_POST['categoria']) ? $_POST['categoria'] : '';
$prioridade = isset($_POST['prioridade']) ? $_POST['prioridade'] : '';
$ods = isset($_POST['ods']) ? $_POST['ods'] : '';
$status_validacao = isset($_POST['status_validacao']) ? $_POST['status_validacao'] : '';
$urgencia_de_resolução = isset($_POST['urgencia']) ? $_POST['urgencia'] : 0;
$recursos_disponiveis = isset($_POST['recursos']) ? $_POST['recursos'] : 0;
$engajamento_equipe = isset($_POST['engajamento']) ? $_POST['engajamento'] : 0;
$justificativa = isset($_POST['justificativa']) ? $_POST['justificativa'] : (isset($_POST['porqueAgora']) ? $_POST['porqueAgora'] : '');

$input = json_decode(file_get_contents('php://input'), true);
function getField($key, $default = '') {
    global $input;
    if (isset($input[$key])) return $input[$key];
    if (isset($_POST[$key])) return $_POST[$key];
    return $default;
}

$id_usuario = getField('id_usuario', null);
// Preferir usuário autenticado via sessão (se existir)
if (isset($_SESSION['user']) && isset($_SESSION['user']['id_usuario'])) {
    $id_usuario = (int)$_SESSION['user']['id_usuario'];
}
$titulo = getField('titulo', '');
$descricao = getField('descricao', '');
$publico_afetado = getField('publico_afetado', '');
$localizacao = getField('localizacao', '');
$tempo_existencia = getField('tempoExistencia', '');
$gravidade_percebida = getField('gravidade', null);
$custo_nao_resolver = getField('custoNaoResolver', null);
$solucoes_semelhantes = getField('solucoesSemelhantes', 0);
$solucoes_semelhantes_text = getField('solucoes_semelhantes_text', getField('ondeSolucoes', ''));
$score_tdy = getField('score_tdy', 0.0);
$categoria = getField('categoria', '');
$prioridade = getField('prioridade', '');
$ods = getField('ods', '');
$status_validacao = getField('status_validacao', '');
$urgencia_de_resolução = getField('urgencia', 0);
$recursos_disponiveis = getField('recursos', 0);
$engajamento_equipe = getField('engajamento', 0);
$justificativa = getField('justificativa', getField('porqueAgora', ''));

// Garantir que novos problemas iniciem com status de validação 'em andamento' quando não informado
// Tratar valores vazios e o placeholder '--' como não informados
$status_validacao = is_string($status_validacao) ? trim($status_validacao) : $status_validacao;
if ($status_validacao === null || $status_validacao === '' || $status_validacao === '--') {
    $status_validacao = 'em andamento';
}

// Exigir usuário autenticado: validar que id_usuario existe
if ($id_usuario === null || $id_usuario === '') {
    resposta('erro', 'Usuário não autenticado. Faça login para cadastrar um problema.');
}
if (!is_numeric($id_usuario)) {
    resposta('erro', 'ID de usuário inválido. Faça login novamente.');
}
$id_usuario = intval($id_usuario);
$chk = $conn->prepare("SELECT id_usuario FROM usuarios WHERE id_usuario = ? LIMIT 1");
if (!$chk) {
    resposta('erro', 'Erro ao verificar usuário: ' . $conn->error);
}
$chk->bind_param('i', $id_usuario);
$chk->execute();
$chk->store_result();
if ($chk->num_rows === 0) {
    $chk->close();
    resposta('erro', 'Usuário não encontrado. Faça login novamente.');
}
$chk->close();

// Número estimado de pessoas afetadas (vindo do campo pessoasAfetadas no formulário)
$pessoas_afetadas = getField('pessoasAfetadas', null);
if ($pessoas_afetadas !== null) {
    // normalizar para inteiro quando possível
    $pessoas_afetadas = is_numeric($pessoas_afetadas) ? intval($pessoas_afetadas) : null;
}

// tentativas_anteriores e tentativas_anteriores_text
// permitir que tentativas_anteriores seja NULL quando não informado
$tentativas_anteriores = getField('tentativas_anteriores', null);
$tentativas_anteriores_text = getField('tentativas_anteriores_text', null);
if ($tentativas_anteriores !== null && $tentativas_anteriores !== '') {
    $tentativas_anteriores = is_numeric($tentativas_anteriores) ? intval($tentativas_anteriores) : null;
} else {
    $tentativas_anteriores = null;
}
if ($tentativas_anteriores_text !== null) {
    $tentativas_anteriores_text = trim($tentativas_anteriores_text);
    if ($tentativas_anteriores_text === '') {
        $tentativas_anteriores_text = null;
    }
}

// Validação condicional: somente exigir texto se o indicador for 1
if ($tentativas_anteriores !== null && intval($tentativas_anteriores) === 1 && empty($tentativas_anteriores_text)) {
    resposta('erro', "Por favor, descreva as tentativas anteriores.");
}
// se não for 1, garantir que o texto esteja nulo
if ($tentativas_anteriores === null || intval($tentativas_anteriores) !== 1) {
    $tentativas_anteriores_text = null;
}

// Validação dos campos obrigatórios
if (empty($titulo)) {
    resposta('erro', "O campo 'titulo' é obrigatório.");
}
if (empty($descricao)) {
    resposta('erro', "O campo 'descricao' é obrigatório.");
}

// ...já capturado acima com isset...
// Validação condicional já feita acima

// Salvar problema principal (inclui pessoas_afetadas)
$stmt = $conn->prepare("INSERT INTO problemas (
    id_usuario, titulo, descricao, publico_afetado, localizacao, tempo_existencia, pessoas_afetadas,
    tentativas_anteriores, tentativas_anteriores_text, gravidade_percebida, custo_nao_resolver,
    solucoes_semelhantes, solucoes_semelhantes_text, score_tdy, categoria, prioridade, ods,
    status_validacao, urgencia_de_resolução, recursos_disponiveis, engajamento_equipe, justificativa
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

if (!$stmt) {
    resposta('erro', 'Erro na preparação da query: ' . $conn->error);
}

// Ajuste do bind: incluímos pessoas_afetadas como inteiro (se informado)

// Preparar variáveis para bind (must be variables, não expressões)
$tentativas_anteriores_bind = $tentativas_anteriores;
$tentativas_anteriores_text_bind = ($tentativas_anteriores_text === null ? '' : $tentativas_anteriores_text);

$stmt->bind_param(
    'isssssiisiiisdssssiiis',
    $id_usuario,
    $titulo,
    $descricao,
    $publico_afetado,
    $localizacao,
    $tempo_existencia,
    $pessoas_afetadas,
    $tentativas_anteriores_bind,
    $tentativas_anteriores_text_bind,
    $gravidade_percebida,
    $custo_nao_resolver,
    $solucoes_semelhantes,
    $solucoes_semelhantes_text,
    $score_tdy,
    $categoria,
    $prioridade,
    $ods,
    $status_validacao,
    $urgencia_de_resolução,
    $recursos_disponiveis,
    $engajamento_equipe,
    $justificativa
);

if ($stmt->execute()) {
    $id_problema = $conn->insert_id;

    // Salvar públicos afetados
    $publicos = isset($_POST['publico_afetado']) ? explode(',', $_POST['publico_afetado']) : [];
    $publicos_nao_encontrados = [];
    foreach ($publicos as $nome_publico) {
        $nome_publico = trim($nome_publico);
        $q = $conn->prepare("SELECT id_publico FROM publicos_afetados WHERE LOWER(nome) LIKE CONCAT('%',LOWER(?),'%') LIMIT 1");
        $q->bind_param('s', $nome_publico);
        $q->execute();
        $q->bind_result($id_publico);
        if ($q->fetch()) {
            $q->close();
            $ins = $conn->prepare("INSERT IGNORE INTO problema_publicos (id_problema, id_publico) VALUES (?, ?)");
            $ins->bind_param('ii', $id_problema, $id_publico);
            $ins->execute();
            $ins->close();
        } else {
            $publicos_nao_encontrados[] = $nome_publico;
            $q->close();
        }
    }

    // Salvar tipos de impacto
    // ler via getField para suportar input via JSON raw ou FormData
    $impactos_raw = getField('impactos', '[]');
    $impactos = json_decode($impactos_raw, true);
    if (!is_array($impactos)) {
        $impactos = [];
    }
    $impactos_nao_encontrados = [];
    foreach ($impactos as $nome_impacto) {
        $nome_impacto = trim($nome_impacto);
        if ($nome_impacto === '') continue;
        // tentar encontrar impacto existente por nome (case-insensitive)
        $q = $conn->prepare("SELECT id_impacto FROM tipo_impacto WHERE LOWER(nome) = LOWER(?) LIMIT 1");
        if (!$q) {
            $impactos_nao_encontrados[] = $nome_impacto . ' (erro prepare select: ' . $conn->error . ')';
            continue;
        }
        $q->bind_param('s', $nome_impacto);
        if (!$q->execute()) {
            $impactos_nao_encontrados[] = $nome_impacto . ' (erro execute select: ' . $q->error . ')';
            $q->close();
            continue;
        }
        // garantir que podemos usar num_rows
        $q->store_result();
        if ($q->num_rows > 0) {
            $q->bind_result($id_impacto);
            $q->fetch();
            // encontrado
            $ins = $conn->prepare("INSERT INTO problema_impacto (id_problema, id_impacto) VALUES (?, ?)");
            if (!$ins) {
                $impactos_nao_encontrados[] = $nome_impacto . ' (erro prepare: ' . $conn->error . ')';
            } else {
                $ins->bind_param('ii', $id_problema, $id_impacto);
                if (!$ins->execute()) {
                    $impactos_nao_encontrados[] = $nome_impacto . ' (erro insert: ' . $ins->error . ')';
                }
                $ins->close();
                // adicionar ao array de impactos retornados (impacto existente ligado)
                $impactos_retornar = isset($impactos_retornar) ? $impactos_retornar : [];
                $impactos_retornar[] = ['nome' => $nome_impacto, 'id' => $id_impacto];
            }
            $q->close();
        } else {
            // não encontrado: criar novo tipo_impacto e usar seu id
            $q->close();
            $nome_para_inserir = $nome_impacto;
            $ins_tipo = $conn->prepare("INSERT INTO tipo_impacto (nome) VALUES (?)");
            if (!$ins_tipo) {
                $impactos_nao_encontrados[] = $nome_impacto . ' (erro criar tipo_impacto: ' . $conn->error . ')';
                continue;
            }
            $ins_tipo->bind_param('s', $nome_para_inserir);
            if (!$ins_tipo->execute()) {
                $impactos_nao_encontrados[] = $nome_impacto . ' (erro insert tipo_impacto: ' . $ins_tipo->error . ')';
                $ins_tipo->close();
                continue;
            }
            $novo_id_impacto = $ins_tipo->insert_id;
            $ins_tipo->close();

            $ins_rel = $conn->prepare("INSERT INTO problema_impacto (id_problema, id_impacto) VALUES (?, ?)");
            if (!$ins_rel) {
                $impactos_nao_encontrados[] = $nome_impacto . ' (erro preparar relacionamento: ' . $conn->error . ')';
                continue;
            }
            $ins_rel->bind_param('ii', $id_problema, $novo_id_impacto);
            if (!$ins_rel->execute()) {
                $impactos_nao_encontrados[] = $nome_impacto . ' (erro inserir relacionamento: ' . $ins_rel->error . ')';
            }
            $ins_rel->close();
            // adicionar ao array de impactos para retorno (substituindo pelo novo id)
            $impactos_retornar = isset($impactos_retornar) ? $impactos_retornar : [];
            $impactos_retornar[] = ['nome' => $nome_impacto, 'id' => $novo_id_impacto];
        }
    }

    $data = [
        'id_problema' => $id_problema,
        'id_usuario' => $id_usuario,
        'titulo' => $titulo,
        'descricao' => $descricao,
        'publicos_afetados' => $publicos,
        'publicos_nao_encontrados' => $publicos_nao_encontrados,
    'impactos' => $impactos,
    'impactos_nao_encontrados' => $impactos_nao_encontrados,
    'impactos_inseridos' => isset($impactos_retornar) ? $impactos_retornar : [],
    'pessoas_afetadas' => $pessoas_afetadas,
        'localizacao' => $localizacao,
        'tempo_existencia' => $tempo_existencia,
    // 'pessoas_afetadas' => $pessoas_afetadas, // mantemos novo campo acima
        'tentativas_anteriores' => $tentativas_anteriores,
        'tentativas_anteriores_text' => $tentativas_anteriores_text,
        'gravidade_percebida' => $gravidade_percebida,
        'custo_nao_resolver' => $custo_nao_resolver,
        'solucoes_semelhantes' => $solucoes_semelhantes,
        'solucoes_semelhantes_text' => $solucoes_semelhantes_text,
        'score_tdy' => $score_tdy,
        'categoria' => $categoria,
        'prioridade' => $prioridade,
        'ods' => $ods,
        'status_validacao' => $status_validacao,
        'urgencia_de_resolução' => $urgencia_de_resolução,
        'recursos_disponiveis' => $recursos_disponiveis,
        'engajamento_equipe' => $engajamento_equipe,
        'justificativa' => $justificativa,
        'data_registro' => date('Y-m-d H:i:s')
    ];
    resposta('ok', 'Problema salvo com sucesso', $data);
} else {
    resposta('erro', 'Falha ao salvar no banco: ' . $stmt->error);
}




