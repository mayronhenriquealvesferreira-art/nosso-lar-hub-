# Nosso Lar Hub

Aplicativo responsivo para organizar a rotina, os gastos e os planos do casal.

## Funcionalidades

- Pastas e listas de compras com responsáveis e status.
- Contas fixas mensais, vencimentos e acompanhamento de pagamentos.
- Cuidados do lar com tarefas recorrentes.
- Planejamento de viagens e divisão de reservas.
- Lista de desejos com metas de economia.
- Orçamento de presentes de Natal por pessoa.
- Resumo financeiro mensal e gráfico de gastos por pasta.
- Histórico filtrável de compras e tarefas concluídas.
- Estimativa de preços por IA (Google Gemini 2.5 Flash) com aviso para confirmar antes de comprar.

Os dados do aplicativo são armazenados localmente no navegador (`localStorage`). A estimativa de preços usa uma função serverless da Vercel que chama a API do Google Gemini (`gemini-3.5-flash-lite`). Configure `GEMINI_API_KEY` nas variáveis de ambiente do projeto Vercel. A chave nunca é enviada ao navegador. Informe sua cidade em Ajustes para contextualizar as estimativas.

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
