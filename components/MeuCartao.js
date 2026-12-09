// COMPONENTE MEU CARTÃO PARA AGRUPAR DE FORMA PADRONIZADA
import { View } from "react-native";

export default function MeuCartao({ children }) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 18,
        marginBottom: 15,
        elevation: 3,
      }}
    >
      {children}
    </View>
  );
}
