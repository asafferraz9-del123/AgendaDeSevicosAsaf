import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import LayoutResponsivo from "../components/LayoutResponsivo";
import BotaoAcao from "../components/BotaoAcao";
import SeletorOpcoes from "../components/SeletorOpcoes";
import AgendamentoCard from "../components/AgendamentoCard";
import { useAppContext } from "../contexts/AppContext";
import { colors } from "../colors";
import { listarClientes } from "../services/clientesDatabase";
import { listarServicos } from "../services/servicosDatabase";
import {
  alterarStatusAgendamento,
  atualizarAgendamento,
  existeConflitoAgendamento,
  listarAgendamentos,
  salvarAgendamento,
} from "../services/agendamentosDatabase";

const FILTROS = [
  { valor: "todos", texto: "Todos" },
  { valor: "agendado", texto: "Agendados" },
  { valor: "concluido", texto: "Concluídos" },
  { valor: "cancelado", texto: "Cancelados" },
];

function dataHoje() {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, "0");
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${hoje.getFullYear()}`;
}

function formularioInicial() {
  return {
    clienteId: null,
    servicoId: null,
    data: dataHoje(),
    horario: "",
    observacoes: "",
  };
}

function converterDataParaBanco(texto) {
  const partes = texto.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!partes) return null;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  const data = new Date(ano, mes - 1, dia);

  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function converterDataParaFormulario(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarDataCabecalho(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function resumoServico(servico) {
  const detalhes = [];

  if (servico.duracao_min) detalhes.push(`${servico.duracao_min} min`);
  if (servico.preco !== null && servico.preco !== undefined) {
    detalhes.push(
      Number(servico.preco).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      })
    );
  }

  return detalhes.join(" · ");
}

export default function AgendaScreen({ navigation }) {
  const db = useSQLiteContext();
  const { tema } = useAppContext();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;

  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [form, setForm] = useState(formularioInicial);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState(null);
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [mensagemErro, setMensagemErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const carregarDados = async () => {
    try {
      setCarregando(true);
      const [dadosClientes, dadosServicos, dadosAgendamentos] = await Promise.all([
        listarClientes(db),
        listarServicos(db),
        listarAgendamentos(db),
      ]);

      setClientes(dadosClientes);
      setServicos(dadosServicos);
      setAgendamentos(dadosAgendamentos);
    } catch (erro) {
      console.error("Erro ao carregar agenda:", erro);
      Alert.alert("Erro", "Não foi possível carregar os dados da agenda.");
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [db])
  );

  const atualizarCampo = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  };

  const limparFormulario = () => {
    setForm(formularioInicial());
    setEditando(null);
    setMensagemErro("");
    setMensagemSucesso("");
  };

  const iniciarEdicao = (agendamento) => {
    setEditando(agendamento);
    setForm({
      clienteId: agendamento.cliente_id,
      servicoId: agendamento.servico_id,
      data: converterDataParaFormulario(agendamento.data),
      horario: agendamento.horario,
      observacoes: agendamento.observacoes || "",
    });
    setMensagemErro("");
    setMensagemSucesso("");
  };

  const salvar = async () => {
    setMensagemErro("");
    setMensagemSucesso("");

    if (!form.clienteId) {
      setMensagemErro("Selecione um cliente.");
      return;
    }

    if (!form.servicoId) {
      setMensagemErro("Selecione um serviço.");
      return;
    }

    const dataBanco = converterDataParaBanco(form.data);
    if (!dataBanco) {
      setMensagemErro("Informe uma data válida no formato DD/MM/AAAA.");
      return;
    }

    const horario = form.horario.trim();
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
      setMensagemErro("Informe um horário válido no formato HH:MM.");
      return;
    }

    setSalvando(true);
    try {
      const statusAtual = editando?.status || "agendado";

      if (statusAtual === "agendado") {
        const conflito = await existeConflitoAgendamento(db, {
          data: dataBanco,
          horario,
          ignorarId: editando?.id || null,
        });

        if (conflito) {
          setMensagemErro(
            "Já existe um agendamento ativo nesta data e horário. Escolha outro horário."
          );
          return;
        }
      }

      const dados = {
        cliente_id: form.clienteId,
        servico_id: form.servicoId,
        data: dataBanco,
        horario,
        observacoes: form.observacoes.trim(),
      };

      if (editando) {
        const alteracoes = await atualizarAgendamento(db, editando.id, dados);
        if (alteracoes === 0) {
          setMensagemErro("O agendamento não foi encontrado para atualização.");
          return;
        }
      } else {
        await salvarAgendamento(db, {
          ...dados,
          criado_em: new Date().toISOString(),
        });
      }

      const textoSucesso = editando
        ? "Agendamento atualizado com sucesso."
        : "Agendamento cadastrado com sucesso.";

      limparFormulario();
      setMensagemSucesso(textoSucesso);
      await carregarDados();
    } catch (erro) {
      console.error("Erro ao salvar agendamento:", erro);
      setMensagemErro("Não foi possível salvar o agendamento.");
    } finally {
      setSalvando(false);
    }
  };

  const alterarSituacao = async (agendamento, novoStatus) => {
    try {
      setProcessandoId(agendamento.id);

      if (novoStatus === "agendado") {
        const conflito = await existeConflitoAgendamento(db, {
          data: agendamento.data,
          horario: agendamento.horario,
          ignorarId: agendamento.id,
        });

        if (conflito) {
          Alert.alert(
            "Horário ocupado",
            "Não é possível reativar este agendamento porque o horário já está ocupado."
          );
          return;
        }
      }

      await alterarStatusAgendamento(db, agendamento.id, novoStatus);
      await carregarDados();
    } catch (erro) {
      console.error("Erro ao alterar situação:", erro);
      Alert.alert("Erro", "Não foi possível alterar a situação do agendamento.");
    } finally {
      setProcessandoId(null);
    }
  };

  const confirmarCancelamento = (agendamento) => {
    Alert.alert(
      "Cancelar agendamento",
      `Deseja cancelar o atendimento de ${agendamento.cliente_nome}?`,
      [
        { text: "Não", style: "cancel" },
        {
          text: "Sim, cancelar",
          style: "destructive",
          onPress: () => alterarSituacao(agendamento, "cancelado"),
        },
      ]
    );
  };

  const agendamentosFiltrados = agendamentos.filter(
    (item) => filtroStatus === "todos" || item.status === filtroStatus
  );

  const grupos = agendamentosFiltrados.reduce((resultado, item) => {
    if (!resultado[item.data]) resultado[item.data] = [];
    resultado[item.data].push(item);
    return resultado;
  }, {});

  const datas = Object.keys(grupos).sort();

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

  const opcoesClientes = clientes.map((cliente) => ({
    id: cliente.id,
    titulo: cliente.nome,
    subtitulo: cliente.telefone || "Cliente cadastrado",
  }));

  const opcoesServicos = servicos.map((servico) => ({
    id: servico.id,
    titulo: servico.nome,
    subtitulo: resumoServico(servico) || "Serviço cadastrado",
  }));

  return (
    <LayoutResponsivo
      navigation={navigation}
      rotaAtiva="Agenda"
      titulo="Agenda"
      subtitulo="Organize atendimentos por data, horário e situação."
    >
      <View
        style={{
          width: "100%",
          maxWidth: 1280,
          alignSelf: "center",
          flexDirection: desktop ? "row" : "column",
          alignItems: "flex-start",
          gap: 16,
        }}
      >
        <View
          style={{
            flex: desktop ? 0.95 : undefined,
            width: desktop ? undefined : "100%",
            backgroundColor: tema.surface,
            borderColor: tema.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 18,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "800", color: tema.text, marginBottom: 16 }}>
            {editando ? "Editar agendamento" : "Novo agendamento"}
          </Text>

          <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 8, fontSize: 13 }}>
            Cliente *
          </Text>
          {opcoesClientes.length > 0 ? (
            <SeletorOpcoes
              opcoes={opcoesClientes}
              valorSelecionado={form.clienteId}
              aoSelecionar={(id) => atualizarCampo("clienteId", id)}
              tema={tema}
            />
          ) : (
            <View style={{ marginBottom: 8 }}>
              <Text style={{ color: tema.subtitle, fontSize: 13, marginBottom: 8 }}>
                Cadastre um cliente antes de criar um agendamento.
              </Text>
              <BotaoAcao
                titulo="Cadastrar cliente"
                cor={colors.primary}
                onPress={() => navigation.navigate("Clientes")}
              />
            </View>
          )}

          <Text style={{ color: tema.text, fontWeight: "700", marginTop: 16, marginBottom: 8, fontSize: 13 }}>
            Serviço *
          </Text>
          {opcoesServicos.length > 0 ? (
            <SeletorOpcoes
              opcoes={opcoesServicos}
              valorSelecionado={form.servicoId}
              aoSelecionar={(id) => atualizarCampo("servicoId", id)}
              tema={tema}
            />
          ) : (
            <View style={{ marginBottom: 8 }}>
              <Text style={{ color: tema.subtitle, fontSize: 13, marginBottom: 8 }}>
                Nenhum serviço cadastrado. O cadastro de serviços corresponde à Etapa 4.
              </Text>
              <BotaoAcao
                titulo="Ir para Serviços"
                cor={colors.primary}
                onPress={() => navigation.navigate("Servicos")}
              />
            </View>
          )}

          <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
            <View style={{ flex: 1.3 }}>
              <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 6, fontSize: 13 }}>
                Data *
              </Text>
              <TextInput
                value={form.data}
                onChangeText={(texto) => atualizarCampo("data", texto)}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={tema.subtitle}
                maxLength={10}
                style={inputStyle}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tema.text, fontWeight: "700", marginBottom: 6, fontSize: 13 }}>
                Horário *
              </Text>
              <TextInput
                value={form.horario}
                onChangeText={(texto) => atualizarCampo("horario", texto)}
                placeholder="HH:MM"
                placeholderTextColor={tema.subtitle}
                maxLength={5}
                style={inputStyle}
              />
            </View>
          </View>

          <Text style={{ color: tema.text, fontWeight: "700", marginTop: 14, marginBottom: 6, fontSize: 13 }}>
            Observações
          </Text>
          <TextInput
            value={form.observacoes}
            onChangeText={(texto) => atualizarCampo("observacoes", texto)}
            placeholder="Informações sobre o atendimento..."
            placeholderTextColor={tema.subtitle}
            multiline
            style={[inputStyle, { minHeight: 80, textAlignVertical: "top" }]}
          />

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
              titulo={salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar agendamento"}
              cor={colors.primary}
              onPress={salvar}
              disabled={salvando || clientes.length === 0 || servicos.length === 0}
              style={{ flexGrow: 1 }}
            />
            {editando ? (
              <BotaoAcao
                titulo="Cancelar edição"
                cor={colors.secondary}
                onPress={limparFormulario}
                disabled={salvando}
                style={{ flexGrow: 1 }}
              />
            ) : null}
          </View>
        </View>

        <View style={{ flex: 1.25, width: desktop ? undefined : "100%" }}>
          <View
            style={{
              backgroundColor: tema.surface,
              borderColor: tema.border,
              borderWidth: 1,
              borderRadius: 16,
              padding: 18,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "800", color: tema.text, marginBottom: 12 }}>
              Agendamentos
            </Text>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {FILTROS.map((filtro) => {
                const ativo = filtroStatus === filtro.valor;
                return (
                  <Pressable
                    key={filtro.valor}
                    onPress={() => setFiltroStatus(filtro.valor)}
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
                      {filtro.texto}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {carregando ? (
              <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 24 }} />
            ) : datas.length === 0 ? (
              <Text style={{ color: tema.subtitle, textAlign: "center", paddingVertical: 24 }}>
                {agendamentos.length === 0
                  ? "Nenhum agendamento cadastrado ainda."
                  : "Nenhum agendamento encontrado neste filtro."}
              </Text>
            ) : (
              datas.map((data) => (
                <View key={data} style={{ marginBottom: 16 }}>
                  <View
                    style={{
                      backgroundColor: tema.accentSoft,
                      borderRadius: 10,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      marginBottom: 10,
                    }}
                  >
                    <Text style={{ color: tema.text, fontWeight: "800", fontSize: 14 }}>
                      {formatarDataCabecalho(data)}
                    </Text>
                  </View>

                  {grupos[data].map((agendamento) => (
                    <AgendamentoCard
                      key={String(agendamento.id)}
                      agendamento={agendamento}
                      tema={tema}
                      processando={processandoId === agendamento.id}
                      aoEditar={() => iniciarEdicao(agendamento)}
                      aoConcluir={() => alterarSituacao(agendamento, "concluido")}
                      aoCancelar={() => confirmarCancelamento(agendamento)}
                      aoReativar={() => alterarSituacao(agendamento, "agendado")}
                    />
                  ))}
                </View>
              ))
            )}
          </View>
        </View>
      </View>
    </LayoutResponsivo>
  );
}
