/* ================================================================
   VENDAHUB | PROTÓTIPO FUNCIONAL NO NAVEGADOR
   Os dados abaixo são exemplos e existem somente enquanto esta aba
   estiver aberta. Este app ainda não usa servidor nem banco de dados.
   ================================================================ */

// 1. Dados de demonstração e estado da interface
const productCatalog = [
  { id: 1, icon: '🎧', name: 'Fone Bluetooth Pro X1', code: 'FBX-001', category: 'Eletrônicos', quantity: 45, minimum: 20, cost: 98, price: 199.90 },
  { id: 2, icon: '⌚', name: 'Smartwatch Ultra', code: 'SWU-002', category: 'Eletrônicos', quantity: 12, minimum: 18, cost: 328, price: 499.90 },
  { id: 3, icon: '👕', name: 'Camiseta Premium', code: 'CMP-003', category: 'Vestuário', quantity: 120, minimum: 30, cost: 32, price: 79.90 },
  { id: 4, icon: '🧴', name: 'Garrafa Térmica 750ml', code: 'GTM-004', category: 'Casa e Cozinha', quantity: 8, minimum: 15, cost: 54, price: 89.90 },
  { id: 5, icon: '🎒', name: 'Mochila Executiva', code: 'MCE-005', category: 'Acessórios', quantity: 67, minimum: 20, cost: 155, price: 249.90 }
];

const orderList = [
  { id: 10427, customer: 'Mariana Costa', date: 'Hoje, 14:32', daysAgo: 0, itemCount: 3, total: 129.90, payment: 'Cartão', status: 'Em separação' },
  { id: 10426, customer: 'Rafael Mendes', date: 'Hoje, 13:58', daysAgo: 0, itemCount: 1, total: 89.90, payment: 'Pix', status: 'Enviado' },
  { id: 10425, customer: 'Beatriz Lima', date: 'Hoje, 12:41', daysAgo: 0, itemCount: 2, total: 249.90, payment: 'Cartão', status: 'Entregue' },
  { id: 10424, customer: 'Lucas Ferreira', date: 'Hoje, 11:17', daysAgo: 0, itemCount: 1, total: 79.90, payment: 'Pix', status: 'Aguardando pagamento' },
  { id: 10423, customer: 'Ana Paula Souza', date: 'Ontem, 18:06', daysAgo: 1, itemCount: 4, total: 389, payment: 'Boleto', status: 'Entregue' }
];

const pageDescriptions = {
  Dashboard: ['▥', 'Visão geral do seu negócio.'],
  Produtos: ['⬡', 'Gerencie seu catálogo de produtos de forma simples e eficiente.'],
  Estoque: ['▣', 'Acompanhe entradas, saídas e níveis de produtos.'],
  Pedidos: ['🛒', 'Gerencie e acompanhe os pedidos da sua loja.'],
  Financeiro: ['＄', 'Uma visão clara das entradas, saídas e resultados.'],
  Precificação: ['◇', 'Defina preços com confiança e acompanhe suas margens.'],
  Relatórios: ['▥', 'Transforme os dados da sua loja em decisões melhores.'],
  Configurações: ['⚙', 'Personalize sua loja e mantenha seus dados atualizados.']
};

const orderStatuses = ['Aguardando pagamento', 'Em separação', 'Enviado', 'Entregue', 'Cancelado'];
const appState = {
  currentPage: 'Dashboard', searchText: '', categoryFilter: '', statusFilter: '',
  notificationEnabled: true, unreadNotificationCount: 3, nextProductId: 6,
  selectedPeriodDays: 30, selectedPlan: 'Plano Pro', profileName: 'Victor', profileRole: 'Administrador',
  storeName: 'VendaHub Store', storeEmail: 'contato@vendahub.com.br',
  storeCurrency: 'BRL', storeTimeZone: 'America/Sao_Paulo',
  settingSections: { payments: 'Pix, cartão e boleto', shipping: 'Todo o Brasil', team: 'Victor — Administrador' },
  stockMovementList: [], pricingRuleList: [{ id: 1, name: 'Margem mínima', margin: 35, category: 'Todas as categorias' }],
  nextPricingRuleId: 2
};
const screenElement = document.querySelector('#screen');
const modalElement = document.querySelector('#app-modal');
const modalContentElement = document.querySelector('#modal-content');
const toastRegionElement = document.querySelector('#toast-region');

// 2. Formatação e componentes de interface reutilizáveis
function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: appState.storeCurrency });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function renderPageHeading(pageName, actionMarkup = '') {
  const [icon, description] = pageDescriptions[pageName];
  return `<div class="page-head"><div class="title-wrap"><div class="page-icon">${icon}</div><div><h1>${pageName}</h1><p>${description}</p></div></div>${actionMarkup}</div>`;
}

function renderMetric(icon, label, value, note, color = '') {
  return `<article class="metric ${color}"><div class="metric-icon">${icon}</div><div><label>${label}</label><strong>${value}</strong><small>${note}</small></div></article>`;
}

function renderActionButtons(productId) {
  return `<div class="actions"><button class="action" title="Ver produto" data-action="view-product" data-id="${productId}">◉</button><button class="action" title="Editar produto" data-action="edit-product" data-id="${productId}">✎</button><button class="action red" title="Excluir produto" data-action="delete-product" data-id="${productId}">×</button></div>`;
}

function renderTablePagination(itemCount) {
  return `<div class="table-foot"><span>Exibindo ${itemCount} registro${itemCount===1?'':'s'} desta demonstração</span></div>`;
}

function getOrdersInSelectedPeriod() {
  return orderList.filter(order => order.daysAgo <= appState.selectedPeriodDays);
}

function getMinimumMargin(categoryName) {
  const matchingRule = appState.pricingRuleList.find(rule=>rule.category===categoryName) || appState.pricingRuleList.find(rule=>rule.category==='Todas as categorias');
  return matchingRule?.margin ?? 35;
}

function renderPeriodSelector() {
  return `<select class="select" data-action="period-selector" aria-label="Filtrar período"><option value="7" ${appState.selectedPeriodDays===7?'selected':''}>Últimos 7 dias</option><option value="30" ${appState.selectedPeriodDays===30?'selected':''}>Últimos 30 dias</option><option value="90" ${appState.selectedPeriodDays===90?'selected':''}>Últimos 90 dias</option></select>`;
}

function showToast(message) {
  const toastElement = document.createElement('div');
  toastElement.className = 'toast';
  toastElement.textContent = message;
  toastRegionElement.append(toastElement);
  window.setTimeout(() => toastElement.remove(), 3200);
}

