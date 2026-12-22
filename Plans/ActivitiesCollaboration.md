# Planos de aula, atividades e entregas colaborativas

Refinar o fluxo que já existe (professor planeja a aula e publica a atividade, aluno entrega, comenta e
envia arquivos) e acrescentar **menções em comentários** e **atividades em grupo**. No final, um post no
LinkedIn.

**Status:** em revisão. Nada foi implementado.

## Decisões para revisar

Cada item já tem uma recomendação, e o resto do documento a assume. Basta marcar o que mudar.

| # | Pergunta | Recomendação |
|---|---|---|
| 1 | O que define o grupo? | O grupo é explícito. Mencionar **avisa** alguém, mas não dá acesso à entrega |
| 2 | Quem monta os grupos? | Só o professor nesta versão. Aluno montar o próprio grupo fica para depois |
| 3 | A nota é do grupo ou de cada um? | A nota vale para o grupo, e o professor pode ajustar a de um integrante |
| 4 | Comentar é o mesmo que entregar? | Não. Entregar passa a ser uma ação própria |
| 5 | Entrega depois do prazo? | Aceita e marca como "Atrasada". O professor decide o que fazer com a nota |
| 6 | Arquivos das entregas continuam públicos? | Não. Vão para o bucket privado (é a parte mais cara, ver fase 5) |
| 7 | `@turma` entra agora? | Sim, só para o professor e só no plano de aula e na descrição da atividade |
| 8 | Num comentário de grupo, quem é notificado? | Com menção, só os mencionados. Sem menção, o grupo todo. O professor só é avisado se for mencionado ou quando houver entrega |

## Como está hoje

**Professor**
- Planeja a aula num editor rico (Markdown, até 10.000 caracteres), com imagens (5 MB) e PDFs (10 MB).
- Cria e edita atividades com nota, tipo, peso e prazo. Ao editar, escolhe se notifica a turma.
- Abre a entrega de cada aluno num modal, onde comenta, dá nota e muda o status.

**Aluno**
- Vê o plano de aula e a atividade.
- Comenta na própria entrega, com imagens e PDFs, até o professor finalizar.

**Menções**
- O `GET classes/{classId}/mentionables` existe e devolve os alunos da turma.
- O `@` já funciona no plano de aula e na descrição da atividade, mas **só visualmente**: ninguém é notificado.
- Nos comentários da entrega não há menção, nem para o aluno nem para o professor.

## Problemas encontrados

| # | Problema | Onde |
|---|---|---|
| P1 | Qualquer comentário do aluno muda a entrega de "Pendente" para "Correção". Uma dúvida conta como entrega e some das pendências do aluno | `ClassActivityWork.AddEntry` |
| P2 | O prazo não tem efeito nas entregas: dá para entregar depois sem nenhum sinal de atraso | `CreateClassActivityWorkCommentService` |
| P3 | O professor não consegue anexar arquivo na correção, embora a API documente que o comentário aceita imagens e PDFs | `WorkModal.vue` |
| P4 | Ninguém é avisado de comentário, nota ou finalização. Só atividade nova ou alterada gera notificação | `NotificationType` |
| P5 | O status da atividade nunca sai de "Pendente". "Publicada" e "Finalizada" existem no enum, mas nenhum código as usa | `ClassActivity.Status` |
| P6 | Arquivos de entregas ficam num bucket público: quem tiver o link abre, mesmo sem login | `StorageContainer.IsPublic` |
| P7 | Arquivo enviado e depois descartado no editor fica no storage para sempre | os três `Create...File` |
| P8 | Título e descrição da atividade só são validados no front. A API aceita vazio ou sem limite de tamanho | `CreateClassActivityService`, `UpdateClassActivityService` |
| P9 | Depois da turma finalizada ainda dá para comentar e mudar nota, sem efeito na nota final já calculada | os serviços de comentário e de entrada |
| P10 | A lista de mencionáveis não traz professores e inclui a própria pessoa | `GetClassMentionablesService` |
| P11 | A regra de tipos e tamanhos de arquivo está copiada em três serviços | os três `Create...File` |
| P12 | A correção é aluno por aluno, num modal que fecha a cada "Salvar" | `DetailTeacher.vue`, `WorkModal.vue` |

