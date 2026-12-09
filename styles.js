//Style.js
import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const styles = StyleSheet.create({
  // TELA PRINCIPAL
  container: {
    flex: 1,
  },

  // CONTEÚDO (legado)
  conteudo: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingTop: 40,
  },

  // CARTÃO
  cartao: {
    width: "100%",
    maxWidth: 430,
    borderRadius: 22,
    padding: 22,
    elevation: 4,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  // TÍTULO
  titulo: {
    fontSize: 23,
    fontWeight: "700",
    textAlign: "center",
  },

  // SUBTÍTULO
  subtitulo: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
  },

  // CAMPO DE NOME / INPUT
  input: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
  },

  // SAUDAÇÃO
  boasVindas: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
    marginVertical: 15,
  },

  // VISOR
  visor: {
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    marginBottom: 12,
  },

  rotulo: {
    fontSize: 12,
    fontWeight: "700",
  },

  numero: {
    fontSize: 52,
    fontWeight: "800",
  },

  // META
  linhaMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  barraFundo: {
    height: 10,
    borderRadius: 20,
    overflow: "hidden",
  },

  barraProgresso: {
    height: 10,
    backgroundColor: colors.progress,
    borderRadius: 20,
  },

  textoProgresso: {
    textAlign: "center",
    marginTop: 8,
    marginBottom: 15,
  },

  // MENSAGENS
  mensagem: {
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 14,
  },

  dica: {
    textAlign: "center",
    marginBottom: 14,
  },

  // BOTÕES
  linhaBotoes: {
    width: "100%",
    flexDirection: "row",
    marginBottom: 10,
  },

  botao: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoMenos: {
    backgroundColor: colors.primary,
    marginRight: 6,
  },

  botaoMais: {
    backgroundColor: colors.success,
    marginLeft: 6,
  },

  botaoZerar: {
    backgroundColor: colors.secondary,
    marginRight: 6,
  },

  botaoTema: {
    backgroundColor: colors.purple,
    marginLeft: 6,
  },

  botaoDesabilitado: {
    opacity: 0.45,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  // RODAPÉ
  rodape: {
    marginTop: 18,
    fontSize: 12,
    textAlign: "center",
  },

  // ===== AGENDA FÁCIL (novas telas) =====
  paginaConteudo: {
    flexGrow: 1,
    padding: 20,
  },
  paginaTitulo: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
  },
  paginaSubtitulo: {
    fontSize: 14,
    marginBottom: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  cardInfo: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    minWidth: 160,
    flexGrow: 1,
    flexBasis: 160,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  cardValor: {
    fontSize: 30,
    fontWeight: "800",
  },
  secao: {
    marginTop: 22,
  },
  secaoTitulo: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 12,
  },
  listaVazia: {
    textAlign: "center",
    paddingVertical: 18,
    fontSize: 14,
  },
  itemLinha: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  itemTitulo: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  itemTexto: {
    fontSize: 13,
    marginTop: 2,
  },
  acoesLinha: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },
  botaoPequeno: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  botaoPequenoTexto: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
});
