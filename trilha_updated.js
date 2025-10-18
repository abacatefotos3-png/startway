// JavaScript para a Trilha Lean Startup atualizada

let userProgress = {
    currentLevel: 3,
    completedLevels: [1, 2],
    totalPoints: 180,
    completedActivities: {
        1: ['Definição do Problema', 'Pesquisa de Mercado Inicial', 'Identificação do Público-Alvo', 'Entrevistas Exploratórias'],
        2: ['Geração de Ideias de Solução', 'Priorização e Seleção de Soluções', 'Desenvolvimento de Hipóteses', 'Prototipagem Conceitual'],
        3: ['Definição do MVP', 'Desenvolvimento do MVP']
    }
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    loadUserProgress();
    renderLevels();
    updateProgressDisplay();
    setupEventListeners();
});

function loadUserProgress() {
    // Carregar progresso do localStorage (se existir)
    const savedProgress = localStorage.getItem('startway_trilha_progress');
    if (savedProgress) {
        userProgress = { ...userProgress, ...JSON.parse(savedProgress) };
    }
}

function saveUserProgress() {
    localStorage.setItem('startway_trilha_progress', JSON.stringify(userProgress));
}

function renderLevels() {
    const container = document.getElementById('levelsContainer');
    const niveis = TrilhaLeanStartup.getNiveis();
    
    container.innerHTML = '';
    
    niveis.forEach((nivel, index) => {
        const isCompleted = userProgress.completedLevels.includes(nivel.id);
        const isCurrent = userProgress.currentLevel === nivel.id;
        const isLocked = nivel.id > userProgress.currentLevel && !isCompleted;
        
        const progressData = TrilhaLeanStartup.calcularProgresso(
            nivel.id, 
            userProgress.completedActivities[nivel.id] || []
        );
        
        const cardClass = isCompleted ? 'completed' : (isCurrent ? 'current' : (isLocked ? 'locked' : ''));
        const checkpointClass = isCompleted ? 'completed' : (isCurrent ? 'current' : 'locked');
        
        const card = document.createElement('div');
        card.className = 'col-md-6 mb-4';
        card.innerHTML = `
            <div class="card level-card ${cardClass}" onclick="openLevelDetails(${nivel.id})">
                <div class="card-body">
                    <div class="checkpoint ${checkpointClass}">
                        ${isCompleted ? '<i class="fas fa-check"></i>' : nivel.id}
                    </div>
                    <h5 class="card-title text-center">${nivel.titulo}</h5>
                    <p class="card-text">${nivel.descricao}</p>
                    
                    <div class="progress level-progress">
                        <div class="progress-bar ${getProgressBarColor(progressData.progresso)}" 
                             style="width: ${progressData.progresso}%"></div>
                    </div>
                    
                    <div class="d-flex justify-content-between align-items-center">
                        <small>${progressData.pontos}/100 pontos</small>
                        <small><i class="fas fa-clock"></i> ${nivel.tempoEstimado}</small>
                    </div>
                    
                    <div class="mt-2">
                        <small class="text-muted">
                            ${userProgress.completedActivities[nivel.id]?.length || 0}/${nivel.atividadesObrigatorias.length + nivel.atividadesOpcionais.length} atividades
                        </small>
                    </div>
                    
                    ${renderLevelBadges(nivel, isCompleted, isCurrent, isLocked)}
                    
                    ${!isLocked ? `
                        <button class="btn btn-sm ${isCurrent ? 'btn-warning' : (isCompleted ? 'btn-success' : 'btn-primary')} mt-2 w-100" 
                                onclick="event.stopPropagation(); ${isCurrent ? 'continueLevel' : (isCompleted ? 'reviewLevel' : 'startLevel')}(${nivel.id})">
                            <i class="fas fa-${isCurrent ? 'play' : (isCompleted ? 'eye' : 'play')}"></i> 
                            ${isCurrent ? 'Continuar' : (isCompleted ? 'Revisar' : 'Iniciar')}
                        </button>
                    ` : `
                        <button class="btn btn-sm btn-secondary mt-2 w-100" disabled>
                            <i class="fas fa-lock"></i> Bloqueado
                        </button>
                    `}
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
}

function renderLevelBadges(nivel, isCompleted, isCurrent, isLocked) {
    let badges = '';
    
    if (isCompleted) {
        badges += '<span class="achievement-badge bg-success text-white">Concluído</span>';
    }
    
    if (isCurrent) {
        badges += '<span class="achievement-badge bg-warning text-dark">Atual</span>';
    }
    
    if (isLocked) {
        badges += '<span class="achievement-badge bg-secondary text-white">Bloqueado</span>';
    }
    
    // Adicionar badges especiais baseados no progresso
    const progressData = TrilhaLeanStartup.calcularProgresso(
        nivel.id, 
        userProgress.completedActivities[nivel.id] || []
    );
    
    if (progressData.progresso >= 50 && !isCompleted) {
        badges += '<span class="achievement-badge bg-info text-white">Em Progresso</span>';
    }
    
    return badges ? `<div class="mt-2">${badges}</div>` : '';
}

function getProgressBarColor(progresso) {
    if (progresso >= 100) return 'bg-success';
    if (progresso >= 80) return 'bg-warning';
    if (progresso >= 50) return 'bg-info';
    return 'bg-primary';
}

function updateProgressDisplay() {
    // Atualizar círculo de progresso
    const totalLevels = 6;
    const completedLevels = userProgress.completedLevels.length;
    const progressPercent = Math.round((completedLevels / totalLevels) * 100);
    
    document.getElementById('progressPercent').textContent = progressPercent + '%';
    document.getElementById('completedLevels').textContent = completedLevels;
    document.getElementById('totalPoints').textContent = userProgress.totalPoints;
    
    // Atualizar nome do nível atual
    const niveis = TrilhaLeanStartup.getNiveis();
    const currentLevel = niveis.find(n => n.id === userProgress.currentLevel);
    if (currentLevel) {
        document.getElementById('currentLevelName').textContent = currentLevel.titulo;
    }
    
    // Atualizar círculo SVG
    const circle = document.getElementById('progressCircle');
    const circumference = 2 * Math.PI * 50; // raio = 50
    const offset = circumference - (progressPercent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

function setupEventListeners() {
    // Event listeners já configurados via onclick nos elementos
}

function showView(viewName) {
    // Ocultar todas as views
    document.getElementById('levelsView').style.display = 'none';
    document.getElementById('activitiesView').style.display = 'none';
    document.getElementById('resourcesView').style.display = 'none';
    
    // Mostrar view selecionada
    document.getElementById(viewName + 'View').style.display = 'block';
    
    // Atualizar botões ativos
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Carregar conteúdo específico da view
    if (viewName === 'activities') {
        loadCurrentActivities();
    }
}

function loadCurrentActivities() {
    const container = document.getElementById('currentActivities');
    const niveis = TrilhaLeanStartup.getNiveis();
    const currentLevel = niveis.find(n => n.id === userProgress.currentLevel);
    
    if (!currentLevel) {
        container.innerHTML = '<p class="text-muted">Nenhum nível ativo no momento.</p>';
        return;
    }
    
    const completedActivities = userProgress.completedActivities[currentLevel.id] || [];
    
    let html = `<h6>Nível ${currentLevel.id}: ${currentLevel.titulo}</h6>`;
    
    // Atividades obrigatórias
    html += '<h6 class="mt-3 text-danger"><i class="fas fa-exclamation-circle"></i> Atividades Obrigatórias</h6>';
    currentLevel.atividadesObrigatorias.forEach(atividade => {
        const isCompleted = completedActivities.includes(atividade.nome);
        html += `
            <div class="activity-item required ${isCompleted ? 'completed' : ''}" 
                 onclick="toggleActivity('${atividade.nome}', ${currentLevel.id})">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${atividade.nome}</strong>
                        ${isCompleted ? '<i class="fas fa-check text-success ms-2"></i>' : ''}
                    </div>
                    <span class="badge bg-danger points-badge">${atividade.pontos} pts</span>
                </div>
            </div>
        `;
    });
    
    // Atividades opcionais
    html += '<h6 class="mt-3 text-info"><i class="fas fa-plus-circle"></i> Atividades Opcionais</h6>';
    currentLevel.atividadesOpcionais.forEach(atividade => {
        const isCompleted = completedActivities.includes(atividade.nome);
        html += `
            <div class="activity-item optional ${isCompleted ? 'completed' : ''}" 
                 onclick="toggleActivity('${atividade.nome}', ${currentLevel.id})">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${atividade.nome}</strong>
                        ${isCompleted ? '<i class="fas fa-check text-success ms-2"></i>' : ''}
                    </div>
                    <span class="badge bg-info points-badge">${atividade.pontos} pts</span>
                </div>
            </div>
        `;
    });
    
    // Progresso do nível
    const progressData = TrilhaLeanStartup.calcularProgresso(currentLevel.id, completedActivities);
    html += `
        <div class="mt-3 p-3 bg-light rounded">
            <div class="d-flex justify-content-between">
                <span>Progresso do Nível:</span>
                <span><strong>${progressData.pontos}/100 pontos</strong></span>
            </div>
            <div class="progress mt-2">
                <div class="progress-bar ${getProgressBarColor(progressData.progresso)}" 
                     style="width: ${progressData.progresso}%"></div>
            </div>
            ${progressData.podeAvancar ? 
                '<div class="mt-2"><span class="badge bg-success">Pode avançar para o próximo nível!</span></div>' : 
                `<div class="mt-2"><span class="badge bg-warning">Necessário ${currentLevel.pontuacaoMinima - progressData.pontos} pontos para avançar</span></div>`
            }
        </div>
    `;
    
    container.innerHTML = html;
}

function toggleActivity(activityName, levelId) {
    if (!userProgress.completedActivities[levelId]) {
        userProgress.completedActivities[levelId] = [];
    }
    
    const activities = userProgress.completedActivities[levelId];
    const index = activities.indexOf(activityName);
    
    if (index > -1) {
        // Remover atividade
        activities.splice(index, 1);
        
        // Recalcular pontos
        const niveis = TrilhaLeanStartup.getNiveis();
        const nivel = niveis.find(n => n.id === levelId);
        const atividade = [...nivel.atividadesObrigatorias, ...nivel.atividadesOpcionais]
            .find(a => a.nome === activityName);
        
        if (atividade) {
            userProgress.totalPoints -= atividade.pontos;
        }
    } else {
        // Adicionar atividade
        activities.push(activityName);
        
        // Recalcular pontos
        const niveis = TrilhaLeanStartup.getNiveis();
        const nivel = niveis.find(n => n.id === levelId);
        const atividade = [...nivel.atividadesObrigatorias, ...nivel.atividadesOpcionais]
            .find(a => a.nome === activityName);
        
        if (atividade) {
            userProgress.totalPoints += atividade.pontos;
        }
    }
    
    // Verificar se pode avançar de nível
    checkLevelCompletion(levelId);
    
    // Salvar progresso
    saveUserProgress();
    
    // Atualizar displays
    updateProgressDisplay();
    loadCurrentActivities();
    renderLevels();
}

function checkLevelCompletion(levelId) {
    const progressData = TrilhaLeanStartup.calcularProgresso(
        levelId, 
        userProgress.completedActivities[levelId] || []
    );
    
    if (progressData.podeAvancar && !userProgress.completedLevels.includes(levelId)) {
        // Marcar nível como concluído
        userProgress.completedLevels.push(levelId);
        
        // Avançar para próximo nível se não for o último
        if (levelId < 6) {
            userProgress.currentLevel = levelId + 1;
        }
        
        // Mostrar notificação de conquista
        showAchievementNotification(levelId);
    }
}

function showAchievementNotification(levelId) {
    const niveis = TrilhaLeanStartup.getNiveis();
    const nivel = niveis.find(n => n.id === levelId);
    
    // Criar notificação
    const notification = document.createElement('div');
    notification.className = 'alert alert-success alert-dismissible fade show';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    notification.innerHTML = `
        <h6><i class="fas fa-trophy text-warning"></i> Nível Concluído!</h6>
        <p class="mb-0">Parabéns! Você completou o nível "${nivel.titulo}"</p>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function openLevelDetails(levelId) {
    const niveis = TrilhaLeanStartup.getNiveis();
    const nivel = niveis.find(n => n.id === levelId);
    
    if (!nivel) return;
    
    const modal = new bootstrap.Modal(document.getElementById('levelModal'));
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const startBtn = document.getElementById('startLevelBtn');
    
    modalTitle.textContent = `Nível ${nivel.id}: ${nivel.titulo}`;
    
    const isCompleted = userProgress.completedLevels.includes(nivel.id);
    const isCurrent = userProgress.currentLevel === nivel.id;
    const isLocked = nivel.id > userProgress.currentLevel && !isCompleted;
    
    const progressData = TrilhaLeanStartup.calcularProgresso(
        nivel.id, 
        userProgress.completedActivities[nivel.id] || []
    );
    
    let modalContent = `
        <div class="mb-3">
            <h6>Descrição</h6>
            <p>${nivel.descricao}</p>
        </div>
        
        <div class="row mb-3">
            <div class="col-md-6">
                <h6>Tempo Estimado</h6>
                <p><i class="fas fa-clock"></i> ${nivel.tempoEstimado}</p>
            </div>
            <div class="col-md-6">
                <h6>Pontuação Mínima</h6>
                <p><i class="fas fa-star"></i> ${nivel.pontuacaoMinima} pontos</p>
            </div>
        </div>
        
        <div class="mb-3">
            <h6>Progresso Atual</h6>
            <div class="progress">
                <div class="progress-bar ${getProgressBarColor(progressData.progresso)}" 
                     style="width: ${progressData.progresso}%"></div>
            </div>
            <small>${progressData.pontos}/100 pontos (${progressData.progresso}%)</small>
        </div>
        
        <div class="mb-3">
            <h6>Atividades Obrigatórias</h6>
            <ul class="list-group list-group-flush">
    `;
    
    nivel.atividadesObrigatorias.forEach(atividade => {
        const isCompleted = userProgress.completedActivities[nivel.id]?.includes(atividade.nome);
        modalContent += `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                ${atividade.nome}
                <div>
                    <span class="badge bg-danger me-2">${atividade.pontos} pts</span>
                    ${isCompleted ? '<i class="fas fa-check text-success"></i>' : '<i class="fas fa-circle text-muted"></i>'}
                </div>
            </li>
        `;
    });
    
    modalContent += `
            </ul>
        </div>
        
        <div class="mb-3">
            <h6>Atividades Opcionais</h6>
            <ul class="list-group list-group-flush">
    `;
    
    nivel.atividadesOpcionais.forEach(atividade => {
        const isCompleted = userProgress.completedActivities[nivel.id]?.includes(atividade.nome);
        modalContent += `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                ${atividade.nome}
                <div>
                    <span class="badge bg-info me-2">${atividade.pontos} pts</span>
                    ${isCompleted ? '<i class="fas fa-check text-success"></i>' : '<i class="fas fa-circle text-muted"></i>'}
                </div>
            </li>
        `;
    });
    
    modalContent += '</ul></div>';
    
    modalBody.innerHTML = modalContent;
    
    // Configurar botão de ação
    if (isLocked) {
        startBtn.style.display = 'none';
    } else {
        startBtn.style.display = 'block';
        startBtn.textContent = isCurrent ? 'Continuar Nível' : (isCompleted ? 'Revisar Nível' : 'Iniciar Nível');
        startBtn.onclick = () => {
            modal.hide();
            if (isCurrent) {
                continueLevel(levelId);
            } else if (isCompleted) {
                reviewLevel(levelId);
            } else {
                startLevel(levelId);
            }
        };
    }
    
    modal.show();
}

function startLevel(levelId) {
    userProgress.currentLevel = levelId;
    saveUserProgress();
    updateProgressDisplay();
    renderLevels();
    
    // Ir para view de atividades
    showView('activities');
    
    // Mostrar notificação
    alert(`Nível ${levelId} iniciado! Comece completando as atividades obrigatórias.`);
}

function continueLevel(levelId) {
    // Ir para view de atividades
    showView('activities');
}

function reviewLevel(levelId) {
    // Ir para view de atividades para revisar
    showView('activities');
}