## Proposta

### 1. Entregar é diferente de comentar

- O aluno tem dois botões: **Comentar** e **Entregar**. Os dois usam o mesmo editor.
- Só **Entregar** muda o status para "Correção" e grava `DeliveredAt`.
- Entregar de novo é permitido até a finalização. O histórico fica na linha do tempo.
- Passou do prazo, a entrega recebe o selo **Atrasada**, calculado a partir de `DeliveredAt` e do prazo.
- Novo valor no enum: `ClassActivityWorkEntryType.Delivery = 3`.
- Entregas antigas em "Correção" ou "Finalizada" recebem `DeliveredAt` do primeiro comentário do aluno,
  se houver.

### 2. Atividade em grupo

O professor marca "Atividade em grupo" ao criar e distribui os alunos matriculados em grupos.

**Modelo:** cada aluno continua com a sua `ClassActivityWork`, que ganha um `GroupId` opcional.

```
ClassActivity (IsGroup)
 ├── ClassActivityGroup (Id, ClassActivityId, Name)
 └── ClassActivityWork (StudentId, Note, Status, GroupId?, DeliveredAt?)
      └── ClassActivityWorkEntry
```

A alternativa seria uma única entrega por grupo. Ela é mais direta, mas a média, o fechamento da turma e os
indicadores de risco leem uma `Work` por aluno, e todos teriam que mudar.

**Regras**
- A linha do tempo do grupo reúne os comentários e entregas de todos os integrantes.
- Quando um integrante entrega, a entrega vale para todos.
- Nota e status dados ao grupo são aplicados a todos na mesma transação e aparecem uma vez na linha do tempo.
- O ajuste individual de nota só é visível para o professor e para aquele aluno.
- Um aluno fica em no máximo um grupo por atividade.
- Aluno sem grupo vê a atividade, mas não entrega. O professor vê o aviso "3 alunos sem grupo".
- Quem se matricula depois da criação entra como "sem grupo".
- Todo grupo tem id (gerado pelo sistema) e nome ("Grupo 1", editável pelo professor).
- Antes da primeira entrega do grupo, o professor pode mover, incluir e remover alunos à vontade.
- Depois dela, só pode renomear o grupo e incluir aluno que esteja sem grupo. Quem entra recebe o status e a
  nota do grupo.
- Prova não pode ser em grupo.

### 3. Menções

**Quem pode ser mencionado**

| Onde | Quem aparece no `@` |
|---|---|
| Plano de aula e descrição da atividade | Alunos da turma e `@turma` |
| Comentário em entrega individual | O aluno e os professores da turma |
| Comentário em entrega de grupo | Integrantes do grupo, professores da turma e `@grupo` |

Mencionar um colega de fora do grupo não é permitido: ele receberia um link para uma entrega que não pode abrir.

**Como funciona**
- O editor já salva a menção no Markdown como `[@ id="42" label="Ana Lima"]`, com o id do usuário.
- O back extrai os ids, descarta repetidos e a própria pessoa, e **valida cada um** contra a lista
  permitida naquele lugar. O texto vem do cliente, então o id não é confiável. Id inválido devolve erro.
- As menções são gravadas em tabela própria, para não notificar de novo quem já estava num texto editado.
- Clicar na notificação abre a tela no ponto exato: `/classes/1/activities/2?entry=99` rola até o
  comentário e o destaca.

### 4. Notificações

| Evento | Quem recebe | Tipo novo |
|---|---|---|
| Menção | Quem foi mencionado | `Mention = 102` |
| Comentário sem menção, em entrega individual | O outro lado: o aluno ou os professores da turma | `ClassActivityWorkComment = 103` |
| Comentário sem menção, em entrega de grupo | Os integrantes do grupo | `ClassActivityWorkComment = 103` |
| Entrega feita | Professores da turma e o resto do grupo | `ClassActivityWorkDelivered = 104` |
| Nota lançada ou entrega finalizada | O aluno ou o grupo | `ClassActivityWorkGraded = 105` |

