# ConserteJá — MVP para validação

Marketplace de reparos residenciais com **preço fechado**, feito com **Expo (React Native)**. Três frentes na mesma base:

- **App Cliente:** cadastro com validação (CPF, celular, e-mail, termos), cartão ou Pix, busca e categorias com tabela de preços, novo pedido com fotos, data/horário e endereço por CEP ou localização, pagamento (cartão ou Pix), acompanhamento com linha do tempo, chat triplo, localização opcional, avaliação e central de suporte.
- **App Prestador:** cadastro em etapas (dados, documentos, especialidades, raio, chave Pix), análise pelo Admin, pedidos da sua especialidade e região, aceitar/recusar, check-in/check-out, fotos, chat, avaliação do cliente, carteira com saldo real e solicitação de saque Pix, agenda editável.
- **Painel Admin (web):** métricas calculadas dos dados, alertas, pedidos com chat triplo e intervenção como Suporte, chamados, aprovação/bloqueio de prestadores e clientes, finanças com aprovação de saques e comissão, equipe com papéis e permissões, comissão e termos de uso configuráveis.

Ainda **não há backend**: os dados ficam no `localStorage` do navegador e são compartilhados entre os três ambientes (e entre abas abertas). Pagamentos são simulados. Use **Resetar demo** na barra superior para voltar aos dados iniciais.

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
  app/                 telas (cada arquivo é uma tela)
    index.tsx            acesso rápido aos três ambientes
    cliente/             app do Cliente
    prestador/           app do Prestador
    admin/               painel Admin (menu lateral no desktop)
  components/          componentes visuais, toasts, barra de ambiente, formulários
  data/
    tipos.ts             modelo de dados
    catalogo.ts          categorias e tabela de preços
    seed.ts              dados iniciais da operação piloto
    store.tsx            base única + ações (persistida no localStorage)
    consultas.ts         saldos, notas e métricas calculadas
  lib/                 validações, formatação e recursos do navegador
  theme.ts             cores e formatação
```

## Contas de demonstração

Senha de todas: `demo1234` (também há botões de entrada rápida nas telas de login).

- Clientes: ana.souza@demo.conserteja.app, marcos.pereira@…, juliana.rocha@…
- Prestadores: carlos.lima@… (Elétrica/Hidráulica, ativo), renata.alves@… (Climatização, ativa), joao.batista@… (Montagem, em análise), paulo.henrique@… (documentos pendentes)
- Cartão de teste: 4111 1111 1111 1111. Cartões terminados em 0002 são recusados.

## Próximos passos

- Ligar a um backend real (ex.: Supabase): cada ação de `src/data/store.tsx` vira uma chamada de API.
- Autenticação real, armazenamento de fotos/documentos em nuvem, mapas e notificações push.
- Integração com gateway de pagamento (Pix/cartão com split e repasse automático).

## Ver online (Vercel)

A versão web é publicada na **Vercel** a cada push na `main`. A configuração está em `vercel.json`: a Vercel roda `npx expo export --platform web` e publica a pasta `dist`.

Para ligar pela primeira vez: em https://vercel.com, clique em **Add New → Project**, importe o repositório `ConserteJa` do GitHub e confirme (as configurações já vêm do `vercel.json`).
