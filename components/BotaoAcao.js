import { Pressable, Text } from "react-native";
import { colors } from "../colors";

export default function BotaoAcao({
  titulo,
  onPress,
  cor = colors.primary,
  style,
  textStyle,
  disabled = false,
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: cor,
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          minHeight: 46,
          opacity: disabled ? 0.55 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text
        style={[
          {
            color: "#FFFFFF",
            fontWeight: "700",
            fontSize: 14,
          },
          textStyle,
        ]}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}
