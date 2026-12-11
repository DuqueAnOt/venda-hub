# VendaHub — protótipo funcional

App de demonstração feito com HTML, CSS e JavaScript puro. Abra `index.html` no navegador ou sirva esta pasta com um servidor estático.

## O que dá para fazer

- Navegar pelas oito telas e usar a busca global e os filtros.
- Criar, editar, consultar e remover produtos e pedidos.
- Registrar entradas e saídas de estoque e consultar o histórico da sessão.
- Alterar status de pedidos, custos, preços e regras de margem.
- Filtrar os períodos dos relatórios e exportar arquivos CSV.
- Editar o perfil, os dados da loja, preferências e notificações.
- Abrir as opções de plano e a central de suporte.

## Limite desta versão

O perfil inicial é Victor. Produtos, pedidos e preferências vivem apenas na memória da página. Atualizar ou fechar a aba restaura os dados de demonstração. Não há API nem conexão com banco de dados.

## Organização do código

- `index.html`: estrutura da página, navegação, busca global e contêineres de modal e avisos.
- `styles.css`: identidade visual e estilos das telas.
- `interactions.css`: modais, formulários, avisos e estados interativos.
- `app.js`: dados iniciais, estado da interface, renderização das telas, formulários e eventos do navegador. As seções numeradas ajudam a localizar cada parte.