function openModal(title, fieldsMarkup, submitLabel = 'Salvar') {
  modalContentElement.innerHTML = `<div class="modal-heading"><div><h2 id="modal-title">${title}</h2><p>Alterações ficam somente nesta sessão de demonstração.</p></div><button type="button" class="modal-close" aria-label="Fechar" data-action="close-modal">×</button></div><form id="modal-form">${fieldsMarkup}<div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button type="submit" class="primary">${submitLabel}</button></div></form>`;
  modalElement.showModal();
}

function renderFilters(placeholder, showCategories = true) {
  const categories = [...new Set(productCatalog.map(product => product.category))];
  return `<div class="panel filters"><input class="input page-search" value="${escapeHtml(appState.searchText)}" placeholder="⌕  ${placeholder}" aria-label="Buscar"/>${showCategories ? `<select class="select" data-filter="category"><option value="">Todas as categorias</option>${categories.map(category => `<option ${appState.categoryFilter === category ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('')}</select>` : ''}<select class="select" data-filter="status"><option value="">Todos os status</option><option value="low" ${appState.statusFilter === 'low' ? 'selected' : ''}>Estoque baixo</option><option value="available" ${appState.statusFilter === 'available' ? 'selected' : ''}>Disponível</option></select></div>`;
}

function getFilteredProducts() {
  const normalizedSearch = appState.searchText.trim().toLocaleLowerCase('pt-BR');
  return productCatalog.filter(product => {
    const matchesSearch = !normalizedSearch || `${product.name} ${product.code} ${product.category}`.toLocaleLowerCase('pt-BR').includes(normalizedSearch);
    const matchesCategory = !appState.categoryFilter || product.category === appState.categoryFilter;
    const matchesStatus = !appState.statusFilter || (appState.statusFilter === 'low' ? product.quantity <= product.minimum : product.quantity > product.minimum);
    return matchesSearch && matchesCategory && matchesStatus;
  });
}

// 3. Telas do app
function renderDashboardPage() {
  const recentOrders = getOrdersInSelectedPeriod();
  const totalSales = recentOrders.reduce((sum, order) => sum + order.total, 0);
  const averageOrder = recentOrders.length ? totalSales / recentOrders.length : 0;
  const statusColors = ['#0866ee','#f18319','#f5a21a','#27b67a'];
  const statusCounts = orderStatuses.slice(0,4).map(status=>recentOrders.filter(order=>order.status===status).length);
  let gradientStop = 0;
  const statusGradient = statusCounts.map((count,index)=>{const nextStop=gradientStop+(count/Math.max(recentOrders.length,1)*100);const segment=`${statusColors[index]} ${gradientStop}% ${nextStop}%`;gradientStop=nextStop;return segment;}).join(',');
  return `${renderPageHeading('Dashboard', renderPeriodSelector())}<div class="metrics">${renderMetric('🛒', 'Vendas da demonstração', formatCurrency(totalSales), `${recentOrders.length} pedidos no período`)}${renderMetric('↗', 'Lucro estimado', formatCurrency(18230), 'Dado demonstrativo', 'green')}${renderMetric('▣', 'Pedidos de exemplo', recentOrders.length, 'Somente desta sessão', 'purple')}${renderMetric('★', 'Ticket médio', formatCurrency(averageOrder), 'Calculado no período', 'orange')}</div><div class="two-col"><div class="panel"><div class="panel-title">Desempenho de vendas</div><div class="panel-body"><div class="chart">${[42,58,72,65,82,96,84].map((height,index)=>`<div class="bar-group"><i class="bar" style="height:${height}%"></i><i class="bar alt" style="height:${Math.round(height*.6)}%"></i><small>${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][index]}</small></div>`).join('')}</div><div class="legend"><span><i></i>Vendas</span><span><i class="lg"></i>Lucro</span></div></div></div><div class="panel"><div class="panel-title">Pedidos por status</div><div class="panel-body"><div class="status-overview"><div class="donut" style="background:conic-gradient(${statusGradient})"><strong>${recentOrders.length}<small>Total</small></strong></div><div class="status-list">${orderStatuses.slice(0,4).map((status,index)=>`<div><i style="background:${statusColors[index]}"></i>${status}<b>${Math.round(statusCounts[index]/Math.max(recentOrders.length,1)*100)}%</b></div>`).join('')}</div></div></div></div></div><div class="spacer"></div><div class="two-col"><div class="panel"><div class="panel-title">Atividades recentes <a href="#" data-page-link="Pedidos">Ver pedidos →</a></div><div class="panel-body">${recentOrders.slice(0,4).map(order=>`<div class="activity"><span>📦</span><strong>Pedido #${order.id} · ${formatCurrency(order.total)}</strong><small>${order.date}</small><label class="pill blue">${escapeHtml(order.status)}</label></div>`).join('')||'<p class="empty-note">Nenhum pedido neste período.</p>'}</div></div><div class="panel"><div class="panel-title">Produtos em destaque <a href="#" data-page-link="Produtos">Ver todos →</a></div><div class="panel-body">${productCatalog.slice(0,3).map(product=>`<div class="list-row"><span><span class="thumb mini-thumb">${product.icon}</span>${escapeHtml(product.name)}</span><strong>${formatCurrency(product.price)}</strong></div>`).join('')}</div></div></div>`;
}

function renderProductRows(showStockDetails = false) {
  const filteredProducts = getFilteredProducts();
  if (!filteredProducts.length) return `<tr><td colspan="7" class="empty-note">Nenhum produto corresponde à busca.</td></tr>`;
  return filteredProducts.map(product => {
    const isLowStock = product.quantity <= product.minimum;
    const stockPercent = Math.min(Math.round(product.quantity / Math.max(product.minimum * 3, 1) * 100), 100);
    const stockBar = `<strong>${stockPercent}%</strong><div class="progress ${isLowStock?'low':''}"><i style="width:${stockPercent}%"></i></div>`;
    const detailColumns = showStockDetails
      ? `<td><strong>${product.quantity} un.</strong></td><td>${product.minimum} un.</td><td>${stockBar}</td>`
      : `<td><strong>${formatCurrency(product.price)}</strong></td><td><strong>${product.quantity}</strong><div class="progress ${isLowStock?'low':''}"><i style="width:${stockPercent}%"></i></div></td>`;
    return `<tr><td><div class="stock-name"><div class="thumb">${product.icon}</div><div>${escapeHtml(product.name)}<span class="sub">Cód: ${escapeHtml(product.code)}</span></div></div></td><td>${escapeHtml(product.category)}</td>${detailColumns}<td><span class="pill ${isLowStock?'warn':''}"><i class="dot"></i>${isLowStock?'Estoque baixo':'Ativo'}</span></td><td>${renderActionButtons(product.id)}</td></tr>`;
  }).join('');
}

function renderProductsPage() {
  return `${renderPageHeading('Produtos', '<button class="primary" data-action="new-product">＋ Novo Produto</button>')}<div class="metrics">${renderMetric('⬡','Total de produtos',productCatalog.length,'Nesta sessão')}${renderMetric('▣','Produtos ativos',productCatalog.filter(product=>product.quantity>product.minimum).length,'Acima do mínimo','green')}${renderMetric('⚠','Estoque baixo',productCatalog.filter(product=>product.quantity<=product.minimum).length,'Ação recomendada','red')}${renderMetric('◆','Margem média','42,8%','Dado demonstrativo','purple')}</div>${renderFilters('Buscar nome, código ou categoria...')}<div class="panel table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Categoria</th><th>Preço de venda</th><th>Estoque</th><th>Status</th><th>Ações</th></tr></thead><tbody>${renderProductRows(false)}</tbody></table>${renderTablePagination(getFilteredProducts().length)}</div>`;
}

function renderInventoryPage() {
  const movementsPanel = appState.stockMovementList.length ? `<div class="spacer"></div><div class="panel"><div class="panel-title">Movimentações recentes</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Tipo</th><th>Quantidade</th><th>Observação</th><th>Horário</th></tr></thead><tbody>${appState.stockMovementList.slice(0,8).map(movement=>`<tr><td>${escapeHtml(movement.productName)}</td><td><span class="pill ${movement.type==='Entrada'?'':'warn'}">${movement.type}</span></td><td>${movement.quantity} un.</td><td>${escapeHtml(movement.note||'—')}</td><td>${movement.time}</td></tr>`).join('')}</tbody></table></div></div>` : '';
  return `${renderPageHeading('Estoque', '<button class="primary" data-action="stock-movement">＋ Registrar movimentação</button>')}<div class="metrics">${renderMetric('▣','Itens cadastrados',productCatalog.reduce((sum,product)=>sum+product.quantity,0),'Unidades disponíveis')}${renderMetric('✓','Produtos saudáveis',productCatalog.filter(product=>product.quantity>product.minimum).length,'Acima do mínimo','green')}${renderMetric('⚠','Abaixo do mínimo',productCatalog.filter(product=>product.quantity<=product.minimum).length,'Requer atenção','orange')}${renderMetric('⌁','Valor em estoque',formatCurrency(productCatalog.reduce((sum,product)=>sum+product.quantity*product.cost,0)),'Custo estimado','purple')}</div>${renderFilters('Buscar produto ou código...')}<div class="panel table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Categoria</th><th>Disponível</th><th>Estoque mínimo</th><th>Nível</th><th>Status</th><th>Ações</th></tr></thead><tbody>${renderProductRows(true)}</tbody></table>${renderTablePagination(getFilteredProducts().length)}</div>${movementsPanel}`;
}

function renderOrdersPage() {
  const searchText = appState.searchText.toLocaleLowerCase('pt-BR');
  const filteredOrders = orderList.filter(order => `${order.id} ${order.customer} ${order.status}`.toLocaleLowerCase('pt-BR').includes(searchText) && (!appState.statusFilter || order.status === appState.statusFilter));
  return `${renderPageHeading('Pedidos', '<div class="head-actions"><button class="secondary" data-action="export-orders">⇩ Exportar</button><button class="primary" data-action="new-order">＋ Novo pedido</button></div>')}<div class="metrics">${renderMetric('▣','Pedidos na sessão',orderList.length,'Dados de demonstração')}${renderMetric('◷','Aguardando pagamento',orderList.filter(order=>order.status==='Aguardando pagamento').length,'Aguardam confirmação','orange')}${renderMetric('📦','Em separação',orderList.filter(order=>order.status==='Em separação').length,'Prontos para envio','purple')}${renderMetric('✓','Entregues',orderList.filter(order=>order.status==='Entregue').length,'Concluídos','green')}</div><div class="panel filters"><input class="input page-search" value="${escapeHtml(appState.searchText)}" placeholder="⌕  Buscar pedido ou cliente..."/><select class="select" data-filter="status"><option value="">Todos os status</option>${orderStatuses.map(status=>`<option ${appState.statusFilter===status?'selected':''}>${status}</option>`).join('')}</select></div><div class="panel table-wrap"><table class="data-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Itens</th><th>Total</th><th>Pagamento</th><th>Status</th><th>Ações</th></tr></thead><tbody>${filteredOrders.length ? filteredOrders.map(order=>`<tr><td><strong>#${order.id}</strong></td><td>${escapeHtml(order.customer)}</td><td>${order.date}</td><td>${order.itemCount} ${order.itemCount===1?'item':'itens'}</td><td>${formatCurrency(order.total)}</td><td>${escapeHtml(order.payment)}</td><td><select class="status-select" data-order-status="${order.id}">${orderStatuses.map(status=>`<option ${order.status===status?'selected':''}>${status}</option>`).join('')}</select></td><td><button class="action" title="Ver pedido" data-action="view-order" data-id="${order.id}">◉</button></td></tr>`).join('') : '<tr><td class="empty-note" colspan="8">Nenhum pedido encontrado.</td></tr>'}</tbody></table>${renderTablePagination(filteredOrders.length)}</div>`;
}

function renderFinancePage() {
  const periodOrders=getOrdersInSelectedPeriod();
  const salesTotal=periodOrders.reduce((sum,order)=>sum+order.total,0);
  return `${renderPageHeading('Financeiro',renderPeriodSelector())}<div class="metrics">${renderMetric('↗','Receita de exemplo',formatCurrency(salesTotal),`${periodOrders.length} pedidos no período`)}${renderMetric('＋','Lucro estimado',formatCurrency(salesTotal*.374),'Estimativa demonstrativa','green')}${renderMetric('↘','Despesas estimadas',formatCurrency(salesTotal*.26),'Estimativa demonstrativa','orange')}${renderMetric('▤','A receber',formatCurrency(periodOrders.filter(order=>order.status==='Aguardando pagamento').reduce((sum,order)=>sum+order.total,0)),'Pedidos aguardando','purple')}</div><div class="two-col"><div class="panel"><div class="panel-title">Fluxo financeiro</div><div class="panel-body"><div class="chart">${[55,70,62,84,66,92,79,100,71,88,95,80].map((height,index)=>`<div class="bar-group"><i class="bar" style="height:${height}%"></i><i class="bar alt" style="height:${Math.round(height*.55)}%"></i><small>${['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][index]}</small></div>`).join('')}</div><div class="legend"><span><i></i>Entradas</span><span><i class="lg"></i>Saídas</span></div></div></div><div class="panel"><div class="panel-title">Resumo demonstrativo</div><div class="panel-body"><div class="list-row"><span>Vendas de exemplo</span><strong>${formatCurrency(salesTotal)}</strong></div><div class="list-row"><span>Taxas estimadas</span><strong>${formatCurrency(salesTotal*.058)}</strong></div><div class="list-row"><span>Custos de produtos</span><strong>${formatCurrency(productCatalog.reduce((sum,product)=>sum+product.cost,0))}</strong></div><div class="list-row"><span>Lucro estimado</span><strong style="color:var(--green)">${formatCurrency(salesTotal*.374)}</strong></div></div></div></div><div class="spacer"></div><div class="panel"><div class="panel-title">Vendas no período selecionado</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Pagamento</th><th>Valor</th><th>Status</th></tr></thead><tbody>${periodOrders.map(order=>`<tr><td>#${order.id}</td><td>${escapeHtml(order.customer)}</td><td>${order.date}</td><td>${escapeHtml(order.payment)}</td><td>${formatCurrency(order.total)}</td><td><span class="pill blue">${escapeHtml(order.status)}</span></td></tr>`).join('')||'<tr><td colspan="6" class="empty-note">Sem vendas neste período.</td></tr>'}</tbody></table></div></div>`;
}

function renderPricingPage() {
  const averageMargin = productCatalog.length ? productCatalog.reduce((sum,product)=>sum+(product.price-product.cost)/product.price*100,0)/productCatalog.length : 0;
  const normalizedSearch = appState.searchText.toLocaleLowerCase('pt-BR');
  const filteredProducts = productCatalog.filter(product=>`${product.name} ${product.code}`.toLocaleLowerCase('pt-BR').includes(normalizedSearch));
  return `${renderPageHeading('Precificação', '<button class="primary" data-action="new-pricing-rule">＋ Nova regra de preço</button>')}<div class="metrics">${renderMetric('◈','Margem média',`${averageMargin.toFixed(1).replace('.',',')}%`,'Calculada do catálogo')}${renderMetric('＄','Produtos no catálogo',productCatalog.length,'Margens calculadas','green')}${renderMetric('⚠','Margem abaixo da meta',productCatalog.filter(product=>(product.price-product.cost)/product.price<getMinimumMargin(product.category)/100).length,'Avalie os preços','orange')}${renderMetric('↗','Lucro por unidade',formatCurrency(productCatalog.reduce((sum,product)=>sum+product.price-product.cost,0)),'Estimativa atual','purple')}</div><div class="panel filters"><input class="input page-search" value="${escapeHtml(appState.searchText)}" placeholder="⌕  Buscar produto..."/></div><div class="panel table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Custo</th><th>Preço atual</th><th>Lucro por unidade</th><th>Margem</th><th>Meta</th><th>Ações</th></tr></thead><tbody>${filteredProducts.map(product=>{const margin=(product.price-product.cost)/product.price*100;const targetMargin=getMinimumMargin(product.category);return `<tr><td><div class="stock-name"><div class="thumb">${product.icon}</div>${escapeHtml(product.name)}</div></td><td>${formatCurrency(product.cost)}</td><td><strong>${formatCurrency(product.price)}</strong></td><td>${formatCurrency(product.price-product.cost)}</td><td><span class="pill ${margin<targetMargin?'warn':''}">${margin.toFixed(1).replace('.',',')}%</span></td><td>${targetMargin}%</td><td><button class="action" title="Editar preço" data-action="edit-price" data-id="${product.id}">✎</button></td></tr>`;}).join('')||'<tr><td class="empty-note" colspan="7">Nenhum produto encontrado.</td></tr>'}</tbody></table>${renderTablePagination(filteredProducts.length)}</div><div class="spacer"></div><div class="panel"><div class="panel-title">Regras de preço <button class="text-button" data-action="new-pricing-rule">＋ Criar regra</button></div><div class="panel-body">${appState.pricingRuleList.map(rule=>`<div class="list-row"><span><strong>${escapeHtml(rule.name)}</strong><small class="sub">${escapeHtml(rule.category)} · margem mínima: ${rule.margin}%</small></span><div class="actions"><button class="action" title="Editar regra" data-action="edit-pricing-rule" data-id="${rule.id}">✎</button><button class="action red" title="Excluir regra" data-action="delete-pricing-rule" data-id="${rule.id}">×</button></div></div>`).join('')}</div></div>`;
}

function renderReportsPage() {
  const reportOrders=getOrdersInSelectedPeriod();
  const salesTotal=reportOrders.reduce((sum,order)=>sum+order.total,0);
  return `${renderPageHeading('Relatórios', `<div class="head-actions">${renderPeriodSelector()}<button class="secondary" data-action="export-report">⇩ Exportar CSV</button></div>`)}<div class="metrics">${renderMetric('↗','Vendas na demonstração',formatCurrency(salesTotal),`${reportOrders.length} pedidos no período`)}${renderMetric('▣','Pedidos realizados',reportOrders.length,'Nesta sessão','purple')}${renderMetric('◉','Produtos cadastrados',productCatalog.length,'Nesta sessão','green')}${renderMetric('◇','Ticket médio',formatCurrency(salesTotal/Math.max(reportOrders.length,1)),'Calculado do exemplo','orange')}</div><div class="two-col"><div class="panel"><div class="panel-title">Vendas por pedido</div><div class="panel-body"><div class="chart">${reportOrders.map(order=>`<div class="bar-group"><i class="bar" style="height:${Math.max(order.total/4,10)}%"></i><small>#${String(order.id).slice(-2)}</small></div>`).join('')}</div><div class="legend"><span><i></i>Valor dos pedidos</span></div></div></div><div class="panel"><div class="panel-title">Categorias no catálogo</div><div class="panel-body">${[...new Set(productCatalog.map(product=>product.category))].map(category=>`<div class="list-row"><span>${escapeHtml(category)}</span><strong>${productCatalog.filter(product=>product.category===category).length}</strong></div>`).join('')||'<p class="empty-note">Cadastre produtos para ver as categorias.</p>'}</div></div></div><p class="demo-note">Relatórios montados com os dados de demonstração desta sessão.</p>`;
}

function renderSettingsPage() {
  const settingSections=[['♙','Perfil da loja',appState.storeEmail],['▤','Pagamentos',appState.settingSections.payments],['▣','Frete e entrega',appState.settingSections.shipping],['♧','Notificações',appState.notificationEnabled?'Notificações ativadas':'Notificações pausadas'],['♙','Equipe e acessos',appState.settingSections.team],['⚙','Preferências gerais',`${appState.storeCurrency} · ${appState.storeTimeZone}`]];
  return `${renderPageHeading('Configurações', '<button class="primary" data-action="save-settings">Salvar alterações</button>')}<div class="settings-grid">${settingSections.map(([icon,name,description])=>`<article class="panel setting"><div class="metric-icon">${icon}</div><div><h3>${name}</h3><p>${description}</p></div>${name==='Notificações'?`<button class="toggle ${appState.notificationEnabled?'enabled':''}" aria-label="Alternar notificações" data-action="toggle-notifications"></button>`:`<button class="secondary" data-action="settings-section" data-name="${name}">Editar</button>`}</article>`).join('')}</div><div class="spacer"></div><form class="panel settings-form" id="settings-form"><div class="panel-title">Informações da loja</div><div class="panel-body settings-grid"><label>Nome da loja<input class="input" name="storeName" value="${escapeHtml(appState.storeName)}" required/></label><label>E-mail de contato<input class="input" name="storeEmail" type="email" value="${escapeHtml(appState.storeEmail)}" required/></label><label>Moeda<select class="select" name="currency"><option value="BRL" ${appState.storeCurrency==='BRL'?'selected':''}>Real brasileiro (BRL)</option><option value="USD" ${appState.storeCurrency==='USD'?'selected':''}>Dólar americano (USD)</option></select></label><label>Fuso horário<select class="select" name="timeZone"><option value="America/Sao_Paulo" ${appState.storeTimeZone==='America/Sao_Paulo'?'selected':''}>(GMT-03:00) Brasília</option><option value="UTC" ${appState.storeTimeZone==='UTC'?'selected':''}>(GMT+00:00) UTC</option></select></label></div></form><p class="demo-note">As preferências ficam somente nesta sessão, sem gravação em banco de dados.</p>`;
}

const pageRenderers = {
  Dashboard: renderDashboardPage,
  Produtos: renderProductsPage,
  Estoque: renderInventoryPage,
  Pedidos: renderOrdersPage,
  Financeiro: renderFinancePage,
  Precificação: renderPricingPage,
  Relatórios: renderReportsPage,
  Configurações: renderSettingsPage
};

function renderCurrentPage() {
  screenElement.innerHTML = pageRenderers[appState.currentPage]();
  document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === appState.currentPage));
  document.querySelector('#profile-name').textContent=appState.profileName;
  document.querySelector('#profile-role').textContent=appState.profileRole;
  document.querySelector('#profile-avatar').textContent=appState.profileName.trim().split(/\s+/).map(name=>name[0]).slice(0,2).join('').toUpperCase();
  const notificationCountElement=document.querySelector('#notification-count');
  notificationCountElement.textContent=appState.unreadNotificationCount;
  notificationCountElement.hidden=appState.unreadNotificationCount===0;
  document.querySelector('.nav-item[data-page="Pedidos"] .badge').textContent=orderList.length;
  document.title = `${appState.currentPage} — VendaHub`;
}

function navigateToPage(pageName) {
  if (!pageRenderers[pageName]) return;
  appState.currentPage = pageName;
  appState.searchText = '';
  appState.categoryFilter = '';
  appState.statusFilter = '';
  renderCurrentPage();
  document.querySelector('#global-search').value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. Formulários e ações do protótipo
function renderProductForm(product = {}) {
  const isEditing = Boolean(product.id);
  const categories = ['Eletrônicos','Vestuário','Casa e Cozinha','Acessórios'];
  return `<input type="hidden" name="productId" value="${product.id || ''}"/><div class="form-grid"><label>Nome do produto<input name="name" value="${escapeHtml(product.name || '')}" required maxlength="80" placeholder="Ex.: Fone Bluetooth"/></label><label>Código<input name="code" value="${escapeHtml(product.code || '')}" required maxlength="30" placeholder="Ex.: FBX-006"/></label><label>Categoria<select name="category" required>${categories.map(category=>`<option ${product.category===category?'selected':''}>${category}</option>`).join('')}</select></label><label>Preço de venda (${appState.storeCurrency})<input type="number" name="price" min="0.01" step="0.01" value="${product.price || ''}" required/></label><label>Custo (${appState.storeCurrency})<input type="number" name="cost" min="0" step="0.01" value="${product.cost || ''}" required/></label><label>Quantidade<input type="number" name="quantity" min="0" step="1" value="${product.quantity ?? 0}" required/></label><label>Estoque mínimo<input type="number" name="minimum" min="0" step="1" value="${product.minimum ?? 5}" required/></label></div>`;
}

function openProductForm(product = null) {
  openModal(product ? 'Editar produto' : 'Novo produto', renderProductForm(product || {}), product ? 'Salvar produto' : 'Adicionar produto');
}

function handleProductFormSubmit(formElement) {
  const formData = new FormData(formElement);
  const productId = Number(formData.get('productId'));
  const existingProduct = productCatalog.find(product => product.id === productId);
  const productCode = formData.get('code').trim().toUpperCase();
  if (productCatalog.some(product=>product.code.toUpperCase()===productCode && product.id!==productId)) {
    showToast('Esse código já está sendo usado por outro produto.');
    return;
  }
  const productData = {
    id: productId || appState.nextProductId++, icon: existingProduct?.icon || '📦',
    name: formData.get('name').trim(), code: productCode, category: formData.get('category'),
    price: Number(formData.get('price')), cost: Number(formData.get('cost')), quantity: Number(formData.get('quantity')), minimum: Number(formData.get('minimum'))
  };
  if (existingProduct) Object.assign(existingProduct, productData);
  else {
    productCatalog.unshift(productData);
    appState.searchText='';appState.categoryFilter='';appState.statusFilter='';
    document.querySelector('#global-search').value='';
  }
  modalElement.close();
  renderCurrentPage();
  showToast(existingProduct ? 'Produto atualizado nesta sessão.' : 'Produto adicionado nesta sessão.');
}

function openStockMovementForm() {
  if (!productCatalog.length) return showToast('Cadastre um produto antes de movimentar o estoque.');
  const productOptions = productCatalog.map(product=>`<option value="${product.id}">${escapeHtml(product.name)} — ${product.quantity} un.</option>`).join('');
  openModal('Registrar movimentação', `<div class="form-grid"><label>Produto<select name="productId" required>${productOptions}</select></label><label>Tipo de movimentação<select name="movementType"><option value="entry">Entrada</option><option value="exit">Saída</option></select></label><label>Quantidade<input name="quantity" type="number" min="1" step="1" value="1" required/></label><label>Observação<input name="note" maxlength="100" placeholder="Ex.: Reposição de fornecedor"/></label></div>`, 'Atualizar estoque');
}

function handleStockMovementSubmit(formElement) {
  const formData = new FormData(formElement);
  const product = productCatalog.find(item=>item.id===Number(formData.get('productId')));
  if (!product) return showToast('Selecione um produto válido.');
  const movementQuantity = Number(formData.get('quantity'));
  const isEntry = formData.get('movementType')==='entry';
  const wasLowStock=product.quantity<=product.minimum;
  const updatedQuantity = product.quantity + (isEntry ? movementQuantity : -movementQuantity);
  if (updatedQuantity < 0) return showToast('A saída não pode deixar o estoque negativo.');
  product.quantity = updatedQuantity;
  if(!wasLowStock && product.quantity<=product.minimum) appState.unreadNotificationCount++;
  appState.stockMovementList.unshift({productName:product.name,type:isEntry?'Entrada':'Saída',quantity:movementQuantity,note:formData.get('note').trim(),time:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:appState.storeTimeZone})});
  modalElement.close();
  renderCurrentPage();
  showToast(`Estoque de ${product.name} atualizado para ${product.quantity} unidades.`);
}

