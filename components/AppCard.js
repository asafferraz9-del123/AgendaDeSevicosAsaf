import { View } from "react-native";
import { useAppContext } from "../contexts/AppContext";

export default function AppCard({ children, style }) {
  const { tema } = useAppContext();

  return (
    <View
      style={[
        {
          backgroundColor: tema.surface,
          borderColor: tema.border,
          borderWidth: 1,
          borderRadius: 16,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
