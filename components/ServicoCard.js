import { View, Text } from "react-native";
import BotaoAcao from "./BotaoAcao";
import { colors } from "../colors";

function formatarPreco(preco) {
  return Number(preco || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function ServicoCard({ servico, tema, aoEditar, aoExcluir }) {
  return (
    <View
      style={{
        backgroundColor: tema.inputBackground,
        borderColor: tema.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <Text style={{ color: tema.text, fontSize: 16, fontWeight: "800" }}>
        {servico.nome}
      </Text>

      {servico.descricao ? (
        <Text style={{ color: tema.subtitle, fontSize: 13, lineHeight: 19, marginTop: 6 }}>
          {servico.descricao}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 12 }}>
        <Text style={{ color: colors.primary, fontSize: 15, fontWeight: "800" }}>
          {formatarPreco(servico.preco)}
        </Text>
        <Text style={{ color: tema.subtitle, fontSize: 13, alignSelf: "center" }}>
          Duração: {servico.duracao_min} min
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        <BotaoAcao
          titulo="Editar"
          cor={colors.primary}
          onPress={aoEditar}
          style={{ paddingVertical: 9, minHeight: 38, flexGrow: 1 }}
        />
        <BotaoAcao
          titulo="Excluir"
          cor={colors.danger}
          onPress={aoExcluir}
          style={{ paddingVertical: 9, minHeight: 38, flexGrow: 1 }}
        />
      </View>
    </View>
  );
}
