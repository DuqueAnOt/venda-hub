/* ================================================================
   VENDAHUB | PROTÓTIPO FUNCIONAL NO NAVEGADOR
   Os dados abaixo são exemplos e existem somente enquanto esta aba
   estiver aberta. Este app ainda não usa servidor nem banco de dados.
   ================================================================ */

// 1. Dados de demonstração e estado da interface
const catalogoProdutos = [
  { id: 1, icon: '🎧', name: 'Fone Bluetooth Pro X1', code: 'FBX-001', category: 'Eletrônicos', quantity: 45, minimum: 20, cost: 98, price: 199.90 },
  { id: 2, icon: '⌚', name: 'Smartwatch Ultra', code: 'SWU-002', category: 'Eletrônicos', quantity: 12, minimum: 18, cost: 328, price: 499.90 },
  { id: 3, icon: '👕', name: 'Camiseta Premium', code: 'CMP-003', category: 'Vestuário', quantity: 120, minimum: 30, cost: 32, price: 79.90 },
  { id: 4, icon: '🧴', name: 'Garrafa Térmica 750ml', code: 'GTM-004', category: 'Casa e Cozinha', quantity: 8, minimum: 15, cost: 54, price: 89.90 },
  { id: 5, icon: '🎒', name: 'Mochila Executiva', code: 'MCE-005', category: 'Acessórios', quantity: 67, minimum: 20, cost: 155, price: 249.90 }
];

const listaPedidos = [
  { id: 10427, customer: 'Mariana Costa', date: 'Hoje, 14:32', daysAgo: 0, itemCount: 3, total: 129.90, payment: 'Cartão', status: 'Em separação' },
  { id: 10426, customer: 'Rafael Mendes', date: 'Hoje, 13:58', daysAgo: 0, itemCount: 1, total: 89.90, payment: 'Pix', status: 'Enviado' },
  { id: 10425, customer: 'Beatriz Lima', date: 'Hoje, 12:41', daysAgo: 0, itemCount: 2, total: 249.90, payment: 'Cartão', status: 'Entregue' },
  { id: 10424, customer: 'Lucas Ferreira', date: 'Hoje, 11:17', daysAgo: 0, itemCount: 1, total: 79.90, payment: 'Pix', status: 'Aguardando pagamento' },
  { id: 10423, customer: 'Ana Paula Souza', date: 'Ontem, 18:06', daysAgo: 1, itemCount: 4, total: 389, payment: 'Boleto', status: 'Entregue' }
];

const descricoesPaginas = {
  Dashboard: ['▥', 'VISÃO GERAL DO SEU NEGÓCIO.'],
  Produtos: ['⬡', 'GERENCIE SEU CATÁLOGO DE PRODUTOS DE FORMA SIMPLES E EFICIENTE.'],
  Estoque: ['▣', 'ACOMPANHE ENTRADAS, SAÍDAS E NÍVEIS DE PRODUTOS.'],
  Pedidos: ['🛒', 'GERENCIE E ACOMPANHE OS PEDIDOS DA SUA LOJA.'],
  Financeiro: ['＄', 'UMA VISÃO CLARA DAS ENTRADAS, SAÍDAS E RESULTADOS.'],
  Precificação: ['◇', 'DEFINA PREÇOS COM CONFIANÇA E ACOMPANHE SUAS MARGENS.'],
  Relatórios: ['▥', 'TRANSFORME OS DADOS DA SUA LOJA EM DECISÕES MELHORES.'],
  Configurações: ['⚙', 'PERSONALIZE SUA LOJA E MANTENHA SEUS DADOS ATUALIZADOS.']
};

const statusPedidos = ['Aguardando pagamento', 'Em separação', 'Enviado', 'Entregue', 'Cancelado'];
const estadoAplicacao = {
  currentPage: 'Dashboard', searchText: '', categoryFilter: '', statusFilter: '',
  notificationEnabled: true, unreadNotificationCount: 3, nextProductId: 6,
  selectedPeriodDays: 30, selectedPlan: 'Plano Pro', profileName: 'Victor', profileRole: 'Administrador',
  storeName: 'VendaHub Store', storeEmail: 'contato@vendahub.com.br',
  storeCurrency: 'BRL', storeTimeZone: 'America/Sao_Paulo',
  settingSections: { payments: 'Pix, cartão e boleto', shipping: 'Todo o Brasil', team: 'Victor — Administrador' },
  stockMovementList: [], pricingRuleList: [{ id: 1, name: 'Margem mínima', margin: 35, category: 'Todas as categorias' }],
  nextPricingRuleId: 2
};
const elementoTela = document.querySelector('#screen');
const elementoModal = document.querySelector('#app-modal');
const elementoConteudoModal = document.querySelector('#modal-content');
const regiaoAvisosTemporarios = document.querySelector('#toast-region');

// 2. Formatação e componentes de interface reutilizáveis
function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: estadoAplicacao.storeCurrency });
}

function escaparHtml(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[caractere]);
}

function renderizarCabecalhoPagina(nomePagina, marcacaoAcao = '') {
  const [icone, descricao] = descricoesPaginas[nomePagina];
  return `<div class="page-head"><div class="title-wrap"><div class="page-icon">${icone}</div><div><h1>${nomePagina}</h1><p>${descricao}</p></div></div>${marcacaoAcao}</div>`;
}

function renderizarIndicador(icone, rotulo, valor, observacao, cor = '') {
  return `<article class="metric ${cor}"><div class="metric-icon">${icone}</div><div><label>${rotulo}</label><strong>${valor}</strong><small>${observacao}</small></div></article>`;
}

function renderizarBotoesAcao(idProduto) {
  return `<div class="actions"><button class="action" title="Ver produto" data-action="view-product" data-id="${idProduto}">◉</button><button class="action" title="Editar produto" data-action="edit-product" data-id="${idProduto}">✎</button><button class="action red" title="Excluir produto" data-action="delete-product" data-id="${idProduto}">×</button></div>`;
}

function renderizarPaginacaoTabela(quantidadeItens) {
  return `<div class="table-foot"><span>Exibindo ${quantidadeItens} registro${quantidadeItens===1?'':'s'} desta demonstração</span></div>`;
}

function obterPedidosNoPeriodoSelecionado() {
  return listaPedidos.filter(pedido => pedido.daysAgo <= estadoAplicacao.selectedPeriodDays);
}

function obterMargemMinima(nomeCategoria) {
  const regraCorrespondente = estadoAplicacao.pricingRuleList.find(regra=>regra.category===nomeCategoria) || estadoAplicacao.pricingRuleList.find(regra=>regra.category==='Todas as categorias');
  return regraCorrespondente?.margin ?? 35;
}

function renderizarSeletorPeriodo() {
  return `<select class="select" data-action="period-selector" aria-label="Filtrar período"><option value="7" ${estadoAplicacao.selectedPeriodDays===7?'selected':''}>Últimos 7 dias</option><option value="30" ${estadoAplicacao.selectedPeriodDays===30?'selected':''}>Últimos 30 dias</option><option value="90" ${estadoAplicacao.selectedPeriodDays===90?'selected':''}>Últimos 90 dias</option></select>`;
}

function exibirAvisoTemporario(mensagem) {
  const elementoAvisoTemporario = document.createElement('div');
  elementoAvisoTemporario.className = 'toast';
  elementoAvisoTemporario.textContent = mensagem;
  regiaoAvisosTemporarios.append(elementoAvisoTemporario);
  window.setTimeout(() => elementoAvisoTemporario.remove(), 3200);
}

