# Gestão Financeira — V1.6 (29/11/2026)

Três mudanças pedidas: a fatura não sobe lançamentos repetidos, as notificações podem ser apagadas, e o mês passa a "virar" no dia 5, com prazo para fechar.

## 1. Fatura: lançamentos repetidos não sobem

Ao lançar a fatura, seja lendo o PDF ou digitando vários itens, o app confere cada item contra o que **já está naquela fatura** e pula os repetidos.

### Quando um item conta como repetido
Precisa ter a **mesma parcela** (ex.: 2 de 6) e o **mesmo valor**, com até 2 centavos de diferença por arredondamento. Além disso, precisa ter um destes:
- a **mesma data da compra**, mesmo que o nome esteja diferente (ex.: "Pão de Açúcar" lançado à mão × "PAO DE ACUCAR LJ 1234" no PDF);
- ou uma **descrição parecida**.

### O que passa a ser reconhecido
- **Parcelas de compras já lançadas:** a parcela 2/6 de uma TV que entrou na fatura passada já está projetada, então não sobe de novo.
- **Gastos fixos no cartão:** a Netflix cadastrada como gasto fixo não é lançada de novo pela fatura.
- **Compras iguais de verdade:** cada lançamento existente cobre **um** item da fatura. Se a fatura tem duas corridas de Uber iguais e só uma foi lançada, a outra sobe normalmente.

### Onde a conferência acontece
- **Na leitura do PDF:** os repetidos já ficam de fora. Um "ver quais" mostra cada um e o motivo (ex.: "já lançada como 'Pão de Açúcar'" ou "já entra todo mês como gasto fixo").
- **De novo na hora de gravar, no servidor:** vale mesmo se você trocou o cartão ou o mês da fatura depois de ler o PDF, ou se subir o mesmo PDF duas vezes.
- O aviso final diz quantos subiram e quantos foram pulados. Se tudo já estava lançado, aparece "Nada a lançar".

## 2. Apagar notificações (sino)

- **Novidades do(a) parceiro(a):**
  - cada uma tem um **×** para apagar;
  - o **"Apagar todas"** limpa a lista, com confirmação;
  - cada um apaga só as suas, e os lançamentos não mudam.
- **Avisos** (fatura vencendo ou atrasada, limite, teto, acerto pendente):
  - o **×** **dispensa** o aviso, e o **"Dispensar todos"** dispensa todos de uma vez;
  - o aviso some e só volta **se a situação mudar**: uma fatura "vencendo" que passa a "atrasada", o mês seguinte, outra conta. Nada volta antes de 30 dias.
- Os selos do menu acompanham o que foi dispensado.

## 3. O mês vira no dia 5

- **Até o dia 5**, o app abre no **mês anterior**, que ainda está em acerto. Isso vale para o Início, o Acerto, os cartões, o pix, os vencimentos e os ganhos.
- **V1.6.1 — fechou antes do dia 5? Já vira.** Se o mês anterior for fechado antes do dia 5 (por qualquer um dos dois), o app passa a abrir no **mês corrente** na mesma hora, com o aviso "novembro de 2026 fechado. Agora o app já mostra dezembro de 2026.". Se ele for reaberto dentro do prazo, as telas voltam a abrir no mês anterior.
- **A partir do dia 6**, abre no mês corrente.
- O botão do seletor de mês virou **"Atual"** e leva ao mês de referência. Dá para navegar para qualquer mês como antes.
- **Prazo para fechar:** cada mês pode ser fechado **até o dia 5 do mês seguinte**.
  - A tela de Acerto mostra "Dá para fechar até 05/12/2026".
  - Depois do prazo, o botão some e o servidor recusa com uma mensagem clara.
  - **Reabrir** continua permitido a qualquer tempo.
- **Lembrete no sino** do dia 1 ao dia 5: "Feche novembro de 2026 até o dia 5", com o que ainda falta acertar. No dia 5 ele fica em destaque e some quando o mês é fechado.
- O dia da virada fica em `APP.DIA_VIRADA` (00_Config.js) e no `DIA_VIRADA` do JS_Base, caso queiram trocar.

## Arquivos

V1.6.1 mexe em `00_Config.js` (mês de referência olha o fechamento), `09_Avisos.js` (texto do lembrete), `JS_Base.html` (o app usa o mês de referência que o servidor informa) e `JS_Acerto.html` (depois de fechar ou reabrir, atualiza o mês das telas).

| Arquivo | O que mudou |
|---|---|
| `04_ImportarFatura.js` | Conferência de repetidos (`IMP.repetidos`). |
| `07_Rotas.js` | O lote pula os repetidos e devolve a lista; rotas para dispensar avisos; mês de referência; prazo de fechamento no acerto. |
| `12_Notificacoes.js` | Apagar notificações (uma, várias ou todas). |
| `09_Avisos.js` | Dispensar avisos; lembrete de fechar o mês. |
| `16_Controle.js` | Prazo para fechar (até o dia 5 do mês seguinte). |
| `00_Config.js` | `DIA_VIRADA`, `mesReferencia`, `prazoFechar`; V1.6. |
| `06_Painel.js` | Aviso de assinaturas também no mês de referência. |
| `JS_Base.html` | Mês de referência no seletor e botão "Atual". |
| `JS_Inicio.html` | × e "Apagar todas"/"Dispensar todos" no sino. |
| `JS_Faturas.html` | Lista dos repetidos e aviso final. |
| `JS_Acerto.html` | Prazo para fechar. |
| `Estilo.html` | Estilos do sino. |

Não há arquivos novos e a planilha não muda.

## Como foi testado
Os testes rodaram no simulador dos serviços do Google e no Chrome.

- **34 verificações novas:**
  - **Fatura:** o mesmo item lançado à mão com outro nome, a parcela 2/6 já projetada, o gasto fixo e a segunda corrida igual (que sobe); subir o mesmo lote duas vezes não lança nada; a fatura final fica certa.
  - **Notificações:** a Ana não apaga as do Beto; apagar várias e todas; dispensar e trazer de volta; o aviso de limite vale só para o mês dele.
  - **Mês de referência:** no dia 3 abre novembro; no dia 5 ainda novembro; no dia 6 dezembro; na virada do ano, dia 2 de janeiro mostra dezembro.
  - **Prazo para fechar:** dá para fechar até o dia 5, a partir do dia 6 o fechamento é recusado, e reabrir continua permitido.
- **Suítes anteriores:** as 72 verificações da V1.5 continuam passando. Na regressão contra a V1.5, a planilha final saiu idêntica, e só mudaram as respostas que ganharam campos novos.
- **No navegador:**
  - sino com × e "Apagar todas";
  - dispensar um aviso;
  - Acerto com o prazo;
  - lote com um item já lançado ("Nada a lançar").

  O teste pegou e corrigiu um erro em que a tela não abria. Ao final, nenhum erro de página.
