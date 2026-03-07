// src/pages/adm/Relatorios.tsx
import { useState, useMemo, useEffect, useRef } from "react";
import {
  BarChart2, TrendingUp, TrendingDown, Users, ShoppingCart,
  Package, Wallet, FileText, Download, Eye,
  Calendar, ChevronDown, Printer, RefreshCw,
  ArrowUpRight, ArrowDownRight, Clock, Filter,
  X, CheckCircle2, AlertTriangle, Zap, Search,
  Table2, LayoutDashboard,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type ReportType = "vendas" | "estoque" | "clientes" | "financeiro" | "produtos" | "geral";
type Period     = "hoje" | "semana" | "mes" | "trimestre" | "ano" | "custom";
type ViewMode   = "grid" | "list";

interface ReportCard {
  key:       ReportType;
  title:     string;
  desc:      string;
  icon:      React.ElementType;
  accent:    string;
  bg:        string;
  badge:     string;
  badgeColor:string;
}

interface KpiItem   { label: string; value: string; trend: number; }
interface TableRow  { [key: string]: string | number; }
interface TableConf { headers: string[]; rows: TableRow[]; }

// ─── Paleta ORIGINAL (sem nenhuma alteração) ──────────────────────────────────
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
};

// ─── Sparkline SVG ────────────────────────────────────────────────────────────
function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 64, h = 24;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 4) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = `M ${pts[0]} L ${pts.slice(1).join(" L ")} L ${w},${h} L 0,${h} Z`;
  const uid  = color.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg width={w} height={h} style={{ overflow:"visible", flexShrink:0 }}>
      <defs>
        <linearGradient id={`sp${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sp${uid})`}/>
      <polyline points={pts.join(" ")} fill="none" stroke={color}
        strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"/>
      <circle cx={pts[pts.length-1].split(",")[0]} cy={pts[pts.length-1].split(",")[1]}
        r="2.5" fill={color}/>
    </svg>
  );
}

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimCounter({ value }: { value: string }) {
  const [disp, setDisp] = useState(value);
  const numMatch = value.match(/[\d.]+/);
  const raw = numMatch ? parseFloat(numMatch[0].replace(/\./g, "")) : null;

  useEffect(() => {
    if (!raw) { setDisp(value); return; }
    let start = 0;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 650, 1);
      const e = 1 - Math.pow(1 - p, 3);
      const cur = raw * e;
      const fmt = raw >= 1000
        ? cur.toLocaleString("pt-BR", { maximumFractionDigits:0 })
        : cur.toLocaleString("pt-BR", { maximumFractionDigits:1 });
      setDisp(value.replace(/[\d.,]+/, fmt));
      if (p < 1) requestAnimationFrame(step); else setDisp(value);
    };
    requestAnimationFrame(step);
  }, [value]);

  return <>{disp}</>;
}

// ─── Sparkline data ───────────────────────────────────────────────────────────
const SPARKLINES: Record<ReportType, number[]> = {
  vendas:     [28,34,31,42,38,45,41,52,47,58,54,62],
  estoque:    [95,92,88,91,87,84,90,86,83,85,82,84],
  clientes:   [210,225,218,240,255,248,262,270,258,274,268,280],
  financeiro: [12,18,15,22,19,28,24,32,29,38,34,42],
  produtos:   [5,7,6,8,9,7,10,9,8,11,10,12],
  geral:      [30,38,35,44,40,50,46,55,51,60,56,65],
};

