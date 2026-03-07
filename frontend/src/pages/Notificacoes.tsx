// src/pages/Notificacoes.tsx
import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Bell, BellOff, Check, CheckCheck, Trash2, Filter,
  ShoppingCart, Package, Users, Edit3, Plus, Minus,
  AlertTriangle, Info, TrendingUp, Eye, Clock,
  RefreshCw, Search, ChevronDown, X, Star,
  Shield, Zap, ArrowRight, MoreVertical,
  DollarSign, UserPlus, LogIn, LogOut, Settings,
  FileText, BarChart2, Tag, Archive, Send,
  ThumbsUp, ThumbsDown, Circle,
} from "lucide-react";

// ─── Design System ──────────────────────────────────────────────────────────
const C = {
  bg:"#B8C4D4", card:"#ffffff", border:"#E8EDF4",
  blue:"#1B3A8A", blueM:"#2563EB", orange:"#F5A623",
  text:"#0F172A", sub:"#64748B", muted:"#94A3B8",
  success:"#10B981", danger:"#EF4444", surface:"#F8FAFC",
  amber:"#F59E0B", purple:"#8B5CF6",
};

// ─── Types ────────────────────────────────────────────────────────────────
type NotifType =
  | "venda_pendente" | "venda_autorizada" | "venda_recusada"
  | "produto_adicionado" | "produto_editado" | "produto_removido"
  | "estoque_baixo" | "estoque_atualizado"
  | "cliente_adicionado" | "cliente_editado"
  | "usuario_acesso" | "usuario_login" | "usuario_logout"
  | "sistema" | "alerta";

type NotifPriority = "alta" | "media" | "baixa";
type NotifStatus   = "nao_lida" | "lida" | "arquivada";
type UserRole      = "ADM" | "funcionario";

interface Notif {
  id: number;
  tipo: NotifType;
  titulo: string;
  descricao: string;
  detalhe?: string;
  prioridade: NotifPriority;
  status: NotifStatus;
  criadaEm: string; // ISO string
  remetente?: string;
  valor?: number;
  acaoLabel?: string;
  acaoHref?: string;
  requerAprovacao?: boolean;
  aprovado?: boolean | null; // null = pendente
}

// ─── Mocks ────────────────────────────────────────────────────────────────
const NOTIFS_ADM: Notif[] = [
  {
    id:1, tipo:"venda_pendente",
    titulo:"Venda aguardando autorização",
    descricao:"Carlos Vendedor registrou uma venda de R$ 1.240,00 para o cliente João Silva.",
    detalhe:"3 itens · Antena Parabólica, Receptor HD, Cabo HDMI · Pagamento: Cartão Crédito",
    prioridade:"alta", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*4).toISOString(),
    remetente:"Carlos Vendedor", valor:1240,
    acaoLabel:"Revisar venda", requerAprovacao:true, aprovado:null,
  },
  {
    id:2, tipo:"produto_adicionado",
    titulo:"Novo produto cadastrado",
    descricao:"Ana Estoque adicionou o produto 'Receptor IPTV 8K Ultra' ao catálogo.",
    detalhe:"Código: REC-8K-001 · Categoria: Receptores · Estoque inicial: 15 un.",
    prioridade:"media", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*18).toISOString(),
    remetente:"Ana Estoque",
    acaoLabel:"Ver produto",
  },
  {
    id:3, tipo:"estoque_baixo",
    titulo:"Estoque crítico detectado",
    descricao:"O produto 'LNB Universal Duplo' atingiu estoque mínimo (2 unidades restantes).",
    detalhe:"Estoque atual: 2 · Mínimo configurado: 5 · Última entrada: 14/02/2026",
    prioridade:"alta", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*35).toISOString(),
    acaoLabel:"Ver estoque",
  },
  {
    id:4, tipo:"usuario_login",
    titulo:"Acesso ao sistema registrado",
    descricao:"Carlos Vendedor realizou login no sistema.",
    detalhe:"IP: 192.168.1.45 · Dispositivo: Windows Chrome · Localização: Santo Antônio de Lisboa",
    prioridade:"baixa", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*62).toISOString(),
    remetente:"Carlos Vendedor",
  },
  {
    id:5, tipo:"produto_editado",
    titulo:"Produto editado",
    descricao:"Ana Estoque alterou o preço do 'Cabo Coaxial RG6 (metro)' de R$ 3,90 para R$ 4,50.",
    detalhe:"Campo alterado: Preço de venda · Variação: +15,38%",
    prioridade:"media", status:"lida",
    criadaEm: new Date(Date.now() - 1000*60*60*3).toISOString(),
    remetente:"Ana Estoque",
    acaoLabel:"Ver produto",
  },
  {
    id:6, tipo:"venda_pendente",
    titulo:"Venda aguardando autorização",
    descricao:"Maria Vendas registrou uma venda de R$ 380,00 para cliente não cadastrado.",
    detalhe:"2 itens · Suporte TV, Conector F · Pagamento: Dinheiro",
    prioridade:"alta", status:"lida",
    criadaEm: new Date(Date.now() - 1000*60*60*5).toISOString(),
    remetente:"Maria Vendas", valor:380,
    acaoLabel:"Revisar venda", requerAprovacao:true, aprovado:null,
  },
  {
    id:7, tipo:"cliente_adicionado",
    titulo:"Novo cliente cadastrado",
    descricao:"Carlos Vendedor adicionou o cliente 'Empresa XYZ Ltda' ao sistema.",
    detalhe:"CNPJ: 98.765.432/0001-10 · Contato: (86) 98888-7777",
    prioridade:"baixa", status:"lida",
    criadaEm: new Date(Date.now() - 1000*60*60*8).toISOString(),
    remetente:"Carlos Vendedor",
    acaoLabel:"Ver cliente",
  },
  {
    id:8, tipo:"venda_autorizada",
    titulo:"Venda autorizada com sucesso",
    descricao:"A venda PDV-0144 de R$ 760,00 foi autorizada e registrada.",
    detalhe:"Funcionário: Carlos Vendedor · Cliente: Maria Costa · Método: PIX",
    prioridade:"media", status:"arquivada",
    criadaEm: new Date(Date.now() - 1000*60*60*24).toISOString(),
    valor:760, aprovado:true,
  },
  {
    id:9, tipo:"usuario_logout",
    titulo:"Logout registrado",
    descricao:"Ana Estoque encerrou a sessão no sistema.",
    detalhe:"Sessão durou 4h 22min · Ações realizadas: 12",
    prioridade:"baixa", status:"arquivada",
    criadaEm: new Date(Date.now() - 1000*60*60*26).toISOString(),
    remetente:"Ana Estoque",
  },
  {
    id:10, tipo:"sistema",
    titulo:"Backup automático realizado",
    descricao:"O backup diário do sistema foi concluído com sucesso.",
    detalhe:"Tamanho: 24,3 MB · Destino: Nuvem · Próximo backup: amanhã às 02:00",
    prioridade:"baixa", status:"arquivada",
    criadaEm: new Date(Date.now() - 1000*60*60*30).toISOString(),
  },
];

