// JavaScript atualizado para o formulário com integração TDY-DOR, IA e Justificativa

let currentStep = 1;
let diagnosticoResultado = null;
let justificativaResultado = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
});

function initializeForm() {
    // Configurar sliders com valores dinâmicos
    setupSliders();
    
    // Configurar campos condicionais
    setupConditionalFields();
    
    // Configurar gravação de áudio (simulado)
    setupAudioRecording();
}

function setupSliders() {
    // Slider de gravidade
    const gravidadeSlider = document.getElementById('gravidade');
    const gravidadeValue = document.getElementById('gravidadeValue');
    
    gravidadeSlider.addEventListener('input', function() {
        gravidadeValue.textContent = this.value;
    });
    
    // Slider de custo de inação
    const custoSlider = document.getElementById('custoInacao');
    const custoValue = document.getElementById('custoInacaoValue');
    
    custoSlider.addEventListener('input', function() {
        custoValue.textContent = this.value;
    });
    
    // Sliders da justificativa
    const urgenciaSlider = document.getElementById('urgencia');
    const urgenciaValue = document.getElementById('urgenciaValue');
    
    if (urgenciaSlider) {
        urgenciaSlider.addEventListener('input', function() {
            urgenciaValue.textContent = this.value;
            updateJustificativaPreview();
        });
    }
    
    const recursosSlider = document.getElementById('recursos');
    const recursosValue = document.getElementById('recursosValue');
    
    if (recursosSlider) {
        recursosSlider.addEventListener('input', function() {
            recursosValue.textContent = this.value;
            updateJustificativaPreview();
        });
    }
    
    const engajamentoSlider = document.getElementById('engajamento');
    const engajamentoValue = document.getElementById('engajamentoValue');
    
    if (engajamentoSlider) {
        engajamentoSlider.addEventListener('input', function() {
            engajamentoValue.textContent = this.value;
            updateJustificativaPreview();
        });
    }
}

function setupConditionalFields() {
    // Habilitar/desabilitar campo de tentativas anteriores
    const tentativasSim = document.getElementById('tentativasSim');
    const tentativasNao = document.getElementById('tentativasNao');
    const descricaoTentativas = document.getElementById('descricaoTentativas');
    const textareaTentativas = descricaoTentativas.querySelector('textarea[name="tentativas_anteriores_text"]');

    if (tentativasSim) {
        tentativasSim.addEventListener('change', function() {
            if (this.checked) {
                textareaTentativas.disabled = false;
            }
        });
    }

    if (tentativasNao) {
        tentativasNao.addEventListener('change', function() {
            if (this.checked) {
                textareaTentativas.disabled = true;
                textareaTentativas.value = '';
            }
        });
    }
    
    // Mostrar/ocultar campo de soluções semelhantes
    const solucoesSim = document.getElementById('solucoesSim');
    const solucoesNao = document.getElementById('solucoesNao');
    const ondeSolucoes = document.getElementById('ondeSolucoes');
    
    if (solucoesSim) {
        solucoesSim.addEventListener('change', function() {
            if (this.checked) {
                ondeSolucoes.style.display = 'block';
            }
        });
    }
    
    if (solucoesNao) {
        solucoesNao.addEventListener('change', function() {
            if (this.checked) {
                ondeSolucoes.style.display = 'none';
            }
        });
    }
}

