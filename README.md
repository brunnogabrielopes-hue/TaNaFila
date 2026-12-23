#TáNaFila

Protótipo de aplicativo de fila virtual para barbearias. O cliente entra na fila pelo celular e acompanha a sua vez de onde estiver, sem precisar esperar dentro da barbearia. A barbearia gerencia a fila e a equipe em um painel próprio.

Projeto em fase de protótipo: os dados (barbearias, fotos, filas) ficam apenas na memória do navegador e não há back-end. Ao recarregar a página, eles somem. Só a escolha do modo do sistema fica salva no navegador.

Modos de funcionamento

Quem define como o sistema funciona é o usuário dev, pelo painel dev (login > "Acesso da equipe de desenvolvimento").

Modo	Para quem	O que acontece
QA (testes)	Equipe, em testes	Barbearias de demonstração, ferramentas para simular a fila e faixa "Ambiente de testes"
Marketplace	Vários clientes e várias barbearias	O cliente escolhe a barbearia numa lista. Só aparecem barbearias cadastradas
App exclusivo	Vários clientes e uma barbearia	O cliente já abre direto na barbearia, sem lista, favoritos ou filtros

Nesta versão, a escolha do modo fica salva no navegador do dev. Para valer para todos os usuários, ela precisa ficar em um servidor (próxima etapa).

Funcionalidades

Para o cliente

Apresentação do app, login e cadastro com foto de perfil
Lista de barbearias (marketplace) ou página direta da barbearia (app exclusivo)
Galeria de fotos, sobre, comodidades, Instagram, horário e barbeiros disponíveis
Escolha do serviço e do barbeiro, entrada na fila e acompanhamento da posição
Avisos de "você está a caminho" e "É sua vez", confirmação de chegada
Histórico de atendimentos com avaliação, perfil editável

Para a barbearia

Cadastro com até 10 fotos (a primeira é a capa), descrição, comodidades e Instagram
Painel com resumo do dia e Chamar Próximo
Fila de clientes com filtros, Chamar, Pular e Remover
Equipe de barbeiros com foto, acesso próprio (e-mail e senha), horário de almoço, Pausar e Reativar
Bloqueio do horário de almoço: o dono decide se cada barbeiro pode alterá-lo
O dono também pode atender como barbeiro: adiciona o próprio perfil e usa a fila de barbeiro com o mesmo login da barbearia
Ajustes: tempo médio, limite da fila, horário de funcionamento dia a dia (cada dia da semana pode abrir, fechar ou ficar fechado), notificações e dados da barbearia

Para o barbeiro (login em "Acessar como barbeiro")

Fila própria: clientes que escolheram o barbeiro e os de "primeiro disponível"
Chamar Próximo, iniciar, concluir ou cancelar o atendimento
Marcar o horário de almoço (se o dono permitir). Durante o almoço, ele não recebe chamadas nem aparece para novos clientes
Cada barbeiro atende um cliente por vez; vários barbeiros atendem ao mesmo tempo

Para o dev

Painel para escolher o modo do sistema e a barbearia do app exclusivo
Tecnologias
React 19
TypeScript
Vite
Tailwind CSS 4
Como rodar

Pré-requisito: Node.js instalado.

bash
# clonar o repositório
git clone https://github.com/brunnogabrielopes-hue/TaNaFila.git
cd TaNaFila

# instalar as dependências
npm install

# iniciar o servidor de desenvolvimento
npm run dev

Depois, abra http://localhost:8443 no navegador.

Acesso dev e variáveis de ambiente

Copie .env.example para .env e ajuste:

VITE_DEV_ACCESS_CODE: código do acesso dev. Em npm run dev, o padrão é tanafila-dev.
VITE_APP_MODE: modo inicial (qa, marketplace ou exclusive).

O código do acesso dev vai junto com o código publicado e pode ser visto por quem inspecionar o site. Ele é uma trava da prévia, não substitui login com servidor.

Se a porta 8443 estiver ocupada, rode com outra porta:

bash
# Linux / Mac
PORT=3000 npm run dev

# Windows (PowerShell)
$env:PORT=3000; npm run dev
Outros comandos
Comando	O que faz
npm run dev	Inicia o servidor de desenvolvimento
npm run build	Gera a versão de produção em dist/
npm run preview	Visualiza a versão de produção
Estrutura do projeto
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

Importante: a pasta .figma precisa manter o ponto no nome. Sem ela, o vite.config.ts não carrega e a página fica em branco.

Próximos passos
Back-end com banco de dados para guardar barbearias, fotos, filas e usuários
Perfis de acesso reais (cliente, barbearia e dev) e modo do sistema gravado no servidor
Atualização da fila em tempo real
Notificações push
Autor

Feito por brunnogabrielopes-hue.