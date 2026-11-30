# V1.7 — excluir cartão com tudo e excluir várias compras de uma vez

## 1. Excluir cartão mesmo com compras ou gastos fixos
Em **Cartões e faturas ▸ Meus cartões ▸ lixeira**:
- **Cartão sem nada lançado:** pede confirmação e exclui.
- **Cartão com compras ou gastos fixos:** abre um aviso com o que sai junto: quantas compras e quanto somam (com todas as parcelas, inclusive as futuras), quantas são divididas e saem do acerto, os gastos fixos pelo nome e as marcações de fatura paga. Três opções:
  - **Cancelar**;
  - **Só desativar**: o cartão para de aparecer para novas compras e o histórico fica (como era antes);
  - **Excluir tudo**.
- Se a exclusão mexer em **mês já fechado**, o aviso diz quais meses e o servidor só aceita com essa confirmação.
- O(a) parceiro(a) recebe **um** aviso só, com as compras divididas que saíram.
- Por alguns segundos aparece **Desfazer**, que devolve o cartão com tudo.
- Só o titular vê os detalhes e exclui o cartão.

## 2. Selecionar várias compras e excluir de uma vez
Na fatura, o botão **Selecionar** mostra uma caixinha em cada compra. Clicar na linha também marca.
- A barra de seleção mostra quantas estão marcadas e quanto somam no mês. Tem **Todas** (respeita o filtro ativo), **Excluir selecionadas** e **Cancelar**.
- A confirmação lista as compras, avisa se alguma é parcelada (saem todas as parcelas) e se há divididas (saem do acerto e o(a) parceiro(a) é avisado(a), com um aviso só).
- Gastos fixos não entram na seleção: eles são encerrados pelo botão próprio.
- Se uma das compras estiver em mês fechado ou não for sua, **nenhuma** é excluída e aparece o motivo.
- **Desfazer** devolve todas de uma vez.

## Arquivos
| Arquivo | Mudança |
|---|---|
| `07_Rotas.js` | `GET /api/cartoes/:id/vinculos`; `DELETE /api/cartoes/:id?modo=tudo[&fechados=1]`; `POST /api/compras/excluir {ids}`. |
| `16_Controle.js` | Desfazer em lote (`DESF.guardarLote`). |
| `12_Notificacoes.js` | Um aviso único para várias compras excluídas. |
| `JS_Faturas.html` | Aviso de exclusão do cartão; seleção de compras. |
| `Estilo.html` | Barra de seleção e lista do aviso. |
| `00_Config.js` | Versão V1.7. |

## Como foi testado
- 30 verificações novas (permissões, mês fechado, aviso único, desfazer, nada sai se uma falhar); as da V1.6 (38) e da V1.5 (72) continuam passando.
- Teste de tela no computador e no celular, sem erros.
