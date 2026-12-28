# BicoControl

Contador de diárias para quem trabalha por dia em várias empresas: marca os dias num calendário,
soma quanto há a receber e controla o que já foi pago.

Next.js (App Router) com exportação estática. Não há backend: os dados ficam no `localStorage` do
aparelho, com backup manual em `.json`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o site estático em `out/` |
| `npm run preview` | Serve a pasta `out/` localmente |
| `npm test` | Testes das regras de negócio |
| `npm run lint` / `npm run typecheck` | Verificações de código |

## Deploy

Na Vercel, use o preset **Next.js** com as opções padrão. Não precisa de variáveis de ambiente.

## Organização

- `app/`: layout, página única, manifest e ícones.
- `components/`: interface. O app só é montado no navegador (`AppLoader`).
- `state/`: tipos, reducer, seletores, validação e gravação no `localStorage`.
- `lib/`: datas, dinheiro (em centavos inteiros), relatório e paleta.
- `styles/`: tokens e CSS.
- `public/sw.js`: service worker para uso offline.
