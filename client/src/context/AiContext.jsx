import { createContext, useContext, useState } from 'react';

const AiContext = createContext(null);

export function AiProvider({ children }) {
  const [aiContext, setAiContext] = useState(null);
  return (
    <AiContext.Provider value={{ aiContext, setAiContext }}>
      {children}
    </AiContext.Provider>
  );
}

export function useAi() {
  return useContext(AiContext);
}
