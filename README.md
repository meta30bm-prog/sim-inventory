# SIM Inventory

Portal web independente para cadastro, identificação e controle de estoque de chips SIM. Este projeto é separado do aplicativo Android SIM Inspector.

## Arquitetura Vercel

- Frontend estático em `web/`.
- API serverless em `api/`.
- PostgreSQL via integração Neon no Vercel Marketplace.
- Login administrativo por senha configurada como variável de ambiente.
- Estado do inventário persistido no PostgreSQL (JSONB), não no navegador.

## Publicação no Vercel

1. Importe `meta30bm-prog/sim-inventory` em https://vercel.com/new.
2. Use a raiz do repositório (não selecione a pasta `web` como Root Directory).
3. Em https://vercel.com/marketplace/neon, instale a integração Neon e conecte-a ao projeto SIM Inventory. Escolha um plano conforme sua necessidade; há opção inicial gratuita, sujeita aos limites do provedor.
4. Em **Settings → Environment Variables**, configure:
   - `ADMIN_PASSWORD`: uma senha administrativa forte e exclusiva.
   - `SESSION_SECRET`: uma chave aleatória longa (pelo menos 32 bytes).
   A integração Neon deverá adicionar `DATABASE_URL` automaticamente.
5. Faça um novo deploy depois de conectar o banco e configurar as variáveis.

O primeiro acesso solicita a senha administrativa. A tabela `sim_inventory_state` é criada automaticamente na primeira leitura/escrita autenticada.

## Migração dos dados locais

Antes de trocar o endereço, abra o portal antigo do GitHub Pages e use **Relatórios → Backup JSON** para baixar uma cópia dos chips. Depois que o projeto estiver publicado no Vercel e o banco estiver conectado, entre com a senha administrativa e use **Relatórios → Importar backup JSON** para carregar esse arquivo no banco central.

**Importante:** o armazenamento do navegador é separado por endereço do site. Por isso, os dados guardados no endereço antigo do GitHub Pages não aparecem automaticamente no novo endereço do Vercel. A importação do backup JSON é o caminho correto para levar os registros existentes.

## Funcionalidades

- Painel com totais de chips não ativados, ativados e utilizados.
- Cadastro e edição por número, operadora, responsável e ICCID.
- Organização em caixas e 28 compartimentos na Caixa 01 (7 dias × 4 turnos), com 40 posições por compartimento.
- Busca por número, responsável, operadora ou ICCID.
- Histórico de movimentações.
- Exportação CSV e backup/restauração JSON.
- Interface responsiva para computador e celular.

As posições 01–40 são referências lógicas. Como os chips ficam soltos, para identificar fisicamente cada unidade é necessário usar divisórias, envelopes ou suportes numerados.

## FarolChat, BM, links e banimento

Cada chip pode guardar: conta e caixa (inbox) do FarolChat, link(s) rotativo(s) ativo(s) (vazio = "não está em nenhum link"), BM (nome e ID) e o **Status Meta** (ok, limitado, restrito, banido, desativado) com data e observação. Esses campos ficam no mesmo JSONB do estado do inventário e aparecem na tabela de chips, na busca, no CSV e no formulário de edição.

- **Marcar banimento:** botão "Banido" na linha do chip, ou o campo Status Meta no formulário. O histórico registra a mudança em Movimentações.
- **Atualizar em lote:** Relatórios → "Importar mapeamento FarolChat/BM/links (JSON)". O arquivo é `{ "generatedAt": "...", "items": [{ "phone", "farolAccount", "farolInbox", "farolLinks": [], "farolLinksRemoved": [], "bmId", "bmName", "banStatus", "banDate", "banNote" }] }`. O casamento é por telefone (DDD + 8 últimos dígitos). Banido/Desativado marcado à mão não é sobrescrito pela importação (um "Ok" manual não protege nada). Campo vazio no arquivo não apaga conta/BM/links preenchidos à mão. O arquivo é validado por inteiro antes de aplicar (item inválido = nada é alterado). Nas BMs Farol (884958050079214 e 1319899773402042), limitado/restrito vira "Ok" com a nota "restrição normal (Farol)". A data do banimento é a da detecção pelo monitor ("detectado em"). Não versione esse arquivo no repositório.
- Filtros: "Banidos / desativados" (os dois contam juntos), "Sem link" (só chips que estão no FarolChat e não estão banidos/desativados) e "Fora do FarolChat".
- O campo de compartimento/caixa física do inventário não tem relação com a caixa do FarolChat e não é usado nesse cruzamento.

## Segurança, login e proteção dos dados

