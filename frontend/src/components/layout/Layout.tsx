import { useState, ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, ShoppingCart, ScanBarcode, FileText,
  Package, Boxes, Users, DollarSign, BarChart3,
  Settings, LogOut, Bell, Search, Menu, X,
  UserCog, ChevronRight, Satellite, HelpCircle,
} from "lucide-react";
import { useAuth, Profile } from "@/context/AuthContext";

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  page: string;
  badge?: number;
  group: string;
}

const ALL_NAV: NavItem[] = [
  // Principal
  { icon: LayoutDashboard, label: "Dashboard",        path: "/dashboard",       page: "dashboard",       group: "PRINCIPAL" },
  { icon: ShoppingCart,    label: "Vendas",            path: "/vendas",          page: "vendas",          badge: 3, group: "PRINCIPAL" },
  { icon: ScanBarcode,     label: "Scanner Cód. Barras", path: "/scanner",       page: "scanner",         group: "PRINCIPAL" },
  { icon: FileText,        label: "Comprovante / NF-e", path: "/comprovante",    page: "comprovante",     group: "PRINCIPAL" },
  // Gestão
  { icon: Boxes,           label: "Estoque",           path: "/estoque",         page: "estoque",         group: "GESTÃO" },
  { icon: Package,         label: "Produtos",          path: "/produtos",        page: "produtos",        group: "GESTÃO" },
  { icon: Users,           label: "Clientes",          path: "/clientes",        page: "clientes",        group: "GESTÃO" },
  { icon: DollarSign,      label: "Financeiro",        path: "/financeiro",      page: "financeiro",      group: "GESTÃO" },
  { icon: BarChart3,       label: "Relatórios",        path: "/relatorios",      page: "relatorios",      group: "GESTÃO" },
  // Configurações
  { icon: UserCog,         label: "Usuários & Acesso", path: "/usuarios",        page: "usuarios",        group: "CONFIGURAÇÕES" },
  { icon: Settings,        label: "Configurações",     path: "/configuracoes",   page: "configuracoes",   group: "CONFIGURAÇÕES" },
];

const PROFILE_NAMES: Record<Profile, string> = {
  ADM: "Administrador",
  Funcionário: "Funcionário",
  Vendedor: "Vendedor",
};

interface LayoutProps { children: ReactNode; notifications?: number; }

