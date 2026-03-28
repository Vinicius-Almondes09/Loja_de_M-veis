// src/components/MainLayout.tsx
import { useState, ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard, Package, Boxes, ShoppingCart, Users,
  BarChart2, Wallet, Settings, LogOut, Bell, Search,
  Menu, X, FileText, BookOpen, Scan, UserCog,
  CircleDollarSign,
} from "lucide-react";

const NAV_MAP = [
  { group:"PRINCIPAL",     page:"dashboard",       icon:LayoutDashboard,    label:"Dashboard",           path:"/dashboard"       },
  { group:"PRINCIPAL",     page:"vendas",          icon:ShoppingCart,       label:"Vendas",              path:"/vendas"          },
  { group:"PRINCIPAL",     page:"pagamentos",      icon:CircleDollarSign,   label:"Pagamentos",          path:"/pagamentos"      },
  { group:"PRINCIPAL",     page:"scanner",         icon:Scan,               label:"Scanner Cód. Barras", path:"/scanner"         },
  { group:"PRINCIPAL",     page:"comprovante",     icon:FileText,           label:"Comprovante / NF-e",  path:"/comprovante"     },
  { group:"GESTÃO",        page:"estoque",         icon:Boxes,              label:"Estoque",             path:"/estoque"         },
  { group:"GESTÃO",        page:"produtos",        icon:Package,            label:"Produtos",            path:"/produtos"        },
  { group:"GESTÃO",        page:"clientes",        icon:Users,              label:"Clientes",            path:"/clientes"        },
  { group:"GESTÃO",        page:"financeiro",      icon:Wallet,             label:"Financeiro",          path:"/financeiro"      },
  { group:"GESTÃO",        page:"relatorios",      icon:BarChart2,          label:"Relatórios",          path:"/relatorios"      },
  { group:"CONFIGURAÇÕES", page:"notificacoes",    icon:Bell,               label:"Notificações",        path:"/notificacoes"    },
  { group:"CONFIGURAÇÕES", page:"usuarios",        icon:UserCog,            label:"Usuários & Acesso",   path:"/usuarios"        },
  { group:"CONFIGURAÇÕES", page:"configuracoes",   icon:Settings,           label:"Configurações",       path:"/configuracoes"   },
];

const PAGE_TITLES: Record<string,{title:string;sub:string}> = {
  "/dashboard":     {title:"Dashboard",            sub:"Visão Geral"              },
  "/vendas":        {title:"Vendas",               sub:"Gestão de Vendas"         },
  "/pagamentos":    {title:"Pagamentos",           sub:"Controle de Pagamentos"   },
  "/scanner":       {title:"Scanner",              sub:"Leitor de Código"         },
  "/comprovante":   {title:"Comprovante / NF-e",   sub:"Documentos Fiscais"       },
  "/estoque":       {title:"Estoque",              sub:"Controle de Inventário"   },
  "/produtos":      {title:"Produtos",             sub:"Catálogo de Produtos"     },
  "/clientes":      {title:"Clientes",             sub:"Base de Clientes"         },
  "/financeiro":    {title:"Financeiro",           sub:"Gestão Financeira"        },
  "/relatorios":    {title:"Relatórios",           sub:"Análises e Exportações"   },
  "/notificacoes":  {title:"Notificações",         sub:"Central de Notificações"  },
  "/usuarios":      {title:"Usuários & Acesso",    sub:"Controle de Acesso"       },
  "/configuracoes": {title:"Configurações",        sub:"Configurações do Sistema" },
};

// Número de notificações não lidas (mock — substitua por contexto/API real)
const NOTIF_COUNT = 3;