function abrirModal(titulo, marcacaoCampos, rotuloEnvio = 'Salvar') {
  elementoConteudoModal.innerHTML = `<div class="modal-heading"><div><h2 id="modal-title">${titulo}</h2><p>Alterações ficam somente nesta sessão de demonstração.</p></div><button type="button" class="modal-close" aria-label="Fechar" data-action="close-modal">×</button></div><form id="modal-form">${marcacaoCampos}<div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button type="submit" class="primary">${rotuloEnvio}</button></div></form>`;
  elementoModal.showModal();
}

function renderizarFiltros(textoOrientacao, mostrarCategorias = true) {
  const categorias = [...new Set(catalogoProdutos.map(produto => produto.category))];
  return `<div class="panel filters"><input class="input page-search" value="${escaparHtml(estadoAplicacao.searchText)}" placeholder="⌕  ${textoOrientacao}" aria-label="Buscar"/>${mostrarCategorias ? `<select class="select" data-filter="category"><option value="">Todas as categorias</option>${categorias.map(categoria => `<option ${estadoAplicacao.categoryFilter === categoria ? 'selected' : ''}>${escaparHtml(categoria)}</option>`).join('')}</select>` : ''}<select class="select" data-filter="status"><option value="">Todos os status</option><option value="low" ${estadoAplicacao.statusFilter === 'low' ? 'selected' : ''}>Estoque baixo</option><option value="available" ${estadoAplicacao.statusFilter === 'available' ? 'selected' : ''}>Disponível</option></select></div>`;
}

function obterProdutosFiltrados() {
  const buscaNormalizada = estadoAplicacao.searchText.trim().toLocaleLowerCase('pt-BR');
  return catalogoProdutos.filter(produto => {
    const correspondeBusca = !buscaNormalizada || `${produto.name} ${produto.code} ${produto.category}`.toLocaleLowerCase('pt-BR').includes(buscaNormalizada);
    const correspondeCategoria = !estadoAplicacao.categoryFilter || produto.category === estadoAplicacao.categoryFilter;
    const correspondeSituacao = !estadoAplicacao.statusFilter || (estadoAplicacao.statusFilter === 'low' ? produto.quantity <= produto.minimum : produto.quantity > produto.minimum);
    return correspondeBusca && correspondeCategoria && correspondeSituacao;
  });
}

// 3. Telas do app
function renderizarPaginaPainel() {
  const pedidosRecentes = obterPedidosNoPeriodoSelecionado();
  const totalVendas = pedidosRecentes.reduce((soma, pedido) => soma + pedido.total, 0);
  const pedidoMedio = pedidosRecentes.length ? totalVendas / pedidosRecentes.length : 0;
  const coresSituacao = ['#0866ee','#f18319','#f5a21a','#27b67a'];
  const contagemSituacoes = statusPedidos.slice(0,4).map(situacao=>pedidosRecentes.filter(pedido=>pedido.status===situacao).length);
  let limiteGradiente = 0;
  const gradienteSituacoes = contagemSituacoes.map((contagem,indice)=>{const proximoLimite=limiteGradiente+(contagem/Math.max(pedidosRecentes.length,1)*100);const segmento=`${coresSituacao[indice]} ${limiteGradiente}% ${proximoLimite}%`;limiteGradiente=proximoLimite;return segmento;}).join(',');
  return `${renderizarCabecalhoPagina('Dashboard', renderizarSeletorPeriodo())}<div class="metrics">${renderizarIndicador('🛒', 'Vendas da demonstração', formatarMoeda(totalVendas), `${pedidosRecentes.length} pedidos no período`)}${renderizarIndicador('↗', 'Lucro estimado', formatarMoeda(18230), 'Dado demonstrativo', 'green')}${renderizarIndicador('▣', 'Pedidos de exemplo', pedidosRecentes.length, 'Somente desta sessão', 'purple')}${renderizarIndicador('★', 'Ticket médio', formatarMoeda(pedidoMedio), 'Calculado no período', 'orange')}</div><div class="two-col"><div class="panel"><div class="panel-title">Desempenho de vendas</div><div class="panel-body"><div class="chart">${[42,58,72,65,82,96,84].map((altura,indice)=>`<div class="bar-group"><i class="bar" style="height:${altura}%"></i><i class="bar alt" style="height:${Math.round(altura*.6)}%"></i><small>${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][indice]}</small></div>`).join('')}</div><div class="legend"><span><i></i>Vendas</span><span><i class="lg"></i>Lucro</span></div></div></div><div class="panel"><div class="panel-title">Pedidos por status</div><div class="panel-body"><div class="status-overview"><div class="donut" style="background:conic-gradient(${gradienteSituacoes})"><strong>${pedidosRecentes.length}<small>Total</small></strong></div><div class="status-list">${statusPedidos.slice(0,4).map((situacao,indice)=>`<div><i style="background:${coresSituacao[indice]}"></i>${situacao}<b>${Math.round(contagemSituacoes[indice]/Math.max(pedidosRecentes.length,1)*100)}%</b></div>`).join('')}</div></div></div></div></div><div class="spacer"></div><div class="two-col"><div class="panel"><div class="panel-title">Atividades recentes <a href="#" data-page-link="Pedidos">Ver pedidos →</a></div><div class="panel-body">${pedidosRecentes.slice(0,4).map(pedido=>`<div class="activity"><span>📦</span><strong>Pedido #${pedido.id} · ${formatarMoeda(pedido.total)}</strong><small>${pedido.date}</small><label class="pill blue">${escaparHtml(pedido.status)}</label></div>`).join('')||'<p class="empty-note">Nenhum pedido neste período.</p>'}</div></div><div class="panel"><div class="panel-title">Produtos em destaque <a href="#" data-page-link="Produtos">Ver todos →</a></div><div class="panel-body">${catalogoProdutos.slice(0,3).map(produto=>`<div class="list-row"><span><span class="thumb mini-thumb">${produto.icon}</span>${escaparHtml(produto.name)}</span><strong>${formatarMoeda(produto.price)}</strong></div>`).join('')}</div></div></div>`;
}

function renderizarLinhasProdutos(mostrarDetalhesEstoque = false) {
  const produtosFiltrados = obterProdutosFiltrados();
  if (!produtosFiltrados.length) return `<tr><td colspan="7" class="empty-note">Nenhum produto corresponde à busca.</td></tr>`;
  return produtosFiltrados.map(produto => {
    const estoqueBaixo = produto.quantity <= produto.minimum;
    const percentualEstoque = Math.min(Math.round(produto.quantity / Math.max(produto.minimum * 3, 1) * 100), 100);
    const barraEstoque = `<strong>${percentualEstoque}%</strong><div class="progress ${estoqueBaixo?'low':''}"><i style="width:${percentualEstoque}%"></i></div>`;
    const colunasDetalhes = mostrarDetalhesEstoque
      ? `<td><strong>${produto.quantity} un.</strong></td><td>${produto.minimum} un.</td><td>${barraEstoque}</td>`
      : `<td><strong>${formatarMoeda(produto.price)}</strong></td><td><strong>${produto.quantity}</strong><div class="progress ${estoqueBaixo?'low':''}"><i style="width:${percentualEstoque}%"></i></div></td>`;
    return `<tr><td><div class="stock-name"><div class="thumb">${produto.icon}</div><div>${escaparHtml(produto.name)}<span class="sub">Cód: ${escaparHtml(produto.code)}</span></div></div></td><td>${escaparHtml(produto.category)}</td>${colunasDetalhes}<td><span class="pill ${estoqueBaixo?'warn':''}"><i class="dot"></i>${estoqueBaixo?'Estoque baixo':'Ativo'}</span></td><td>${renderizarBotoesAcao(produto.id)}</td></tr>`;
  }).join('');
}

