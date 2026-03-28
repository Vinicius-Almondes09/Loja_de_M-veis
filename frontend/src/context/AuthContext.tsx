import { createContext, useContext, useState, ReactNode } from "react";

export type Profile = "ADM" | "Funcionário" | "Vendedor";

export interface AuthUser {
  name:    string;
  email:   string;
  profile: Profile;
  loginAt: string;
}

export const PERMISSIONS: Record<Profile, string[]> = {
  ADM: [
    "dashboard", "vendas", "pagamentos", "scanner", "comprovante",
    "historico-vendas", "estoque", "produtos", "clientes",
    "financeiro", "relatorios", "usuarios", "notificacoes", "configuracoes",
  ],
  Funcionário: [
    "dashboard", "estoque", "produtos", "clientes", "scanner",
  ],
  Vendedor: [
    "dashboard", "vendas", "pagamentos", "scanner", "comprovante", "historico-vendas",
  ],
};

interface AuthCtx {
  user:      AuthUser | null;
  login:     (user: AuthUser, token: string, remember?: boolean) => void;
  logout:    () => void;
  hasAccess: (page: string) => boolean;
  getToken:  () => string | null;
}

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const s = sessionStorage.getItem("cam_user") ?? localStorage.getItem("cam_user");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });

  const login = (u: AuthUser, token: string, remember = false) => {
    const data = JSON.stringify({ ...u, token });
    sessionStorage.setItem("cam_user", data);
    if (remember) localStorage.setItem("cam_user", data);
    setUser(u);
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem("cam_user");
    localStorage.removeItem("cam_user");
  };

  const hasAccess = (page: string) => {
    if (!user) return false;
    return PERMISSIONS[user.profile].includes(page);
  };

  const getToken = (): string | null => {
    try {
      const s = sessionStorage.getItem("cam_user") ?? localStorage.getItem("cam_user");
      return s ? JSON.parse(s)?.token ?? null : null;
    } catch { return null; }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, hasAccess, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);