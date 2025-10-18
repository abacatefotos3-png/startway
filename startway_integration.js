// Integração das funcionalidades TDY-DOR, IA e Trilha Lean Startup
// Para a plataforma Startway

// Configurações da API
const API_CONFIG = {
    uclassify: {
        baseUrl: 'https://api.uclassify.com/v1',
        // Nota: Em produção, a chave da API deve estar no backend
    }
};

// Classe para cálculo TDY-DOR
class TDYDORCalculator {
    static calculate(pessoasAfetadas, gravidade, custoInacao) {
        // Normalização de Pessoas Afetadas (escala 0-100, máximo 1000 pessoas)
        const pessoasAfetadasNormalizado = Math.min((pessoasAfetadas / 1000) * 100, 100);
        
        // Fórmula: Score = ((Pessoas_Afetadas_normalizado * 40) + (Gravidade * 3.5) + (Custo_Inacao * 2.5))
        const scoreBruto = (pessoasAfetadasNormalizado * 40) + (gravidade * 3.5) + (custoInacao * 2.5);
        
        // Ajustar para escala 0-100
        // Score máximo possível: (100 * 40) + (10 * 3.5) + (10 * 2.5) = 4060
        const scoreFinal = (scoreBruto / 4060) * 100;
        
        const breakdown = {
            pessoasAfetadasNormalizado: pessoasAfetadasNormalizado,
            gravidade: gravidade,
            custoInacao: custoInacao,
            contribuicaoPessoas: pessoasAfetadasNormalizado * 40,
            contribuicaoGravidade: gravidade * 3.5,
            contribuicaoCustoInacao: custoInacao * 2.5
        };
        
        return {
            scoreFinal: Math.round(scoreFinal * 100) / 100,
            breakdown: breakdown
        };
    }
}
 function normalize(text) {
    return text
        .normalize("NFD") // separa letras de acentos
        .replace(/[\u0300-\u036f]/g, "") // remove acentos
        .toLowerCase(); // tudo minúsculo
 }
// Classe para diagnóstico por IA
class IADiagnostic {
     static mapearODS(descricaoProblema) {
        const odsMap = {
            "ODS 1 - Erradicação da Pobreza": ["pobreza", "pobrezas", "desigualdade", "desigualdades", "vulneravel", "vulneraveis", "fome", "fomes", "miseria", "miserias"],
            "ODS 2 - Fome Zero e Agricultura Sustentável": ["fome", "fomes", "alimentacao", "alimentacoes", "agricultura", "agriculturas", "nutricao", "nutricoes", "colheita", "colheitas"],
            "ODS 3 - Saúde e Bem-estar": ["saude", "saudes", "hospital", "hospitais", "medico", "medicos", "doenca", "doencas", "vacina", "vacinas", "bem-estar", "bens-estar"],
            "ODS 4 - Educação de Qualidade": ["educacao", "educacoes", "escola", "escolas", "ensino", "ensinos", "professor", "professores", "aluno", "alunos", "aprendizado", "aprendizados"],
            "ODS 5 - Igualdade de Gênero": ["mulher", "mulheres", "genero", "generos", "igualdade", "igualdades", "feminino", "femininos", "discriminacao", "discriminacoes"],
            "ODS 6 - Água Potável e Saneamento": ["agua", "aguas", "saneamento", "saneamentos", "esgoto", "esgotos", "potavel", "potaveis", "hidratacao", "hidratacoes"],
            "ODS 7 - Energia Acessível e Limpa": ["energia", "energias", "solar", "solares", "renovavel", "renovaveis", "eletrica", "eletricas", "sustentavel", "sustentaveis"],
            "ODS 8 - Trabalho Decente e Crescimento Econômico": ["emprego", "empregos", "trabalho", "trabalhos", "economia", "economias", "negocio", "negocios", "mercado", "mercados"],
            "ODS 9 - Indústria, Inovação e Infraestrutura": ["tecnologia", "tecnologias", "inovacao", "inovacoes", "industria", "industrias", "infraestrutura", "infraestruturas", "digital", "digitais", "internet", "internets"],
            "ODS 10 - Redução das Desigualdades": ["inclusao", "inclusoes", "desigualdade", "desigualdades", "acessibilidade", "acessibilidades", "equidade", "equidades"],
            "ODS 11 - Cidades e Comunidades Sustentáveis": ["cidade", "cidades", "comunidade", "comunidades", "urbanizacao", "urbanizacoes", "transporte", "transportes", "moradia", "moradias"],
            "ODS 12 - Consumo e Produção Responsáveis": ["reciclagem", "reciclagens", "producao", "producoes", "consumo", "consumos", "descarte", "descartes", "residuos", "residuo"],
            "ODS 13 - Ação Contra a Mudança Global do Clima": ["clima", "climas", "aquecimento", "aquecimentos", "poluicao", "poluicoes", "carbono", "carbonos", "meio ambiente", "meios ambientes"],
            "ODS 14 - Vida na Água": ["oceano", "oceanos", "mar", "mares", "rio", "rios", "peixe", "peixes", "poluicao marinha", "poluicoes marinhas"],
            "ODS 15 - Vida Terrestre": ["floresta", "florestas", "terra", "terras", "biodiversidade", "biodiversidades", "animais", "animal", "plantas", "planta", "desmatamento", "desmatamentos"],
            "ODS 16 - Paz, Justiça e Instituições Eficazes": ["violencia", "violencias", "justica", "justicas", "corrupcao", "corrupcoes", "paz", "pazes", "seguranca", "segurancas"],
            "ODS 17 - Parcerias e Meios de Implementação": ["parceria", "parcerias", "cooperacao", "cooperacoes", "investimento", "investimentos", "alianca", "aliancas", "global", "globais"]
        };

        const problemaLower = normalize(descricaoProblema);
        const odsIdentificados = [];

        // Verificar palavras-chave normalizadas no texto
        for (const [ods, keywords] of Object.entries(odsMap)) {
            for (const keyword of keywords) {
                if (problemaLower.includes(normalize(keyword))) {
                    if (!odsIdentificados.includes(ods)) {
                        odsIdentificados.push(ods);
                    }
                }
            }
        }

        // Caso não encontre nenhuma ODS
        if (odsIdentificados.length === 0) {
            return ["Não foi possível categorizar"];
        }

        // Retornar até 3 ODS mais relevantes
        return odsIdentificados.slice(0, 3);
    }
    