function setupAudioRecording() {
    // Simulação de gravação de áudio
    const recordBtn = document.getElementById('recordBtn');
    const stopBtn = document.getElementById('stopBtn');
    const transcribeBtn = document.getElementById('transcribeBtn');
    const audioPlayback = document.getElementById('audioPlayback');
    
    let isRecording = false;
    
    if (recordBtn) {
        recordBtn.addEventListener('click', function() {
            if (!isRecording) {
                startRecording();
            }
        });
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            if (isRecording) {
                stopRecording();
            }
        });
    }
    
    if (transcribeBtn) {
        transcribeBtn.addEventListener('click', function() {
            transcribeAudio();
        });
    }
    
    function startRecording() {
        isRecording = true;
        recordBtn.disabled = true;
        stopBtn.disabled = false;
        recordBtn.innerHTML = '<i class="fas fa-circle text-danger"></i> Gravando...';
        
        // Simular gravação por 3 segundos
        setTimeout(() => {
            if (isRecording) {
                stopRecording();
            }
        }, 3000);
    }
    
    function stopRecording() {
        isRecording = false;
        recordBtn.disabled = false;
        stopBtn.disabled = true;
        transcribeBtn.disabled = false;
        recordBtn.innerHTML = '<i class="fas fa-microphone"></i> Gravar Áudio';
        
        // Mostrar player de áudio simulado
        audioPlayback.style.display = 'block';
        audioPlayback.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT';
    }
    
    function transcribeAudio() {
        transcribeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transcrevendo...';
        transcribeBtn.disabled = true;
        
        // Simular transcrição
        setTimeout(() => {
            const descricaoField = document.getElementById('descricao');
            const transcricaoSimulada = 'Problema de falta de água potável na comunidade rural, afetando aproximadamente 500 famílias. O problema existe há mais de 3 anos e causa impactos na saúde e qualidade de vida dos moradores.';
            
            if (descricaoField.value.trim() === '') {
                descricaoField.value = transcricaoSimulada;
            } else {
                descricaoField.value += ' ' + transcricaoSimulada;
            }
            
            transcribeBtn.innerHTML = '<i class="fas fa-check"></i> Transcrito';
            
            // Resetar botão após 2 segundos
            setTimeout(() => {
                transcribeBtn.innerHTML = '<i class="fas fa-file-text"></i> Transcrever';
                transcribeBtn.disabled = false;
            }, 2000);
        }, 2000);
    }
}

function setupEventListeners() {
    // Event listeners já configurados em outras funções
}

function nextStep(step) {
    if (step === 2) {
        // Validar etapa 1 antes de prosseguir
        if (!validateStep1()) {
            return;
        }
        
        // Executar diagnóstico por IA
        executeAIDiagnostic();
    } else if (step === 3) {
        // Ir para etapa 3 (justificativa)
        showStep(3);
    }
}

function previousStep(step) {
    showStep(step);
}

function validateStep1() {
    const titulo = document.getElementById('titulo').value.trim();
    const descricao = document.getElementById('descricao').value.trim();
    const pessoasAfetadas = document.getElementById('pessoasAfetadas').value;
    
    if (!titulo) {
        alert('Por favor, preencha o título do problema.');
        return false;
    }
    
    if (!descricao) {
        alert('Por favor, preencha a descrição do problema.');
        return false;
    }
    
    if (!pessoasAfetadas || pessoasAfetadas < 1) {
        alert('Por favor, informe o número de pessoas afetadas.');
        return false;
    }
    
    return true;
}

function showStep(step) {
    // Ocultar todas as etapas
    document.querySelectorAll('.form-step').forEach(el => {
        el.classList.remove('active');
    });
    
    // Atualizar indicadores de etapa
    document.querySelectorAll('.step').forEach((el, index) => {
        el.classList.remove('active', 'completed');
        if (index + 1 < step) {
            el.classList.add('completed');
        } else if (index + 1 === step) {
            el.classList.add('active');
        }
    });
    
    // Mostrar etapa atual
    document.getElementById(`etapa${step}`).classList.add('active');
    currentStep = step;
}

function executeAIDiagnostic() {
    showStep(2);
    
    // Mostrar progresso da IA
    const aiProcessing = document.getElementById('aiProcessing');
    const aiAnalysis = document.getElementById('aiAnalysis');
    const progressBar = document.getElementById('aiProgress');
    
    aiProcessing.style.display = 'block';
    aiAnalysis.style.display = 'none';
    
    // Simular progresso
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 10;
        progressBar.style.width = progress + '%';
        
        if (progress >= 100) {
            clearInterval(progressInterval);
            
            // Executar diagnóstico real
            setTimeout(() => {
                performDiagnostic();
            }, 500);
        }
    }, 200);
}

