// src/pages/func/Vendas.tsx
import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Plus, Download, Eye, X, Save, Search, Filter,
  RefreshCw, ChevronUp, ChevronDown, ShoppingCart,
  User, Package, CreditCard, Banknote, Smartphone,
  CheckCircle2, AlertTriangle, TrendingUp, TrendingDown,
  Calendar, Hash, DollarSign, BarChart2, FileText,
  Printer, Check, Clock, XCircle, Tag, ChevronRight,
  Receipt, Wallet, MoreHorizontal, Edit2, Trash2,
  ArrowUpRight, Star, Layers,
} from "lucide-react";

// ─── Paleta central (idêntica ao Produtos/Clientes) ───────────────────────────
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
  warning:"#F59E0B",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type Pagamento = "Dinheiro" | "Cartão" | "PIX" | "Boleto" | "Crediário";
type Status    = "concluida" | "pendente" | "cancelada" | "em_aberto";

interface ItemVenda {
  produtoId: number;
  nome: string;
  quantidade: number;
  precoUnit: number;
  desconto: number;
}
interface Venda {
  id: number;
  numero: string;
  data: string;
  hora: string;
  cliente: string;
  clienteId?: number;
  itens: ItemVenda[];
  subtotal: number;
  desconto: number;
  total: number;
  pagamento: Pagamento;
  parcelas?: number;
  status: Status;
  observacao?: string;
  vendedor: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_VENDAS: Venda[] = [
  { id:1,  numero:"#0147", data:"04/03/2025", hora:"09:14", cliente:"João Silva",      itens:[{produtoId:1,nome:"Antena 60cm",quantidade:1,precoUnit:349.90,desconto:0},{produtoId:2,nome:"Receptor Digital HD",quantidade:1,precoUnit:250.10,desconto:0}], subtotal:600.00, desconto:0,   total:600.00,  pagamento:"Dinheiro", status:"concluida", vendedor:"Carlos" },
  { id:2,  numero:"#0146", data:"04/03/2025", hora:"10:30", cliente:"Maria Santos",    itens:[{produtoId:4,nome:"Sofá 3 Lugares",quantidade:1,precoUnit:1950.00,desconto:100}],                                                                          subtotal:1950.00, desconto:100, total:1850.00, pagamento:"Cartão",  parcelas:12, status:"concluida", vendedor:"Ana" },
  { id:3,  numero:"#0145", data:"04/03/2025", hora:"11:05", cliente:"Carlos Oliveira", itens:[{produtoId:8,nome:"TV 50\" 4K",quantidade:1,precoUnit:2190.00,desconto:0},{produtoId:4,nome:"Suporte TV",quantidade:1,precoUnit:100.00,desconto:0}],         subtotal:2290.00, desconto:0,   total:2290.00, pagamento:"PIX",     status:"concluida", vendedor:"Carlos" },
  { id:4,  numero:"#0144", data:"03/03/2025", hora:"14:22", cliente:"Ana Lima",        itens:[{produtoId:3,nome:"Cabo Coaxial RG6",quantidade:1,precoUnit:59.90,desconto:0},{produtoId:10,nome:"Conector F Comp.",quantidade:1,precoUnit:18.00,desconto:0}],subtotal:77.90,  desconto:0,   total:78.00,   pagamento:"Dinheiro", status:"concluida", vendedor:"Ana" },
  { id:5,  numero:"#0143", data:"03/03/2025", hora:"15:50", cliente:"Pedro Costa",     itens:[{produtoId:6,nome:"Cabo HDMI 5m",quantidade:2,precoUnit:79.90,desconto:0}],                                                                                subtotal:159.80, desconto:0,   total:159.80,  pagamento:"PIX",     status:"pendente",  vendedor:"Carlos" },
  { id:6,  numero:"#0142", data:"02/03/2025", hora:"08:45", cliente:"Fernanda Rocha",  itens:[{produtoId:2,nome:"Receptor Digital HD",quantidade:1,precoUnit:499.90,desconto:50}],                                                                       subtotal:499.90, desconto:50,  total:449.90,  pagamento:"Cartão",  parcelas:3, status:"concluida", vendedor:"Ana" },
  { id:7,  numero:"#0141", data:"02/03/2025", hora:"09:20", cliente:"Lucas Mendes",    itens:[{produtoId:7,nome:"Antena Digital Interna",quantidade:1,precoUnit:89.90,desconto:0}],                                                                       subtotal:89.90,  desconto:0,   total:89.90,   pagamento:"Dinheiro", status:"cancelada", vendedor:"Carlos" },
  { id:8,  numero:"#0140", data:"01/03/2025", hora:"16:00", cliente:"Camila Ferreira", itens:[{produtoId:5,nome:"LNB Banda KU",quantidade:2,precoUnit:59.90,desconto:0},{produtoId:1,nome:"Antena Parabólica",quantidade:1,precoUnit:349.90,desconto:0}],  subtotal:469.70, desconto:0,   total:469.70,  pagamento:"PIX",     status:"concluida", vendedor:"Ana" },
  { id:9,  numero:"#0139", data:"28/02/2025", hora:"10:15", cliente:"Roberto Alves",   itens:[{produtoId:8,nome:"Receptor IPTV 4K",quantidade:1,precoUnit:749.00,desconto:0}],                                                                           subtotal:749.00, desconto:0,   total:749.00,  pagamento:"Cartão",  parcelas:6, status:"em_aberto", vendedor:"Carlos" },
  { id:10, numero:"#0138", data:"28/02/2025", hora:"11:40", cliente:"Juliana Melo",    itens:[{produtoId:3,nome:"Cabo Coaxial RG6",quantidade:3,precoUnit:159.90,desconto:30}],                                                                           subtotal:479.70, desconto:30,  total:449.70,  pagamento:"Boleto",  status:"pendente",  vendedor:"Ana" },
];

const CLIENTES  = ["João Silva","Maria Santos","Carlos Oliveira","Ana Lima","Pedro Costa","Fernanda Rocha","Lucas Mendes","Camila Ferreira","Roberto Alves","Juliana Melo","Outro Cliente"];
const PRODUTOS_MOCK = [
  {id:1,nome:"Antena Parabólica 90cm",preco:349.90},{id:2,nome:"Receptor Digital HD",preco:499.90},
  {id:3,nome:"Cabo Coaxial RG6",preco:159.90},{id:4,nome:"Suporte TV 55\"",preco:129.90},
  {id:5,nome:"LNB Banda KU Universal",preco:59.90},{id:6,nome:"Cabo HDMI 5m Premium",preco:79.90},
  {id:7,nome:"Antena Digital Interna",preco:89.90},{id:8,nome:"Receptor IPTV 4K Ultra",preco:749.00},
  {id:9,nome:"Suporte de Parede Fixo",preco:99.90},{id:10,nome:"Conector F Compressão (cx100)",preco:49.90},
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtBRL = (v: number) => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

const statusCfg: Record<Status,{label:string;color:string;bg:string;border:string;icon:React.ReactNode}> = {
  concluida: {label:"Concluída", color:"#059669", bg:"#D1FAE5", border:"#A7F3D0", icon:<Check size={10}/>},
  pendente:  {label:"Pendente",  color:"#D97706", bg:"#FEF3C7", border:"#FDE68A", icon:<Clock size={10}/>},
  cancelada: {label:"Cancelada", color:"#DC2626", bg:"#FEE2E2", border:"#FECACA", icon:<XCircle size={10}/>},
  em_aberto: {label:"Em Aberto", color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE", icon:<AlertTriangle size={10}/>},
};

const pagCfg: Record<Pagamento,{color:string;bg:string;icon:React.ReactNode}> = {
  Dinheiro: {color:"#059669",bg:"#D1FAE5",icon:<Banknote size={11}/>},
  Cartão:   {color:"#2563EB",bg:"#EFF6FF",icon:<CreditCard size={11}/>},
  PIX:      {color:"#7C3AED",bg:"#EDE9FE",icon:<Smartphone size={11}/>},
  Boleto:   {color:"#D97706",bg:"#FEF3C7",icon:<FileText size={11}/>},
  Crediário:{color:"#0891B2",bg:"#CFFAFE",icon:<Wallet size={11}/>},
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ label, value, icon, accent, trend, trendNote, sub }: {
  label:string; value:string; icon:string;
  accent:string; trend:number; trendNote:string; sub?:string;
}) {
  const [hov, setHov] = useState(false);
  const up = trend >= 0;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background:C.card, borderRadius:16, padding:"22px 22px 18px",
        border:`1px solid ${hov ? accent+"44" : C.border}`,
        boxShadow: hov ? `0 6px 24px ${accent}18` : "0 1px 4px rgba(15,23,42,0.06)",
        display:"flex", flexDirection:"column", gap:14,
        transition:"all 0.2s", cursor:"default", position:"relative", overflow:"hidden",
      }}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0"}}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div style={{width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>
          {icon}
        </div>
        <span style={{display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
          {up ? <TrendingUp size={10}/> : <TrendingDown size={10}/>} {up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>{value}</div>
        <div style={{fontSize:13,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div>
        {sub && <div style={{fontSize:11,color:C.muted,marginTop:2}}>{sub}</div>}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{height:3,borderRadius:3,background:C.border,flex:1,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,background:`linear-gradient(90deg,${accent},${accent}aa)`,borderRadius:3,transition:"width 0.6s"}}/>
        </div>
        <span style={{fontSize:11,color:C.muted,whiteSpace:"nowrap" as const}}>{trendNote}</span>
      </div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, ok }: { msg:string; ok:boolean }) {
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:2000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:"#fff",border:"1px solid #EEF2F8",borderLeft:`4px solid ${ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text}}>
      {ok ? <CheckCircle2 size={15} color={C.success}/> : <AlertTriangle size={15} color={C.danger}/>} {msg}
    </div>
  );
}

// ─── Modal: Detalhes da Venda ─────────────────────────────────────────────────
function ModalDetalhe({ venda, onClose, isADM }: { venda: Venda; onClose: () => void; isADM: boolean }) {
  const st  = statusCfg[venda.status];
  const pg  = pagCfg[venda.pagamento];
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.60)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:22,width:"100%",maxWidth:560,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(15,23,42,0.22)"}}>

        {/* Header */}
        <div style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,padding:"24px 28px",borderRadius:"22px 22px 0 0",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",right:-20,top:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.08)"}}/>
          <div style={{position:"absolute",left:-20,bottom:-30,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`}}/>
          <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",border:"none",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#fff",fontSize:16,lineHeight:1}}>✕</button>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:52,height:52,borderRadius:15,background:"rgba(255,255,255,0.20)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <Receipt size={24} color="#fff"/>
            </div>
            <div>
              <code style={{fontSize:11,background:"rgba(255,255,255,0.20)",color:"#fff",borderRadius:6,padding:"2px 8px",fontWeight:700}}>{venda.numero}</code>
              <p style={{fontSize:17,fontWeight:800,color:"#fff",margin:"5px 0 4px"}}>{venda.cliente}</p>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <span style={{fontSize:11,fontWeight:700,background:st.bg,color:st.color,borderRadius:20,padding:"2px 9px",display:"flex",alignItems:"center",gap:4}}>{st.icon} {st.label}</span>
                <span style={{fontSize:11,fontWeight:700,background:pg.bg,color:pg.color,borderRadius:20,padding:"2px 9px",display:"flex",alignItems:"center",gap:4}}>{pg.icon} {venda.pagamento}{venda.parcelas?` ${venda.parcelas}x`:""}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{padding:"22px 28px"}}>

          {/* Info da venda */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:18}}>
            {[
              {label:"Data",      value:`${venda.data} ${venda.hora}`, color:C.text},
              {label:"Vendedor",  value:venda.vendedor,                color:C.blueM},
              {label:"Total",     value:fmtBRL(venda.total),           color:C.success},
            ].map(d=>(
              <div key={d.label} style={{background:"#F8FAFC",borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
                <p style={{fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.07em"}}>{d.label}</p>
                <p style={{fontSize:15,fontWeight:800,color:d.color,margin:0}}>{d.value}</p>
              </div>
            ))}
          </div>

          {/* Itens */}
          <div style={{marginBottom:16}}>
            <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 10px",textTransform:"uppercase",letterSpacing:"0.08em",display:"flex",alignItems:"center",gap:6}}><Package size={12}/>Itens da Venda</p>
            <div style={{border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:"#F8FAFC"}}>
                    {["Produto","Qtd","Preço Unit.","Desconto","Subtotal"].map(h=>(
                      <th key={h} style={{padding:"9px 12px",textAlign:"left",fontSize:10,fontWeight:700,color:C.muted,letterSpacing:"0.07em",borderBottom:`1px solid ${C.border}`}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {venda.itens.map((it,i)=>(
                    <tr key={i} style={{borderBottom:i<venda.itens.length-1?`1px solid ${C.border}`:"none"}}>
                      <td style={{padding:"10px 12px",fontSize:13,fontWeight:600,color:C.text}}>{it.nome}</td>
                      <td style={{padding:"10px 12px",fontSize:13,color:C.sub,textAlign:"center"}}>{it.quantidade}</td>
                      <td style={{padding:"10px 12px",fontSize:13,color:C.sub}}>{fmtBRL(it.precoUnit)}</td>
                      <td style={{padding:"10px 12px",fontSize:13,color:it.desconto>0?C.danger:C.muted}}>{it.desconto>0?`-${fmtBRL(it.desconto)}`:"—"}</td>
                      <td style={{padding:"10px 12px",fontSize:13,fontWeight:700,color:C.success}}>{fmtBRL((it.precoUnit*it.quantidade)-it.desconto)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totais */}
          <div style={{background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 18px"}}>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <span style={{fontSize:13,color:C.sub}}>Subtotal</span>
                <span style={{fontSize:13,fontWeight:600,color:C.text}}>{fmtBRL(venda.subtotal)}</span>
              </div>
              {venda.desconto>0 && (
                <div style={{display:"flex",justifyContent:"space-between"}}>
                  <span style={{fontSize:13,color:C.danger}}>Desconto</span>
                  <span style={{fontSize:13,fontWeight:600,color:C.danger}}>-{fmtBRL(venda.desconto)}</span>
                </div>
              )}
              <div style={{height:1,background:C.border}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:15,fontWeight:800,color:C.text}}>Total</span>
                <span style={{fontSize:20,fontWeight:900,color:C.success}}>{fmtBRL(venda.total)}</span>
              </div>
            </div>
          </div>

          {venda.observacao && (
            <div style={{marginTop:14,background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:12,padding:"12px 16px",display:"flex",gap:10,alignItems:"flex-start"}}>
              <AlertTriangle size={14} color={C.warning} style={{marginTop:2,flexShrink:0}}/>
              <p style={{fontSize:13,color:"#92400E",margin:0,lineHeight:1.6}}>{venda.observacao}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{display:"flex",gap:10,padding:"16px 28px",borderTop:`1px solid ${C.border}`,background:"#F8FAFC",borderRadius:"0 0 22px 22px"}}>
          <button style={{display:"flex",alignItems:"center",justifyContent:"center",gap:7,flex:1,padding:"11px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
            <Printer size={14}/> Imprimir
          </button>
          <button onClick={onClose} style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:7,padding:"11px",borderRadius:10,border:"none",background:`linear-gradient(135deg,${C.blue},${C.blueM})`,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blueM}33`}}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal: Nova Venda ────────────────────────────────────────────────────────
function ModalNovaVenda({ onClose, onSave, nextNum }: { onClose:()=>void; onSave:(v:Omit<Venda,"id">)=>void; nextNum:string }) {
  const [cliente, setCliente] = useState("");
  const [clienteCustom, setClienteCustom] = useState("");
  const [itens, setItens] = useState<ItemVenda[]>([{produtoId:0,nome:"",quantidade:1,precoUnit:0,desconto:0}]);
  const [pagamento, setPagamento] = useState<Pagamento>("Dinheiro");
  const [parcelas, setParcelas]   = useState(1);
  const [desconto, setDesconto]   = useState(0);
  const [obs, setObs]             = useState("");
  const [tab, setTab]             = useState<"itens"|"pagamento"|"resumo">("itens");

  const addItem = () => setItens(v=>[...v,{produtoId:0,nome:"",quantidade:1,precoUnit:0,desconto:0}]);
  const removeItem = (i:number) => setItens(v=>v.filter((_,j)=>j!==i));
  const setItem = <K extends keyof ItemVenda>(i:number, k:K, v:ItemVenda[K]) =>
    setItens(prev=>prev.map((it,j)=>j===i?{...it,[k]:v}:it));
  const setProduto = (i:number, prodId:number) => {
    const p = PRODUTOS_MOCK.find(p=>p.id===prodId);
    if (p) setItens(prev=>prev.map((it,j)=>j===i?{...it,produtoId:p.id,nome:p.nome,precoUnit:p.preco}:it));
  };

  const subtotal = itens.reduce((s,it)=>s+(it.precoUnit*it.quantidade - it.desconto),0);
  const total    = Math.max(0, subtotal - desconto);
  const nomeCliente = cliente === "Outro Cliente" ? clienteCustom : cliente;

  const canSave  = nomeCliente.trim() && itens.some(it=>it.nome.trim()&&it.quantidade>0&&it.precoUnit>0);

  const PAGAMENTOS: Pagamento[] = ["Dinheiro","Cartão","PIX","Boleto","Crediário"];
  const hoje = new Date();
  const dataHoje = hoje.toLocaleDateString("pt-BR");
  const horaHoje = hoje.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});

  const inp: React.CSSProperties = {
    width:"100%",background:"#F8FAFC",border:"1.5px solid #E2E8F0",borderRadius:10,
    padding:"10px 13px",fontSize:13,color:C.text,outline:"none",
    fontFamily:"inherit",boxSizing:"border-box",transition:"border-color 0.15s",
  };
  const sel: React.CSSProperties = {...inp,cursor:"pointer"};
  const lbl: React.CSSProperties = {fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,textTransform:"uppercase",letterSpacing:"0.07em"};

  const TABS = [
    {key:"itens",     label:"Itens",       emoji:"📦"},
    {key:"pagamento", label:"Pagamento",   emoji:"💳"},
    {key:"resumo",    label:"Resumo",      emoji:"📋"},
  ] as const;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.70)",backdropFilter:"blur(10px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bg,borderRadius:24,width:"100%",maxWidth:680,maxHeight:"94vh",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(15,23,42,0.28)"}}>

        {/* Header */}
        <div style={{padding:"20px 26px 0",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:14,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 6px 18px ${C.blueM}44`}}>
                <ShoppingCart size={20} color="#fff"/>
              </div>
              <div>
                <h2 style={{fontSize:16,fontWeight:900,color:C.text,margin:0}}>Nova Venda <code style={{fontSize:12,color:C.muted,fontWeight:400,marginLeft:6}}>{nextNum}</code></h2>
                <p style={{fontSize:11,color:C.muted,margin:0}}>{dataHoje} · {horaHoje}</p>
              </div>
            </div>
            <button onClick={onClose} style={{width:34,height:34,background:"#F1F5F9",border:"none",borderRadius:10,cursor:"pointer",color:C.sub,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <X size={16}/>
            </button>
          </div>

          {/* Cliente */}
          <div style={{background:C.card,borderRadius:14,padding:"14px 16px",marginBottom:14,display:"grid",gridTemplateColumns:cliente==="Outro Cliente"?"1fr 1fr":"1fr",gap:12}}>
            <div>
              <label style={lbl}><User size={9} style={{display:"inline",marginRight:4}}/>Cliente *</label>
              <select value={cliente} onChange={e=>setCliente(e.target.value)} style={sel}>
                <option value="">Selecione o cliente…</option>
                {CLIENTES.map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            {cliente==="Outro Cliente" && (
              <div>
                <label style={lbl}>Nome do Cliente *</label>
                <input value={clienteCustom} onChange={e=>setClienteCustom(e.target.value)} placeholder="Digite o nome completo…" style={inp}/>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div style={{display:"flex",gap:2,background:"#F1F5F9",borderRadius:12,padding:4}}>
            {TABS.map(t=>(
              <button key={t.key} onClick={()=>setTab(t.key)}
                style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"8px 6px",border:"none",background:tab===t.key?"#fff":"transparent",cursor:"pointer",fontSize:11,fontWeight:tab===t.key?700:500,color:tab===t.key?C.blueM:C.muted,borderRadius:9,fontFamily:"inherit",transition:"all 0.15s",boxShadow:tab===t.key?"0 2px 8px rgba(0,0,0,0.08)":"none"}}>
                <span>{t.emoji}</span><span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo */}
        <div style={{flex:1,overflowY:"auto",padding:"16px 26px"}}>

          {/* ABA: ITENS */}
          {tab==="itens" && (
            <div>
              {itens.map((it,i)=>(
                <div key={i} style={{background:C.card,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"16px",marginBottom:10,position:"relative"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:28,height:28,borderRadius:8,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center"}}><Package size={14} color={C.blueM}/></div>
                      <span style={{fontSize:13,fontWeight:700,color:C.blueM}}>Item #{i+1}</span>
                      {it.nome&&<span style={{fontSize:12,color:C.muted}}>— {it.nome}</span>}
                    </div>
                    {itens.length>1&&(
                      <button onClick={()=>removeItem(i)} style={{background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:8,padding:"4px 10px",cursor:"pointer",color:C.danger,fontFamily:"inherit",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",gap:4}}>
                        <Trash2 size={11}/> Remover
                      </button>
                    )}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"2fr 80px 120px 110px",gap:10}}>
                    <div>
                      <label style={lbl}>Produto *</label>
                      <select value={it.produtoId||""} onChange={e=>setProduto(i,parseInt(e.target.value))} style={sel}>
                        <option value="">Selecione…</option>
                        {PRODUTOS_MOCK.map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={lbl}>Qtd *</label>
                      <input type="number" min={1} value={it.quantidade} onChange={e=>setItem(i,"quantidade",parseInt(e.target.value)||1)} style={inp}/>
                    </div>
                    <div>
                      <label style={lbl}>Preço Unit. (R$)</label>
                      <input type="number" min={0} step={0.01} value={it.precoUnit||""} onChange={e=>setItem(i,"precoUnit",parseFloat(e.target.value)||0)} style={inp}/>
                    </div>
                    <div>
                      <label style={lbl}>Desconto (R$)</label>
                      <input type="number" min={0} step={0.01} value={it.desconto||""} onChange={e=>setItem(i,"desconto",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/>
                    </div>
                  </div>
                  {it.precoUnit>0&&(
                    <div style={{marginTop:10,display:"flex",justifyContent:"flex-end"}}>
                      <span style={{fontSize:12,color:C.muted}}>Subtotal item: </span>
                      <span style={{fontSize:13,fontWeight:700,color:C.success,marginLeft:6}}>{fmtBRL(it.precoUnit*it.quantidade-it.desconto)}</span>
                    </div>
                  )}
                </div>
              ))}
              <button onClick={addItem} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"#EFF6FF",border:`2px dashed ${C.blueM}55`,borderRadius:12,padding:"13px",cursor:"pointer",color:C.blueM,fontSize:13,fontWeight:700,fontFamily:"inherit"}}>
                <Plus size={15}/> Adicionar Item
              </button>

              {/* Preview total */}
              {subtotal>0&&(
                <div style={{marginTop:14,background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:14,color:C.sub,fontWeight:600}}>Total parcial ({itens.length} item{itens.length!==1?"s":""})</span>
                  <span style={{fontSize:20,fontWeight:900,color:C.success}}>{fmtBRL(subtotal)}</span>
                </div>
              )}
            </div>
          )}

          {/* ABA: PAGAMENTO */}
          {tab==="pagamento" && (
            <div>
              <div style={{background:C.card,borderRadius:14,padding:"16px",marginBottom:14}}>
                <label style={lbl}><CreditCard size={9} style={{display:"inline",marginRight:4}}/>Forma de Pagamento *</label>
                <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8,marginBottom:16}}>
                  {PAGAMENTOS.map(p=>{
                    const pg=pagCfg[p];
                    const sel=pagamento===p;
                    return (
                      <button key={p} onClick={()=>setPagamento(p)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"12px 8px",border:`1.5px solid ${sel?pg.color:C.border}`,background:sel?pg.bg:"#F8FAFC",borderRadius:12,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                        <span style={{color:pg.color,display:"flex",alignItems:"center"}}>{pg.icon}</span>
                        <span style={{fontSize:11,fontWeight:sel?700:500,color:sel?pg.color:C.sub}}>{p}</span>
                      </button>
                    );
                  })}
                </div>

                {pagamento==="Cartão"&&(
                  <div>
                    <label style={lbl}>Parcelas</label>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                      {[1,2,3,4,6,8,10,12].map(n=>(
                        <button key={n} onClick={()=>setParcelas(n)}
                          style={{padding:"8px 16px",borderRadius:10,border:`1.5px solid ${parcelas===n?C.blueM:C.border}`,background:parcelas===n?"#EFF6FF":"#F8FAFC",color:parcelas===n?C.blueM:C.sub,fontSize:12,fontWeight:parcelas===n?700:500,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                          {n===1?"À vista":`${n}x`}
                        </button>
                      ))}
                    </div>
                    {parcelas>1&&subtotal>0&&(
                      <div style={{marginTop:10,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:10,padding:"10px 14px",fontSize:13,color:C.blueM,fontWeight:600}}>
                        {parcelas}x de {fmtBRL((subtotal-desconto)/parcelas)} sem juros
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{background:C.card,borderRadius:14,padding:"16px"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div>
                    <label style={lbl}><Tag size={9} style={{display:"inline",marginRight:4}}/>Desconto Geral (R$)</label>
                    <input type="number" min={0} step={0.01} value={desconto||""} onChange={e=>setDesconto(parseFloat(e.target.value)||0)} placeholder="0,00" style={{...inp,width:"100%"}}/>
                  </div>
                  <div>
                    <label style={lbl}><FileText size={9} style={{display:"inline",marginRight:4}}/>Observação</label>
                    <input value={obs} onChange={e=>setObs(e.target.value)} placeholder="Anotação interna…" style={{...inp,width:"100%"}}/>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ABA: RESUMO */}
          {tab==="resumo" && (
            <div>
              {!canSave&&(
                <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF3C7",border:"1px solid #FDE68A",borderRadius:12,padding:"12px 16px",marginBottom:14}}>
                  <AlertTriangle size={15} color={C.warning}/>
                  <span style={{fontSize:13,color:"#92400E",fontWeight:600}}>Preencha cliente e pelo menos um item para finalizar.</span>
                </div>
              )}
              <div style={{background:C.card,borderRadius:14,padding:"16px",marginBottom:12}}>
                <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 12px",textTransform:"uppercase",letterSpacing:"0.08em"}}>Dados da Venda</p>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {[
                    {k:"Número",    v:nextNum},
                    {k:"Cliente",   v:nomeCliente||"—"},
                    {k:"Pagamento", v:`${pagamento}${pagamento==="Cartão"&&parcelas>1?` ${parcelas}x`:""}`,},
                    {k:"Data/Hora", v:`${dataHoje} · ${horaHoje}`},
                  ].map(row=>(
                    <div key={row.k} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                      <span style={{fontSize:12,color:C.muted}}>{row.k}</span>
                      <span style={{fontSize:13,fontWeight:600,color:C.text}}>{row.v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{background:C.card,borderRadius:14,padding:"16px",marginBottom:12}}>
                <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 12px",textTransform:"uppercase",letterSpacing:"0.08em"}}>Itens</p>
                {itens.filter(it=>it.nome).map((it,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                    <span style={{fontSize:13,color:C.sub}}>{it.nome} <span style={{fontSize:11,color:C.muted}}>×{it.quantidade}</span></span>
                    <span style={{fontSize:13,fontWeight:700,color:C.text}}>{fmtBRL(it.precoUnit*it.quantidade-it.desconto)}</span>
                  </div>
                ))}
              </div>

              <div style={{background:"linear-gradient(135deg,#F0FDF4,#DCFCE7)",border:"1px solid #A7F3D0",borderRadius:14,padding:"18px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <span style={{fontSize:13,color:C.sub}}>Subtotal</span>
                  <span style={{fontSize:13,fontWeight:600,color:C.text}}>{fmtBRL(subtotal)}</span>
                </div>
                {desconto>0&&(
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                    <span style={{fontSize:13,color:C.danger}}>Desconto</span>
                    <span style={{fontSize:13,fontWeight:600,color:C.danger}}>-{fmtBRL(desconto)}</span>
                  </div>
                )}
                <div style={{height:1,background:"#A7F3D0",margin:"8px 0"}}/>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:16,fontWeight:800,color:"#065F46"}}>Total a Pagar</span>
                  <span style={{fontSize:26,fontWeight:900,color:C.success}}>{fmtBRL(total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{padding:"14px 26px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,flexShrink:0,background:"#F8FAFC",borderRadius:"0 0 24px 24px"}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:11,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          {tab!=="resumo" && (
            <button onClick={()=>setTab(tab==="itens"?"pagamento":"resumo")}
              style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:C.blueM,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
              Próximo <ChevronRight size={15}/>
            </button>
          )}
          {tab==="resumo" && (
            <button
              disabled={!canSave}
              onClick={()=>{
                if(!canSave) return;
                onSave({
                  numero:nextNum, data:dataHoje, hora:horaHoje,
                  cliente:nomeCliente, itens, subtotal, desconto,
                  total, pagamento, parcelas:pagamento==="Cartão"?parcelas:undefined,
                  status:"concluida", observacao:obs||undefined, vendedor:"Usuário",
                });
                onClose();
              }}
              style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:canSave?`linear-gradient(135deg,${C.success},#059669)`:"#94A3B8",border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:canSave?"pointer":"not-allowed",fontFamily:"inherit",boxShadow:canSave?`0 4px 16px #10B98133`:"none"}}>
              <Check size={15}/> Finalizar Venda · {fmtBRL(total)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Vendas() {
  const { user } = useAuth();
  const isADM = user?.profile === "ADM";

  const [vendas,   setVendas]   = useState<Venda[]>(MOCK_VENDAS);
  const [search,   setSearch]   = useState("");
  const [stFilter, setStFilter] = useState<"todos"|Status>("todos");
  const [pgFilter, setPgFilter] = useState("Todos");
  const [sort,     setSort]     = useState<{col:string;dir:"asc"|"desc"}>({col:"id",dir:"desc"});
  const [rowMenu,  setRowMenu]  = useState<number|null>(null);
  const [modal,    setModal]    = useState<"nova"|"detalhe"|null>(null);
  const [selected, setSelected] = useState<Venda|null>(null);
  const [toast,    setToast]    = useState<{msg:string;ok:boolean}|null>(null);

  const showToast = (msg:string, ok=true) => { setToast({msg,ok}); setTimeout(()=>setToast(null),3200); };
  const toggleSort = (col:string) => setSort(s=>({col,dir:s.col===col&&s.dir==="asc"?"desc":"asc"}));

  const filtered = useMemo(()=>{
    let d = vendas
      .filter(v=>stFilter==="todos"||v.status===stFilter)
      .filter(v=>pgFilter==="Todos"||v.pagamento===pgFilter)
      .filter(v=>{
        const q=search.toLowerCase();
        return v.numero.toLowerCase().includes(q)||v.cliente.toLowerCase().includes(q)||v.itens.some(it=>it.nome.toLowerCase().includes(q));
      });
    return [...d].sort((a,b)=>{
      const av=(a as unknown as Record<string,string|number>)[sort.col];
      const bv=(b as unknown as Record<string,string|number>)[sort.col];
      if(av===bv) return 0;
      const cmp = typeof av==="string"&&typeof bv==="string"?av.localeCompare(bv):((av as number)<(bv as number)?-1:1);
      return cmp*(sort.dir==="asc"?1:-1);
    });
  },[vendas,stFilter,pgFilter,search,sort]);

  const kpis = useMemo(()=>({
    totalHoje:   vendas.filter(v=>v.data===new Date().toLocaleDateString("pt-BR")).reduce((s,v)=>s+v.total,0),
    totalGeral:  vendas.reduce((s,v)=>s+v.total,0),
    qtdTotal:    vendas.length,
    qtdHoje:     vendas.filter(v=>v.data===new Date().toLocaleDateString("pt-BR")).length,
    ticketMedio: vendas.length>0?vendas.reduce((s,v)=>s+v.total,0)/vendas.length:0,
    pendentes:   vendas.filter(v=>v.status==="pendente"||v.status==="em_aberto").length,
    canceladas:  vendas.filter(v=>v.status==="cancelada").length,
    concluidas:  vendas.filter(v=>v.status==="concluida").length,
  }),[vendas]);

  const nextNum = `#${String(Math.max(...vendas.map(v=>parseInt(v.numero.replace("#",""))))+1).padStart(4,"0")}`;

  const handleSave = (data:Omit<Venda,"id">) => {
    setVendas(v=>[{id:Date.now(),...data},...v]);
    showToast("Venda registrada com sucesso!");
  };

  const PAGAMENTOS_FILTER = ["Todos","Dinheiro","Cartão","PIX","Boleto","Crediário"];

  const SortIcon = ({col}:{col:string}) => (
    <span style={{display:"inline-flex",flexDirection:"column",verticalAlign:"middle"}}>
      <ChevronUp   size={9} color={sort.col===col&&sort.dir==="asc"  ?C.blueM:"#CBD5E1"}/>
      <ChevronDown size={9} color={sort.col===col&&sort.dir==="desc" ?C.blueM:"#CBD5E1"} style={{marginTop:-2}}/>
    </span>
  );

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%",fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>

      {modal==="nova" && <ModalNovaVenda nextNum={nextNum} onClose={()=>setModal(null)} onSave={handleSave}/>}
      {modal==="detalhe"&&selected && <ModalDetalhe venda={selected} isADM={isADM} onClose={()=>{setModal(null);setSelected(null);}}/>}
      {toast && <Toast msg={toast.msg} ok={toast.ok}/>}

      {/* ── Hero Banner ── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,
        borderRadius:18,padding:"24px 28px",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        marginBottom:22,gap:16,flexWrap:"wrap" as const,
        boxShadow:`0 8px 32px ${C.blue}33`,position:"relative",overflow:"hidden",
      }}>
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>
        <div>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px"}}>
            Histórico de <span style={{color:"#FDE68A"}}>Vendas</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/> {kpis.concluidas} concluídas
            </span>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD"}}>
              <ShoppingCart size={12}/> {kpis.qtdTotal} vendas registradas
            </span>
            {kpis.pendentes>0&&(
              <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#FDE68A"}}>
                <Clock size={12}/> {kpis.pendentes} pendente{kpis.pendentes!==1?"s":""}
              </span>
            )}
          </div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const}}>
          <button style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            <Download size={14}/> Exportar
          </button>
          <button onClick={()=>setModal("nova")}
            style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}
            onMouseEnter={e=>((e.currentTarget as HTMLElement).style.transform="translateY(-1px)")}
            onMouseLeave={e=>((e.currentTarget as HTMLElement).style.transform="translateY(0)")}>
            <Plus size={15}/> Nova Venda
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22}}>
        <KpiCard label="Receita Hoje"       value={fmtBRL(kpis.totalHoje)}                    icon="💰" accent={C.success}  trend={12.4} trendNote="vs ontem"          sub={`${kpis.qtdHoje} venda${kpis.qtdHoje!==1?"s":""} hoje`}/>
        <KpiCard label="Receita Total"      value={`R$ ${(kpis.totalGeral/1000).toFixed(1)}k`} icon="📈" accent={C.blueM}   trend={8.7}  trendNote="acumulado"         sub={`${kpis.qtdTotal} transações`}/>
        <KpiCard label="Ticket Médio"       value={fmtBRL(kpis.ticketMedio)}                   icon="🎯" accent={C.orange}   trend={3.2}  trendNote="por venda"         />
        <KpiCard label="Concluídas"         value={String(kpis.concluidas)}                    icon="✅" accent="#059669"    trend={5.1}  trendNote="finalizadas"       />
        <KpiCard label="Pendentes/Abertas"  value={String(kpis.pendentes)}                     icon="⏳" accent={C.warning}  trend={-1.4} trendNote="aguardando"        />
      </div>

      {/* Alerta pendentes */}
      {kpis.pendentes>0&&(
        <div style={{display:"flex",alignItems:"center",gap:10,background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:12,padding:"12px 18px",marginBottom:18}}>
          <AlertTriangle size={16} color={C.warning}/>
          <span style={{fontSize:13,color:"#92400E",fontWeight:600}}>
            {kpis.pendentes} venda{kpis.pendentes!==1?"s":""} pendente{kpis.pendentes!==1?"s":""} — verifique o status de pagamento!
          </span>
          <button onClick={()=>setStFilter("pendente")} style={{marginLeft:"auto",background:"#FEF3C7",border:"1px solid #FDE68A",borderRadius:8,padding:"5px 12px",cursor:"pointer",fontSize:12,fontWeight:700,color:"#92400E",fontFamily:"inherit"}}>Ver pendentes</button>
        </div>
      )}

      {/* ── Tabela Principal ── */}
      <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden"}}>

        {/* Toolbar */}
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>
          <div style={{position:"relative",flex:"1 1 260px"}}>
            <Search size={14} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por número, cliente ou produto…"
              style={{width:"100%",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px 9px 36px",fontSize:13,color:C.text,outline:"none",fontFamily:"inherit",boxSizing:"border-box" as const,transition:"border-color 0.15s"}}
              onFocus={e=>(e.target.style.borderColor=C.blueM)} onBlur={e=>(e.target.style.borderColor=C.border)}/>
          </div>

          {/* Status filter */}
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {(["todos","concluida","pendente","em_aberto","cancelada"] as const).map((s,i)=>{
              const labels:Record<string,string> = {todos:"Todos",concluida:"Concluídas",pendente:"Pendentes",em_aberto:"Em Aberto",cancelada:"Canceladas"};
              return (
                <button key={s} onClick={()=>setStFilter(s)}
                  style={{padding:"9px 14px",border:"none",cursor:"pointer",background:stFilter===s?"#EFF6FF":"transparent",color:stFilter===s?C.blueM:C.sub,fontSize:12,fontWeight:stFilter===s?700:500,fontFamily:"inherit",borderRight:i<4?`1px solid ${C.border}`:"none",transition:"all 0.15s",whiteSpace:"nowrap"}}>
                  {labels[s]}
                </button>
              );
            })}
          </div>

          {/* Pagamento filter */}
          <div style={{display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"0 12px"}}>
            <CreditCard size={13} color={C.muted}/>
            <select value={pgFilter} onChange={e=>setPgFilter(e.target.value)} style={{background:"transparent",border:"none",fontSize:12,color:C.sub,fontFamily:"inherit",cursor:"pointer",outline:"none",padding:"9px 0"}}>
              {PAGAMENTOS_FILTER.map(p=><option key={p}>{p}</option>)}
            </select>
          </div>

          <button style={{display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit"}}>
            <RefreshCw size={12}/> Atualizar
          </button>

          <span style={{fontSize:12,color:C.muted,marginLeft:"auto"}}>
            <strong style={{color:C.text}}>{filtered.length}</strong> resultado{filtered.length!==1?"s":""}
          </span>
        </div>

        {/* Table */}
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
            <thead>
              <tr style={{background:"#F8FAFC"}}>
                {[
                  {h:"#",         col:"numero"},
                  {h:"Data/Hora", col:"data"},
                  {h:"Cliente",   col:"cliente"},
                  {h:"Produto(s)",col:null},
                  {h:"Subtotal",  col:"subtotal"},
                  {h:"Desconto",  col:"desconto"},
                  {h:"Total",     col:"total"},
                  {h:"Pagamento", col:"pagamento"},
                  {h:"Status",    col:"status"},
                  {h:"",          col:null},
                ].map(({h,col})=>(
                  <th key={h} onClick={()=>col&&toggleSort(col)}
                    style={{padding:"11px 14px",textAlign:"left",fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.07em",cursor:col?"pointer":"default",whiteSpace:"nowrap",userSelect:"none",borderBottom:`1px solid ${C.border}`}}>
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}>
                      {h}{col&&<SortIcon col={col}/>}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length===0&&(
                <tr><td colSpan={10} style={{padding:"56px",textAlign:"center",color:C.muted,fontSize:14}}>
                  <div style={{fontSize:40,marginBottom:12}}>🛒</div>
                  <p style={{fontWeight:600,margin:"0 0 4px",color:C.sub}}>Nenhuma venda encontrada</p>
                  <p style={{fontSize:12,margin:0}}>Tente ajustar os filtros ou registre uma nova venda</p>
                </td></tr>
              )}
              {filtered.map((v,i)=>{
                const st  = statusCfg[v.status];
                const pg  = pagCfg[v.pagamento];
                return (
                  <tr key={v.id}
                    style={{borderBottom:`1px solid ${C.bg}`,background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}
                    onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                    onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=i%2===0?C.card:"#FAFBFF")}>

                    {/* Número */}
                    <td style={{padding:"13px 14px"}}>
                      <code style={{fontSize:12,fontWeight:800,color:C.blueM,background:"#EFF6FF",borderRadius:6,padding:"3px 8px"}}>{v.numero}</code>
                    </td>

                    {/* Data */}
                    <td style={{padding:"13px 14px"}}>
                      <div>
                        <p style={{fontSize:12,fontWeight:600,color:C.text,margin:"0 0 1px"}}>{v.data}</p>
                        <p style={{fontSize:11,color:C.muted,margin:0,display:"flex",alignItems:"center",gap:3}}><Clock size={9}/>{v.hora}</p>
                      </div>
                    </td>

                    {/* Cliente */}
                    <td style={{padding:"13px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{width:30,height:30,borderRadius:9,background:C.blueM,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:11,fontWeight:800,flexShrink:0}}>
                          {v.cliente.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase()}
                        </div>
                        <span style={{fontSize:13,fontWeight:600,color:C.text}}>{v.cliente}</span>
                      </div>
                    </td>

                    {/* Produtos */}
                    <td style={{padding:"13px 14px",maxWidth:200}}>
                      <div style={{display:"flex",flexDirection:"column",gap:2}}>
                        {v.itens.slice(0,2).map((it,j)=>(
                          <span key={j} style={{fontSize:11,color:C.sub,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
                            {it.nome} <span style={{color:C.muted}}>×{it.quantidade}</span>
                          </span>
                        ))}
                        {v.itens.length>2&&<span style={{fontSize:10,color:C.muted}}>+{v.itens.length-2} item{v.itens.length-2!==1?"s":""}</span>}
                      </div>
                    </td>

                    {/* Subtotal */}
                    <td style={{padding:"13px 14px",fontSize:13,color:C.sub}}>{fmtBRL(v.subtotal)}</td>

                    {/* Desconto */}
                    <td style={{padding:"13px 14px"}}>
                      {v.desconto>0
                        ? <span style={{fontSize:12,fontWeight:700,color:C.danger}}>-{fmtBRL(v.desconto)}</span>
                        : <span style={{fontSize:12,color:C.muted}}>—</span>
                      }
                    </td>

                    {/* Total */}
                    <td style={{padding:"13px 14px"}}>
                      <span style={{fontSize:14,fontWeight:900,color:C.success}}>{fmtBRL(v.total)}</span>
                    </td>

                    {/* Pagamento */}
                    <td style={{padding:"13px 14px"}}>
                      <span style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,fontWeight:700,color:pg.color,background:pg.bg,borderRadius:20,padding:"4px 10px",whiteSpace:"nowrap"}}>
                        {pg.icon} {v.pagamento}{v.parcelas&&v.parcelas>1?` ${v.parcelas}x`:""}
                      </span>
                    </td>

                    {/* Status */}
                    <td style={{padding:"13px 14px"}}>
                      <span style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,fontWeight:700,color:st.color,background:st.bg,border:`1px solid ${st.border}`,borderRadius:20,padding:"4px 10px",whiteSpace:"nowrap"}}>
                        {st.icon} {st.label}
                      </span>
                    </td>

                    {/* Ações */}
                    <td style={{padding:"13px 14px",position:"relative"}}>
                      <button onClick={()=>setRowMenu(rowMenu===v.id?null:v.id)}
                        style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:9,border:"1px solid transparent",background:"transparent",cursor:"pointer",color:C.sub,transition:"all 0.15s"}}
                        onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="#F1F5F9";(e.currentTarget as HTMLElement).style.borderColor=C.border;}}
                        onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="transparent";(e.currentTarget as HTMLElement).style.borderColor="transparent";}}>
                        <MoreHorizontal size={15}/>
                      </button>

                      {rowMenu===v.id&&(
                        <>
                          <div style={{position:"fixed",inset:0,zIndex:10}} onClick={()=>setRowMenu(null)}/>
                          <div style={{position:"absolute",right:8,top:46,zIndex:20,background:C.card,border:`1px solid ${C.border}`,borderRadius:13,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",overflow:"hidden",width:170,padding:"5px"}}>
                            {[
                              {icon:<Eye size={13}/>,     label:"Ver Detalhes", color:C.blueM,  action:()=>{setSelected(v);setModal("detalhe");setRowMenu(null);}},
                              {icon:<Printer size={13}/>, label:"Imprimir",     color:C.sub,    action:()=>{showToast("Imprimindo comprovante…");setRowMenu(null);}},
                            ].map(a=>(
                              <button key={a.label} onClick={a.action}
                                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.text,fontFamily:"inherit",borderRadius:9,textAlign:"left"}}
                                onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                                onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
                                <span style={{color:a.color}}>{a.icon}</span> {a.label}
                              </button>
                            ))}
                            {isADM&&(
                              <>
                                <div style={{height:1,background:"#F1F5F9",margin:"4px 0"}}/>
                                <button onClick={()=>{setVendas(prev=>prev.filter(x=>x.id!==v.id));setRowMenu(null);showToast("Venda removida.",false);}}
                                  style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.danger,fontFamily:"inherit",borderRadius:9,textAlign:"left"}}
                                  onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#FEF2F2")}
                                  onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
                                  <Trash2 size={13}/> Excluir Venda
                                </button>
                              </>
                            )}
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
        <div style={{padding:"13px 20px",borderTop:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:"#F8FAFC",flexWrap:"wrap" as const,gap:8}}>
          <span style={{fontSize:12,color:C.sub}}>
            Exibindo <strong style={{color:C.text}}>{filtered.length}</strong> de <strong style={{color:C.text}}>{vendas.length}</strong> vendas
            {stFilter!=="todos"&&<span style={{marginLeft:8,color:C.muted}}>· filtrado por: <strong style={{color:statusCfg[stFilter as Status]?.color}}>{statusCfg[stFilter as Status]?.label}</strong></span>}
          </span>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <span style={{fontSize:12,color:C.sub}}>Total filtrado: <strong style={{color:C.success}}>{fmtBRL(filtered.reduce((s,v)=>s+v.total,0))}</strong></span>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>
              Atualizado agora mesmo
            </div>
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