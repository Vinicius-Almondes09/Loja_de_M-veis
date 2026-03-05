// src/pages/func/Clientes.tsx
import { useState, useMemo } from "react";
import {
  Plus, Download, Edit2, Trash2, Eye, MapPin, ShoppingBag,
  ChevronUp, ChevronDown, MoreHorizontal, Check, AlertCircle,
  Search, Users, CheckCircle2, Star, Wallet, TrendingUp,
  TrendingDown, Phone, Mail, Calendar, Filter, RefreshCw,
  UserPlus, X,
} from "lucide-react";

type Status    = "ativo" | "inativo";
type SortField = "name" | "city" | "purchases" | "totalSpent";

interface Cliente {
  id: number; name: string; phone: string; email: string;
  city: string; state: string; purchases: number;
  totalSpent: number; lastPurchase: string;
  status: Status; initials: string; color: string;
}

// ── Paleta central (idêntica ao Dashboard) ────────────────────────────────────
const C = {
  bg:     "#B8C4D4",
  card:   "#ffffff",
  border: "#E8EDF4",
  blue:   "#1B3A8A",
  blueM:  "#2563EB",
  orange: "#F5A623",
  text:   "#0F172A",
  sub:    "#64748B",
  muted:  "#94A3B8",
  success:"#10B981",
  danger: "#EF4444",
};

const MOCK: Cliente[] = [
  { id:1, name:"João Silva",      phone:"(86) 9 9999-1234", email:"joao@email.com",     city:"Teresina", state:"PI", purchases:7,  totalSpent:2140.00, lastPurchase:"04/03/2025", status:"ativo",   initials:"JS", color:"#1E40AF" },
  { id:2, name:"Maria Santos",    phone:"(86) 9 8888-5678", email:"maria@email.com",    city:"Teresina", state:"PI", purchases:3,  totalSpent:4750.00, lastPurchase:"02/03/2025", status:"ativo",   initials:"MS", color:"#059669" },
  { id:3, name:"Carlos Oliveira", phone:"(86) 9 7777-9012", email:"carlos@email.com",   city:"Parnaíba", state:"PI", purchases:12, totalSpent:8320.00, lastPurchase:"01/03/2025", status:"ativo",   initials:"CO", color:"#7C3AED" },
  { id:4, name:"Ana Lima",        phone:"(86) 9 6666-3456", email:"ana@email.com",       city:"Floriano", state:"PI", purchases:5,  totalSpent:1890.50, lastPurchase:"28/02/2025", status:"ativo",   initials:"AL", color:"#D97706" },
  { id:5, name:"Pedro Costa",     phone:"(86) 9 5555-7890", email:"pedro@email.com",    city:"Picos",    state:"PI", purchases:2,  totalSpent: 640.00, lastPurchase:"20/02/2025", status:"inativo", initials:"PC", color:"#DC2626" },
  { id:6, name:"Fernanda Rocha",  phone:"(86) 9 4444-1122", email:"fernanda@email.com", city:"Teresina", state:"PI", purchases:9,  totalSpent:5300.00, lastPurchase:"27/02/2025", status:"ativo",   initials:"FR", color:"#0891B2" },
  { id:7, name:"Lucas Mendes",    phone:"(86) 9 3333-5566", email:"lucas@email.com",    city:"Parnaíba", state:"PI", purchases:1,  totalSpent: 230.00, lastPurchase:"15/02/2025", status:"inativo", initials:"LM", color:"#BE185D" },
  { id:8, name:"Camila Ferreira", phone:"(86) 9 2222-9900", email:"camila@email.com",   city:"Teresina", state:"PI", purchases:6,  totalSpent:3120.00, lastPurchase:"03/03/2025", status:"ativo",   initials:"CF", color:"#065F46" },
];