export default function MainLayout({ children }: { children: ReactNode }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout, hasAccess } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed,  setCollapsed]  = useState(false);

  const visibleItems = NAV_MAP.filter(i => hasAccess(i.page));
  const groups = visibleItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {} as Record<string, typeof NAV_MAP>);

  const handleLogout = () => { logout(); navigate("/login"); };

  const userInitial = user?.name?.[0]?.toUpperCase() ?? "?";
  const userName    = user?.name    ?? "Usuário";
  const userRole    = user?.profile ?? "—";
  const sideW       = collapsed ? 72 : 218;
  const pageInfo    = PAGE_TITLES[location.pathname] ?? { title:"Sistema", sub:"Casa das Antenas" };

  const SideInner = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* Logo */}
      <div style={{padding:collapsed&&!isMobile?"16px 10px":"16px 18px",borderBottom:"1px solid #EEF2F8",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
        <div style={{width:40,height:40,borderRadius:11,flexShrink:0,background:"linear-gradient(135deg,#1B3A8A,#F5A623)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,boxShadow:"0 4px 12px rgba(27,58,138,0.30)"}}>📡</div>
        {(!collapsed||isMobile)&&(
          <div style={{minWidth:0,flex:1}}>
            <p style={{fontSize:11,fontWeight:900,color:"#0F172A",margin:0,lineHeight:1.3}}>CASA DAS ANTENAS</p>
            <p style={{fontSize:9,fontWeight:700,color:"#F5A623",margin:0,letterSpacing:"0.10em"}}>PRODUTOS DE QUALIDADE</p>
          </div>
        )}
        {!isMobile&&(
          <button onClick={()=>setCollapsed(v=>!v)} style={{marginLeft:"auto",background:"none",border:"none",cursor:"pointer",color:"#94A3B8",padding:4,borderRadius:6,flexShrink:0,lineHeight:0}}>
            <Menu size={15}/>
          </button>
        )}
      </div>

      {/* User card */}
      {(!collapsed||isMobile)&&(
        <div style={{margin:"14px 14px 0",flexShrink:0}}>
          <div style={{background:"linear-gradient(135deg,#1E40AF,#2563EB)",borderRadius:12,padding:"13px 14px",boxShadow:"0 4px 16px rgba(37,99,235,0.30)"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,height:36,borderRadius:"50%",background:"rgba(255,255,255,0.22)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,color:"#fff",flexShrink:0,border:"2px solid rgba(255,255,255,0.30)"}}>{userInitial}</div>
              <div style={{minWidth:0}}>
                <p style={{fontSize:13,fontWeight:700,color:"#fff",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const}}>{userName}</p>
                <p style={{fontSize:10,color:"#93C5FD",margin:0}}>{userRole} · Sistema</p>
              </div>
              <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:4,flexShrink:0}}>
                <div style={{width:7,height:7,borderRadius:"50%",background:"#4ADE80"}}/>
                <span style={{fontSize:10,color:"#86EFAC",fontWeight:600}}>Online</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{flex:1,padding:"10px 8px",overflowY:"auto",marginTop:6}}>
        {Object.entries(groups).map(([grpTitle,items])=>(
          <div key={grpTitle} style={{marginBottom:4}}>
            {(!collapsed||isMobile)&&(
              <p style={{fontSize:10,fontWeight:700,color:"#94A3B8",letterSpacing:"0.12em",padding:"8px 10px 4px",margin:0}}>{grpTitle}</p>
            )}
            {items.map(item=>{
              const Icon   = item.icon;
              const active = location.pathname === item.path;
              const isNotif = item.page === "notificacoes";

              return(
                <button key={item.path} onClick={()=>{navigate(item.path);setMobileOpen(false);}}
                  style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:collapsed&&!isMobile?"11px 0":"9px 11px",justifyContent:collapsed&&!isMobile?"center":"flex-start",borderRadius:10,border:"none",background:active?"#EFF6FF":"transparent",cursor:"pointer",marginBottom:1,fontFamily:"inherit",transition:"all 0.15s",borderLeft:!collapsed||isMobile?`3px solid ${active?"#2563EB":"transparent"}`:"3px solid transparent",position:"relative"}}
                  onMouseEnter={e=>{if(!active)(e.currentTarget as HTMLElement).style.background="#F8FAFC";}}
                  onMouseLeave={e=>{if(!active)(e.currentTarget as HTMLElement).style.background="transparent";}}>

                  {/* Ícone com badge quando collapsed */}
                  <div style={{position:"relative",flexShrink:0,lineHeight:0}}>
                    <Icon size={16} color={active?"#2563EB":"#64748B"} strokeWidth={active?2:1.6}/>
                    {isNotif && NOTIF_COUNT > 0 && (collapsed&&!isMobile) && (
                      <span style={{position:"absolute",top:-4,right:-4,width:14,height:14,borderRadius:"50%",background:"#EF4444",color:"#fff",fontSize:8,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid #fff"}}>
                        {NOTIF_COUNT > 9 ? "9+" : NOTIF_COUNT}
                      </span>
                    )}
                  </div>

                  {(!collapsed||isMobile)&&(
                    <>
                      <span style={{fontSize:13,fontWeight:active?700:500,color:active?"#1E40AF":"#475569",flex:1,textAlign:"left" as const}}>
                        {item.label}
                      </span>
                      {/* Badge de contagem (sidebar expandida) */}
                      {isNotif && NOTIF_COUNT > 0 && (
                        <span style={{
                          background: active ? "#2563EB" : "#EF4444",
                          color:"#fff", fontSize:10, fontWeight:800,
                          borderRadius:20, padding:"1px 7px",
                          minWidth:20, textAlign:"center",
                          boxShadow:"0 2px 6px rgba(239,68,68,0.40)",
                        }}>
                          {NOTIF_COUNT}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{padding:"10px 8px",borderTop:"1px solid #EEF2F8",flexShrink:0}}>
        {(!collapsed||isMobile)&&(
          <button style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 11px",borderRadius:10,border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",color:"#64748B",fontSize:13}}
            onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F8FAFC")}
            onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
            <BookOpen size={15} color="#64748B"/> Suporte / Ajuda
          </button>
        )}
        <button onClick={handleLogout}
          style={{width:"100%",display:"flex",alignItems:"center",gap:10,justifyContent:collapsed&&!isMobile?"center":"flex-start",padding:collapsed&&!isMobile?"11px 0":"9px 11px",borderRadius:10,border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",color:"#EF4444",fontSize:13,fontWeight:600}}
          onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#FEF2F2")}
          onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
          <LogOut size={15}/>{(!collapsed||isMobile)&&"Sair do Sistema"}
        </button>
      </div>
    </div>
  );

  return(
    <div style={{display:"flex",minHeight:"100vh",background:"#F8FAFC",fontFamily:"'DM Sans','Segoe UI',sans-serif",color:"#0F172A"}}>

      {/* SIDEBAR DESKTOP */}
      <aside id="ml-sidebar" style={{width:sideW,flexShrink:0,background:"#fff",borderRight:"1px solid #EEF2F8",position:"sticky",top:0,height:"100vh",transition:"width 0.25s",overflow:"hidden",zIndex:20,boxShadow:"2px 0 16px rgba(15,23,42,0.05)"}}>
        <SideInner/>
      </aside>

      {/* SIDEBAR MOBILE */}
      {mobileOpen&&(
        <>
          <div onClick={()=>setMobileOpen(false)} style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.55)",zIndex:40,backdropFilter:"blur(4px)"}}/>
          <aside style={{position:"fixed",top:0,left:0,width:260,height:"100%",background:"#fff",zIndex:50,borderRight:"1px solid #EEF2F8",boxShadow:"4px 0 32px rgba(0,0,0,0.15)",overflow:"hidden"}}>
            <div style={{display:"flex",justifyContent:"flex-end",padding:"12px 12px 0"}}>
              <button onClick={()=>setMobileOpen(false)} style={{background:"none",border:"none",cursor:"pointer",color:"#64748B",lineHeight:0}}><X size={20}/></button>
            </div>
            <div style={{height:"calc(100% - 44px)"}}><SideInner isMobile/></div>
          </aside>
        </>
      )}

      {/* MAIN */}
      <main style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",overflow:"hidden"}}>

        {/* TOPBAR */}
        <header style={{position:"sticky",top:0,zIndex:30,background:"rgba(248,250,252,0.97)",backdropFilter:"blur(20px)",borderBottom:"1px solid #EEF2F8",padding:"0 28px",height:64,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,boxShadow:"0 1px 8px rgba(15,23,42,0.06)"}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <button id="ml-hamburger" onClick={()=>setMobileOpen(true)} style={{display:"none",background:"none",border:"none",cursor:"pointer",color:"#64748B",lineHeight:0}}>
              <Menu size={22}/>
            </button>
            <div>
              <h1 style={{fontSize:18,fontWeight:800,color:"#0F172A",margin:0,lineHeight:1.1}}>{pageInfo.title}</h1>
              <p style={{fontSize:11,color:"#94A3B8",margin:"2px 0 0",fontWeight:500}}>
                Casa das Antenas — <span style={{color:"#2563EB",fontWeight:700}}>{pageInfo.sub}</span>
              </p>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div id="ml-search" style={{display:"flex",alignItems:"center",gap:8,background:"#F1F5F9",border:"1px solid #E2E8F0",borderRadius:10,padding:"9px 16px",minWidth:240}}>
              <Search size={14} color="#94A3B8"/>
              <span style={{fontSize:13,color:"#94A3B8"}}>Buscar produto, cliente, cód…</span>
            </div>

            {/* Bell com badge na topbar */}
            <button onClick={()=>navigate("/notificacoes")} style={{position:"relative",background:"#F1F5F9",border:"1px solid #E2E8F0",borderRadius:10,padding:9,cursor:"pointer",color:"#64748B",lineHeight:0}}>
              <Bell size={17}/>
              {NOTIF_COUNT > 0 && (
                <span style={{position:"absolute",top:5,right:5,width:8,height:8,borderRadius:"50%",background:"#EF4444",border:"2px solid #F8FAFC"}}/>
              )}
            </button>

            <div style={{display:"flex",alignItems:"center",gap:10,paddingLeft:10,borderLeft:"1px solid #E2E8F0"}}>
              <div style={{width:36,height:36,borderRadius:"50%",background:"linear-gradient(135deg,#1E40AF,#2563EB)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"#fff"}}>{userInitial}</div>
              <div id="ml-userinfo">
                <p style={{fontSize:13,fontWeight:700,color:"#0F172A",margin:0}}>{userName}</p>
                <p style={{fontSize:10,color:"#F59E0B",fontWeight:700,margin:0}}>{userRole} · Sistema ▾</p>
              </div>
            </div>
          </div>
        </header>

        {/* CONTEÚDO */}
        <div style={{flex:1,overflowY:"auto"}}>
          {children}
        </div>
      </main>

      <style>{`
        @media(max-width:960px){
          #ml-sidebar   { display:none !important; }
          #ml-hamburger { display:flex !important; }
          #ml-search    { display:none !important; }
          #ml-userinfo  { display:none !important; }
        }
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-thumb{background:#E2E8F0;border-radius:10px}
      `}</style>
    </div>
  );
}