function openPriceForm(product) {
  openModal(`Preço: ${escapeHtml(product.name)}`, `<input type="hidden" name="productId" value="${product.id}"/><div class="form-grid"><label>Custo (${appState.storeCurrency})<input type="number" name="cost" min="0" step="0.01" value="${product.cost}" required/></label><label>Preço de venda (${appState.storeCurrency})<input type="number" name="price" min="0.01" step="0.01" value="${product.price}" required/></label></div>`, 'Atualizar preço');
}

function openOrderForm() {
  const paymentMethods=['Pix','Cartão','Boleto','Dinheiro'];
  openModal('Cadastrar pedido', `<div class="form-grid"><label>Nome do cliente<input name="customer" required maxlength="80" placeholder="Nome completo"/></label><label>Quantidade de itens<input name="itemCount" type="number" min="1" step="1" value="1" required/></label><label>Valor total (${appState.storeCurrency})<input name="total" type="number" min="0.01" step="0.01" required/></label><label>Forma de pagamento<select name="payment">${paymentMethods.map(payment=>`<option>${payment}</option>`).join('')}</select></label><label>Status<select name="status">${orderStatuses.map(status=>`<option>${status}</option>`).join('')}</select></label></div>`, 'Cadastrar pedido');
}

function openPricingRuleForm(rule = null) {
  const categories=['Todas as categorias',...new Set(productCatalog.map(product=>product.category))];
  openModal(rule?'Editar regra de preço':'Nova regra de preço', `<input type="hidden" name="ruleId" value="${rule?.id||''}"/><div class="form-grid"><label>Nome da regra<input name="ruleName" value="${escapeHtml(rule?.name||'')}" maxlength="60" required placeholder="Ex.: Margem para eletrônicos"/></label><label>Margem mínima (%)<input name="margin" type="number" min="1" max="95" step="1" value="${rule?.margin??35}" required/></label><label>Categoria<select name="category">${categories.map(category=>`<option ${rule?.category===category?'selected':''}>${escapeHtml(category)}</option>`).join('')}</select></label></div>`, 'Salvar regra');
}