- Num comentário de grupo com menção, só os mencionados são notificados. `@grupo` chama todos.
- Em entrega individual, o outro lado é sempre notificado, com ou sem menção.
- Uma ação gera no máximo uma notificação por pessoa, e a menção tem prioridade.
- Quem fez a ação nunca é notificado.
- Usa o que já existe: evento de domínio, `Command` e `UserNotification`.
- E-mail e tempo real ficam fora. O sininho continua atualizando a cada 60 segundos.

### 5. Arquivos

- Uma regra única de tipos e tamanhos, usada pelos três serviços.
- Upload também para o professor na correção, com um endpoint novo.
- Tabela `StoredFile` com quem enviou, nome original, tamanho e onde o arquivo é usado. Um job diário apaga
  os arquivos sem uso há mais de 24 horas.
- Arquivos de entrega no bucket privado. O Markdown passa a guardar uma URL do Estud (`/files/{id}`), que
  confere a permissão e redireciona para uma URL temporária.
- Os arquivos já enviados precisam ser movidos, e os links nos comentários antigos, reescritos.

### 6. Telas

**Professor**
- Correção em página própria no lugar do modal, com "Anterior" e "Próxima" para corrigir em sequência.
- Filtro das entregas: todas, para corrigir, atrasadas, pendentes e finalizadas.
- Em atividades de grupo, a lista mostra grupos, com os avatares dos integrantes.

**Aluno**
- No topo da atividade: situação da entrega, prazo e, se for o caso, os integrantes do grupo.
- Botões "Comentar" e "Entregar" separados.
- Rascunho do comentário salvo no navegador, para não perder o texto ao sair da página.

**Os dois**
- O status que não funciona (P5) sai da tela. No lugar: "Aberta" ou "Prazo encerrado", calculado pelo prazo.

### 7. Validações no back

- Título obrigatório, com até 100 caracteres. Descrição obrigatória, com até 10.000.
- Turma finalizada não aceita comentário, entrega nem nota.

## Casos de uso

### Professor

| # | Caso de uso | Fase |
|---|---|---|
| 1 | Anexa imagem ou PDF ao corrigir uma entrega | 1 |
| 2 | Vê quem entregou, quando, e quem entregou atrasado | 1 |
| 3 | É avisado quando uma entrega é feita, ou quando um aluno comenta numa entrega individual | 2 |
| 4 | Menciona um aluno ou `@turma` no plano de aula ou na atividade, e eles são avisados | 3 |
| 5 | Cria uma atividade em grupo e divide a turma automaticamente por tamanho | 4 |
| 6 | Ajusta os grupos à mão: renomeia, move, inclui e remove alunos | 4 |
| 7 | Reaproveita os grupos de outra atividade da mesma turma | 4 |
| 8 | Vê quem está sem grupo e o coloca em um | 4 |
| 9 | Comenta na entrega do grupo e menciona um integrante ou `@grupo` | 4 |
| 10 | Dá uma nota ao grupo e ajusta a de um integrante | 4 |
| 11 | Corrige em sequência, com filtros e "Próxima" | 4 |

### Aluno

| # | Caso de uso | Fase |
|---|---|---|
| 12 | Tira uma dúvida sem que ela conte como entrega | 1 |
| 13 | Entrega, e entrega de novo até o professor finalizar | 1 |
| 14 | Entrega depois do prazo e vê o selo "Atrasada" | 1 |
| 15 | É avisado de comentário, nota e finalização | 2 |
| 16 | Clica na notificação e cai no comentário certo | 2 |
| 17 | Menciona o professor na própria entrega | 3 |
| 18 | Vê o seu grupo e os colegas na atividade | 4 |
| 19 | Conversa com o grupo na linha do tempo compartilhada | 4 |
| 20 | Menciona um colega, e só ele é avisado, ou `@grupo`, e todos são | 4 |
| 21 | Entrega pelo grupo, e vale para todos | 4 |

