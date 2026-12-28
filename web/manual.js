const chapters = [
["Visão geral do SIM Inventory","O SIM Inventory centraliza o controle de chips, saldos de matéria-prima, responsáveis e localização física. Este capítulo apresenta o propósito do portal e como as áreas se conectam.",[
["Objetivo do sistema","O portal organiza os registros de chips e o estoque que antecede o cadastro. A visão geral resume saldos, quantidade de chips utilizados, ocupação das caixas e movimentações recentes. As páginas operacionais permitem alterar registros e consultar detalhes sem depender de planilhas paralelas.","Use o sistema como fonte central de consulta; mantenha cada alteração atualizada; confira os indicadores antes de iniciar uma rotina de distribuição."],
["Como as áreas se relacionam","O fluxo físico começa no estoque comprado, passa pela ativação e chega ao cadastro de um chip com responsável. Depois do cadastro, o chip pode ser localizado em uma caixa, compartimento e posição. Relatórios e movimentações permitem conferir o que foi alterado.","Estoque controla unidades ainda sem cadastro; Todos os chips guarda registros individualizados; Caixas e posições representa a organização física; Relatórios apoia exportação e cópia de segurança."],
["Limites documentados","O portal atual apresenta navegação por páginas, sincronização com uma base central e controle de acesso por senha quando essa proteção está habilitada. A interface não apresenta seleção de perfis individuais Administrador, Operador e Consulta; não atribua permissões que não existam na tela.","Não confunda status do chip com status Meta; não trate o saldo de matéria-prima como lista de números; não considere uma alteração salva antes da confirmação do sistema."]
]],
["Acessar o portal","O acesso começa pela URL de produção fornecida pela equipe responsável. A tela principal só deve ser usada depois que o sistema terminar de consultar o banco central.",[
["Endereço e navegador","Abra o endereço oficial do SIM Inventory em um navegador atualizado. Prefira uma conexão estável e evite manter várias abas antigas abertas durante alterações simultâneas. O portal foi organizado para desktop e também adapta suas áreas para telas menores.","Confira o domínio antes de digitar a senha; use uma aba atualizada; se a página estiver incompleta, recarregue uma vez e aguarde a conexão."],
["Primeira carga","Ao iniciar, o sistema consulta /api/state para recuperar o estado central. Enquanto isso, o indicador lateral informa que está verificando o acesso. Depois da resposta, a interface passa a exibir os dados e o estado de conexão.","Aguarde a mensagem de banco conectado; se houver falha, a aplicação entra em modo de leitura e bloqueia edição para evitar perda de dados; não tente compensar a falha alterando planilhas locais."],
["Acesso pelo rodapé","O rodapé do portal contém informações institucionais e o acesso ao manual. A documentação abre separadamente, sem substituir a sessão do inventário. Use o link de retorno no topo do manual para voltar à aplicação.","O manual pode ser consultado durante a rotina; mantenha a página do sistema aberta; use a navegação lateral do manual para ir diretamente ao tema."]
]],
["Autenticação e sessão","A proteção do portal depende da configuração de autenticação do ambiente. Quando a senha está habilitada, o sistema solicita a credencial antes de liberar a edição.",[
["Tela de entrada","Quando a API responde que a autenticação é necessária, o sistema apresenta a janela Entrar com um campo de senha. Informe a senha vigente e envie o formulário. Em caso de rejeição, a mensagem aparece junto ao campo.","Não existe campo de usuário individual nesta tela; não compartilhe a senha; solicite a credencial pelo canal interno autorizado."],
["Sessão expirada","Se uma operação receber resposta 401, a aplicação encerra o estado editável e solicita novo acesso. A mensagem informa que a última alteração não foi salva. Após entrar novamente, refaça a operação conscientemente.","Não presuma que o formulário foi gravado; confira o registro atual; repita somente depois de verificar os dados no sistema."],
["Encerrar sessão","Quando a proteção está habilitada, o botão Sair encerra a sessão por meio da API de sessão e retorna à tela de entrada. Se o ambiente estiver sem autenticação obrigatória, esse controle pode permanecer oculto.","Saia ao terminar em computador compartilhado; não deixe a sessão aberta em estações públicas; feche a aba após confirmar o encerramento."]
]],
["Navegação principal","A barra lateral divide as tarefas em três grupos. Os nomes das páginas indicam a finalidade de cada área e preservam a navegação durante o uso diário.",[
["Painel","Visão geral é a página inicial. Ela reúne os indicadores de inventário, alertas de estoque baixo, ocupação das caixas e movimentações recentes. O botão Novo chip abre o formulário de cadastro.","Use os atalhos para localizar números, abrir caixas e acessar relatórios; selecione Ver todos para abrir a listagem completa."],
["Estoque e organização","Estoque / matéria-prima registra compra, ativação e baixa. Todos os chips concentra a listagem e o cadastro individual ou em lote. Caixas e posições representa a disposição física. Localizar chip oferece busca direcionada.","A sequência usual é conferir estoque, cadastrar com responsável e definir localização; a localização pode ser completada depois conforme a rotina operacional."],
["Controle e relatórios","Movimentações mostra o histórico de alterações. Relatórios reúne exportação CSV, backup JSON, importação de dados e histórico de versões.","Consulte o histórico quando precisar entender uma mudança; exporte CSV para análise tabular; use backup JSON para preservar o estado completo."]
]],
["Tema claro e tema escuro","O portal oferece alternância global entre tema claro e escuro. A troca afeta as áreas da aplicação sem mudar os dados registrados.",[
["Alternar aparência","Use o botão de tema no cabeçalho, identificado pelos símbolos de sol e lua. A aplicação atualiza o atributo visual da página, a cor da barra do navegador e o rótulo acessível do controle.","Tema claro utiliza superfícies claras e contraste escuro; tema escuro utiliza fundos azul-marinho e textos claros; a alternância não altera o conteúdo dos chips."],
["Persistência da preferência","A escolha é guardada no armazenamento local do navegador. Ao retornar no mesmo navegador, o sistema tenta reaplicar a preferência anteriormente selecionada.","Se a preferência não for mantida, verifique se o navegador permite armazenamento local; a escolha visual não substitui a sincronização dos dados do banco."],
["Legibilidade","Os componentes de formulário, tabelas, menus e compartimentos têm regras específicas para os dois temas. Em caixas, as cores de período identificam Manhã, Tarde, Noite e Suporte.","Use zoom do navegador quando necessário; não interprete uma cor isoladamente sem conferir a legenda; em capturas de tela, inclua a legenda quando a cor for importante."]
]],
["Cabeçalho e área de trabalho","O cabeçalho apresenta a página ativa, o caminho textual, a data e os controles de aparência e menu.",[
["Título e breadcrumb","O título principal acompanha a página selecionada e o breadcrumb apresenta o nome em letras maiúsculas. Essa combinação ajuda a identificar a área atual, principalmente quando a navegação lateral está recolhida.","Antes de executar uma ação, confirme o título; se o conteúdo não corresponder ao título, recarregue e verifique a navegação."],
["Menu responsivo","Em telas estreitas, o botão de menu abre ou fecha a barra lateral. O conteúdo principal ocupa a largura disponível e os painéis passam a ser organizados em coluna.","Abra o menu para trocar de área; feche-o depois de selecionar a página; em desktop, use a barra lateral permanentemente visível."],
["Área principal","O conteúdo central é atualizado conforme a página ativa. O sistema preserva a posição de rolagem durante a renderização e isola falhas de exibição para que o erro de uma tela não derrube toda a aplicação.","Leia mensagens de validação e avisos; não clique repetidamente em uma ação que esteja aguardando resposta."]
]],
["Indicador de conexão com o banco","A etiqueta de estado na parte inferior da barra lateral informa se o portal está conectado, salvando, indisponível ou aguardando autenticação.",[
["Estados de conexão","Banco de dados conectado indica que a aplicação carregou o estado central. Salvando… indica uma gravação em andamento. Banco de dados indisponível ou somente leitura indica falha na comunicação e bloqueio de edição.","Aguarde a conclusão de Salvando; confirme Sincronizado com o banco de dados; se aparecer erro, não continue uma sequência de alterações."],
["Modo somente leitura","Quando a carga central falha, a aplicação marca o corpo da página como offline e impede operações que exigem gravação. Essa proteção evita que o usuário pense que uma mudança local foi registrada no servidor.","Recarregue quando a conexão estiver restabelecida; confirme o estado conectado; não use dados locais como se fossem a versão oficial."],
["Conflitos entre abas ou pessoas","O servidor utiliza controle de versão por If-Match. Se outra aba ou pessoa alterar os dados antes da gravação, o sistema pode rejeitar a operação com conflito, recuperar o estado atual e pedir que a mudança seja refeita.","Releia o registro após o aviso; compare o que mudou; refaça a operação somente com os dados atuais."]
]],
["Conceitos de inventário","Antes de cadastrar ou movimentar, é importante distinguir saldo de estoque, registro individual, situação operacional e localização física.",[
["Matéria-prima versus chip cadastrado","Comprados e ativados sem uso são saldos quantitativos. Um chip cadastrado é um registro individual que contém número, responsável e demais atributos. O cadastro reduz o saldo de ativados sem uso.","Não crie um chip individual sem responsável; não some os saldos com a quantidade de chips sem entender que representam etapas diferentes; consulte a página Estoque."],
["Número e ICCID","Número é a linha telefônica, normalmente informada com DDD. ICCID é o identificador impresso no SIM. O número permite localizar a linha; o ICCID ajuda a identificar o cartão físico.","Confira o DDD; preserve o ICCID completo; não troque os campos; um identificador incorreto prejudica a conferência."],
["Localização e situação","Caixa, compartimento e posição representam o endereço físico. Situação informa Disponível, Em uso, Bloqueado ou Retirado. Status Meta é outro conjunto de valores e não deve ser confundido com a situação operacional.","Mantenha a localização coerente com o armazenamento físico; atualize a situação quando o uso mudar; registre observações úteis."]
]],
["Modelo de dados do chip","Cada registro reúne dados de identificação, vínculo com responsável, localização, integração e observações.",[
["Campos centrais","O formulário inclui número telefônico, operadora, responsável, ICCID, situação, caixa, compartimento, posição e observações. Número e responsável são obrigatórios; o sistema exige responsável para todos os cadastros.","Preencha o número apenas com os dígitos quando possível; escolha a operadora quando conhecida; informe o nome do responsável de forma identificável."],
["Campos complementares","Os campos FarolChat, BM e Meta guardam conta, caixa/inbox, links ativos, nome e ID da BM, status Meta, data de detecção e observação.","Use campos complementares para dados relacionados ao mesmo chip; se não houver informação, deixe o campo opcional em branco; não invente identificadores."],
["Integridade do registro","O sistema normaliza o número removendo caracteres não numéricos e impede duplicidade entre registros ativos. O ICCID é opcional no formulário, mas é recomendável preenchê-lo quando disponível.","Revise o número antes de salvar; confirme que não existe outro cadastro ativo; corrija os dados no mesmo registro em vez de criar duplicata."]
]],
["Estados de estoque do chip","O campo interno Estoque diferencia Não ativado, Ativado e Utilizado. O formulário individual atual é destinado a chips utilizados com responsável.",[
["Não ativado","Representa unidade comprada que ainda não foi ativada. O saldo fica na página de matéria-prima, não como registro individual de chip atribuído. O portal orienta que unidades sem dono sejam controladas pelo estoque.","Registre compras no saldo comprado; não tente cadastrar individualmente uma unidade ainda sem responsável; use a operação de ativação para mudar a etapa."],
["Ativado sem uso","Representa uma unidade ativada que ainda não foi cadastrada com responsável. É o saldo consumido quando um novo chip é registrado.","Confira o saldo antes de cadastrar; cada cadastro individual reduz uma unidade; o cadastro em lote reduz uma unidade por chip aprovado."],
["Utilizado","É o estado dos registros individuais com responsável. O chip aparece na tabela, pode receber localização e participa das consultas e relatórios.","Informe o responsável; defina situação; associe caixa e compartimento quando aplicável; não use o campo de estoque para simular baixa."]
]],
["Situação operacional do chip","A situação operacional informa a condição do número no inventário. Ela não substitui o campo Estoque nem o status Meta.",[
["Disponível","Indica que o registro está disponível para utilização ou atribuição conforme o processo interno. O sistema oferece esse valor como opção inicial do formulário.","Confirme que o número está liberado antes de entregar; atualize o responsável e a localização; mantenha observações se houver restrições."],
["Em uso","Indica que a linha está vinculada a um responsável e em utilização. A situação aparece na listagem, busca e detalhe do compartimento.","Use quando a linha estiver efetivamente atribuída; revise o responsável; registre a movimentação correspondente por meio da atualização do cadastro."],
["Bloqueado e Retirado","Bloqueado sinaliza impedimento operacional temporário; Retirado indica que o chip saiu da operação ativa. Registros retirados não são tratados como duplicidade ativa pelo validador de número.","Não confunda bloqueado com banido na Meta; informe a situação correta; registre o motivo em Observações quando necessário."]
]],
["Página Visão geral","A Visão geral é o painel de acompanhamento. Ela resume os principais saldos e aponta áreas que merecem atenção.",[
["Indicadores principais","Os cartões apresentam Total de chips, Comprados, Ativados sem uso e Utilizados. Total de chips soma os saldos de estoque com os chips cadastrados; Utilizados conta os registros individualizados no estado utilizado.","Compare os indicadores com a rotina física; use os cartões como resumo e abra a página correspondente para executar mudanças; indicadores não substituem conferência."],
["Alertas de nível baixo","O painel avalia Comprados sem uso e Ativados sem dono. Cada saldo abaixo de 30 gera indicação de nível baixo; 30 ou mais aparece dentro do limite de segurança.","O limite é estritamente menor que 30; valor igual a 30 não é alerta; trate cada categoria separadamente e não some os dois saldos para esconder um alerta."],
["Ocupação e recentes","O painel mostra chips ocupados em relação à capacidade de cada caixa e as cinco movimentações mais recentes. Os atalhos abrem Caixas e posições e Movimentações.","A ocupação considera 28 compartimentos de 40 posições por caixa; use a página de caixas para identificar vagas; abra o histórico completo para investigar."]
]],
["Página Estoque / matéria-prima","Esta página controla unidades que ainda não foram transformadas em registros individuais com responsável.",[
["Cartões de saldo","Comprados aguardam ativação. Ativados sem uso estão prontos para cadastro. Utilizados são os chips individualizados com responsável. O total de estoque disponível é a soma dos dois primeiros saldos.","Confira os valores antes de lançar uma compra; após ativar, confira a transferência entre saldos; depois de cadastrar, confirme a redução de ativados sem uso."],
["Regra de não cadastrar sem dono","O sistema foi desenhado para não cadastrar chip sem responsável. A tela de estoque controla unidades sem uso sem criar registros individuais incompletos.","Se ainda não há responsável, mantenha a unidade no saldo; não preencha um nome genérico apenas para passar pela validação; cadastre quando houver atribuição real."],
["Histórico de estoque","A tabela registra data, operação, quantidade e saldos após a movimentação. A lista aparece da operação mais recente para a mais antiga.","Use o histórico para auditar compra, ativação e baixa; confira quantidade e saldo resultante; descreva motivos de baixa de forma objetiva."]
]],
["Registrar uma compra","A operação Registrar compra acrescenta unidades ao saldo Comprados / não ativados.",[
["Preenchimento","Informe uma quantidade inteira maior que zero no campo Quantidade e selecione Registrar compra. O sistema soma a quantidade ao saldo comprado e grava uma movimentação com data e saldo resultante.","Não informe números fracionários; confirme a quantidade da nota ou registro interno; evite lançar a mesma compra duas vezes."],
["Confirmação","Após o envio, a tela é renderizada novamente e exibe uma mensagem de sucesso se a gravação central for confirmada. O histórico recebe a operação Compra registrada.","Verifique o novo saldo; confira a linha no histórico; se a conexão falhar, a operação não deve ser considerada concluída."],
["Correções","Se uma compra foi lançada com quantidade incorreta, use a operação de baixa com motivo que identifique a correção, desde que o procedimento interno autorize. Não altere manualmente o banco.","Registre o motivo com clareza; não use baixa para ocultar divergência; mantenha evidência externa quando a política da empresa exigir."]
]],
["Ativar unidades","A operação Ativar chips transfere unidades do saldo comprado para o saldo ativado sem uso.",[
["Quantidade disponível","Informe um inteiro positivo. O sistema verifica se a quantidade não supera o saldo Comprados. Se exceder, a operação é recusada e os saldos permanecem iguais.","Consulte o saldo exibido; ative apenas unidades efetivamente ativadas; não tente usar o cadastro de chip para representar a ativação."],
["Efeito da ativação","A quantidade é subtraída de Comprados / não ativados e adicionada a Ativados sem uso. O histórico recebe a operação Ativação e registra os saldos após a mudança.","Confira os dois saldos; a soma entre eles deve permanecer constante durante a ativação; compare com a quantidade física ativada."],
["Boas práticas","Faça a ativação no momento em que ela ocorrer fisicamente. Se a ativação for parcial, registre somente a quantidade concluída. Não antecipe unidades que ainda aguardam procedimento da operadora.","Mantenha comprovantes quando aplicável; use lotes coerentes; não repita a operação por falta de atualização visual sem antes recarregar."]
]],
["Diminuir estoque e registrar baixa","A baixa registra perda, descarte ou correção de saldo em uma das duas categorias de estoque.",[
["Escolher o saldo","Selecione Comprados / não ativados ou Ativados sem uso. Informe quantidade inteira positiva e um motivo de até 100 caracteres. O motivo é obrigatório.","Escolha a categoria correta; não misture baixas de saldos diferentes; use um motivo que permita entender o evento posteriormente."],
["Validação e confirmação","O sistema verifica se existe saldo suficiente. Se a quantidade superar o saldo, a operação é recusada. Antes de efetivar, uma confirmação apresenta quantidade, categoria e motivo.","Leia a confirmação; cancele se houver divergência; o sistema não permite que o saldo fique negativo."],
["Histórico","A baixa gera uma movimentação com quantidade negativa e o saldo resultante de cada categoria. A descrição inclui a categoria e o motivo informado.","Confira a linha recém-criada; mantenha a justificativa objetiva; comunique a equipe responsável quando a baixa decorrer de perda ou descarte."]
]],
["Cadastro individual: abrir formulário","O formulário é aberto pelo botão Novo chip, Cadastrar chip ou por uma posição disponível no detalhe de compartimento.",[
["Iniciar cadastro","Na Visão geral, Todos os chips ou detalhe de compartimento, selecione o botão de cadastro. A janela Adicionar chip aparece sobre a página e posiciona o foco no número telefônico.","Se o formulário for aberto a partir de uma posição, caixa, compartimento e posição podem vir pré-selecionados; confirme todos antes de salvar."],
["Campos obrigatórios","Número telefônico e Responsável são obrigatórios. O sistema remove caracteres de formatação do telefone, mas exige entre 10 e 13 dígitos. O responsável não pode ficar vazio.","Informe DDD e número; use nome que identifique a pessoa ou área; não use placeholders como “sem dono”."],
["Campos opcionais","Operadora, ICCID, situação, localização, campos FarolChat, BM, status Meta e observações completam o registro. Campos não conhecidos podem permanecer vazios quando não obrigatórios.","Preencha apenas dados confirmados; mantenha os campos coerentes; revise a grafia de nomes e IDs."]
]],
["Número telefônico e DDD","O número telefônico é a principal chave de consulta operacional e aparece formatado nas tabelas.",[
["Formato aceito","O sistema remove espaços, parênteses, traços e outros caracteres não numéricos. Depois da normalização, exige de 10 a 13 dígitos. A apresentação pode formatar números brasileiros com DDD.","Digite o DDD; confira se o nono dígito está correto quando aplicável; não inclua ramal ou texto no campo."],
["Duplicidade","O portal impede que o mesmo número seja cadastrado em outro chip ativo. A validação compara os dígitos normalizados e desconsidera registros com situação de estoque Retirado para esse controle.","Se a mensagem indicar duplicidade, localize o registro existente; edite o cadastro correto; não crie variações com pontuação diferente."],
["Busca e conferência","Na busca por número, é possível localizar pelo número completo ou parte dos dígitos. A busca também reconhece consultas com código do país em alguns formatos normalizados.","Use os últimos dígitos para uma busca rápida; confirme o número completo antes de editar; valide com a fonte operacional."]
]],
["ICCID: código do chip","ICCID identifica o cartão SIM físico. Ele é diferente do número telefônico e deve ser registrado no campo próprio.",[
["Onde encontrar","O ICCID costuma estar impresso no cartão ou na embalagem do chip. Copie a sequência completa e confira se nenhum dígito foi omitido.","Não substitua o ICCID pelo telefone; preserve zeros iniciais; evite inserir espaços ou caracteres que não pertençam ao identificador."],
["Uso na consulta","O campo ICCID aparece como informação complementar na tabela Todos os chips e pode ser usado na página Localizar chip no modo Código.","Quando o número telefônico não estiver disponível, pesquise pelo ICCID; confirme o resultado com o responsável e a localização."],
["Campo opcional e qualidade","O formulário permite ICCID vazio, mas seu preenchimento melhora a rastreabilidade física. A ausência deve significar que o código não foi informado, não que o telefone esteja sem identificação.","Atualize o ICCID quando tiver a informação; não invente sequências; confira duplicidade de etiquetas fora do sistema."]
]],
["Operadora e responsável","Operadora e Responsável ajudam a identificar o vínculo da linha e a pessoa que responde por ela.",[
["Operadora","O formulário oferece Vivo, Claro, TIM, Algar e Outra, além da opção inicial sem seleção. Escolha conforme a linha efetivamente contratada.","Não deduza a operadora pelo prefixo; confirme com a informação comercial ou técnica; use Outra quando a operadora não estiver entre as opções."],
["Responsável","O campo Responsável é obrigatório em cadastro novo. Ele identifica quem está com o chip ou a quem a linha está atribuída.","Use nome ou identificação interna reconhecível; atualize quando houver troca; evite apelidos ambíguos."],
["Atualização","A alteração do responsável é registrada no cadastro e aparece como atualização no histórico de movimentações. O portal não cria automaticamente uma rotina externa de aprovação.","Confira se a troca ocorreu; mantenha data e motivo em Observações quando necessário; confirme com a pessoa que recebeu a linha."]
]],
["Localização no formulário","A localização do chip é composta por caixa, compartimento e posição. Esses campos conectam o registro individual ao mapa físico.",[
["Caixa","A lista apresenta as caixas existentes. Escolha a caixa que contém fisicamente o chip ou que receberá o item.","Não selecione uma caixa apenas por conveniência; confira a etiqueta física; se ainda não houver localização, deixe sem definição quando a regra de edição permitir."],
["Compartimento","A lista contém compartimentos vinculados às caixas e identificados por dia e período. A estrutura possui quatro períodos e sete dias da semana por caixa.","Confirme a caixa correspondente; use a legenda de cores; se o nome visual tiver sido alterado, lembre que a estrutura interna permanece a mesma."],
["Posição","Cada compartimento possui 40 posições numeradas de 01 a 40. O sistema valida ocupação e seleciona automaticamente a primeira posição livre quando nenhuma posição específica é informada.","Escolha uma posição livre; não reutilize uma posição ocupada; compare a posição na tela com a etiqueta física."]
]],
["Conta e caixa FarolChat","Os campos FarolChat guardam a referência da conta e da caixa/inbox relacionada ao chip.",[
["Conta FarolChat","Informe a identificação ou nome da conta no campo Conta FarolChat. Exemplo ilustrativo exibido na interface: “64 · Finthia”. Use a nomenclatura reconhecida pela equipe.","Não invente IDs; mantenha o padrão adotado pela operação; deixe vazio se o chip não estiver mapeado."],
["Caixa (inbox) FarolChat","O campo Caixa (inbox) registra a caixa relacionada à conta. A interface aceita texto livre para guardar identificador e nome.","Confira a conta antes de preencher a caixa; evite associar inbox de outra operação; registre observação quando houver particularidade."],
["Exibição na tabela","A tabela mostra a conta e, quando disponível, a caixa. Se houve sincronização ou mapeamento mas a conta não foi localizada, a apresentação pode indicar Não encontrado no FarolChat.","Use a informação como referência do cadastro; não interprete o texto de exibição como consulta em tempo real à plataforma externa."]
]],
["Links rotativos FarolChat","O campo Link(s) rotativo(s) ativo(s) guarda um ou mais links associados ao chip.",[
["Informar vários links","Separe os links por vírgula, ponto e vírgula ou quebra de linha. O sistema remove espaços externos e elimina repetições na leitura do formulário.","Cole um link por item; revise se não há espaços internos indevidos; confira se os links pertencem à linha correta."],
["Sem link ativo","Se a lista estiver vazia, o cadastro pode exibir que o chip não está em nenhum link quando há referência FarolChat. Se não houver mapeamento, a tabela pode mostrar um traço.","Diferencie ausência de link de ausência de mapeamento; não apague a conta por engano; mantenha o registro alinhado com a situação real."],
["Links removidos","A tabela pode apresentar uma nota com links removidos anteriormente quando esse histórico está presente no registro. Isso ajuda a interpretar mudanças no mapeamento.","Confira os links ativos e removidos; não reative um link apenas por aparecer no histórico; confirme a validade com a equipe responsável."]
]],
["Business Manager: nome e ID","O SIM Inventory permite registrar o nome e o identificador numérico da BM relacionada ao chip.",[
["Nome da BM","Preencha o nome que a equipe utiliza para reconhecer a Business Manager. O nome é texto livre e aparece na listagem e nos resultados de busca.","Use o nome oficial ou padrão interno; evite abreviações que possam confundir; revise o vínculo antes de salvar."],
["ID da BM","O ID da BM aceita somente dígitos, com limite de até 30 caracteres. Se houver letras ou símbolos, o formulário apresenta uma validação.","Copie o identificador diretamente da fonte; não inclua pontuação; confira se não houve troca de dígitos."],
["Consulta","A busca geral em Todos os chips considera nome e ID da BM. A página Localizar chip exibe o nome/ID como parte do resultado, embora seus filtros específicos sejam número, ICCID, operadora, situação, caixa e setor.","Use a pesquisa geral para localizar BM; confirme o chip correspondente; mantenha o nome e ID consistentes."]
]],
["Status Meta: visão geral","Status Meta acompanha a condição informada para a linha em relação ao ambiente Meta. É independente da situação operacional do chip.",[
["Valores disponíveis","O formulário oferece Não verificado, Ok, Limitado, Restrito, Banido e Desativado. A tabela mostra o status em uma etiqueta visual e pode incluir a data de detecção e uma observação.","Não confunda Banido com Bloqueado; não confunda Desativado com Retirado; selecione apenas um estado confirmado."],
["Data e observação","A data de detecção é relevante para Banido e Desativado. A observação pode guardar motivo, contexto, BM ou link de origem.","Use a data real de detecção; descreva o contexto sem especulação; não use o campo como substituto de protocolo externo."],
["Fonte do status","O registro pode ser atualizado manualmente ou por importação de mapeamento FarolChat. O sistema mantém a origem do status para proteger alterações manuais em situações específicas.","Confira a origem antes de corrigir; respeite o registro manual; use o histórico de movimentações para ver mudanças."]
]],
["Marcar um número como Banido","A ação Banido fica disponível na linha do chip na tabela. Ela permite registrar manualmente o status e uma observação.",[
["Executar a ação","Selecione Banido na linha do chip. O sistema apresenta uma confirmação textual com o número e um campo de observação opcional. Ao confirmar, grava status Banido, data atual e origem manual.","Confirme o número; informe contexto útil; cancele se não houver certeza."],
["Registro de histórico","A operação cria uma movimentação Status Meta, com o estado anterior e o novo estado. A tabela passa a apresentar a etiqueta Banido e a data de detecção.","Verifique a etiqueta; abra Movimentações para conferir a transição; não repita a ação se o chip já estiver marcado."],
["Uso responsável","O status é um dado operacional e deve ser baseado em evidência confiável. O manual não substitui o processo oficial da plataforma externa.","Registre somente ocorrências verificadas; não use a ação como previsão; preserve protocolos e comunicações fora do sistema."]
]],
["Desfazer o status Banido","Quando o chip está marcado como Banido, a tabela oferece a ação Desfazer.",[
["Confirmação","Selecione Desfazer e leia a confirmação. O sistema procura no histórico o estado anterior à marcação manual e propõe retornar a ele.","Confira o estado proposto; cancele se o histórico não representar a situação real; evite alterar o status sem validação."],
["Efeitos","Ao confirmar, o status retorna ao estado anterior identificado, a data e a observação são limpas e uma nova movimentação Status Meta é registrada.","Verifique a tabela após a ação; confira o histórico; preencha novamente os campos se houver informação atualizada."],
["Limitações","A ação Desfazer está ligada ao status Banido e ao histórico de transição manual. Ela não representa uma ferramenta genérica para restaurar qualquer status Meta.","Para outros estados, edite o cadastro e selecione o valor correto; registre a justificativa; confirme a gravação central."]
]],
["Editar um chip","A edição atualiza um registro existente sem criar um novo identificador.",[
["Abrir edição","Na tabela Todos os chips ou em um resultado da busca, selecione Editar cadastro. O formulário é preenchido com os dados já armazenados.","Confira o número no topo; altere somente os campos necessários; preserve informações que continuam válidas."],
["Validações","A edição repete validação de número, responsável e ID da BM. A posição precisa estar livre ou pertencer ao próprio registro. Um chip existente pode manter a localização já registrada.","Não deixe o responsável vazio; confirme a posição; se houver duplicidade, localize o cadastro concorrente."],
["Histórico de mudanças","O sistema identifica campos alterados. Mudanças de situação de estoque/localização podem gerar movimentação Atualização; mudanças de status Meta geram transição própria; outros campos são listados em atualização cadastral.","Revise o resultado na tabela; consulte Movimentações se precisar de trilha; não presuma que campo não alterado foi regravado."]
]],
["Salvar alterações com segurança","Salvar é uma operação centralizada e depende de conexão válida com o banco.",[
["Antes de salvar","Revise número, responsável, operadora, situação e localização. Confirme campos de integração e status Meta quando preenchidos. O formulário deve ser enviado uma única vez.","Evite cliques repetidos; aguarde a mensagem; mantenha a aba aberta durante a gravação."],
["Confirmação de sucesso","O sistema segura mensagens de sucesso até que a API confirme a gravação. Quando confirmada, atualiza a versão do servidor e apresenta o estado sincronizado.","Procure a confirmação de cadastro atualizado ou chip cadastrado; confira o registro na tabela; se a mensagem não aparecer, investigue o estado."],
["Falha de gravação","Em caso de falha, a aplicação tenta recuperar o estado salvo no servidor e descarta a alteração não confirmada. A mensagem explica que a última alteração não foi salva.","Não repita sem conferir; reconecte; reabra o formulário e refaça a alteração a partir dos dados atuais."]
]],
["Cadastro em massa: visão geral","Todos os chips oferece cadastro em massa por planilha na tela ou por arquivo CSV.",[
["Quando usar","Use a planilha quando precisar inserir vários chips com dados estruturados. Use CSV quando os dados já estiverem organizados em arquivo. As duas rotas passam pelo mesmo processamento e validação.","Organize uma linha por chip; revise números e responsáveis; evite duplicatas no arquivo."],
["Colunas da planilha","A planilha contém Número, Operadora, Responsável, ICCID, Estoque, Situação, Caixa, Compartimento, Posição e Observações.","Número e Responsável precisam estar preenchidos; use valores reconhecidos para estoque e situação; localização deve ser consistente."],
["Validação por lote","O sistema valida número, duplicidade, responsável, estoque, caixa, compartimento, posição e capacidade. Itens inválidos são ignorados com indicação de linha; se o saldo ativado for insuficiente para todos os aprovados, nenhum é cadastrado.","Leia o resumo; corrija as linhas rejeitadas; não interprete importação parcial como aceitação de todas as linhas."]
]],
["Planilha de cadastro: abrir e preencher","A planilha integrada abre em uma janela própria e começa com linhas editáveis.",[
["Abrir planilha","Selecione Abrir planilha de cadastro. Se for a primeira abertura, o sistema cria cinco linhas iniciais. O botão Adicionar linha permite expandir o conjunto.","Use uma linha para cada chip; não misture dois números na mesma célula; remova linhas vazias quando desejar."],
["Preencher colunas","Informe Número, Operadora, Responsável, ICCID, Estoque, Situação, Caixa, Compartimento, Posição e Observações. Os campos de localização usam opções relacionadas às caixas e compartimentos cadastrados.","Escolha valores existentes nos seletores; não digite um nome de caixa que não exista; a posição deve estar entre 01 e 40."],
["Remover e revisar","Cada linha possui controle de remoção. Antes de cadastrar, revise a lista completa, principalmente números, responsáveis e posições.","Remova linhas duplicadas; confirme que todo número tem responsável; confira o resumo antes de fechar."]
]],
["Importar arquivo CSV","O botão Importar CSV permite selecionar um arquivo de texto delimitado para cadastro em lote.",[
["Cabeçalhos reconhecidos","O importador reconhece aliases para Número, Operadora, Responsável, ICCID, Estoque, Situação, Caixa, Compartimento, Posição e Observações. A comparação normaliza acentos, espaços e pontuação do cabeçalho.","Use cabeçalhos claros; mantenha uma linha por chip; quando não houver cabeçalho, a primeira coluna é interpretada como número."],
["Formato de linhas","O sistema faz a leitura do CSV e identifica os campos mapeados. O número é normalizado para dígitos. Campos não informados permanecem vazios, mas o responsável continua obrigatório.","Confira delimitador e codificação; evite que o Excel transforme números longos; mantenha o arquivo consistente."],
["Resultado do processamento","O resumo apresenta quantos chips foram cadastrados e quantos foram ignorados, com mensagens para as primeiras linhas problemáticas. Arquivo vazio ou sem linhas válidas não altera a base.","Guarde o arquivo original; corrija erros e reimporte somente as linhas pendentes; evite reimportar registros já aceitos."]
]],
["Regras de validação do lote","A importação em massa aplica regras para proteger o inventário e a ocupação física.",[
["Número e duplicidade","O número deve conter entre 10 e 13 dígitos após normalização. O importador compara com os números existentes e também detecta repetição dentro do próprio arquivo.","Corrija o número inválido; remova duplicatas; não altere pontuação para tentar cadastrar a mesma linha novamente."],
["Estoque e responsável","O lote aceita somente chips no estado Utilizado e exige responsável. Não é permitido usar a planilha para cadastrar unidades não ativadas ou sem dono.","Controle unidades sem responsável na página Estoque; complete a atribuição antes de importar; verifique o saldo ativado disponível."],
["Localização e capacidade","Se informar localização, a caixa e o compartimento precisam existir. A posição deve estar entre 1 e 40 e não pode estar ocupada. Sem posição explícita, o sistema tenta a primeira vaga livre.","Informe compartimento quando informar posição; confira vagas; se o compartimento estiver cheio, escolha outro."]
]],
["Página Todos os chips","Todos os chips é a listagem central dos registros individualizados.",[
["Cabeçalho e ações","A página apresenta o título, a quantidade de registros, o botão Importar CSV, a planilha de cadastro e o botão Cadastrar chip.","Use Cadastrar chip para um registro; use planilha ou CSV para lotes; confira o contador após cada operação."],
["Tabela de inventário","A tabela apresenta Número, ICCID, Operadora, Responsável, Estoque, Localização, Situação, Conta FarolChat/caixa, links ativos, BM, Status Meta e ações.","Role horizontalmente quando necessário; confira o número e ICCID juntos; use Editar para corrigir o registro."],
["Atualização da lista","A listagem aplica pesquisa e filtros e apresenta os resultados em ordem inversa de inserção. O contador reflete os chips visíveis após o filtro.","Se um chip não aparecer, limpe filtros; confirme se a busca foi digitada corretamente; use Localizar chip para consulta detalhada."]
]],
["Pesquisar e filtrar Todos os chips","A barra de ferramentas combina busca textual e filtros por estoque e status Meta.",[
["Busca textual","A busca considera número, responsável, ICCID, operadora, conta e caixa FarolChat, nome e ID da BM, links e rótulo de status Meta. A comparação remove espaços e ignora diferenças de maiúsculas.","Digite parte do telefone; busque por ICCID; use nome da BM ou responsável; apague o texto para voltar à lista completa."],
["Filtro de estoque","O seletor permite Todos os estoques, Não ativados, Ativados e Utilizados. Como a tabela lista chips cadastrados, os registros individualizados são normalmente Utilizados.","Use o filtro para isolar estados existentes; se o resultado ficar vazio, retorne a Todos os estoques; lembre que matéria-prima é controlada em outra página."],
["Filtro Meta","O filtro permite Banidos/desativados, Restritos/limitados, Ok, Sem link no FarolChat para registros não banidos e Fora do FarolChat.","Aplique um filtro de cada vez para entender o resultado; confirme o status no registro; não confunda ausência de link com ausência de cadastro."]
]],
["Ações disponíveis na tabela","Cada linha oferece acesso à edição e ações contextuais relacionadas ao status Meta.",[
["Editar","O botão Editar abre o formulário preenchido. Depois de salvar, a listagem atualiza e a mudança pode aparecer em Movimentações.","Confira se abriu o chip correto; altere os campos necessários; valide a gravação."],
["Marcar Banido","Quando o status não está Banido, a ação permite marcar o registro e inserir observação opcional. A data de detecção é definida para o dia da ação.","Use apenas com ocorrência confirmada; informe contexto; confira a etiqueta resultante."],
["Desfazer","Para registro marcado como Banido, a ação Desfazer tenta recuperar o estado anterior registrado no histórico. Exige confirmação.","Leia o status de retorno; cancele em caso de dúvida; confira a nova movimentação."]
]],
["Página Localizar chip","A página Localizar chip foi projetada para consulta direcionada por número ou ICCID e para refinar resultados com filtros.",[
["Modos Número e Código","Escolha Número para pesquisar pelo telefone ou Código para pesquisar pelo ICCID. Ao alternar o modo, o campo de pesquisa é limpo para evitar misturar critérios.","Use Número para localizar a linha; use Código para identificar o SIM físico; informe parte suficiente do identificador."],
["Filtros adicionais","O painel Filtros de Pesquisa contém Número do telefone, ICCID, Operadora, Situação, Localização (Caixa) e Setor. Os filtros podem ser combinados com o termo principal.","Abra Filtros de Pesquisa; preencha apenas critérios relevantes; selecione Aplicar filtros para executar."],
["Resultados","O cartão de resultado exibe número, operadora, responsável, ICCID, FarolChat, links, BM, status Meta, localização, estoque e situação. Há um botão Editar cadastro.","Confirme o registro; confira a caixa, compartimento e posição; abra a edição somente se precisar corrigir."]
]],
["Filtros avançados de localização","Os filtros da busca ajudam a reduzir o conjunto de resultados sem modificar os registros.",[
["Número e ICCID","Os campos aceitam parte do número e parte do ICCID. O número é comparado por dígitos; o ICCID é comparado como texto sem distinção de maiúsculas.","Use um fragmento que identifique o chip; remova espaços excedentes; combine os dois quando necessário."],
["Operadora e situação","Operadora é comparada com o valor selecionado. Situação aceita Disponível, Em uso, Bloqueado ou Retirado.","Selecione uma operadora cadastrada; use situação para restringir a operação; evite inferir estado a partir do status Meta."],
["Caixa e setor","Caixa restringe a uma caixa específica. Setor corresponde aos períodos Manhã, Tarde, Noite ou Suporte dos compartimentos.","Selecione uma caixa; escolha o período; aplique os filtros e confira a localização no resultado."]
]],
["Limpar e reaplicar filtros","O painel de filtros pode ser aberto, aplicado, fechado ou limpo.",[
["Aplicar filtros","Depois de preencher os critérios, selecione Aplicar filtros. O sistema lê os campos e executa a busca combinando o termo principal com todos os filtros ativos.","Se nenhum resultado aparecer, remova um critério por vez; confirme a grafia; revise o modo Número/Código."],
["Limpar filtros","O botão Limpar filtros apaga os critérios e o termo atual, mantém o painel disponível e permite começar uma nova pesquisa.","Use quando a busca estiver muito restrita; confirme que todos os campos voltaram ao padrão; digite novamente."],
["Painel recolhido","O botão Filtros de Pesquisa alterna a exibição do painel e informa o estado expandido. Fechar o painel não representa exclusão de dados.","Abra para revisar critérios; feche para liberar espaço; aplique as mudanças antes de interpretar os resultados."]
]],
["Página Caixas e posições","A página organiza a localização física dos chips em caixas, compartimentos e posições numeradas.",[
["Estrutura de uma caixa","Cada caixa possui 28 compartimentos: quatro períodos multiplicados por sete dias da semana. Cada compartimento comporta até 40 chips, totalizando 1.120 posições teóricas por caixa.","Use nomes claros para caixas; identifique a caixa física com etiqueta equivalente; acompanhe a ocupação pelo mapa."],
["Layout de três áreas","A tela reúne lista de caixas, mapa de compartimentos e detalhe do compartimento selecionado. O usuário escolhe a caixa, seleciona o dia/período e consulta as 40 posições.","Comece pela caixa; selecione o compartimento; use o detalhe para cadastrar ou localizar um chip."],
["Cores e legenda","As cores do topo dos compartimentos distinguem Manhã (amarelo), Tarde (azul claro), Noite (roxo) e Suporte (rosa). A legenda permanece relevante nos temas claro e escuro.","Use a legenda em conjunto com o texto; cores representam período, não situação do chip; não altere a cor física da etiqueta sem alinhar o padrão."]
]],
["Criar uma caixa","O botão Nova caixa cria uma nova estrutura de armazenamento.",[
["Nome da caixa","Informe um nome não vazio, como Caixa 02. O sistema impede nomes duplicados sem diferenciar maiúsculas e minúsculas.","Use um padrão de nomenclatura; evite nomes temporários; mantenha a etiqueta física igual ao nome cadastrado."],
["Estrutura criada","A caixa recebe um identificador numérico e 28 compartimentos, cada um com 40 posições. A criação não cadastra chips automaticamente.","Confira a nova caixa na lista; identifique-a fisicamente; distribua chips somente depois de confirmar os compartimentos."],
["Capacidade","A capacidade teórica de cada caixa é de 1.120 posições. A ocupação exibida conta chips utilizados com compartimento atribuído.","Não ultrapasse 40 chips por compartimento; use o indicador de vagas; planeje transferências para caixas com espaço."]
]],
["Selecionar caixa e compartimento","A seleção atualiza o mapa e o painel de detalhes sem alterar os dados do chip.",[
["Selecionar caixa","Na lista à esquerda, clique no nome da caixa. A tela marca a caixa ativa e seleciona o primeiro compartimento disponível na sequência.","Confirme o nome da caixa; verifique a ocupação; selecione o compartimento desejado no mapa."],
["Selecionar compartimento","O mapa mostra sete dias por linha de período. Cada botão exibe o dia e a quantidade ocupada em relação a 40. Ao clicar, o detalhe apresenta as posições.","Observe o contador; confira a cor do período; use o botão selecionado como referência visual."],
["Detalhe do compartimento","O painel à direita mostra o cabeçalho do compartimento, posições numeradas e chips localizados. Posições ocupadas e livres possuem aparências diferentes.","Selecione uma posição para ver o chip; use uma posição vazia para iniciar cadastro; confira o número antes de editar."]
]],
["Compartimentos: dias e períodos","Cada caixa possui uma grade semanal dividida em quatro períodos operacionais.",[
["Dias da semana","Os compartimentos representam SEG, TER, QUA, QUI, SEX, SAB e DOM. A grade organiza os dias em colunas e os períodos em linhas.","Mantenha a organização física consistente; não use o dia como responsável; confira o cabeçalho ao cadastrar."],
["Períodos","As quatro linhas correspondem a Manhã, Tarde, Noite e Suporte. Cada período tem sete compartimentos por caixa.","Use Manhã para a faixa correspondente; Tarde para a segunda faixa; Noite e Suporte para suas áreas dedicadas."],
["Identificação","O nome interno combina dia e período. O mapa compacto pode exibir apenas o dia e o contador, enquanto o detalhe identifica o compartimento completo.","Leia o nome no detalhe; use a legenda de cores; não confunda o nome visual com o identificador interno."]
]],
["Renomear visualmente um compartimento","O sistema permite alterar o rótulo apresentado de um compartimento sem mudar sua identidade estrutural.",[
["Alterar o nome visual","A ação de renomear solicita um texto de até 40 caracteres. O valor é guardado como rótulo visual associado ao compartimento.","Use nomes curtos; evite dados pessoais desnecessários; mantenha padrão que ajude a reconhecer o local."],
["O que não muda","A renomeação não altera o dia, período, caixa, IDs, códigos de chips ou posições. É apenas uma etiqueta de apresentação para facilitar a leitura.","Não use renomeação para transferir chips; não espere que ela reorganize a grade; faça movimentação na ferramenta própria."],
["Restaurar rótulo padrão","Ao limpar o nome personalizado ou voltar ao rótulo original, a interface utiliza novamente a identificação padrão do compartimento.","Se o rótulo ficar confuso, restaure o padrão; confirme que o conteúdo físico continua correto; atualize a etiqueta externa se necessário."]
]],
["As 40 posições","Cada compartimento disponibiliza 40 posições numeradas de 01 a 40.",[
["Numeração","A grade apresenta posições fixas. Uma posição ocupada é associada a um chip utilizado; uma posição livre pode receber novo cadastro.","Use o número de posição exibido; preserve a mesma numeração no armazenamento físico; não crie posição 41."],
["Ocupação","O sistema impede dois chips utilizados na mesma posição do mesmo compartimento. Também impede ultrapassar 40 chips no compartimento.","Confira a posição antes de salvar; se estiver ocupada, escolha outra; não tente contornar a validação."],
["Primeira posição livre","Quando o usuário não escolhe uma posição específica, o sistema procura a primeira vaga livre. Se todas estiverem ocupadas, o cadastro é recusado.","Use a seleção automática quando não houver preferência física; depois confira a posição atribuída; atualize a etiqueta do chip."]
]],
["Cadastrar a partir de uma posição","O detalhe do compartimento permite iniciar um cadastro já associado à localização selecionada.",[
["Escolher vaga","Abra a caixa, selecione o compartimento e clique em uma posição livre. O formulário é aberto com caixa, compartimento e posição pré-preenchidos.","Confirme o endereço; informe número e responsável; complete dados adicionais conforme necessário."],
["Validação de capacidade","O sistema verifica se a posição está livre e se o compartimento não atingiu 40 chips. Se houver conflito, a gravação é bloqueada.","Não force uma posição ocupada; selecione outra vaga; recarregue se outro operador tiver alterado o compartimento."],
["Conferência final","Depois de salvar, o mapa atualiza o contador e a posição passa a aparecer ocupada. O cadastro também reduz uma unidade do saldo ativado sem uso.","Confira número e posição; verifique o contador do compartimento; confirme o saldo de estoque."]
]],
["Mover uma caixa","A ação Mover caixa transfere os chips localizados da caixa de origem para outra caixa e remove a caixa de origem da lista.",[
["Escolher destino","Abra o menu de ações da caixa e selecione Mover caixa. Informe o ID da caixa de destino apresentado na lista.","Crie a caixa de destino antes; confira o ID e nome; não selecione a própria caixa."],
["Mapeamento equivalente","O sistema procura na caixa de destino o compartimento com a mesma linha de período e coluna de dia. Cada chip é colocado na primeira posição livre desse compartimento equivalente.","Confira se a estrutura de destino existe; o sistema planeja todas as vagas antes de executar; se não houver espaço, nenhum chip é movido."],
["Confirmação e resultado","A confirmação informa a quantidade de chips que será transferida. Ao concluir, cada chip recebe nova caixa, compartimento e posição, e uma movimentação é registrada.","Confira a nova localização; confirme que a caixa de origem saiu da lista; faça conferência física da transferência."]
]],
["Excluir uma caixa","A exclusão remove uma caixa e, quando necessário, transfere os chips antes de concluir.",[
["Caixa vazia","Se não houver chips localizados, o sistema solicita confirmação e remove a caixa. A última caixa não pode ser excluída; crie outra primeiro.","Confirme o nome; verifique se é a caixa correta; mantenha ao menos uma caixa no inventário."],
["Caixa com chips","Quando há chips, o sistema exige uma caixa de destino. Os chips são planejados para compartimentos equivalentes e primeiras posições livres.","Escolha destino válido; confirme capacidade; se qualquer compartimento estiver sem espaço, a exclusão é cancelada sem movimentar os chips."],
["Rastreabilidade","A transferência anterior à exclusão gera movimentações individuais. Depois da confirmação, a caixa de origem deixa de existir na lista.","Revise Movimentações; confira os chips no destino; atualize etiquetas físicas."]
]],
["Menu de ações da caixa","Cada caixa possui um menu contextual com ações de movimentação e exclusão.",[
["Abrir menu","Clique no botão de três pontos ao lado da caixa. O menu apresenta Mover caixa e Excluir caixa.","Abra o menu da caixa correta; confira o nome; clique fora ou selecione uma ação para prosseguir."],
["Mover caixa","A opção inicia a transferência integral da caixa para outra caixa, mantendo equivalência de dia/período e buscando posições livres.","Use quando toda a organização será transferida; verifique capacidade antes; leia a confirmação."],
["Excluir caixa","A opção remove a caixa, exigindo destino quando houver chips. Não é possível remover a única caixa existente.","Não use exclusão como atalho para esvaziar; transfira com cuidado; confira o histórico depois."]
]],
["Movimentação em massa: visão geral","A ferramenta Movimentação em massa permite selecionar chips específicos ou grupos por compartimento e transferi-los para outra caixa.",[
["Abrir ferramenta","Na página Caixas e posições, selecione Movimentação em massa. O painel apresenta caixa de origem, caixa de destino e bloco de destino.","Use a ferramenta quando vários chips precisarem mudar de local; não confunda com mover a caixa inteira."],
["Seleção por bloco","Depois de escolher a origem, os chips são agrupados por compartimento. Cada bloco pode ser selecionado integralmente ou os chips podem ser marcados individualmente.","Confira o total por bloco; use Selecionar todos para a origem inteira; marque apenas os números que serão transferidos."],
["Destino","Escolha uma caixa diferente da origem e um compartimento de destino. Os chips serão alocados nas primeiras posições livres do bloco selecionado.","Confira vagas disponíveis; não selecione a caixa de origem como destino; revise a quantidade selecionada antes de confirmar."]
]],
["Selecionar chips individualmente","A lista de movimentação em massa permite selecionar registros específicos dentro de cada compartimento.",[
["Lista agrupada","Após selecionar a caixa de origem, o sistema lista os chips localizados e agrupa por compartimento. Cada item apresenta número e posição atual.","Confira o número completo; use a posição para diferenciar registros; expanda o bloco correto."],
["Marcação individual","Marque a caixa de seleção ao lado de cada chip desejado. O contador atualiza a quantidade selecionada.","Selecione apenas o conjunto planejado; revise o contador; desmarque itens que não devem sair."],
["Seleção de bloco e todos","A caixa de seleção do cabeçalho do bloco marca ou desmarca todos os chips daquele compartimento. A seleção geral marca todos os chips listados.","Use a seleção por bloco para operações concentradas; use todos apenas quando a intenção for transferir a origem inteira; confira a seleção parcial."]
]],
["Executar transferência em massa","A confirmação da movimentação em massa aplica a nova localização aos chips selecionados.",[
["Pré-requisitos","É necessário escolher origem, destino diferente, compartimento de destino e pelo menos um chip. O destino precisa pertencer à caixa selecionada.","Revise os seletores; confirme que o bloco pertence ao destino; selecione os chips corretos."],
["Validação de vagas","O sistema verifica se os chips selecionados ainda pertencem à origem e calcula as vagas livres no destino. Se a capacidade for insuficiente ou a seleção estiver desatualizada, a operação é recusada.","Não altere a lista em outra aba durante o processo; escolha outro compartimento se necessário; não presuma transferência parcial."],
["Resultado e histórico","Quando concluída, a operação atualiza caixa, compartimento e posição de cada chip e registra as movimentações. O mapa e os contadores são atualizados.","Confira o destino; abra Movimentações; faça a conferência física e comunique a equipe."]
]],
["Página Movimentações","Movimentações é a trilha cronológica das alterações relevantes no inventário e nos saldos.",[
["Colunas","A tabela apresenta Data, Número, Operação, Origem e Destino. Registros mais recentes aparecem primeiro.","Use Data para localizar o momento; Número para identificar o chip; Operação para entender a natureza da mudança."],
["Tipos de evento","O histórico pode registrar cadastro, atualização, mudança de status Meta, movimentação de caixa, transferência em massa, compra, ativação e baixa de estoque.","Leia origem e destino; identifique se o evento afeta localização ou saldo; confira o registro individual quando necessário."],
["Uso de auditoria","O histórico ajuda a reconstruir alterações, mas não substitui políticas internas de aprovação ou evidências externas. A página é de consulta e não apresenta edição direta das linhas.","Não tente corrigir histórico apagando eventos; corrija o cadastro atual; documente o motivo da correção."]
]],
["Filtros de movimentações","A tela Movimentações oferece busca textual, tipo de operação e período.",[
["Busca textual","A pesquisa considera número, operação, origem, destino e data formatada. O filtro atualiza a visibilidade das linhas enquanto o usuário digita.","Digite parte do telefone ou nome da operação; use origem/destino para encontrar uma transferência; limpe o texto para reexibir tudo."],
["Tipo","O seletor agrupa eventos em Cadastros, Movimentações, Estoque e Outros. A classificação é derivada do nome da operação registrado.","Escolha a categoria que mais se aproxima do evento; se não encontrar, retorne a Todos os tipos; confira o texto da operação."],
["Período","O filtro permite Hoje, Últimos 7 dias, Últimos 30 dias ou Todos os períodos. A contagem informa quantos registros estão visíveis em relação ao total.","Use Hoje para conferência diária; use 7 ou 30 dias para auditoria recente; lembre que o filtro é relativo ao relógio do navegador."]
]],
["Página Relatórios","Relatórios reúne indicadores de conferência, exportação, importação e histórico de versões.",[
["Resumo do inventário","A página mostra total cadastrado, utilizados, sem localização e banidos/desativados. Esses números resumem o estado atual da base.","Use o resumo para orientar conferência; abra Todos os chips para detalhes; não interprete o total como saldo de matéria-prima."],
["Exportação e importação","Os cartões oferecem Exportar chips CSV, Backup JSON, Importar backup JSON e Importar mapeamento FarolChat/BM/links.","CSV é voltado a planilhas; JSON preserva o estado estruturado; mapeamento atualiza campos externos de registros existentes."],
["Histórico de versões","A área permite consultar snapshots guardados pelo servidor. A restauração depende de autenticação habilitada no ambiente.","Consulte o histórico antes de uma recuperação; não confunda backup baixado com snapshot do servidor; restauração pode substituir o estado atual."]
]],
["Exportar inventário em CSV","A exportação CSV gera um arquivo tabular com os campos dos chips cadastrados.",[
["Como exportar","Selecione Exportar chips CSV. O navegador baixa o arquivo sim-inventory-chips.csv com cabeçalho e uma linha por chip.","Aguarde o download; abra com Excel ou editor compatível; mantenha uma cópia original sem alterações."],
["Conteúdo","O arquivo inclui ID, número, operadora, responsável, ICCID, estoque, situação, caixa, compartimento, posição, observações, FarolChat, links, BM, status Meta, data e origem do status.","Use os cabeçalhos para interpretar as colunas; confira se campos opcionais estão vazios; proteja o arquivo por conter dados operacionais."],
["Cuidados com planilhas","A exportação utiliza delimitador ponto e vírgula, aspas e proteção para valores que poderiam ser interpretados como fórmula. Números longos são preservados como texto.","Ao importar no Excel, confira a detecção de delimitador; não converta números longos; não publique a planilha em locais abertos."]
]],
["Backup completo em JSON","O backup JSON preserva a estrutura completa do estado do sistema, não apenas as colunas tabulares.",[
["Gerar backup","Selecione Backup JSON. O arquivo sim-inventory-backup.json contém os dados estruturados atuais, incluindo chips, movimentações, caixas, rótulos e saldos.","Faça backup em local autorizado; nomeie cópias com data; mantenha mais de uma versão quando a política exigir."],
["Diferença para CSV","CSV facilita leitura e análise em planilhas. JSON é a cópia estruturada usada para restauração do estado, incluindo dados que não cabem em uma tabela simples.","Use CSV para consulta; use JSON para recuperação; não renomeie o conteúdo JSON como se fosse CSV."],
["Proteção do arquivo","O backup pode conter números telefônicos, responsáveis, ICCIDs, IDs de BM e observações. Trate-o como informação interna.","Restrinja acesso; evite anexos públicos; elimine cópias temporárias conforme política da empresa."]
]],
["Importar backup JSON","A importação de backup substitui o estado atual pelo conteúdo do arquivo selecionado.",[
["Validação do arquivo","O sistema exige JSON legível com arrays chips, moves e boxes e pelo menos uma caixa. Itens inválidos, duplicados ou inconsistentes podem fazer a importação ser recusada.","Escolha o arquivo correto; não edite manualmente sem entender a estrutura; mantenha backup da versão atual."],
["Confirmação e substituição","Antes de importar, a interface informa quantos chips existem agora e quantos estão no backup. A confirmação avisa que todos os dados atuais serão substituídos e que o servidor guarda snapshot automático.","Leia a contagem; confirme somente se o arquivo for a versão desejada; cancele em caso de dúvida."],
["Proteção contra redução","Em ambiente sem autenticação obrigatória, uma importação que reduza a base em mais de 20% quando já existem pelo menos cinco chips é bloqueada. A redução exige autenticação ligada.","Não tente contornar a proteção; solicite apoio administrativo; valide o conteúdo antes de restaurar."]
]],
["Importar mapeamento FarolChat e BM","A importação de mapeamento atualiza campos externos de chips já existentes, sem criar novos registros.",[
["Formato esperado","O arquivo JSON pode ser uma lista de objetos ou um objeto com propriedade items. Cada item precisa identificar o telefone e pode conter conta, inbox, BM, links e status Meta.","Prepare uma lista estruturada; use telefone para fazer correspondência; confira os campos opcionais e os valores permitidos."],
["Correspondência","O sistema normaliza o telefone e procura um chip existente. Itens sem correspondência são contabilizados como não encontrados e não criam chips.","Confira a qualidade dos números; resolva divergências na base; não espere que a importação crie cadastro individual."],
["Proteções de campos","Campos manuais podem ser preservados quando o arquivo vier vazio. Banimentos e desativações marcados manualmente são protegidos contra sobrescrita por determinados status importados.","Revise o resumo; confira campos preservados; use a edição manual para corrigir dados que exigem decisão humana."]
]],
["Histórico de versões: consultar","O servidor guarda snapshots anteriores do estado para permitir recuperação em situações autorizadas.",[
["Abrir histórico","Na página Relatórios, selecione Ver versões salvas. Se o ambiente não exigir login, a interface informa que a restauração está desativada nessa configuração.","Leia a mensagem de disponibilidade; não confunda ausência de acesso com ausência de backups; solicite suporte se precisar recuperar."],
["Informações exibidas","Quando disponível, a tabela apresenta identificador do snapshot, data de gravação, quantidade de chips e quantidade de movimentações.","Escolha uma versão pela data e contagens; compare com o momento do problema; evite selecionar uma versão sem avaliar o impacto."],
["Retenção","A interface documenta que o servidor mantém as últimas 50 versões e o maior estado de cada dia por 30 dias. A política real depende da configuração do backend.","Não use histórico como único backup; exporte cópia JSON; consulte a equipe responsável sobre retenção do ambiente."]
]],
["Restaurar uma versão anterior","A restauração substitui o estado atual por um snapshot selecionado e exige autenticação habilitada.",[
["Antes de restaurar","Confirme qual versão contém os dados desejados. O sistema pede confirmação e informa que o estado atual ficará guardado no histórico.","Exporte um backup atual; confirme a data; comunique os operadores para evitar alterações simultâneas."],
["Executar restauração","Selecione Restaurar na linha do snapshot e confirme. O sistema envia a solicitação ao endpoint de histórico e depois recarrega os dados do servidor.","Aguarde a conclusão; não feche a aba; verifique se a página voltou com os dados esperados."],
["Depois da restauração","Confira total de chips, caixas, saldos e movimentações. A versão atual anterior deve permanecer no histórico conforme a política do servidor.","Compare com o backup; registre o motivo da restauração; refaça apenas alterações legítimas posteriores que não estejam no snapshot."]
]],
["Sincronização e gravação central","O SIM Inventory utiliza uma API de estado central para carregar e salvar os dados.",[
["Carregar","A inicialização consulta o estado do servidor e aplica a estrutura recebida. Os dados são sanitizados antes de entrar no estado da aplicação.","Aguarde o carregamento; confira o status; evite editar durante indisponibilidade."],
["Salvar em sequência","As gravações são enfileiradas para preservar a ordem e enviadas com a versão conhecida do servidor. Isso reduz conflitos causados por alterações concorrentes.","Aguarde uma operação terminar; evite várias abas editando o mesmo registro; confira mensagens de confirmação."],
["Recuperação","Se a gravação falhar, o sistema tenta recarregar o estado central e descarta a alteração que não foi confirmada. Em caso de falha de recuperação, a edição permanece bloqueada.","Reabra a página quando o banco voltar; confirme o conteúdo atual; refaça manualmente a operação que não foi salva."]
]],
["Uso em múltiplas abas e por mais de uma pessoa","Como o estado é centralizado, diferentes sessões podem consultar a mesma base. Alterações simultâneas exigem atenção.",[
["Uma fonte central","O navegador não deve ser tratado como inventário isolado. A aplicação carrega e grava o estado pelo servidor e usa o armazenamento local apenas como apoio resiliente.","Confirme a conexão; não confie em uma cópia local antiga; use a versão central como referência."],
["Conflito de versão","Quando outra sessão salva primeiro, a versão esperada pode deixar de ser atual. O servidor rejeita a gravação para impedir sobrescrita silenciosa.","Leia o aviso; atualize os dados; refaça a alteração sobre a versão mais recente."],
["Coordenação operacional","Para operações de grande volume, combine a execução com a equipe. Evite duas pessoas movimentando a mesma caixa ou importando backups ao mesmo tempo.","Defina responsável pela rotina; avise antes de transferências em massa; faça conferência depois."]
]],
["Segurança e privacidade","O inventário contém dados operacionais que devem ser acessados e compartilhados com cuidado.",[
["Credenciais","Não compartilhe senha ou sessão. Use credencial somente em dispositivo autorizado e encerre a sessão em equipamento compartilhado quando o recurso estiver habilitado.","Não envie senha em grupos; não salve em planilhas abertas; solicite redefinição pelo canal oficial."],
["Dados pessoais e operacionais","Número, responsável, ICCID, BM e observações podem ser sensíveis para a operação. Compartilhe somente com pessoas que precisam dessas informações.","Restrinja exportações; evite capturas com dados desnecessários; remova cópias temporárias de forma segura."],
["Acesso mínimo","A interface atual não apresenta perfis individuais configuráveis por usuário. Portanto, não presuma que exista separação de permissões Administrador/Operador/Consulta na tela.","Siga as regras internas de acesso; use a senha conforme orientação; solicite uma evolução de controle de perfis se a empresa precisar."]
]],
["Boas práticas de cadastro","A qualidade do inventário depende da consistência dos dados informados.",[
["Conferir antes de inserir","Verifique número, DDD, ICCID, operadora e responsável na fonte de origem. Uma falha de digitação pode associar o chip à pessoa errada.","Confira os últimos dígitos; compare o ICCID; confirme o nome do responsável."],
["Padronizar nomes","Use padrões de nomenclatura para responsáveis, caixas, BM e observações. Padronização melhora a busca e evita registros aparentemente diferentes para a mesma entidade.","Evite abreviações aleatórias; mantenha nomes de caixas únicos; registre informações relevantes em campos próprios."],
["Cadastrar no momento correto","Cadastre quando houver responsável e unidade ativada disponível. Não antecipe cadastro sem dono e não deixe movimentações para muito tempo depois.","Mantenha estoque atualizado; faça a atribuição no mesmo fluxo; confira o saldo após o cadastro."]
]],
["Boas práticas de localização","A localização deve representar a posição física real do chip.",[
["Etiqueta física e sistema","O nome da caixa, compartimento e posição no sistema devem corresponder à etiqueta e ao armazenamento físico. A divergência dificulta encontrar o chip.","Use identificadores legíveis; confira caixa e período; atualize o sistema imediatamente após mover."],
["Evitar posições duplicadas","Cada posição suporta um único chip utilizado. A validação do sistema protege a ocupação lógica, mas a conferência física ainda é responsabilidade da equipe.","Não coloque dois chips na mesma posição; informe quando retirar um chip; valide o mapa antes de guardar."],
["Conferência periódica","Compare amostras físicas com a tela e investigue posições ocupadas sem chip ou chips sem localização.","Faça conferência por caixa; registre divergências; corrija cadastro e histórico de acordo com a rotina."]
]],
["Boas práticas de estoque","O controle de matéria-prima precisa refletir compras, ativações, cadastros e baixas reais.",[
["Separar etapas","Comprados e ativados sem uso são saldos diferentes. A ativação transfere quantidade entre eles; o cadastro individual consome o saldo ativado.","Não some etapas como se fossem tipos de chip distintos; confira o saldo certo; mantenha a movimentação em dia."],
["Baixa justificada","Toda baixa exige motivo e confirmação. Use uma justificativa curta, objetiva e verificável.","Registre perda, descarte ou correção; não use motivos genéricos; mantenha evidência quando necessário."],
["Limite de segurança","O painel sinaliza cada saldo abaixo de 30. A regra é aplicada separadamente a Comprados sem uso e Ativados sem dono.","Acompanhe o painel; planeje reposição antes da ruptura; não espere que o alerta gere compra automática."]
]],
["Rotina recomendada: recebimento","O recebimento começa com a conferência da quantidade adquirida e a atualização do saldo comprado.",[
["Conferência física","Conte os chips recebidos e compare com documento de aquisição. Verifique integridade das embalagens e registre divergências fora do sistema conforme o processo interno.","Não registre quantidade estimada; se houver diferença, resolva antes de lançar; mantenha evidência de recebimento."],
["Lançar compra","Abra Estoque / matéria-prima, informe a quantidade e selecione Registrar compra. Confira o saldo e a linha do histórico.","Registre uma vez; confirme o saldo; não use cadastro individual nesta etapa."],
["Armazenar","Guarde as unidades ainda não ativadas em local definido pela empresa. A página de estoque controla o saldo, mas não cria posição individual para cada unidade.","Mantenha separação física; identifique lotes quando necessário; registre a ativação quando ocorrer."]
]],
["Rotina recomendada: ativação","Depois da ativação técnica, transfira a quantidade correspondente no portal.",[
["Contar ativados","Confirme quantas unidades foram efetivamente ativadas. Não inclua chips que falharam ou ainda aguardam processo.","Conte unidades concluídas; se o lote for parcial, registre apenas o parcial; mantenha documentação externa."],
["Registrar ativação","Na página Estoque, informe a quantidade no cartão Ativar chips. O sistema verifica saldo comprado e move unidades para ativados sem uso.","Confirme o saldo comprado; envie; confira o novo saldo ativado."],
["Preparar atribuição","Unidades ativadas sem uso aguardam responsável. Quando houver atribuição, cadastre o chip individual e preencha número e localização.","Não cadastre sem dono; confirme saldo disponível; prepare os dados do responsável."]
]],
["Rotina recomendada: atribuição","A atribuição transforma uma unidade ativada em um registro individual com responsável.",[
["Separar informações","Tenha número, ICCID, operadora, responsável e destino físico. Reúna dados de FarolChat e BM quando forem aplicáveis.","Confirme o responsável; confira o telefone; determine caixa e compartimento."],
["Cadastrar","Use Novo chip e preencha os campos obrigatórios e complementares. O cadastro consome uma unidade de ativados sem uso.","Verifique o saldo; selecione localização; salve uma vez e aguarde confirmação."],
["Conferir resultado","Localize o chip na tabela e confirme responsável, situação e posição. O histórico deve registrar o cadastro.","Abra Localizar chip; confira o resultado; faça a entrega física e registre procedimento externo se necessário."]
]],
["Rotina recomendada: transferência física","Quando um chip muda de lugar, atualize sua localização no mesmo momento da movimentação física.",[
["Planejar","Identifique origem, destino e posição livre. Se for uma transferência individual, edite o cadastro; para muitos chips, use Movimentação em massa.","Confira vagas; evite conflitos; comunique a equipe."],
["Atualizar","No cadastro, escolha caixa, compartimento e posição corretos. Em lote, selecione os chips e o compartimento de destino.","Confirme a posição; execute a transferência; aguarde a sincronização."],
["Validar","Confira o novo local na tabela, no detalhe do compartimento e no histórico. Compare com a posição física.","Não finalize sem conferir; corrija divergências; atualize etiquetas."]
]],
["Rotina recomendada: encerramento e baixa","Quando uma unidade deixa de compor o estoque disponível, a baixa deve ser registrada na categoria correta.",[
["Identificar a categoria","Verifique se a unidade ainda está no saldo comprado ou no saldo ativado sem uso. Chips já cadastrados devem ter seu registro individual atualizado conforme a operação.","Não faça baixa em categoria incorreta; não apague registros para corrigir saldo; mantenha trilha."],
["Registrar motivo","Informe quantidade e justificativa na área Diminuir estoque / registrar baixa. A operação exige confirmação.","Use descrição verificável; confira quantidade; cancele se o motivo estiver incompleto."],
["Conferir","Verifique o saldo atualizado e a movimentação registrada. Se houver perda ou incidente, siga também o processo de comunicação da empresa e operadora.","Guarde protocolo externo; confira painel; informe a equipe responsável."]
]],
["Problemas comuns: não consigo entrar","Falhas de acesso podem estar relacionadas a credencial, sessão, conexão ou disponibilidade do serviço.",[
["Verificações iniciais","Confirme o endereço, a conexão e se a tela de senha realmente foi apresentada pelo domínio correto. Digite a senha atual sem espaços adicionais.","Confira Caps Lock; não compartilhe credencial; não tente senhas aleatórias repetidamente."],
["Sessão e atualização","Se a sessão expirou, o sistema volta a solicitar senha. Recarregar pode atualizar a tela, mas não substitui credencial válida.","Entre novamente; confira o status do banco; reabra a operação que não foi salva."],
["Escalonamento","Se o erro persistir, registre horário, mensagem apresentada e navegador. Encaminhe ao suporte interno sem incluir a senha.","Envie captura sem dados sensíveis; informe se outros usuários também estão afetados; aguarde orientação."]
]],
["Problemas comuns: banco indisponível","Quando o sistema não consegue consultar a API de estado, a aplicação bloqueia a edição.",[
["Sinais","A barra lateral informa Banco de dados indisponível — somente leitura e pode aparecer uma notificação de falha de conexão.","Não continue tentando cadastrar; não use dados locais como confirmação; aguarde a recuperação."],
["Ações do usuário","Verifique a internet e atualize a página depois de alguns instantes. Se a falha persistir, informe ao suporte a hora e o estado apresentado.","Evite várias atualizações seguidas; mantenha o registro do erro; não altere configurações técnicas."],
["Retomada","Depois de reconectar, confirme Banco de dados conectado e confira os registros atuais antes de retomar a rotina.","Verifique se a última ação foi salva; refaça somente o que estiver ausente; confira movimentações."]
]],
["Problemas comuns: número duplicado","A mensagem de duplicidade indica que o número normalizado já está cadastrado em outro registro ativo.",[
["Localizar o registro","Use Todos os chips ou Localizar chip para pesquisar o número completo ou parte dele. Confira o responsável, ICCID e situação.","Pesquise sem pontuação; confira registros parecidos; verifique se o número já pertence ao chip correto."],
["Corrigir","Se o registro existente estiver incorreto, edite-o. Se o novo chip for realmente diferente, confirme a linha telefônica e o estado do registro anterior antes de cadastrar.","Não altere o número apenas para contornar a regra; evite duplicidade operacional; registre mudança legítima."],
["Retirados","O validador de duplicidade considera a situação de estoque e não bloqueia da mesma forma registros Retirados. Isso não significa que a linha possa ser reutilizada sem conferência.","Confirme o encerramento real; mantenha o histórico; consulte a equipe responsável."]
]],
["Problemas comuns: posição ocupada","A validação informa que a posição escolhida já está associada a outro chip utilizado.",[
["Identificar ocupante","Abra a caixa e compartimento e confira as 40 posições. Localize o chip que ocupa o número escolhido.","Confirme a posição; verifique o mapa; não remova o registro sem entender a situação física."],
["Escolher outra vaga","Selecione outra posição livre ou deixe a seleção em branco para que o sistema procure a primeira vaga disponível.","Confira o novo número; respeite o limite 01–40; salve novamente."],
["Divergência física","Se a tela e o armazenamento físico divergirem, faça conferência antes de alterar. A validação lógica não garante que o chip esteja fisicamente no lugar.","Registre a divergência; corrija localização com autorização; confira histórico após ajuste."]
]],
["Problemas comuns: CSV não importa","Falhas no lote podem decorrer de cabeçalhos, números, responsáveis, estoque ou localização.",[
["Arquivo vazio ou cabeçalho","Confirme que o arquivo contém linhas de dados e que o cabeçalho usa nomes reconhecidos. Se não houver cabeçalho, o sistema espera número na primeira coluna.","Use Número, Operadora, Responsável e ICCID; salve como CSV; evite linhas de título antes do cabeçalho."],
["Dados inválidos","O sistema ignora números fora do tamanho aceito, duplicados, chips sem responsável e estoque diferente de Utilizado. A mensagem informa linha e motivo.","Corrija a linha apontada; não apague colunas sem necessidade; confira o formato dos números."],
["Saldo insuficiente","Se a quantidade aprovada superar Ativados sem uso, nenhum item do lote é cadastrado. O saldo precisa comportar todos os registros aprovados.","Ative unidades antes; confira o saldo; reexecute o lote depois da correção."]
]],
["Problemas comuns: importação de backup","Um backup pode ser recusado por JSON inválido, estrutura incompleta ou proteção contra redução de dados.",[
["Arquivo ilegível","Confirme se o arquivo é JSON válido e se não foi aberto e salvo como texto com caracteres adicionais. A importação exige chips, moves e boxes.","Use o arquivo original exportado pelo sistema; não altere extensão apenas; gere outro backup se necessário."],
["Estrutura incompleta","O sistema exige arrays de chips, movimentações e caixas, com ao menos uma caixa. Também verifica itens inválidos ou repetidos.","Não remova propriedades estruturais; compare com backup original; solicite suporte para conversões."],
["Redução bloqueada","Em ambiente sem autenticação, uma importação que reduza a base em mais de 20% com cinco ou mais chips pode ser bloqueada. Isso protege contra substituição acidental.","Não tente contornar; habilite o fluxo autorizado com a equipe técnica; confirme a versão correta."]
]],
["Problemas comuns: dados não aparecem","Quando um chip não aparece, o motivo pode ser filtro, termo de busca, localização ou ausência de sincronização.",[
["Filtros ativos","Em Todos os chips, filtros de estoque e Meta podem esconder registros. Na busca Localizar chip, filtros avançados também restringem os resultados.","Limpe o termo; selecione Todos os estoques e Todos os status Meta; limpe os filtros de busca."],
["Critério de pesquisa","Confira se está usando Número ou Código. O modo Código procura ICCID; o modo Número procura telefone.","Alterne o modo; pesquise por parte do identificador; confirme se o campo foi preenchido."],
["Dados centrais","Se a conexão falhou, a aplicação pode estar em somente leitura. Verifique o estado do banco e recarregue quando restabelecer.","Não crie duplicata para compensar; confirme o estado central; consulte Movimentações."]
]],
["Mensagens e notificações","O portal utiliza notificações temporárias e mensagens de validação para informar o resultado das ações.",[
["Toast de sucesso","Mensagens como Chip cadastrado com sucesso ou CSV exportado confirmam que a ação foi concluída conforme o fluxo. Nas gravações, a confirmação de sucesso é retida até o servidor responder.","Leia a mensagem completa; confira o registro; não clique repetidamente."],
["Avisos de validação","Mensagens de número inválido, posição ocupada, saldo insuficiente ou caixa inválida indicam que a ação foi recusada. Corrija o campo antes de tentar novamente.","Siga o texto do aviso; não ignore validações; mantenha os dados originais para comparação."],
["Falhas inesperadas","A aplicação pode exibir um painel de erro de runtime com a mensagem e botão Recarregar página. O painel não significa que os dados centrais foram apagados.","Anote a mensagem; recarregue quando seguro; comunique o suporte se voltar a ocorrer."]
]],
["Perguntas frequentes: estoque","Este capítulo responde às dúvidas mais comuns sobre saldos e cadastros.",[
["Por que não posso cadastrar chip sem responsável?","A regra operacional do SIM Inventory é manter unidades sem dono nos saldos de matéria-prima. O registro individual representa um chip atribuído e por isso exige responsável.","Use Comprados para unidade ainda não ativada; use Ativados sem uso após ativar; cadastre individualmente quando houver responsável."],
["O que acontece ao cadastrar?","Cada novo cadastro individual ou em lote reduz uma unidade de Ativados sem uso. A edição de um chip existente não consome novamente o saldo.","Confira o saldo antes; evite cadastrar duas vezes; confira histórico."],
["Por que os saldos não mudam juntos?","Compra aumenta Comprados. Ativação diminui Comprados e aumenta Ativados sem uso. Cadastro consome Ativados sem uso. Baixa reduz a categoria selecionada.","Leia a operação registrada; confira a categoria; compare com a movimentação."]
]],
["Perguntas frequentes: caixas e posições","As caixas representam endereços físicos organizados por período e dia.",[
["Quantos compartimentos há por caixa?","São 28 compartimentos: sete dias para cada um dos quatro períodos. Cada compartimento tem 40 posições.","A capacidade teórica é 1.120 posições por caixa; a ocupação real depende dos chips localizados."],
["Posso renomear um compartimento?","Sim, o rótulo visual pode ser personalizado. A identidade interna, período e posição permanecem iguais.","Use até 40 caracteres; não espere reorganização automática; restaure o nome padrão se necessário."],
["Posso mover apenas alguns chips?","Sim. Use Movimentação em massa, selecione os chips desejados e escolha o compartimento de destino.","Confira origem e destino; verifique vagas; valide o resultado no mapa."]
]],
["Perguntas frequentes: FarolChat e Meta","Os campos FarolChat e Meta são informações de referência mantidas junto ao registro do chip.",[
["O portal consulta o FarolChat ao vivo?","A interface permite armazenar mapeamento de conta, caixa e links e importar dados JSON. A presença desses campos não significa que cada abertura da tela execute uma consulta em tempo real à plataforma externa.","Trate o conteúdo como informação sincronizada/importada; confira a data de sincronização quando disponível; valide na fonte externa."],
["O que significa Sem link?","Quando existe referência FarolChat, mas não há link ativo no registro, a tabela pode exibir que o chip não está em nenhum link.","Não confunda com Fora do FarolChat; confira a conta e o histórico de mapeamento."],
["Status Meta é status da linha?","Não. Status Meta é um campo separado da situação operacional e possui valores próprios como Ok, Restrito, Banido e Desativado.","Use a situação para condição operacional; use status Meta para a referência Meta; mantenha datas e observações corretas."]
]],
["Perguntas frequentes: relatórios e recuperação","Relatórios oferece arquivos para análise e recuperação, além do histórico de versões do servidor.",[
["CSV ou JSON?","CSV é indicado para abrir em planilhas e analisar colunas. JSON é indicado para preservar a estrutura completa e importar um backup.","Exporte ambos conforme a política; proteja os arquivos; não use CSV como backup integral."],
["O backup substitui tudo?","Sim. Importar backup JSON substitui chips, movimentações, caixas, saldos e demais dados presentes no estado do backup, após validações e confirmação.","Faça backup atual antes; confirme a data do arquivo; comunique usuários."],
["O histórico sempre pode restaurar?","Não. A restauração depende da autenticação estar habilitada no ambiente. Em configuração pública, a interface informa que restauração está desativada.","Consulte o suporte; mantenha backups externos; não prometa recuperação sem verificar configuração."]
]],
["Glossário de termos","Este glossário padroniza palavras usadas na interface e neste manual.",[
["Inventário e estoque","Chip: registro individual. Matéria-prima: saldo de unidades sem registro individual. Comprados: unidades ainda não ativadas. Ativados sem uso: unidades ativadas aguardando responsável. Utilizados: registros individualizados com responsável.","Saldo: quantidade disponível; baixa: redução justificada; ativação: transferência de etapa; cadastro: criação de registro individual."],
["Localização","Caixa: recipiente ou grupo físico. Compartimento: combinação de dia e período. Posição: número de 01 a 40 dentro do compartimento. Ocupação: quantidade de posições utilizadas.","Manhã, Tarde, Noite e Suporte são períodos; SEG a DOM são dias; capacidade é o limite de posições."],
["Integração e histórico","FarolChat: campos de conta, inbox e links. BM: Business Manager. ICCID: identificador do SIM. Snapshot: cópia de estado salva pelo servidor. CSV e JSON são formatos de arquivo.","Status Meta não é situação operacional; movimentação é evento registrado; sincronização é atualização confirmada no banco."]
]],
["Campos e validações: referência rápida","A tabela resume os principais campos e suas regras de preenchimento.",[
["Obrigatórios","Número telefônico e Responsável são obrigatórios no cadastro individual. Número deve ter 10 a 13 dígitos normalizados. Responsável precisa conter texto não vazio.","ID da BM, quando informado, deve conter apenas dígitos; posição deve estar entre 1 e 40; compartimento deve pertencer à caixa."],
["Opcionais","Operadora, ICCID, observações, conta/inbox FarolChat, links, BM, status Meta, data e observação Meta podem ser preenchidos quando conhecidos.","Não invente valores; deixe em branco quando desconhecido; mantenha consistência."],
["Regras de localização","Cada posição é única por compartimento e cada compartimento comporta 40 chips. A primeira vaga livre pode ser escolhida automaticamente.","Não atribua posição sem compartimento; não ultrapasse capacidade; confira caixa e compartimento."]
]],
["Checklist de abertura do dia","Use este roteiro como conferência operacional antes de iniciar os cadastros e movimentações.",[
["Conexão e saldos","Confirme banco conectado. Leia Comprados e Ativados sem uso e observe se algum saldo está abaixo de 30.","Confira os alertas individualmente; valide divergências; informe a equipe quando houver risco de ruptura."],
["Rotinas pendentes","Revise movimentações recentes e operações pendentes. Confira se os chips recebidos, ativados ou entregues foram registrados.","Não duplique lançamentos; conclua registros atrasados; confira o responsável."],
["Organização física","Abra Caixas e posições e verifique compartimentos usados na rotina do dia. Confirme vagas e etiquetas.","Atualize localização; corrija divergências; planeje transferências."]
]],
["Checklist de encerramento do dia","Ao terminar, confira se as alterações do dia foram sincronizadas e se a organização física corresponde ao portal.",[
["Registros","Confira novos chips e alterações de responsável, situação e status Meta. Verifique se cada cadastro tem número e responsável corretos.","Revise a listagem; corrija erros; confira movimentações."],
["Estoque e localização","Compare compras, ativações e baixas com os eventos do dia. Verifique as posições físicas que foram movimentadas.","Confira saldos; valide ocupação; investigue posição duplicada ou vaga inesperada."],
["Proteção de dados","Gere backup conforme a política interna e encerre a sessão em equipamento compartilhado quando aplicável.","Guarde arquivo em local autorizado; não compartilhe links públicos; confirme saída."]
]],
["Checklist de auditoria do inventário","A auditoria compara a realidade física com os registros digitais.",[
["Amostragem","Selecione caixas e compartimentos e compare número, ICCID e posição com os registros do sistema.","Registre itens conferidos; escolha amostra representativa; amplie a conferência em caso de divergência."],
["Saldos","Compare o saldo comprado e ativado sem uso com controles de recebimento e ativação. Revise baixas e justificativas.","Confirme quantidades; procure lançamentos repetidos; valide o saldo final."],
["Plano de correção","Classifique divergências entre dado incorreto, posição errada, chip ausente ou evento não registrado. Corrija com rastreabilidade.","Não apague evidências; registre a correção; revise o histórico após ajuste."]
]],
["Suporte e encaminhamento de incidentes","Quando a dúvida não puder ser resolvida pelo manual, encaminhe informações suficientes para análise.",[
["O que informar","Registre página, ação executada, horário, mensagem completa, navegador e se o problema afeta outros usuários. Inclua número ou ID somente em canal autorizado.","Não envie senha; remova dados pessoais desnecessários; anexe captura de tela quando segura."],
["Prioridade","Falha que impede acesso ou gravação deve ser comunicada rapidamente. Divergência de estoque ou localização deve ser sinalizada antes de novas movimentações.","Interrompa ações que possam ampliar o erro; preserve estado atual; aguarde orientação."],
["Responsabilidade","Este manual descreve a interface e o comportamento implementado. Regras de negócio internas, contatos e horários de suporte devem ser definidos pela organização.","Use o canal interno vigente; não invente contato; registre data e retorno do atendimento."]
]],
["Controle de versão e atualização do manual","A documentação deve acompanhar as mudanças funcionais do SIM Inventory.",[
["Versão desta edição","Esta edição 1.0 foi estruturada com base na interface e nos módulos do repositório consultados em dezembro de 2026. A organização segue o modelo de referência enviado, ampliado para cobrir as funções atuais.","Compare a documentação com a tela publicada; consulte a data da versão; reporte divergências."],
["Quando revisar","Revise o manual quando uma página, campo, regra de validação, integração ou fluxo de gravação mudar. Atualizações visuais também podem exigir revisão de capturas e nomes de controles.","Registre o que mudou; mantenha o sumário; verifique os links internos."],
["Responsável e aprovação","O modelo enviado prevê responsável, suporte, horário e histórico de revisão. Esses dados institucionais não foram preenchidos porque não constam da configuração funcional consultada.","A organização deve inserir nome do responsável, canal de suporte, horário e aprovador; não atribua esses dados sem confirmação."]
]],
["Apêndice: roteiro completo de cadastro","Este roteiro consolida o fluxo do início ao fim para um chip individual.",[
["Preparação","Confirme que há uma unidade em Ativados sem uso. Tenha número, responsável e, quando disponíveis, ICCID, operadora, BM e dados FarolChat.","Se não houver saldo ativado, registre compra e ativação; não cadastre sem responsável."],
["Execução","Abra Novo chip, preencha os campos, escolha caixa/compartimento/posição e salve. O sistema valida duplicidade, capacidade e saldo.","Corrija mensagens; aguarde sincronização; não repita o clique."],
["Conferência","Localize o chip em Todos os chips e Localizar chip. Confira a localização e o histórico de cadastro.","Compare com o SIM físico; confira saldo reduzido; finalize a entrega."]
]],
["Apêndice: roteiro completo de transferência","Este roteiro resume a mudança de localização de um ou vários chips.",[
["Preparação","Defina origem e destino e confira a capacidade do compartimento. Para transferência integral, avalie Mover caixa; para seleção parcial, use Movimentação em massa.","Escolha o método adequado; não misture os dois fluxos; informe a equipe."],
["Execução","Na movimentação em massa, selecione a origem, destino, bloco e chips. Revise a quantidade e confirme. Para mover a caixa, informe a caixa de destino e confirme.","A operação valida capacidade antes de alterar; se não houver vagas, corrija o destino; não tente dividir sem planejamento."],
["Conferência","Confira nova localização na tabela, no mapa e no histórico. Faça a transferência física e atualize etiquetas.","Garanta que a posição digital e física coincidem; registre divergências."]
]],
["Apêndice: roteiro de recuperação de dados","A recuperação exige cautela porque pode substituir o estado central.",[
["Escolher fonte","Identifique se a recuperação virá de backup JSON local ou snapshot do servidor. CSV não é cópia integral do sistema.","Confirme data e origem; valide integridade; preserve a base atual."],
["Autorização e execução","A importação JSON solicita confirmação e pode ter proteção contra redução. A restauração de snapshot depende de autenticação habilitada.","Solicite autorização; não contorne bloqueios; leia a contagem antes de confirmar."],
["Validação pós-recuperação","Confira chips, caixas, saldos, movimentações e mapeamentos. Verifique se o sistema está sincronizado e se os operadores podem retomar.","Compare com o esperado; registre a recuperação; faça novo backup."]
]],
["Matriz de funcionalidades por página","A matriz ajuda a localizar rapidamente a área responsável por cada tarefa.",[
["Painel e estoque","Visão geral: indicadores, alertas, ocupação e recentes. Estoque: compra, ativação, baixa e histórico de saldos.","Use o painel para acompanhar; use Estoque para alterar matéria-prima."],
["Cadastro e organização","Todos os chips: cadastro individual, CSV, planilha, filtros, edição e status Meta. Caixas e posições: caixas, compartimentos, posições e transferências.","Use Todos os chips para registros individuais; use Caixas para endereço físico."],
["Consulta e controle","Localizar chip: busca por número/ICCID e filtros. Movimentações: trilha de alterações. Relatórios: exportação, backup, importação e snapshots.","Use a busca para localizar; histórico para auditar; relatórios para preservar ou analisar."]
]],
["Limites e funcionalidades não apresentadas na interface","Este capítulo separa o que está implementado do que não deve ser presumido pelo usuário.",[
["Perfis de usuário","O modelo de referência cita Administrador, Operador e Consulta, mas a interface atual consultada não oferece gerenciamento de perfis individuais. O acesso protegido é baseado em senha quando habilitado.","Não prometa permissões diferentes por pessoa; siga a política de acesso vigente; solicite desenvolvimento se houver necessidade."],
["Integrações externas","Os campos FarolChat/BM e a importação JSON armazenam mapeamentos. A presença desses dados não comprova que exista consulta externa em tempo real em cada tela.","Confirme na plataforma de origem; confira a data de sincronização; não interprete o manual como documentação de API externa."],
["Suporte e políticas internas","Contato, horário, responsáveis e regras de incidentes dependem da organização e não foram especificados no código da aplicação.","Preencha esses dados oficialmente; não invente e-mail ou telefone; atualize esta seção quando houver definição."]
]],
["Encerramento e referência rápida","O SIM Inventory deve ser usado como registro central de chips e de sua localização, com atualização no momento em que os eventos acontecem.",[
["Princípios essenciais","Não cadastrar sem responsável; controlar unidades sem dono no estoque; manter localização física correta; revisar alertas abaixo de 30; registrar compras, ativações e baixas.","Confirme banco conectado; aguarde a confirmação de gravação; use filtros e histórico para conferência."],
["Onde encontrar cada ação","Novo chip fica no painel e em Todos os chips. Estoque controla matéria-prima. Caixas e posições controla armazenamento. Localizar chip pesquisa. Movimentações registra histórico. Relatórios exporta e recupera dados.","Use o sumário lateral para voltar ao capítulo adequado; pesquise termos; consulte a interface atual."],
["Compromisso de atualização","Este manual é uma referência operacional da edição indicada na capa. Se a interface evoluir, a documentação deverá ser revisada para refletir fielmente os controles e regras publicados.","Reporte telas divergentes; registre sugestões; mantenha a cópia impressa identificada pela versão."]
]]
];

