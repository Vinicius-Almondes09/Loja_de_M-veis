// src/pages/Dashboard.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, PERMISSIONS } from "@/context/AuthContext";
import {
  ShoppingCart, Users, BarChart2, Wallet, Boxes,
  TrendingUp, TrendingDown, AlertTriangle, Plus,
  Filter, Download, Clock, CheckCircle2, Circle,
  Zap, RefreshCw,
} from "lucide-react";

type Status = "Concluída" | "Pendente" | "Cancelada";
interface SaleRow      { id:string; product:string; client:string; value:number; method:string; time:string; status:Status; }
interface StockItem    { name:string; emoji:string; stock:number; min:number; }
interface ActivityItem { color:string; title:string; sub:string; time:string; }

const WEEK_LABELS = ["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const WEEK_VALUES = [3200,5100,4300,7800,6200,9400,7100];
const WEEK_MAX    = Math.max(...WEEK_VALUES);

const TOP_SALES: SaleRow[] = [
  { id:"#V0147", product:"Antena 60cm + Receptor",  client:"João Silva",       value:600,  method:"Dinheiro",   time:"há 15 min", status:"Concluída" },
  { id:"#V0146", product:"TV 50\" Smart + Suporte", client:"Maria Santos",     value:2290, method:"PIX",        time:"há 42 min", status:"Concluída" },
  { id:"#V0145", product:"Receptor Digital HD",     client:"Carlos Oliveira",  value:349,  method:"Cartão 12x", time:"há 1h",     status:"Pendente"  },
  { id:"#V0144", product:"Cabo RG6 + Conectores",   client:"Ana Lima",         value:78,   method:"Dinheiro",   time:"há 2h",     status:"Concluída" },
  { id:"#V0143", product:"LNB Banda KU",            client:"Pedro Nunes",      value:45,   method:"PIX",        time:"há 3h",     status:"Cancelada" },
];

const STOCK_ALERTS: StockItem[] = [
  { name:"Antena Parabólica 90cm", emoji:"📡", stock:3,  min:10 },
  { name:"Receptor Digital HD",    emoji:"📺", stock:7,  min:15 },
  { name:"Cabo Coaxial RG6",       emoji:"🔌", stock:9,  min:20 },
  { name:"Suporte TV 55\"",        emoji:"🖥",  stock:15, min:20 },
];

const FEED: ActivityItem[] = [
  { color:"#16A34A", title:"Venda #0147 finalizada",    sub:"João Silva · R$ 600,00",         time:"09:32" },
  { color:"#2563EB", title:"Produto escaneado",         sub:"Antena 60cm · cód. 78912",       time:"09:30" },
  { color:"#F59E0B", title:"Estoque crítico detectado", sub:"Antena Parabólica 90cm · 3 un.", time:"09:15" },
  { color:"#16A34A", title:"Venda #0146 finalizada",    sub:"Maria Santos · R$ 1.850,00",     time:"08:55" },
  { color:"#94A3B8", title:"Comprovante enviado",       sub:"WhatsApp · Carlos Oliveira",     time:"08:20" },
];

// ── Paleta central (idêntica ao MainLayout) ───────────────────────────────────
const C = {
  bg:     "#B8C4D4",
  card:   "#ffffff",
  border: "#E8EDF4",
  blue:   "#1B3A8A",
  orange: "#F5A623",
  text:   "#0F172A",
  sub:    "#64748B",
  muted:  "#94A3B8",
};

const fmt = (v: number) => `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

// ── Relógio ao vivo ───────────────────────────────────────────────────────────
function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id); }, []);
  const p = (n: number) => String(n).padStart(2, "0");
  return <>{p(t.getHours())}:{p(t.getMinutes())}:{p(t.getSeconds())}</>;
}

// ── Card KPI ──────────────────────────────────────────────────────────────────
function KpiCard({ label, value, Icon, accent, trend, trendNote }: {
  label: string; value: string; Icon: React.ElementType;
  accent: string; trend: number; trendNote: string;
}) {
  const [hov, setHov] = useState(false);
  const up = trend >= 0;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: C.card, borderRadius: 16, padding: "22px 22px 18px",
        border: `1px solid ${hov ? accent + "33" : C.border}`,
        boxShadow: hov ? `0 6px 24px ${accent}18` : "0 1px 4px rgba(15,23,42,0.06)",
        display: "flex", flexDirection: "column", gap: 14,
        transition: "all 0.2s", cursor: "default", position: "relative", overflow: "hidden",
      }}>
      <div style={{ position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0" }}/>
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between" }}>
        <div style={{ width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center" }}>
          <Icon size={20} color={accent} strokeWidth={1.8}/>
        </div>
        <span style={{ display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626" }}>
          {up ? <TrendingUp size={10}/> : <TrendingDown size={10}/>} {up ? "+" : ""}{trend}%
        </span>
      </div>
      <div>
        <div style={{ fontSize:28,fontWeight:900,color:C.text,letterSpacing:"-0.5px",lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:13,color:C.sub,marginTop:4,fontWeight:500 }}>{label}</div>
      </div>
      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
        <div style={{ height:3,borderRadius:3,background:C.border,flex:1,overflow:"hidden" }}>
          <div style={{ height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,background:`linear-gradient(90deg,${accent},${accent}aa)`,borderRadius:3,transition:"width 0.6s" }}/>
        </div>
        <span style={{ fontSize:11,color:C.muted,whiteSpace:"nowrap" as const }}>{trendNote}</span>
      </div>
    </div>
  );
}

// ── Gráfico de barras semanal ─────────────────────────────────────────────────
function WeekChart() {
  const [hover, setHover] = useState<number | null>(null);
  const today = 3;
  return (
    <div style={{ display:"flex",alignItems:"flex-end",gap:8,height:"100%",paddingBottom:4 }}>
      {WEEK_VALUES.map((v, i) => {
        const pct     = (v / WEEK_MAX) * 100;
        const isToday = i === today;
        const isHov   = hover === i;
        return (
          <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4,cursor:"pointer",height:"100%" }}>
            {isHov && (
              <div style={{ background:C.text,color:"#fff",fontSize:10,fontWeight:700,padding:"3px 7px",borderRadius:6,whiteSpace:"nowrap" as const,marginBottom:2 }}>
                {fmt(v)}
              </div>
            )}
            <div style={{
              width:"100%", height:`${pct}%`, minHeight:6, borderRadius:"6px 6px 0 0",
              background: isToday
                ? `linear-gradient(180deg,${C.orange},#E08A00)`
                : isHov ? "linear-gradient(180deg,#93C5FD,#3B82F6)"
                : "linear-gradient(180deg,#DBEAFE,#BFDBFE)",
              boxShadow: isToday ? `0 0 14px ${C.orange}44` : "none",
              transition:"all 0.15s", marginTop:"auto",
            }}/>
            <span style={{ fontSize:10,color:isToday?C.orange:C.muted,fontWeight:isToday?700:500 }}>{WEEK_LABELS[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const { user, hasAccess } = useAuth();
  const [now] = useState(new Date());

  useEffect(() => { if (!user) navigate("/login"); }, [user, navigate]);
  if (!user) return null;

  const isADM   = user.profile === "ADM";
  const dateStr = now.toLocaleDateString("pt-BR", { weekday:"long", day:"2-digit", month:"long" });
  const userPermissions = PERMISSIONS[user.profile];

  return (
    <div style={{ padding:"24px 28px", background:C.bg, minHeight:"100%" }}>

      {/* ── Hero Banner ── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,#2563EB 100%)`,
        borderRadius:18, padding:"24px 28px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        marginBottom:22, gap:16, flexWrap:"wrap" as const,
        boxShadow:`0 8px 32px ${C.blue}33`, position:"relative", overflow:"hidden",
      }}>
        <div style={{ position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none" }}/>

        <div>
          <h2 style={{ fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px" }}>
            Bem-vindo, <span style={{ color:"#FDE68A" }}>{user.name}</span>
          </h2>
          <div style={{ display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const }}>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff" }}>
              <div style={{ width:6,height:6,borderRadius:"50%",background:"#4ADE80" }}/> {user.profile} Online
            </span>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD" }}>
              <Clock size={12}/> {dateStr}
            </span>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD",fontFamily:"monospace",letterSpacing:"0.04em" }}>
              <Zap size={12}/> <LiveClock/>
            </span>
          </div>
        </div>

        <div style={{ display:"flex",gap:10,flexWrap:"wrap" as const }}>
          {hasAccess("vendas") && (
            <button style={{ display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s" }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(-1px)")}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(0)")}>
              <Plus size={15}/> Nova Venda
            </button>
          )}
          {hasAccess("relatorios") && (
            <button
              onClick={() => navigate("/relatorios")}
              style={{ display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
              <BarChart2 size={15}/> Relatórios
            </button>
          )}
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22 }}>
        {isADM && <KpiCard label="Faturamento do Mês"    value="R$ 18.740" Icon={Wallet}       accent={C.orange} trend={12.4} trendNote="vs mês anterior"   />}
        <KpiCard           label="Vendas Realizadas"     value="147"       Icon={ShoppingCart}  accent={C.blue}   trend={8.2}  trendNote="vs semana passada" />
        {hasAccess("estoque") && <KpiCard label="Itens em Estoque" value="832" Icon={Boxes}    accent="#10B981"  trend={-3.0} trendNote="3 itens críticos"  />}
        {isADM && <KpiCard label="Clientes Cadastrados"  value="318"       Icon={Users}         accent="#8B5CF6"  trend={5.0}  trendNote="5 novos este mês"  />}
      </div>

      {/* ── Gráfico + Estoque Crítico ── */}
      <div style={{ display:"grid",gridTemplateColumns:hasAccess("estoque")?"1fr 300px":"1fr",gap:14,marginBottom:14 }} className="dash-charts">

        <div style={{ background:C.card,borderRadius:16,padding:"22px 24px",border:`1px solid ${C.border}`,display:"flex",flexDirection:"column",gap:16 }}>
          <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap" as const,gap:8 }}>
            <div>
              <p style={{ fontSize:15,fontWeight:700,color:C.text,margin:"0 0 2px" }}>Vendas — Últimos 7 Dias</p>
              <p style={{ fontSize:12,color:C.sub,margin:0 }}>Comparativo diário de receita</p>
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted }}><span style={{ width:8,height:8,borderRadius:2,background:"#BFDBFE",display:"inline-block" }}/> Normal</span>
              <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted }}><span style={{ width:8,height:8,borderRadius:2,background:C.orange,display:"inline-block" }}/> Melhor dia</span>
              <button style={{ display:"flex",alignItems:"center",gap:4,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:8,padding:"5px 10px",cursor:"pointer",fontSize:11,color:C.sub,fontFamily:"inherit" }}>
                <RefreshCw size={11}/> Atualizar
              </button>
            </div>
          </div>
          <div style={{ flex:1,minHeight:110 }}><WeekChart/></div>
        </div>

        {hasAccess("estoque") && (
          <div style={{ background:C.card,borderRadius:16,padding:"22px",border:`1px solid ${C.border}`,display:"flex",flexDirection:"column" }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
              <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                <div style={{ width:28,height:28,borderRadius:8,background:"#FFFBEB",display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <AlertTriangle size={14} color="#F59E0B"/>
                </div>
                <p style={{ fontSize:14,fontWeight:700,color:C.text,margin:0 }}>Estoque Crítico</p>
              </div>
              <button onClick={() => navigate("/estoque")} style={{ fontSize:12,color:C.blue,fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>Repor →</button>
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:12,flex:1 }}>
              {STOCK_ALERTS.map(s => {
                const pct   = (s.stock / s.min) * 100;
                const color = pct < 40 ? "#EF4444" : pct < 60 ? "#F59E0B" : "#10B981";
                const bg    = pct < 40 ? "#FEF2F2" : pct < 60 ? "#FFFBEB" : "#F0FDF4";
                return (
                  <div key={s.name} style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <div style={{ width:32,height:32,borderRadius:9,background:bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0 }}>{s.emoji}</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <p style={{ fontSize:12,fontWeight:600,color:C.text,margin:"0 0 4px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const }}>{s.name}</p>
                      <div style={{ height:4,borderRadius:4,background:"#F1F5F9",overflow:"hidden" }}>
                        <div style={{ height:"100%",width:`${pct}%`,background:color,borderRadius:4,transition:"width 0.5s" }}/>
                      </div>
                    </div>
                    <span style={{ fontSize:14,fontWeight:900,color,flexShrink:0,minWidth:20,textAlign:"right" as const }}>{s.stock}</span>
                  </div>
                );
              })}
            </div>
            <button onClick={() => navigate("/estoque")}
              style={{ width:"100%",marginTop:18,background:`linear-gradient(135deg,${C.blue},#2563EB)`,color:"#fff",border:"none",borderRadius:10,padding:"11px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blue}33`,transition:"transform 0.15s" }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(-1px)")}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(0)")}>
              Ver Inventário Completo
            </button>
          </div>
        )}
      </div>

      {/* ── Últimas Vendas + Atividade Recente ── */}
      <div style={{ display:"grid",gridTemplateColumns:isADM?"1fr 1fr":"1fr",gap:14,marginBottom:14 }} className="dash-bottom">

        {hasAccess("vendas") && (
          <div style={{ background:C.card,borderRadius:16,padding:"22px",border:`1px solid ${C.border}` }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
              <div>
                <p style={{ fontSize:14,fontWeight:700,color:C.text,margin:"0 0 2px" }}>Últimas Vendas</p>
                <p style={{ fontSize:11,color:C.muted,margin:0 }}>Transações mais recentes</p>
              </div>
              <button style={{ fontSize:12,color:C.blue,fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>Ver todas →</button>
            </div>
            {TOP_SALES.slice(0, 4).map(s => {
              const dot = s.status === "Concluída" ? "#16A34A" : s.status === "Pendente" ? "#F59E0B" : "#EF4444";
              return (
                <div key={s.id} style={{ display:"flex",alignItems:"center",gap:12,padding:"11px 0",borderBottom:`1px solid ${C.bg}` }}>
                  <div style={{ width:36,height:36,borderRadius:10,background:"#F8FAFC",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <ShoppingCart size={14} color={C.sub}/>
                  </div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <p style={{ fontSize:13,fontWeight:600,color:C.text,margin:"0 0 2px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const }}>{s.product}</p>
                    <p style={{ fontSize:11,color:C.muted,margin:0 }}>{s.client} · {s.time}</p>
                  </div>
                  <div style={{ textAlign:"right" as const,flexShrink:0 }}>
                    <p style={{ fontSize:13,fontWeight:800,color:C.text,margin:"0 0 2px" }}>{fmt(s.value)}</p>
                    <p style={{ fontSize:10,color:C.muted,margin:0 }}>{s.method}</p>
                  </div>
                  <div style={{ width:7,height:7,borderRadius:"50%",background:dot,flexShrink:0 }}/>
                </div>
              );
            })}
          </div>
        )}

        {isADM && (
          <div style={{ background:C.card,borderRadius:16,padding:"22px",border:`1px solid ${C.border}` }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
              <div>
                <p style={{ fontSize:14,fontWeight:700,color:C.text,margin:"0 0 2px" }}>Atividade Recente</p>
                <p style={{ fontSize:11,color:C.muted,margin:0 }}>Últimas ações do sistema</p>
              </div>
              <button style={{ fontSize:12,color:C.blue,fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>Ver log →</button>
            </div>
            {FEED.map((a, i) => (
              <div key={i} style={{ display:"flex",alignItems:"flex-start",gap:12,padding:"10px 0",borderBottom:i < FEED.length - 1 ? `1px solid ${C.bg}` : "none" }}>
                <div style={{ width:7,height:7,borderRadius:"50%",background:a.color,flexShrink:0,marginTop:5 }}/>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13,fontWeight:600,color:C.text,margin:"0 0 1px" }}>{a.title}</p>
                  <p style={{ fontSize:11,color:C.muted,margin:0 }}>{a.sub}</p>
                </div>
                <span style={{ fontSize:11,color:C.muted,flexShrink:0 }}>{a.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Tabela de Transações ── */}
      {(isADM || hasAccess("vendas")) && (
        <div style={{ background:C.card,borderRadius:16,padding:"22px 24px",border:`1px solid ${C.border}` }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18,gap:12,flexWrap:"wrap" as const }}>
            <div>
              <p style={{ fontSize:15,fontWeight:700,color:C.text,margin:"0 0 2px" }}>Transações Recentes</p>
              <p style={{ fontSize:12,color:C.sub,margin:0 }}>Todas as movimentações do dia</p>
            </div>
            <div style={{ display:"flex",gap:8 }}>
              <button style={{ display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:9,padding:"8px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit",fontWeight:500 }}>
                <Filter size={13}/> Filtrar
              </button>
              {isADM && (
                <button style={{ display:"flex",alignItems:"center",gap:6,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:9,padding:"8px 14px",cursor:"pointer",fontSize:12,color:C.blue,fontFamily:"inherit",fontWeight:600 }}>
                  <Download size={13}/> Exportar
                </button>
              )}
            </div>
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:580 }}>
              <thead>
                <tr style={{ background:"#F8FAFC" }}>
                  {["ID","Produto","Cliente","Valor","Pagamento","Hora","Status"].map(h => (
                    <th key={h} style={{ textAlign:"left" as const,fontSize:11,fontWeight:700,color:C.sub,padding:"10px 14px",letterSpacing:"0.06em",whiteSpace:"nowrap" as const,borderBottom:`1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOP_SALES.map(s => {
                  const sc = s.status === "Concluída" ? "#16A34A" : s.status === "Pendente" ? "#D97706" : "#DC2626";
                  const sb = s.status === "Concluída" ? "#F0FDF4" : s.status === "Pendente" ? "#FFFBEB" : "#FEF2F2";
                  return (
                    <tr key={s.id} style={{ borderBottom:`1px solid #F8FAFC`,cursor:"default" }}
                      onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F8FAFC")}
                      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                      <td style={{ padding:"13px 14px",fontSize:13,color:C.blue,fontWeight:700 }}>{s.id}</td>
                      <td style={{ padding:"13px 14px",fontSize:13,color:C.text,fontWeight:500 }}>{s.product}</td>
                      <td style={{ padding:"13px 14px",fontSize:13,color:C.sub }}>{s.client}</td>
                      <td style={{ padding:"13px 14px",fontSize:13,color:C.text,fontWeight:800 }}>{fmt(s.value)}</td>
                      <td style={{ padding:"13px 14px",fontSize:12,color:C.sub }}>{s.method}</td>
                      <td style={{ padding:"13px 14px",fontSize:11,color:C.muted }}>{s.time}</td>
                      <td style={{ padding:"13px 14px" }}>
                        <span style={{ fontSize:11,fontWeight:700,color:sc,background:sb,borderRadius:6,padding:"3px 10px",display:"inline-flex",alignItems:"center",gap:4,whiteSpace:"nowrap" as const }}>
                          {s.status === "Concluída" ? <CheckCircle2 size={10}/> : <Circle size={10}/>} {s.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Card para Funcionário sem acesso a vendas ── */}
      {!hasAccess("vendas") && !isADM && (
        <div style={{ background:C.card,borderRadius:16,padding:"32px 28px",border:`1px solid ${C.border}`,textAlign:"center" as const }}>
          <div style={{ fontSize:48,marginBottom:16 }}>📦</div>
          <p style={{ fontSize:18,fontWeight:800,color:C.text,margin:"0 0 8px" }}>Área do Funcionário</p>
          <p style={{ fontSize:14,color:C.sub,margin:"0 0 20px",lineHeight:1.6 }}>
            Acesse o <strong>Estoque</strong> e <strong>Produtos</strong> pelo menu lateral.
          </p>
          <button onClick={() => navigate("/estoque")}
            style={{ background:`linear-gradient(135deg,${C.blue},#2563EB)`,color:"#fff",border:"none",borderRadius:12,padding:"12px 28px",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blue}33` }}>
            Ir para Estoque →
          </button>
        </div>
      )}

      <style>{`
        @media(max-width:960px){
          .dash-charts { grid-template-columns:1fr !important }
          .dash-bottom { grid-template-columns:1fr !important }
        }
        @media(max-width:520px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr 1fr !important}
        }
      `}</style>
    </div>
  );
}