function openProfileForm() {
  openModal('Perfil do administrador', `<div class="form-grid"><label>Nome<input name="profileName" value="${escapeHtml(appState.profileName)}" maxlength="50" required/></label><label>Função<input name="profileRole" value="${escapeHtml(appState.profileRole)}" maxlength="50" required/></label></div>`, 'Salvar perfil');
}

function openNotificationsModal() {
  const notifications=appState.notificationEnabled && appState.unreadNotificationCount ? [`${productCatalog.filter(product=>product.quantity<=product.minimum).length} produtos estão com estoque baixo.`,`${orderList.filter(order=>order.status==='Aguardando pagamento').length} pedido(s) aguardando pagamento.`] : [];
  const notificationMarkup=notifications.length?notifications.map(message=>`<p class="notification-item">🔔 &nbsp; ${message}</p>`).join(''):appState.notificationEnabled?'<p class="empty-note">Você já leu todas as notificações.</p>':'<p class="empty-note">Ative as notificações em Configurações para receber avisos.</p>';
  const notificationStatus=appState.notificationEnabled?'':'<p class="demo-note">As notificações estão pausadas. Ative-as em Configurações.</p>';
  const readButton=appState.notificationEnabled && appState.unreadNotificationCount?'<button type="button" class="secondary" data-action="mark-notifications-read">Marcar todas como lidas</button>':'';
  openModal('Notificações', `${notificationStatus}${notificationMarkup}${readButton}`, 'Fechar');
}

