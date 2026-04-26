import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

interface AppContextType {
  apiBaseUrl: string;
}

const AppContext = createContext<AppContextType>({
  apiBaseUrl: '/api/v1'
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  return (
    <AppContext.Provider value={{ apiBaseUrl: '/api/v1' }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
