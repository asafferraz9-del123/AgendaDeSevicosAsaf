import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// IMPORTANDO SQLITE
import * as SQLite from "expo-sqlite";
import { SQLiteProvider } from "expo-sqlite";

// IMPORTANDO INICIALIZAÇÃO DO BANCO
import { initializeDatabase } from "./services/database";

// IMPORTANDO AS TELAS (Agenda Fácil)
import DashboardScreen from "./screens/DashboardScreen";
import AgendaScreen from "./screens/AgendaScreen";
import ClientesScreen from "./screens/ClientesScreen";
import ServicosScreen from "./screens/ServicosScreen";

// IMPORTANDO TELAS LEGADAS (preservadas)
import HomeScreen from "./screens/HomeScreen";
import ResumoScreen from "./screens/ResumoScreen";
import HistoricoScreen from "./screens/HistoricoScreen";
import EditarRegistroScreen from "./screens/EditarRegistroScreen";

import { AppProvider } from "./contexts/AppContext";

// CONFIGURAÇÃO DO SQLITE PARA WEB
// Executa antes de abrir o banco no navegador.
if (process.env.EXPO_OS === "web") {
  SQLite.configureWeb({});
}

// CRIANDO O NAVEGADOR
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SQLiteProvider
      databaseName="metas.db"
      onInit={initializeDatabase}
      onError={(erro) => {
        console.error("ERRO AO INICIALIZAR SQLITE:", erro);
      }}
    >
      <AppProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Dashboard"
            screenOptions={{
              headerStyle: {
                backgroundColor: "#1E3A8A",
              },
              headerTintColor: "#FFFFFF",
              headerTitleStyle: {
                fontWeight: "bold",
              },
            }}
          >
            {/* AGENDA FÁCIL */}
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={{ title: "Agenda Fácil" }}
            />
            <Stack.Screen
              name="Agenda"
              component={AgendaScreen}
              options={{ title: "Agenda" }}
            />
            <Stack.Screen
              name="Clientes"
              component={ClientesScreen}
              options={{ title: "Clientes" }}
            />
            <Stack.Screen
              name="Servicos"
              component={ServicosScreen}
              options={{ title: "Serviços e Histórico" }}
            />

            {/* TELAS LEGADAS (preservadas) */}
            <Stack.Screen
              name="Inicio"
              component={HomeScreen}
              options={{ title: "Meu Contador de Metas" }}
            />
            <Stack.Screen
              name="Resumo"
              component={ResumoScreen}
              options={{ title: "Resumo da Meta" }}
            />
            <Stack.Screen
              name="Historico"
              component={HistoricoScreen}
              options={{ title: "Histórico de Metas" }}
            />
            <Stack.Screen
              name="EditarRegistro"
              component={EditarRegistroScreen}
              options={{ title: "Editar Registro" }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SQLiteProvider>
  );
}