function performDiagnostic() {
    // Coletar dados da etapa 1
    const dadosTriagem = {
        titulo: document.getElementById('titulo').value,
        descricaoProblema: document.getElementById('descricao').value,
        pessoasAfetadas: parseInt(document.getElementById('pessoasAfetadas').value),
        gravidade: parseInt(document.getElementById('gravidade').value),
        custoInacao: parseInt(document.getElementById('custoInacao').value),
        localizacao: document.getElementById('localizacao').value,
        publico: Array.from(document.getElementById('publico').selectedOptions).map(opt => opt.value),
        tempoExistencia: document.getElementById('tempoExistencia').value
    };
    
    // Executar diagnóstico usando a classe IADiagnostic
    IADiagnostic.executarDiagnostico(dadosTriagem).then(resultado => {
        diagnosticoResultado = resultado;
        displayDiagnosticResults(resultado);
    });
}

function displayDiagnosticResults(resultado) {
    // Ocultar loading e mostrar resultados
    document.getElementById('aiProcessing').style.display = 'none';
    document.getElementById('aiAnalysis').style.display = 'block';
    
    // Atualizar score TDY-DOR
    document.getElementById('scoreTotal').textContent = resultado.scoreTDY.toFixed(1);
    document.getElementById('scorePessoas').textContent = resultado.breakdownScore.contribuicoes.pessoasAfetadas.toFixed(1);
    document.getElementById('scoreImpacto').textContent = (resultado.breakdownScore.contribuicoes.gravidade + resultado.breakdownScore.contribuicoes.custoInacao).toFixed(1);
    
    // Breakdown detalhado
    document.getElementById('contribuicaoPessoas').textContent = resultado.breakdownScore.contribuicoes.pessoasAfetadas.toFixed(1);
    document.getElementById('contribuicaoGravidade').textContent = resultado.breakdownScore.contribuicoes.gravidade.toFixed(1);
    document.getElementById('contribuicaoCusto').textContent = resultado.breakdownScore.contribuicoes.custoInacao.toFixed(1);
    
    // Categoria e prioridade
    document.getElementById('categoria').textContent = resultado.categoria;
    document.getElementById('categoria').className = `badge ${getCategoryColor(resultado.categoria)}`;
    
    const prioridade = getPriorityFromScore(resultado.scoreTDY);
    document.getElementById('prioridade').textContent = prioridade;
    document.getElementById('prioridade').className = `badge ${getPriorityColor(prioridade)}`;
    
    // ODS relacionados
    const odsContainer = document.getElementById('odsContainer');
    odsContainer.innerHTML = '';
    resultado.odsRelacionados.forEach(ods => {
        const badge = document.createElement('span');
        badge.className = 'badge bg-success ods-badge';
        badge.textContent = ods;
        odsContainer.appendChild(badge);
    });
    
    // Sugestões de validação
    const suggestionsList = document.getElementById('validationSuggestions');
    suggestionsList.innerHTML = '';
    resultado.acoesValidacao.forEach(acao => {
        const li = document.createElement('li');
        li.textContent = acao;
        suggestionsList.appendChild(li);
    });
    
    // Habilitar próxima etapa
    document.getElementById('nextToStep3').disabled = false;
}

function getCategoryColor(categoria) {
    const colors = {
        'Crítico': 'bg-danger',
        'Alto': 'bg-warning',
        'Médio': 'bg-primary',
        'Baixo': 'bg-secondary'
    };
    return colors[categoria] || 'bg-primary';
}

function getPriorityFromScore(score) {
    if (score >= 80) return 'Muito Alta';
    if (score >= 60) return 'Alta';
    if (score >= 40) return 'Média';
    if (score >= 20) return 'Baixa';
    return 'Muito Baixa';
}

function getPriorityColor(prioridade) {
    const colors = {
        'Muito Alta': 'bg-danger',
        'Alta': 'bg-warning',
        'Média': 'bg-primary',
        'Baixa': 'bg-info',
        'Muito Baixa': 'bg-secondary'
    };
    return colors[prioridade] || 'bg-primary';
}

