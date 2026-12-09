/*
  ARQUIVO: contexts/ThemeContext.js

  OBJETIVO:
  Manter o tema escolhido compartilhado entre todas as telas,
  para que o tema não volte ao claro ao navegar.
*/

import { createContext, useContext, useState } from "react";

import { colors } from "../colors";

const ThemeContext = createContext(null);

// ORDEM DOS TEMAS AO TOCAR NO BOTÃO
const TEMAS = ["light", "dark"];

export function ThemeProvider({ children }) {
  const [temaAtual, setTemaAtual] = useState("light");

  const tema = colors[temaAtual] || colors.light;

  const trocarTema = () => {
    setTemaAtual((atual) => {
      const indiceAtual = TEMAS.indexOf(atual);
      const proximoIndice = (indiceAtual + 1) % TEMAS.length;

      return TEMAS[proximoIndice];
    });
  };

  return (
    <ThemeContext.Provider value={{ temaAtual, tema, trocarTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const contexto = useContext(ThemeContext);

  if (!contexto) {
    throw new Error("useTheme deve ser usado dentro de ThemeProvider");
  }

  return contexto;
}