// ─── REPORT DATA ──────────────────────────────────────────────────────────────
const REPORT_DATA: Record<ReportType, {
  kpis: KpiItem[]; table: TableConf; summary: string; completion: number;
}> = {
  vendas: {
    summary:"Desempenho de vendas no período selecionado, incluindo receita bruta, ticket médio e principais vendedores.",
    completion:97,
    kpis:[
      {label:"Receita Bruta",  value:"R$ 38.740",trend:+12.4},
      {label:"Nº de Vendas",   value:"147",       trend:+8.2 },
      {label:"Ticket Médio",   value:"R$ 263,54", trend:+3.8 },
      {label:"Cancelamentos",  value:"6",          trend:-2.1 },
    ],
    table:{
      headers:["Data","Produto","Cliente","Qtd","Valor","Método","Status"],
      rows:[
        {Data:"05/03/2025",Produto:"Antena Parabólica 90cm", Cliente:"João Silva",      Qtd:1,Valor:"R$ 349,90", Método:"PIX",        Status:"Concluída"},
        {Data:"05/03/2025",Produto:"Receptor Digital HD",    Cliente:"Maria Santos",    Qtd:2,Valor:"R$ 999,80", Método:"Cartão 2x",  Status:"Concluída"},
        {Data:"04/03/2025",Produto:"Cabo HDMI 5m",           Cliente:"Carlos Oliveira", Qtd:3,Valor:"R$ 239,70", Método:"Dinheiro",   Status:"Concluída"},
        {Data:"04/03/2025",Produto:"LNB Banda KU",           Cliente:"Ana Lima",        Qtd:1,Valor:"R$ 59,90",  Método:"PIX",        Status:"Concluída"},
        {Data:"03/03/2025",Produto:"Receptor IPTV 4K",       Cliente:"Pedro Costa",     Qtd:1,Valor:"R$ 749,00", Método:"Cartão 12x", Status:"Pendente" },
        {Data:"03/03/2025",Produto:'Suporte TV 55"',         Cliente:"Fernanda Rocha",  Qtd:2,Valor:"R$ 259,80", Método:"Dinheiro",   Status:"Concluída"},
        {Data:"02/03/2025",Produto:"Antena Digital Interna", Cliente:"Lucas Mendes",    Qtd:1,Valor:"R$ 89,90",  Método:"PIX",        Status:"Cancelada"},
      ],
    },
  },
  estoque:{
    summary:"Situação atual do inventário, alertas de reposição e movimentações do período.",
    completion:84,
    kpis:[
      {label:"Total em Estoque",value:"832 un",  trend:+2.1 },
      {label:"Valor Inventário", value:"R$ 47.2k",trend:-1.3 },
      {label:"Itens Críticos",   value:"3",       trend:+50.0},
      {label:"Giro Médio",       value:"18 dias", trend:-5.0 },
    ],
    table:{
      headers:["Código","Produto","Categoria","Qtd","Mín","Status","Valor Total"],
      rows:[
        {Código:"ANT-001",Produto:"Antena Parabólica 90cm", Categoria:"Antenas",    Qtd:3, Mín:10,Status:"Crítico","Valor Total":"R$ 569,70"  },
        {Código:"REC-002",Produto:"Receptor Digital HD",    Categoria:"Receptores", Qtd:7, Mín:10,Status:"Baixo",  "Valor Total":"R$ 2.093,00"},
        {Código:"CAB-003",Produto:"Cabo Coaxial RG6",       Categoria:"Cabos",      Qtd:9, Mín:10,Status:"Baixo",  "Valor Total":"R$ 787,50"  },
        {Código:"SUP-004",Produto:'Suporte TV 55"',         Categoria:"Suportes",   Qtd:15,Mín:5, Status:"Normal", "Valor Total":"R$ 1.198,50"},
        {Código:"LNB-005",Produto:"LNB Banda KU Universal", Categoria:"Antenas",    Qtd:22,Mín:10,Status:"Normal", "Valor Total":"R$ 767,80"  },
        {Código:"CAB-006",Produto:"Cabo HDMI 5m",           Categoria:"Cabos",      Qtd:48,Mín:15,Status:"Excesso","Valor Total":"R$ 1.915,20"},
        {Código:"REC-008",Produto:"Receptor IPTV 4K",       Categoria:"Receptores", Qtd:12,Mín:5, Status:"Normal", "Valor Total":"R$ 5.508,00"},
      ],
    },
  },
  clientes:{
    summary:"Base de clientes, segmentação por tier e comportamento de compra no período.",
    completion:90,
    kpis:[
      {label:"Total Clientes",  value:"318",      trend:+5.0 },
      {label:"Clientes Ativos", value:"274",      trend:+3.2 },
      {label:"Clientes VIP",    value:"12",       trend:+20.0},
      {label:"Ticket Médio",    value:"R$ 1.247", trend:+8.4 },
    ],
    table:{
      headers:["Cliente","Cidade","Compras","Total Gasto","Última Compra","Tier","Status"],
      rows:[
        {Cliente:"Carlos Oliveira",Cidade:"Parnaíba — PI",Compras:12,"Total Gasto":"R$ 8.320,00","Última Compra":"01/03/2025",Tier:"VIP",    Status:"Ativo"  },
        {Cliente:"Fernanda Rocha", Cidade:"Teresina — PI",Compras:9, "Total Gasto":"R$ 5.300,00","Última Compra":"27/02/2025",Tier:"VIP",    Status:"Ativo"  },
        {Cliente:"Maria Santos",   Cidade:"Teresina — PI",Compras:3, "Total Gasto":"R$ 4.750,00","Última Compra":"02/03/2025",Tier:"Ouro",   Status:"Ativo"  },
        {Cliente:"Camila Ferreira",Cidade:"Teresina — PI",Compras:6, "Total Gasto":"R$ 3.120,00","Última Compra":"03/03/2025",Tier:"Ouro",   Status:"Ativo"  },
        {Cliente:"João Silva",     Cidade:"Teresina — PI",Compras:7, "Total Gasto":"R$ 2.140,00","Última Compra":"04/03/2025",Tier:"Ouro",   Status:"Ativo"  },
        {Cliente:"Ana Lima",       Cidade:"Floriano — PI", Compras:5, "Total Gasto":"R$ 1.890,50","Última Compra":"28/02/2025",Tier:"Prata",  Status:"Ativo"  },
        {Cliente:"Pedro Costa",    Cidade:"Picos — PI",    Compras:2, "Total Gasto":"R$ 640,00",  "Última Compra":"20/02/2025",Tier:"Bronze", Status:"Inativo"},
      ],
    },
  },
  financeiro:{
    summary:"Fluxo de caixa, receitas, despesas e margem de lucro consolidada do período.",
    completion:108,
    kpis:[
      {label:"Receita Líquida",value:"R$ 38.740",trend:+12.4},
      {label:"Despesas",       value:"R$ 22.100",trend:+4.1 },
      {label:"Lucro Líquido",  value:"R$ 16.640",trend:+24.8},
      {label:"Margem Líquida", value:"42,9%",    trend:+5.6 },
    ],
    table:{
      headers:["Data","Descrição","Tipo","Categoria","Valor","Saldo"],
      rows:[
        {Data:"05/03/2025",Descrição:"Vendas do dia",     Tipo:"Entrada",Categoria:"Vendas", Valor:"R$ 4.320,00",Saldo:"R$ 68.420,00"},
        {Data:"05/03/2025",Descrição:"Fornecedor Inova",  Tipo:"Saída",  Categoria:"Compras",Valor:"R$ 2.100,00",Saldo:"R$ 66.320,00"},
        {Data:"04/03/2025",Descrição:"Vendas do dia",     Tipo:"Entrada",Categoria:"Vendas", Valor:"R$ 3.890,00",Saldo:"R$ 62.430,00"},
        {Data:"04/03/2025",Descrição:"Aluguel loja",      Tipo:"Saída",  Categoria:"Fixo",   Valor:"R$ 3.500,00",Saldo:"R$ 58.930,00"},
        {Data:"03/03/2025",Descrição:"Vendas do dia",     Tipo:"Entrada",Categoria:"Vendas", Valor:"R$ 6.140,00",Saldo:"R$ 65.070,00"},
        {Data:"03/03/2025",Descrição:"Pró-labore sócios", Tipo:"Saída",  Categoria:"Pessoal",Valor:"R$ 8.000,00",Saldo:"R$ 57.070,00"},
        {Data:"02/03/2025",Descrição:"Vendas do dia",     Tipo:"Entrada",Categoria:"Vendas", Valor:"R$ 2.780,00",Saldo:"R$ 59.850,00"},
      ],
    },
  },
  produtos:{
    summary:"Desempenho do catálogo de produtos, ranking de vendas e análise de margem.",
    completion:95,
    kpis:[
      {label:"Produtos Ativos",value:"9 / 10",    trend:0    },
      {label:"Mais Vendido",   value:"Receptor 4K",trend:+32.0},
      {label:"Melhor Margem",  value:"LNB KU 42%", trend:+2.0 },
      {label:"Estoque Parado", value:"R$ 1.9k",   trend:-8.0 },
    ],
    table:{
      headers:["Código","Produto","Preço","Custo","Margem","Vendas","Receita","Status"],
      rows:[
        {Código:"REC-008",Produto:"Receptor IPTV 4K",      Preço:"R$ 749,00",Custo:"R$ 459,00",Margem:"38,7%",Vendas:24,Receita:"R$ 17.976,00",Status:"Ativo"  },
        {Código:"ANT-001",Produto:"Antena Parabólica 90cm", Preço:"R$ 349,90",Custo:"R$ 189,90",Margem:"45,7%",Vendas:31,Receita:"R$ 10.846,90",Status:"Ativo"  },
        {Código:"REC-002",Produto:"Receptor Digital HD",    Preço:"R$ 499,90",Custo:"R$ 299,00",Margem:"40,2%",Vendas:18,Receita:"R$ 8.998,20", Status:"Ativo"  },
        {Código:"CAB-003",Produto:"Cabo Coaxial RG6",       Preço:"R$ 159,90",Custo:"R$ 87,50", Margem:"45,3%",Vendas:42,Receita:"R$ 6.715,80", Status:"Ativo"  },
        {Código:"SUP-004",Produto:'Suporte TV 55"',         Preço:"R$ 129,90",Custo:"R$ 79,90", Margem:"38,5%",Vendas:28,Receita:"R$ 3.637,20", Status:"Ativo"  },
        {Código:"LNB-005",Produto:"LNB Banda KU Universal", Preço:"R$ 59,90", Custo:"R$ 34,90", Margem:"41,7%",Vendas:55,Receita:"R$ 3.294,50", Status:"Ativo"  },
        {Código:"SUP-009",Produto:"Suporte de Parede Fixo", Preço:"R$ 99,90", Custo:"R$ 59,90", Margem:"40,0%",Vendas:0, Receita:"R$ 0,00",     Status:"Inativo"},
      ],
    },
  },
  geral:{
    summary:"Visão consolidada do negócio com os principais indicadores operacionais e financeiros.",
    completion:102,
    kpis:[
      {label:"Faturamento Total",value:"R$ 38.740",trend:+12.4},
      {label:"Vendas Realizadas",value:"147",       trend:+8.2 },
      {label:"Clientes Ativos",  value:"274",       trend:+3.2 },
      {label:"Lucro Estimado",   value:"R$ 16.640", trend:+24.8},
    ],
    table:{
      headers:["Indicador","Período Atual","Período Anterior","Variação","Meta","Atingimento"],
      rows:[
        {Indicador:"Faturamento",      "Período Atual":"R$ 38.740","Período Anterior":"R$ 34.469",Variação:"+12,4%",Meta:"R$ 40.000",Atingimento:"96,9%" },
        {Indicador:"Nº de Vendas",     "Período Atual":"147",      "Período Anterior":"136",      Variação:"+8,1%", Meta:"150",      Atingimento:"98,0%" },
        {Indicador:"Ticket Médio",     "Período Atual":"R$ 263,54","Período Anterior":"R$ 253,45",Variação:"+3,9%", Meta:"R$ 250",   Atingimento:"105,4%"},
        {Indicador:"Clientes Novos",   "Período Atual":"18",       "Período Anterior":"14",       Variação:"+28,6%",Meta:"20",       Atingimento:"90,0%" },
        {Indicador:"Taxa de Conversão","Período Atual":"68,2%",    "Período Anterior":"64,1%",    Variação:"+6,4%", Meta:"70%",      Atingimento:"97,4%" },
        {Indicador:"Margem Líquida",   "Período Atual":"42,9%",    "Período Anterior":"40,6%",    Variação:"+5,7%", Meta:"40%",      Atingimento:"107,3%"},
        {Indicador:"NPS Clientes",     "Período Atual":"72",       "Período Anterior":"68",       Variação:"+5,9%", Meta:"70",       Atingimento:"102,9%"},
      ],
    },
  },
};

