# Poliglota

Poliglota é um aplicativo de tradução em React que usa a API pública MyMemory.

Usa Vite em vez de Create React App, que foi descontinuado.

## Como usar

```bash
npm install
npm run dev     # servidor de desenvolvimento
npm test        # testes (Vitest + React Testing Library)
npm run build   # build de produção
```

## Observações

- A qualidade da tradução é a do MyMemory (API gratuita, com limite diário de uso).
- Tema claro e escuro: segue a preferência do sistema e pode ser alternado pelo botão no topo. Só a preferência de tema é guardada, no `localStorage` (chave `poliglota-theme`); nenhum texto ou tradução é salvo.
- Animações respeitam `prefers-reduced-motion`.
- Limite de 500 caracteres por tradução.
- Editar o texto de origem (ou trocar um idioma) invalida a tradução atual; é preciso clicar em Traduzir de novo.
- Cópia e leitura em voz dependem do suporte do navegador (Clipboard API e Web Speech API).
