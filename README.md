# Refúgio Real

Aplicativo responsivo para organizar a rotina, os gastos e os planos do casal.

## Identidade visual

A marca vetorial principal está em `public/logo.svg`. Os ícones rasterizados incluem `public/logo-192.png`, `public/logo-512.png`, `public/logo-maskable-512.png`, `public/apple-touch-icon.png` e `public/favicon.png`; `public/logo.png` também mantém a versão atual para compatibilidade.

## Formulários em dispositivos móveis

Os formulários de pastas, contas, cuidados do lar, lista de mercado e itens das pastas usam o componente compartilhado `BottomSheet`. O painel respeita a altura dinâmica do aparelho, mantém o conteúdo rolável e fixa as ações Salvar/Cancelar acima da área segura inferior.

## Funcionalidades

- Pastas e listas de compras com responsáveis e status.
- Contas fixas mensais, vencimentos e acompanhamento de pagamentos.
- Lista de mercado compartilhada em tempo real, com seções, sugestões e identificação de quem adicionou ou pegou cada item.
- Orçamento mensal por pasta/categoria, com limites gerais, acompanhamento de gastos e alertas de limite.
- Cuidados do lar com tarefas recorrentes.
- Planejamento de viagens e divisão de reservas.
- Lista de desejos com metas de economia.
- Orçamento de presentes de Natal por pessoa.
- Resumo financeiro mensal e gráfico de gastos por pasta.
- Histórico filtrável de compras e tarefas concluídas.
- Estimativa de preços por IA (Google Gemini 3.5 Flash-Lite).
- Login Google e dados compartilhados em tempo real pelo Firebase Authentication e Firestore.

## Firebase (configuração necessária)

O frontend usa a configuração web do projeto Firebase `nosso-lar-hub` em `src/firebase.js`. A `apiKey` da configuração web identifica o projeto e não substitui as regras de segurança. Não coloque credenciais de conta de serviço, chaves privadas ou segredos OAuth no código.

No Firebase Console, confirme:
1. Authentication > Sign-in method: habilite o provedor Google.
2. Authentication > Settings > Authorized domains: inclua `nosso-lar-hub.vercel.app` e os domínios usados em desenvolvimento/preview.
3. Firestore Database: crie o banco, se necessário.
4. Publique primeiro a versão multi-casas na Vercel. Só depois substitua as regras do Firestore pelas regras multi-casas fornecidas para este projeto, pois a versão anterior usa o documento legado e deixará de funcionar com as regras novas.

### Modelo multi-casas

Cada casa é um documento independente em `casas/{casaId}`. O ID é gerado com `crypto.randomUUID()`. O documento guarda o nome, UID do criador, data de criação, a lista `membros` com UIDs e `membrosInfo` para exibir nome, foto e e-mail dos integrantes. Os dados do aplicativo (pastas e itens, contas, cidade, cuidados, viagens, desejos, Natal, lista do mercado e limites de orçamento) ficam no próprio documento da casa e são sincronizados em tempo real com `onSnapshot`. O Histórico continua sendo calculado a partir das compras e tarefas.

O documento `usuarios/{uid}` associa cada usuário autenticado à sua casa por meio do campo `casaId`. O app lê o documento do próprio usuário, a casa indicada no perfil e, quando aplicável, o convite pelo código recebido. Para a migração, consulta o documento legado e um marcador fixo pelo ID exato. Não faz consultas para listar casas ou convites.

### Convites

Em Ajustes > Minha casa, um membro pode gerar um link de convite. O código é composto por dois UUIDs aleatórios, expira em sete dias e pode ser utilizado até duas vezes. O link pode ser copiado ou compartilhado pela Web Share API (por exemplo, WhatsApp em celulares). O convite pode ser cancelado em Ajustes, removendo seu documento em `convites/{codigo}`.

Quem abre o link guarda o código temporariamente no `sessionStorage`, faz login com Google e então confirma a entrada na casa. Se já pertencer a outra casa, o app pede confirmação antes de remover seu UID da casa anterior e adicioná-lo à nova. Convites são lidos somente pelo ID exato; o app não lista a coleção `convites`.

### Migração dos dados antigos

