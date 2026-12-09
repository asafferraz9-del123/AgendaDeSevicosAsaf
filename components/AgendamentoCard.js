import { View, Text } from "react-native";
import BotaoAcao from "./BotaoAcao";
import { colors } from "../colors";

const STATUS = {
  agendado: { texto: "Agendado", cor: colors.primaryLight },
  concluido: { texto: "Concluído", cor: colors.success },
  cancelado: { texto: "Cancelado", cor: colors.danger },
};

function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarPreco(preco) {
  if (preco === null || preco === undefined) return "";

  return Number(preco).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function AgendamentoCard({
  agendamento,
  tema,
  aoEditar,
  aoConcluir,
  aoCancelar,
  aoReativar,
  processando = false,
  mostrarAcoes = true,
}) {
  const situacao = STATUS[agendamento.status] || STATUS.agendado;
  const preco = formatarPreco(agendamento.servico_preco);

  return (
    <View
      style={{
        backgroundColor: tema.surface,
        borderColor: tema.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 15,
        marginBottom: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ color: tema.text, fontSize: 16, fontWeight: "800" }}>
            {agendamento.horario} · {agendamento.cliente_nome}
          </Text>
          <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 4 }}>
            {formatarData(agendamento.data)}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: situacao.cor,
            borderRadius: 20,
            paddingVertical: 5,
            paddingHorizontal: 10,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 11 }}>
            {situacao.texto}
          </Text>
        </View>
      </View>

      <View
        style={{
          marginTop: 12,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: tema.border,
        }}
      >
        <Text style={{ color: tema.text, fontSize: 14, fontWeight: "600" }}>
          Serviço: {agendamento.servico_nome}
        </Text>
        {preco ? (
          <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 4 }}>
            Valor: {preco}
          </Text>
        ) : null}
        {agendamento.servico_duracao ? (
          <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 4 }}>
            Duração estimada: {agendamento.servico_duracao} min
          </Text>
        ) : null}
        {agendamento.cliente_telefone ? (
          <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 4 }}>
            Telefone: {agendamento.cliente_telefone}
          </Text>
        ) : null}
        {agendamento.observacoes ? (
          <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 6 }}>
            Observações: {agendamento.observacoes}
          </Text>
        ) : null}
      </View>

      {mostrarAcoes ? (
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        <BotaoAcao
          titulo="Editar"
          cor={colors.primary}
          onPress={aoEditar}
          disabled={processando}
          style={{ paddingVertical: 9, minHeight: 38, flexGrow: 1 }}
        />

        {agendamento.status === "agendado" ? (
          <>
            <BotaoAcao
              titulo="Concluir"
              cor={colors.success}
              onPress={aoConcluir}
              disabled={processando}
              style={{ paddingVertical: 9, minHeight: 38, flexGrow: 1 }}
            />
            <BotaoAcao
              titulo="Cancelar"
              cor={colors.danger}
              onPress={aoCancelar}
              disabled={processando}
              style={{ paddingVertical: 9, minHeight: 38, flexGrow: 1 }}
            />
          </>
        ) : null}

        {agendamento.status === "cancelado" ? (
          <BotaoAcao
            titulo="Reativar"
            cor={colors.secondary}
            onPress={aoReativar}
            disabled={processando}
            style={{ paddingVertical: 9, minHeight: 38, flexGrow: 1 }}
          />
        ) : null}
      </View>
      ) : null}
    </View>
  );
}
