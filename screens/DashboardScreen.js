import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Text, useWindowDimensions, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import LayoutResponsivo from "../components/LayoutResponsivo";
import BotaoAcao from "../components/BotaoAcao";
import { useAppContext } from "../contexts/AppContext";
import { colors } from "../colors";
import {
  listarProximosAtendimentos,
  obterResumoDashboard,
} from "../services/dashboardDatabase";

const RESUMO_INICIAL = {
  clientes: 0,
  servicos: 0,
  agendamentosHoje: 0,
  concluidos: 0,
  agendadosHoje: 0,
  concluidosHoje: 0,
  canceladosHoje: 0,
};

function dataHoraAtual() {
  const agora = new Date();
  const data = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(
    agora.getDate()
  ).padStart(2, "0")}`;
  const horario = `${String(agora.getHours()).padStart(2, "0")}:${String(
    agora.getMinutes()
  ).padStart(2, "0")}`;

  return { data, horario };
}

function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function CardIndicador({ icon, label, valor, corIcone, tema }) {
  return (
    <View
      style={{
        backgroundColor: tema.surface,
        borderColor: tema.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 18,
        minWidth: 170,
        flexGrow: 1,
        flexBasis: 170,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <Text style={{ color: tema.subtitle, fontSize: 13, fontWeight: "600", flex: 1, paddingRight: 8 }}>
          {label}
        </Text>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: tema.accentSoft,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: corIcone, fontSize: 16, fontWeight: "800" }}>{icon}</Text>
        </View>
      </View>
      <Text style={{ color: tema.text, fontSize: 30, fontWeight: "800" }}>{valor}</Text>
    </View>
  );
}

function LinhaResumo({ label, valor, cor, tema }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: tema.border,
      }}
    >
      <Text style={{ color: tema.subtitle, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: cor || tema.text, fontSize: 18, fontWeight: "800" }}>{valor}</Text>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const db = useSQLiteContext();
  const { tema, nomeUsuario } = useAppContext();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;

  const [resumo, setResumo] = useState(RESUMO_INICIAL);
  const [proximos, setProximos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarDashboard = async () => {
    try {
      setCarregando(true);
      const { data, horario } = dataHoraAtual();
      const [dadosResumo, dadosProximos] = await Promise.all([
        obterResumoDashboard(db, data),
        listarProximosAtendimentos(db, data, horario),
      ]);

      setResumo(dadosResumo);
      setProximos(dadosProximos);
    } catch (erro) {
      console.error("Erro ao carregar dashboard:", erro);
      Alert.alert("Erro", "Não foi possível carregar os indicadores do painel.");
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarDashboard();
    }, [db])
  );

  const nome = (nomeUsuario || "").trim() || "Profissional";

  return (
    <LayoutResponsivo
      navigation={navigation}
      rotaAtiva="Dashboard"
      titulo="Painel inicial"
      subtitulo={`Bem-vindo(a), ${nome}. Acompanhe o resumo da sua agenda.`}
    >
      <View style={{ width: "100%", maxWidth: 1280, alignSelf: "center" }}>
        {carregando ? (
          <ActivityIndicator color={colors.primary} style={{ alignSelf: "flex-start", marginBottom: 14 }} />
        ) : null}

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
          <CardIndicador
            icon="◉"
            label="Clientes cadastrados"
            valor={resumo.clientes}
            corIcone={colors.primary}
            tema={tema}
          />
          <CardIndicador
            icon="◈"
            label="Serviços cadastrados"
            valor={resumo.servicos}
            corIcone={colors.primaryLight}
            tema={tema}
          />
          <CardIndicador
            icon="▦"
            label="Agendamentos de hoje"
            valor={resumo.agendamentosHoje}
            corIcone={colors.warning}
            tema={tema}
          />
          <CardIndicador
            icon="✓"
            label="Atendimentos concluídos"
            valor={resumo.concluidos}
            corIcone={colors.success}
            tema={tema}
          />
        </View>

        <View style={{ marginTop: 26 }}>
          <Text style={{ fontSize: 17, fontWeight: "700", color: tema.text, marginBottom: 12 }}>
            Atalhos rápidos
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            <BotaoAcao
              titulo="+ Novo cliente"
              cor={colors.primary}
              onPress={() => navigation.navigate("Clientes")}
              style={{ minWidth: desktop ? 180 : 150 }}
            />
            <BotaoAcao
              titulo="+ Novo serviço"
              cor={colors.primaryLight}
              onPress={() => navigation.navigate("Servicos")}
              style={{ minWidth: desktop ? 180 : 150 }}
            />
            <BotaoAcao
              titulo="+ Novo agendamento"
              cor={colors.success}
              onPress={() => navigation.navigate("Agenda")}
              style={{ minWidth: desktop ? 190 : 160 }}
            />
          </View>
        </View>

        <View style={{ marginTop: 26, flexDirection: desktop ? "row" : "column", gap: 14 }}>
          <View
            style={{
              flex: 1.3,
              backgroundColor: tema.surface,
              borderColor: tema.border,
              borderWidth: 1,
              borderRadius: 16,
              padding: 18,
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "800", color: tema.text, marginBottom: 12 }}>
              Próximos atendimentos
            </Text>

            {!carregando && proximos.length === 0 ? (
              <Text style={{ color: tema.subtitle, fontSize: 14, lineHeight: 20, paddingVertical: 12 }}>
                Nenhum atendimento futuro agendado.
              </Text>
            ) : (
              proximos.map((atendimento) => (
                <View
                  key={String(atendimento.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: tema.border,
                  }}
                >
                  <View
                    style={{
                      minWidth: 64,
                      backgroundColor: tema.accentSoft,
                      borderRadius: 10,
                      paddingVertical: 8,
                      paddingHorizontal: 8,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 15 }}>
                      {atendimento.horario}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: tema.text, fontWeight: "700", fontSize: 14 }}>
                      {atendimento.cliente_nome}
                    </Text>
                    <Text style={{ color: tema.subtitle, fontSize: 13, marginTop: 3 }}>
                      {atendimento.servico_nome} · {formatarData(atendimento.data)}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <View
            style={{
              flex: 0.8,
              backgroundColor: tema.surface,
              borderColor: tema.border,
              borderWidth: 1,
              borderRadius: 16,
              padding: 18,
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "800", color: tema.text, marginBottom: 8 }}>
              Resumo do dia
            </Text>
            <LinhaResumo
              label="Aguardando atendimento"
              valor={resumo.agendadosHoje}
              cor={colors.primaryLight}
              tema={tema}
            />
            <LinhaResumo
              label="Concluídos hoje"
              valor={resumo.concluidosHoje}
              cor={colors.success}
              tema={tema}
            />
            <LinhaResumo
              label="Cancelados hoje"
              valor={resumo.canceladosHoje}
              cor={colors.danger}
              tema={tema}
            />
          </View>
        </View>
      </View>
    </LayoutResponsivo>
  );
}
