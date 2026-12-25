# Mobile: o Estud com cara de app

Levar para o Estud a navegação de celular do Molecando. O PWA (ícone, tela cheia, banner, guia do iPhone) já
veio, ver `Pwa.md`. Este documento é sobre o que acontece depois que o app abre.

## O que o Molecando faz

| Peça | Arquivo em `web/app/` | No Estud |
|---|---|---|
| Barra de baixo do admin | `components/admin/BottomNav.vue` | Fase 1 |
| Tela "Mais" com o resto do menu | `pages/admin/mais.vue` | Fase 1 |
| Toast no topo, para não cobrir a barra | `app.vue` | Fase 1 |
| Abertura animada e troca suave de tela | `components/AppSplash.vue`, `experimental.viewTransition` | Fase 2 |
| Versão nova na próxima troca de página | `plugins/atualizacao.client.ts` | Fase 2 |
| Lista em linhas, filtros em gaveta, botão flutuante | `components/admin/ListItem.vue`, `FilterBar.vue`, `Fab.vue` | Fase 3 |
| Bloqueio de zoom | `plugins/sem-zoom.client.ts` | Não levar (acessibilidade) |

## O problema dos menus

No Molecando são dois menus fixos, admin e vendedor, escritos à mão. No Estud o gestor tem um perfil de acesso
montado pela instituição, com qualquer combinação de permissões. Não dá para escrever um menu por perfil.

A barra é calculada:

1. Pega as telas que o usuário pode abrir. É o mesmo filtro de policies da sidebar.
2. Ordena pela prioridade do tipo de usuário (`utils/mobile-nav.ts`).
3. Até 3 telas: Home, as telas e Conta. Não existe "Mais".
4. Mais de 3: Home, as 3 primeiras e "Mais". O "Mais" lista o resto, nos grupos da sidebar.

| Usuário | Barra | No "Mais" |
|---|---|---|
| Professor | Home, Agenda, Turmas, Conta | não tem |
| Aluno | Home, Agenda, Turmas, Frequência, Mais | Documentos |
| Diretor (tudo) | Home, Turmas, Alunos, Calendário, Mais | 10 telas |
| Secretaria | Home, Turmas, Alunos, Calendário, Mais | Ofertas, Notificações |
| Coordenação | Home, Turmas, Professores, Cursos, Mais | Grades, Disciplinas |
| TI | Home, Segurança, Webhooks, Conta | não tem |
| RH (só professores) | Home, Professores, Conta | não tem |
| Gestor sem permissão | Home, Conta | não tem |
| Adm do Estud | a do perfil dele | grupo Admin a mais |

Secretaria, Coordenação, TI e RH são exemplos de perfis customizados.

Tela nova entra sozinha: basta o item na sidebar com a policy. Sem prioridade definida, vai para o fim da fila.

### Funcionalidades por instituição

O `Billing.md` prevê módulos ligados por instituição (`Feature`). Quando existir, vira mais um tipo de requisito
nas policies (`hasFeature`), e a sidebar, a barra e o "Mais" passam a respeitar sem mudança neles.

## Fases

### Fase 1: navegação (implementada)

- `MobileBottomNav`, abaixo de `lg`, onde a sidebar some. O botão de abrir a sidebar sai do celular.
- `/more`: conta, telas que não couberam, instalar app e documentação.
- `/my-classes`: turmas atuais do professor e do aluno. Na sidebar elas aparecem uma a uma, e na barra precisam de
  um destino só. O "Turmas" do breadcrumb deles, que não era link, agora leva para lá.
- Fim de cada tela e banner do PWA respeitam a altura da barra. Toasts vão para o topo.
- `viewport-fit=cover`, para a barra respeitar a área do gesto do iPhone. Falta testar num aparelho de verdade.

### Fase 2: sensação de app

- Abertura com o "e" do Estud sobre o violeta do manifest.
- Troca de tela com View Transitions e sem a barrinha de carregamento no celular.
- Versão nova na próxima troca de página. Antes, garantir que não descarta formulário aberto (chamada, notas).
- Tooltips desligados em tela de toque.

### Fase 3: telas

Uma por vez, na ordem de uso no celular:

1. **Listas** (turmas, alunos, professores): o `MobileDataCards` mostra uma linha por coluna, e cabem duas turmas
   e meia na tela. Trocar por linha com título, apoio e selo.
2. **Filtros**: busca e um botão "Filtros" que abre uma gaveta, no lugar de selects empilhados.
3. **Criar**: botão flutuante acima da barra.
4. **Agenda**: um dia por vez, com atalho para hoje. Hoje a semana rola de lado e corta a terceira coluna.
5. **Chamada do professor**: a tela que mais ganha com o celular na mão.

## Encontrado no caminho

A home do gestor sem a permissão de períodos diz "Nenhum aluno matriculado no período", mesmo com alunos. Ela não
consegue carregar os períodos e trata como vazio. Vale para o computador também, e não foi corrigida aqui.

## Decisões em aberto

1. A prioridade do gestor: Turmas, Alunos, Calendário, Professores, Ofertas, Notificações, Cursos...
2. Professor: a tela Turmas repete a lista que já está na home. Manter ou tirar da barra?
3. Aluno: Documentos fica sozinho no "Mais". Manter assim ou trocar com Frequência?
