import { ScrollView, Pressable, Text } from "react-native";

export default function SeletorOpcoes({
  opcoes,
  valorSelecionado,
  aoSelecionar,
  tema,
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
    >
      {opcoes.map((opcao) => {
        const selecionado = valorSelecionado === opcao.id;

        return (
          <Pressable
            key={String(opcao.id)}
            onPress={() => aoSelecionar(opcao.id)}
            style={({ pressed }) => ({
              minWidth: 140,
              maxWidth: 220,
              borderWidth: 1,
              borderColor: selecionado ? "#1E3A8A" : tema.border,
              backgroundColor: selecionado ? "#1E3A8A" : tema.inputBackground,
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 12,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text
              numberOfLines={1}
              style={{
                color: selecionado ? "#FFFFFF" : tema.text,
                fontWeight: "700",
                fontSize: 13,
              }}
            >
              {opcao.titulo}
            </Text>
            {opcao.subtitulo ? (
              <Text
                numberOfLines={1}
                style={{
                  color: selecionado ? "#DBEAFE" : tema.subtitle,
                  fontSize: 12,
                  marginTop: 3,
                }}
              >
                {opcao.subtitulo}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