export default function Layout({ children, notifications = 0 }: LayoutProps) {
  const { user, logout, hasAccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sideOpen, setSideOpen] = useState(false);

  const navItems = ALL_NAV.filter(i => hasAccess(i.page));

  // Agrupar itens
  const groups = navItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {} as Record<string, NavItem[]>);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#1B3A8A,#F5A623)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Satellite size={17} color="#fff" />
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 10, fontWeight: 900, color: "#fff", lineHeight: 1.3, letterSpacing: 0.3 }}>CASA DAS ANTENAS</p>
            <p style={{ fontSize: 10, fontWeight: 700, color: "#F5A623", lineHeight: 1.3 }}>PRODUTOS DE QUALIDADE</p>
          </div>
        </div>
      </div>

      {/* User card */}
      <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", margin: "0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "10px 12px" }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#2D5BE3,#F5A623)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
            {user?.name?.[0] ?? "A"}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#E8EDF5", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00D48A" }} />
              <p style={{ fontSize: 10, color: "#4A6080" }}>{user?.profile} · Online</p>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 9, fontWeight: 800, color: "#2A3A55", letterSpacing: 1.2, padding: "8px 8px 4px", textTransform: "uppercase" }}>{group}</p>
            {items.map(item => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <button key={item.path} onClick={() => { navigate(item.path); setSideOpen(false); }} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%",
                  padding: "9px 10px", borderRadius: 9, border: "none", cursor: "pointer",
                  background: active ? "rgba(45,91,227,0.18)" : "transparent",
                  borderLeft: `3px solid ${active ? "#2D5BE3" : "transparent"}`,
                  fontFamily: "inherit", transition: "all 0.15s", marginBottom: 1,
                }}>
                  <Icon size={15} color={active ? "#2D5BE3" : "#4A6080"} />
                  <span style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? "#E8EDF5" : "#6A7A9A", flex: 1, textAlign: "left" }}>{item.label}</span>
                  {item.badge && <span style={{ background: "#E85D75", color: "#fff", fontSize: 10, fontWeight: 800, borderRadius: 20, padding: "1px 6px" }}>{item.badge}</span>}
                  {active && <ChevronRight size={12} color="#2D5BE3" />}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "10px" }}>
        <button onClick={() => navigate("/suporte")} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 9, border: "none", cursor: "pointer", background: "transparent", width: "100%", fontFamily: "inherit", marginBottom: 2 }}>
          <HelpCircle size={15} color="#4A6080" />
          <span style={{ fontSize: 13, color: "#6A7A9A", fontWeight: 500 }}>Suporte / Ajuda</span>
        </button>
        <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 9, border: "none", cursor: "pointer", background: "transparent", width: "100%", fontFamily: "inherit" }}>
          <LogOut size={15} color="#E85D75" />
          <span style={{ fontSize: 13, color: "#E85D75", fontWeight: 600 }}>Sair do Sistema</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0D1525", fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#E8EDF5" }}>

      {/* Desktop Sidebar */}
      <div style={{ width: 220, flexShrink: 0, background: "#0B1120", borderRight: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 0, height: "100vh" }} className="desktop-side">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      {sideOpen && (
        <>
          <div onClick={() => setSideOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 400 }} />
          <div style={{ position: "fixed", top: 0, left: 0, bottom: 0, width: 260, background: "#0B1120", zIndex: 500, borderRight: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={() => setSideOpen(false)} style={{ position: "absolute", top: 14, right: 12, background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 8, padding: "6px", cursor: "pointer", color: "#6A7A9A", zIndex: 1 }}>
              <X size={18} />
            </button>
            <SidebarContent />
          </div>
        </>
      )}

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", background: "#0B1120", borderBottom: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 0, zIndex: 100, gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="mob-menu" onClick={() => setSideOpen(true)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6A7A9A", padding: 4, display: "none" }}>
              <Menu size={22} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "7px 14px" }} className="search-bar">
              <Search size={14} color="#4A6080" />
              <span style={{ fontSize: 13, color: "#4A6080" }}>Buscar produto, cliente, cód…</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => navigate("/notificacoes")} style={{ position: "relative", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "8px 10px", cursor: "pointer", color: "#6A7A9A" }}>
              <Bell size={17} />
              {notifications > 0 && <span style={{ position: "absolute", top: 5, right: 5, width: 8, height: 8, borderRadius: "50%", background: "#E85D75" }} />}
            </button>
            <button onClick={() => navigate("/configuracoes")} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "8px 10px", cursor: "pointer", color: "#6A7A9A" }}>
              <FileText size={17} />
            </button>
            <div onClick={() => navigate("/configuracoes")} style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 10, borderLeft: "1px solid rgba(255,255,255,0.07)", cursor: "pointer" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#2D5BE3,#F5A623)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff" }}>
                {user?.name?.[0] ?? "A"}
              </div>
              <div className="user-info">
                <p style={{ fontSize: 13, color: "#E8EDF5", fontWeight: 700, lineHeight: 1 }}>{PROFILE_NAMES[user?.profile ?? "ADM"]}</p>
                <p style={{ fontSize: 10, color: "#4A6080" }}>{user?.profile} · Sistema</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: "auto" }}>
          {children}
        </main>
      </div>

      <style>{`
        @media(max-width:768px){
          .desktop-side{display:none !important}
          .mob-menu{display:flex !important}
          .search-bar{display:none !important}
          .user-info{display:none}
        }
        *{box-sizing:border-box}
      `}</style>
    </div>
  );
}