### Sistema

| # | Caso de uso | Fase |
|---|---|---|
| 22 | Bloqueia comentário, entrega e nota em turma finalizada | 1 |
| 23 | Só abre arquivo de entrega para quem tem acesso a ela | 5 |
| 24 | Apaga arquivos enviados que ninguém usou | 5 |

### Exemplo A: 20 alunos em grupos de 5

O professor cria a atividade, liga "Atividade em grupo" e informa o tamanho. O sistema sugere a divisão, e nada
é salvo até ele confirmar.

```
Atividade em grupo  [x]     Alunos por grupo [ 5 ]
Dividir: (•) Sorteio  ( ) Ordem alfabética  ( ) Manual     [ Dividir ]
[ Copiar grupos de outra atividade ]

20 alunos · 4 grupos · 0 sem grupo

┌ Grupo 1 ✎ ──────── 5 ┐  ┌ Grupo 2 ✎ ──────── 5 ┐
│ Ana Lima           ⋮ │  │ Felipe Rocha       ⋮ │
│ Bruno Souza        ⋮ │  │ Gabriela Dias      ⋮ │
│ Carla Melo         ⋮ │  │ Hugo Reis          ⋮ │
│ Diego Alves        ⋮ │  │ Isabela Nunes      ⋮ │
│ Elisa Prado        ⋮ │  │ João Costa         ⋮ │
└──────────────────────┘  └──────────────────────┘
┌ Grupo 3 ✎ ──────── 5 ┐  ┌ Grupo 4 ✎ ──────── 5 ┐
│ ...                  │  │ ...                  │
└──────────────────────┘  └──────────────────────┘

[ + Novo grupo ]                         [ Salvar ]
```

- O `⋮` do aluno abre "Mover para..." e "Remover do grupo". Funciona igual no celular.
- Se a conta não fecha, o tamanho é o máximo: 22 alunos em grupos de 5 viram 5 grupos (5, 5, 4, 4 e 4).
- Depois de publicada, os grupos são editados na tela da atividade, em "Gerenciar grupos".

### Exemplo B: menção dentro do grupo

Ana, Bruno, Carla, Diego e Elisa são o Grupo 1.

| Quem escreve | Comentário | Quem é notificado |
|---|---|---|
| Ana | "@Bruno, falta o diagrama" | Só o Bruno |
| Ana | "Subi a primeira versão" | Bruno, Carla, Diego e Elisa |
| Ana | "@grupo, reunião às 19h" | Bruno, Carla, Diego e Elisa |
| Ana | "@Professor, pode ser em inglês?" | Só o professor |
| Professor | "@Carla, revise a introdução" | Só a Carla |
| Professor | "Faltam as referências" | Os cinco |

Todos do grupo continuam vendo todos os comentários ao abrir a atividade. A regra só decide quem recebe o aviso.

### Exemplo C: entrega e nota do grupo

1. Diego entrega. A entrega dos cinco passa para "Correção", e os colegas e o professor são avisados.
2. O professor dá 8 ao grupo, ajusta a nota da Elisa para 6 e finaliza.
3. Os cinco são avisados. Ana, Bruno, Carla e Diego veem 8. Elisa vê 6, e só ela e o professor sabem do ajuste.

## Migrations

Uma por fase, para cada fase ir para produção sozinha. A fase 2 só acrescenta tipos de notificação, sem
mudar o banco.

| Fase | Mudança no banco |
|---|---|
| 1 | `class_activity_works.delivered_at`, preenchido nas entregas antigas. Remove `class_activities.status` |
| 3 | Tabela `mentions`: quem mencionou, quem foi mencionado e onde |
| 4 | Tabela `class_activity_groups` (`id`, `class_activity_id`, `name`) |
| 4 | `class_activities.is_group`, falso nas atividades que já existem |
| 4 | `class_activity_works.group_id`, opcional |
| 4 | `class_activity_work_entries.is_individual`, que esconde dos colegas o ajuste individual de nota |
| 5 | Tabela `stored_files` e a reescrita dos links antigos |

