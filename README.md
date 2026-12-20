# TáNaFila

Protótipo de aplicativo de **fila virtual para barbearias**. O cliente entra na fila pelo celular e acompanha a sua vez de onde estiver, sem precisar esperar dentro da barbearia. A barbearia gerencia a fila e a equipe em um painel próprio.

> Projeto em fase de protótipo: os dados ficam apenas na memória do navegador e não há back-end. Ao recarregar a página, tudo volta ao estado inicial.

## Funcionalidades

**Para o cliente**

- Apresentação do app com telas de boas-vindas
- Login e cadastro
- Lista de barbearias com distância, avaliação e tempo estimado de espera
- Filtros, favoritos e escolha de localização
- Escolha do serviço (corte, barba ou corte + barba) e do barbeiro
- Entrada na fila com posição e estimativa de tempo
- Notificações quando a vez estiver próxima
- Histórico de atendimentos e perfil editável

**Para a barbearia**

- Login e cadastro de estabelecimento
- Painel da fila: chamar, atender, concluir e cancelar clientes
- Cadastro e gerenciamento de barbeiros
- Histórico de atendimentos
- Configurações

## Tecnologias

- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) instalado.

```bash
# clonar o repositório
git clone https://github.com/brunnogabrielopes-hue/TaNaFila.git
cd TaNaFila

# instalar as dependências
npm install

# iniciar o servidor de desenvolvimento
npm run dev
```

Depois, abra `http://localhost:8443` no navegador.

Se a porta 8443 estiver ocupada, rode com outra porta:

```bash
# Linux / Mac
PORT=3000 npm run dev

# Windows (PowerShell)
$env:PORT=3000; npm run dev
```

### Outros comandos

| Comando           | O que faz                          |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Inicia o servidor de desenvolvimento |
| `npm run build`   | Gera a versão de produção em `dist/` |
| `npm run preview` | Visualiza a versão de produção     |

## Estrutura do projeto

```
TaNaFila/
├── .figma/        # configuração usada pelo vite.config.ts (não apagar)
├── public/        # imagens e ícones
├── src/
│   ├── App.tsx    # telas e lógica do app
│   ├── main.tsx   # ponto de entrada
│   └── index.css  # estilos globais e Tailwind
├── index.html
├── package.json
└── vite.config.ts
```

> **Importante:** a pasta `.figma` precisa manter o ponto no nome. Sem ela, o `vite.config.ts` não carrega e a página fica em branco.

## Próximos passos

- Back-end com banco de dados para guardar filas e usuários
- Autenticação real
- Atualização da fila em tempo real
- Notificações push

## Autor

Feito por [brunnogabrielopes-hue](https://github.com/brunnogabrielopes-hue).
