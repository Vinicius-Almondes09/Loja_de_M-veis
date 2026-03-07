// src/pages/adm/Financeiro.tsx  — v5.0 Enterprise
import { useState, useMemo, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  ReferenceLine, ComposedChart,
} from "recharts";
import {
  TrendingUp, TrendingDown, DollarSign, Wallet, PiggyBank,
  ArrowUpRight, ArrowDownRight, Plus, Download, Filter,
  Search, ChevronDown, Calendar, RefreshCw, MoreHorizontal,
  AlertTriangle, CheckCircle2, Clock, Zap, Target, Activity,
  X, CreditCard, BarChart2, Eye, Printer, Shield, Flame,
} from "lucide-react";

// ─── Paleta do sistema ────────────────────────────────────────────────────────
const C = {
  bg:      "#B8C4D4",
  card:    "#ffffff",
  border:  "#E8EDF4",
  blue:    "#1B3A8A",
  blueM:   "#2563EB",
  orange:  "#F5A623",
  text:    "#0F172A",
  sub:     "#64748B",
  muted:   "#94A3B8",
  success: "#10B981",
  danger:  "#EF4444",
  purple:  "#8B5CF6",
  cyan:    "#0891B2",
  surface: "#F8FAFC",
  amber:   "#F59E0B",
};

type LancTipo   = "Entrada" | "Saída";
type LancCat    = "Vendas" | "Compras" | "Fixo" | "Pessoal" | "Marketing" | "Impostos" | "Outros";
type LancStatus = "Confirmado" | "Pendente" | "Cancelado";
type Period     = "semana" | "mes" | "trimestre" | "ano";

interface Lancamento {
  id: number; data: string; descricao: string;
  tipo: LancTipo; categoria: LancCat;
  valor: number; status: LancStatus; conta: string;
  tag?: string;
}

const CAT_COLOR: Record<LancCat, string> = {
  Vendas:"#10B981", Compras:"#3B82F6", Fixo:"#8B5CF6",
  Pessoal:"#F5A623", Marketing:"#EC4899", Impostos:"#EF4444", Outros:"#94A3B8",
};
const STATUS_CFG: Record<LancStatus,{c:string;bg:string;border:string}> = {
  Confirmado:{c:"#059669",bg:"#F0FDF4",border:"#A7F3D0"},
  Pendente:  {c:"#D97706",bg:"#FFFBEB",border:"#FDE68A"},
  Cancelado: {c:"#DC2626",bg:"#FEF2F2",border:"#FECACA"},
};

const LANCAMENTOS: Lancamento[] = [
  {id:1,  data:"06/03",descricao:"Vendas balcão — dia",         tipo:"Entrada",categoria:"Vendas",   valor:4320, status:"Confirmado",conta:"Principal",tag:"🏪"},
  {id:2,  data:"06/03",descricao:"Fornecedor Inova Dist.",       tipo:"Saída",  categoria:"Compras",  valor:2100, status:"Confirmado",conta:"Principal",tag:"📦"},
  {id:3,  data:"05/03",descricao:"Vendas balcão — dia",         tipo:"Entrada",categoria:"Vendas",   valor:3890, status:"Confirmado",conta:"Principal",tag:"🏪"},
  {id:4,  data:"05/03",descricao:"Aluguel da loja — março",     tipo:"Saída",  categoria:"Fixo",     valor:3500, status:"Confirmado",conta:"Principal",tag:"🏢"},
  {id:5,  data:"05/03",descricao:"Google Ads campanha",         tipo:"Saída",  categoria:"Marketing",valor:800,  status:"Confirmado",conta:"Marketing",tag:"📣"},
  {id:6,  data:"04/03",descricao:"Vendas balcão — dia",         tipo:"Entrada",categoria:"Vendas",   valor:6140, status:"Confirmado",conta:"Principal",tag:"🏪"},
  {id:7,  data:"04/03",descricao:"Pró-labore sócios",           tipo:"Saída",  categoria:"Pessoal",  valor:8000, status:"Confirmado",conta:"Principal",tag:"👥"},
  {id:8,  data:"03/03",descricao:"Vendas balcão — dia",         tipo:"Entrada",categoria:"Vendas",   valor:2780, status:"Confirmado",conta:"Principal",tag:"🏪"},
  {id:9,  data:"03/03",descricao:"Energia elétrica",            tipo:"Saída",  categoria:"Fixo",     valor:620,  status:"Confirmado",conta:"Principal",tag:"⚡"},
  {id:10, data:"02/03",descricao:"Venda online — Shopee",       tipo:"Entrada",categoria:"Vendas",   valor:1950, status:"Confirmado",conta:"Principal",tag:"🛒"},
  {id:11, data:"02/03",descricao:"Internet fibra",              tipo:"Saída",  categoria:"Fixo",     valor:189,  status:"Confirmado",conta:"Principal",tag:"📡"},
  {id:12, data:"01/03",descricao:"Vendas balcão — dia",         tipo:"Entrada",categoria:"Vendas",   valor:5420, status:"Confirmado",conta:"Principal",tag:"🏪"},
  {id:13, data:"01/03",descricao:"Salário funcionários",        tipo:"Saída",  categoria:"Pessoal",  valor:4200, status:"Confirmado",conta:"Principal",tag:"👤"},
  {id:14, data:"28/02",descricao:"Venda online — Mercado Livre",tipo:"Entrada",categoria:"Vendas",   valor:2340, status:"Confirmado",conta:"Principal",tag:"🛒"},
  {id:15, data:"28/02",descricao:"Manutenção sistema PDV",      tipo:"Saída",  categoria:"Outros",   valor:350,  status:"Pendente",  conta:"Principal",tag:"🔧"},
  {id:16, data:"27/02",descricao:"Vendas balcão — dia",         tipo:"Entrada",categoria:"Vendas",   valor:3110, status:"Confirmado",conta:"Principal",tag:"🏪"},
  {id:17, data:"10/03",descricao:"Parcela financiamento",       tipo:"Saída",  categoria:"Fixo",     valor:1200, status:"Pendente",  conta:"Principal",tag:"🏦"},
  {id:18, data:"15/03",descricao:"Seguro empresarial",          tipo:"Saída",  categoria:"Fixo",     valor:480,  status:"Pendente",  conta:"Principal",tag:"🛡️"},
  {id:19, data:"20/03",descricao:"SIMPLES Nacional — março",    tipo:"Saída",  categoria:"Impostos", valor:1840, status:"Pendente",  conta:"Principal",tag:"📋"},
  {id:20, data:"07/03",descricao:"Venda cartão crédito",        tipo:"Entrada",categoria:"Vendas",   valor:5610, status:"Confirmado",conta:"Principal",tag:"💳"},
];

