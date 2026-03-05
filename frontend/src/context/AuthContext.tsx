import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Profile = "ADM" | "Funcionário" | "Vendedor";

export interface AuthUser {
  name: string;
  email: string;
  profile: Profile;
  loginAt: string;
}

// ── Permissões por perfil ─────────────────────────────────────────
export const PERMISSIONS: Record<Profile, string[]> = {
  ADM: [
    "dashboard", "vendas", "scanner", "comprovante",
    "historico-vendas", "estoque", "produtos", "clientes",
    "financeiro", "relatorios", "usuarios", "notificacoes", "configuracoes",
  ],
  Funcionário: [
    "dashboard", "estoque", "produtos", "clientes", "scanner",
  ],
  Vendedor: [
    "dashboard", "vendas", "scanner", "comprovante", "historico-vendas",
  ],
};

interface AuthCtx {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  hasAccess: (page: string) => boolean;
}

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const s = sessionStorage.getItem("cam_user");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });

  const login = (u: AuthUser) => {
    setUser(u);
    sessionStorage.setItem("cam_user", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem("cam_user");
  };

  const hasAccess = (page: string) => {
    if (!user) return false;
    return PERMISSIONS[user.profile].includes(page);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, hasAccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);