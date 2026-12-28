# Push notifications no PWA

Avisar no celular, com o app fechado, sobre as mesmas notificações que hoje aparecem no sininho.
Continuação do [Pwa.md](Pwa.md), que deixou push fora do escopo.

## Resumo

- **Não dá para fazer só no PWA.** Com o app fechado, quem acorda o celular é o Google ou a Apple, e alguém
  precisa mandar a mensagem para eles. O back hoje só grava a notificação, e o front consulta a cada 60 s.
- As tabelas, as telas, os tipos e a fila de comandos são reaproveitados. O back ganha uma tabela, dois endpoints e
  um comando de envio.
- **Web Push padrão (VAPID)**, sem Firebase nem OneSignal: um código só para Android e iPhone.
- Código, texto e destino do toque são iguais nos dois. Instalação, ícone e som dependem do sistema.

## O que já existe

| Peça | Situação |
|---|---|
| `Notification` e `UserNotification` | Prontas: título, descrição, link em `metadata.links` e destinatários |
| `CommandsProcessor` | Pronto: fila com retry. É disparado na hora, sem esperar o polling de 60 s |
| Origens | 3 enviam a usuários existentes: atividade nova, atividade alterada e aviso da gestão |
| PWA | Instalável, com guia do iPhone, `isRunningAsApp()` e service worker gerado |
| Inscrição de aparelho, chaves VAPID, envio e evento `push` | Não existem |

## Opções

| Opção | Prós | Contras |
|---|---|---|
| **Web Push direto (escolhida)** | Um código para os dois sistemas; sem custo por envio; conteúdo criptografado até o aparelho | O back cuida das inscrições e do envio |
| Firebase ou OneSignal | Painel e métricas prontos | Mais um terceiro com dados de alunos; SDK no front; o back continua tendo que chamar a API |
| Só front, com polling | Não mexe no back | Não funciona com o app fechado, que é o objetivo |
| App nativo | Controle total de som, ícone e botões | Lojas, outro build e outra base de código |

## Igual no Android e no iPhone: até onde vai

| Item | Android | iPhone | Decisão |
|---|---|---|---|
| Precisa instalar o app | Não | Sim, com iOS 16.4+ | Só oferecer dentro do app instalado, nos dois |
| Pedir permissão | Toque do usuário | Toque obrigatório | Sempre por botão |
| Título, texto e destino | Sim | Sim | Mesmo payload |
| Imagem e botões na notificação | Sim | Suporte limitado | Não usar |
| Número no ícone | Definido pelo sistema | Badging API | Fora da primeira versão |
| Ícone, som e agrupamento | Do sistema | Do sistema | Sem controle nosso |
| Push silencioso | Restrito | Proibido; a inscrição pode ser cancelada | Todo push mostra uma notificação |

## Fluxo

1. No app instalado, a pessoa toca em "Ativar notificações" e aceita a permissão.
2. O navegador gera uma inscrição (endereço e chaves), e o front manda para o back.
3. Uma das 3 origens cria a `Notification`, como hoje, e enfileira `SendPushNotificationCommand`.
4. O comando busca as inscrições dos destinatários e envia para o Google ou a Apple.
5. O service worker mostra a notificação. O toque abre a atividade ou o sininho.

## Backend

**Tabela `push_subscriptions`**: `id`, `user_id`, `endpoint` (único), `p256dh`, `auth`, `created_at`. Uma pessoa pode
ter vários aparelhos. Se o `endpoint` já existir, ele passa para o usuário logado, porque o aparelho pode ser
compartilhado.

**Endpoints**, para qualquer usuário logado, com slice completo e testes:

- `POST /notifications/push-subscriptions`: cria ou atualiza
- `DELETE /notifications/push-subscriptions`: remove pelo `endpoint`

**Envio**

- Pacote `Lib.Net.Http.WebPush` 3.3.1 (MIT).
- Chaves VAPID em `PushSettings`. A privada fica só nas variáveis da Railway. **Trocar o par invalida todas as
  inscrições**, então dev e produção têm pares diferentes, e o de produção precisa de backup.
- `SendPushNotificationCommand(notificationId)` divide os destinatários em lotes de 100 aparelhos, um comando filho
  por lote, com envios em paralelo. O processador executa um comando por vez: enviar um a um travaria os e-mails.
- 404 ou 410 apagam a inscrição. 429, 5xx e timeout geram novo comando **só com os aparelhos que falharam**; repetir
  o lote inteiro duplicaria o aviso para quem já recebeu.
- TTL de 24 h: um celular desligado não recebe avisos velhos ao voltar.
- O comando precisa do id da notificação, gerado pelo banco. Salvar a notificação e enfileirar o comando na mesma
  transação, num helper único usado pelas 3 origens.

**Segurança**: o `endpoint` vem do cliente e o back faz POST nele. Aceitar só HTTPS e uma lista de hosts dos serviços
de push (Google, Apple, Mozilla e Microsoft); sem isso, qualquer usuário faz o servidor chamar endereços internos.

## Frontend

### Service worker