function saveSettingsForm() {
  const settingsForm=screenElement.querySelector('#settings-form');
  if (!settingsForm?.reportValidity()) return;
  const formData=new FormData(settingsForm);
  appState.storeName=formData.get('storeName').trim();
  appState.storeEmail=formData.get('storeEmail').trim();
  appState.storeCurrency=formData.get('currency');
  appState.storeTimeZone=formData.get('timeZone');
  renderCurrentPage();
  showToast('Configurações atualizadas nesta sessão.');
}

function openSettingsSection(sectionName) {
  const sectionFields={
    'Perfil da loja':`<label>Nome público da loja<input name="settingValue" value="${escapeHtml(appState.storeName)}" required/></label>`,
    'Pagamentos':`<label>Formas aceitas (separe por vírgula)<input name="settingValue" value="${escapeHtml(appState.settingSections.payments)}" required/></label>`,
    'Frete e entrega':`<label>Regiões de entrega<input name="settingValue" value="${escapeHtml(appState.settingSections.shipping)}" required/></label>`,
    'Equipe e acessos':`<label>Responsável e função<input name="settingValue" value="${escapeHtml(appState.settingSections.team)}" required/></label>`,
    'Preferências gerais':`<label>Moeda<select name="settingValue"><option value="BRL" ${appState.storeCurrency==='BRL'?'selected':''}>Real brasileiro (BRL)</option><option value="USD" ${appState.storeCurrency==='USD'?'selected':''}>Dólar americano (USD)</option></select></label><label>Fuso horário<select name="timeZone"><option value="America/Sao_Paulo" ${appState.storeTimeZone==='America/Sao_Paulo'?'selected':''}>Brasília</option><option value="UTC" ${appState.storeTimeZone==='UTC'?'selected':''}>UTC</option></select></label>`
  };
  if (sectionName==='Perfil da loja') return openModal(sectionName, `<div class="form-grid"><input type="hidden" name="sectionName" value="${sectionName}"/>${sectionFields[sectionName]}<label>E-mail de contato<input name="storeEmail" type="email" value="${escapeHtml(appState.storeEmail)}" required/></label></div>`, 'Salvar alterações');
  openModal(sectionName, `<input type="hidden" name="sectionName" value="${sectionName}"/><div class="form-grid">${sectionFields[sectionName]||'<p>Não há campos para esta seção.</p>'}</div>`, 'Salvar alterações');
}

