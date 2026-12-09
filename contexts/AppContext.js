import {
  createContext,
  useContext,
  useState
} from "react";

import { colors } from "../colors";

// CRIANDO O CONTEXTO
const AppContext = createContext(null);


// PROVIDER DO APLICATIVO
export function AppProvider({ children }) {

  // ESTADO GLOBAL DO TEMA
  const [temaAtual, setTemaAtual] = useState("light");

  // ESTADO GLOBAL DO NOME
  const [nomeUsuario, setNomeUsuario] = useState("");

  // PALETA ATUAL
  const tema = colors[temaAtual] || colors.light;


  // FUNÇÃO PARA TROCAR O TEMA
  const trocarTema = () => {
    setTemaAtual((atual) => (atual === "light" ? "dark" : "light"));
  };


  return (

    <AppContext.Provider
      value={{
        temaAtual,
        tema,
        trocarTema,
        nomeUsuario,
        setNomeUsuario
      }}
    >

      {children}

    </AppContext.Provider>

  );

}


// FUNÇÃO PARA ACESSAR O CONTEXTO
export function useAppContext() {

  const contexto = useContext(AppContext);

  if (!contexto) {

    throw new Error(
      "useAppContext precisa estar dentro de AppProvider"
    );

  }

  return contexto;

}