const REPORT_CARDS: ReportCard[] = [
  {key:"geral",      title:"Relatório Geral",       desc:"Visão 360° do negócio",             icon:BarChart2,    accent:C.blue,    bg:"#EFF6FF",badge:"Completo",    badgeColor:C.blueM  },
  {key:"vendas",     title:"Relatório de Vendas",   desc:"Faturamento e conversões",          icon:ShoppingCart, accent:C.orange,  bg:"#FFFBEB",badge:"Diário",      badgeColor:"#D97706"},
  {key:"financeiro", title:"Fluxo de Caixa",        desc:"Receitas, despesas e lucro",        icon:Wallet,       accent:C.success, bg:"#F0FDF4",badge:"Gerencial",   badgeColor:"#059669"},
  {key:"estoque",    title:"Relatório de Estoque",  desc:"Inventário e alertas de reposição", icon:Package,      accent:C.danger,  bg:"#FEF2F2",badge:"Operacional", badgeColor:"#DC2626"},
  {key:"clientes",   title:"Relatório de Clientes", desc:"Base, segmentação e comportamento", icon:Users,        accent:C.purple,  bg:"#F5F3FF",badge:"CRM",         badgeColor:"#7C3AED"},
  {key:"produtos",   title:"Catálogo & Performance",desc:"Ranking, margem e giro de produtos",icon:TrendingUp,   accent:C.cyan,    bg:"#ECFEFF",badge:"Catálogo",    badgeColor:C.cyan   },
];

const PERIOD_LABELS: Record<Period,string> = {
  hoje:"Hoje",semana:"Últimos 7 dias",mes:"Este mês",
  trimestre:"Este trimestre",ano:"Este ano",custom:"Personalizado",
};

// ─── Status Badge — IDÊNTICO ao original ─────────────────────────────────────
function StatusBadge({value}:{value:string}) {
  const map:Record<string,{c:string;bg:string;border:string}> = {
    "Concluída":{c:"#059669",bg:"#F0FDF4",border:"#A7F3D0"},
    "Pendente": {c:"#D97706",bg:"#FFFBEB",border:"#FDE68A"},
    "Cancelada":{c:"#DC2626",bg:"#FEF2F2",border:"#FECACA"},
    "Ativo":    {c:C.success,bg:"#F0FDF4",border:"#A7F3D0"},
    "Inativo":  {c:C.danger, bg:"#FEF2F2",border:"#FECACA"},
    "Crítico":  {c:"#DC2626",bg:"#FEF2F2",border:"#FECACA"},
    "Baixo":    {c:"#D97706",bg:"#FFFBEB",border:"#FDE68A"},
    "Normal":   {c:C.success,bg:"#F0FDF4",border:"#A7F3D0"},
    "Excesso":  {c:"#7C3AED",bg:"#F5F3FF",border:"#DDD6FE"},
    "VIP":      {c:"#D97706",bg:"#FFFBEB",border:"#FDE68A"},
    "Ouro":     {c:C.blueM,  bg:"#EFF6FF",border:"#BFDBFE"},
    "Prata":    {c:"#475569",bg:"#F1F5F9",border:"#CBD5E1"},
    "Bronze":   {c:"#92400E",bg:"#FFFBEB",border:"#FDE68A"},
    "Entrada":  {c:C.success,bg:"#F0FDF4",border:"#A7F3D0"},
    "Saída":    {c:C.danger, bg:"#FEF2F2",border:"#FECACA"},
  };
  const s = map[String(value)];
  if (!s) return <span style={{fontSize:12,color:C.sub}}>{String(value)}</span>;
  return (
    <span style={{fontSize:11,fontWeight:700,color:s.c,background:s.bg,
      border:`1px solid ${s.border}`,borderRadius:20,padding:"4px 11px",
      display:"inline-flex",alignItems:"center",gap:5,whiteSpace:"nowrap" as const}}>
      <div style={{width:5,height:5,borderRadius:"50%",background:s.c}}/>
      {String(value)}
    </span>
  );
}

