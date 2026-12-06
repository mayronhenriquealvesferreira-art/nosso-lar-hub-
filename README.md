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
- Estimativa simulada de preços com aviso para confirmar antes de comprar.

Os dados são armazenados localmente no navegador (`localStorage`). A estimativa de preços é demonstrativa; a integração futura com a API Muse/Meta deverá ocorrer por um servidor próprio, sem expor credenciais no navegador.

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
