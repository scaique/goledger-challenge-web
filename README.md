# GoLedger Challenge — Web

Interface web para catalogar TV Shows em uma aplicação blockchain, desenvolvida como desafio técnico para o processo seletivo da GoLedger.

## Tecnologias

- [Next.js 16](https://nextjs.org/) (App Router)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Axios](https://axios-http.com/)
- [Lucide React](https://lucide.dev/)
- TypeScript

## Funcionalidades

- Cadastro, edição e exclusão de TV Shows
- Cadastro, edição e exclusão de Temporadas por Show
- Cadastro, edição e exclusão de Episódios por Temporada
- Criação e gerenciamento de Watchlists com seleção de Shows

## Como rodar localmente

### Pré-requisitos

- Node.js 18+
- npm

### Instalação

```bash
git clone https://github.com/SEU_USUARIO/goledger-challenge-web.git
cd goledger-challenge-web
npm install
```

### Variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_API_URL=http://ec2-50-19-36-138.compute-1.amazonaws.com
NEXT_PUBLIC_API_USER=seu_usuario
NEXT_PUBLIC_API_PASS=sua_senha
```

### Rodando

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).