const SERIE_MENSAL = [
  {mes:"Jan",receita:28400,despesa:18200,lucro:10200},
  {mes:"Fev",receita:31600,despesa:20100,lucro:11500},
  {mes:"Mar",receita:38740,despesa:22409,lucro:16331},
  {mes:"Abr",receita:0,    despesa:0,    lucro:0},
  {mes:"Mai",receita:0,    despesa:0,    lucro:0},
  {mes:"Jun",receita:0,    despesa:0,    lucro:0},
];

const SERIE_SEMANAL = [
  {dia:"Seg 03",entrada:2780,saida:809},
  {dia:"Ter 04",entrada:6140,saida:8000},
  {dia:"Qua 05",entrada:3890,saida:4300},
  {dia:"Qui 06",entrada:4320,saida:2100},
  {dia:"Sex 07",entrada:5610,saida:0},
  {dia:"Sáb 08",entrada:1240,saida:0},
  {dia:"Dom 09",entrada:680, saida:0},
];

const WATERFALL = [
  {name:"Saldo Inicial", valor:48200, tipo:"base",   fill:"#1B3A8A"},
  {name:"Vendas",        valor:29560, tipo:"entrada", fill:"#10B981"},
  {name:"Compras",       valor:-2100, tipo:"saida",   fill:"#EF4444"},
  {name:"Fixos",         valor:-5989, tipo:"saida",   fill:"#EF4444"},
  {name:"Pessoal",       valor:-12200,tipo:"saida",   fill:"#EF4444"},
  {name:"Marketing",     valor:-800,  tipo:"saida",   fill:"#EF4444"},
  {name:"Outros",        valor:-350,  tipo:"saida",   fill:"#EF4444"},
  {name:"Saldo Final",   valor:56321, tipo:"base",    fill:"#2563EB"},
];

const METAS = [
  {label:"Faturamento",  meta:45000, real:38740, unit:"R$"},
  {label:"Lucro Líquido",meta:14000, real:16331, unit:"R$"},
  {label:"Margem",       meta:35,    real:42.1,  unit:"%"},
  {label:"NPS Clientes", meta:70,    real:74,    unit:"pts"},
];

const CONTAS = [
  {nome:"Conta Principal",   banco:"Bradesco",  saldo:52140, cor:C.blueM,   icon:"🏦"},
  {nome:"Conta Marketing",   banco:"Nubank",    saldo:3680,  cor:C.purple,  icon:"💜"},
  {nome:"Poupança Reserva",  banco:"CEF",       saldo:18900, cor:C.success, icon:"💰"},
];

const fmt   = (v:number) => v.toLocaleString("pt-BR",{minimumFractionDigits:0,maximumFractionDigits:0});
const fmtBRL= (v:number) => `R$ ${fmt(v)}`;

// ─── Animated counter ─────────────────────────────────────────────────────────
function AnimVal({to,prefix="",suffix=""}:{to:number;prefix?:string;suffix?:string}) {
  const [v,setV] = useState(0);
  useEffect(()=>{
    let s=0;
    const f=(ts:number)=>{
      if(!s)s=ts;
      const p=Math.min((ts-s)/750,1),e=1-Math.pow(1-p,3);
      setV(to*e);
      if(p<1)requestAnimationFrame(f);else setV(to);
    };
    requestAnimationFrame(f);
  },[to]);
  return <>{prefix}{fmt(v)}{suffix}</>;
}