    static gerarCategoria(gravidade, custoInacao) {
        const mediaImpacto = (gravidade + custoInacao) / 2;
        
        if (mediaImpacto >= 8) {
            return "Crítico";
        } else if (mediaImpacto >= 6) {
            return "Alto";
        } else if (mediaImpacto >= 4) {
            return "Médio";
        } else {
            return "Baixo";
        }
    }
    
    static gerarAcoesValidacao(categoria) {
        const acoesPorCategoria = {
            "Crítico": [
                "Validar impacto imediato com dados quantitativos",
                "Confirmar número exato de pessoas afetadas",
                "Avaliar custos de inação urgentes",
                "Buscar soluções emergenciais existentes"
            ],
            "Alto": [
                "Verificar dados de gravidade com especialistas",
                "Confirmar recursos necessários para solução",
                "Avaliar timeline realista de resolução",
                "Mapear stakeholders-chave"
            ],
            "Médio": [
                "Coletar mais dados sobre o problema",
                "Validar com stakeholders afetados",
                "Definir prioridade em relação a outros problemas",
                "Pesquisar soluções similares"
            ],
            "Baixo": [
                "Documentar problema para monitoramento",
                "Avaliar se é realmente um problema prioritário",
                "Considerar agrupamento com problemas similares",
                "Definir critérios para reavaliação futura"
            ]
        };
        
        return acoesPorCategoria[categoria] || acoesPorCategoria["Médio"];
    }
    