Se o documento legado `casais/nosso-lar` ainda contiver dados, o criador da primeira casa verá em Ajustes a opção **Trazer os dados da casa antiga**. A migração mescla os campos conhecidos no documento da nova casa e preserva o documento original. Um marcador lido pelo ID exato `convites/_legacy-migration-status` impede que uma segunda casa importe novamente o mesmo legado. A opção **Importar dados deste aparelho** continua disponível quando há dados antigos no `localStorage`; ela mescla listas e itens com os dados da casa atual e não apaga o armazenamento local.

### Segurança e observação sobre as regras

As regras multi-casas devem permitir que o usuário leia apenas seu documento em `usuarios/{uid}`, leia a casa pelo ID exato e escreva nos dados da casa somente quando seu UID estiver em `membros`. A coleção `convites` não deve permitir listagem. Não publique regras novas antes de a versão multi-casas estar implantada.

**Limitação conhecida das regras fornecidas:** a condição de atualização de `casas/{casaId}` também aceita uma atualização quando o UID autenticado aparece em `request.resource.data.membros`. Assim, alguém autenticado que descubra o ID de uma casa pode tentar adicionar a si mesmo sem consumir um convite. O ID aleatório reduz a exposição, mas não substitui validação de convite no servidor. Para um produto com maior escala, valide a entrada por uma função backend confiável.

## Uso com internet fraca e avisos do dia

O app registra um service worker somente na versão de produção. Ele mantém em cache o HTML de entrada e arquivos estáticos do próprio app (JavaScript, CSS, ícones e logos), usando resposta armazenada enquanto atualiza os arquivos em segundo plano. Rotas `/api`, autenticação e requisições a domínios externos, incluindo Firebase/Firestore e Google, não são armazenadas pelo service worker. Quando há uma versão nova, o app oferece **Nova versão disponível · Atualizar**.

O Firestore usa cache persistente local para permitir a leitura offline dos dados da casa que já foram carregados neste aparelho. Alterações offline podem sincronizar quando a conexão voltar. O cache local é específico do navegador/aparelho e não substitui backup.

Em Ajustes, o navegador pode oferecer **Instalar app**. No iPhone, use **Compartilhar > Adicionar à Tela de Início**. A opção **Notificações** pede permissão do navegador e mostra um resumo no máximo uma vez por dia, quando o app é aberto; esta etapa não implementa notificações push em segundo plano.

No topo do Painel, o cartão **Atenção hoje** separa contas atrasadas, contas que vencem hoje ou nos próximos três dias e tarefas de Cuidados do Lar com data de hoje ou anterior ainda não concluídas. Cada item exibe nome, valor ou data e responsável; contas pagas e tarefas concluídas são ignoradas. Se não houver pendências, o app mostra **Tudo em dia por aqui**. As datas seguem o calendário local do aparelho. O contador reúne essas pendências e aparece no ícone do Painel na navegação inferior do celular e no menu do computador.

## Mercado, orçamento e backup

A lista do Mercado e os limites de Orçamento são campos do documento `casas/{casaId}` e usam `useSharedData`, que recebe atualizações em tempo real pelo `onSnapshot`. A lista registra quem adicionou e quem marcou cada produto como pego, mantém sugestões dos nomes usados anteriormente na mesma casa e pode ser compartilhada pelo recurso nativo do navegador.

O Orçamento permite definir limites mensais por pasta, Contas, Viagens, Natal e Desejos, além de um limite geral opcional. Os gastos calculados são os itens comprados (pela data de compra) e as contas pagas (pela data de pagamento), usando o calendário local. Viagens, Natal e Desejos ficam disponíveis para limites, mas só entram no gasto quando houver lançamentos financeiros registrados para eles.

Em Ajustes, **Baixar backup** exporta pastas, itens, contas, cuidados, viagens, desejos, Natal, Mercado, Orçamento e cidade da casa atual para JSON, sem dados de login ou de outros usuários. A restauração valida o formato, mostra um resumo e permite mesclar ou substituir os dados da casa. A data do último download é guardada apenas no aparelho.

## Estimativa de preços (Vercel)

A estimativa usa a função serverless `api/estimate-price.js`, que chama `gemini-3.5-flash-lite`. Configure `GEMINI_API_KEY` nas variáveis de ambiente do projeto Vercel. A chave permanece no servidor e nunca é enviada ao navegador. A cidade usada para contextualizar as estimativas agora é compartilhada pelo Firestore.

## Executar

```bash
npm install
npm run dev
```

Para validar a versão de produção:

```bash
npm run build
npm run preview
```