**Configuração de produção verificada em 21/12/2026: login obrigatório (`REQUIRE_AUTH=1`)**. As variáveis `ADMIN_PASSWORD`, `SESSION_SECRET` e `DATABASE_URL` estão cadastradas no ambiente Production da Vercel. No código, o login continua opcional e fica desligado quando `REQUIRE_AUTH` não é definido; mantenha-o ligado em produção para proteger o inventário e o histórico.

### Como ligar o login

No Vercel (Settings → Environment Variables, ambiente Production) crie:

| Variável | Valor |
|---|---|
| `ADMIN_PASSWORD` | senha de acesso (forte e exclusiva) |
| `SESSION_SECRET` | texto aleatório com 32 caracteres ou mais |
| `REQUIRE_AUTH` | `1` |

Depois faça um **Redeploy**. As tabelas de apoio (versão, snapshots, sessões revogadas e tentativas de login) são criadas pelo próprio app. Com `REQUIRE_AUTH=1`, `/api/state` e `/api/history` (leitura e gravação) exigem sessão (cookie HttpOnly, 24 h) e a tela pede a senha; aparece o botão "Sair". Se `REQUIRE_AUTH=1` for ligado sem `ADMIN_PASSWORD` e `SESSION_SECRET`, a API responde 503 dizendo o que falta (ninguém lê nem grava). Para desligar, remova `REQUIRE_AUTH` (ou use `0`) e faça redeploy.

### Proteções de gravação (sempre ativas)

- **Validação do formato** no servidor (`lib/validate.js`): tipos, enums de status, ids únicos, ID da BM só com dígitos, tamanhos. Itens nulos ou lixo são recusados (422).
- **Estado vazio ou que encolhe a base** é recusado (422): o novo estado não pode ter mais de 20% menos chips (nem movimentações) que o **maior estado das últimas 24 h** (calculado pelos snapshots; perdas de 19% em sequência não passam). Estado totalmente vazio nunca é aceito.
- **`?allowShrink=1` só vale com login ligado e sessão válida** (`REQUIRE_AUTH=1`). Sem login ele é ignorado e a regra normal vale; a tela avisa que importar backup que reduz a base exige o login. Depois de uma importação/restauração autorizada o piso de 24 h recomeça dali.
- **Integridade:** telefone repetido, caixa inexistente, compartimento fora das caixas, posição fora de 1–40 e data de banimento no futuro (tolerância de 1 dia) são recusados (422).
- **Controle de versão otimista:** o GET devolve `version` (e `ETag`); o PUT exige `If-Match: <versão>`. Se outra pessoa/aba gravou antes, responde **409** e a tela avisa "CONFLITO … sua alteração NÃO foi salva" e recarrega os dados atuais. Sem `If-Match`: 428.
- **Backup/histórico automático:** a cada gravação a versão substituída vai para `sim_inventory_snapshots`: ficam os últimos 50 (`SNAPSHOT_KEEP`) **e o maior estado de cada dia dos últimos 30 dias** ("bom conhecido"), que nunca é empurrado para fora pela contagem. `GET /api/history` lista, `GET /api/history?id=N` lê, e **`POST /api/history {id}` restaura** (Relatórios → Histórico de versões). **A restauração só existe com `REQUIRE_AUTH=1` e sessão válida.**
- **Risco enquanto o login estiver desligado:** a API e o histórico são públicos (qualquer pessoa lê estados completos, inclusive antigos, e pode gravar dentro das regras acima). Ligue o login para proteger dados e restauração.
- **Sessão:** o cookie tem um identificador próprio; o botão "Sair" o revoga no banco (não vale mais, mesmo antes das 24 h). O limite de tentativas de senha (5 erros = 1 min, guardado no banco) usa o IP de `x-vercel-forwarded-for`/`x-real-ip` (cabeçalhos da Vercel), nunca o `x-forwarded-for` cru.
- **Interface:** sem conexão com o banco a edição fica bloqueada (nada é "salvo" só no navegador); todo texto é escapado ao exibir; o CSV neutraliza fórmulas (`= + - @`) e exporta IDs longos como texto.

Não coloque senhas, chaves ou dados reais de chips no código-fonte. Configure segredos somente nas variáveis de ambiente do Vercel.

## Desenvolvimento

Instale as dependências com `npm install`. Para executar localmente, configure `DATABASE_URL` (e, para testar o login, `REQUIRE_AUTH=1`, `ADMIN_PASSWORD` e `SESSION_SECRET`) no ambiente e use a CLI do Vercel (`vercel dev`).