    static async executarDiagnostico(dadosTriagem) {
        const {
            descricaoProblema,
            pessoasAfetadas,
            gravidade,
            custoInacao
        } = dadosTriagem;
        
        // Calcular score TDY-DOR
        const resultadoTDY = TDYDORCalculator.calculate(pessoasAfetadas, gravidade, custoInacao);
        
        // Mapear ODS relacionados
        const odsRelacionados = this.mapearODS(descricaoProblema);
        
        // Gerar categoria
        const categoria = this.gerarCategoria(gravidade, custoInacao);
        
        // Gerar ações de validação
        const acoesValidacao = this.gerarAcoesValidacao(categoria);
        
        return {
            scoreTDY: resultadoTDY.scoreFinal,
            breakdownScore: {
                pessoasAfetadasPeso: 40,
                gravidadePeso: 35,
                custoInacaoPeso: 25,
                contribuicoes: {
                    pessoasAfetadas: Math.round(resultadoTDY.breakdown.contribuicaoPessoas * 100) / 100,
                    gravidade: Math.round(resultadoTDY.breakdown.contribuicaoGravidade * 100) / 100,
                    custoInacao: Math.round(resultadoTDY.breakdown.contribuicaoCustoInacao * 100) / 100
                }
            },
            categoria: categoria,
            odsRelacionados: odsRelacionados,
            acoesValidacao: acoesValidacao,
            dadosEntrada: dadosTriagem
        };
    }
}

// Classe para justificativa TDY
class JustificativaTDY {
    static executarJustificativa(scoreInicial, respostasJustificativa) {
        const { urgencia, recursos, engajamento } = respostasJustificativa;
        
        // Calcular fator de ajuste
        const fatorAjuste = (urgencia * 0.4 + recursos * 0.35 + engajamento * 0.25) / 10;
        
        // Aplicar ajuste ao score inicial
        const scoreAjustado = scoreInicial * fatorAjuste;
        
        // Definir status baseado no score ajustado
        let status, proximosPassos;
        
        if (scoreAjustado >= 70) {
            status = "Aprovado";
            proximosPassos = [
                "Iniciar trilha Lean Startup",
                "Formar equipe de projeto",
                "Definir cronograma de execução"
            ];
        } else if (scoreAjustado >= 50) {
            status = "Mais Dados";
            proximosPassos = [
                "Coletar informações adicionais",
                "Validar dados com stakeholders",
                "Reavaliar em 30 dias"
            ];
        } else {
            status = "Backlog";
            proximosPassos = [
                "Manter no backlog de problemas",
                "Reavaliar quando recursos estiverem disponíveis",
                "Monitorar evolução do problema"
            ];
        }
        
        return {
            scoreInicial: scoreInicial,
            scoreAjustado: Math.round(scoreAjustado * 100) / 100,
            fatorAjuste: Math.round(fatorAjuste * 100) / 100,
            criteriosJustificativa: {
                urgencia: {
                    valor: urgencia,
                    peso: 40,
                    contribuicao: Math.round(urgencia * 0.4 * 100) / 100
                },
                recursos: {
                    valor: recursos,
                    peso: 35,
                    contribuicao: Math.round(recursos * 0.35 * 100) / 100
                },
                engajamento: {
                    valor: engajamento,
                    peso: 25,
                    contribuicao: Math.round(engajamento * 0.25 * 100) / 100
                }
            },
            statusFinal: status,
            proximosPassos: proximosPassos
        };
    }
}