const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tocGroups = [{"name":"Primeiros passos","sub":"Conheça o portal e seus controles básicos.","start":1,"end":11},{"name":"Painel e controle de estoque","sub":"Acompanhe saldos, compras, ativações e baixas.","start":12,"end":16},{"name":"Cadastro e gestão de chips","sub":"Cadastre, edite, importe e consulte os registros.","start":17,"end":39},{"name":"Caixas e organização física","sub":"Organize caixas, compartimentos, posições e transferências.","start":40,"end":52},{"name":"Movimentações e relatórios","sub":"Audite alterações, exporte dados e gerencie backups.","start":53,"end":61},{"name":"Sincronização e segurança","sub":"Entenda gravação central, uso compartilhado e proteção.","start":62,"end":64},{"name":"Boas práticas e rotinas","sub":"Procedimentos recomendados para o trabalho diário.","start":65,"end":72},{"name":"Solução de problemas","sub":"Diagnóstico de falhas e mensagens do sistema.","start":73,"end":80},{"name":"Perguntas frequentes e referências","sub":"Respostas rápidas, glossário, campos e checklists.","start":81,"end":91},{"name":"Apêndices e encerramento","sub":"Roteiros completos, matriz funcional e limites documentados.","start":92,"end":97}];
const renderGroup = (group, index, sidebar = false) => {
 const entries = chapters.slice(group.start - 1, group.end).map((chapter, offset) => {
  const number = group.start + offset;
  return '<li class="toc-entry"><a href="#cap-'+number+'"><b>'+String(number).padStart(2,"0")+'</b><span>'+esc(chapter[0])+'</span></a></li>';
 }).join("");
 if(sidebar) return '<details class="toc-group"'+(index===0?' open':'')+'><summary><span class="toc-group-title">'+group.name+'</span><span class="toc-group-count">'+(group.end-group.start+1)+'</span></summary><ol>'+entries+'</ol></details>';
 return '<section class="toc-category"><div class="toc-category-head"><div><h3>'+group.name+'</h3><p>'+group.sub+'</p></div><span class="toc-category-count">'+String(group.start).padStart(2,"0")+'–'+String(group.end).padStart(2,"0")+'</span></div><ol>'+entries+'</ol></section>';
};
document.getElementById("mainToc").innerHTML = tocGroups.map((group,index)=>renderGroup(group,index,false)).join("");
document.getElementById("sideToc").innerHTML = tocGroups.map((group,index)=>renderGroup(group,index,true)).join("");
document.getElementById("tocSearch").addEventListener("input",event=>{
 const q=event.target.value.trim().toLocaleLowerCase("pt-BR");
 document.querySelectorAll(".toc-entry").forEach(item=>{
  const match=item.textContent.toLocaleLowerCase("pt-BR").includes(q);
  item.classList.toggle("hidden-by-search",!match);
 });
 document.querySelectorAll(".toc-group,.toc-category").forEach(group=>{
  const hasResults=group.querySelector(".toc-entry:not(.hidden-by-search)");
  group.classList.toggle("hidden-by-search",!hasResults);
  if(group.matches("details") && q && hasResults) group.open=true;
  if(group.matches("details") && !q) group.open=false;
 });
});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){document.querySelectorAll("#sideToc a").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+entry.target.id))}
}),{rootMargin:"-15% 0px -75% 0px"});
document.querySelectorAll(".chapter").forEach(chapter=>observer.observe(chapter));