function updateJustificativaPreview() {
    if (currentStep !== 3 || !diagnosticoResultado) return;
    
    const urgencia = parseInt(document.getElementById('urgencia').value);
    const recursos = parseInt(document.getElementById('recursos').value);
    const engajamento = parseInt(document.getElementById('engajamento').value);
    
    const respostasJustificativa = { urgencia, recursos, engajamento };
    
    // Calcular justificativa em tempo real
    const resultado = JustificativaTDY.executarJustificativa(
        diagnosticoResultado.scoreTDY,
        respostasJustificativa
    );
    
    // Atualizar preview (se houver elementos para isso)
    // Pode ser implementado para mostrar preview em tempo real
}

function submitForm() {
    if (!diagnosticoResultado) {
        alert('Erro: Diagnóstico não foi executado.');
        return;
    }
    
    // Coletar dados da justificativa
    const urgencia = parseInt(document.getElementById('urgencia').value);
    const recursos = parseInt(document.getElementById('recursos').value);
    const engajamento = parseInt(document.getElementById('engajamento').value);
    const porqueAgora = document.getElementById('porqueAgora').value;
    
    const respostasJustificativa = { urgencia, recursos, engajamento };
    
    // Executar justificativa TDY
    justificativaResultado = JustificativaTDY.executarJustificativa(
        diagnosticoResultado.scoreTDY,
        respostasJustificativa
    );
    
    // Mostrar resultados finais
    displayFinalResults();
    
    // Salvar dados (simulado)
    saveFormData();
}

function displayFinalResults() {
    const finalValidation = document.getElementById('finalValidation');
    
    document.getElementById('scoreInicial').textContent = justificativaResultado.scoreInicial.toFixed(1);
    document.getElementById('scoreAjustado').textContent = justificativaResultado.scoreAjustado.toFixed(1);
    
    const statusBadge = document.getElementById('statusFinal');
    statusBadge.textContent = justificativaResultado.statusFinal;
    statusBadge.className = `badge ${getStatusColor(justificativaResultado.statusFinal)}`;
    
    // Próximos passos
    const proximosPassosList = document.getElementById('proximosPassos');
    proximosPassosList.innerHTML = '';
    justificativaResultado.proximosPassos.forEach(passo => {
        const li = document.createElement('li');
        li.textContent = passo;
        proximosPassosList.appendChild(li);
    });
    
    finalValidation.style.display = 'block';
}

function getStatusColor(status) {
    const colors = {
        'Aprovado': 'bg-success',
        'Mais Dados': 'bg-warning',
        'Backlog': 'bg-secondary'
    };
    return colors[status] || 'bg-primary';
}

function saveFormData() {
    // Compilar todos os dados
    const formData = {
        timestamp: new Date().toISOString(),
        dadosTriagem: {
            titulo: document.getElementById('titulo').value,
            descricao: document.getElementById('descricao').value,
            pessoasAfetadas: parseInt(document.getElementById('pessoasAfetadas').value),
            gravidade: parseInt(document.getElementById('gravidade').value),
            custoInacao: parseInt(document.getElementById('custoInacao').value),
            localizacao: document.getElementById('localizacao').value
        },
        diagnostico: diagnosticoResultado,
        justificativa: justificativaResultado
    };
    
    // Salvar no localStorage (em produção seria enviado para API)
    const problemasSalvos = JSON.parse(localStorage.getItem('startway_problemas') || '[]');
    problemasSalvos.push(formData);
    localStorage.setItem('startway_problemas', JSON.stringify(problemasSalvos));
    
    // Mostrar mensagem de sucesso
    setTimeout(() => {
        alert('Problema validado e salvo com sucesso!');
        
        // Perguntar se quer ir para trilha ou dashboard
        if (justificativaResultado.statusFinal === 'Aprovado') {
            const goToTrilha = confirm('Problema aprovado! Deseja iniciar a trilha Lean Startup?');
            if (goToTrilha) {
                window.location.href = 'trilha_updated.html';
            } else {
                window.location.href = 'dashboard_updated.html';
            }
        } else {
            window.location.href = 'dashboard_updated.html';
        }
    }, 1000);
}