// Classe para trilha Lean Startup
class TrilhaLeanStartup {
    static getNiveis() {
        return [
            {
                id: 1,
                titulo: "Identificação do Problema",
                descricao: "Identificar e validar um problema real que afeta um grupo específico de pessoas",
                atividadesObrigatorias: [
                    { nome: "Definição do Problema", pontos: 20 },
                    { nome: "Pesquisa de Mercado Inicial", pontos: 25 },
                    { nome: "Identificação do Público-Alvo", pontos: 25 }
                ],
                atividadesOpcionais: [
                    { nome: "Entrevistas Exploratórias", pontos: 15 },
                    { nome: "Análise de Dados Secundários", pontos: 15 }
                ],
                tempoEstimado: "2-3 semanas",
                pontuacaoMinima: 80
            },
            {
                id: 2,
                titulo: "Hipóteses de Solução",
                descricao: "Desenvolver e validar hipóteses sobre possíveis soluções para o problema identificado",
                atividadesObrigatorias: [
                    { nome: "Geração de Ideias de Solução", pontos: 20 },
                    { nome: "Priorização e Seleção de Soluções", pontos: 25 },
                    { nome: "Desenvolvimento de Hipóteses", pontos: 25 }
                ],
                atividadesOpcionais: [
                    { nome: "Prototipagem Conceitual", pontos: 15 },
                    { nome: "Validação Inicial com Stakeholders", pontos: 15 }
                ],
                tempoEstimado: "2-3 semanas",
                pontuacaoMinima: 80
            },
            {
                id: 3,
                titulo: "MVP (Produto Mínimo Viável)",
                descricao: "Desenvolver e lançar um produto mínimo viável para testar as hipóteses principais",
                atividadesObrigatorias: [
                    { nome: "Definição do MVP", pontos: 20 },
                    { nome: "Desenvolvimento do MVP", pontos: 30 },
                    { nome: "Estratégia de Lançamento", pontos: 20 }
                ],
                atividadesOpcionais: [
                    { nome: "Testes de Usabilidade", pontos: 15 },
                    { nome: "Análise de Viabilidade Financeira", pontos: 15 }
                ],
                tempoEstimado: "4-6 semanas",
                pontuacaoMinima: 80
            },
            {
                id: 4,
                titulo: "Teste e Validação",
                descricao: "Coletar e analisar dados reais de uso do MVP para validar ou refutar hipóteses",
                atividadesObrigatorias: [
                    { nome: "Coleta de Dados de Uso", pontos: 25 },
                    { nome: "Feedback Qualitativo dos Usuários", pontos: 25 },
                    { nome: "Análise e Interpretação dos Resultados", pontos: 20 }
                ],
                atividadesOpcionais: [
                    { nome: "Testes A/B e Experimentação", pontos: 15 },
                    { nome: "Análise de Cohort e Retenção", pontos: 15 }
                ],
                tempoEstimado: "3-4 semanas",
                pontuacaoMinima: 80
            },
            {
                id: 5,
                titulo: "Pivotar ou Perseverar",
                descricao: "Tomar decisões estratégicas fundamentadas sobre o futuro do produto",
                atividadesObrigatorias: [
                    { nome: "Avaliação Crítica dos Resultados", pontos: 25 },
                    { nome: "Análise de Opções Estratégicas", pontos: 25 },
                    { nome: "Tomada de Decisão e Planejamento", pontos: 20 }
                ],
                atividadesOpcionais: [
                    { nome: "Validação da Decisão com Stakeholders", pontos: 15 },
                    { nome: "Análise de Impacto Financeiro", pontos: 15 }
                ],
                tempoEstimado: "2-3 semanas",
                pontuacaoMinima: 80
            },
            {
                id: 6,
                titulo: "Escalabilidade",
                descricao: "Desenvolver e implementar estratégias de crescimento sustentável",
                atividadesObrigatorias: [
                    { nome: "Estratégia de Crescimento", pontos: 25 },
                    { nome: "Operações Escaláveis", pontos: 25 },
                    { nome: "Modelo Financeiro Escalável", pontos: 20 }
                ],
                atividadesOpcionais: [
                    { nome: "Estratégia de Expansão de Mercado", pontos: 15 },
                    { nome: "Parcerias Estratégicas", pontos: 15 }
                ],
                tempoEstimado: "4-6 semanas",
                pontuacaoMinima: 80
            }
        ];
    }
    
    static calcularProgresso(nivelAtual, atividadesConcluidas) {
        const niveis = this.getNiveis();
        const nivel = niveis.find(n => n.id === nivelAtual);
        
        if (!nivel) return { progresso: 0, pontos: 0 };
        
        let pontosObtidos = 0;
        const totalPontos = 100; // Cada nível tem 100 pontos máximos
        
        // Calcular pontos das atividades concluídas
        atividadesConcluidas.forEach(atividade => {
            const atividadeObrigatoria = nivel.atividadesObrigatorias.find(a => a.nome === atividade);
            const atividadeOpcional = nivel.atividadesOpcionais.find(a => a.nome === atividade);
            
            if (atividadeObrigatoria) {
                pontosObtidos += atividadeObrigatoria.pontos;
            } else if (atividadeOpcional) {
                pontosObtidos += atividadeOpcional.pontos;
            }
        });
        
        const progresso = Math.min((pontosObtidos / totalPontos) * 100, 100);
        
        return {
            progresso: Math.round(progresso),
            pontos: pontosObtidos,
            podeAvancar: pontosObtidos >= nivel.pontuacaoMinima
        };
    }
}

// Exportar classes para uso global
window.TDYDORCalculator = TDYDORCalculator;
window.IADiagnostic = IADiagnostic;
window.JustificativaTDY = JustificativaTDY;
window.TrilhaLeanStartup = TrilhaLeanStartup;

