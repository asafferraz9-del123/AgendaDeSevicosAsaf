import { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
// (ícones removidos para evitar dependência não instalada no projeto)
import LayoutResponsivo from "../components/LayoutResponsivo";
import BotaoAcao from "../components/BotaoAcao";
import { useAppContext } from "../contexts/AppContext";
import { colors } from "../colors";
import {
  listarClientes,
  salvarCliente,
  atualizarCliente,
  excluirCliente,
} from "../services/clientesDatabase";

const FORM_VAZIO = { nome: "", telefone: "", observacoes: "" };

export default function ClientesScreen({ navigation }) {
  const db = useSQLiteContext();
  const { tema } = useAppContext();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;

  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [busca, setBusca] = useState("");
  const [form, setForm] = useState(FORM_VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [mensagem, setMensagem] = useState("");

  const carregar = async (termo = busca) => {
    try {
      setCarregando(true);
      const dados = await listarClientes(db, termo);
      setClientes(dados);
    } catch (erro) {
      console.error(erro);
      Alert.alert("Erro", "Não foi possível carregar os clientes.");
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [db])
  );

  const aoBuscar = async (texto) => {
    setBusca(texto);
    try {
      const dados = await listarClientes(db, texto);
      setClientes(dados);
    } catch (erro) {
      console.error(erro);
    }
  };

  const limparForm = () => {
    setForm(FORM_VAZIO);
    setEditandoId(null);
    setMensagem("");
  };

  const iniciarEdicao = (cliente) => {
    setEditandoId(cliente.id);
    setForm({
      nome: cliente.nome || "",
      telefone: cliente.telefone || "",
      observacoes: cliente.observacoes || "",
    });
    setMensagem("");
  };

  const handleSalvar = async () => {
    setMensagem("");

    if (!form.nome.trim()) {
      setMensagem("Informe o nome completo do cliente.");
      return;
    }

    setSalvando(true);
    try {
      if (editandoId) {
        await atualizarCliente(db, editandoId, {
          nome: form.nome.trim(),
          telefone: form.telefone.trim(),
          observacoes: form.observacoes.trim(),
        });
      } else {
        await salvarCliente(db, {
          nome: form.nome.trim(),
          telefone: form.telefone.trim(),
          observacoes: form.observacoes.trim(),
          criado_em: new Date().toISOString(),
        });
      }

      limparForm();
      await carregar(busca);
    } catch (erro) {
      console.error(erro);
      setMensagem("Não foi possível salvar o cliente.");
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = (cliente) => {
    Alert.alert(
      "Excluir cliente",
      `Deseja realmente excluir "${cliente.nome}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              const resultado = await excluirCliente(db, cliente.id);
              if (!resultado.ok && resultado.motivo === "vinculado") {
                Alert.alert(
                  "Não foi possível excluir",
                  "Este cliente possui agendamentos vinculados. Remova ou altere os agendamentos antes de excluir o cadastro."
                );
                return;
              }
              if (editandoId === cliente.id) limparForm();
              await carregar(busca);
            } catch (erro) {
              console.error(erro);
              Alert.alert("Erro", "Não foi possível excluir o cliente.");
            }
          },
        },
      ]
    );
  };

  const inputStyle = {
    borderWidth: 1,
    borderColor: tema.border,
    backgroundColor: tema.inputBackground,
    color: tema.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  };

  const renderItem = ({ item }) => (
    <View
      style={{
        backgroundColor: tema.surface,
        borderColor: tema.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: tema.text, fontSize: 16, fontWeight: "700" }}>{item.nome}</Text>
          {item.telefone ? (
            <Text style={{ color: tema.subtitle, marginTop: 4, fontSize: 13 }}>
              Telefone: {item.telefone}
            </Text>
          ) : null}
          {item.observacoes ? (
            <Text style={{ color: tema.subtitle, marginTop: 4, fontSize: 13 }}>
              {item.observacoes}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <BotaoAcao
          titulo="Editar"
          cor={colors.primary}
          onPress={() => iniciarEdicao(item)}
          style={{ paddingVertical: 10, minHeight: 40 }}
        />
        <BotaoAcao
          titulo="Excluir"
          cor={colors.danger}
          onPress={() => confirmarExclusao(item)}
          style={{ paddingVertical: 10, minHeight: 40 }}
        />
      </View>
    </View>
  );

  return (
    <LayoutResponsivo
      navigation={navigation}
      rotaAtiva="Clientes"
      titulo="Clientes"
      subtitulo="Cadastre, pesquise e gerencie seus clientes."
    >
      <View style={{ flexDirection: desktop ? "row" : "column", gap: 16, alignItems: "flex-start" }}>
        <View
          style={{
            flex: desktop ? 0.9 : undefined,
            width: desktop ? undefined : "100%",
            backgroundColor: tema.surface,
            borderColor: tema.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 18,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "700", color: tema.text, marginBottom: 14 }}>
            {editandoId ? "Editar cliente" : "Novo cliente"}
          </Text>

          <Text style={{ color: tema.text, fontWeight: "600", marginBottom: 6, fontSize: 13 }}>
            Nome completo *
          </Text>
          <TextInput
            value={form.nome}
            onChangeText={(t) => setForm((f) => ({ ...f, nome: t }))}
            placeholder="Ex.: Maria Silva"
            placeholderTextColor={tema.subtitle}
            style={[inputStyle, { marginBottom: 12 }]}
          />

          <Text style={{ color: tema.text, fontWeight: "600", marginBottom: 6, fontSize: 13 }}>
            Telefone
          </Text>
          <TextInput
            value={form.telefone}
            onChangeText={(t) => setForm((f) => ({ ...f, telefone: t }))}
            placeholder="(00) 00000-0000"
            placeholderTextColor={tema.subtitle}
            keyboardType="phone-pad"
            style={[inputStyle, { marginBottom: 12 }]}
          />

          <Text style={{ color: tema.text, fontWeight: "600", marginBottom: 6, fontSize: 13 }}>
            Informações adicionais
          </Text>
          <TextInput
            value={form.observacoes}
            onChangeText={(t) => setForm((f) => ({ ...f, observacoes: t }))}
            placeholder="Preferências, observações..."
            placeholderTextColor={tema.subtitle}
            multiline
            style={[inputStyle, { marginBottom: 12, minHeight: 90, textAlignVertical: "top" }]}
          />

          {mensagem ? (
            <Text style={{ color: colors.danger, marginBottom: 10, fontSize: 13 }}>{mensagem}</Text>
          ) : null}

          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <BotaoAcao
              titulo={salvando ? "Salvando..." : editandoId ? "Salvar alterações" : "Cadastrar cliente"}
              onPress={handleSalvar}
              disabled={salvando}
              cor={colors.primary}
              style={{ flexGrow: 1 }}
            />
            {editandoId ? (
              <BotaoAcao
                titulo="Cancelar"
                onPress={limparForm}
                cor={colors.secondary}
                style={{ flexGrow: 1 }}
              />
            ) : null}
          </View>
        </View>

        <View style={{ flex: 1.2, width: desktop ? undefined : "100%" }}>
          <View
            style={{
              backgroundColor: tema.surface,
              borderColor: tema.border,
              borderWidth: 1,
              borderRadius: 16,
              padding: 18,
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "700", color: tema.text, marginBottom: 12 }}>
              Clientes cadastrados
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                borderWidth: 1,
                borderColor: tema.border,
                backgroundColor: tema.inputBackground,
                borderRadius: 12,
                paddingHorizontal: 12,
                marginBottom: 14,
              }}
            >
              <Text style={{ color: tema.subtitle, fontSize: 16 }}>⌕</Text>
              <TextInput
                value={busca}
                onChangeText={aoBuscar}
                placeholder="Buscar por nome ou telefone..."
                placeholderTextColor={tema.subtitle}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  paddingHorizontal: 10,
                  color: tema.text,
                  fontSize: 14,
                }}
              />
            </View>

            {carregando ? (
              <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 20 }} />
            ) : (
              <FlatList
                data={clientes}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItem}
                scrollEnabled={false}
                ListEmptyComponent={
                  <Text style={{ color: tema.subtitle, textAlign: "center", paddingVertical: 24 }}>
                    {busca.trim()
                      ? "Nenhum cliente encontrado para essa busca."
                      : "Nenhum cliente cadastrado ainda."}
                  </Text>
                }
              />
            )}
          </View>
        </View>
      </View>
    </LayoutResponsivo>
  );
}