function renderizarPaginaProdutos() {
  return `${renderizarCabecalhoPagina('Produtos', '<button class="primary" data-action="new-product">＋ Novo Produto</button>')}<div class="metrics">${renderizarIndicador('⬡','Total de produtos',catalogoProdutos.length,'Nesta sessão')}${renderizarIndicador('▣','Produtos ativos',catalogoProdutos.filter(produto=>produto.quantity>produto.minimum).length,'Acima do mínimo','green')}${renderizarIndicador('⚠','Estoque baixo',catalogoProdutos.filter(produto=>produto.quantity<=produto.minimum).length,'Ação recomendada','red')}${renderizarIndicador('◆','Margem média','42,8%','Dado demonstrativo','purple')}</div>${renderizarFiltros('Buscar nome, código ou categoria...')}<div class="panel table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Categoria</th><th>Preço de venda</th><th>Estoque</th><th>Status</th><th>Ações</th></tr></thead><tbody>${renderizarLinhasProdutos(false)}</tbody></table>${renderizarPaginacaoTabela(obterProdutosFiltrados().length)}</div>`;
}

function renderizarPaginaEstoque() {
  const painelMovimentacoes = estadoAplicacao.stockMovementList.length ? `<div class="spacer"></div><div class="panel"><div class="panel-title">Movimentações recentes</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Tipo</th><th>Quantidade</th><th>Observação</th><th>Horário</th></tr></thead><tbody>${estadoAplicacao.stockMovementList.slice(0,8).map(movimentacao=>`<tr><td>${escaparHtml(movimentacao.productName)}</td><td><span class="pill ${movimentacao.type==='Entrada'?'':'warn'}">${movimentacao.type}</span></td><td>${movimentacao.quantity} un.</td><td>${escaparHtml(movimentacao.note||'—')}</td><td>${movimentacao.time}</td></tr>`).join('')}</tbody></table></div></div>` : '';
  return `${renderizarCabecalhoPagina('Estoque', '<button class="primary" data-action="stock-movimentacao">＋ Registrar movimentação</button>')}<div class="metrics">${renderizarIndicador('▣','Itens cadastrados',catalogoProdutos.reduce((soma,produto)=>soma+produto.quantity,0),'Unidades disponíveis')}${renderizarIndicador('✓','Produtos saudáveis',catalogoProdutos.filter(produto=>produto.quantity>produto.minimum).length,'Acima do mínimo','green')}${renderizarIndicador('⚠','Abaixo do mínimo',catalogoProdutos.filter(produto=>produto.quantity<=produto.minimum).length,'Requer atenção','orange')}${renderizarIndicador('⌁','Valor em estoque',formatarMoeda(catalogoProdutos.reduce((soma,produto)=>soma+produto.quantity*produto.cost,0)),'Custo estimado','purple')}</div>${renderizarFiltros('Buscar produto ou código...')}<div class="panel table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Categoria</th><th>Disponível</th><th>Estoque mínimo</th><th>Nível</th><th>Status</th><th>Ações</th></tr></thead><tbody>${renderizarLinhasProdutos(true)}</tbody></table>${renderizarPaginacaoTabela(obterProdutosFiltrados().length)}</div>${painelMovimentacoes}`;
}

function renderizarPaginaPedidos() {
  const textoBusca = estadoAplicacao.searchText.toLocaleLowerCase('pt-BR');
  const pedidosFiltrados = listaPedidos.filter(pedido => `${pedido.id} ${pedido.customer} ${pedido.status}`.toLocaleLowerCase('pt-BR').includes(textoBusca) && (!estadoAplicacao.statusFilter || pedido.status === estadoAplicacao.statusFilter));
  return `${renderizarCabecalhoPagina('Pedidos', '<div class="head-actions"><button class="secondary" data-action="export-orders">⇩ Exportar</button><button class="primary" data-action="new-order">＋ Novo pedido</button></div>')}<div class="metrics">${renderizarIndicador('▣','Pedidos na sessão',listaPedidos.length,'Dados de demonstração')}${renderizarIndicador('◷','Aguardando pagamento',listaPedidos.filter(pedido=>pedido.status==='Aguardando pagamento').length,'Aguardam confirmação','orange')}${renderizarIndicador('📦','Em separação',listaPedidos.filter(pedido=>pedido.status==='Em separação').length,'Prontos para envio','purple')}${renderizarIndicador('✓','Entregues',listaPedidos.filter(pedido=>pedido.status==='Entregue').length,'Concluídos','green')}</div><div class="panel filters"><input class="input page-search" value="${escaparHtml(estadoAplicacao.searchText)}" placeholder="⌕  Buscar pedido ou cliente..."/><select class="select" data-filter="status"><option value="">Todos os status</option>${statusPedidos.map(situacao=>`<option ${estadoAplicacao.statusFilter===situacao?'selected':''}>${situacao}</option>`).join('')}</select></div><div class="panel table-wrap"><table class="data-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Itens</th><th>Total</th><th>Pagamento</th><th>Status</th><th>Ações</th></tr></thead><tbody>${pedidosFiltrados.length ? pedidosFiltrados.map(pedido=>`<tr><td><strong>#${pedido.id}</strong></td><td>${escaparHtml(pedido.customer)}</td><td>${pedido.date}</td><td>${pedido.itemCount} ${pedido.itemCount===1?'item':'itens'}</td><td>${formatarMoeda(pedido.total)}</td><td>${escaparHtml(pedido.payment)}</td><td><select class="status-select" data-order-status="${pedido.id}">${statusPedidos.map(situacao=>`<option ${pedido.status===situacao?'selected':''}>${situacao}</option>`).join('')}</select></td><td><button class="action" title="Ver pedido" data-action="view-order" data-id="${pedido.id}">◉</button></td></tr>`).join('') : '<tr><td class="empty-note" colspan="8">Nenhum pedido encontrado.</td></tr>'}</tbody></table>${renderizarPaginacaoTabela(pedidosFiltrados.length)}</div>`;
}

