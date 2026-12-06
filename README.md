# Nosso Lar Hub

Aplicativo web responsivo para organizar gastos e tarefas da casa em casal.

## Tecnologias

- React 18
- Vite
- Tailwind CSS
- Lucide React para ícones
- localStorage para salvar os dados neste navegador

## Como executar

É necessário ter Node.js instalado.

```bash
npm install
npm run dev
```

Abra no navegador o endereço local exibido pelo Vite (normalmente `http://localhost:5173`).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Dados e logo

Os dados são armazenados localmente no navegador utilizado. Eles não são sincronizados entre dispositivos ou usuários. Para adicionar a identidade visual, coloque o arquivo `logo.png` dentro de `public/`.

Esta primeira etapa não inclui autenticação, banco de dados, compartilhamento, estimativas por IA, gráficos, notificações ou histórico.
