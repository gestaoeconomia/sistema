# V1.8 — pix/débito dos dias 1 a 5 entram no fechamento do mês anterior

**Regra:**
- **Cartão:** nada muda. A compra entra no acerto do mês da fatura em que cai.
- **Pix, débito e dinheiro:** o que vale é a data do pagamento, não o dia em que foi lançado no app. Os pagamentos feitos **do dia 1 ao dia 5** entram no acerto do **mês anterior** enquanto ele ainda **não foi fechado**.

**Exemplo:**
- Um pix de 01/12, com novembro ainda aberto, entra no acerto de novembro.
- Se novembro for fechado no dia 3, os pix dos dias 1 a 3 feitos antes do fechamento ficam em novembro. Os feitos depois de fechar, ainda no dia 3, e os dos dias 4 e 5 vão para dezembro.
- Do dia 6 em diante, sempre o mês da data.

**Detalhes:**
- Um pix do dia 2 lançado no app depois que novembro foi fechado pertence a novembro. Para lançá-lo, é preciso reabrir novembro, e o app avisa.
- Reabrir o mês não faz os pix que já tinham ido para o mês seguinte voltarem. O corte é o momento do **primeiro** fechamento.
- Se o mês anterior nunca for fechado, os pagamentos dos dias 1 a 5 ficam nele.
- Na tela **Pix e débito**, esses pagamentos aparecem na lista do mês anterior com a etiqueta "conta em novembro".
- A regra vale para pagamentos a partir de **01/12/2026**. Os anteriores continuam no mês da data, para não mudar acertos já feitos.
- Gastos fixos no pix continuam no mês a que pertencem.

## Arquivos
- `03_Regras.js`: `R.mesDoGasto`, usado no acerto.
- `16_Controle.js`: `FECH.corte` guarda o momento do 1º fechamento. Ao reabrir, o corte fica guardado.
- `07_Rotas.js`, `08_Extrato.js`, `11_Conferencia.js`, `12_Notificacoes.js`: lista de pix, resumo, travas de mês fechado e links passam a usar o mesmo mês.
- `JS_Gastos.html`, `Estilo.html`: etiqueta e explicação.
- `00_Config.js`: `INICIO_PIX_VIRADA` e versão V1.8.

## Testes
- 19 verificações novas.
- As da V1.7 (30), V1.6 (38) e V1.5 (72) continuam passando.
- Testes de tela sem erros.
