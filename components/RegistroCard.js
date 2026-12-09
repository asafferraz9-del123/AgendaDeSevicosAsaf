// COMPONENTE REGISTRO CARD
import { View, Text, Pressable } from "react-native";

export default function RegistroCard({ registro, aoEditar, aoExcluir }) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 14,
        marginBottom: 12,
      }}
    >
      <Text style={{ fontWeight: "bold", fontSize: 17 }}>{registro.nome}</Text>

      <Text>
        Resultado: {registro.contador} / {registro.meta}
      </Text>

      <Text>Progresso: {registro.progresso}%</Text>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
        <Pressable
          onPress={aoEditar}
          style={{
            flex: 1,
            backgroundColor: "#2563EB",
            padding: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#FFFFFF", textAlign: "center" }}>Editar</Text>
        </Pressable>

        <Pressable
          onPress={aoExcluir}
          style={{
            flex: 1,
            backgroundColor: "#DC2626",
            padding: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#FFFFFF", textAlign: "center" }}>Excluir</Text>
        </Pressable>
      </View>
    </View>
  );
}
