# Ms. Addams — Universo Literário 5.0

Seis melhorias integradas ao site público e ao Gabinete, sem apagar nem substituir manuscritos, cartas, favoritos ou indicadores.

## 1. O único SQL adicional

1. Entre no Supabase do projeto usado em msaddams.com.
2. Abra SQL Editor → New query.
3. No GitHub, copie o arquivo **db/biblioteca-v5.sql** inteiro.
4. Cole no SQL Editor e clique **Run**.
5. Confira **Success. No rows returned**.
6. Atualize o site e o Gabinete com **Ctrl + Shift + R**.

SQL: https://github.com/msaddamsescritos-hue/ms-addams/blob/main/db/biblioteca-v5.sql

A atualização cria apenas as duas tabelas novas, políticas de acesso e um gatilho de data de edição. Não apaga dados antigos. O arquivo é preparado para ser executado novamente sem duplicar as políticas ou os gatilhos.

## 2. O Gabinete Secreto

Página inicial → **O Gabinete Secreto**. Uma mesa interativa tem cinco objetos:

- Chave: abre o caminho para o Cofre das Entrelinhas.
- Rosa: leva ao convite de escolha de sentimento.
- Pena: leva à biblioteca dos manuscritos.
- Relógio: leva ao Arquivo das Desventuras.
- Retrato: apresenta a presença fictícia e simbólica de Ms. Addams, sem revelar identidade real.

O retrato é uma silhueta gráfica criada no código; não é fotografia da autora. Os controles são botões reais e funcionam por clique, toque e teclado.

## 3. Segredos nas páginas

Gabinete → **Segredos marginais**:
1. Escolha um capítulo no seletor.
2. Escreva um título e uma nota extra de até 1.200 caracteres.
3. Escolha a região aproximada da leitura (15%, 30%, 50%, 70%, 85%).
4. Salve como rascunho ou ative a opção de publicação.

Ao publicar, o leitor verá uma marca discreta na margem do capítulo, podendo abrir o texto em um pequeno papel. A posição é aproximada, porque as páginas mudam de acordo com o tamanho da tela e da fonte. A nota não modifica o corpo do manuscrito, e rascunhos não ficam públicos.

**Importante:** inicialmente não há notas; você deve escrever a primeira no Gabinete para que o marcador apareça.

## 4. Presença da personagem

O site apresenta uma silhueta fictícia e editorial de Ms. Addams em dois momentos: um retrato interativo no Gabinete Secreto e uma figura discreta na seção **Uma autora. Nenhum rosto.** Nenhum material revela ou representa sua identidade verdadeira.

## 5. O Cofre das Entrelinhas

Gabinete → **Cofre**:
1. Crie título, pequena chamada e carta completa de até 4.000 caracteres.
2. Escolha selo (cera, rosa, chave, lua ou pena).
3. Mantenha como rascunho, publique imediatamente ou escolha uma data futura.
4. Salve.

A carta aparece na seção pública Cofre das Entrelinhas somente após você marcar **Publicar** e, caso escolha uma data, ela chegar. O leitor pode romper o selo e abrir a carta sem login.

Rascunhos e cartas futuras são protegidos por RLS no Supabase. O site não se limita a esconder conteúdo no navegador: registros não autorizados não são enviados ao público.

**Importante:** inicialmente o Cofre está vazio; o primeiro conteúdo deve ser escrito pela autora.

## 6. Arquivo das Desventuras

Página inicial → **Arquivo das Desventuras**. Linha do tempo gerada a partir da tabela de capítulos públicos, mostrando número, título, sentimento, frase inicial e link de leitura. Não necessita manutenção duplicada. As datas só aparecem quando há uma data registrada de publicação. Rascunhos e agendamentos futuros não são mostrados.

## 7. Entrada por sentimento

Página inicial → **O que trouxe você até aqui?**. O leitor escolhe Amor, Amizade, Decepções, Recomeços ou Autoconhecimento. O site rola até a biblioteca e ativa o filtro correspondente. O recurso aproveita a mesma classificação que você controla no Gabinete → Manuscritos.

## 8. Verificações e proteção

- Verifique a página inicial no celular e no computador.
- Teste a tecla Tab nos objetos do Gabinete Secreto e o fechamento com Escape.
- Teste a escolha por sentimento e confirme se o filtro da biblioteca muda.
- Teste o Arquivo e abra um capítulo pela linha do tempo.
- Após executar o SQL, crie **uma carta de teste como rascunho**; confirme que ela não aparece no site. Só depois publique.
- Crie um segredo marginal de teste como rascunho. Ele não deve aparecer no capítulo; publique quando estiver pronto.
- Não coloque informações pessoais, nomes ou dados que identifiquem a autora nos textos do Cofre, nas notas marginais ou no retrato.
- Os efeitos visuais respeitam a preferência de acessibilidade de movimento reduzido; a leitura do manuscrito continua funcional sem os efeitos adicionais.
- Os recursos públicos usam a chave publicável do Supabase; não copie credenciais secretas para o GitHub.

## 9. Endereços

Site: https://msaddams.com/

Gabinete Secreto: https://msaddams.com/#gabinete-secreto

Entrada por sentimento: https://msaddams.com/#sua-historia

Arquivo das Desventuras: https://msaddams.com/#arquivo

Cofre: https://msaddams.com/#cofre

Gabinete privado: https://msaddams.com/painel/

A estrutura de leitura, os indicadores, as correspondências e o Clube de Leitores preexistentes são preservados.
