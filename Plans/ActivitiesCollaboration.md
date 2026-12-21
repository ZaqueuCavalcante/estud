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
- Os grupos ficam travados depois da primeira entrega.
- Prova não pode ser em grupo.

### 3. Menções

**Quem pode ser mencionado**

| Onde | Quem aparece no `@` |
|---|---|
| Plano de aula e descrição da atividade | Alunos da turma e `@turma` |
| Comentário em entrega individual | O aluno e os professores da turma |
| Comentário em entrega de grupo | Integrantes do grupo e professores da turma |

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
| Comentário do professor | O aluno ou o grupo | `ClassActivityWorkComment = 103` |
| Comentário do aluno | Professores da turma e o resto do grupo | `ClassActivityWorkComment = 103` |
| Entrega feita | Professores da turma e o resto do grupo | `ClassActivityWorkDelivered = 104` |
| Nota lançada ou entrega finalizada | O aluno ou o grupo | `ClassActivityWorkGraded = 105` |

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

## API

| Método | Rota | Mudança |
|---|---|---|
| `POST` | `students/activities/{id}/works/deliveries` | Nova: entregar |
| `POST` | `students/activities/{id}/works/comments` | Deixa de mudar o status e aceita menções |
| `POST` | `teachers/activities/{id}/works/{workId}/entries` | Aceita menções e a opção de aplicar ao grupo |
| `POST` | `teachers/activities/{id}/works/{workId}/files` | Nova: anexo do professor |
| `PUT` | `teachers/activities/{id}/groups` | Nova: define todos os grupos de uma vez |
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
