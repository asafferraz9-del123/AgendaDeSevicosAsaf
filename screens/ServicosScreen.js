import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import LayoutResponsivo from "../components/LayoutResponsivo";
import BotaoAcao from "../components/BotaoAcao";
import ServicoCard from "../components/ServicoCard";
import HistoricoAtendimentos from "../components/HistoricoAtendimentos";
import { useAppContext } from "../contexts/AppContext";
import { colors } from "../colors";
import {
  atualizarServico,
  excluirServico,
  listarServicos,
  salvarServico,
} from "../services/servicosDatabase";
import { listarHistoricoAtendimentos } from "../services/agendamentosDatabase";

const FORM_VAZIO = {
  nome: "",
  descricao: "",
  preco: "",
  duracao: "",
};

function converterPreco(texto) {
  let valor = texto.trim().replace(/[R$\s]/g, "");
  if (!valor) return null;

  if (valor.includes(",")) {
    valor = valor.replace(/\./g, "").replace(",", ".");
  }

  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < 0) return null;

  return Math.round(numero * 100) / 100;
}

export default function ServicosScreen({ navigation }) {
  const db = useSQLiteContext();
  const { tema } = useAppContext();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const camposEmLinha = width >= 500;

  const [servicos, setServicos] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [buscaHistorico, setBuscaHistorico] = useState("");
  const [filtroHistorico, setFiltroHistorico] = useState("todos");
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);
  const [form, setForm] = useState(FORM_VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const carregar = async (termo = busca) => {
    try {
      setCarregando(true);
      const dados = await listarServicos(db, termo);
      setServicos(dados);
    } catch (erro) {
      console.error("Erro ao carregar serviços:", erro);
      Alert.alert("Erro", "Não foi possível carregar os serviços.");
    } finally {
      setCarregando(false);
    }
  };

  const carregarHistorico = async (
    status = filtroHistorico,
    termo = buscaHistorico
  ) => {
    try {
      setCarregandoHistorico(true);
      const dados = await listarHistoricoAtendimentos(db, {
        status,
        busca: termo,
      });
      setHistorico(dados);
    } catch (erro) {
      console.error("Erro ao carregar histórico de atendimentos:", erro);
      Alert.alert("Erro", "Não foi possível carregar o histórico de atendimentos.");
    } finally {
      setCarregandoHistorico(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregar();
      carregarHistorico();
    }, [db])
  );

  const aoBuscarHistorico = async (texto) => {
    setBuscaHistorico(texto);
    await carregarHistorico(filtroHistorico, texto);
  };

  const aoFiltrarHistorico = async (status) => {
    setFiltroHistorico(status);
    await carregarHistorico(status, buscaHistorico);
  };

  const aoBuscar = async (texto) => {
    setBusca(texto);
    try {
      const dados = await listarServicos(db, texto);
      setServicos(dados);
    } catch (erro) {
      console.error("Erro ao pesquisar serviços:", erro);
    }
  };

  const atualizarCampo = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  };

  const limparFormulario = () => {
    setForm(FORM_VAZIO);
    setEditandoId(null);
    setMensagemErro("");
    setMensagemSucesso("");
  };

  const iniciarEdicao = (servico) => {
    setEditandoId(servico.id);
    setForm({
      nome: servico.nome || "",
      descricao: servico.descricao || "",
      preco:
        servico.preco === null || servico.preco === undefined
          ? ""
          : String(servico.preco).replace(".", ","),
      duracao: servico.duracao_min ? String(servico.duracao_min) : "",
    });
    setMensagemErro("");
    setMensagemSucesso("");
  };

  const salvar = async () => {
    setMensagemErro("");
    setMensagemSucesso("");

    if (!form.nome.trim()) {
      setMensagemErro("Informe o nome do serviço.");
      return;
    }

    const preco = converterPreco(form.preco);
    if (preco === null) {
      setMensagemErro("Informe um preço válido, como 80,00.");
      return;
    }

    const duracao = Number(form.duracao);
    if (!Number.isInteger(duracao) || duracao <= 0) {
      setMensagemErro("A duração deve ser um número inteiro de minutos maior que zero.");
      return;
    }

    setSalvando(true);
    try {
      const dados = {
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
        preco,
        duracao_min: duracao,
      };

      if (editandoId) {
        const alteracoes = await atualizarServico(db, editandoId, dados);
        if (alteracoes === 0) {
          setMensagemErro("O serviço não foi encontrado para atualização.");
          return;
        }
      } else {
        await salvarServico(db, {
          ...dados,
          criado_em: new Date().toISOString(),
        });
      }

      const textoSucesso = editandoId
        ? "Serviço atualizado com sucesso."
        : "Serviço cadastrado com sucesso.";

      limparFormulario();
      setMensagemSucesso(textoSucesso);
      await carregar(busca);
    } catch (erro) {
      console.error("Erro ao salvar serviço:", erro);
      setMensagemErro("Não foi possível salvar o serviço.");
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = (servico) => {
    Alert.alert(
      "Excluir serviço",
      `Deseja realmente excluir "${servico.nome}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              const resultado = await excluirServico(db, servico.id);

              if (!resultado.ok && resultado.motivo === "vinculado") {
                Alert.alert(
                  "Não foi possível excluir",
                  "Este serviço possui agendamentos vinculados. O cadastro será preservado para não comprometer o histórico."
                );
                return;
              }

              if (editandoId === servico.id) limparFormulario();
              await carregar(busca);
            } catch (erro) {
              console.error("Erro ao excluir serviço:", erro);
              Alert.alert("Erro", "Não foi possível excluir o serviço.");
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

  return (
    <LayoutResponsivo
      navigation={navigation}
      rotaAtiva="Servicos"
      titulo="Serviços e histórico"
      subtitulo="Cadastre os serviços oferecidos e organize preços e durações."
    >
      <View
        style={{
          width: "100%",
          maxWidth: 1280,
          alignSelf: "center",
        }}
      >
        <View
          style={{
            flexDirection: desktop ? "row" : "column",
            alignItems: "flex-start",
            gap: 16,
          }}
        >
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
            <Text style={{ fontSize: 18, fontWeight: "800", color: tema.text, marginBottom: 16 }}>
              {editandoId ? "Editar serviço" : "Novo serviço"}
            </Text>

            <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 6, fontSize: 13 }}>
              Nome do serviço *
            </Text>
            <TextInput
              value={form.nome}
              onChangeText={(texto) => atualizarCampo("nome", texto)}
              placeholder="Ex.: Corte de cabelo"
              placeholderTextColor={tema.subtitle}
              style={[inputStyle, { marginBottom: 12 }]}
            />

            <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 6, fontSize: 13 }}>
              Descrição
            </Text>
            <TextInput
              value={form.descricao}
              onChangeText={(texto) => atualizarCampo("descricao", texto)}
              placeholder="Descreva o que está incluído..."
              placeholderTextColor={tema.subtitle}
              multiline
              style={[inputStyle, { minHeight: 90, textAlignVertical: "top", marginBottom: 12 }]}
            />

            <View style={{ flexDirection: camposEmLinha ? "row" : "column", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 6, fontSize: 13 }}>
                  Preço (R$) *
                </Text>
                <TextInput
                  value={form.preco}
                  onChangeText={(texto) => atualizarCampo("preco", texto)}
                  placeholder="Ex.: 80,00"
                  placeholderTextColor={tema.subtitle}
                  keyboardType="decimal-pad"
                  style={inputStyle}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 6, fontSize: 13 }}>
                  Duração (minutos) *
                </Text>
                <TextInput
                  value={form.duracao}
                  onChangeText={(texto) => atualizarCampo("duracao", texto)}
                  placeholder="Ex.: 60"
                  placeholderTextColor={tema.subtitle}
                  keyboardType="number-pad"
                  style={inputStyle}
                />
              </View>
            </View>

            {mensagemErro ? (
              <Text style={{ color: colors.danger, fontSize: 13, marginTop: 12 }}>
                {mensagemErro}
              </Text>
            ) : null}
            {mensagemSucesso ? (
              <Text style={{ color: colors.success, fontSize: 13, marginTop: 12 }}>
                {mensagemSucesso}
              </Text>
            ) : null}

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
              <BotaoAcao
                titulo={salvando ? "Salvando..." : editandoId ? "Salvar alterações" : "Cadastrar serviço"}
                cor={colors.primary}
                onPress={salvar}
                disabled={salvando}
                style={{ flexGrow: 1 }}
              />
              {editandoId ? (
                <BotaoAcao
                  titulo="Cancelar"
                  cor={colors.secondary}
                  onPress={limparFormulario}
                  disabled={salvando}
                  style={{ flexGrow: 1 }}
                />
              ) : null}
            </View>
          </View>

          <View
            style={{
              flex: 1.2,
              width: desktop ? undefined : "100%",
              backgroundColor: tema.surface,
              borderColor: tema.border,
              borderWidth: 1,
              borderRadius: 16,
              padding: 18,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "800", color: tema.text, marginBottom: 12 }}>
              Serviços cadastrados
            </Text>

            <TextInput
              value={busca}
              onChangeText={aoBuscar}
              placeholder="Buscar por nome ou descrição..."
              placeholderTextColor={tema.subtitle}
              style={[inputStyle, { marginBottom: 14 }]}
            />

            {carregando ? (
              <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 24 }} />
            ) : (
              <FlatList
                data={servicos}
                keyExtractor={(item) => String(item.id)}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <ServicoCard
                    servico={item}
                    tema={tema}
                    aoEditar={() => iniciarEdicao(item)}
                    aoExcluir={() => confirmarExclusao(item)}
                  />
                )}
                ListEmptyComponent={
                  <Text style={{ color: tema.subtitle, textAlign: "center", paddingVertical: 24 }}>
                    {busca.trim()
                      ? "Nenhum serviço encontrado para essa busca."
                      : "Nenhum serviço cadastrado ainda."}
                  </Text>
                }
              />
            )}
          </View>
        </View>

        <HistoricoAtendimentos
          tema={tema}
          historico={historico}
          carregando={carregandoHistorico}
          busca={buscaHistorico}
          aoBuscar={aoBuscarHistorico}
          filtro={filtroHistorico}
          aoFiltrar={aoFiltrarHistorico}
        />
      </View>
    </LayoutResponsivo>
  );
}