// ─── Health Score ring ────────────────────────────────────────────────────────
function HealthRing({score}:{score:number}) {
  const r=44, circ=2*Math.PI*r;
  const color = score>=80?C.success:score>=60?C.amber:C.danger;
  const label = score>=80?"Excelente":score>=60?"Bom":"Atenção";
  return (
    <div style={{position:"relative",width:110,height:110,flexShrink:0}}>
      <svg width={110} height={110} style={{transform:"rotate(-90deg)"}}>
        <circle cx={55} cy={55} r={r} fill="none" stroke={C.border} strokeWidth={9}/>
        <circle cx={55} cy={55} r={r} fill="none" stroke={color} strokeWidth={9}
          strokeDasharray={circ} strokeDashoffset={circ*(1-score/100)}
          strokeLinecap="round" style={{transition:"stroke-dashoffset 1.2s ease"}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column" as const,
        alignItems:"center",justifyContent:"center"}}>
        <span style={{fontSize:22,fontWeight:900,color:color,lineHeight:1}}>{score}</span>
        <span style={{fontSize:9,fontWeight:700,color:C.muted,textTransform:"uppercase" as const,letterSpacing:"0.05em"}}>{label}</span>
      </div>
    </div>
  );
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function ChartTip({active,payload,label}:any) {
  if(!active||!payload?.length) return null;
  return (
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,
      padding:"12px 16px",boxShadow:"0 8px 24px rgba(15,23,42,0.12)",fontSize:12}}>
      <p style={{fontWeight:700,color:C.text,margin:"0 0 8px"}}>{label}</p>
      {payload.map((p:any)=>(
        <div key={p.dataKey} style={{display:"flex",alignItems:"center",gap:8,margin:"4px 0"}}>
          <div style={{width:10,height:10,borderRadius:3,background:p.color,flexShrink:0}}/>
          <span style={{color:C.sub}}>{p.name}:</span>
          <span style={{fontWeight:700,color:C.text}}>R$ {fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Section Card (separador visual) ─────────────────────────────────────────
function ChartCard({ title, subtitle, accentColor, children, fullWidth=false }: {
  title: string; subtitle?: string; accentColor: string;
  children: React.ReactNode; fullWidth?: boolean;
}) {
  return (
    <div style={{
      background: C.card,
      borderRadius: 16,
      border: `1px solid ${C.border}`,
      boxShadow: "0 2px 12px rgba(15,23,42,0.07)",
      overflow: "hidden",
      ...(fullWidth ? {gridColumn:"1/-1"} : {}),
    }}>
      {/* Barra colorida no topo */}
      <div style={{height:4,background:`linear-gradient(90deg,${accentColor},${accentColor}66)`}}/>
      <div style={{padding:"20px 24px"}}>
        {(title||subtitle) && (
          <div style={{marginBottom:20}}>
            <p style={{fontSize:14,fontWeight:800,color:C.text,margin:0}}>{title}</p>
            {subtitle&&<p style={{fontSize:12,color:C.muted,margin:"4px 0 0"}}>{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// ─── Modal lançamento ─────────────────────────────────────────────────────────
function ModalLanc({onClose}:{onClose:()=>void}) {
  const [tipo,setTipo]=useState<LancTipo>("Entrada");
  const inp:React.CSSProperties={
    width:"100%",background:C.surface,border:`1.5px solid ${C.border}`,
    borderRadius:10,padding:"11px 14px",fontSize:13,color:C.text,outline:"none",
    fontFamily:"inherit",boxSizing:"border-box" as const,
  };
  return (
    <>
      {/* Overlay escuro sólido — sem depender de backdropFilter */}
      <div style={{position:"fixed",inset:0,zIndex:999,background:"rgba(4,8,20,0.85)"}}
        onClick={onClose}/>
      {/* Camada blur separada */}
      <div style={{position:"fixed",inset:0,zIndex:999,backdropFilter:"blur(10px)",
        WebkitBackdropFilter:"blur(10px)",pointerEvents:"none"} as any}/>
      <div style={{position:"fixed",inset:0,zIndex:1000,display:"flex",
        alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
      <div style={{background:C.card,borderRadius:22,padding:"28px 30px",width:"100%",maxWidth:480,
        boxShadow:"0 40px 100px rgba(0,0,0,0.50), 0 0 0 1px rgba(255,255,255,0.06)",
        position:"relative",pointerEvents:"auto"}}>
        <div style={{position:"absolute",top:0,left:0,right:0,height:4,borderRadius:"22px 22px 0 0",
          background:`linear-gradient(90deg,${tipo==="Entrada"?C.success:C.danger},${tipo==="Entrada"?C.success+"88":C.danger+"88"})`}}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22}}>
          <div>
            <h3 style={{fontSize:17,fontWeight:800,color:C.text,margin:0}}>Novo Lançamento</h3>
            <p style={{fontSize:12,color:C.muted,margin:"3px 0 0"}}>Registre uma entrada ou saída no fluxo</p>
          </div>
          <button onClick={onClose} style={{background:C.surface,border:"none",borderRadius:9,
            padding:8,cursor:"pointer",display:"flex",alignItems:"center",color:C.sub}}>
            <X size={16}/>
          </button>
        </div>
        <div style={{display:"flex",background:C.surface,borderRadius:12,padding:4,gap:4,marginBottom:20}}>
          {(["Entrada","Saída"] as LancTipo[]).map(t=>(
            <button key={t} onClick={()=>setTipo(t)}
              style={{flex:1,padding:"9px 16px",border:"none",borderRadius:9,fontWeight:700,
                fontSize:13,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",
                display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                background:tipo===t?(t==="Entrada"?C.success:C.danger):"transparent",
                color:tipo===t?"#fff":C.muted}}>
              {t==="Entrada"?<ArrowUpRight size={14}/>:<ArrowDownRight size={14}/>}{t}
            </button>
          ))}
        </div>
        <div style={{display:"flex",flexDirection:"column" as const,gap:14}}>
          {[
            {l:"Descrição",  t:"text",   ph:"Ex: Venda balcão, Pagamento fornecedor…"},
            {l:"Valor (R$)", t:"number", ph:"0,00"},
            {l:"Data",       t:"date",   ph:""},
          ].map(f=>(
            <div key={f.l}>
              <label style={{fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,
                textTransform:"uppercase" as const,letterSpacing:"0.07em"}}>{f.l}</label>
              <input type={f.t} placeholder={f.ph} style={inp}
                onFocus={e=>(e.target.style.borderColor=C.blueM)}
                onBlur={e=>(e.target.style.borderColor=C.border)}/>
            </div>
          ))}
          <div>
            <label style={{fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,
              textTransform:"uppercase" as const,letterSpacing:"0.07em"}}>Categoria</label>
            <select style={{...inp,cursor:"pointer"}}
              onFocus={e=>(e.target.style.borderColor=C.blueM)}
              onBlur={e=>(e.target.style.borderColor=C.border)}>
              {Object.keys(CAT_COLOR).map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:700,color:C.sub,display:"block",marginBottom:6,
              textTransform:"uppercase" as const,letterSpacing:"0.07em"}}>Conta</label>
            <select style={{...inp,cursor:"pointer"}}
              onFocus={e=>(e.target.style.borderColor=C.blueM)}
              onBlur={e=>(e.target.style.borderColor=C.border)}>
              {CONTAS.map(c=><option key={c.nome}>{c.nome}</option>)}
            </select>
          </div>
        </div>
        <div style={{display:"flex",gap:10,marginTop:24}}>
          <button onClick={onClose}
            style={{flex:1,padding:"12px",border:`1px solid ${C.border}`,borderRadius:11,
              background:"transparent",fontSize:13,fontWeight:700,color:C.sub,
              cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          <button style={{flex:2,padding:"12px",border:"none",borderRadius:11,
            fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",
            display:"flex",alignItems:"center",justifyContent:"center",gap:6,
            background:tipo==="Entrada"
              ?`linear-gradient(135deg,#059669,${C.success})`
              :`linear-gradient(135deg,#DC2626,${C.danger})`,
            boxShadow:`0 4px 14px ${tipo==="Entrada"?C.success:C.danger}44`}}>
            <Plus size={14}/> Registrar {tipo}
          </button>
        </div>
      </div>
    </div>
    </>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Financeiro() {
  const [period,     setPeriod]    = useState<Period>("mes");
  const [periodOpen, setPeriodOpen]= useState(false);
  const [search,     setSearch]    = useState("");
  const [filterTipo, setFilterTipo]= useState<"Todos"|LancTipo>("Todos");
  const [filterCat,  setFilterCat] = useState<"Todos"|LancCat>("Todos");
  const [modalOpen,  setModalOpen] = useState(false);
  const [activeTab,  setActiveTab] = useState<"fluxo"|"lancamentos"|"metas"|"contas">("fluxo");
  const [hovRow,     setHovRow]    = useState<number|null>(null);

  const PERIOD_LABELS: Record<Period,string> = {
    semana:"Esta semana", mes:"Este mês",
    trimestre:"Trimestre", ano:"Este ano",
  };

  const receita  = useMemo(()=>LANCAMENTOS.filter(l=>l.tipo==="Entrada"&&l.status!=="Cancelado").reduce((s,l)=>s+l.valor,0),[]);
  const despesas = useMemo(()=>LANCAMENTOS.filter(l=>l.tipo==="Saída"&&l.status!=="Cancelado").reduce((s,l)=>s+l.valor,0),[]);
  const lucro    = receita - despesas;
  const margem   = receita>0?((lucro/receita)*100):0;
  const saldoTotal = CONTAS.reduce((s,c)=>s+c.saldo,0);
  const pendentes  = LANCAMENTOS.filter(l=>l.status==="Pendente");
  const pendVal    = pendentes.reduce((s,l)=>s+l.valor,0);

  const porCat = useMemo(()=>{
    const acc:Record<string,number>={};
    LANCAMENTOS.filter(l=>l.tipo==="Saída"&&l.status!=="Cancelado")
      .forEach(l=>{ acc[l.categoria]=(acc[l.categoria]||0)+l.valor; });
    return Object.entries(acc).sort((a,b)=>b[1]-a[1]);
  },[]);

  const healthScore = useMemo(()=>{
    let score=0;
    if(margem>=40) score+=35; else if(margem>=25) score+=20; else score+=5;
    const liquidez = saldoTotal/despesas;
    if(liquidez>=3) score+=30; else if(liquidez>=1.5) score+=20; else score+=5;
    if(pendentes.length===0) score+=20; else if(pendentes.length<=2) score+=12; else score+=4;
    const crescimento = ((receita-28400)/28400)*100;
    if(crescimento>=15) score+=15; else if(crescimento>=5) score+=10; else score+=3;
    return Math.min(score,100);
  },[margem,saldoTotal,despesas,pendentes,receita]);

  const filtered = useMemo(()=>
    LANCAMENTOS.filter(l=>{
      const mS=l.descricao.toLowerCase().includes(search.toLowerCase())||l.categoria.toLowerCase().includes(search.toLowerCase());
      const mT=filterTipo==="Todos"||l.tipo===filterTipo;
      const mC=filterCat==="Todos"||l.categoria===filterCat;
      return mS&&mT&&mC;
    }),[search,filterTipo,filterCat]);

  const waterfallData = useMemo(()=>{
    let acc=0;
    return WATERFALL.map(w=>{
      if(w.tipo==="base") { return {...w,base:0,display:w.valor}; }
      const base=acc;
      acc+=w.valor;
      return {...w,base:w.valor<0?acc:base,display:Math.abs(w.valor)};
    });
  },[]);

  const alertas = useMemo(()=>{
    const a=[];
    if(pendentes.length>0) a.push({tipo:"warning",msg:`${pendentes.length} lançamentos pendentes totalizam ${fmtBRL(pendVal)}`,icon:"⏳"});
    if(margem>40) a.push({tipo:"success",msg:`Margem de ${margem.toFixed(1)}% acima da meta de 35% — performance excelente!`,icon:"🎯"});
    const impostos=LANCAMENTOS.find(l=>l.categoria==="Impostos"&&l.status==="Pendente");
    if(impostos) a.push({tipo:"danger",msg:`SIMPLES Nacional vence em 15/03 — ${fmtBRL(impostos.valor)}`,icon:"⚠️"});
    if(lucro>14000) a.push({tipo:"info",msg:`Lucro ${fmtBRL(lucro)} superou a meta mensal de R$ 14.000`,icon:"🚀"});
    return a;
  },[pendentes,margem,pendVal,lucro]);

  const kpis = [
    {label:"Receita Bruta",   val:receita,   pfx:"R$ ",sfx:"", trend:+12.4,note:"vs mês anterior", icon:TrendingUp,   accent:C.success,bg:"#F0FDF4"},
    {label:"Despesas Totais", val:despesas,  pfx:"R$ ",sfx:"", trend:+6.1, note:"vs mês anterior", icon:TrendingDown,  accent:C.danger, bg:"#FEF2F2"},
    {label:"Lucro Líquido",   val:lucro,     pfx:"R$ ",sfx:"", trend:+24.8,note:"vs mês anterior", icon:DollarSign,   accent:C.blueM,  bg:"#EFF6FF"},
    {label:"Margem Líquida",  val:margem,    pfx:"",  sfx:"%", trend:+2.3, note:"meta: 35%",        icon:Target,       accent:C.purple, bg:"#F5F3FF"},
    {label:"Saldo em Caixa",  val:saldoTotal,pfx:"R$ ",sfx:"", trend:+18.1,note:"3 contas ativas",  icon:Wallet,       accent:C.orange, bg:"#FFFBEB"},
  ];

  const inp:React.CSSProperties={
    background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,
    padding:"9px 13px",fontSize:13,color:C.text,outline:"none",
    fontFamily:"inherit",boxSizing:"border-box" as const,transition:"border-color 0.15s",
  };

  const TABS = [
    {key:"fluxo",       label:"Visão Geral",  icon:Activity},
    {key:"lancamentos", label:"Lançamentos",  icon:CreditCard},
    {key:"metas",       label:"Metas & KPIs", icon:Target},
    {key:"contas",      label:"Contas",       icon:Wallet},
  ] as const;

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%",fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>

      {/* ── Hero Banner ── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 55%,${C.blueM} 100%)`,
        borderRadius:18,padding:"22px 28px",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        marginBottom:22,gap:16,flexWrap:"wrap" as const,
        boxShadow:`0 8px 32px ${C.blue}33`,position:"relative",overflow:"visible",
      }}>
        {/* Orbs decorativos — clipping próprio */}
        <div style={{position:"absolute",inset:0,borderRadius:18,overflow:"hidden",pointerEvents:"none",zIndex:0}}>
          <div style={{position:"absolute",right:-30,top:-30,width:190,height:190,borderRadius:"50%",background:"rgba(255,255,255,0.06)"}}/>
          <div style={{position:"absolute",right:90,bottom:-50,width:130,height:130,borderRadius:"50%",background:"rgba(255,255,255,0.04)"}}/>
          <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`}}/>
        </div>
        <div>
          <h1 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.4px"}}>
            Gestão <span style={{color:"#FDE68A"}}>Financeira</span>
          </h1>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>
              Saldo Total: {fmtBRL(saldoTotal)}
            </span>
            {pendentes.length>0&&(
              <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(245,166,35,0.22)",padding:"4px 10px",borderRadius:20,color:"#FDE68A"}}>
                <Clock size={11}/>{pendentes.length} pendentes · {fmtBRL(pendVal)}
              </span>
            )}
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"rgba(255,255,255,0.7)"}}>
              <Shield size={11}/> Health Score: {healthScore}/100
            </span>
          </div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>

          {/* Botão Período — glassmorphism escuro */}
          <div style={{position:"relative"}}>
            <button onClick={()=>setPeriodOpen(v=>!v)}
              style={{
                display:"flex",alignItems:"center",gap:8,
                background:"rgba(15,23,42,0.45)",
                backdropFilter:"blur(12px)",
                color:"#fff",
                border:"1px solid rgba(255,255,255,0.18)",
                borderRadius:12,
                padding:"10px 18px",
                fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
                boxShadow:"0 4px 16px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.12)",
                transition:"all 0.18s",letterSpacing:"0.01em",
              }}
              onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="rgba(15,23,42,0.65)";(e.currentTarget as HTMLElement).style.transform="translateY(-1px)";}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="rgba(15,23,42,0.45)";(e.currentTarget as HTMLElement).style.transform="translateY(0)";}}>
              <Calendar size={13} strokeWidth={2}/>
              <span>{PERIOD_LABELS[period]}</span>
              <ChevronDown size={11} style={{opacity:0.7}}/>
            </button>
            {periodOpen&&(
              <>
                <div style={{position:"fixed",inset:0,zIndex:10}} onClick={()=>setPeriodOpen(false)}/>
                <div style={{position:"absolute",right:0,top:52,zIndex:200,
                  background:"rgba(15,23,42,0.92)",backdropFilter:"blur(16px)",
                  border:"1px solid rgba(255,255,255,0.12)",borderRadius:14,
                  boxShadow:"0 16px 48px rgba(0,0,0,0.40)",width:200,padding:6}}>
                  {(Object.keys(PERIOD_LABELS) as Period[]).map(p=>(
                    <button key={p} onClick={()=>{setPeriod(p);setPeriodOpen(false);}}
                      style={{
                        width:"100%",display:"flex",alignItems:"center",gap:8,
                        padding:"10px 14px",border:"none",
                        background:period===p?"rgba(37,99,235,0.35)":"transparent",
                        color:period===p?"#93C5FD":"rgba(255,255,255,0.85)",
                        fontSize:13,fontWeight:period===p?700:500,
                        cursor:"pointer",fontFamily:"inherit",borderRadius:9,
                        textAlign:"left" as const,transition:"background 0.12s",
                      }}
                      onMouseEnter={e=>{if(period!==p)(e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.08)";}}
                      onMouseLeave={e=>{if(period!==p)(e.currentTarget as HTMLElement).style.background="transparent";}}>
                      {period===p&&<div style={{width:6,height:6,borderRadius:"50%",background:"#3B82F6",flexShrink:0}}/>}
                      {PERIOD_LABELS[p]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Botão Exportar — glassmorphism escuro */}
          <button style={{
            display:"flex",alignItems:"center",gap:8,
            background:"rgba(15,23,42,0.45)",
            backdropFilter:"blur(12px)",
            color:"#fff",
            border:"1px solid rgba(255,255,255,0.18)",
            borderRadius:12,padding:"10px 18px",
            fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
            boxShadow:"0 4px 16px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.12)",
            transition:"all 0.18s",letterSpacing:"0.01em",
          }}
          onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="rgba(15,23,42,0.65)";(e.currentTarget as HTMLElement).style.transform="translateY(-1px)";}}
          onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="rgba(15,23,42,0.45)";(e.currentTarget as HTMLElement).style.transform="translateY(0)";}}>
            <Download size={13} strokeWidth={2}/>
            Exportar
          </button>

          {/* Botão + Lançamento — destaque laranja premium */}
          <button onClick={()=>setModalOpen(true)}
            style={{
              display:"flex",alignItems:"center",gap:8,
              background:`linear-gradient(135deg,#F97316,${C.orange})`,
              color:"#fff",border:"none",borderRadius:12,
              padding:"10px 22px",fontSize:13,fontWeight:800,
              cursor:"pointer",fontFamily:"inherit",letterSpacing:"0.01em",
              boxShadow:`0 4px 20px rgba(245,166,35,0.50), inset 0 1px 0 rgba(255,255,255,0.20)`,
              transition:"all 0.18s",
            }}
            onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(-2px)";(e.currentTarget as HTMLElement).style.boxShadow=`0 8px 28px rgba(245,166,35,0.65), inset 0 1px 0 rgba(255,255,255,0.20)`;}}
            onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(0)";(e.currentTarget as HTMLElement).style.boxShadow=`0 4px 20px rgba(245,166,35,0.50), inset 0 1px 0 rgba(255,255,255,0.20)`;}}>
            <Plus size={15} strokeWidth={2.5}/>
            + Lançamento
          </button>
        </div>
      </div>

      {/* ── Alertas ── */}
      {alertas.length>0&&(
        <div style={{display:"flex",flexDirection:"column" as const,gap:8,marginBottom:18}}>
          {alertas.map((a,i)=>{
            const bg  = a.tipo==="success"?"#F0FDF4":a.tipo==="danger"?"#FEF2F2":a.tipo==="warning"?"#FFFBEB":"#EFF6FF";
            const bc  = a.tipo==="success"?"#A7F3D0":a.tipo==="danger"?"#FECACA":a.tipo==="warning"?"#FDE68A":"#BFDBFE";
            const tc  = a.tipo==="success"?"#059669":a.tipo==="danger"?"#DC2626":a.tipo==="warning"?"#D97706":"#1D4ED8";
            return (
              <div key={i} style={{display:"flex",alignItems:"center",gap:10,background:bg,border:`1px solid ${bc}`,borderRadius:11,padding:"11px 16px"}}>
                <span style={{fontSize:16,flexShrink:0}}>{a.icon}</span>
                <span style={{fontSize:13,color:tc,fontWeight:600,flex:1}}>{a.msg}</span>
                <Zap size={13} color={tc} style={{flexShrink:0}}/>
              </div>
            );
          })}
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:13,marginBottom:20}}>
        {kpis.map(k=>{
          const Icon=k.icon; const up=k.trend>=0;
          return (
            <div key={k.label}
              style={{background:C.card,borderRadius:16,padding:"20px 20px 16px",border:`1px solid ${C.border}`,boxShadow:"0 1px 4px rgba(15,23,42,0.06)",position:"relative",overflow:"hidden",transition:"all 0.18s",cursor:"default"}}
              onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor=k.accent+"55";(e.currentTarget as HTMLElement).style.boxShadow=`0 8px 28px ${k.accent}18`;(e.currentTarget as HTMLElement).style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor=C.border;(e.currentTarget as HTMLElement).style.boxShadow="0 1px 4px rgba(15,23,42,0.06)";(e.currentTarget as HTMLElement).style.transform="translateY(0)";}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${k.accent},${k.accent}66)`,borderRadius:"16px 16px 0 0"}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div style={{width:40,height:40,borderRadius:11,background:k.bg,display:"flex",alignItems:"center",justifyContent:"center",border:`1px solid ${k.accent}22`}}>
                  <Icon size={18} color={k.accent}/>
                </div>
                <span style={{display:"flex",alignItems:"center",gap:3,fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
                  {up?<ArrowUpRight size={9}/>:<ArrowDownRight size={9}/>}{up?"+":""}{k.trend}%
                </span>
              </div>
              <div style={{fontSize:24,fontWeight:900,color:k.accent,letterSpacing:"-0.5px",lineHeight:1,marginBottom:3}}>
                <AnimVal to={k.val} prefix={k.pfx} suffix={k.sfx}/>
              </div>
              <div style={{fontSize:12,color:C.sub,marginBottom:12,fontWeight:500}}>{k.label}</div>
              <div style={{height:3,borderRadius:3,background:C.border,overflow:"hidden",marginBottom:5}}>
                <div style={{height:"100%",width:`${Math.min(100,Math.abs(k.trend)*5+55)}%`,background:k.accent,borderRadius:3,transition:"width 0.8s"}}/>
              </div>
              <span style={{fontSize:11,color:C.muted}}>{k.note}</span>
            </div>
          );
        })}
      </div>

      {/* ── Container com abas ── */}
      <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden"}}>

        {/* Tab bar */}
        <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,padding:"0 20px",background:C.surface,gap:2}}>
          {TABS.map(t=>{
            const TI=t.icon; const act=activeTab===t.key;
            return (
              <button key={t.key} onClick={()=>setActiveTab(t.key)}
                style={{display:"flex",alignItems:"center",gap:6,padding:"13px 16px",border:"none",borderBottom:`2.5px solid ${act?C.blue:"transparent"}`,background:"transparent",color:act?C.blue:C.muted,fontSize:13,fontWeight:act?700:500,cursor:"pointer",fontFamily:"inherit",marginBottom:-1,transition:"all 0.15s",whiteSpace:"nowrap" as const}}>
                <TI size={13}/>{t.label}
              </button>
            );
          })}
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:8,padding:"8px 0"}}>
            <button style={{display:"flex",alignItems:"center",gap:5,background:"transparent",border:`1px solid ${C.border}`,borderRadius:9,padding:"6px 12px",cursor:"pointer",fontSize:11,color:C.sub,fontFamily:"inherit"}}>
              <Printer size={11}/> Relatório
            </button>
          </div>
        </div>

        {/* ═══ ABA: VISÃO GERAL ═══ */}
        {activeTab==="fluxo"&&(
          <div style={{padding:"24px",display:"flex",flexDirection:"column" as const,gap:16}}>

            {/* Linha 1: Evolução Mensal (grande) + Health Score */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:16}}>

              {/* Evolução Mensal */}
              <ChartCard title="Evolução Mensal 2025" subtitle="Receitas, despesas e lucro mês a mês" accentColor={C.success}>
                <div style={{display:"flex",gap:16,marginBottom:16}}>
                  {[{c:C.success,l:"Receita"},{c:C.danger,l:"Despesa"},{c:C.blueM,l:"Lucro"}].map(it=>(
                    <div key={it.l} style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:12,height:12,borderRadius:3,background:it.c}}/>
                      <span style={{fontSize:12,color:C.sub,fontWeight:600}}>{it.l}</span>
                    </div>
                  ))}
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <ComposedChart data={SERIE_MENSAL} margin={{top:5,right:10,left:-10,bottom:0}}>
                    <defs>
                      <linearGradient id="gRec" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="10%" stopColor={C.success} stopOpacity={0.20}/>
                        <stop offset="90%" stopColor={C.success} stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="gDes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="10%" stopColor={C.danger} stopOpacity={0.15}/>
                        <stop offset="90%" stopColor={C.danger} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                    <XAxis dataKey="mes" tick={{fontSize:12,fill:C.muted}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false} tickFormatter={v=>v>0?`${(v/1000).toFixed(0)}k`:""}/>
                    <Tooltip content={<ChartTip/>}/>
                    <Area type="monotone" dataKey="receita" name="Receita" stroke={C.success} strokeWidth={2.5} fill="url(#gRec)" dot={false} activeDot={{r:6,fill:C.success}}/>
                    <Area type="monotone" dataKey="despesa" name="Despesa" stroke={C.danger}  strokeWidth={2.5} fill="url(#gDes)" dot={false} activeDot={{r:6,fill:C.danger}}/>
                    <Line type="monotone" dataKey="lucro"   name="Lucro"   stroke={C.blueM}   strokeWidth={2.5} dot={false} strokeDasharray="5 3" activeDot={{r:6,fill:C.blueM}}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Coluna direita: Health Score + Contas */}
              <div style={{display:"flex",flexDirection:"column" as const,gap:16}}>

                {/* Health Score */}
                <ChartCard title="Financial Health Score" accentColor={C.blueM}>
                  <div style={{display:"flex",alignItems:"center",gap:16}}>
                    <HealthRing score={healthScore}/>
                    <div style={{display:"flex",flexDirection:"column" as const,gap:10,flex:1}}>
                      {[
                        {l:"Margem",     v:margem,                                      c:C.success},
                        {l:"Liquidez",   v:Math.min((saldoTotal/despesas)*30,100),       c:C.blueM},
                        {l:"Adimplência",v:pendentes.length===0?100:70,                  c:C.orange},
                      ].map(it=>(
                        <div key={it.l}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                            <span style={{fontSize:11,color:C.muted,fontWeight:600}}>{it.l}</span>
                            <span style={{fontSize:11,fontWeight:700,color:it.c}}>{it.v.toFixed(0)}%</span>
                          </div>
                          <div style={{height:5,borderRadius:4,background:C.border,overflow:"hidden"}}>
                            <div style={{height:"100%",width:`${it.v}%`,background:it.c,borderRadius:4,transition:"width 1s ease"}}/>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </ChartCard>

                {/* Saldo por conta */}
                <ChartCard title="Saldo por Conta" accentColor={C.orange}>
                  {CONTAS.map((ct,i)=>(
                    <div key={ct.nome} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:i<CONTAS.length-1?`1px solid ${C.border}`:"none"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:34,height:34,borderRadius:10,background:`${ct.cor}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>
                          {ct.icon}
                        </div>
                        <div>
                          <p style={{fontSize:12,fontWeight:700,color:C.text,margin:0}}>{ct.nome}</p>
                          <p style={{fontSize:10,color:C.muted,margin:0}}>{ct.banco}</p>
                        </div>
                      </div>
                      <span style={{fontSize:13,fontWeight:800,color:ct.cor}}>{fmtBRL(ct.saldo)}</span>
                    </div>
                  ))}
                  <div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between"}}>
                    <span style={{fontSize:12,color:C.muted,fontWeight:600}}>Total consolidado</span>
                    <span style={{fontSize:14,fontWeight:900,color:C.blue}}>{fmtBRL(saldoTotal)}</span>
                  </div>
                </ChartCard>
              </div>
            </div>

            {/* Linha 2: Fluxo Diário + Despesas por Categoria */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>

              {/* Fluxo diário */}
              <ChartCard title="Fluxo Diário — Semana Atual" subtitle="Entradas vs saídas por dia" accentColor={C.blueM}>
                <div style={{display:"flex",gap:16,marginBottom:14}}>
                  {[{c:C.success,l:"Entradas"},{c:C.danger,l:"Saídas"}].map(it=>(
                    <div key={it.l} style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:12,height:12,borderRadius:3,background:it.c}}/>
                      <span style={{fontSize:12,color:C.sub,fontWeight:600}}>{it.l}</span>
                    </div>
                  ))}
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={SERIE_SEMANAL} barCategoryGap="30%" margin={{top:0,right:0,left:-15,bottom:0}}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                    <XAxis dataKey="dia" tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}k`}/>
                    <Tooltip content={<ChartTip/>}/>
                    <Bar dataKey="entrada" name="Entrada" fill={C.success} radius={[6,6,0,0]} maxBarSize={26}/>
                    <Bar dataKey="saida"   name="Saída"   fill={C.danger}  radius={[6,6,0,0]} maxBarSize={26}/>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Despesas por categoria */}
              <ChartCard title="Despesas por Categoria" subtitle="Distribuição do mês atual" accentColor={C.danger}>
                <div style={{display:"flex",flexDirection:"column" as const,gap:14}}>
                  {porCat.map(([cat,val])=>{
                    const pct  = (val/despesas)*100;
                    const cor  = CAT_COLOR[cat as LancCat]||C.muted;
                    return (
                      <div key={cat}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                          <div style={{display:"flex",alignItems:"center",gap:8}}>
                            <div style={{width:10,height:10,borderRadius:3,background:cor}}/>
                            <span style={{fontSize:13,fontWeight:600,color:C.text}}>{cat}</span>
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <span style={{fontSize:12,color:C.muted}}>{pct.toFixed(0)}%</span>
                            <span style={{fontSize:13,fontWeight:800,color:C.text,minWidth:72,textAlign:"right" as const}}>{fmtBRL(val)}</span>
                          </div>
                        </div>
                        <div style={{height:6,borderRadius:6,background:C.border,overflow:"hidden"}}>
                          <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${cor},${cor}99)`,borderRadius:6,transition:"width 0.9s ease"}}/>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{marginTop:18,paddingTop:14,borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between"}}>
                  <span style={{fontSize:12,color:C.muted,fontWeight:600}}>Total despesas</span>
                  <span style={{fontSize:15,fontWeight:900,color:C.danger}}>{fmtBRL(despesas)}</span>
                </div>
              </ChartCard>
            </div>

            {/* Linha 3: Waterfall (full width) */}
            <ChartCard title="Waterfall — Composição do Saldo" subtitle="De onde vem e para onde vai o dinheiro do mês" accentColor={C.purple} fullWidth>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={waterfallData} margin={{top:5,right:10,left:-10,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                  <XAxis dataKey="name" tick={{fontSize:12,fill:C.muted}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}k`}/>
                  <Tooltip
                    formatter={(v:any,n:any,p:any)=>[`R$ ${fmt(Math.abs(p.payload.valor))}`,"Valor"]}
                    labelStyle={{fontWeight:700,color:C.text,fontSize:12}}
                    contentStyle={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,fontSize:12}}
                  />
                  <ReferenceLine y={0} stroke={C.border}/>
                  <Bar dataKey="display" radius={[6,6,0,0]} maxBarSize={52}>
                    {waterfallData.map((entry,i)=>(
                      <Cell key={i} fill={entry.fill}/>
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ═══ ABA: LANÇAMENTOS ═══ */}
        {activeTab==="lancamentos"&&(
          <>
            <div style={{padding:"14px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>
              <div style={{position:"relative",flex:1,minWidth:180,maxWidth:300}}>
                <Search size={13} color={C.muted} style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)"}}/>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar lançamento…"
                  style={{...inp,width:"100%",paddingLeft:32}}
                  onFocus={e=>(e.target.style.borderColor=C.blueM)}
                  onBlur={e=>(e.target.style.borderColor=C.border)}/>
              </div>
              <div style={{display:"flex",background:C.surface,border:`1px solid ${C.border}`,borderRadius:9,overflow:"hidden"}}>
                {(["Todos","Entrada","Saída"] as const).map(t=>(
                  <button key={t} onClick={()=>setFilterTipo(t)}
                    style={{padding:"7px 14px",border:"none",fontSize:12,fontWeight:700,
                      background:filterTipo===t?(t==="Entrada"?C.success:t==="Saída"?C.danger:C.blueM):"transparent",
                      color:filterTipo===t?"#fff":C.muted,
                      cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",
                      display:"flex",alignItems:"center",gap:4}}>
                    {t==="Entrada"&&<ArrowUpRight size={10}/>}
                    {t==="Saída"&&<ArrowDownRight size={10}/>}
                    {t}
                  </button>
                ))}
              </div>
              <select value={filterCat} onChange={e=>setFilterCat(e.target.value as "Todos"|LancCat)}
                style={{...inp,cursor:"pointer"}}>
                <option value="Todos">Todas categorias</option>
                {Object.keys(CAT_COLOR).map(c=><option key={c}>{c}</option>)}
              </select>
              <button style={{display:"flex",alignItems:"center",gap:5,background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 13px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit",marginLeft:"auto"}}>
                <RefreshCw size={12}/> Atualizar
              </button>
            </div>

            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",minWidth:750}}>
                <thead>
                  <tr style={{background:C.surface}}>
                    {["","Data","Descrição","Tipo","Categoria","Conta","Valor","Status",""].map(h=>(
                      <th key={h} style={{padding:"11px 12px",textAlign:"left" as const,fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.07em",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap" as const}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l,i)=>{
                    const st=STATUS_CFG[l.status]; const isE=l.tipo==="Entrada";
                    return (
                      <tr key={l.id}
                        style={{borderBottom:`1px solid ${C.bg}`,background:hovRow===l.id?"#F0F7FF":i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}
                        onMouseEnter={()=>setHovRow(l.id)}
                        onMouseLeave={()=>setHovRow(null)}>
                        <td style={{padding:"10px 12px",fontSize:18,lineHeight:1}}>{l.tag}</td>
                        <td style={{padding:"10px 12px",fontSize:12,color:C.muted,fontWeight:500,whiteSpace:"nowrap" as const}}>{l.data}</td>
                        <td style={{padding:"10px 12px",fontSize:13,color:C.text,fontWeight:600,maxWidth:220}}>{l.descricao}</td>
                        <td style={{padding:"10px 12px"}}>
                          <span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:20,background:isE?"#DCFCE7":"#FEE2E2",color:isE?"#16A34A":"#DC2626"}}>
                            {isE?<ArrowUpRight size={9}/>:<ArrowDownRight size={9}/>}{l.tipo}
                          </span>
                        </td>
                        <td style={{padding:"10px 12px"}}>
                          <span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:600,padding:"3px 9px",borderRadius:20,background:`${CAT_COLOR[l.categoria]}18`,color:CAT_COLOR[l.categoria]}}>
                            <div style={{width:5,height:5,borderRadius:"50%",background:CAT_COLOR[l.categoria]}}/>
                            {l.categoria}
                          </span>
                        </td>
                        <td style={{padding:"10px 12px",fontSize:12,color:C.muted,whiteSpace:"nowrap" as const}}>{l.conta}</td>
                        <td style={{padding:"10px 12px",whiteSpace:"nowrap" as const}}>
                          <span style={{fontSize:14,fontWeight:900,letterSpacing:"-0.3px",color:isE?C.success:C.danger}}>
                            {isE?"+":"-"} R$ {fmt(l.valor)}
                          </span>
                        </td>
                        <td style={{padding:"10px 12px"}}>
                          <span style={{fontSize:11,fontWeight:700,padding:"4px 11px",borderRadius:20,color:st.c,background:st.bg,border:`1px solid ${st.border}`,display:"inline-flex",alignItems:"center",gap:4}}>
                            <div style={{width:5,height:5,borderRadius:"50%",background:st.c}}/>
                            {l.status}
                          </span>
                        </td>
                        <td style={{padding:"10px 12px"}}>
                          <button style={{background:"none",border:"none",cursor:"pointer",color:C.muted,padding:4,display:"flex",alignItems:"center"}}>
                            <MoreHorizontal size={14}/>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{padding:"12px 20px",borderTop:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:C.surface}}>
              <div style={{display:"flex",gap:20}}>
                <span style={{fontSize:12,color:C.sub}}>Entradas: <strong style={{color:C.success}}>R$ {fmt(filtered.filter(l=>l.tipo==="Entrada").reduce((s,l)=>s+l.valor,0))}</strong></span>
                <span style={{fontSize:12,color:C.sub}}>Saídas: <strong style={{color:C.danger}}>R$ {fmt(filtered.filter(l=>l.tipo==="Saída").reduce((s,l)=>s+l.valor,0))}</strong></span>
              </div>
              <span style={{fontSize:12,color:C.muted}}>{filtered.length} lançamentos</span>
            </div>
          </>
        )}

        {/* ═══ ABA: METAS ═══ */}
        {activeTab==="metas"&&(
          <div style={{padding:"24px",display:"flex",flexDirection:"column" as const,gap:16}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16}}>
              {METAS.map(m=>{
                const pct = Math.min((m.real/m.meta)*100,130);
                const ok  = m.real>=m.meta;
                const cor = ok?C.success:pct>=80?C.amber:C.danger;
                return (
                  <ChartCard key={m.label} title={m.label} accentColor={cor}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
                      <div>
                        <p style={{fontSize:28,fontWeight:900,color:cor,margin:"0 0 4px",letterSpacing:"-0.5px"}}>
                          {m.unit==="R$"?`R$ ${fmt(m.real)}`:`${m.real}${m.unit}`}
                        </p>
                        <p style={{fontSize:12,color:C.muted,margin:0}}>
                          Meta: {m.unit==="R$"?`R$ ${fmt(m.meta)}`:`${m.meta}${m.unit}`}
                        </p>
                      </div>
                      <div style={{width:52,height:52,borderRadius:14,background:ok?"#F0FDF4":"#FFFBEB",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>
                        {ok?"🎯":"📊"}
                      </div>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                      <span style={{fontSize:12,color:C.muted,fontWeight:600}}>Atingimento</span>
                      <span style={{fontSize:14,fontWeight:800,color:cor}}>{pct.toFixed(0)}%</span>
                    </div>
                    <div style={{height:10,borderRadius:10,background:C.border,overflow:"hidden",marginBottom:10}}>
                      <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:`linear-gradient(90deg,${cor},${cor}cc)`,borderRadius:10,transition:"width 1s ease"}}/>
                    </div>
                    {ok&&(
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <CheckCircle2 size={13} color={C.success}/>
                        <span style={{fontSize:12,color:C.success,fontWeight:600}}>
                          Meta superada em {((m.real-m.meta)/m.meta*100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </ChartCard>
                );
              })}
            </div>

            <ChartCard title="Comparativo Trimestral — Receita Mensal" subtitle="Evolução com linha de meta" accentColor={C.blueM} fullWidth>
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={SERIE_MENSAL.filter(d=>d.receita>0)} margin={{top:5,right:10,left:-10,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                  <XAxis dataKey="mes" tick={{fontSize:12,fill:C.muted}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false} tickFormatter={v=>`R$ ${(v/1000).toFixed(0)}k`}/>
                  <Tooltip content={<ChartTip/>}/>
                  <ReferenceLine y={45000} stroke={C.blueM} strokeDasharray="6 3" label={{value:"Meta R$ 45k",fill:C.blueM,fontSize:11,position:"top"}}/>
                  <Bar dataKey="receita" name="Receita" fill={C.success} radius={[6,6,0,0]} maxBarSize={60}/>
                  <Line type="monotone" dataKey="lucro" name="Lucro" stroke={C.blueM} strokeWidth={2.5} dot={{r:5,fill:C.blueM}}/>
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ═══ ABA: CONTAS ═══ */}
        {activeTab==="contas"&&(
          <div style={{padding:"24px",display:"flex",flexDirection:"column" as const,gap:16}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:14}}>
              {CONTAS.map(ct=>{
                const pct=(ct.saldo/saldoTotal)*100;
                return (
                  <ChartCard key={ct.nome} title={ct.nome} subtitle={ct.banco} accentColor={ct.cor}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
                      <div style={{width:48,height:48,borderRadius:14,background:`${ct.cor}14`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>
                        {ct.icon}
                      </div>
                      <span style={{fontSize:28,fontWeight:900,color:ct.cor,letterSpacing:"-0.5px"}}>{fmtBRL(ct.saldo)}</span>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                      <span style={{fontSize:12,color:C.muted}}>% do total consolidado</span>
                      <span style={{fontSize:12,fontWeight:700,color:ct.cor}}>{pct.toFixed(0)}%</span>
                    </div>
                    <div style={{height:7,borderRadius:7,background:C.border,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${pct}%`,background:ct.cor,borderRadius:7,transition:"width 0.8s"}}/>
                    </div>
                  </ChartCard>
                );
              })}
            </div>

            <ChartCard title="Resumo Consolidado" subtitle="Visão financeira geral das contas" accentColor={C.blue} fullWidth>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
                {[
                  {l:"Saldo Total",    v:fmtBRL(saldoTotal),        c:C.blue,   icon:"🏦"},
                  {l:"A Receber",       v:"R$ 5.420",               c:C.success, icon:"📥"},
                  {l:"A Pagar",         v:fmtBRL(pendVal),          c:C.danger,  icon:"📤"},
                  {l:"Capital de Giro", v:fmtBRL(saldoTotal-pendVal),c:C.blueM, icon:"🔄"},
                ].map(it=>(
                  <div key={it.l} style={{background:C.surface,borderRadius:12,padding:"18px 16px",border:`1px solid ${C.border}`,textAlign:"center" as const}}>
                    <span style={{fontSize:28,display:"block",marginBottom:10}}>{it.icon}</span>
                    <p style={{fontSize:20,fontWeight:900,color:it.c,margin:"0 0 4px"}}>{it.v}</p>
                    <p style={{fontSize:12,color:C.muted,margin:0,fontWeight:600}}>{it.l}</p>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        )}
      </div>

      {modalOpen&&<ModalLanc onClose={()=>setModalOpen(false)}/>}

      <style>{`
        @media(max-width:1100px){
          div[style*="1fr 320px"]{grid-template-columns:1fr !important}
        }
        @media(max-width:900px){
          div[style*="1fr 1fr"]{grid-template-columns:1fr !important}
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr 1fr !important}
        }
        @media(max-width:600px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr !important}
          div[style*="repeat(auto-fit,minmax(260px"]{grid-template-columns:1fr !important}
          div[style*="repeat(auto-fit,minmax(280px"]{grid-template-columns:1fr !important}
        }
      `}</style>
    </div>
  );
}