const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function getTier(spent: number) {
  if (spent >= 5000) return { label: "VIP",    color: "#D97706", bg: "#FEF3C7", accent: "#F59E0B" };
  if (spent >= 2000) return { label: "Ouro",   color: C.blueM,  bg: "#EFF6FF", accent: C.blueM   };
  if (spent >= 500)  return { label: "Prata",  color: "#475569", bg: "#F1F5F9", accent: "#64748B" };
  return                    { label: "Bronze", color: "#92400E", bg: "#FEF3C7", accent: "#D97706" };
}

// ── KPI Card (mesmo padrão do Dashboard) ─────────────────────────────────────
function KpiCard({ label, value, icon, accent, trend, trendNote }: {
  label: string; value: string; icon: string;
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
        border: `1px solid ${hov ? accent + "44" : C.border}`,
        boxShadow: hov ? `0 6px 24px ${accent}18` : "0 1px 4px rgba(15,23,42,0.06)",
        display: "flex", flexDirection: "column", gap: 14,
        transition: "all 0.2s", cursor: "default", position: "relative", overflow: "hidden",
      }}>
      <div style={{ position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0" }}/>
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between" }}>
        <div style={{ width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22 }}>
          {icon}
        </div>
        <span style={{ display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626" }}>
          {up ? <TrendingUp size={10}/> : <TrendingDown size={10}/>} {up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{ fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1 }}>{value}</div>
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

// ── Modal Novo / Editar ───────────────────────────────────────────────────────
function ClienteModal({ cliente, onClose, onSave }: { cliente: Cliente | null; onClose: () => void; onSave: (d: Partial<Cliente>) => void }) {
  const [form, setForm] = useState({
    name:   cliente?.name   ?? "",
    phone:  cliente?.phone  ?? "",
    email:  cliente?.email  ?? "",
    city:   cliente?.city   ?? "",
    state:  cliente?.state  ?? "PI",
    status: (cliente?.status ?? "ativo") as Status,
  });
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const inp: React.CSSProperties = {
    width:"100%", background:"#F8FAFC", border:`1px solid ${C.border}`,
    borderRadius:10, padding:"11px 14px", fontSize:13, color:C.text,
    outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color 0.15s",
  };

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.55)",backdropFilter:"blur(6px)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background:C.bg,borderRadius:20,width:"100%",maxWidth:480,boxShadow:"0 24px 64px rgba(15,23,42,0.22)",overflow:"hidden" }}>

        {/* Header */}
        <div style={{ background:`linear-gradient(130deg,${C.blue},${C.blueM})`,padding:"22px 24px",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div style={{ display:"flex",alignItems:"center",gap:12 }}>
            <div style={{ width:40,height:40,borderRadius:11,background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <UserPlus size={18} color="#fff"/>
            </div>
            <div>
              <h2 style={{ fontSize:15,fontWeight:800,color:"#fff",margin:"0 0 2px" }}>{cliente ? "Editar Cliente" : "Novo Cliente"}</h2>
              <p style={{ fontSize:11,color:"#BAE6FD",margin:0 }}>{cliente ? "Atualize os dados do cadastro" : "Preencha para cadastrar"}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background:"rgba(255,255,255,0.15)",border:"none",borderRadius:9,width:32,height:32,cursor:"pointer",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center" }}>
            <X size={15}/>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding:"22px 24px",display:"flex",flexDirection:"column",gap:16 }}>
          <div>
            <label style={{ fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>Nome Completo *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ex: João da Silva" style={inp}
              onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)}/>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <div>
              <label style={{ fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>Telefone *</label>
              <input value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="(86) 9 9999-0000" style={inp}
                onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)}/>
            </div>
            <div>
              <label style={{ fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>E-mail</label>
              <input value={form.email} onChange={e => set("email", e.target.value)} placeholder="email@exemplo.com" style={inp}
                onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)}/>
            </div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 90px",gap:12 }}>
            <div>
              <label style={{ fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>Cidade *</label>
              <input value={form.city} onChange={e => set("city", e.target.value)} placeholder="Ex: Teresina" style={inp}
                onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)}/>
            </div>
            <div>
              <label style={{ fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>UF</label>
              <select value={form.state} onChange={e => set("state", e.target.value)} style={{ ...inp, cursor:"pointer" }}>
                {["PI","MA","CE","PA","TO","BA","GO","RN","PB","PE"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:8,textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>Status</label>
            <div style={{ display:"flex",gap:10 }}>
              {(["ativo","inativo"] as Status[]).map(s => (
                <button key={s} onClick={() => set("status", s)} style={{
                  flex:1, padding:"11px", borderRadius:10,
                  border:`1.5px solid ${form.status===s ? (s==="ativo" ? C.success : C.danger) : C.border}`,
                  background: form.status===s ? (s==="ativo" ? "#F0FDF4" : "#FEF2F2") : "#F8FAFC",
                  color: form.status===s ? (s==="ativo" ? C.success : C.danger) : C.muted,
                  fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s",
                }}>
                  {s==="ativo" ? "✓ Ativo" : "✗ Inativo"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display:"flex",gap:10,padding:"16px 24px",borderTop:`1px solid ${C.border}`,background:"#F8FAFC" }}>
          <button onClick={onClose} style={{ flex:1,padding:"12px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>Cancelar</button>
          <button onClick={() => { onSave(form); onClose(); }} style={{ flex:1,padding:"12px",borderRadius:10,border:"none",background:`linear-gradient(135deg,${C.blue},${C.blueM})`,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blueM}33` }}>
            {cliente ? "Salvar Alterações" : "Cadastrar Cliente"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal Detalhes ────────────────────────────────────────────────────────────
function ClienteDetail({ cliente, onClose, onEdit }: { cliente: Cliente; onClose: () => void; onEdit: () => void }) {
  const tier = getTier(cliente.totalSpent);
  const rows = [
    { icon: <Phone size={14} color={C.blueM}/>,    label: "Telefone",          value: cliente.phone },
    { icon: <Mail size={14} color={C.blueM}/>,     label: "E-mail",            value: cliente.email },
    { icon: <MapPin size={14} color={C.blueM}/>,   label: "Localização",       value: `${cliente.city} — ${cliente.state}` },
    { icon: <ShoppingBag size={14} color={C.blueM}/>, label: "Compras",        value: `${cliente.purchases} pedidos` },
    { icon: <Wallet size={14} color={C.success}/>, label: "Total gasto",       value: fmt(cliente.totalSpent), highlight: true },
    { icon: <Calendar size={14} color={C.blueM}/>, label: "Última compra",     value: cliente.lastPurchase },
  ];
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.55)",backdropFilter:"blur(6px)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background:C.card,borderRadius:20,width:"100%",maxWidth:420,boxShadow:"0 24px 64px rgba(15,23,42,0.22)",overflow:"hidden" }}>

        {/* Header */}
        <div style={{ background:`linear-gradient(130deg,${C.blue},${C.blueM})`,padding:"24px",position:"relative" }}>
          <button onClick={onClose} style={{ position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.15)",border:"none",borderRadius:9,width:32,height:32,cursor:"pointer",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center" }}>
            <X size={15}/>
          </button>
          <div style={{ display:"flex",alignItems:"center",gap:14 }}>
            <div style={{ width:52,height:52,borderRadius:14,background:cliente.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:18,fontWeight:800,flexShrink:0,boxShadow:`0 4px 16px ${cliente.color}66` }}>
              {cliente.initials}
            </div>
            <div>
              <p style={{ fontSize:17,fontWeight:800,color:"#fff",margin:"0 0 8px" }}>{cliente.name}</p>
              <div style={{ display:"flex",gap:6,flexWrap:"wrap" as const }}>
                <span style={{ fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:20,background:tier.bg,color:tier.color }}>★ {tier.label}</span>
                <span style={{ fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:20,background:cliente.status==="ativo"?"#D1FAE5":"#FEE2E2",color:cliente.status==="ativo"?C.success:C.danger }}>
                  {cliente.status==="ativo" ? "✓ Ativo" : "✗ Inativo"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div style={{ padding:"20px 24px",display:"flex",flexDirection:"column",gap:2 }}>
          {rows.map((row, i) => (
            <div key={i} style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:`1px solid ${C.bg}` }}>
              <div style={{ width:32,height:32,borderRadius:9,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                {row.icon}
              </div>
              <div style={{ flex:1 }}>
                <p style={{ fontSize:10,fontWeight:600,color:C.muted,margin:"0 0 1px",textTransform:"uppercase" as const,letterSpacing:"0.07em" }}>{row.label}</p>
                <p style={{ fontSize:13,fontWeight:600,color:(row as any).highlight?C.success:C.text,margin:0 }}>{row.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display:"flex",gap:10,padding:"16px 24px",borderTop:`1px solid ${C.border}` }}>
          <button onClick={onEdit} style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,padding:"12px",borderRadius:10,border:"none",background:`linear-gradient(135deg,${C.blue},${C.blueM})`,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blueM}33` }}>
            <Edit2 size={13}/> Editar
          </button>
          <button onClick={onClose} style={{ flex:1,padding:"12px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Clientes() {
  const [data,     setData]     = useState<Cliente[]>(MOCK);
  const [search,   setSearch]   = useState("");
  const [statusF,  setStatusF]  = useState<"todos" | Status>("todos");
  const [sort,     setSort]     = useState<{ field: SortField; dir: "asc" | "desc" }>({ field: "name", dir: "asc" });
  const [modal,    setModal]    = useState<"new" | "edit" | "detail" | null>(null);
  const [selected, setSelected] = useState<Cliente | null>(null);
  const [rowMenu,  setRowMenu]  = useState<number | null>(null);
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };
  const toggleSort = (field: SortField) => setSort(s => ({ field, dir: s.field === field && s.dir === "asc" ? "desc" : "asc" }));

  const filtered = useMemo(() => {
    let d = data.filter(c => { const q = search.toLowerCase(); return c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.city.toLowerCase().includes(q); });
    if (statusF !== "todos") d = d.filter(c => c.status === statusF);
    return [...d].sort((a, b) => { const av = a[sort.field], bv = b[sort.field]; if (av === bv) return 0; return (av < bv ? -1 : 1) * (sort.dir === "asc" ? 1 : -1); });
  }, [data, search, statusF, sort]);

  const handleSave = (form: Partial<Cliente>) => {
    if (modal === "edit" && selected) {
      setData(d => d.map(c => c.id === selected.id ? { ...c, ...form } : c));
      showToast("Cliente atualizado com sucesso!");
    } else {
      const novo: Cliente = {
        id: Date.now(), name: form.name ?? "", phone: form.phone ?? "", email: form.email ?? "",
        city: form.city ?? "", state: form.state ?? "PI", status: form.status ?? "ativo",
        purchases: 0, totalSpent: 0, lastPurchase: "—",
        initials: (form.name ?? "?").split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase(),
        color: C.blueM,
      };
      setData(d => [...d, novo]);
      showToast("Cliente cadastrado com sucesso!");
    }
  };

  const totalSpent = data.reduce((s, c) => s + c.totalSpent, 0);

  const HEADERS: { label: string; field: SortField | null }[] = [
    { label: "Cliente",       field: "name"       },
    { label: "Contato",       field: null          },
    { label: "Localização",   field: "city"        },
    { label: "Compras",       field: "purchases"   },
    { label: "Total Gasto",   field: "totalSpent"  },
    { label: "Última Compra", field: null          },
    { label: "Status",        field: null          },
    { label: "",              field: null          },
  ];

  return (
    <div style={{ padding:"24px 28px", background:C.bg, minHeight:"100%" }}>

      {/* Modais */}
      {(modal === "new" || modal === "edit") && (
        <ClienteModal cliente={modal === "edit" ? selected : null} onClose={() => { setModal(null); setSelected(null); }} onSave={handleSave}/>
      )}
      {modal === "detail" && selected && (
        <ClienteDetail cliente={selected} onClose={() => { setModal(null); setSelected(null); }} onEdit={() => setModal("edit")}/>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed",bottom:24,right:24,zIndex:1000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:C.card,border:`1px solid ${C.border}`,borderLeft:`4px solid ${toast.ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text }}>
          {toast.ok ? <Check size={15} color={C.success}/> : <AlertCircle size={15} color={C.danger}/>} {toast.msg}
        </div>
      )}

      {/* ── Hero Banner (igual ao Dashboard) ── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,
        borderRadius:18, padding:"24px 28px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        marginBottom:22, gap:16, flexWrap:"wrap" as const,
        boxShadow:`0 8px 32px ${C.blue}33`, position:"relative", overflow:"hidden",
      }}>
        {/* Orbs decorativos */}
        <div style={{ position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none" }}/>

        <div>
          <h2 style={{ fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px" }}>
            Base de <span style={{ color:"#FDE68A" }}>Clientes</span>
          </h2>
          <div style={{ display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const }}>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff" }}>
              <div style={{ width:6,height:6,borderRadius:"50%",background:"#4ADE80" }}/> {data.filter(c=>c.status==="ativo").length} ativos online
            </span>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD" }}>
              <Users size={12}/> {data.length} cadastrados no total
            </span>
          </div>
        </div>

        <div style={{ display:"flex",gap:10,flexWrap:"wrap" as const }}>
          <button style={{ display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
            <Download size={14}/> Exportar
          </button>
          <button onClick={() => setModal("new")} style={{ display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s" }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(-1px)")}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(0)")}>
            <Plus size={15}/> Novo Cliente
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22 }}>
        <KpiCard label="Total de Clientes"  value={String(data.length)}                                   icon="👥" accent={C.blueM}   trend={5.0}  trendNote="vs mês anterior"/>
        <KpiCard label="Clientes Ativos"    value={String(data.filter(c=>c.status==="ativo").length)}     icon="✅" accent={C.success}  trend={8.3}  trendNote="vs mês anterior"/>
        <KpiCard label="Clientes VIP"       value={String(data.filter(c=>c.totalSpent>=5000).length)}     icon="⭐" accent={C.orange}   trend={12.5} trendNote="3 upgrades recentes"/>
        <KpiCard label="Total em Compras"   value={`R$ ${(totalSpent/1000).toFixed(0)}k`}                 icon="💰" accent="#8B5CF6"   trend={9.7}  trendNote="acumulado geral"/>
      </div>

      {/* ── Tabela Principal ── */}
      <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>

        {/* Toolbar */}
        <div style={{ padding:"18px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center" }}>
          <div style={{ position:"relative",flex:"1 1 260px" }}>
            <Search size={14} color={C.muted} style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none" }}/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome, telefone ou cidade…"
              style={{ width:"100%",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px 9px 36px",fontSize:13,color:C.text,outline:"none",fontFamily:"inherit",boxSizing:"border-box" as const,transition:"border-color 0.15s" }}
              onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)}/>
          </div>

          {/* Filtro status */}
          <div style={{ display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden" }}>
            {(["todos","ativo","inativo"] as const).map(s => (
              <button key={s} onClick={() => setStatusF(s)} style={{
                padding:"9px 16px", border:"none", cursor:"pointer",
                background: statusF===s ? "#EFF6FF" : "transparent",
                color:      statusF===s ? C.blueM   : C.sub,
                fontSize:12, fontWeight: statusF===s ? 700 : 500, fontFamily:"inherit",
                borderRight: s !== "inativo" ? `1px solid ${C.border}` : "none",
                transition:"all 0.15s",
              }}>
                {s==="todos" ? "Todos" : s==="ativo" ? "Ativos" : "Inativos"}
              </button>
            ))}
          </div>

          <button style={{ display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit" }}>
            <Filter size={13}/> Filtros
          </button>
          <button style={{ display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit" }}>
            <RefreshCw size={12}/> Atualizar
          </button>

          <span style={{ fontSize:12,color:C.muted,marginLeft:"auto" }}>
            <strong style={{ color:C.text }}>{filtered.length}</strong> resultado{filtered.length!==1?"s":""}
          </span>
        </div>

        {/* Table */}
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",minWidth:820 }}>
            <thead>
              <tr style={{ background:"#F8FAFC" }}>
                {HEADERS.map(h => (
                  <th key={h.label} onClick={() => h.field && toggleSort(h.field)}
                    style={{ padding:"11px 16px",textAlign:"left" as const,fontSize:11,fontWeight:700,color:C.sub,letterSpacing:"0.07em",cursor:h.field?"pointer":"default",whiteSpace:"nowrap" as const,userSelect:"none" as const,borderBottom:`1px solid ${C.border}` }}>
                    <span style={{ display:"inline-flex",alignItems:"center",gap:4 }}>
                      {h.label}
                      {h.field && (
                        <span style={{ display:"inline-flex",flexDirection:"column" as const,verticalAlign:"middle" }}>
                          <ChevronUp   size={9} color={sort.field===h.field&&sort.dir==="asc"  ? C.blueM : "#CBD5E1"}/>
                          <ChevronDown size={9} color={sort.field===h.field&&sort.dir==="desc" ? C.blueM : "#CBD5E1"} style={{ marginTop:-2 }}/>
                        </span>
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ padding:"56px",textAlign:"center" as const,color:C.muted,fontSize:14 }}>
                  <div style={{ fontSize:36,marginBottom:10 }}>👥</div>
                  <p style={{ fontWeight:600,margin:"0 0 4px",color:C.sub }}>Nenhum cliente encontrado</p>
                  <p style={{ fontSize:12,margin:0 }}>Tente ajustar os filtros ou cadastre um novo cliente</p>
                </td></tr>
              ) : filtered.map((c, i) => {
                const tier = getTier(c.totalSpent);
                return (
                  <tr key={c.id}
                    style={{ borderBottom:`1px solid ${C.bg}`,background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s",cursor:"default" }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F0F7FF")}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = i%2===0?C.card:"#FAFBFF")}>

                    {/* Cliente */}
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:11 }}>
                        <div style={{ width:38,height:38,borderRadius:11,background:c.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800,flexShrink:0,boxShadow:`0 2px 8px ${c.color}44` }}>
                          {c.initials}
                        </div>
                        <div>
                          <p style={{ fontSize:13,fontWeight:700,color:C.text,margin:"0 0 3px" }}>{c.name}</p>
                          <span style={{ fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20,background:tier.bg,color:tier.color }}>★ {tier.label}</span>
                        </div>
                      </div>
                    </td>

                    {/* Contato */}
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",flexDirection:"column",gap:2 }}>
                        <div style={{ display:"flex",alignItems:"center",gap:5,fontSize:13,color:C.text }}>
                          <Phone size={11} color={C.muted}/> {c.phone}
                        </div>
                        <div style={{ display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted }}>
                          <Mail size={10} color={C.muted}/> {c.email}
                        </div>
                      </div>
                    </td>

                    {/* Localização */}
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:5,fontSize:13,color:C.sub }}>
                        <MapPin size={12} color={C.muted}/> {c.city} — {c.state}
                      </div>
                    </td>

                    {/* Compras */}
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                        <div style={{ width:28,height:28,borderRadius:8,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                          <ShoppingBag size={13} color={C.blueM}/>
                        </div>
                        <span style={{ fontSize:14,fontWeight:700,color:C.text }}>{c.purchases}</span>
                      </div>
                    </td>

                    {/* Total Gasto */}
                    <td style={{ padding:"13px 16px" }}>
                      <span style={{ fontSize:13,fontWeight:800,color:C.success }}>{fmt(c.totalSpent)}</span>
                    </td>

                    {/* Última Compra */}
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:5,fontSize:13,color:C.sub }}>
                        <Calendar size={12} color={C.muted}/> {c.lastPurchase}
                      </div>
                    </td>

                    {/* Status */}
                    <td style={{ padding:"13px 16px" }}>
                      <span style={{
                        fontSize:11, fontWeight:700,
                        color:      c.status==="ativo" ? C.success : C.danger,
                        background: c.status==="ativo" ? "#F0FDF4" : "#FEF2F2",
                        border:     `1px solid ${c.status==="ativo"?"#A7F3D0":"#FECACA"}`,
                        borderRadius:20, padding:"4px 11px",
                        display:"inline-flex", alignItems:"center", gap:5,
                        whiteSpace:"nowrap" as const,
                      }}>
                        <div style={{ width:5,height:5,borderRadius:"50%",background:c.status==="ativo"?C.success:C.danger }}/>
                        {c.status==="ativo" ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    {/* Ações */}
                    <td style={{ padding:"13px 16px",position:"relative" }}>
                      <button onClick={() => setRowMenu(rowMenu===c.id?null:c.id)}
                        style={{ display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:9,border:`1px solid transparent`,background:"transparent",cursor:"pointer",color:C.sub,transition:"all 0.15s" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background="#F1F5F9"; (e.currentTarget as HTMLElement).style.borderColor=C.border; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background="transparent"; (e.currentTarget as HTMLElement).style.borderColor="transparent"; }}>
                        <MoreHorizontal size={15}/>
                      </button>

                      {rowMenu===c.id && (
                        <>
                          <div style={{ position:"fixed",inset:0,zIndex:10 }} onClick={() => setRowMenu(null)}/>
                          <div style={{ position:"absolute",right:8,top:46,zIndex:20,background:C.card,border:`1px solid ${C.border}`,borderRadius:13,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",overflow:"hidden",width:170,padding:"5px" }}>
                            {[
                              { icon:<Eye size={13}/>,   label:"Ver Detalhes", color:C.blueM,  action:()=>{ setSelected(c); setModal("detail"); setRowMenu(null); } },
                              { icon:<Edit2 size={13}/>, label:"Editar",       color:C.orange, action:()=>{ setSelected(c); setModal("edit");   setRowMenu(null); } },
                            ].map(a => (
                              <button key={a.label} onClick={a.action}
                                style={{ width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.text,fontFamily:"inherit",borderRadius:9,textAlign:"left" as const }}
                                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F0F7FF")}
                                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                                <span style={{ color:a.color }}>{a.icon}</span> {a.label}
                              </button>
                            ))}
                            <div style={{ height:1,background:"#F1F5F9",margin:"4px 0" }}/>
                            <button onClick={() => { setData(d => d.filter(x => x.id!==c.id)); setRowMenu(null); showToast("Cliente removido.", false); }}
                              style={{ width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.danger,fontFamily:"inherit",borderRadius:9,textAlign:"left" as const }}
                              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background="#FEF2F2")}
                              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background="transparent")}>
                              <Trash2 size={13}/> Remover
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding:"13px 20px",borderTop:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:"#F8FAFC" }}>
          <span style={{ fontSize:12,color:C.sub }}>
            Exibindo <strong style={{ color:C.text }}>{filtered.length}</strong> de <strong style={{ color:C.text }}>{data.length}</strong> clientes
          </span>
          <div style={{ display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted }}>
            <div style={{ width:6,height:6,borderRadius:"50%",background:"#4ADE80" }}/>
            Atualizado agora mesmo
          </div>
        </div>
      </div>

      <style>{`
        @media(max-width:960px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr 1fr !important}
        }
        @media(max-width:520px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr !important}
        }
      `}</style>
    </div>
  );
}