O `generateSW` atual não aceita código próprio, e a versão instalada (`@vite-pwa/workbox-build` 8.0.15) **não tem
mais a opção `importScripts`**, que é a receita comum. A saída é `strategies: "buildSW"` com
`Web/service-worker/sw.ts`, e `@vite-pwa/workbox-swkit` como dependência direta.

Testado numa cópia descartável: o build passa, o arquivo continua sendo `/sw.js` e o `push` entra nele. As fontes do
Google foram desligadas por limite de rede do ambiente. Falta testar no navegador e em aparelho.

O `sw.ts` precisa repetir as regras de hoje: tela sem internet, `/api/` fora e `registerType: "prompt"`.

### Arquivos

| Arquivo | O que faz |
|---|---|
| `service-worker/sw.ts` | Regras atuais, `push` e `notificationclick` |
| `composables/usePushNotifications.ts` | Estado, ativar, desativar e reenviar a inscrição |
| `components/pwa/PushBanner.vue` | Convite depois de instalar, com a mesma regra de dispensa do `InstallBanner` |
| `pages/more.vue` e `pages/account/index.vue` | Liga e desliga; se bloqueado, explica como liberar nos ajustes |
| `public/pwa/badge-96.png` | Ícone monocromático da barra de status do Android |

- A chave pública VAPID fica no `runtimeConfig.public`. Buscá-la por HTTP depois do toque pode fazer o iPhone recusar
  o pedido de permissão.
- Ao abrir o app com a permissão dada, conferir a inscrição e reenviar. Ela pode sumir sem aviso.
- O destino do toque é `metadata.links[0].to`. Aviso da gestão não tem link e abre o sininho.
- Ao abrir pelo push, marcar a notificação como lida.

### Payload

JSON no formato do Declarative Web Push, que o iOS 18.4+ mostra sem rodar o service worker. O Android e o iOS 16.4 a
18.3 leem o mesmo JSON pelo `push` do `sw.ts`.

```json
{
  "web_push": 8030,
  "notification": {
    "title": "Nova atividade",
    "body": "Banco de Dados: Lista 3",
    "navigate": "https://estud.com.br/classes/186/activities/26",
    "tag": "notification-123"
  }
}
```

## Login e logout

- **Logout**: remover a inscrição antes de sair. Sem isso, o próximo a usar o aparelho recebe avisos de outra pessoa.
- **Sessão expirada**: dura cerca de 4 dias e não renova. O push continua chegando, mas o toque cai na landing e o
  destino se perde. O `policy.global.ts` precisa guardar a rota e voltar para ela depois do login.
- **Tela bloqueada**: título e texto ficam visíveis. Quando houver push de nota ou frequência, não incluir o valor.

## Entrega

1. **Back**: migration, endpoints, settings, comando de envio, fake de serviço de push em `Fakes/` e testes.
2. **Service worker próprio**: troca para `buildSW` sem mudar comportamento, para isolar o risco.
3. **Push no front**: `push`, `notificationclick`, composable, convite, liga e desliga, logout e volta pós-login.

As chaves de produção precisam estar na Railway antes do deploy do PR 1.

## Testes

**Automáticos**: endpoints, troca de dono, host recusado, 410 apaga, 5xx repete só o que falhou, lotes, e as 3 origens
enfileiram o envio.

**Manuais, com HTTPS, num Android e num iPhone:**

- [ ] Ativar, receber e tocar com o app aberto, em segundo plano e fechado
- [ ] iPhone com iOS 18.4+ e, se houver, com 16.4 a 18.3
- [ ] Toque abre a atividade certa, inclusive com a sessão expirada
- [ ] Recusar a permissão e liberar depois pelos ajustes
- [ ] Logout, entrar com outra conta e conferir que só ela recebe
- [ ] App já instalado antes do deploy recebe o service worker novo depois de fechado e reaberto
- [ ] Modo avião continua mostrando a tela "Sem internet"

## Riscos

- **Instalação no iPhone** é a maior barreira de adesão, e não tem contorno.
- **Entrega não é garantida.** Economia de bateria no Android e modo Foco no iPhone atrasam ou escondem avisos. O
  sininho continua sendo a fonte da verdade.
- **Toque no iPhone**: há relatos de versões antigas do iOS abrindo a tela inicial em vez do link.
- **`buildSW` é pouco usado**, e o service worker passa a ser código nosso.

## Decisões em aberto

1. **Oferecer só no app instalado?** Sugestão: sim. É o que deixa os dois sistemas iguais; o custo é não oferecer no
   navegador do Android nem no desktop.
2. **Quais tipos enviam push?** Sugestão: os 3 atuais. Se "Atividade alterada" incomodar, criar preferência por tipo.
3. **Aumentar a sessão?** Sugestão: voltar ao destino após o login agora e decidir a duração à parte.

## Fontes

- [Web Push no iOS e iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- [Declarative Web Push](https://webkit.org/blog/16535/meet-declarative-web-push/)
- [WebKit 263687: toque abre a raiz do app](https://bugs.webkit.org/show_bug.cgi?id=263687)

As fontes foram consultadas pelos resumos da busca, porque o ambiente bloqueia esses sites. Conferir o formato do
payload na especificação antes do PR 3.
