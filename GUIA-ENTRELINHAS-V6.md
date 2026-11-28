# Ms. Addams — Universo Literário 6.0

A atualização inclui as seis experiências solicitadas e um editor no Gabinete. Os textos antigos não são modificados.

## Ativação no Supabase

1. Abra https://supabase.com/dashboard/projects, selecione o projeto do site e entre em **SQL Editor → New query**.
2. Copie integralmente: https://github.com/msaddamsescritos-hue/ms-addams/blob/main/db/biblioteca-v6.sql
3. Cole e clique em **Run**. Resultado esperado: `Success. No rows returned`.
4. Recarregue o site e o Gabinete com **Ctrl + Shift + R**.

**Pré-requisito:** a instalação de base (incluindo `db/agendamento-capitulos.sql`) deve estar ativa. O SQL V6 usa sua própria função de atualização; não precisa executar novamente o V5 se este já estiver funcionando. Se o Cofre V5 ou os Segredos marginais V5 ainda não estiverem funcionando, execute `db/biblioteca-v5.sql` separadamente.

O SQL V6 cria somente `addams_experiences_v6` (textos e opções) e `addams_mural_ballots_v6` (escolhas anônimas por navegador), mais regras de acesso e funções de totalização. Não remove capítulos, cartas, filtros, métricas ou dados existentes.

## As seis experiências

### 1. O Espelho das Entrelinhas

Abra um capítulo e vá até aproximadamente o meio do livro. Um botão **✧ Olhe no Espelho das Entrelinhas** abre uma pergunta. O leitor escolhe uma das alternativas e recebe uma reflexão exclusiva para aquela escolha. Existe um exemplo literário genérico inicial, sem salvar nada sobre o leitor; você pode substituí-lo por um texto próprio no Gabinete.

### 2. A Gaveta das Palavras Perdidas

Na página inicial, dentro do **Gabinete Secreto**, a Gaveta oferece quatro palavras: Saudade, Coragem, Medo e Esperança. Ao clicar, aparece um bilhete com animação de papel. As palavras e os bilhetes podem ser personalizados em **Gabinete → Experiências → Gaveta**.

### 3. O Outro Lado da História

No Gabinete, crie uma experiência **O Outro Lado da História**, selecione o capítulo, escreva a confidência e publique. Surge um marcador no ponto indicado do manuscrito. Ao tocá-lo, aparece a nota, mantendo o capítulo original intacto. Enquanto você ainda não publicar uma nota própria, o site oferece uma breve **reflexão editorial de exemplo**, inspirada apenas no tema do título. Essa demonstração não se apresenta como fato autobiográfico da autora; é substituída quando você publicar sua própria anotação.

### 4. Uma Carta para Quem Voltou

Depois da primeira visita, se o leitor retornar no mesmo navegador após pelo menos seis horas, aparece um convite discreto na página inicial. Se houver novo capítulo publicado desde a visita anterior, o convite pode levar diretamente até ele. A detecção usa somente `localStorage`, sem conta, e-mail ou identificação pessoal, e o aviso pode ser fechado.

No **Gabinete → Experiências → Carta para Quem Voltou**, você pode publicar um título e um texto personalizado para essa mensagem. Não há pop-up automático em cada visita.

### 5. O Mural dos Ecos

No fim do capítulo há uma seleção de trechos já presentes no manuscrito para o leitor indicar sua preferência; **sem SQL/configuração**, a escolha é registrada apenas naquele navegador, sem apresentar contagens inventadas.

Para habilitar percentuais coletivos, crie um **Mural dos Ecos** no Gabinete, escolha o manuscrito, copie 2 ou 3 trechos curtos do capítulo e publique. O Mural utilizará as RPCs V6 para armazenar apenas um token aleatório e a alternativa por navegador e exibir totais sem nomes ou e-mails.

**Observação:** os votos não são pessoas únicas, e navegadores podem apagar/recriar tokens. Evite mudar a ordem de frases de um mural depois de receber votos, porque as contagens ficam associadas à posição da frase.

### 6. As Portas do Próximo Capítulo

Ao chegar à última página do manuscrito, surgem três portas:

- **O que ainda dói**;
- **O que preciso compreender**;
- **O que quero deixar para trás**.

Cada porta sugere outro capítulo já público. Você pode criar uma experiência **Portas do Próximo Capítulo** no Gabinete e editar os nomes, o convite e os destinos. Nenhum link aponta para rascunhos ou capítulos agendados.

## Como usar o editor

1. Entre em https://msaddams.com/painel/ com a conta administradora.
2. Abra a aba **Experiências**.
3. Escolha um tipo e um capítulo (ou **Página inicial** nas experiências globais).
4. Digite título, convite, opções e reflexões. Selecione **Novo opção** quando disponível.
5. Deixe **Tornar esta experiência pública** desmarcado para salvar um rascunho privado. Quando estiver pronto, marque para publicar e confirme a janela.
6. Para revisar ou apagar, use **Editar** ou **Excluir** na lista à direita.

O Mural exige ao menos 2 trechos, o Espelho pelo menos 2 escolhas, a Gaveta pelo menos 2 palavras e as Portas pelo menos 2 destinos. `O Outro Lado` exige uma confidência. A Carta de retorno não precisa de escolhas.

## Proteção da identidade

- Experiências em rascunho não são devolvidas aos visitantes pelo banco (políticas RLS).
- O público não consegue consultar diretamente a tabela de votos do Mural.
- O Mural permite participação anônima; não peça dados pessoais nas perguntas e reflexões.
- O editor não altera capítulos nem correspondências existentes.
- As interações respeitam a preferência do navegador por movimento reduzido.

## Links para testar

- Site: https://msaddams.com/
- Gabinete Secreto / Gaveta: https://msaddams.com/#gabinete-secreto
- Biblioteca: https://msaddams.com/#biblioteca
- Gabinete da autora: https://msaddams.com/painel/
- SQL: https://github.com/msaddamsescritos-hue/ms-addams/blob/main/db/biblioteca-v6.sql

Os exemplos literários de Espelho e Gaveta são novos, criados para a experiência, não trechos dos manuscritos originais. As confidências do **Outro Lado** ficam sob autoria e controle da autora.