function renderizarPaginaFinanceiro() {
  const pedidosDoPeriodo=obterPedidosNoPeriodoSelecionado();
  const totalVendas=pedidosDoPeriodo.reduce((soma,pedido)=>soma+pedido.total,0);
  return `${renderizarCabecalhoPagina('Financeiro',renderizarSeletorPeriodo())}<div class="metrics">${renderizarIndicador('↗','Receita de exemplo',formatarMoeda(totalVendas),`${pedidosDoPeriodo.length} pedidos no período`)}${renderizarIndicador('＋','Lucro estimado',formatarMoeda(totalVendas*.374),'Estimativa demonstrativa','green')}${renderizarIndicador('↘','Despesas estimadas',formatarMoeda(totalVendas*.26),'Estimativa demonstrativa','orange')}${renderizarIndicador('▤','A receber',formatarMoeda(pedidosDoPeriodo.filter(pedido=>pedido.status==='Aguardando pagamento').reduce((soma,pedido)=>soma+pedido.total,0)),'Pedidos aguardando','purple')}</div><div class="two-col"><div class="panel"><div class="panel-title">Fluxo financeiro</div><div class="panel-body"><div class="chart">${[55,70,62,84,66,92,79,100,71,88,95,80].map((altura,indice)=>`<div class="bar-group"><i class="bar" style="height:${altura}%"></i><i class="bar alt" style="height:${Math.round(altura*.55)}%"></i><small>${['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][indice]}</small></div>`).join('')}</div><div class="legend"><span><i></i>Entradas</span><span><i class="lg"></i>Saídas</span></div></div></div><div class="panel"><div class="panel-title">Resumo demonstrativo</div><div class="panel-body"><div class="list-row"><span>Vendas de exemplo</span><strong>${formatarMoeda(totalVendas)}</strong></div><div class="list-row"><span>Taxas estimadas</span><strong>${formatarMoeda(totalVendas*.058)}</strong></div><div class="list-row"><span>Custos de produtos</span><strong>${formatarMoeda(catalogoProdutos.reduce((soma,produto)=>soma+produto.cost,0))}</strong></div><div class="list-row"><span>Lucro estimado</span><strong style="color:var(--green)">${formatarMoeda(totalVendas*.374)}</strong></div></div></div></div><div class="spacer"></div><div class="panel"><div class="panel-title">Vendas no período selecionado</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Pagamento</th><th>Valor</th><th>Status</th></tr></thead><tbody>${pedidosDoPeriodo.map(pedido=>`<tr><td>#${pedido.id}</td><td>${escaparHtml(pedido.customer)}</td><td>${pedido.date}</td><td>${escaparHtml(pedido.payment)}</td><td>${formatarMoeda(pedido.total)}</td><td><span class="pill blue">${escaparHtml(pedido.status)}</span></td></tr>`).join('')||'<tr><td colspan="6" class="empty-note">Sem vendas neste período.</td></tr>'}</tbody></table></div></div>`;
}

function renderizarPaginaPrecificacao() {
  const margemMedia = catalogoProdutos.length ? catalogoProdutos.reduce((soma,produto)=>soma+(produto.price-produto.cost)/produto.price*100,0)/catalogoProdutos.length : 0;
  const buscaNormalizada = estadoAplicacao.searchText.toLocaleLowerCase('pt-BR');
  const produtosFiltrados = catalogoProdutos.filter(produto=>`${produto.name} ${produto.code}`.toLocaleLowerCase('pt-BR').includes(buscaNormalizada));
  return `${renderizarCabecalhoPagina('Precificação', '<button class="primary" data-action="new-pricing-rule">＋ Nova regra de preço</button>')}<div class="metrics">${renderizarIndicador('◈','Margem média',`${margemMedia.toFixed(1).replace('.',',')}%`,'Calculada do catálogo')}${renderizarIndicador('＄','Produtos no catálogo',catalogoProdutos.length,'Margens calculadas','green')}${renderizarIndicador('⚠','Margem abaixo da meta',catalogoProdutos.filter(produto=>(produto.price-produto.cost)/produto.price<obterMargemMinima(produto.category)/100).length,'Avalie os preços','orange')}${renderizarIndicador('↗','Lucro por unidade',formatarMoeda(catalogoProdutos.reduce((soma,produto)=>soma+produto.price-produto.cost,0)),'Estimativa atual','purple')}</div><div class="panel filters"><input class="input page-search" value="${escaparHtml(estadoAplicacao.searchText)}" placeholder="⌕  Buscar produto..."/></div><div class="panel table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Custo</th><th>Preço atual</th><th>Lucro por unidade</th><th>Margem</th><th>Meta</th><th>Ações</th></tr></thead><tbody>${produtosFiltrados.map(produto=>{const margem=(produto.price-produto.cost)/produto.price*100;const margemAlvo=obterMargemMinima(produto.category);return `<tr><td><div class="stock-name"><div class="thumb">${produto.icon}</div>${escaparHtml(produto.name)}</div></td><td>${formatarMoeda(produto.cost)}</td><td><strong>${formatarMoeda(produto.price)}</strong></td><td>${formatarMoeda(produto.price-produto.cost)}</td><td><span class="pill ${margem<margemAlvo?'warn':''}">${margem.toFixed(1).replace('.',',')}%</span></td><td>${margemAlvo}%</td><td><button class="action" title="Editar preço" data-action="edit-price" data-id="${produto.id}">✎</button></td></tr>`;}).join('')||'<tr><td class="empty-note" colspan="7">Nenhum produto encontrado.</td></tr>'}</tbody></table>${renderizarPaginacaoTabela(produtosFiltrados.length)}</div><div class="spacer"></div><div class="panel"><div class="panel-title">Regras de preço <button class="text-button" data-action="new-pricing-rule">＋ Criar regra</button></div><div class="panel-body">${estadoAplicacao.pricingRuleList.map(regra=>`<div class="list-row"><span><strong>${escaparHtml(regra.name)}</strong><small class="sub">${escaparHtml(regra.category)} · margem mínima: ${regra.margin}%</small></span><div class="actions"><button class="action" title="Editar regra" data-action="edit-pricing-rule" data-id="${regra.id}">✎</button><button class="action red" title="Excluir regra" data-action="delete-pricing-rule" data-id="${regra.id}">×</button></div></div>`).join('')}</div></div>`;
}

function renderizarPaginaRelatorios() {
  const pedidosDoRelatorio=obterPedidosNoPeriodoSelecionado();
  const totalVendas=pedidosDoRelatorio.reduce((soma,pedido)=>soma+pedido.total,0);
  return `${renderizarCabecalhoPagina('Relatórios', `<div class="head-actions">${renderizarSeletorPeriodo()}<button class="secondary" data-action="export-report">⇩ Exportar CSV</button></div>`)}<div class="metrics">${renderizarIndicador('↗','Vendas na demonstração',formatarMoeda(totalVendas),`${pedidosDoRelatorio.length} pedidos no período`)}${renderizarIndicador('▣','Pedidos realizados',pedidosDoRelatorio.length,'Nesta sessão','purple')}${renderizarIndicador('◉','Produtos cadastrados',catalogoProdutos.length,'Nesta sessão','green')}${renderizarIndicador('◇','Ticket médio',formatarMoeda(totalVendas/Math.max(pedidosDoRelatorio.length,1)),'Calculado do exemplo','orange')}</div><div class="two-col"><div class="panel"><div class="panel-title">Vendas por pedido</div><div class="panel-body"><div class="chart">${pedidosDoRelatorio.map(pedido=>`<div class="bar-group"><i class="bar" style="height:${Math.max(pedido.total/4,10)}%"></i><small>#${String(pedido.id).slice(-2)}</small></div>`).join('')}</div><div class="legend"><span><i></i>Valor dos pedidos</span></div></div></div><div class="panel"><div class="panel-title">Categorias no catálogo</div><div class="panel-body">${[...new Set(catalogoProdutos.map(produto=>produto.category))].map(categoria=>`<div class="list-row"><span>${escaparHtml(categoria)}</span><strong>${catalogoProdutos.filter(produto=>produto.category===categoria).length}</strong></div>`).join('')||'<p class="empty-note">Cadastre produtos para ver as categorias.</p>'}</div></div></div><p class="demo-note">Relatórios montados com os dados de demonstração desta sessão.</p>`;
}

function renderizarPaginaConfiguracoes() {
  const secoesConfiguracao=[['♙','Perfil da loja',estadoAplicacao.storeEmail],['▤','Pagamentos',estadoAplicacao.settingSections.payments],['▣','Frete e entrega',estadoAplicacao.settingSections.shipping],['♧','Notificações',estadoAplicacao.notificationEnabled?'Notificações ativadas':'Notificações pausadas'],['♙','Equipe e acessos',estadoAplicacao.settingSections.team],['⚙','Preferências gerais',`${estadoAplicacao.storeCurrency} · ${estadoAplicacao.storeTimeZone}`]];
  return `${renderizarCabecalhoPagina('Configurações', '<button class="primary" data-action="save-settings">Salvar alterações</button>')}<div class="settings-grid">${secoesConfiguracao.map(([icone,nome,descricao])=>`<article class="panel setting"><div class="metric-icon">${icone}</div><div><h3>${nome}</h3><p>${descricao}</p></div>${nome==='Notificações'?`<button class="toggle ${estadoAplicacao.notificationEnabled?'enabled':''}" aria-label="Alternar notificações" data-action="toggle-notifications"></button>`:`<button class="secondary" data-action="settings-section" data-name="${nome}">Editar</button>`}</article>`).join('')}</div><div class="spacer"></div><form class="panel settings-form" id="settings-form"><div class="panel-title">Informações da loja</div><div class="panel-body settings-grid"><label>Nome da loja<input class="input" name="storeName" value="${escaparHtml(estadoAplicacao.storeName)}" required/></label><label>E-mail de contato<input class="input" name="storeEmail" type="email" value="${escaparHtml(estadoAplicacao.storeEmail)}" required/></label><label>Moeda<select class="select" name="currency"><option value="BRL" ${estadoAplicacao.storeCurrency==='BRL'?'selected':''}>Real brasileiro (BRL)</option><option value="USD" ${estadoAplicacao.storeCurrency==='USD'?'selected':''}>Dólar americano (USD)</option></select></label><label>Fuso horário<select class="select" name="timeZone"><option value="America/Sao_Paulo" ${estadoAplicacao.storeTimeZone==='America/Sao_Paulo'?'selected':''}>(GMT-03:00) Brasília</option><option value="UTC" ${estadoAplicacao.storeTimeZone==='UTC'?'selected':''}>(GMT+00:00) UTC</option></select></label></div></form><p class="demo-note">As preferências ficam somente nesta sessão, sem gravação em banco de dados.</p>`;
}

const renderizadoresPagina = {
  Dashboard: renderizarPaginaPainel,
  Produtos: renderizarPaginaProdutos,
  Estoque: renderizarPaginaEstoque,
  Pedidos: renderizarPaginaPedidos,
  Financeiro: renderizarPaginaFinanceiro,
  Precificação: renderizarPaginaPrecificacao,
  Relatórios: renderizarPaginaRelatorios,
  Configurações: renderizarPaginaConfiguracoes
};

function renderizarPaginaAtual() {
  elementoTela.innerHTML = renderizadoresPagina[estadoAplicacao.currentPage]();
  document.querySelectorAll('.nav-item').forEach(botao => botao.classList.toggle('active', botao.dataset.page === estadoAplicacao.currentPage));
  document.querySelector('#profile-name').textContent=estadoAplicacao.profileName;
  document.querySelector('#profile-role').textContent=estadoAplicacao.profileRole;
  document.querySelector('#profile-avatar').textContent=estadoAplicacao.profileName.trim().split(/\s+/).map(nome=>nome[0]).slice(0,2).join('').toUpperCase();
  const elementoContagemNotificacoes=document.querySelector('#notification-count');
  elementoContagemNotificacoes.textContent=estadoAplicacao.unreadNotificationCount;
  elementoContagemNotificacoes.hidden=estadoAplicacao.unreadNotificationCount===0;
  document.querySelector('.nav-item[data-page="Pedidos"] .badge').textContent=listaPedidos.length;
  document.title = `${estadoAplicacao.currentPage} — VendaHub`;
}

function navegarParaPagina(nomePagina) {
  if (!renderizadoresPagina[nomePagina]) return;
  estadoAplicacao.currentPage = nomePagina;
  estadoAplicacao.searchText = '';
  estadoAplicacao.categoryFilter = '';
  estadoAplicacao.statusFilter = '';
  renderizarPaginaAtual();
  document.querySelector('#global-search').value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. Formulários e ações do protótipo
function renderizarFormularioProduto(produto = {}) {
  const estaEditando = Boolean(produto.id);
  const categorias = ['Eletrônicos','Vestuário','Casa e Cozinha','Acessórios'];
  return `<input type="hidden" name="productId" value="${produto.id || ''}"/><div class="form-grid"><label>Nome do produto<input name="name" value="${escaparHtml(produto.name || '')}" required maxlength="80" placeholder="Ex.: Fone Bluetooth"/></label><label>Código<input name="code" value="${escaparHtml(produto.code || '')}" required maxlength="30" placeholder="Ex.: FBX-006"/></label><label>Categoria<select name="category" required>${categorias.map(categoria=>`<option ${produto.category===categoria?'selected':''}>${categoria}</option>`).join('')}</select></label><label>Preço de venda (${estadoAplicacao.storeCurrency})<input type="number" name="price" min="0.01" step="0.01" value="${produto.price || ''}" required/></label><label>Custo (${estadoAplicacao.storeCurrency})<input type="number" name="cost" min="0" step="0.01" value="${produto.cost || ''}" required/></label><label>Quantidade<input type="number" name="quantity" min="0" step="1" value="${produto.quantity ?? 0}" required/></label><label>Estoque mínimo<input type="number" name="minimum" min="0" step="1" value="${produto.minimum ?? 5}" required/></label></div>`;
}

function abrirFormularioProduto(produto = null) {
  abrirModal(produto ? 'Editar produto' : 'Novo produto', renderizarFormularioProduto(produto || {}), produto ? 'Salvar produto' : 'Adicionar produto');
}

function processarEnvioFormularioProduto(elementoFormulario) {
  const dadosFormulario = new FormData(elementoFormulario);
  const idProduto = Number(dadosFormulario.get('productId'));
  const produtoExistente = catalogoProdutos.find(produto => produto.id === idProduto);
  const codigoProduto = dadosFormulario.get('code').trim().toUpperCase();
  if (catalogoProdutos.some(produto=>produto.code.toUpperCase()===codigoProduto && produto.id!==idProduto)) {
    exibirAvisoTemporario('Esse código já está sendo usado por outro produto.');
    return;
  }
  const dadosProduto = {
    id: idProduto || estadoAplicacao.nextProductId++, icon: produtoExistente?.icon || '📦',
    name: dadosFormulario.get('name').trim(), code: codigoProduto, category: dadosFormulario.get('category'),
    price: Number(dadosFormulario.get('price')), cost: Number(dadosFormulario.get('cost')), quantity: Number(dadosFormulario.get('quantity')), minimum: Number(dadosFormulario.get('minimum'))
  };
  if (produtoExistente) Object.assign(produtoExistente, dadosProduto);
  else {
    catalogoProdutos.unshift(dadosProduto);
    estadoAplicacao.searchText='';estadoAplicacao.categoryFilter='';estadoAplicacao.statusFilter='';
    document.querySelector('#global-search').value='';
  }
  elementoModal.close();
  renderizarPaginaAtual();
  exibirAvisoTemporario(produtoExistente ? 'Produto atualizado nesta sessão.' : 'Produto adicionado nesta sessão.');
}

function abrirFormularioMovimentacaoEstoque() {
  if (!catalogoProdutos.length) return exibirAvisoTemporario('Cadastre um produto antes de movimentar o estoque.');
  const opcoesProduto = catalogoProdutos.map(produto=>`<option value="${produto.id}">${escaparHtml(produto.name)} — ${produto.quantity} un.</option>`).join('');
  abrirModal('Registrar movimentação', `<div class="form-grid"><label>Produto<select name="productId" required>${opcoesProduto}</select></label><label>Tipo de movimentação<select name="movementType"><option value="entry">Entrada</option><option value="exit">Saída</option></select></label><label>Quantidade<input name="quantity" type="number" min="1" step="1" value="1" required/></label><label>Observação<input name="note" maxlength="100" placeholder="Ex.: Reposição de fornecedor"/></label></div>`, 'Atualizar estoque');
}

function processarEnvioMovimentacaoEstoque(elementoFormulario) {
  const dadosFormulario = new FormData(elementoFormulario);
  const produto = catalogoProdutos.find(itemLista=>itemLista.id===Number(dadosFormulario.get('productId')));
  if (!produto) return exibirAvisoTemporario('Selecione um produto válido.');
  const quantidadeMovimentacao = Number(dadosFormulario.get('quantity'));
  const ehEntrada = dadosFormulario.get('movementType')==='entry';
  const estoqueEstavaBaixo=produto.quantity<=produto.minimum;
  const quantidadeAtualizada = produto.quantity + (ehEntrada ? movementQuantity : -quantidadeMovimentacao);
  if (quantidadeAtualizada < 0) return exibirAvisoTemporario('A saída não pode deixar o estoque negativo.');
  produto.quantity = quantidadeAtualizada;
  if(!estoqueEstavaBaixo && produto.quantity<=produto.minimum) estadoAplicacao.unreadNotificationCount++;
  estadoAplicacao.stockMovementList.unshift({productName:produto.name,type:ehEntrada?'Entrada':'Saída',quantity:quantidadeMovimentacao,note:dadosFormulario.get('note').trim(),time:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:estadoAplicacao.storeTimeZone})});
  elementoModal.close();
  renderizarPaginaAtual();
  exibirAvisoTemporario(`Estoque de ${produto.name} atualizado para ${produto.quantity} unidades.`);
}

function abrirFormularioPreco(produto) {
  abrirModal(`Preço: ${escaparHtml(produto.name)}`, `<input type="hidden" name="productId" value="${produto.id}"/><div class="form-grid"><label>Custo (${estadoAplicacao.storeCurrency})<input type="number" name="cost" min="0" step="0.01" value="${produto.cost}" required/></label><label>Preço de venda (${estadoAplicacao.storeCurrency})<input type="number" name="price" min="0.01" step="0.01" value="${produto.price}" required/></label></div>`, 'Atualizar preço');
}

function abrirFormularioPedido() {
  const formasPagamento=['Pix','Cartão','Boleto','Dinheiro'];
  abrirModal('Cadastrar pedido', `<div class="form-grid"><label>Nome do cliente<input name="customer" required maxlength="80" placeholder="Nome completo"/></label><label>Quantidade de itens<input name="itemCount" type="number" min="1" step="1" value="1" required/></label><label>Valor total (${estadoAplicacao.storeCurrency})<input name="total" type="number" min="0.01" step="0.01" required/></label><label>Forma de pagamento<select name="payment">${formasPagamento.map(formaPagamento=>`<option>${formaPagamento}</option>`).join('')}</select></label><label>Status<select name="status">${statusPedidos.map(situacao=>`<option>${situacao}</option>`).join('')}</select></label></div>`, 'Cadastrar pedido');
}

function abrirFormularioRegraPrecificacao(regra = null) {
  const categorias=['Todas as categorias',...new Set(catalogoProdutos.map(produto=>produto.category))];
  abrirModal(regra?'Editar regra de preço':'Nova regra de preço', `<input type="hidden" name="ruleId" value="${regra?.id||''}"/><div class="form-grid"><label>Nome da regra<input name="ruleName" value="${escaparHtml(regra?.name||'')}" maxlength="60" required placeholder="Ex.: Margem para eletrônicos"/></label><label>Margem mínima (%)<input name="margin" type="number" min="1" max="95" step="1" value="${regra?.margin??35}" required/></label><label>Categoria<select name="category">${categorias.map(categoria=>`<option ${regra?.category===categoria?'selected':''}>${escaparHtml(categoria)}</option>`).join('')}</select></label></div>`, 'Salvar regra');
}

function abrirFormularioPerfil() {
  abrirModal('Perfil do administrador', `<div class="form-grid"><label>Nome<input name="profileName" value="${escaparHtml(estadoAplicacao.profileName)}" maxlength="50" required/></label><label>Função<input name="profileRole" value="${escaparHtml(estadoAplicacao.profileRole)}" maxlength="50" required/></label></div>`, 'Salvar perfil');
}

function abrirModalNotificacoes() {
  const notificacoes=estadoAplicacao.notificationEnabled && estadoAplicacao.unreadNotificationCount ? [`${catalogoProdutos.filter(produto=>produto.quantity<=produto.minimum).length} produtos estão com estoque baixo.`,`${listaPedidos.filter(pedido=>pedido.status==='Aguardando pagamento').length} pedido(s) aguardando pagamento.`] : [];
  const marcacaoNotificacoes=notificacoes.length?notificacoes.map(mensagem=>`<p class="notification-item">🔔 &nbsp; ${mensagem}</p>`).join(''):estadoAplicacao.notificationEnabled?'<p class="empty-note">Você já leu todas as notificações.</p>':'<p class="empty-note">Ative as notificações em Configurações para receber avisos.</p>';
  const estadoNotificacoes=estadoAplicacao.notificationEnabled?'':'<p class="demo-note">As notificações estão pausadas. Ative-as em Configurações.</p>';
  const botaoMarcarLidas=estadoAplicacao.notificationEnabled && estadoAplicacao.unreadNotificationCount?'<button type="button" class="secondary" data-action="mark-notifications-read">Marcar todas como lidas</button>':'';
  abrirModal('Notificações', `${estadoNotificacoes}${marcacaoNotificacoes}${botaoMarcarLidas}`, 'Fechar');
}

function salvarFormularioConfiguracoes() {
  const formularioConfiguracoes=elementoTela.querySelector('#settings-form');
  if (!formularioConfiguracoes?.reportValidity()) return;
  const dadosFormulario=new FormData(formularioConfiguracoes);
  estadoAplicacao.storeName=dadosFormulario.get('storeName').trim();
  estadoAplicacao.storeEmail=dadosFormulario.get('storeEmail').trim();
  estadoAplicacao.storeCurrency=dadosFormulario.get('currency');
  estadoAplicacao.storeTimeZone=dadosFormulario.get('timeZone');
  renderizarPaginaAtual();
  exibirAvisoTemporario('Configurações atualizadas nesta sessão.');
}

function abrirSecaoConfiguracao(nomeSecao) {
  const camposSecao={
    'Perfil da loja':`<label>Nome público da loja<input name="settingValue" value="${escaparHtml(estadoAplicacao.storeName)}" required/></label>`,
    'Pagamentos':`<label>Formas aceitas (separe por vírgula)<input name="settingValue" value="${escaparHtml(estadoAplicacao.settingSections.payments)}" required/></label>`,
    'Frete e entrega':`<label>Regiões de entrega<input name="settingValue" value="${escaparHtml(estadoAplicacao.settingSections.shipping)}" required/></label>`,
    'Equipe e acessos':`<label>Responsável e função<input name="settingValue" value="${escaparHtml(estadoAplicacao.settingSections.team)}" required/></label>`,
    'Preferências gerais':`<label>Moeda<select name="settingValue"><option value="BRL" ${estadoAplicacao.storeCurrency==='BRL'?'selected':''}>Real brasileiro (BRL)</option><option value="USD" ${estadoAplicacao.storeCurrency==='USD'?'selected':''}>Dólar americano (USD)</option></select></label><label>Fuso horário<select name="timeZone"><option value="America/Sao_Paulo" ${estadoAplicacao.storeTimeZone==='America/Sao_Paulo'?'selected':''}>Brasília</option><option value="UTC" ${estadoAplicacao.storeTimeZone==='UTC'?'selected':''}>UTC</option></select></label>`
  };
  if (nomeSecao==='Perfil da loja') return abrirModal(nomeSecao, `<div class="form-grid"><input type="hidden" name="sectionName" value="${nomeSecao}"/>${camposSecao[nomeSecao]}<label>E-mail de contato<input name="storeEmail" type="email" value="${escaparHtml(estadoAplicacao.storeEmail)}" required/></label></div>`, 'Salvar alterações');
  abrirModal(nomeSecao, `<input type="hidden" name="sectionName" value="${nomeSecao}"/><div class="form-grid">${camposSecao[nomeSecao]||'<p>Não há campos para esta seção.</p>'}</div>`, 'Salvar alterações');
}

function abrirModalSuporte() {
  abrirModal('Ajuda e suporte', `<div class="detail-list"><p>Central de ajuda do VendaHub</p><p><strong>E-mail:</strong> <a href="mailto:suporte@vendahub.com.br">suporte@vendahub.com.br</a></p><p><strong>Horário:</strong> segunda a sexta, das 9h às 18h.</p></div>`, 'Fechar');
}

function abrirModalPlanos() {
  const planos=[['Plano Essencial','R$ 49/mês'],['Plano Pro','R$ 99/mês'],['Plano Avançado','R$ 179/mês']];
  abrirModal('Planos VendaHub', `<div class="plan-options">${planos.map(([nome,preco])=>`<label class="plan-option"><input type="radio" name="plan" value="${nome}" ${estadoAplicacao.selectedPlan===nome?'checked':''}/><span><strong>${nome}</strong><small>${preco}</small></span></label>`).join('')}</div>`, 'Selecionar plano');
}

function exportarPedidosComoCsv(tipoExportacao='orders') {
  const linhas = tipoExportacao==='report'
    ? [['Tipo','Identificação','Descrição','Quantidade','Valor','Status'],...orderList.map(pedido=>['Pedido',`#${pedido.id}`,pedido.customer,pedido.itemCount,pedido.total,pedido.status]),...productCatalog.map(produto=>['Produto',produto.code,produto.name,produto.quantity,produto.price,produto.quantity<=produto.minimum?'Estoque baixo':'Ativo'])]
    : [['Pedido','Cliente','Data','Itens','Total','Pagamento','Status'], ...orderList.map(pedido=>[pedido.id,pedido.customer,pedido.date,pedido.itemCount,pedido.total,pedido.payment,pedido.status])];
  const textoCsv = linhas.map(linha=>linha.map(valor=>`"${String(valor).replaceAll('"','""')}"`).join(';')).join('\n');
  const urlDownload = URL.createObjectURL(new Blob(['\ufeff'+textoCsv],{type:'text/csv;charset=utf-8'}));
  const linkDownload = Object.assign(document.createElement('a'),{href:urlDownload,download:tipoExportacao==='report'?'vendahub-relatorio-demo.csv':'vendahub-pedidos-demo.csv'});
  linkDownload.click();
  window.setTimeout(()=>URL.revokeObjectURL(urlDownload),1000);
  exibirAvisoTemporario(tipoExportacao==='report'?'Relatório CSV exportado.':'Pedidos CSV exportados.');
}

function processarAcaoTela(nomeAcao, elementoAlvo) {
  const idProduto = Number(elementoAlvo.dataset.id);
  const produtoSelecionado = catalogoProdutos.find(produto=>produto.id===idProduto);
  if (nomeAcao==='new-product') abrirFormularioProduto();
  if (nomeAcao==='new-order') abrirFormularioPedido();
  if (nomeAcao==='new-pricing-rule') abrirFormularioRegraPrecificacao();
  if (nomeAcao==='edit-product' && produtoSelecionado) abrirFormularioProduto(produtoSelecionado);
  if (nomeAcao==='view-product' && produtoSelecionado) abrirModal(escaparHtml(produtoSelecionado.name), `<div class="detail-list"><p><strong>Código:</strong> ${escaparHtml(produtoSelecionado.code)}</p><p><strong>Categoria:</strong> ${escaparHtml(produtoSelecionado.category)}</p><p><strong>Preço:</strong> ${formatarMoeda(produtoSelecionado.price)}</p><p><strong>Estoque:</strong> ${produtoSelecionado.quantity} unidades (mínimo: ${produtoSelecionado.minimum})</p></div>`, 'Fechar');
  if (nomeAcao==='delete-product' && produtoSelecionado && window.confirm(`Excluir ${produtoSelecionado.name} desta demonstração?`)) { catalogoProdutos.splice(catalogoProdutos.indexOf(produtoSelecionado),1); renderizarPaginaAtual(); exibirAvisoTemporario('Produto removido desta sessão.'); }
  if (nomeAcao==='stock-movimentacao') abrirFormularioMovimentacaoEstoque();
  if (nomeAcao==='edit-price' && produtoSelecionado) abrirFormularioPreco(produtoSelecionado);
  if (nomeAcao==='export-orders') exportarPedidosComoCsv('orders');
  if (nomeAcao==='export-report') exportarPedidosComoCsv('report');
  if (nomeAcao==='edit-pricing-rule') abrirFormularioRegraPrecificacao(estadoAplicacao.pricingRuleList.find(regra=>regra.id===Number(elementoAlvo.dataset.id)));
  if (nomeAcao==='delete-pricing-rule') {
    const regra=estadoAplicacao.pricingRuleList.find(itemLista=>itemLista.id===Number(elementoAlvo.dataset.id));
    if(regra && window.confirm(`Excluir a regra “${regra.name}”?`)){estadoAplicacao.pricingRuleList=estadoAplicacao.pricingRuleList.filter(itemLista=>itemLista.id!==regra.id);renderizarPaginaAtual();exibirAvisoTemporario('Regra removida nesta sessão.');}
  }
  if (nomeAcao==='toggle-notifications') { estadoAplicacao.notificationEnabled=!estadoAplicacao.notificationEnabled; renderizarPaginaAtual(); exibirAvisoTemporario(`Notificações ${estadoAplicacao.notificationEnabled?'ativadas':'pausadas'} nesta sessão.`); }
  if (nomeAcao==='settings-section') abrirSecaoConfiguracao(elementoAlvo.dataset.name);
  if (nomeAcao==='save-settings') salvarFormularioConfiguracoes();
  if (nomeAcao==='period-selector') return;
  if (nomeAcao==='view-order') {
    const pedido=listaPedidos.find(itemLista=>itemLista.id===idProduto);
    if (pedido) abrirModal(`Pedido #${pedido.id}`, `<div class="detail-list"><p><strong>Cliente:</strong> ${escaparHtml(pedido.customer)}</p><p><strong>Data:</strong> ${pedido.date}</p><p><strong>Itens:</strong> ${pedido.itemCount}</p><p><strong>Total:</strong> ${formatarMoeda(pedido.total)}</p><p><strong>Pagamento:</strong> ${escaparHtml(pedido.payment)}</p><p><strong>Status:</strong> ${escaparHtml(pedido.status)}</p></div>`, 'Fechar');
  }
  if (nomeAcao==='plans') abrirModalPlanos();
  if (nomeAcao==='help') abrirModalSuporte();
  if (nomeAcao==='profile-menu') abrirFormularioPerfil();
  if (nomeAcao==='notifications') abrirModalNotificacoes();
  if (nomeAcao==='mark-notifications-read') {estadoAplicacao.unreadNotificationCount=0;elementoModal.close();renderizarPaginaAtual();exibirAvisoTemporario('Notificações marcadas como lidas.');}
}

function processarEnvioModal(elementoFormulario) {
  const dadosFormulario=new FormData(elementoFormulario);
  if (dadosFormulario.has('movementType')) return processarEnvioMovimentacaoEstoque(elementoFormulario);
  if (dadosFormulario.has('name') && dadosFormulario.has('productId')) return processarEnvioFormularioProduto(elementoFormulario);
  if (dadosFormulario.has('cost') && dadosFormulario.has('price') && dadosFormulario.has('productId')) {
    const produto=catalogoProdutos.find(itemLista=>itemLista.id===Number(dadosFormulario.get('productId')));
    if (!produto) return exibirAvisoTemporario('Produto não encontrado.');
    produto.cost=Number(dadosFormulario.get('cost')); produto.price=Number(dadosFormulario.get('price'));
    elementoModal.close();renderizarPaginaAtual();exibirAvisoTemporario('Custo e preço atualizados nesta sessão.');return;
  }
  if (dadosFormulario.has('customer')) {
    const idPedido=Math.max(10426,...orderList.map(pedido=>pedido.id))+1;
    const agora=new Date();
    listaPedidos.unshift({id:idPedido,customer:dadosFormulario.get('customer').trim(),date:`Hoje, ${agora.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:estadoAplicacao.storeTimeZone})}`,daysAgo:0,itemCount:Number(dadosFormulario.get('itemCount')),total:Number(dadosFormulario.get('total')),payment:dadosFormulario.get('payment'),status:dadosFormulario.get('status')});
    estadoAplicacao.unreadNotificationCount++;
    estadoAplicacao.searchText='';estadoAplicacao.statusFilter='';document.querySelector('#global-search').value='';
    elementoModal.close();renderizarPaginaAtual();exibirAvisoTemporario(`Pedido #${idPedido} cadastrado nesta sessão.`);return;
  }
  if (dadosFormulario.has('ruleName')) {
    const idRegra=Number(dadosFormulario.get('ruleId'));
    const regraExistente=estadoAplicacao.pricingRuleList.find(regra=>regra.id===idRegra);
    const dadosRegra={id:idRegra||estadoAplicacao.nextPricingRuleId++,name:dadosFormulario.get('ruleName').trim(),margin:Number(dadosFormulario.get('margin')),category:dadosFormulario.get('category')};
    if(regraExistente) Object.assign(regraExistente,dadosRegra); else estadoAplicacao.pricingRuleList.push(dadosRegra);
    elementoModal.close();renderizarPaginaAtual();exibirAvisoTemporario('Regra de preço salva nesta sessão.');return;
  }
  if (dadosFormulario.has('profileName')) {
    estadoAplicacao.profileName=dadosFormulario.get('profileName').trim();estadoAplicacao.profileRole=dadosFormulario.get('profileRole').trim();
    elementoModal.close();renderizarPaginaAtual();exibirAvisoTemporario('Perfil atualizado nesta sessão.');return;
  }
  if (dadosFormulario.has('sectionName')) {
    const nomeSecao=dadosFormulario.get('sectionName');
    if(nomeSecao==='Perfil da loja'){estadoAplicacao.storeName=dadosFormulario.get('settingValue').trim();estadoAplicacao.storeEmail=dadosFormulario.get('storeEmail').trim();}
    if(nomeSecao==='Pagamentos') estadoAplicacao.settingSections.payments=dadosFormulario.get('settingValue').trim();
    if(nomeSecao==='Frete e entrega') estadoAplicacao.settingSections.shipping=dadosFormulario.get('settingValue').trim();
    if(nomeSecao==='Equipe e acessos') estadoAplicacao.settingSections.team=dadosFormulario.get('settingValue').trim();
    if(nomeSecao==='Preferências gerais'){estadoAplicacao.storeCurrency=dadosFormulario.get('settingValue');estadoAplicacao.storeTimeZone=dadosFormulario.get('timeZone');}
    elementoModal.close();renderizarPaginaAtual();exibirAvisoTemporario(`${nomeSecao} atualizado nesta sessão.`);return;
  }
  if (dadosFormulario.has('plan')) {
    estadoAplicacao.selectedPlan=dadosFormulario.get('plan');elementoModal.close();exibirAvisoTemporario(`${estadoAplicacao.selectedPlan} selecionado para esta demonstração.`);return;
  }
  elementoModal.close();
}

// 5. Eventos: navegação, busca, filtros, formulários e controles
document.querySelector('#navigation').addEventListener('click', evento => {
  const botaoNavegacao = evento.target.closest('[data-page]');
  if (botaoNavegacao) navegarParaPagina(botaoNavegacao.dataset.page);
});

document.querySelector('.topbar').addEventListener('click', evento => {
  const botaoAcao = evento.target.closest('[data-action]');
  if (!botaoAcao) return;
  if (botaoAcao.dataset.action==='toggle-menu') document.body.classList.toggle('menu-collapsed');
  if (botaoAcao.dataset.action==='notifications') abrirModalNotificacoes();
  if (botaoAcao.dataset.action==='profile-menu') abrirFormularioPerfil();
});

document.querySelector('.sidebar').addEventListener('click', evento => {
  const botaoAcao=evento.target.closest('[data-action]');
  if (botaoAcao) processarAcaoTela(botaoAcao.dataset.action,botaoAcao);
});

elementoTela.addEventListener('click', evento => {
  const linkPagina = evento.target.closest('[data-page-link]');
  if (linkPagina) { evento.preventDefault(); navegarParaPagina(linkPagina.dataset.pageLink); return; }
  const botaoAcao = evento.target.closest('[data-action]');
  if (botaoAcao) processarAcaoTela(botaoAcao.dataset.action, botaoAcao);
});

elementoTela.addEventListener('input', evento => {
  if (!evento.target.matches('.page-search')) return;
  estadoAplicacao.searchText = evento.target.value;
  const posicaoCursor = evento.target.selectionStart;
  renderizarPaginaAtual();
  const novoCampoBusca = elementoTela.querySelector('.page-search');
  novoCampoBusca?.focus();
  novoCampoBusca?.setSelectionRange(posicaoCursor,posicaoCursor);
});

elementoTela.addEventListener('change', evento => {
  if (evento.target.dataset.filter==='category') estadoAplicacao.categoryFilter=evento.target.value;
  if (evento.target.dataset.filter==='status') estadoAplicacao.statusFilter=evento.target.value;
  if (evento.target.matches('[data-filter]')) renderizarPaginaAtual();
  if (evento.target.matches('[data-order-status]')) {
    const pedido=listaPedidos.find(itemLista=>itemLista.id===Number(evento.target.dataset.orderStatus));
    pedido.status=evento.target.value;
    renderizarPaginaAtual();
    exibirAvisoTemporario(`Status do pedido #${pedido.id} atualizado nesta sessão.`);
  }
  if (evento.target.matches('[data-action="period-selector"]')) {
    estadoAplicacao.selectedPeriodDays=Number(evento.target.value);
    renderizarPaginaAtual();
    exibirAvisoTemporario(`Visão atualizada para os últimos ${estadoAplicacao.selectedPeriodDays} dias.`);
  }
});

document.querySelector('#global-search').addEventListener('input', evento => {
  estadoAplicacao.searchText=evento.target.value;
  if (['Produtos','Estoque','Precificação','Pedidos'].includes(estadoAplicacao.currentPage)) renderizarPaginaAtual();
});

document.querySelector('#global-search').addEventListener('keydown', evento => {
  if (evento.key==='Enter') {
    evento.preventDefault();
    const textoBuscaDigitado = evento.target.value;
    const produtosCorrespondentes=catalogoProdutos.some(produto=>`${produto.name} ${produto.code} ${produto.category}`.toLocaleLowerCase('pt-BR').includes(textoBuscaDigitado.toLocaleLowerCase('pt-BR')));
    navegarParaPagina(produtosCorrespondentes?'Produtos':'Pedidos');
    estadoAplicacao.searchText=textoBuscaDigitado;
    renderizarPaginaAtual();
    document.querySelector('#global-search').value=estadoAplicacao.searchText;
  }
});

elementoModal.addEventListener('click', evento => {
  if (evento.target===elementoModal || evento.target.closest('[data-action="close-modal"]')) {elementoModal.close();return;}
  const acaoModal=evento.target.closest('[data-action]');
  if(acaoModal) processarAcaoTela(acaoModal.dataset.action,acaoModal);
});

elementoModal.addEventListener('submit', evento => {
  if (evento.target.id!=='modal-form') return;
  evento.preventDefault();
  processarEnvioModal(evento.target);
});

elementoTela.addEventListener('submit', evento => {
  if (evento.target.id!=='settings-form') return;
  evento.preventDefault();
  salvarFormularioConfiguracoes();
});

// 6. Start the app on its overview screen
renderizarPaginaAtual();


