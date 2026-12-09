import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import AgendamentoCard from "./AgendamentoCard";
import { colors } from "../colors";

const FILTROS = [
  { valor: "todos", texto: "Todos" },
  { valor: "concluido", texto: "Concluídos" },
  { valor: "cancelado", texto: "Cancelados" },
];

export default function HistoricoAtendimentos({
  tema,
  historico,
  carregando,
  busca,
  aoBuscar,
  filtro,
  aoFiltrar,
}) {
  return (
    <View
      style={{
        backgroundColor: tema.surface,
        borderColor: tema.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
        marginTop: 16,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "800", color: tema.text, marginBottom: 6 }}>
        Histórico de atendimentos
      </Text>
      <Text style={{ fontSize: 13, color: tema.subtitle, lineHeight: 19, marginBottom: 16 }}>
        Consulte os atendimentos concluídos e cancelados, com cliente, serviço, data, horário e situação.
      </Text>

      <TextInput
        value={busca}
        onChangeText={aoBuscar}
        placeholder="Buscar por cliente ou serviço..."
        placeholderTextColor={tema.subtitle}
        style={{
          borderWidth: 1,
          borderColor: tema.border,
          backgroundColor: tema.inputBackground,
          color: tema.text,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: 14,
          marginBottom: 12,
        }}
      />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {FILTROS.map((item) => {
          const ativo = filtro === item.valor;
          return (
            <Pressable
              key={item.valor}
              onPress={() => aoFiltrar(item.valor)}
              style={({ pressed }) => ({
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: ativo ? colors.primary : tema.border,
                backgroundColor: ativo ? colors.primary : tema.inputBackground,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                style={{
                  color: ativo ? "#FFFFFF" : tema.text,
                  fontWeight: "600",
                  fontSize: 12,
                }}
              >
                {item.texto}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {carregando ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 24 }} />
      ) : historico.length === 0 ? (
        <Text style={{ color: tema.subtitle, textAlign: "center", paddingVertical: 24 }}>
          {busca.trim() || filtro !== "todos"
            ? "Nenhum atendimento encontrado com esses filtros."
            : "Nenhum atendimento concluído ou cancelado ainda."}
        </Text>
      ) : (
        historico.map((atendimento) => (
          <AgendamentoCard
            key={String(atendimento.id)}
            agendamento={atendimento}
            tema={tema}
            mostrarAcoes={false}
          />
        ))
      )}
    </View>
  );
}