As atividades atuais continuam individuais e funcionam como antes.

## API

| Método | Rota | Mudança |
|---|---|---|
| `POST` | `students/activities/{id}/works/deliveries` | Nova: entregar |
| `POST` | `students/activities/{id}/works/comments` | Deixa de mudar o status e aceita menções |
| `POST` | `teachers/activities/{id}/works/{workId}/entries` | Aceita menções e a opção de aplicar ao grupo |
| `POST` | `teachers/activities/{id}/works/{workId}/files` | Nova: anexo do professor |
| `PUT` | `teachers/activities/{id}/groups` | Nova: salva todos os grupos de uma vez (id, nome e alunos de cada um) |
| `GET` | `classes/{classId}/mentionables` | Inclui professores |
| `GET` | `activities/{id}/works/{workId}/mentionables` | Nova: quem pode ser mencionado na entrega |
| `GET` | `files/{id}` | Nova: acesso a arquivo privado |

As telas de atividade do professor e do aluno passam a devolver também `isGroup`, `group`, `deliveredAt` e `isLate`.

## Fases

Cada fase vai para produção sozinha, com testes de integração.

| Fase | Entrega | Resolve |
|---|---|---|
| 1 | Entregar separado de comentar, atraso, validações, anexo do professor, regra única de arquivos | P1, P2, P3, P5, P8, P9, P11 |
| 2 | Notificações de comentário, entrega e nota, com link direto para o comentário | P4 |
| 3 | Menções, com `@turma` | P10 |
| 4 | Atividades em grupo e página de correção | P12 |
| 5 | Arquivos privados e limpeza dos sem uso | P6, P7 |
| 6 | Post no LinkedIn | — |

A fase 5 não bloqueia o post. As menções entre colegas só ficam disponíveis com a fase 4, que cria os grupos.

## Testes principais

- Comentar não muda o status; entregar muda.
- Entregar depois do prazo marca como atrasada.
- Mencionar alguém de fora do grupo, da turma ou da instituição devolve erro e não notifica ninguém.
- Mencionar a mesma pessoa duas vezes gera uma notificação.
- Editar o plano de aula notifica só quem foi mencionado agora.
- Aluno usando `@turma` recebe erro.
- Num comentário de grupo, a menção notifica só o mencionado; sem menção ou com `@grupo`, o grupo todo.
- Depois da entrega, mover ou remover aluno do grupo devolve erro, e incluir quem está sem grupo funciona.
- Entrega de um integrante aparece para o grupo todo, e aluno de outro grupo não a acessa.
- Nota do grupo chega a todos, e o ajuste individual não aparece para os colegas.
- A média e o fechamento da turma continuam corretos em atividades de grupo.

## Fora desta versão

- Aluno montando o próprio grupo.
- Editar ou apagar comentário, respostas encadeadas e reações.
- Edição simultânea do mesmo texto.
- Comentários no plano de aula e mural da turma.
- E-mail, push e notificação em tempo real.
- Antivírus nos arquivos enviados.

## Post no LinkedIn

Escrito só depois da implementação, para usar telas e números reais.

**O que existe no repositório:** as imagens dos posts (`estud-arch.png`, `estud-tests.png`,
`estud-webhooks.png`), os pôsteres em `/dev/*` e o vídeo em `Scripts/tests-pace-animation.py`. O **texto** dos
posts não está aqui.

**Preciso de você:** o texto de dois ou três posts anteriores, para seguir o mesmo formato.

**Entregáveis**
- Texto do post, em `Plans/`, para você revisar e publicar.
- Imagem em `.github/assets/estud-activities.png`: captura da tela da entrega em grupo, com uma menção e um
  arquivo anexado, no estilo da imagem de webhooks.

**Assunto sugerido:** o caminho de uma menção, do `@` no editor até a notificação que abre no comentário
certo. Mostra o produto e rende a parte técnica: validação no back, eventos e processamento assíncrono.