// ─── KPI Card — IDÊNTICO ao original + sparkline no rodapé ───────────────────
function KpiCard({label,value,icon,accent,trend,trendNote,sparkData}:{
  label:string;value:string;icon:React.ElementType;accent:string;
  trend:number;trendNote:string;sparkData:number[];
}) {
  const [hov,setHov] = useState(false);
  const up = trend >= 0;
  const Icon = icon;
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:C.card,borderRadius:16,padding:"22px 22px 18px",
        border:`1px solid ${hov?accent+"44":C.border}`,
        boxShadow:hov?`0 6px 24px ${accent}18`:"0 1px 4px rgba(15,23,42,0.06)",
        display:"flex",flexDirection:"column",gap:14,
        transition:"all 0.2s",cursor:"default",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,
        background:`linear-gradient(90deg,${accent},${accent}66)`,
        borderRadius:"16px 16px 0 0"}}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div style={{width:44,height:44,borderRadius:12,background:`${accent}12`,
          display:"flex",alignItems:"center",justifyContent:"center"}}>
          <Icon size={22} color={accent}/>
        </div>
        <span style={{display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,
          padding:"3px 8px",borderRadius:20,
          background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
          {up?<TrendingUp size={10}/>:<TrendingDown size={10}/>}{up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>
          <AnimCounter value={value}/>
        </div>
        <div style={{fontSize:13,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div>
      </div>
      <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:10}}>
        <div style={{flex:1}}>
          <div style={{height:3,borderRadius:3,background:C.border,overflow:"hidden",marginBottom:4}}>
            <div style={{height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,
              background:`linear-gradient(90deg,${accent},${accent}aa)`,
              borderRadius:3,transition:"width 0.6s"}}/>
          </div>
          <span style={{fontSize:11,color:C.muted,whiteSpace:"nowrap" as const}}>{trendNote}</span>
        </div>
        <Sparkline data={sparkData} color={accent}/>
      </div>
    </div>
  );
}

// ─── PDF — recebe TODOS os dados reais, sem limite de linhas ──────────────────
function generatePDF(
  type:ReportType,period:Period,customFrom:string,customTo:string,
  realData:{kpis:KpiItem[];table:TableConf;summary:string;completion:number},
) {
  const data         = realData;
  const card         = REPORT_CARDS.find(c=>c.key===type)!;
  const periodoLabel = period==="custom"?`${customFrom} até ${customTo}`:PERIOD_LABELS[period];
  const total        = data.table.rows.length;

  const badgeColors:Record<string,string> = {
    "Concluída":"#059669","Pendente":"#D97706","Cancelada":"#DC2626",
    "Ativo":"#059669","Inativo":"#DC2626","Crítico":"#DC2626",
    "Baixo":"#D97706","Normal":"#059669","Excesso":"#7C3AED",
    "VIP":"#D97706","Ouro":"#2563EB","Prata":"#475569","Bronze":"#92400E",
    "Entrada":"#059669","Saída":"#DC2626",
  };
  const badgeBg:Record<string,string> = {
    "Concluída":"#D1FAE5","Pendente":"#FEF3C7","Cancelada":"#FEE2E2",
    "Ativo":"#D1FAE5","Inativo":"#FEE2E2","Crítico":"#FEE2E2",
    "Baixo":"#FEF3C7","Normal":"#D1FAE5","Excesso":"#EDE9FE",
    "VIP":"#FEF3C7","Ouro":"#DBEAFE","Prata":"#F1F5F9","Bronze":"#FEF3C7",
    "Entrada":"#D1FAE5","Saída":"#FEE2E2",
  };

  const kpiHtml = data.kpis.map(k => {
    const up = k.trend >= 0;
    return `<div style="flex:1;min-width:140px;background:#fff;border:1.5px solid #E8EDF4;border-radius:16px;
                padding:18px 20px;position:relative;overflow:hidden;box-shadow:0 1px 4px rgba(15,23,42,0.06)">
      <div style="position:absolute;top:0;left:0;right:0;height:3px;background:${card.accent};
                  border-radius:16px 16px 0 0"></div>
      <p style="font-size:11px;color:#64748B;font-weight:600;margin:0 0 4px;
                text-transform:uppercase;letter-spacing:0.07em">${k.label}</p>
      <p style="font-size:26px;font-weight:900;color:${card.accent};margin:0 0 8px;
                line-height:1;letter-spacing:-0.5px">${k.value}</p>
      <span style="font-size:11px;font-weight:700;color:${up?"#16A34A":"#DC2626"};
                   background:${up?"#DCFCE7":"#FEE2E2"};border-radius:20px;padding:3px 8px">
        ${up?"▲":"▼"} ${Math.abs(k.trend)}%
      </span>
    </div>`;
  }).join("");

  const theadHtml = data.table.headers.map(h =>
    `<th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:700;color:#64748B;
               background:#F8FAFC;border-bottom:2px solid #E8EDF4;white-space:nowrap;
               letter-spacing:0.07em;text-transform:uppercase">${h}</th>`
  ).join("");

  const tbodyHtml = data.table.rows.map((row,i) => {
    const cells = data.table.headers.map(h => {
      const val = String(row[h]??"");
      const isB = badgeColors[val];
      return `<td style="padding:11px 14px;font-size:13px;border-bottom:1px solid #F1F5F9;
                         color:#0F172A;font-weight:500">
        ${isB?`<span style="font-size:11px;font-weight:700;color:${badgeColors[val]};background:${badgeBg[val]};border-radius:20px;padding:4px 11px">${val}</span>`:val}
      </td>`;
    }).join("");
    return `<tr style="background:${i%2===0?"#fff":"#FAFBFF"}">${cells}</tr>`;
  }).join("");

  const now       = new Date();
  const printDate = now.toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
  const printTime = now.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});

  const html = `<!DOCTYPE html><html lang="pt-BR">
<head><meta charset="UTF-8"/><title>${card.title} — Casa das Antenas</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;background:#fff;
       -webkit-print-color-adjust:exact;print-color-adjust:exact}
  @media print{
    .no-print{display:none!important}
    @page{margin:14mm 12mm;size:A4 landscape}
    thead{display:table-header-group}
    tfoot{display:table-footer-group}
    tbody tr{page-break-inside:avoid}
  }
  @media screen{body{padding:32px;background:#B8C4D4;min-height:100vh}}
</style></head>
<body>
<div class="no-print" style="position:fixed;top:20px;right:20px;z-index:99;display:flex;gap:10px">
  <button onclick="window.print()"
    style="display:flex;align-items:center;gap:8px;background:#1B3A8A;color:#fff;border:none;
           border-radius:11px;padding:11px 22px;font-size:14px;font-weight:700;cursor:pointer;
           font-family:inherit;box-shadow:0 4px 16px rgba(27,58,138,0.35)">
    🖨️ Imprimir / Salvar PDF
  </button>
  <button onclick="window.close()"
    style="background:#fff;color:#475569;border:1px solid #E8EDF4;border-radius:11px;
           padding:11px 18px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit">
    ✕ Fechar
  </button>
</div>
<div style="max-width:960px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;
            box-shadow:0 8px 32px rgba(15,23,42,0.14)">
  <div style="background:linear-gradient(130deg,#1B3A8A 0%,#1E40AF 50%,#2563EB 100%);
              padding:24px 36px;position:relative;overflow:hidden">
    <div style="position:absolute;right:-30px;top:-30px;width:180px;height:180px;border-radius:50%;
                background:rgba(255,255,255,0.06);pointer-events:none"></div>
    <div style="position:absolute;right:60px;bottom:-40px;width:120px;height:120px;border-radius:50%;
                background:rgba(255,255,255,0.04);pointer-events:none"></div>
    <div style="position:absolute;left:-20px;top:-20px;width:100px;height:100px;border-radius:50%;
                background:rgba(245,166,35,0.14);pointer-events:none"></div>
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;position:relative">
      <div style="display:flex;align-items:center;gap:16px">
        <div style="width:52px;height:52px;border-radius:14px;background:rgba(255,255,255,0.15);
                    display:flex;align-items:center;justify-content:center;font-size:26px;
                    border:2px solid rgba(255,255,255,0.25)">📡</div>
        <div>
          <p style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.70);margin:0 0 2px;
                    text-transform:uppercase;letter-spacing:0.1em">Casa das Antenas</p>
          <p style="font-size:22px;font-weight:900;color:#fff;margin:0;letter-spacing:-0.3px">${card.title}</p>
          <p style="font-size:12px;color:rgba(255,255,255,0.75);margin:6px 0 0">${data.summary}</p>
        </div>
      </div>
      <div style="text-align:right">
        <div style="display:inline-block;background:rgba(255,255,255,0.12);
                    border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:10px 16px">
          <p style="font-size:10px;font-weight:700;color:rgba(255,255,255,0.65);margin:0 0 4px;
                    text-transform:uppercase;letter-spacing:0.08em">Período</p>
          <p style="font-size:14px;font-weight:800;color:#fff;margin:0">${periodoLabel}</p>
        </div>
        <p style="font-size:11px;color:rgba(255,255,255,0.55);margin:8px 0 0">
          Gerado em ${printDate} às ${printTime}
        </p>
      </div>
    </div>
  </div>
  <div style="background:#F5A623;padding:8px 36px;display:flex;align-items:center;gap:8px">
    <span style="font-size:12px;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:0.08em">
      ★ Relatório Oficial — Sistema de Gestão Casa das Antenas
    </span>
    <span style="margin-left:auto;font-size:11px;font-weight:600;color:rgba(255,255,255,0.85)">
      Documento confidencial · uso interno
    </span>
  </div>
  <div style="padding:32px 36px">
    <p style="font-size:12px;font-weight:700;color:#94A3B8;text-transform:uppercase;
              letter-spacing:0.10em;margin:0 0 14px">📊 Indicadores Chave</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:28px">${kpiHtml}</div>
    <div style="height:1px;background:linear-gradient(90deg,${card.accent}44,transparent);margin-bottom:24px"></div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <p style="font-size:12px;font-weight:700;color:#94A3B8;text-transform:uppercase;
                letter-spacing:0.10em;margin:0">📋 Dados Detalhados</p>
      <span style="font-size:11px;font-weight:600;color:#1B3A8A;background:#EFF6FF;
                   border:1px solid #BFDBFE;border-radius:20px;padding:3px 12px">
        ${total} registro${total!==1?"s":""} no total
      </span>
    </div>
    <div style="border:1.5px solid #E8EDF4;border-radius:14px;overflow:hidden;
                box-shadow:0 2px 12px rgba(15,23,42,0.06)">
      <table style="width:100%;border-collapse:collapse">
        <thead><tr>${theadHtml}</tr></thead>
        <tbody>${tbodyHtml}</tbody>
        <tfoot>
          <tr>
            <td colspan="${data.table.headers.length}"
              style="padding:10px 14px;font-size:11px;color:#94A3B8;background:#F8FAFC;
                     border-top:2px solid #E8EDF4;text-align:right">
              Total: <strong style="color:#0F172A">${total}</strong> registros exibidos
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
    <div style="margin-top:32px;padding-top:20px;border-top:1px solid #EEF2F8;
                display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
      <div>
        <p style="font-size:12px;font-weight:700;color:#0F172A;margin:0 0 2px">
          Casa das Antenas — Sistema de Gestão v3.0
        </p>
        <p style="font-size:11px;color:#94A3B8;margin:0">
          Documento gerado automaticamente. Dados sujeitos à auditoria interna.
        </p>
      </div>
      <div style="text-align:right">
        <p style="font-size:12px;color:#64748B;margin:0">
          Página <strong>1</strong> de <strong>1</strong>
        </p>
        <p style="font-size:11px;color:#94A3B8;margin:2px 0 0">${printDate}</p>
      </div>
    </div>
  </div>
</div>
<script>window.addEventListener('load',()=>setTimeout(()=>window.print(),400))</script>
</body></html>`;

  const win = window.open("","_blank","width=1200,height=900");
  if (!win){alert("Permita pop-ups para gerar o PDF.");return;}
  win.document.write(html);
  win.document.close();
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
export default function Relatorios() {
  const [period,       setPeriod]       = useState<Period>("mes");
  const [customFrom,   setCustomFrom]   = useState("");
  const [customTo,     setCustomTo]     = useState("");
  const [activeReport, setActiveReport] = useState<ReportType|null>(null);
  const [periodOpen,   setPeriodOpen]   = useState(false);
  const [loading,      setLoading]      = useState<ReportType|null>(null);
  const [search,       setSearch]       = useState("");
  const [viewMode,     setViewMode]     = useState<ViewMode>("grid");
  const [filterCat,    setFilterCat]    = useState("Todos");
  const previewRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(()=>
    ["Todos",...Array.from(new Set(REPORT_CARDS.map(c=>c.badge)))],[]);

  const filtered = useMemo(()=>
    REPORT_CARDS.filter(c=>{
      const mS = c.title.toLowerCase().includes(search.toLowerCase())||
                 c.desc.toLowerCase().includes(search.toLowerCase());
      const mC = filterCat==="Todos"||c.badge===filterCat;
      return mS&&mC;
    }),[search,filterCat]);

  const preview     = useMemo(()=>activeReport?REPORT_DATA[activeReport]:null,[activeReport]);
  const previewCard = useMemo(()=>activeReport?REPORT_CARDS.find(c=>c.key===activeReport)!:null,[activeReport]);

  const handleGenerate = (type:ReportType,e?:React.MouseEvent) => {
    e?.stopPropagation();
    setLoading(type);
    const realData = REPORT_DATA[type]; // ← substitua pela chamada real da API
    setTimeout(()=>{generatePDF(type,period,customFrom,customTo,realData);setLoading(null);},600);
  };

  const handleSelect = (key:ReportType) => {
    setActiveReport(prev=>prev===key?null:key);
    setTimeout(()=>previewRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),100);
  };

  const inp:React.CSSProperties = {
    background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,
    padding:"9px 14px",fontSize:13,color:C.text,outline:"none",
    fontFamily:"inherit",boxSizing:"border-box",transition:"border-color 0.15s",
  };

  const globalKpis = [
    {label:"Relatórios Gerados",value:"38",   icon:FileText,  accent:C.blue,   trend:+5.0, note:"este mês",      spark:[20,24,22,28,26,30,28,32,30,36,34,38]},
    {label:"Último Gerado",     value:"há 2h",icon:Clock,     accent:C.orange, trend:0,    note:"Vendas — Março", spark:[1,1,1,1,1,1,1,1,1,1,1,1]            },
    {label:"Tipos Disponíveis", value:"6",    icon:BarChart2, accent:C.success,trend:+20.0,note:"todos completos",spark:[3,3,4,4,5,5,5,5,6,6,6,6]            },
    {label:"Exportações PDF",   value:"12",   icon:Download,  accent:C.purple, trend:+9.0, note:"esta semana",    spark:[4,5,4,6,5,7,6,8,7,9,8,12]           },
  ];

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%"}}>

      {/* Hero Banner — IDÊNTICO ao original */}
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
            Central de <span style={{color:"#FDE68A"}}>Relatórios</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,
              background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/> 6 tipos disponíveis
            </span>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD"}}>
              <FileText size={12}/> Gere, visualize e exporte em PDF
            </span>
          </div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>
          <div style={{position:"relative"}}>
            <button onClick={()=>setPeriodOpen(v=>!v)}
              style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.12)",
                color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,
                padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
              <Calendar size={14}/> {PERIOD_LABELS[period]} <ChevronDown size={13}/>
            </button>
            {periodOpen&&(
              <>
                <div style={{position:"fixed",inset:0,zIndex:10}} onClick={()=>setPeriodOpen(false)}/>
                <div style={{position:"absolute",right:0,top:50,zIndex:20,background:C.card,
                  border:`1px solid ${C.border}`,borderRadius:14,
                  boxShadow:"0 8px 32px rgba(15,23,42,0.14)",overflow:"hidden",width:200,padding:4}}>
                  {(Object.keys(PERIOD_LABELS) as Period[]).map(p=>(
                    <button key={p} onClick={()=>{setPeriod(p);setPeriodOpen(false);}}
                      style={{width:"100%",display:"flex",alignItems:"center",gap:8,
                        padding:"9px 12px",border:"none",
                        background:period===p?"#EFF6FF":"transparent",
                        color:period===p?C.blue:C.text,
                        fontSize:13,fontWeight:period===p?700:500,
                        cursor:"pointer",fontFamily:"inherit",borderRadius:8,textAlign:"left" as const}}
                      onMouseEnter={e=>{if(period!==p)(e.currentTarget as HTMLElement).style.background="#F8FAFC";}}
                      onMouseLeave={e=>{if(period!==p)(e.currentTarget as HTMLElement).style.background="transparent";}}>
                      {period===p&&<span style={{color:C.blue,fontSize:10}}>●</span>}
                      {PERIOD_LABELS[p]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",
              border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,
              cursor:"pointer",fontFamily:"inherit",
              boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}
            onMouseEnter={e=>((e.currentTarget as HTMLElement).style.transform="translateY(-1px)")}
            onMouseLeave={e=>((e.currentTarget as HTMLElement).style.transform="translateY(0)")}>
            <Download size={15}/> Exportar Todos
          </button>
        </div>
      </div>

      {/* Período personalizado */}
      {period==="custom"&&(
        <div style={{display:"flex",alignItems:"center",gap:10,background:C.card,
          border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 18px",
          marginBottom:18,flexWrap:"wrap" as const}}>
          <Calendar size={15} color={C.blue}/>
          <span style={{fontSize:13,fontWeight:600,color:C.text}}>Período personalizado:</span>
          <input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)}
            style={{...inp,width:160}}
            onFocus={e=>(e.target.style.borderColor=C.blueM)}
            onBlur={e=>(e.target.style.borderColor=C.border)}/>
          <span style={{fontSize:13,color:C.muted}}>até</span>
          <input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)}
            style={{...inp,width:160}}
            onFocus={e=>(e.target.style.borderColor=C.blueM)}
            onBlur={e=>(e.target.style.borderColor=C.border)}/>
        </div>
      )}

      {/* KPI Cards — IDÊNTICOS ao original + sparkline */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22}}>
        {globalKpis.map(k=>(
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon}
            accent={k.accent} trend={k.trend} trendNote={k.note} sparkData={k.spark}/>
        ))}
      </div>

      {/* Grid de cards */}
      <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,
        boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden",
        marginBottom:activeReport?20:0}}>

        {/* Toolbar — search + filtro + view toggle + atualizar */}
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,
          display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>
          <div style={{position:"relative",flex:1,minWidth:180,maxWidth:260}}>
            <Search size={13} color={C.muted}
              style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)"}}/>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Pesquisar relatório…"
              style={{...inp,width:"100%",paddingLeft:32}}
              onFocus={e=>(e.target.style.borderColor=C.blueM)}
              onBlur={e=>(e.target.style.borderColor=C.border)}/>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap" as const}}>
            {categories.map(cat=>(
              <button key={cat} onClick={()=>setFilterCat(cat)}
                style={{fontSize:11,fontWeight:700,padding:"5px 12px",borderRadius:20,
                  border:`1px solid ${filterCat===cat?C.blue:C.border}`,
                  background:filterCat===cat?"#EFF6FF":"transparent",
                  color:filterCat===cat?C.blue:C.muted,
                  cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                {cat}
              </button>
            ))}
          </div>
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,
            borderRadius:9,overflow:"hidden",marginLeft:"auto"}}>
            {(["grid","list"] as ViewMode[]).map(v=>(
              <button key={v} onClick={()=>setViewMode(v)}
                style={{padding:"7px 11px",border:"none",
                  background:viewMode===v?C.blue:"transparent",
                  color:viewMode===v?"#fff":C.muted,
                  cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",
                  display:"flex",alignItems:"center",justifyContent:"center"}}>
                {v==="grid"?<LayoutDashboard size={14}/>:<Table2 size={14}/>}
              </button>
            ))}
          </div>
          <button style={{display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",
            border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 14px",
            cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit"}}>
            <RefreshCw size={12}/> Atualizar
          </button>
        </div>

        {/* Cards — LAYOUT 100% IDÊNTICO ao original */}
        <div style={{padding:16}}>
          {filtered.length===0?(
            <div style={{textAlign:"center" as const,padding:"48px 20px",color:C.muted}}>
              <Search size={28} style={{margin:"0 auto 12px",opacity:0.4,display:"block"}}/>
              <p style={{fontSize:14,margin:0}}>Nenhum relatório encontrado</p>
            </div>
          ):(
            <div style={{
              display:viewMode==="grid"?"grid":"flex",
              gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",
              flexDirection:"column" as const,gap:14,
            }}>
              {filtered.map(card=>{
                const Icon     = card.icon;
                const isActive = activeReport===card.key;
                const isLoad   = loading===card.key;
                const data     = REPORT_DATA[card.key];
                return (
                  <div key={card.key}
                    style={{
                      background:C.card,
                      border:`1.5px solid ${isActive?card.accent:C.border}`,
                      borderRadius:16,padding:"20px",cursor:"pointer",
                      boxShadow:isActive?`0 6px 24px ${card.accent}22`:"0 1px 4px rgba(15,23,42,0.06)",
                      transition:"all 0.18s",position:"relative",overflow:"hidden",
                    }}
                    onClick={()=>handleSelect(card.key)}
                    onMouseEnter={e=>{if(!isActive){
                      (e.currentTarget as HTMLElement).style.borderColor=card.accent;
                      (e.currentTarget as HTMLElement).style.transform="translateY(-2px)";
                      (e.currentTarget as HTMLElement).style.boxShadow=`0 8px 28px ${card.accent}18`;
                    }}}
                    onMouseLeave={e=>{if(!isActive){
                      (e.currentTarget as HTMLElement).style.borderColor=C.border;
                      (e.currentTarget as HTMLElement).style.transform="translateY(0)";
                      (e.currentTarget as HTMLElement).style.boxShadow="0 1px 4px rgba(15,23,42,0.06)";
                    }}}>

                    {/* barra colorida no topo */}
                    <div style={{position:"absolute",top:0,left:0,right:0,height:3,
                      background:`linear-gradient(90deg,${card.accent},${card.accent}66)`,
                      borderRadius:"16px 16px 0 0"}}/>

                    {isActive&&(
                      <div style={{position:"absolute",top:12,right:12,width:20,height:20,
                        borderRadius:"50%",background:card.accent,
                        display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <CheckCircle2 size={12} color="#fff"/>
                      </div>
                    )}

                    {/* ícone + título + badges — IGUAL ao original */}
                    <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:16}}>
                      <div style={{width:46,height:46,borderRadius:13,background:card.bg,
                        border:`1px solid ${card.accent}22`,
                        display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <Icon size={20} color={card.accent}/>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{display:"flex",alignItems:"center",gap:6,
                          flexWrap:"wrap" as const,marginBottom:4}}>
                          <p style={{fontSize:14,fontWeight:700,color:C.text,margin:0}}>{card.title}</p>
                          <span style={{fontSize:10,fontWeight:700,color:card.badgeColor,
                            background:`${card.badgeColor}18`,borderRadius:20,padding:"2px 8px"}}>
                            {card.badge}
                          </span>
                        </div>
                        <p style={{fontSize:12,color:C.sub,margin:0,lineHeight:1.5}}>{card.desc}</p>
                      </div>
                    </div>

                    {/* Mini KPIs — IGUAL ao original */}
                    <div style={{display:"flex",gap:6,marginBottom:14}}>
                      {data.kpis.slice(0,2).map(k=>(
                        <div key={k.label} style={{flex:1,background:card.bg,borderRadius:9,padding:"8px 10px"}}>
                          <p style={{fontSize:10,color:C.muted,margin:"0 0 2px",fontWeight:600,
                            overflow:"hidden",textOverflow:"ellipsis",
                            whiteSpace:"nowrap" as const}}>{k.label}</p>
                          <p style={{fontSize:13,fontWeight:800,color:card.accent,margin:0}}>{k.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Barra de meta — novo mas discreto */}
                    <div style={{marginBottom:14}}>
                      <div style={{display:"flex",justifyContent:"space-between",
                        alignItems:"center",marginBottom:5}}>
                        <span style={{fontSize:10,color:C.muted,fontWeight:600}}>Meta do período</span>
                        <span style={{fontSize:11,fontWeight:700,
                          color:data.completion>=100?C.success:C.orange}}>
                          {Math.min(data.completion,100).toFixed(0)}%
                        </span>
                      </div>
                      <div style={{height:3,background:C.border,borderRadius:3,overflow:"hidden"}}>
                        <div style={{height:"100%",
                          width:`${Math.min(data.completion,100)}%`,
                          background:`linear-gradient(90deg,${card.accent},${card.accent}88)`,
                          borderRadius:3,transition:"width 1s ease"}}/>
                      </div>
                    </div>

                    {/* Ações — IDÊNTICAS ao original */}
                    <div style={{display:"flex",gap:8}} onClick={e=>e.stopPropagation()}>
                      <button onClick={()=>handleSelect(card.key)}
                        style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                          background:isActive?card.accent:card.bg,
                          border:`1px solid ${isActive?card.accent:card.accent+"33"}`,
                          borderRadius:9,padding:"9px",cursor:"pointer",
                          color:isActive?"#fff":card.accent,
                          fontSize:12,fontWeight:700,fontFamily:"inherit",transition:"all 0.15s"}}>
                        <Eye size={13}/> {isActive?"Ocultar":"Pré-visualizar"}
                      </button>
                      <button onClick={e=>handleGenerate(card.key,e)} disabled={!!loading}
                        style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                          background:isLoad?"#F1F5F9":`linear-gradient(135deg,${card.accent},${card.accent}CC)`,
                          border:"none",borderRadius:9,padding:"9px",
                          cursor:isLoad?"not-allowed":"pointer",
                          color:isLoad?C.muted:"#fff",
                          fontSize:12,fontWeight:700,fontFamily:"inherit",
                          boxShadow:isLoad?"none":`0 4px 14px ${card.accent}33`,
                          transition:"all 0.15s"}}>
                        {isLoad
                          ?<><RefreshCw size={13} style={{animation:"spin 0.8s linear infinite"}}/> Gerando…</>
                          :<><Download size={13}/> Gerar PDF</>}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer — IDÊNTICO ao original */}
        <div style={{padding:"13px 20px",borderTop:`1px solid ${C.border}`,
          display:"flex",alignItems:"center",justifyContent:"space-between",background:"#F8FAFC"}}>
          <span style={{fontSize:12,color:C.sub}}>
            <strong style={{color:C.text}}>{filtered.length}</strong> relatórios disponíveis
          </span>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>
            Atualizado agora mesmo
          </div>
        </div>
      </div>

      {/* Painel de pré-visualização — IDÊNTICO ao original */}
      {activeReport&&preview&&previewCard&&(
        <div ref={previewRef} style={{background:C.card,
          border:`1.5px solid ${previewCard.accent}44`,borderRadius:18,overflow:"hidden",
          boxShadow:`0 4px 24px ${previewCard.accent}14`,animation:"slideUp 0.25s ease"}}>

          <div style={{background:`linear-gradient(130deg,${previewCard.accent},${previewCard.accent}CC)`,
            padding:"18px 24px",display:"flex",alignItems:"center",
            justifyContent:"space-between",gap:12,flexWrap:"wrap" as const,
            position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",right:-20,top:-20,width:120,height:120,
              borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
            <div style={{display:"flex",alignItems:"center",gap:12,position:"relative"}}>
              <div style={{width:36,height:36,borderRadius:10,
                background:"rgba(255,255,255,0.18)",
                display:"flex",alignItems:"center",justifyContent:"center"}}>
                <previewCard.icon size={17} color="#fff"/>
              </div>
              <div>
                <p style={{fontSize:15,fontWeight:800,color:"#fff",margin:0}}>{previewCard.title}</p>
                <p style={{fontSize:11,color:"rgba(255,255,255,0.75)",margin:"2px 0 0"}}>{preview.summary}</p>
              </div>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center",position:"relative",flexWrap:"wrap" as const}}>
              <span style={{fontSize:11,fontWeight:700,background:"rgba(255,255,255,0.18)",
                color:"#fff",borderRadius:20,padding:"4px 12px",
                whiteSpace:"nowrap" as const,display:"flex",alignItems:"center",gap:4}}>
                <Clock size={10}/> {PERIOD_LABELS[period]}
              </span>
              <button onClick={()=>handleGenerate(activeReport)}
                style={{display:"flex",alignItems:"center",gap:6,background:C.orange,color:"#fff",
                  border:"none",borderRadius:10,padding:"9px 18px",fontSize:13,fontWeight:700,
                  cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap" as const,
                  boxShadow:`0 4px 14px ${C.orange}55`}}>
                <Printer size={14}/> Imprimir / PDF
              </button>
              <button onClick={()=>setActiveReport(null)}
                style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.25)",
                  borderRadius:9,padding:"8px 10px",cursor:"pointer",color:"#fff",
                  lineHeight:0,fontFamily:"inherit",display:"flex",alignItems:"center"}}>
                <X size={16}/>
              </button>
            </div>
          </div>

          <div style={{padding:"24px"}}>
            {/* KPIs do preview + sparkline */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",
              gap:12,marginBottom:22}}>
              {preview.kpis.map(k=>{
                const up = k.trend>=0;
                return (
                  <div key={k.label} style={{background:previewCard.bg,
                    border:`1px solid ${previewCard.accent}22`,
                    borderRadius:13,padding:"16px",position:"relative",overflow:"hidden"}}>
                    <div style={{position:"absolute",top:0,left:0,right:0,height:3,
                      background:`linear-gradient(90deg,${previewCard.accent},${previewCard.accent}66)`,
                      borderRadius:"13px 13px 0 0"}}/>
                    <p style={{fontSize:11,color:C.muted,fontWeight:600,margin:"8px 0 6px",
                      textTransform:"uppercase" as const,letterSpacing:"0.07em"}}>{k.label}</p>
                    <p style={{fontSize:22,fontWeight:900,color:previewCard.accent,
                      margin:"0 0 6px",lineHeight:1,letterSpacing:"-0.5px"}}>
                      <AnimCounter value={k.value}/>
                    </p>
                    <div style={{display:"flex",alignItems:"center",
                      justifyContent:"space-between",gap:8}}>
                      <span style={{display:"inline-flex",alignItems:"center",gap:3,
                        fontSize:11,fontWeight:700,
                        color:up?"#16A34A":"#DC2626",
                        background:up?"#DCFCE7":"#FEE2E2",
                        borderRadius:20,padding:"2px 8px"}}>
                        {up?<ArrowUpRight size={10}/>:<ArrowDownRight size={10}/>}
                        {Math.abs(k.trend)}%
                      </span>
                      <Sparkline data={SPARKLINES[activeReport]} color={previewCard.accent}/>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tabela — todos os registros */}
            <div style={{background:"#FAFBFF",border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden"}}>
              <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.border}`,
                display:"flex",alignItems:"center",justifyContent:"space-between",
                gap:8,flexWrap:"wrap" as const}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <Filter size={13} color={C.muted}/>
                  <span style={{fontSize:13,fontWeight:700,color:C.text}}>Dados Detalhados</span>
                  <span style={{fontSize:11,color:C.muted,background:C.card,
                    border:`1px solid ${C.border}`,borderRadius:20,padding:"2px 9px"}}>
                    {preview.table.rows.length} registros
                  </span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:11,color:C.muted,display:"flex",alignItems:"center",gap:3}}>
                    <Zap size={11} color={C.success}/> Atualizado agora mesmo
                  </span>
                  <button onClick={()=>handleGenerate(activeReport)}
                    style={{display:"flex",alignItems:"center",gap:5,
                      background:`linear-gradient(135deg,${previewCard.accent},${previewCard.accent}CC)`,
                      border:"none",borderRadius:8,padding:"7px 14px",cursor:"pointer",
                      color:"#fff",fontSize:11,fontWeight:700,fontFamily:"inherit",
                      boxShadow:`0 3px 10px ${previewCard.accent}33`}}>
                    <Download size={11}/> Exportar PDF completo
                  </button>
                </div>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",minWidth:560}}>
                  <thead>
                    <tr style={{background:"#F8FAFC",borderBottom:`1px solid ${C.border}`}}>
                      {preview.table.headers.map(h=>(
                        <th key={h} style={{padding:"11px 14px",textAlign:"left" as const,
                          fontSize:11,fontWeight:700,color:C.sub,letterSpacing:"0.07em",
                          whiteSpace:"nowrap" as const,borderBottom:`1px solid ${C.border}`}}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.table.rows.map((row,i)=>(
                      <tr key={i}
                        style={{borderBottom:`1px solid ${C.bg}`,
                          background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}
                        onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                        onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=i%2===0?C.card:"#FAFBFF")}>
                        {preview.table.headers.map(h=>{
                          const val     = String(row[h]??"");
                          const isBadge = ["Status","Tier","Tipo"].includes(h);
                          return (
                            <td key={h} style={{padding:"11px 14px",fontSize:13,
                              color:C.text,fontWeight:500,whiteSpace:"nowrap" as const}}>
                              {isBadge?<StatusBadge value={val}/>:val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{padding:"13px 18px",borderTop:`1px solid ${C.border}`,
                display:"flex",justifyContent:"space-between",alignItems:"center",background:"#F8FAFC"}}>
                <span style={{fontSize:12,color:C.sub}}>
                  Exibindo <strong style={{color:C.text}}>{preview.table.rows.length}</strong> de{" "}
                  <strong style={{color:C.text}}>{preview.table.rows.length}</strong> registros
                </span>
                <button onClick={()=>handleGenerate(activeReport)}
                  style={{display:"flex",alignItems:"center",gap:6,
                    background:`linear-gradient(135deg,${previewCard.accent},${previewCard.accent}CC)`,
                    border:"none",borderRadius:9,padding:"8px 16px",cursor:"pointer",
                    color:"#fff",fontSize:12,fontWeight:700,fontFamily:"inherit",
                    boxShadow:`0 3px 10px ${previewCard.accent}33`}}>
                  <Download size={12}/> Exportar PDF completo
                </button>
              </div>
            </div>

            {/* Aviso */}
            <div style={{display:"flex",alignItems:"flex-start",gap:10,marginTop:16,
              background:"#FFFBEB",border:`1px solid #FDE68A`,borderRadius:10,padding:"12px 16px"}}>
              <AlertTriangle size={15} color="#D97706" style={{flexShrink:0,marginTop:1}}/>
              <p style={{fontSize:12,color:"#92400E",margin:0,lineHeight:1.6}}>
                <strong>Dados demonstrativos:</strong> os valores exibidos são mock. Ao integrar com
                sua API, substitua o objeto{" "}
                <code style={{background:"#FEF3C7",borderRadius:4,padding:"1px 5px",fontFamily:"monospace"}}>
                  REPORT_DATA
                </code>{" "}
                pelas chamadas reais do backend. O PDF exportará <strong>todos os registros</strong>{" "}
                retornados, sem limite de linhas.
              </p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(12px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @media(max-width:960px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr 1fr !important}
        }
        @media(max-width:640px){
          div[style*="repeat(auto-fill,minmax(280px"]{grid-template-columns:1fr !important}
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr !important}
        }
      `}</style>
    </div>
  );
}