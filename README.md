# Nosso Lar Hub

Aplicativo responsivo para organizar a rotina, os gastos e os planos do casal.

## Identidade visual\n\nA marca vetorial principal está em `public/logo.svg`. `public/logo.png` é mantido como alternativa legada para navegadores e dispositivos que não renderizem SVG.\n\n## Funcionalidades

- Pastas e listas de compras com responsáveis e status.
- Contas fixas mensais, vencimentos e acompanhamento de pagamentos.
- Cuidados do lar com tarefas recorrentes.
- Planejamento de viagens e divisão de reservas.
- Lista de desejos com metas de economia.
- Orçamento de presentes de Natal por pessoa.
- Resumo financeiro mensal e gráfico de gastos por pasta.
- Histórico filtrável de compras e tarefas concluídas.
- Estimativa de preços por IA (Google Gemini 3.5 Flash-Lite).
- Login Google e dados compartilhados em tempo real pelo Firebase Authentication e Firestore.

## Firebase (configuração necessária)

O frontend usa a configuração web do projeto Firebase `nosso-lar-hub` em `src/firebase.js`. A `apiKey` da configuração web identifica o projeto Firebase e não substitui as regras de segurança. Não coloque credenciais de conta de serviço, chaves privadas ou segredos OAuth no código.

No console Firebase, confirme:
1. Authentication > Sign-in method: habilite o provedor Google.
2. Authentication > Settings > Authorized domains: inclua `nosso-lar-hub.vercel.app` e os domínios usados em desenvolvimento/preview.
3. Firestore Database: mantenha as regras já publicadas. Esta implementação não altera regras do banco.
4. Publique a aplicação na Vercel com o domínio `nosso-lar-hub.vercel.app`.

Os dados do casal são guardados no documento `casais/nosso-lar`. Pastas, contas, cidade, tarefas de Cuidados do Lar, viagens, desejos e presentes de Natal são campos do mesmo documento e sincronizam com `onSnapshot`. O Histórico é calculado a partir das compras e tarefas, portanto não precisa de uma coleção independente.

### Importar dados antigos

Após entrar com Google, Ajustes mostra **Importar dados deste aparelho** sempre que encontrar dados locais antigos no aparelho, mesmo que o documento compartilhado já tenha conteúdo. A importação mescla listas e itens, preserva o que já existe no espaço do casal e evita duplicar registros com o mesmo identificador. Para campos simples, o valor já compartilhado tem prioridade. O `localStorage` não é apagado. Se os dois aparelhos tiverem dados diferentes, importe cada aparelho para reunir os registros.

### Restringir o Firestore aos dois e-mails do casal depois

As regras atuais, conforme configuração informada, permitem leitura e escrita a qualquer usuário autenticado. Isso é amplo demais para dados pessoais. Quando os dois e-mails definitivos estiverem confirmados, substitua a regra genérica por uma verificação explícita de allowlist, por exemplo:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /casais/nosso-lar {
      allow read, write: if request.auth != null
        && request.auth.token.email in [
          "EMAIL_1_DO_CASAL",
          "EMAIL_2_DO_CASAL"
        ];
    }
  }
}
```

Troque os dois placeholders pelos e-mails reais e publique as regras no Firebase Console. Não use essa regra de exemplo sem preencher os e-mails corretos. Não é necessário criar credenciais privadas no frontend.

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