function openSupportModal() {
  openModal('Ajuda e suporte', `<div class="detail-list"><p>Central de ajuda do VendaHub</p><p><strong>E-mail:</strong> <a href="mailto:suporte@vendahub.com.br">suporte@vendahub.com.br</a></p><p><strong>Horário:</strong> segunda a sexta, das 9h às 18h.</p></div>`, 'Fechar');
}

function openPlanModal() {
  const plans=[['Plano Essencial','R$ 49/mês'],['Plano Pro','R$ 99/mês'],['Plano Avançado','R$ 179/mês']];
  openModal('Planos VendaHub', `<div class="plan-options">${plans.map(([name,price])=>`<label class="plan-option"><input type="radio" name="plan" value="${name}" ${appState.selectedPlan===name?'checked':''}/><span><strong>${name}</strong><small>${price}</small></span></label>`).join('')}</div>`, 'Selecionar plano');
}

function exportOrdersAsCsv(exportType='orders') {
  const rows = exportType==='report'
    ? [['Tipo','Identificação','Descrição','Quantidade','Valor','Status'],...orderList.map(order=>['Pedido',`#${order.id}`,order.customer,order.itemCount,order.total,order.status]),...productCatalog.map(product=>['Produto',product.code,product.name,product.quantity,product.price,product.quantity<=product.minimum?'Estoque baixo':'Ativo'])]
    : [['Pedido','Cliente','Data','Itens','Total','Pagamento','Status'], ...orderList.map(order=>[order.id,order.customer,order.date,order.itemCount,order.total,order.payment,order.status])];
  const csvText = rows.map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(';')).join('\n');
  const downloadUrl = URL.createObjectURL(new Blob(['\ufeff'+csvText],{type:'text/csv;charset=utf-8'}));
  const downloadLink = Object.assign(document.createElement('a'),{href:downloadUrl,download:exportType==='report'?'vendahub-relatorio-demo.csv':'vendahub-pedidos-demo.csv'});
  downloadLink.click();
  window.setTimeout(()=>URL.revokeObjectURL(downloadUrl),1000);
  showToast(exportType==='report'?'Relatório CSV exportado.':'Pedidos CSV exportados.');
}