// Renderização dos capítulos e controles do manual.
const chaptersContainer = document.getElementById("chapters");
if (!chaptersContainer) throw new Error("Contêiner de capítulos #chapters não encontrado.");

chaptersContainer.innerHTML = chapters.map((chapter, index) => {
  const number = index + 1;
  const sections = chapter[2].map((section, sectionIndex) => {
    const tips = section[2]
      ? '<div class="note"><strong>Orientação:</strong> ' + esc(section[2]) + '</div>'
      : "";
    return '<section class="chapter-section"><h3>' + esc(section[0]) +
      '</h3><p>' + esc(section[1]) + '</p>' + tips + '</section>';
  }).join("");
  return '<article class="chapter" id="cap-' + number + '">' +
    '<header class="chapter-head"><span class="chapter-kicker">CAPÍTULO ' +
    String(number).padStart(2, "0") + ' · SIM INVENTORY</span><h2>' +
    esc(chapter[0]) + '</h2><p class="chapter-lead">' +
    esc(chapter[1]) + '</p></header>' + sections +
    '<footer class="chapter-foot"><span>Manual de Instruções · SIM Inventory</span>' +
    '<span class="chapter-number">' + String(number).padStart(2, "0") +
    ' / ' + String(chapters.length).padStart(2, "0") +
    '</span></footer></article>';
}).join("");

const printButton = document.getElementById("printBtn");
if (printButton) printButton.addEventListener("click", () => window.print());

const themeButton = document.getElementById("themeBtn");
const applyManualTheme = (dark) => {
  document.body.classList.toggle("dark", dark);
  if (themeButton) themeButton.setAttribute("aria-pressed", String(dark));
  try { localStorage.setItem("sim-inventory-manual-theme", dark ? "dark" : "light"); } catch (_) {}
};
let savedTheme = "light";
try { savedTheme = localStorage.getItem("sim-inventory-manual-theme") || "light"; } catch (_) {}
applyManualTheme(savedTheme === "dark");
if (themeButton) themeButton.addEventListener("click", () => {
  applyManualTheme(!document.body.classList.contains("dark"));
});

// Recalcula a navegação ativa após os capítulos terem sido inseridos no DOM.
if ("IntersectionObserver" in window) {
  const chapterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll("#sideToc a").forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    }
  }), { rootMargin: "-15% 0px -75% 0px" });
  document.querySelectorAll(".chapter").forEach(chapter => chapterObserver.observe(chapter));
}
