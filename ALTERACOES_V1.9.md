# V1.9 — mais rápido para lançar e mais fácil de ler

## A. Fim do "recarregar"

1. **O lançamento aparece na hora.** Ao salvar, excluir, desfazer, marcar como pago ou registrar um acerto, só a parte que mudou é redesenhada.
   - O item salvo fica realçado por um instante.
   - A rolagem, o filtro digitado e o cartão escolhido continuam onde estavam.
   - Nada de "Carregando…".
   - Pelos botões **+ Pix** e **+ Cartão** do topo, a tela aberta só se atualiza: não volta ao topo nem é montada de novo.
   - Se o servidor recusar (por exemplo, um mês fechado), aparece o motivo e nada muda.
2. **Uma ida ao servidor por lançamento, em vez de três.** A gravação leva junto o que a tela aberta mostra, e a resposta já traz a tela atualizada. As leituras desse "junto" rodam depois de soltar a trava de gravação, para não segurar a vez do outro usuário. As listas do formulário (categorias) não são mais buscadas a cada lançamento.
3. **As telas abrem na hora com o que já foi visto** e conferem com o servidor por trás. Só redesenham se algo mudou, por exemplo um lançamento do outro.
   - Cada tela é lida numa só ida ao servidor. **Cartões e faturas** passou de 4 chamadas para 1, e Início, Acerto, Gastos fixos e Metas passaram de 2 para 1.
   - Depois de abrir um mês, o anterior e o seguinte já ficam prontos.
   - Ao sair da conta, ou ao entrar com outra, a memória é apagada.

## B. Lançar mais rápido

4. **Completar pela descrição.** Ao digitar "mer", aparecem os seus lançamentos parecidos. Escolher um preenche categoria, divisão e forma de pagamento (no pix) ou cartão (na compra). O valor também é preenchido quando os dois últimos foram iguais, como conta de luz ou mensalidade. O histórico é só seu: nada do outro aparece. Use ↑/↓ para escolher, Enter para confirmar e Esc para fechar.
5. **Teclado.** **Enter salva** (nas janelas de vários itens e de extrato o Enter não salva, para não lançar sem querer). O botão **"Salvar e lançar outro"** (Ctrl+Enter) mantém data, forma ou cartão e divisão, limpa o resto e volta para a descrição. A janela mostra a lista do que já foi lançado.
6. **Data com atalhos:** "Hoje · Ontem · Anteontem", e o calendário continua no campo.
7. **Compra no cartão mais enxuta:**
   - A ordem é Descrição → Valor → Parcelas.
   - "Valor da parcela" só aparece com 2 parcelas ou mais.
   - O cartão sugerido é o último que você usou neste aparelho.
   - "1ª fatura", observação e "alguém de fora paga" ficam em **Mais opções**, que abre sozinho quando a compra já tem esses dados.
   - A linha "Entra na fatura de …" continua sempre à vista.
8. **Valor com conta.** "45,90+12" vira 57,90 ao sair do campo ou apertar Enter. "3x12,50" vira 37,50, e dá para dividir com "/". O "-" continua sendo estorno.
9. **O aviso diz onde entrou:** "lançada — fatura de janeiro (Nubank)" ou "Conta no acerto de novembro" (pix dos dias 1 a 5). Se o lançamento não aparece na tela aberta, o aviso traz **Ver**, que abre a tela e o mês certos, com ele realçado.

## C. Ler mais fácil

10. **No celular, a lista vem primeiro.**
    - O texto explicativo de cada tela vira um ⓘ.
    - Mês, ação principal e ⋯ ficam numa linha só, e os botões secundários vão para o menu ⋯.
    - Na busca dos filtros, categoria e divisão ficam atrás de **Filtros** (com quantos estão ativos).
    - Na fatura, os 4 botões viram "Lançar · Marcar paga · ⋯".
    - Os cartões deslizam para o lado.
11. **Lançamentos agrupados por dia** ("Hoje", "Ontem", "sex, 05/12"), com o total do dia, em Pix e débito e na fatura. No celular, cada linha mostra descrição e valor em destaque e, embaixo, categoria · forma ou parcela · divisão · quem pagou e quanto o outro deve. Na fatura, a caixinha "dividir" fica na própria linha. Tocar na linha abre os detalhes, com Editar, Lançar de novo e Excluir.
12. **Início com "Últimos lançamentos":** os 5 mais recentes, seus e os divididos do outro. Nos seus há editar e desfazer, que apaga o lançamento e oferece "Desfazer" no aviso para trazer de volta.

## Correções de passagem
- Ao fechar uma janela, a tela não rola mais até o botão que a abriu.
- O rótulo "Selecionar para excluir" (V1.7), feito para o celular, aparecia também no computador.
- No celular, a primeira linha das listas ficava cinza depois de um toque (efeito de "mouse em cima").

## Arquivos
| Arquivo | Mudança |
|---|---|
| `01_Web.js` | Leituras junto com a gravação (`depois`) e leitura para o lote (`lerRota_`). |
| `17_Rapido.js` (**novo**) | `GET /api/varios` (várias leituras numa ida), `/api/ultimos` e `/api/historico-desc`. |
| `07_Rotas.js` | O pix salvo diz em que acerto entrou (`mes_acerto`). |
| `JS_Base.html` | Memória das leituras, leitura da tela, troca sem pulo, realce, ⓘ e ⋯, filtros recolhíveis, tabela por dia com linha resumida, Enter salva, atalhos de data, completar, valor com conta e aviso de onde entrou. |
| `JS_Gastos.html`, `JS_Faturas.html` | Formulários novos, listas por dia, detalhe do pix e leitura da tela numa ida. |
| `JS_Resumo.html` | "Últimos lançamentos". |
| `JS_Acerto.html`, `JS_Ganhos.html`, `JS_Fixos.html`, `JS_Metas.html`, `JS_Controle.html`, `JS_Conferencia.html` | Sem recarregar. |
| `JS_Inicio.html` | Botões do topo atualizam só a tela, e a memória é apagada ao sair. |
| `Estilo.html` | Visual de tudo isso. |
| `00_Config.js` | Versão V1.9. |

Nenhuma aba ou coluna nova na planilha.

Se o site do GitHub for atualizado antes do Apps Script, o app continua funcionando: sem o lote no servidor, ele lê uma coisa de cada vez, como antes. O ideal é atualizar os dois juntos.

## Como foi testado
- **Servidor:** 25 verificações novas (lote, leituras junto com a gravação, privacidade do histórico e dos últimos lançamentos). As das versões 1.5 a 1.8 continuam passando (159).
- **Telas:** 80 verificações no computador e no celular, com 0,4 s de atraso simulado por ida ao servidor.
  - Conferido: uma ida só por lançamento, nada de "Carregando…" depois de salvar, rolagem e filtro mantidos, realce, completar, Enter e "lançar outro", conta no valor, atalhos de data, "Ver" abrindo o mês certo, mês vizinho na hora, ⓘ, ⋯ e Filtros no celular, Últimos lançamentos com editar e desfazer, e acerto, vencimentos, ganhos, metas e gastos fixos atualizando no lugar.
  - Os testes de tela das versões 1.6 a 1.8 continuam passando.