function handleScreenAction(actionName, targetElement) {
  const productId = Number(targetElement.dataset.id);
  const selectedProduct = productCatalog.find(product=>product.id===productId);
  if (actionName==='new-product') openProductForm();
  if (actionName==='new-order') openOrderForm();
  if (actionName==='new-pricing-rule') openPricingRuleForm();
  if (actionName==='edit-product' && selectedProduct) openProductForm(selectedProduct);
  if (actionName==='view-product' && selectedProduct) openModal(escapeHtml(selectedProduct.name), `<div class="detail-list"><p><strong>Código:</strong> ${escapeHtml(selectedProduct.code)}</p><p><strong>Categoria:</strong> ${escapeHtml(selectedProduct.category)}</p><p><strong>Preço:</strong> ${formatCurrency(selectedProduct.price)}</p><p><strong>Estoque:</strong> ${selectedProduct.quantity} unidades (mínimo: ${selectedProduct.minimum})</p></div>`, 'Fechar');
  if (actionName==='delete-product' && selectedProduct && window.confirm(`Excluir ${selectedProduct.name} desta demonstração?`)) { productCatalog.splice(productCatalog.indexOf(selectedProduct),1); renderCurrentPage(); showToast('Produto removido desta sessão.'); }
  if (actionName==='stock-movement') openStockMovementForm();
  if (actionName==='edit-price' && selectedProduct) openPriceForm(selectedProduct);
  if (actionName==='export-orders') exportOrdersAsCsv('orders');
  if (actionName==='export-report') exportOrdersAsCsv('report');
  if (actionName==='edit-pricing-rule') openPricingRuleForm(appState.pricingRuleList.find(rule=>rule.id===Number(targetElement.dataset.id)));
  if (actionName==='delete-pricing-rule') {
    const rule=appState.pricingRuleList.find(item=>item.id===Number(targetElement.dataset.id));
    if(rule && window.confirm(`Excluir a regra “${rule.name}”?`)){appState.pricingRuleList=appState.pricingRuleList.filter(item=>item.id!==rule.id);renderCurrentPage();showToast('Regra removida nesta sessão.');}
  }
  if (actionName==='toggle-notifications') { appState.notificationEnabled=!appState.notificationEnabled; renderCurrentPage(); showToast(`Notificações ${appState.notificationEnabled?'ativadas':'pausadas'} nesta sessão.`); }
  if (actionName==='settings-section') openSettingsSection(targetElement.dataset.name);
  if (actionName==='save-settings') saveSettingsForm();
  if (actionName==='period-selector') return;
  if (actionName==='view-order') {
    const order=orderList.find(item=>item.id===productId);
    if (order) openModal(`Pedido #${order.id}`, `<div class="detail-list"><p><strong>Cliente:</strong> ${escapeHtml(order.customer)}</p><p><strong>Data:</strong> ${order.date}</p><p><strong>Itens:</strong> ${order.itemCount}</p><p><strong>Total:</strong> ${formatCurrency(order.total)}</p><p><strong>Pagamento:</strong> ${escapeHtml(order.payment)}</p><p><strong>Status:</strong> ${escapeHtml(order.status)}</p></div>`, 'Fechar');
  }
  if (actionName==='plans') openPlanModal();
  if (actionName==='help') openSupportModal();
  if (actionName==='profile-menu') openProfileForm();
  if (actionName==='notifications') openNotificationsModal();
  if (actionName==='mark-notifications-read') {appState.unreadNotificationCount=0;modalElement.close();renderCurrentPage();showToast('Notificações marcadas como lidas.');}
}

