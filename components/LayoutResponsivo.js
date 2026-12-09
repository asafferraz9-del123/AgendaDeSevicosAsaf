import { ScrollView, View, Text, Pressable, useWindowDimensions } from "react-native";
import { useAppContext } from "../contexts/AppContext";

const MENU = [
  { rota: "Dashboard", label: "Início", icon: "⌂" },
  { rota: "Agenda", label: "Agenda", icon: "▦" },
  { rota: "Clientes", label: "Clientes", icon: "◉" },
  { rota: "Servicos", label: "Serviços", icon: "◈" },
];

export default function LayoutResponsivo({
  navigation,
  rotaAtiva,
  titulo,
  subtitulo,
  children,
}) {
  const { tema, temaAtual, trocarTema } = useAppContext();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;

  const nomeTema = temaAtual === "light" ? "Tema escuro" : "Tema claro";

  const Sidebar = (
    <View
      style={{
        width: desktop ? 240 : "100%",
        backgroundColor: tema.sidebar,
        paddingTop: desktop ? 28 : 14,
        paddingBottom: desktop ? 20 : 10,
        paddingHorizontal: 14,
        borderRightWidth: desktop ? 0 : 0,
      }}
    >
      <View style={{ marginBottom: desktop ? 28 : 12, paddingHorizontal: 6 }}>
        <Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "800" }}>
          Agenda Fácil
        </Text>
        <Text style={{ color: tema.sidebarText, fontSize: 12, marginTop: 4, opacity: 0.9 }}>
          Gestão de serviços
        </Text>
      </View>

      <View style={{ flexDirection: desktop ? "column" : "row", flexWrap: "wrap", gap: 8 }}>
        {MENU.map((item) => {
          const ativo = rotaAtiva === item.rota;
          return (
            <Pressable
              key={item.rota}
              onPress={() => navigation.navigate(item.rota)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                paddingVertical: 12,
                paddingHorizontal: 12,
                borderRadius: 12,
                backgroundColor: ativo ? tema.sidebarActive : "transparent",
                opacity: pressed ? 0.85 : 1,
                minWidth: desktop ? 0 : 140,
                flexGrow: desktop ? 0 : 1,
              })}
            >
              <Text
                style={{
                  color: ativo ? "#FFFFFF" : tema.sidebarText,
                  fontSize: 16,
                  fontWeight: "700",
                  width: 22,
                  textAlign: "center",
                }}
              >
                {item.icon}
              </Text>
              <Text
                style={{
                  color: ativo ? "#FFFFFF" : tema.sidebarText,
                  fontWeight: ativo ? "700" : "500",
                  fontSize: 14,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: desktop ? "auto" : 10, paddingTop: desktop ? 20 : 6 }}>
        <Pressable
          onPress={trocarTema}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.2)",
            opacity: pressed ? 0.85 : 1,
            alignSelf: "flex-start",
          })}
        >
          <Text style={{ color: tema.sidebarText, fontSize: 16 }}>◐</Text>
          <Text style={{ color: tema.sidebarText, fontSize: 13, fontWeight: "600" }}>
            {nomeTema}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: tema.background, flexDirection: desktop ? "row" : "column" }}>
      {Sidebar}
      <View style={{ flex: 1, minWidth: 0 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: desktop ? 28 : 18, paddingBottom: 32 }}>
          <View style={{ marginBottom: 18 }}>
            {titulo ? (
              <Text style={{ fontSize: desktop ? 28 : 24, fontWeight: "800", color: tema.text }}>
                {titulo}
              </Text>
            ) : null}
            {subtitulo ? (
              <Text style={{ fontSize: 14, color: tema.subtitle, marginTop: 4 }}>
                {subtitulo}
              </Text>
            ) : null}
          </View>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}