const NOTIFS_FUNC: Notif[] = [
  {
    id:101, tipo:"venda_autorizada",
    titulo:"Venda autorizada! ✅",
    descricao:"Sua venda PDV-0147 de R$ 1.240,00 foi autorizada pelo Administrador.",
    detalhe:"Cliente: João Silva · 3 itens · Cartão Crédito · Pode emitir comprovante.",
    prioridade:"alta", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*2).toISOString(),
    valor:1240, aprovado:true,
    acaoLabel:"Ver comprovante",
  },
  {
    id:102, tipo:"venda_recusada",
    titulo:"Venda recusada pelo ADM",
    descricao:"A venda PDV-0146 de R$ 380,00 foi recusada. Motivo: dados do cliente incompletos.",
    detalhe:"Ação necessária: Completar cadastro do cliente e reenviar para aprovação.",
    prioridade:"alta", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*45).toISOString(),
    valor:380, aprovado:false,
    acaoLabel:"Reenviar venda",
  },
  {
    id:103, tipo:"estoque_baixo",
    titulo:"Atenção: produto com estoque baixo",
    descricao:"O produto 'LNB Universal Duplo' está com apenas 2 unidades disponíveis.",
    detalhe:"Evite realizar vendas deste item sem verificar disponibilidade.",
    prioridade:"media", status:"nao_lida",
    criadaEm: new Date(Date.now() - 1000*60*60*2).toISOString(),
    acaoLabel:"Ver estoque",
  },
  {
    id:104, tipo:"sistema",
    titulo:"Sua senha foi alterada",
    descricao:"A senha da sua conta foi alterada pelo Administrador do sistema.",
    detalhe:"Se não reconhece essa alteração, contate o administrador imediatamente.",
    prioridade:"alta", status:"lida",
    criadaEm: new Date(Date.now() - 1000*60*60*6).toISOString(),
  },
  {
    id:105, tipo:"venda_autorizada",
    titulo:"Venda autorizada",
    descricao:"Sua venda PDV-0145 de R$ 760,00 foi autorizada.",
    detalhe:"Cliente: Maria Costa · PIX confirmado.",
    prioridade:"media", status:"lida",
    criadaEm: new Date(Date.now() - 1000*60*60*24).toISOString(),
    valor:760, aprovado:true,
  },
  {
    id:106, tipo:"sistema",
    titulo:"Bem-vindo ao turno",
    descricao:"Bom dia! Você tem 2 vendas pendentes de ontem aguardando reenvio.",
    detalhe:"Acesse Vendas para verificar o status de cada pedido.",
    prioridade:"baixa", status:"arquivada",
    criadaEm: new Date(Date.now() - 1000*60*60*32).toISOString(),
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "agora mesmo";
  if (m < 60) return `${m}min atrás`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h atrás`;
  const d = Math.floor(h / 24);
  return d === 1 ? "ontem" : `${d} dias atrás`;
}

const TIPO_META: Record<NotifType, { icon: React.ReactNode; color: string; bg: string; label: string }> = {
  venda_pendente:    { icon:<ShoppingCart size={16}/>, color:"#D97706", bg:"#FEF3C7", label:"Venda Pendente" },
  venda_autorizada:  { icon:<ThumbsUp     size={16}/>, color:C.success, bg:"#D1FAE5", label:"Venda Autorizada" },
  venda_recusada:    { icon:<ThumbsDown   size={16}/>, color:C.danger,  bg:"#FEE2E2", label:"Venda Recusada" },
  produto_adicionado:{ icon:<Plus         size={16}/>, color:C.success, bg:"#D1FAE5", label:"Produto Adicionado" },
  produto_editado:   { icon:<Edit3        size={16}/>, color:C.blueM,   bg:"#DBEAFE", label:"Produto Editado" },
  produto_removido:  { icon:<Minus        size={16}/>, color:C.danger,  bg:"#FEE2E2", label:"Produto Removido" },
  estoque_baixo:     { icon:<AlertTriangle size={16}/>,color:"#D97706", bg:"#FEF3C7", label:"Estoque Baixo" },
  estoque_atualizado:{ icon:<Package      size={16}/>, color:C.blueM,   bg:"#DBEAFE", label:"Estoque Atualizado" },
  cliente_adicionado:{ icon:<UserPlus     size={16}/>, color:C.purple,  bg:"#EDE9FE", label:"Cliente Adicionado" },
  cliente_editado:   { icon:<Edit3        size={16}/>, color:C.purple,  bg:"#EDE9FE", label:"Cliente Editado" },
  usuario_acesso:    { icon:<Shield       size={16}/>, color:C.blue,    bg:"#DBEAFE", label:"Acesso do Usuário" },
  usuario_login:     { icon:<LogIn        size={16}/>, color:C.success, bg:"#D1FAE5", label:"Login" },
  usuario_logout:    { icon:<LogOut       size={16}/>, color:C.muted,   bg:"#F1F5F9", label:"Logout" },
  sistema:           { icon:<Settings     size={16}/>, color:C.sub,     bg:"#F1F5F9", label:"Sistema" },
  alerta:            { icon:<Zap          size={16}/>, color:C.danger,  bg:"#FEE2E2", label:"Alerta" },
};

const PRIORIDADE_META: Record<NotifPriority, { label: string; color: string; dot: string }> = {
  alta:  { label:"Alta",  color:C.danger,  dot:"#EF4444" },
  media: { label:"Média", color:"#D97706", dot:"#F59E0B" },
  baixa: { label:"Baixa", color:C.sub,     dot:C.muted },
};

// ─── Component ────────────────────────────────────────────────────────────
export default function Notificacoes() {
  const { user } = useAuth();
  const role: UserRole = (user?.profile === "ADM") ? "ADM" : "funcionario";
  const rawNotifs = role === "ADM" ? NOTIFS_ADM : NOTIFS_FUNC;

  const [notifs, setNotifs] = useState<Notif[]>(rawNotifs);
  const [filtroStatus, setFiltroStatus] = useState<"todas"|"nao_lida"|"lida"|"arquivada">("todas");
  const [filtroPrioridade, setFiltroPrioridade] = useState<"todas"|NotifPriority>("todas");
  const [filtroTipo, setFiltroTipo] = useState<"todos"|string>("todos");
  const [busca, setBusca] = useState("");
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set());
  const [expandida, setExpandida] = useState<number | null>(null);
  const [modalVenda, setModalVenda] = useState<Notif | null>(null);
  const [menuAberto, setMenuAberto] = useState<number | null>(null);

  // KPIs
  const naoLidas    = notifs.filter(n => n.status === "nao_lida").length;
  const pendentes   = notifs.filter(n => n.requerAprovacao && n.aprovado === null).length;
  const alta        = notifs.filter(n => n.prioridade === "alta" && n.status !== "arquivada").length;
  const hoje        = notifs.filter(n => {
    const d = new Date(n.criadaEm);
    const now = new Date();
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth();
  }).length;

  // Filtro
  const filtered = useMemo(() => {
    return notifs.filter(n => {
      if (filtroStatus !== "todas" && n.status !== filtroStatus) return false;
      if (filtroPrioridade !== "todas" && n.prioridade !== filtroPrioridade) return false;
      if (filtroTipo !== "todos" && n.tipo !== filtroTipo) return false;
      if (busca) {
        const b = busca.toLowerCase();
        if (!n.titulo.toLowerCase().includes(b) && !n.descricao.toLowerCase().includes(b)) return false;
      }
      return true;
    });
  }, [notifs, filtroStatus, filtroPrioridade, filtroTipo, busca]);

  // Ações
  const marcarLida = (id: number) =>
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, status: "lida" } : n));

  const marcarTodasLidas = () =>
    setNotifs(prev => prev.map(n => n.status === "nao_lida" ? { ...n, status: "lida" } : n));

  const arquivar = (id: number) =>
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, status: "arquivada" } : n));

  const remover = (id: number) =>
    setNotifs(prev => prev.filter(n => n.id !== id));

  const aprovar = (id: number) => {
    setNotifs(prev => prev.map(n =>
      n.id === id ? { ...n, aprovado: true, status: "lida",
        tipo: "venda_autorizada" as NotifType,
        titulo: "Venda autorizada",
      } : n
    ));
    setModalVenda(null);
  };

  const recusar = (id: number) => {
    setNotifs(prev => prev.map(n =>
      n.id === id ? { ...n, aprovado: false, status: "lida",
        tipo: "venda_recusada" as NotifType,
        titulo: "Venda recusada",
      } : n
    ));
    setModalVenda(null);
  };

  const toggleSel = (id: number) => {
    setSelecionadas(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const acaoBulk = (acao: "lida" | "arquivada" | "deletar") => {
    if (acao === "deletar") {
      setNotifs(prev => prev.filter(n => !selecionadas.has(n.id)));
    } else {
      setNotifs(prev => prev.map(n =>
        selecionadas.has(n.id) ? { ...n, status: acao } : n
      ));
    }
    setSelecionadas(new Set());
  };

  // ── Render ───────────────────────────────────────────────────────────────
  const kpiCards = role === "ADM"
    ? [
        { label:"Não lidas", value: naoLidas, icon:<Bell size={22}/>, color:C.blueM, bg:"#DBEAFE", trend:"+3", trendUp:false, sub:"desde ontem" },
        { label:"Pendentes de aprovação", value: pendentes, icon:<ShoppingCart size={22}/>, color:"#D97706", bg:"#FEF3C7", trend:"2 vendas", trendUp:false, sub:"aguardando você" },
        { label:"Prioridade alta", value: alta, icon:<AlertTriangle size={22}/>, color:C.danger, bg:"#FEE2E2", trend:"crítico", trendUp:false, sub:"requer atenção" },
        { label:"Hoje", value: hoje, icon:<Clock size={22}/>, color:C.success, bg:"#D1FAE5", trend:"+5%", trendUp:true, sub:"notificações novas" },
      ]
    : [
        { label:"Não lidas", value: naoLidas, icon:<Bell size={22}/>, color:C.blueM, bg:"#DBEAFE", trend:"novas", trendUp:false, sub:"para você" },
        { label:"Vendas autorizadas", value: notifs.filter(n=>n.aprovado===true).length, icon:<ThumbsUp size={22}/>, color:C.success, bg:"#D1FAE5", trend:"+1", trendUp:true, sub:"este turno" },
        { label:"Aguardando ADM", value: notifs.filter(n=>n.tipo==="venda_pendente").length, icon:<Clock size={22}/>, color:"#D97706", bg:"#FEF3C7", trend:"pendente", trendUp:false, sub:"em análise" },
        { label:"Alertas", value: notifs.filter(n=>n.prioridade==="alta").length, icon:<AlertTriangle size={22}/>, color:C.danger, bg:"#FEE2E2", trend:"atenção", trendUp:false, sub:"requer ação" },
      ];

  return (
    <div style={{ minHeight:"100vh", background:C.bg, padding:"28px 32px", fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue},#1E40AF,${C.blueM})`,
        borderRadius:20, padding:"32px 36px", marginBottom:28,
        position:"relative", overflow:"hidden",
        boxShadow:"0 8px 32px rgba(27,58,138,0.35)",
      }}>
        {/* Orbs decorativos */}
        {[
          { w:220, h:220, top:-60, right:80,  op:0.12 },
          { w:160, h:160, top:20,  right:280, op:0.08 },
          { w:100, h:100, top:-20, right:0,   op:0.10 },
        ].map((o,i) => (
          <div key={i} style={{
            position:"absolute", width:o.w, height:o.h,
            top:o.top, right:o.right,
            background:"white", borderRadius:"50%", opacity:o.op,
            pointerEvents:"none",
          }}/>
        ))}

        <div style={{ position:"relative", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <h1 style={{ margin:0, fontSize:28, fontWeight:800, color:"white", letterSpacing:-0.5 }}>
              Central de{" "}
              <span style={{ color:C.orange }}>Notificações</span>
            </h1>
            <div style={{ display:"flex", gap:16, marginTop:10, flexWrap:"wrap" }}>
              <span style={{ background:"rgba(255,255,255,0.18)", color:"white", borderRadius:20, padding:"4px 14px", fontSize:13, display:"flex", alignItems:"center", gap:6 }}>
                <Circle size={8} fill={naoLidas > 0 ? C.orange : "#10B981"} color="transparent"/>
                {naoLidas > 0 ? `${naoLidas} não lidas` : "Tudo em dia"}
              </span>
              {role === "ADM" && pendentes > 0 && (
                <span style={{ background:"rgba(245,166,35,0.25)", color:C.orange, borderRadius:20, padding:"4px 14px", fontSize:13, fontWeight:700, border:"1px solid rgba(245,166,35,0.4)" }}>
                  ⚡ {pendentes} venda{pendentes>1?"s":""} aguardando aprovação
                </span>
              )}
              <span style={{ background:"rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.8)", borderRadius:20, padding:"4px 14px", fontSize:13 }}>
                {role === "ADM" ? "Visão Administrador" : "Visão Funcionário"}
              </span>
            </div>
          </div>

          <div style={{ display:"flex", gap:10 }}>
            {naoLidas > 0 && (
              <button onClick={marcarTodasLidas} style={{
                background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.3)",
                color:"white", borderRadius:12, padding:"10px 18px", cursor:"pointer",
                fontSize:14, fontWeight:600, display:"flex", alignItems:"center", gap:8,
                transition:"all .2s",
              }}
                onMouseEnter={e=>(e.currentTarget.style.background="rgba(255,255,255,0.25)")}
                onMouseLeave={e=>(e.currentTarget.style.background="rgba(255,255,255,0.15)")}
              >
                <CheckCheck size={16}/> Marcar todas lidas
              </button>
            )}
            <button onClick={() => setNotifs(role==="ADM"?NOTIFS_ADM:NOTIFS_FUNC)} style={{
              background:C.orange, border:"none",
              color:"white", borderRadius:12, padding:"10px 20px", cursor:"pointer",
              fontSize:14, fontWeight:700, display:"flex", alignItems:"center", gap:8,
              boxShadow:"0 4px 16px rgba(245,166,35,0.4)", transition:"all .2s",
            }}
              onMouseEnter={e=>(e.currentTarget.style.transform="translateY(-1px)")}
              onMouseLeave={e=>(e.currentTarget.style.transform="translateY(0)")}
            >
              <RefreshCw size={16}/> Atualizar
            </button>
          </div>
        </div>
      </div>

      {/* ── KPI CARDS ─────────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {kpiCards.map((k, i) => (
          <div key={i} style={{
            background:C.card, borderRadius:16, padding:"22px 20px",
            border:`1px solid ${C.border}`,
            boxShadow:"0 1px 8px rgba(15,23,42,0.06)",
            position:"relative", overflow:"hidden",
            transition:"box-shadow .2s, transform .2s",
          }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = `0 8px 24px ${k.color}22`;
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = "0 1px 8px rgba(15,23,42,0.06)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            {/* Top bar */}
            <div style={{ position:"absolute", top:0, left:0, right:0, height:3,
              background:`linear-gradient(90deg,${k.color},${k.color}88)` }}/>

            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <div style={{ background:k.bg, borderRadius:12, padding:10 }}>
                <span style={{ color:k.color }}>{k.icon}</span>
              </div>
              <span style={{
                background: k.trendUp ? "#D1FAE5" : (k.value > 0 ? "#FEE2E2" : "#F1F5F9"),
                color: k.trendUp ? "#059669" : (k.value > 0 ? C.danger : C.muted),
                fontSize:12, fontWeight:700, borderRadius:20, padding:"3px 10px",
                display:"flex", alignItems:"center", gap:4,
              }}>
                {k.trend}
              </span>
            </div>

            <div style={{ fontSize:32, fontWeight:800, color:k.color, lineHeight:1, marginBottom:4 }}>{k.value}</div>
            <div style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:2 }}>{k.label}</div>
            <div style={{ fontSize:12, color:C.muted }}>{k.sub}</div>

            <div style={{ marginTop:12, height:4, background:C.surface, borderRadius:4, overflow:"hidden" }}>
              <div style={{
                height:"100%", borderRadius:4,
                background:`linear-gradient(90deg,${k.color},${k.color}88)`,
                width:`${Math.min(100, k.value * 20)}%`,
                transition:"width .6s ease",
              }}/>
            </div>
          </div>
        ))}
      </div>

      {/* ── FILTROS ───────────────────────────────────────────────────── */}
      <div style={{
        background:C.card, borderRadius:16, padding:"16px 20px",
        border:`1px solid ${C.border}`, marginBottom:16,
        display:"flex", gap:12, alignItems:"center", flexWrap:"wrap",
        boxShadow:"0 1px 8px rgba(15,23,42,0.06)",
      }}>
        {/* Busca */}
        <div style={{ position:"relative", flex:1, minWidth:220 }}>
          <Search size={15} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:C.muted }}/>
          <input
            value={busca} onChange={e=>setBusca(e.target.value)}
            placeholder="Buscar notificações..."
            style={{
              width:"100%", padding:"9px 12px 9px 36px",
              border:`1px solid ${C.border}`, borderRadius:10,
              background:C.surface, color:C.text, fontSize:14,
              outline:"none", boxSizing:"border-box",
            }}
            onFocus={e=>{e.target.style.borderColor=C.blueM; e.target.style.boxShadow=`0 0 0 3px ${C.blueM}22`;}}
            onBlur={e=>{e.target.style.borderColor=C.border; e.target.style.boxShadow="none";}}
          />
        </div>

        {/* Status tabs */}
        <div style={{ display:"flex", gap:4, background:C.surface, borderRadius:10, padding:4 }}>
          {(["todas","nao_lida","lida","arquivada"] as const).map(s => (
            <button key={s} onClick={()=>setFiltroStatus(s)} style={{
              padding:"6px 14px", borderRadius:8, border:"none", cursor:"pointer",
              fontSize:13, fontWeight:filtroStatus===s ? 700 : 500,
              background: filtroStatus===s ? C.blueM : "transparent",
              color: filtroStatus===s ? "white" : C.sub,
              transition:"all .15s",
            }}>
              {s==="todas"?"Todas":s==="nao_lida"?"Não lidas":s==="lida"?"Lidas":"Arquivadas"}
              {s==="nao_lida" && naoLidas>0 && (
                <span style={{ marginLeft:6, background:"rgba(255,255,255,0.3)", borderRadius:20, padding:"1px 6px", fontSize:11 }}>
                  {naoLidas}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Prioridade */}
        <div style={{ display:"flex", gap:4 }}>
          {(["todas","alta","media","baixa"] as const).map(p => (
            <button key={p} onClick={()=>setFiltroPrioridade(p)} style={{
              padding:"6px 12px", borderRadius:8, border:`1px solid ${filtroPrioridade===p ? PRIORIDADE_META[p as NotifPriority]?.color ?? C.blueM : C.border}`,
              cursor:"pointer", fontSize:12, fontWeight:600,
              background: filtroPrioridade===p ? (PRIORIDADE_META[p as NotifPriority]?.color ?? C.blueM)+"18" : "transparent",
              color: filtroPrioridade===p ? (PRIORIDADE_META[p as NotifPriority]?.color ?? C.blueM) : C.sub,
              transition:"all .15s",
            }}>
              {p==="todas" ? "Todas prioridades" : p.charAt(0).toUpperCase()+p.slice(1)}
            </button>
          ))}
        </div>

        <div style={{ marginLeft:"auto", color:C.muted, fontSize:13, fontWeight:600, whiteSpace:"nowrap" }}>
          {filtered.length} notificação(ões)
        </div>
      </div>

      {/* ── BULK ACTIONS ──────────────────────────────────────────────── */}
      {selecionadas.size > 0 && (
        <div style={{
          background:`linear-gradient(135deg,${C.blue}18,${C.blueM}12)`,
          border:`1px solid ${C.blueM}44`,
          borderRadius:12, padding:"12px 20px", marginBottom:12,
          display:"flex", alignItems:"center", gap:12,
          boxShadow:`0 4px 16px ${C.blueM}18`,
        }}>
          <span style={{ color:C.blueM, fontWeight:700, fontSize:14 }}>
            {selecionadas.size} selecionada(s)
          </span>
          <button onClick={()=>acaoBulk("lida")} style={{ ...bulkBtn, background:C.success+"18", color:C.success, border:`1px solid ${C.success}44` }}>
            <Check size={13}/> Marcar lidas
          </button>
          <button onClick={()=>acaoBulk("arquivada")} style={{ ...bulkBtn, background:C.muted+"18", color:C.sub, border:`1px solid ${C.border}` }}>
            <Archive size={13}/> Arquivar
          </button>
          <button onClick={()=>acaoBulk("deletar")} style={{ ...bulkBtn, background:C.danger+"18", color:C.danger, border:`1px solid ${C.danger}44` }}>
            <Trash2 size={13}/> Remover
          </button>
          <button onClick={()=>setSelecionadas(new Set())} style={{ ...bulkBtn, marginLeft:"auto", background:"transparent", color:C.muted, border:"none" }}>
            <X size={13}/> Cancelar
          </button>
        </div>
      )}

      {/* ── LISTA ─────────────────────────────────────────────────────── */}
      <div style={{
        background:C.card, borderRadius:16,
        border:`1px solid ${C.border}`,
        boxShadow:"0 1px 8px rgba(15,23,42,0.06)",
        overflow:"hidden",
      }}>
        {filtered.length === 0 ? (
          <div style={{ padding:"64px 32px", textAlign:"center" }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🔔</div>
            <div style={{ fontSize:18, fontWeight:700, color:C.text, marginBottom:6 }}>Nenhuma notificação</div>
            <div style={{ fontSize:14, color:C.muted }}>Tudo em dia! Sem notificações com esses filtros.</div>
          </div>
        ) : (
          filtered.map((n, idx) => {
            const meta  = TIPO_META[n.tipo];
            const pMeta = PRIORIDADE_META[n.prioridade];
            const isExp = expandida === n.id;
            const isSel = selecionadas.has(n.id);
            const isPendente = n.requerAprovacao && n.aprovado === null;

            return (
              <div key={n.id} style={{
                borderBottom: idx < filtered.length - 1 ? `1px solid ${C.border}` : "none",
                background: isSel
                  ? `${C.blueM}08`
                  : n.status === "nao_lida"
                    ? `linear-gradient(90deg,${meta.color}08 0%,transparent 60%)`
                    : n.status === "arquivada" ? C.surface : "white",
                transition:"background .15s",
              }}>
                <div
                  style={{ padding:"16px 20px", display:"flex", alignItems:"flex-start", gap:14, cursor:"pointer" }}
                  onClick={() => {
                    setExpandida(isExp ? null : n.id);
                    if (n.status === "nao_lida") marcarLida(n.id);
                  }}
                  onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = "#F0F7FF"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                >
                  {/* Checkbox */}
                  <div
                    onClick={e => { e.stopPropagation(); toggleSel(n.id); }}
                    style={{
                      width:18, height:18, borderRadius:5, border:`2px solid ${isSel ? C.blueM : C.border}`,
                      background: isSel ? C.blueM : "white", display:"flex", alignItems:"center", justifyContent:"center",
                      flexShrink:0, marginTop:2, cursor:"pointer", transition:"all .15s",
                    }}
                  >
                    {isSel && <Check size={11} color="white"/>}
                  </div>

                  {/* Dot não-lida */}
                  <div style={{
                    width:8, height:8, borderRadius:"50%", flexShrink:0, marginTop:6,
                    background: n.status === "nao_lida" ? pMeta.dot : "transparent",
                    boxShadow: n.status === "nao_lida" ? `0 0 0 3px ${pMeta.dot}30` : "none",
                    transition:"all .3s",
                  }}/>

                  {/* Icon */}
                  <div style={{
                    width:42, height:42, borderRadius:12, background:meta.bg,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    flexShrink:0, color:meta.color,
                    border:`1px solid ${meta.color}22`,
                    opacity: n.status === "arquivada" ? 0.5 : 1,
                  }}>
                    {meta.icon}
                  </div>

                  {/* Conteúdo */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                      <span style={{
                        fontSize:14, fontWeight: n.status === "nao_lida" ? 700 : 600,
                        color: n.status === "arquivada" ? C.muted : C.text,
                      }}>
                        {n.titulo}
                      </span>

                      {/* Badge tipo */}
                      <span style={{
                        fontSize:11, fontWeight:700, borderRadius:20, padding:"2px 8px",
                        background:meta.bg, color:meta.color, border:`1px solid ${meta.color}33`,
                      }}>
                        {meta.label}
                      </span>

                      {/* Badge prioridade */}
                      {n.prioridade !== "baixa" && (
                        <span style={{
                          fontSize:11, fontWeight:700, borderRadius:20, padding:"2px 8px",
                          background: n.prioridade==="alta" ? "#FEE2E2" : "#FEF3C7",
                          color: pMeta.color,
                        }}>
                          {pMeta.label}
                        </span>
                      )}

                      {/* Badge aprovação */}
                      {isPendente && (
                        <span style={{
                          fontSize:11, fontWeight:700, borderRadius:20, padding:"2px 10px",
                          background:"#FEF3C7", color:"#D97706",
                          border:"1px solid #FDE68A",
                          animation:"pulse 2s infinite",
                        }}>
                          ⏳ Aguardando aprovação
                        </span>
                      )}
                      {n.aprovado === true && (
                        <span style={{ fontSize:11, fontWeight:700, borderRadius:20, padding:"2px 10px", background:"#D1FAE5", color:"#059669", border:"1px solid #A7F3D0" }}>
                          ✅ Autorizada
                        </span>
                      )}
                      {n.aprovado === false && (
                        <span style={{ fontSize:11, fontWeight:700, borderRadius:20, padding:"2px 10px", background:"#FEE2E2", color:C.danger, border:"1px solid #FECACA" }}>
                          ❌ Recusada
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize:13, color: n.status==="arquivada" ? C.muted : C.sub, marginBottom:4, lineHeight:1.5 }}>
                      {n.descricao}
                    </div>

                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      {n.remetente && (
                        <span style={{ fontSize:12, color:C.muted, display:"flex", alignItems:"center", gap:4 }}>
                          <Users size={12}/> {n.remetente}
                        </span>
                      )}
                      <span style={{ fontSize:12, color:C.muted, display:"flex", alignItems:"center", gap:4 }}>
                        <Clock size={12}/> {timeAgo(n.criadaEm)}
                      </span>
                      {n.valor && (
                        <span style={{ fontSize:12, fontWeight:700, color:C.success, display:"flex", alignItems:"center", gap:4 }}>
                          <DollarSign size={12}/> R$ {n.valor.toLocaleString("pt-BR",{minimumFractionDigits:2})}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Ações rápidas */}
                  <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }} onClick={e=>e.stopPropagation()}>
                    {isPendente && role === "ADM" && (
                      <>
                        <button onClick={()=>setModalVenda(n)} style={{
                          background:C.orange, border:"none", color:"white",
                          borderRadius:10, padding:"7px 14px", cursor:"pointer",
                          fontSize:12, fontWeight:700, display:"flex", alignItems:"center", gap:6,
                          boxShadow:"0 2px 8px rgba(245,166,35,0.4)",
                        }}>
                          <Eye size={13}/> Revisar
                        </button>
                      </>
                    )}

                    {n.acaoLabel && !isPendente && (
                      <button style={{
                        background:C.blueM+"18", border:`1px solid ${C.blueM}33`,
                        color:C.blueM, borderRadius:10, padding:"7px 12px",
                        cursor:"pointer", fontSize:12, fontWeight:600,
                        display:"flex", alignItems:"center", gap:5,
                      }}>
                        <ArrowRight size={13}/> {n.acaoLabel}
                      </button>
                    )}

                    {/* More menu */}
                    <div style={{ position:"relative" }}>
                      <button onClick={()=>setMenuAberto(menuAberto===n.id ? null : n.id)} style={{
                        background:"transparent", border:`1px solid ${C.border}`,
                        color:C.muted, borderRadius:8, padding:"6px 8px",
                        cursor:"pointer", display:"flex", alignItems:"center",
                      }}>
                        <MoreVertical size={14}/>
                      </button>
                      {menuAberto === n.id && (
                        <div style={{
                          position:"absolute", right:0, top:"calc(100% + 4px)", zIndex:100,
                          background:C.card, border:`1px solid ${C.border}`, borderRadius:12,
                          boxShadow:"0 8px 24px rgba(15,23,42,0.12)", minWidth:160, padding:6,
                        }}>
                          {n.status !== "lida" && (
                            <button onClick={()=>{marcarLida(n.id);setMenuAberto(null);}} style={menuItem}>
                              <Check size={13}/> Marcar como lida
                            </button>
                          )}
                          {n.status !== "arquivada" && (
                            <button onClick={()=>{arquivar(n.id);setMenuAberto(null);}} style={menuItem}>
                              <Archive size={13}/> Arquivar
                            </button>
                          )}
                          <button onClick={()=>{remover(n.id);setMenuAberto(null);}} style={{...menuItem, color:C.danger}}>
                            <Trash2 size={13}/> Remover
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Detalhe expandido */}
                {isExp && n.detalhe && (
                  <div style={{
                    margin:"0 20px 16px 82px",
                    padding:"14px 16px",
                    background:C.surface,
                    borderRadius:12,
                    border:`1px solid ${C.border}`,
                    fontSize:13, color:C.sub, lineHeight:1.7,
                    borderLeft:`3px solid ${meta.color}`,
                  }}>
                    <div style={{ fontWeight:600, color:C.text, marginBottom:4, fontSize:12, textTransform:"uppercase", letterSpacing:0.5 }}>
                      Detalhes
                    </div>
                    {n.detalhe}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── MODAL REVISÃO DE VENDA (ADM) ─────────────────────────────── */}
      {modalVenda && (
        <div style={{
          position:"fixed", inset:0, background:"rgba(15,23,42,0.6)",
          backdropFilter:"blur(4px)", zIndex:1000,
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:24,
        }} onClick={()=>setModalVenda(null)}>
          <div style={{
            background:C.card, borderRadius:20, width:"100%", maxWidth:520,
            overflow:"hidden", boxShadow:"0 24px 64px rgba(15,23,42,0.3)",
          }} onClick={e=>e.stopPropagation()}>
            {/* Header */}
            <div style={{
              background:`linear-gradient(130deg,${C.blue},${C.blueM})`,
              padding:"24px 28px",
              display:"flex", justifyContent:"space-between", alignItems:"flex-start",
            }}>
              <div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)", fontWeight:600, textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>
                  Revisão de Venda
                </div>
                <div style={{ fontSize:20, fontWeight:800, color:"white" }}>{modalVenda.titulo}</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.8)", marginTop:4 }}>
                  Por {modalVenda.remetente} · {timeAgo(modalVenda.criadaEm)}
                </div>
              </div>
              <button onClick={()=>setModalVenda(null)} style={{ background:"rgba(255,255,255,0.2)", border:"none", color:"white", borderRadius:8, padding:"6px 8px", cursor:"pointer" }}>
                <X size={16}/>
              </button>
            </div>

            {/* Body */}
            <div style={{ padding:"24px 28px" }}>
              <div style={{ background:C.surface, borderRadius:12, padding:"16px", marginBottom:16, border:`1px solid ${C.border}` }}>
                <div style={{ fontSize:13, color:C.sub, lineHeight:1.7 }}>{modalVenda.descricao}</div>
                {modalVenda.detalhe && (
                  <div style={{ marginTop:12, paddingTop:12, borderTop:`1px dashed ${C.border}`, fontSize:12, color:C.muted, lineHeight:1.7 }}>
                    {modalVenda.detalhe}
                  </div>
                )}
              </div>

              {modalVenda.valor && (
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:`${C.success}10`, borderRadius:12, padding:"14px 16px", marginBottom:20, border:`1px solid ${C.success}33` }}>
                  <span style={{ fontSize:14, fontWeight:600, color:C.text }}>Valor total da venda</span>
                  <span style={{ fontSize:22, fontWeight:800, color:C.success }}>
                    R$ {modalVenda.valor.toLocaleString("pt-BR",{minimumFractionDigits:2})}
                  </span>
                </div>
              )}

              <div style={{ display:"flex", gap:10 }}>
                <button onClick={()=>recusar(modalVenda.id)} style={{
                  flex:1, padding:"12px", border:`1px solid ${C.danger}`, borderRadius:12,
                  background:`${C.danger}10`, color:C.danger, cursor:"pointer",
                  fontSize:14, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                  transition:"all .15s",
                }}
                  onMouseEnter={e=>{e.currentTarget.style.background=C.danger; e.currentTarget.style.color="white";}}
                  onMouseLeave={e=>{e.currentTarget.style.background=`${C.danger}10`; e.currentTarget.style.color=C.danger;}}
                >
                  <ThumbsDown size={16}/> Recusar
                </button>
                <button onClick={()=>aprovar(modalVenda.id)} style={{
                  flex:2, padding:"12px", border:"none", borderRadius:12,
                  background:`linear-gradient(135deg,${C.success},#059669)`, color:"white",
                  cursor:"pointer", fontSize:14, fontWeight:700,
                  display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                  boxShadow:`0 4px 16px ${C.success}44`,
                  transition:"all .15s",
                }}
                  onMouseEnter={e=>(e.currentTarget.style.transform="translateY(-1px)")}
                  onMouseLeave={e=>(e.currentTarget.style.transform="translateY(0)")}
                >
                  <ThumbsUp size={16}/> Autorizar Venda
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CLICK OUTSIDE para fechar menus ───────────────────────────── */}
      {menuAberto !== null && (
        <div style={{ position:"fixed", inset:0, zIndex:99 }} onClick={()=>setMenuAberto(null)}/>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

// ─── Mini style helpers ────────────────────────────────────────────────────
const bulkBtn: React.CSSProperties = {
  padding:"6px 12px", borderRadius:8, cursor:"pointer",
  fontSize:12, fontWeight:600, display:"flex", alignItems:"center", gap:6,
  transition:"all .15s",
};

const menuItem: React.CSSProperties = {
  width:"100%", padding:"8px 12px", background:"transparent",
  border:"none", cursor:"pointer", fontSize:13, fontWeight:500,
  color:"#0F172A", display:"flex", alignItems:"center", gap:8,
  borderRadius:8, textAlign:"left", transition:"background .1s",
};