function handleModalSubmit(formElement) {
  const formData=new FormData(formElement);
  if (formData.has('movementType')) return handleStockMovementSubmit(formElement);
  if (formData.has('name') && formData.has('productId')) return handleProductFormSubmit(formElement);
  if (formData.has('cost') && formData.has('price') && formData.has('productId')) {
    const product=productCatalog.find(item=>item.id===Number(formData.get('productId')));
    if (!product) return showToast('Produto não encontrado.');
    product.cost=Number(formData.get('cost')); product.price=Number(formData.get('price'));
    modalElement.close();renderCurrentPage();showToast('Custo e preço atualizados nesta sessão.');return;
  }
  if (formData.has('customer')) {
    const orderId=Math.max(10426,...orderList.map(order=>order.id))+1;
    const now=new Date();
    orderList.unshift({id:orderId,customer:formData.get('customer').trim(),date:`Hoje, ${now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:appState.storeTimeZone})}`,daysAgo:0,itemCount:Number(formData.get('itemCount')),total:Number(formData.get('total')),payment:formData.get('payment'),status:formData.get('status')});
    appState.unreadNotificationCount++;
    appState.searchText='';appState.statusFilter='';document.querySelector('#global-search').value='';
    modalElement.close();renderCurrentPage();showToast(`Pedido #${orderId} cadastrado nesta sessão.`);return;
  }
  if (formData.has('ruleName')) {
    const ruleId=Number(formData.get('ruleId'));
    const existingRule=appState.pricingRuleList.find(rule=>rule.id===ruleId);
    const ruleData={id:ruleId||appState.nextPricingRuleId++,name:formData.get('ruleName').trim(),margin:Number(formData.get('margin')),category:formData.get('category')};
    if(existingRule) Object.assign(existingRule,ruleData); else appState.pricingRuleList.push(ruleData);
    modalElement.close();renderCurrentPage();showToast('Regra de preço salva nesta sessão.');return;
  }
  if (formData.has('profileName')) {
    appState.profileName=formData.get('profileName').trim();appState.profileRole=formData.get('profileRole').trim();
    modalElement.close();renderCurrentPage();showToast('Perfil atualizado nesta sessão.');return;
  }
  if (formData.has('sectionName')) {
    const sectionName=formData.get('sectionName');
    if(sectionName==='Perfil da loja'){appState.storeName=formData.get('settingValue').trim();appState.storeEmail=formData.get('storeEmail').trim();}
    if(sectionName==='Pagamentos') appState.settingSections.payments=formData.get('settingValue').trim();
    if(sectionName==='Frete e entrega') appState.settingSections.shipping=formData.get('settingValue').trim();
    if(sectionName==='Equipe e acessos') appState.settingSections.team=formData.get('settingValue').trim();
    if(sectionName==='Preferências gerais'){appState.storeCurrency=formData.get('settingValue');appState.storeTimeZone=formData.get('timeZone');}
    modalElement.close();renderCurrentPage();showToast(`${sectionName} atualizado nesta sessão.`);return;
  }
  if (formData.has('plan')) {
    appState.selectedPlan=formData.get('plan');modalElement.close();showToast(`${appState.selectedPlan} selecionado para esta demonstração.`);return;
  }
  modalElement.close();
}

// 5. Eventos: navegação, busca, filtros, formulários e controles
document.querySelector('#navigation').addEventListener('click', event => {
  const navigationButton = event.target.closest('[data-page]');
  if (navigationButton) navigateToPage(navigationButton.dataset.page);
});

document.querySelector('.topbar').addEventListener('click', event => {
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  if (actionButton.dataset.action==='toggle-menu') document.body.classList.toggle('menu-collapsed');
  if (actionButton.dataset.action==='notifications') openNotificationsModal();
  if (actionButton.dataset.action==='profile-menu') openProfileForm();
});

document.querySelector('.sidebar').addEventListener('click', event => {
  const actionButton=event.target.closest('[data-action]');
  if (actionButton) handleScreenAction(actionButton.dataset.action,actionButton);
});

screenElement.addEventListener('click', event => {
  const pageLink = event.target.closest('[data-page-link]');
  if (pageLink) { event.preventDefault(); navigateToPage(pageLink.dataset.pageLink); return; }
  const actionButton = event.target.closest('[data-action]');
  if (actionButton) handleScreenAction(actionButton.dataset.action, actionButton);
});

screenElement.addEventListener('input', event => {
  if (!event.target.matches('.page-search')) return;
  appState.searchText = event.target.value;
  const cursorPosition = event.target.selectionStart;
  renderCurrentPage();
  const newSearchInput = screenElement.querySelector('.page-search');
  newSearchInput?.focus();
  newSearchInput?.setSelectionRange(cursorPosition,cursorPosition);
});

screenElement.addEventListener('change', event => {
  if (event.target.dataset.filter==='category') appState.categoryFilter=event.target.value;
  if (event.target.dataset.filter==='status') appState.statusFilter=event.target.value;
  if (event.target.matches('[data-filter]')) renderCurrentPage();
  if (event.target.matches('[data-order-status]')) {
    const order=orderList.find(item=>item.id===Number(event.target.dataset.orderStatus));
    order.status=event.target.value;
    renderCurrentPage();
    showToast(`Status do pedido #${order.id} atualizado nesta sessão.`);
  }
  if (event.target.matches('[data-action="period-selector"]')) {
    appState.selectedPeriodDays=Number(event.target.value);
    renderCurrentPage();
    showToast(`Visão atualizada para os últimos ${appState.selectedPeriodDays} dias.`);
  }
});

document.querySelector('#global-search').addEventListener('input', event => {
  appState.searchText=event.target.value;
  if (['Produtos','Estoque','Precificação','Pedidos'].includes(appState.currentPage)) renderCurrentPage();
});

document.querySelector('#global-search').addEventListener('keydown', event => {
  if (event.key==='Enter') {
    event.preventDefault();
    const enteredSearchText = event.target.value;
    const matchingProducts=productCatalog.some(product=>`${product.name} ${product.code} ${product.category}`.toLocaleLowerCase('pt-BR').includes(enteredSearchText.toLocaleLowerCase('pt-BR')));
    navigateToPage(matchingProducts?'Produtos':'Pedidos');
    appState.searchText=enteredSearchText;
    renderCurrentPage();
    document.querySelector('#global-search').value=appState.searchText;
  }
});

modalElement.addEventListener('click', event => {
  if (event.target===modalElement || event.target.closest('[data-action="close-modal"]')) {modalElement.close();return;}
  const modalAction=event.target.closest('[data-action]');
  if(modalAction) handleScreenAction(modalAction.dataset.action,modalAction);
});

modalElement.addEventListener('submit', event => {
  if (event.target.id!=='modal-form') return;
  event.preventDefault();
  handleModalSubmit(event.target);
});

screenElement.addEventListener('submit', event => {
  if (event.target.id!=='settings-form') return;
  event.preventDefault();
  saveSettingsForm();
});

// 6. Start the app on its overview screen
renderCurrentPage();
