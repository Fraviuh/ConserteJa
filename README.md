# ConserteJá — protótipo de apresentação

Protótipo navegável da app ConserteJá, feito com **Expo (React Native)**. Usa **dados fictícios**: ainda não tem backend, login real nem pagamento real.

Tem três "apps" na mesma base:

- **Cliente:** cadastro, categorias, novo pedido (descrição, fotos, data, endereço, valor), pagamento, acompanhamento com chat e avaliação.
- **Prestador:** novos pedidos por perto, aceitar/recusar, check-in e check-out, fotos, chat, histórico, carteira com saque Pix e perfil.
- **Admin:** dashboard, aprovação de prestadores, pedidos em tempo real e finanças.

As telas conversam entre si: um pedido criado no Cliente aparece no Prestador e no Admin enquanto a app estiver aberta.

## Como rodar no seu computador (Windows)

1. Instale o **Node.js LTS**: https://nodejs.org
2. Abra o terminal (PowerShell) nesta pasta e rode:

   ```
   npm install
   npx expo start
   ```

3. Para ver:
   - **No navegador:** aperte `w` no terminal.
   - **No celular:** instale o app **Expo Go** (Play Store / App Store) e leia o QR code que aparece no terminal. O celular e o computador precisam estar na mesma rede Wi‑Fi.

## Estrutura

```
src/
  app/            telas (cada arquivo é uma tela)
    index.tsx       boas-vindas e escolha de perfil
    cliente/        app do Cliente
    prestador/      app do Prestador
    admin/          painel Admin
  components/ui.tsx componentes visuais (botões, cartões, chat...)
  data/mock.ts      dados fictícios
  data/store.tsx    estado compartilhado do protótipo
  theme.ts          cores e formatação
```

## Próximos passos

- Ligar a um backend real (ex.: Supabase) no lugar de `src/data/`.
- Login real, upload real de fotos, mapas e notificações push.
- Integração com gateway de pagamento (Pix/cartão com split).

## Ver online (Vercel)

A versão web do protótipo é publicada na **Vercel** a cada push na `main`. A configuração está em `vercel.json`: a Vercel roda `npx expo export --platform web` e publica a pasta `dist`.

Para ligar pela primeira vez: em https://vercel.com, clique em **Add New → Project**, importe o repositório `ConserteJa` do GitHub e confirme (as configurações já vêm do `vercel.json`).
