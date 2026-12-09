import { useCallback, useState } from "react";

import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";

import RegistroCard from "../components/RegistroCard";

import { useAppContext } from "../contexts/AppContext";

import {
  listarHistorico,
  excluirRegistro,
  limparHistorico,
} from "../services/database";

export default function HistoricoScreen({ navigation }) {
  // CONECTANDO AO BANCO
  const db = useSQLiteContext();
  const {
  tema,
  temaAtual
} = useAppContext();

  // ESTADOS
  const [historico, setHistorico] = useState([]);

  const [carregando, setCarregando] = useState(true);

  // ==================================
  // CARREGAR HISTÓRICO DO SQLITE
  // ==================================

  const carregarHistorico = async () => {
    try {
      setCarregando(true);

      const dados = await listarHistorico(db);
      console.log("Banco de dados", db.databasePath);
      console.table(dados);

      setHistorico(dados);
    } catch (erro) {
      console.error(erro);

      Alert.alert("Erro", "Não foi possível carregar o histórico.");
    } finally {
      setCarregando(false);
    }
  };

  // ATUALIZAR AO ABRIR A TELA
  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, [db]),
  );

  // ==================================
  // FORMATAR DATA
  // ==================================

  const formatarData = (data) => {
    return new Date(data).toLocaleString("pt-BR");
  };

  // ==================================
  // EXCLUIR UM REGISTRO
  // ==================================

  const removerRegistro = (id) => {
    Alert.alert(
      "Excluir registro",
      "Deseja realmente excluir este registro?",

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Excluir",
          style: "destructive",

          onPress: async () => {
            try {
              await excluirRegistro(db, id);

              await carregarHistorico();
            } catch (erro) {
              Alert.alert("Erro", "Não foi possível excluir.");
            }
          },
        },
      ],
    );
  };

  // ==================================
  // LIMPAR TODO O HISTÓRICO
  // ==================================

  const apagarTudo = () => {
    Alert.alert(
      "Limpar histórico",
      "Deseja apagar todos os registros?",

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Apagar tudo",
          style: "destructive",

          onPress: async () => {
            try {
              await limparHistorico(db);

              setHistorico([]);
            } catch (erro) {
              Alert.alert("Erro", "Não foi possível limpar o histórico.");
            }
          },
        },
      ],
    );
  };

  // ==================================
  // APRESENTAR CADA REGISTRO
  // ==================================

  const renderItem = ({ item }) => (
    <RegistroCard
      registro={item}
      aoEditar={() =>
        navigation.navigate("EditarRegistro", {
          registro: item,
        })
      }
      aoExcluir={() => removerRegistro(item.id)}
    />
  );

  {
    /* BOTÃO EDITAR REGISTRO */
  }

  <Pressable
    style={{
      backgroundColor: "#2563EB",
      padding: 10,
      borderRadius: 8,
      marginTop: 10,
      alignItems: "center",
    }}
    onPress={() =>
      navigation.navigate("EditarRegistro", {
        registro: item,
      })
    }
  >
    <Text
      style={{
        color: "#FFFFFF",
        fontWeight: "bold",
      }}
    >
      Editar registro
    </Text>
  </Pressable>;

  {
    /* BOTÃO EXCLUIR */
  }

  // ==================================
  // INTERFACE DA TELA
  // ==================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: tema.background,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontSize: 23,
          fontWeight: "bold",
          color: tema.text,
          marginBottom: 15,
          textAlign: "center",
        }}
      >
        Meu Histórico
      </Text>

      {carregando ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={historico}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text
              style={{
                textAlign: "center",
                color: colors.light.subtitle,
                marginTop: 40,
              }}
            >
              Nenhum registro encontrado. Salve seu primeiro resultado!
            </Text>
          }
        />
      )}

      {/* BOTÃO LIMPAR HISTÓRICO */}

      {!carregando && historico.length > 0 && (
        <Pressable
          style={{
            backgroundColor: colors.danger,
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
            marginTop: 10,
          }}
          onPress={apagarTudo}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "bold",
            }}
          >
            Limpar todo o histórico
          </Text>
        </Pressable>
      )}
    </View>
  );
}
