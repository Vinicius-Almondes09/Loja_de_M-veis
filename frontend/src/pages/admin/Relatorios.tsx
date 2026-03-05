// src/pages/adm/Relatorios.tsx
import { useState, useMemo } from "react";
import {
  BarChart2, TrendingUp, Users, ShoppingCart,
  Package, Wallet, FileText, Download, Eye,
  Calendar, ChevronDown, Printer, RefreshCw,
  ArrowUpRight, ArrowDownRight, Clock, Filter,
  X, CheckCircle2, AlertTriangle, Zap,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type ReportType = "vendas" | "estoque" | "clientes" | "financeiro" | "produtos" | "geral";
type Period     = "hoje" | "semana" | "mes" | "trimestre" | "ano" | "custom";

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

interface KpiItem   { label:string; value:string; trend:number; prefix?:string; }
interface TableRow  { [key:string]: string | number; }
interface TableConf { headers:string[]; rows:TableRow[]; }

// ─── Design tokens (idênticos ao Dashboard) ───────────────────────────────────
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

const fmt  = (v:number) => `R$ ${v.toLocaleString("pt-BR",{minimumFractionDigits:2})}`;
const fmtN = (v:number) => v.toLocaleString("pt-BR");

// ─── Dados mock por tipo de relatório ─────────────────────────────────────────
const REPORT_DATA: Record<ReportType, { kpis:KpiItem[]; table:TableConf; summary:string }> = {
  vendas: {
    summary: "Desempenho de vendas no período selecionado, incluindo receita bruta, ticket médio e principais vendedores.",
    kpis: [
      { label:"Receita Bruta",   value:"R$ 38.740",  trend:+12.4 },
      { label:"Nº de Vendas",    value:"147",         trend:+8.2  },
      { label:"Ticket Médio",    value:"R$ 263,54",   trend:+3.8  },
      { label:"Cancelamentos",   value:"6",           trend:-2.1  },
    ],
    table: {
      headers:["Data","Produto","Cliente","Qtd","Valor","Método","Status"],
      rows:[
        {Data:"05/03/2025",Produto:"Antena Parabólica 90cm",Cliente:"João Silva",    Qtd:1,Valor:"R$ 349,90",Método:"PIX",        Status:"Concluída"},
        {Data:"05/03/2025",Produto:"Receptor Digital HD",   Cliente:"Maria Santos",  Qtd:2,Valor:"R$ 999,80",Método:"Cartão 2x",  Status:"Concluída"},
        {Data:"04/03/2025",Produto:"Cabo HDMI 5m",          Cliente:"Carlos Oliveira",Qtd:3,Valor:"R$ 239,70",Método:"Dinheiro",   Status:"Concluída"},
        {Data:"04/03/2025",Produto:"LNB Banda KU",          Cliente:"Ana Lima",      Qtd:1,Valor:"R$ 59,90", Método:"PIX",        Status:"Concluída"},
        {Data:"03/03/2025",Produto:"Receptor IPTV 4K",      Cliente:"Pedro Costa",   Qtd:1,Valor:"R$ 749,00",Método:"Cartão 12x", Status:"Pendente" },
        {Data:"03/03/2025",Produto:"Suporte TV 55\"",       Cliente:"Fernanda Rocha",Qtd:2,Valor:"R$ 259,80",Método:"Dinheiro",   Status:"Concluída"},
        {Data:"02/03/2025",Produto:"Antena Digital Interna",Cliente:"Lucas Mendes",  Qtd:1,Valor:"R$ 89,90", Método:"PIX",        Status:"Cancelada"},
      ],
    },
  },
  estoque: {
    summary: "Situação atual do inventário, alertas de reposição e movimentações do período.",
    kpis:[
      { label:"Total em Estoque", value:"832 un",   trend:+2.1  },
      { label:"Valor Inventário", value:"R$ 47.2k", trend:-1.3  },
      { label:"Itens Críticos",   value:"3",        trend:+50.0 },
      { label:"Giro Médio",       value:"18 dias",  trend:-5.0  },
    ],
    table:{
      headers:["Código","Produto","Categoria","Qtd","Mín","Status","Valor Total"],
      rows:[
        {Código:"ANT-001",Produto:"Antena Parabólica 90cm", Categoria:"Antenas",    Qtd:3,  Mín:10,Status:"Crítico", "Valor Total":"R$ 569,70"},
        {Código:"REC-002",Produto:"Receptor Digital HD",    Categoria:"Receptores", Qtd:7,  Mín:10,Status:"Baixo",   "Valor Total":"R$ 2.093,00"},
        {Código:"CAB-003",Produto:"Cabo Coaxial RG6",       Categoria:"Cabos",      Qtd:9,  Mín:10,Status:"Baixo",   "Valor Total":"R$ 787,50"},
        {Código:"SUP-004",Produto:"Suporte TV 55\"",        Categoria:"Suportes",   Qtd:15, Mín:5, Status:"Normal",  "Valor Total":"R$ 1.198,50"},
        {Código:"LNB-005",Produto:"LNB Banda KU Universal", Categoria:"Antenas",    Qtd:22, Mín:10,Status:"Normal",  "Valor Total":"R$ 767,80"},
        {Código:"CAB-006",Produto:"Cabo HDMI 5m",           Categoria:"Cabos",      Qtd:48, Mín:15,Status:"Excesso", "Valor Total":"R$ 1.915,20"},
        {Código:"REC-008",Produto:"Receptor IPTV 4K",       Categoria:"Receptores", Qtd:12, Mín:5, Status:"Normal",  "Valor Total":"R$ 5.508,00"},
      ],
    },
  },
  clientes: {
    summary: "Base de clientes, segmentação por tier e comportamento de compra no período.",
    kpis:[
      { label:"Total Clientes",  value:"318",        trend:+5.0  },
      { label:"Clientes Ativos", value:"274",        trend:+3.2  },
      { label:"Clientes VIP",    value:"12",         trend:+20.0 },
      { label:"Ticket Médio",    value:"R$ 1.247",   trend:+8.4  },
    ],
    table:{
      headers:["Cliente","Cidade","Compras","Total Gasto","Última Compra","Tier","Status"],
      rows:[
        {Cliente:"Carlos Oliveira",Cidade:"Parnaíba — PI",Compras:12,"Total Gasto":"R$ 8.320,00","Última Compra":"01/03/2025",Tier:"VIP",    Status:"Ativo"},
        {Cliente:"Fernanda Rocha", Cidade:"Teresina — PI", Compras:9, "Total Gasto":"R$ 5.300,00","Última Compra":"27/02/2025",Tier:"VIP",    Status:"Ativo"},
        {Cliente:"Maria Santos",   Cidade:"Teresina — PI", Compras:3, "Total Gasto":"R$ 4.750,00","Última Compra":"02/03/2025",Tier:"Ouro",   Status:"Ativo"},
        {Cliente:"Camila Ferreira",Cidade:"Teresina — PI", Compras:6, "Total Gasto":"R$ 3.120,00","Última Compra":"03/03/2025",Tier:"Ouro",   Status:"Ativo"},
        {Cliente:"João Silva",     Cidade:"Teresina — PI", Compras:7, "Total Gasto":"R$ 2.140,00","Última Compra":"04/03/2025",Tier:"Ouro",   Status:"Ativo"},
        {Cliente:"Ana Lima",       Cidade:"Floriano — PI", Compras:5, "Total Gasto":"R$ 1.890,50","Última Compra":"28/02/2025",Tier:"Prata",  Status:"Ativo"},
        {Cliente:"Pedro Costa",    Cidade:"Picos — PI",    Compras:2, "Total Gasto":"R$ 640,00",  "Última Compra":"20/02/2025",Tier:"Bronze", Status:"Inativo"},
      ],
    },
  },
  financeiro: {
    summary: "Fluxo de caixa, receitas, despesas e margem de lucro consolidada do período.",
    kpis:[
      { label:"Receita Líquida",  value:"R$ 38.740", trend:+12.4 },
      { label:"Despesas",         value:"R$ 22.100", trend:+4.1  },
      { label:"Lucro Líquido",    value:"R$ 16.640", trend:+24.8 },
      { label:"Margem Líquida",   value:"42,9%",     trend:+5.6  },
    ],
    table:{
      headers:["Data","Descrição","Tipo","Categoria","Valor","Saldo"],
      rows:[
        {Data:"05/03/2025",Descrição:"Vendas do dia",          Tipo:"Entrada",Categoria:"Vendas",     Valor:"R$ 4.320,00", Saldo:"R$ 68.420,00"},
        {Data:"05/03/2025",Descrição:"Fornecedor Inova",       Tipo:"Saída",  Categoria:"Compras",    Valor:"R$ 2.100,00", Saldo:"R$ 66.320,00"},
        {Data:"04/03/2025",Descrição:"Vendas do dia",          Tipo:"Entrada",Categoria:"Vendas",     Valor:"R$ 3.890,00", Saldo:"R$ 62.430,00"},
        {Data:"04/03/2025",Descrição:"Aluguel loja",           Tipo:"Saída",  Categoria:"Fixo",       Valor:"R$ 3.500,00", Saldo:"R$ 58.930,00"},
        {Data:"03/03/2025",Descrição:"Vendas do dia",          Tipo:"Entrada",Categoria:"Vendas",     Valor:"R$ 6.140,00", Saldo:"R$ 65.070,00"},
        {Data:"03/03/2025",Descrição:"Pró-labore sócios",      Tipo:"Saída",  Categoria:"Pessoal",    Valor:"R$ 8.000,00", Saldo:"R$ 57.070,00"},
        {Data:"02/03/2025",Descrição:"Vendas do dia",          Tipo:"Entrada",Categoria:"Vendas",     Valor:"R$ 2.780,00", Saldo:"R$ 59.850,00"},
      ],
    },
  },
  produtos: {
    summary: "Desempenho do catálogo de produtos, ranking de vendas e análise de margem.",
    kpis:[
      { label:"Produtos Ativos",  value:"9 / 10",    trend:0     },
      { label:"Mais Vendido",     value:"Receptor 4K",trend:+32.0},
      { label:"Melhor Margem",    value:"LNB KU 42%", trend:+2.0 },
      { label:"Estoque Parado",   value:"R$ 1.9k",   trend:-8.0  },
    ],
    table:{
      headers:["Código","Produto","Preço","Custo","Margem","Vendas","Receita","Status"],
      rows:[
        {Código:"REC-008",Produto:"Receptor IPTV 4K",       Preço:"R$ 749,00",Custo:"R$ 459,00",Margem:"38,7%",Vendas:24,Receita:"R$ 17.976,00",Status:"Ativo"},
        {Código:"ANT-001",Produto:"Antena Parabólica 90cm", Preço:"R$ 349,90",Custo:"R$ 189,90",Margem:"45,7%",Vendas:31,Receita:"R$ 10.846,90",Status:"Ativo"},
        {Código:"REC-002",Produto:"Receptor Digital HD",    Preço:"R$ 499,90",Custo:"R$ 299,00",Margem:"40,2%",Vendas:18,Receita:"R$ 8.998,20",Status:"Ativo"},
        {Código:"CAB-003",Produto:"Cabo Coaxial RG6",       Preço:"R$ 159,90",Custo:"R$ 87,50", Margem:"45,3%",Vendas:42,Receita:"R$ 6.715,80",Status:"Ativo"},
        {Código:"SUP-004",Produto:"Suporte TV 55\"",        Preço:"R$ 129,90",Custo:"R$ 79,90", Margem:"38,5%",Vendas:28,Receita:"R$ 3.637,20",Status:"Ativo"},
        {Código:"LNB-005",Produto:"LNB Banda KU Universal", Preço:"R$ 59,90", Custo:"R$ 34,90", Margem:"41,7%",Vendas:55,Receita:"R$ 3.294,50",Status:"Ativo"},
        {Código:"SUP-009",Produto:"Suporte de Parede Fixo", Preço:"R$ 99,90", Custo:"R$ 59,90", Margem:"40,0%",Vendas:0, Receita:"R$ 0,00",    Status:"Inativo"},
      ],
    },
  },
  geral: {
    summary: "Visão consolidada do negócio com os principais indicadores operacionais e financeiros.",
    kpis:[
      { label:"Faturamento Total", value:"R$ 38.740", trend:+12.4 },
      { label:"Vendas Realizadas", value:"147",        trend:+8.2  },
      { label:"Clientes Ativos",   value:"274",        trend:+3.2  },
      { label:"Lucro Estimado",    value:"R$ 16.640",  trend:+24.8 },
    ],
    table:{
      headers:["Indicador","Período Atual","Período Anterior","Variação","Meta","Atingimento"],
      rows:[
        {Indicador:"Faturamento",        "Período Atual":"R$ 38.740","Período Anterior":"R$ 34.469",Variação:"+12,4%",Meta:"R$ 40.000",Atingimento:"96,9%"},
        {Indicador:"Nº de Vendas",       "Período Atual":"147",      "Período Anterior":"136",      Variação:"+8,1%", Meta:"150",      Atingimento:"98,0%"},
        {Indicador:"Ticket Médio",       "Período Atual":"R$ 263,54","Período Anterior":"R$ 253,45",Variação:"+3,9%", Meta:"R$ 250",   Atingimento:"105,4%"},
        {Indicador:"Clientes Novos",     "Período Atual":"18",       "Período Anterior":"14",       Variação:"+28,6%",Meta:"20",       Atingimento:"90,0%"},
        {Indicador:"Taxa de Conversão",  "Período Atual":"68,2%",    "Período Anterior":"64,1%",    Variação:"+6,4%", Meta:"70%",      Atingimento:"97,4%"},
        {Indicador:"Margem Líquida",     "Período Atual":"42,9%",    "Período Anterior":"40,6%",    Variação:"+5,7%", Meta:"40%",      Atingimento:"107,3%"},
        {Indicador:"NPS Clientes",       "Período Atual":"72",       "Período Anterior":"68",       Variação:"+5,9%", Meta:"70",       Atingimento:"102,9%"},
      ],
    },
  },
};

const REPORT_CARDS: ReportCard[] = [
  { key:"geral",      title:"Relatório Geral",       desc:"Visão 360° do negócio",              icon:BarChart2,    accent:"#1B3A8A", bg:"#EFF6FF", badge:"Completo",    badgeColor:"#2563EB"  },
  { key:"vendas",     title:"Relatório de Vendas",   desc:"Faturamento e conversões",           icon:ShoppingCart, accent:"#F5A623", bg:"#FFFBEB", badge:"Diário",      badgeColor:"#D97706"  },
  { key:"financeiro", title:"Fluxo de Caixa",        desc:"Receitas, despesas e lucro",         icon:Wallet,       accent:"#10B981", bg:"#F0FDF4", badge:"Gerencial",   badgeColor:"#059669"  },
  { key:"estoque",    title:"Relatório de Estoque",  desc:"Inventário e alertas de reposição",  icon:Package,      accent:"#EF4444", bg:"#FEF2F2", badge:"Operacional", badgeColor:"#DC2626"  },
  { key:"clientes",   title:"Relatório de Clientes", desc:"Base, segmentação e comportamento",  icon:Users,        accent:"#8B5CF6", bg:"#F5F3FF", badge:"CRM",         badgeColor:"#7C3AED"  },
  { key:"produtos",   title:"Catálogo & Performance",desc:"Ranking, margem e giro de produtos", icon:TrendingUp,   accent:"#0891B2", bg:"#ECFEFF", badge:"Catálogo",    badgeColor:"#0891B2"  },
];

const PERIOD_LABELS: Record<Period,string> = {
  hoje:"Hoje", semana:"Últimos 7 dias", mes:"Este mês",
  trimestre:"Este trimestre", ano:"Este ano", custom:"Personalizado",
};

// ─── Badge de status colorido ─────────────────────────────────────────────────
function StatusBadge({ value }: { value: string }) {
  const map: Record<string,{c:string;bg:string}> = {
    "Concluída":{ c:"#059669", bg:"#D1FAE5" },
    "Pendente": { c:"#D97706", bg:"#FEF3C7" },
    "Cancelada":{ c:"#DC2626", bg:"#FEE2E2" },
    "Ativo":    { c:"#059669", bg:"#D1FAE5" },
    "Inativo":  { c:"#DC2626", bg:"#FEE2E2" },
    "Crítico":  { c:"#DC2626", bg:"#FEE2E2" },
    "Baixo":    { c:"#D97706", bg:"#FEF3C7" },
    "Normal":   { c:"#059669", bg:"#D1FAE5" },
    "Excesso":  { c:"#7C3AED", bg:"#EDE9FE" },
    "VIP":      { c:"#D97706", bg:"#FEF3C7" },
    "Ouro":     { c:"#2563EB", bg:"#DBEAFE" },
    "Prata":    { c:"#475569", bg:"#F1F5F9" },
    "Bronze":   { c:"#92400E", bg:"#FEF3C7" },
    "Entrada":  { c:"#059669", bg:"#D1FAE5" },
    "Saída":    { c:"#DC2626", bg:"#FEE2E2" },
  };
  const s = map[String(value)];
  if (!s) return <span style={{fontSize:12,color:C.sub}}>{String(value)}</span>;
  return (
    <span style={{fontSize:11,fontWeight:700,color:s.c,background:s.bg,borderRadius:20,padding:"3px 10px",display:"inline-block",whiteSpace:"nowrap"}}>
      {String(value)}
    </span>
  );
}

// ─── Lógica de geração de PDF via print ───────────────────────────────────────
function generatePDF(type: ReportType, period: Period, customFrom: string, customTo: string) {
  const data    = REPORT_DATA[type];
  const card    = REPORT_CARDS.find(c => c.key === type)!;
  const periodoLabel = period === "custom"
    ? `${customFrom} até ${customTo}`
    : PERIOD_LABELS[period];

  const badgeColors: Record<string,string> = {
    "Concluída":"#059669","Pendente":"#D97706","Cancelada":"#DC2626",
    "Ativo":"#059669","Inativo":"#DC2626","Crítico":"#DC2626",
    "Baixo":"#D97706","Normal":"#059669","Excesso":"#7C3AED",
    "VIP":"#D97706","Ouro":"#2563EB","Prata":"#475569","Bronze":"#92400E",
    "Entrada":"#059669","Saída":"#DC2626",
  };
  const badgeBg: Record<string,string> = {
    "Concluída":"#D1FAE5","Pendente":"#FEF3C7","Cancelada":"#FEE2E2",
    "Ativo":"#D1FAE5","Inativo":"#FEE2E2","Crítico":"#FEE2E2",
    "Baixo":"#FEF3C7","Normal":"#D1FAE5","Excesso":"#EDE9FE",
    "VIP":"#FEF3C7","Ouro":"#DBEAFE","Prata":"#F1F5F9","Bronze":"#FEF3C7",
    "Entrada":"#D1FAE5","Saída":"#FEE2E2",
  };

  const kpiHtml = data.kpis.map(k => {
    const up    = k.trend >= 0;
    const tColor = up ? "#059669" : "#DC2626";
    const tBg    = up ? "#D1FAE5" : "#FEE2E2";
    const tSign  = up ? "▲" : "▼";
    return `
      <div style="flex:1;min-width:140px;background:#fff;border:1.5px solid #E8EDF4;border-radius:14px;
                  padding:18px 20px;position:relative;overflow:hidden;box-shadow:0 2px 8px rgba(15,23,42,0.07)">
        <div style="position:absolute;top:0;left:0;right:0;height:3px;background:${card.accent};border-radius:14px 14px 0 0"></div>
        <p style="font-size:11px;color:#64748B;font-weight:600;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.07em">${k.label}</p>
        <p style="font-size:24px;font-weight:900;color:${card.accent};margin:0 0 8px;line-height:1">${k.value}</p>
        <span style="font-size:11px;font-weight:700;color:${tColor};background:${tBg};border-radius:20px;padding:2px 8px">
          ${tSign} ${Math.abs(k.trend)}%
        </span>
      </div>`;
  }).join("");

  const theadHtml = data.table.headers.map(h =>
    `<th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:700;
               color:#475569;background:#F8FAFC;border-bottom:2px solid #E8EDF4;
               white-space:nowrap;letter-spacing:0.07em">${h}</th>`
  ).join("");

  const tbodyHtml = data.table.rows.map((row, i) => {
    const cells = data.table.headers.map(h => {
      const val = String(row[h] ?? "");
      const isStatus = badgeColors[val];
      const cellStyle = `padding:11px 14px;font-size:13px;border-bottom:1px solid #F1F5F9;
                        ${isStatus ? "" : "color:#0F172A;font-weight:500"}`;
      return `<td style="${cellStyle}">
        ${isStatus
          ? `<span style="font-size:11px;font-weight:700;color:${badgeColors[val]};background:${badgeBg[val]};border-radius:20px;padding:3px 10px">${val}</span>`
          : val}
      </td>`;
    }).join("");
    return `<tr style="background:${i%2===0?"#fff":"#FAFBFF"}">${cells}</tr>`;
  }).join("");

  const now = new Date();
  const printDate = now.toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
  const printTime = now.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>${card.title} — Casa das Antenas</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    @media print{
      .no-print{display:none!important}
      body{margin:0}
      @page{margin:18mm 16mm;size:A4 landscape}
    }
    @media screen{body{padding:32px;background:#f0f4f8;min-height:100vh}}
  </style>
</head>
<body>
  <!-- Botão imprimir (só na tela) -->
  <div class="no-print" style="position:fixed;top:20px;right:20px;z-index:99;display:flex;gap:10px">
    <button onclick="window.print()"
      style="display:flex;align-items:center;gap:8px;background:#1B3A8A;color:#fff;border:none;
             border-radius:10px;padding:11px 22px;font-size:14px;font-weight:700;cursor:pointer;
             font-family:inherit;box-shadow:0 4px 16px rgba(27,58,138,0.35)">
      🖨️ Imprimir / Salvar PDF
    </button>
    <button onclick="window.close()"
      style="background:#fff;color:#475569;border:1px solid #E2E8F0;border-radius:10px;
             padding:11px 18px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit">
      ✕ Fechar
    </button>
  </div>

  <!-- Documento -->
  <div style="max-width:960px;margin:0 auto;background:#fff;border-radius:20px;
              overflow:hidden;box-shadow:0 4px 32px rgba(15,23,42,0.12)">

    <!-- Header da empresa -->
    <div style="background:linear-gradient(130deg,#1B3A8A 0%,#1E40AF 50%,#2563EB 100%);
                padding:28px 36px;position:relative;overflow:hidden">
      <div style="position:absolute;right:-40px;top:-40px;width:200px;height:200px;
                  border-radius:50%;background:rgba(255,255,255,0.05)"></div>
      <div style="position:absolute;left:-20px;bottom:-30px;width:120px;height:120px;
                  border-radius:50%;background:rgba(245,166,35,0.12)"></div>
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
          <div style="display:inline-block;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);
                      border-radius:10px;padding:10px 16px">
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

    <!-- Barra de período laranja -->
    <div style="background:#F5A623;padding:8px 36px;display:flex;align-items:center;gap:8px">
      <span style="font-size:12px;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:0.08em">
        ★ Relatório Oficial — Sistema de Gestão Casa das Antenas
      </span>
      <span style="margin-left:auto;font-size:11px;font-weight:600;color:rgba(255,255,255,0.85)">
        Documento confidencial · uso interno
      </span>
    </div>

    <div style="padding:32px 36px">

      <!-- KPIs -->
      <div style="margin-bottom:28px">
        <p style="font-size:12px;font-weight:700;color:#94A3B8;text-transform:uppercase;
                  letter-spacing:0.10em;margin:0 0 14px">📊 Indicadores Chave</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px">${kpiHtml}</div>
      </div>

      <!-- Divisor -->
      <div style="height:1px;background:linear-gradient(90deg,${card.accent}44,transparent);margin-bottom:24px"></div>

      <!-- Tabela -->
      <div>
        <p style="font-size:12px;font-weight:700;color:#94A3B8;text-transform:uppercase;
                  letter-spacing:0.10em;margin:0 0 14px">📋 Dados Detalhados</p>
        <div style="border:1.5px solid #E8EDF4;border-radius:14px;overflow:hidden;
                    box-shadow:0 2px 12px rgba(15,23,42,0.06)">
          <table style="width:100%;border-collapse:collapse">
            <thead><tr>${theadHtml}</tr></thead>
            <tbody>${tbodyHtml}</tbody>
          </table>
        </div>
        <p style="font-size:11px;color:#94A3B8;margin:10px 0 0;text-align:right">
          ${data.table.rows.length} registros exibidos
        </p>
      </div>

      <!-- Footer -->
      <div style="margin-top:32px;padding-top:20px;border-top:1px solid #EEF2F8;
                  display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
        <div>
          <p style="font-size:12px;font-weight:700;color:#0F172A;margin:0 0 2px">Casa das Antenas — Sistema de Gestão v2.0</p>
          <p style="font-size:11px;color:#94A3B8;margin:0">Documento gerado automaticamente. Dados sujeitos à auditoria interna.</p>
        </div>
        <div style="text-align:right">
          <p style="font-size:12px;color:#64748B;margin:0">Página <strong>1</strong> de <strong>1</strong></p>
          <p style="font-size:11px;color:#94A3B8;margin:2px 0 0">${printDate}</p>
        </div>
      </div>
    </div>
  </div>

  <script>
    // Auto abre o diálogo de impressão após carregar
    window.addEventListener('load', () => setTimeout(() => window.print(), 400));
  </script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=1100,height=800");
  if (!win) { alert("Permita pop-ups para gerar o PDF."); return; }
  win.document.write(html);
  win.document.close();
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function Relatorios() {
  const [period,      setPeriod]      = useState<Period>("mes");
  const [customFrom,  setCustomFrom]  = useState("");
  const [customTo,    setCustomTo]    = useState("");
  const [activeReport,setActiveReport]= useState<ReportType | null>(null);
  const [periodOpen,  setPeriodOpen]  = useState(false);
  const [loading,     setLoading]     = useState<ReportType | null>(null);

  const preview = useMemo(
    () => activeReport ? REPORT_DATA[activeReport] : null,
    [activeReport],
  );
  const previewCard = useMemo(
    () => activeReport ? REPORT_CARDS.find(c => c.key === activeReport)! : null,
    [activeReport],
  );

  const handleGenerate = (type: ReportType) => {
    setLoading(type);
    setTimeout(() => {
      generatePDF(type, period, customFrom, customTo);
      setLoading(null);
    }, 600);
  };

  const inp: React.CSSProperties = {
    background:"#F8FAFC", border:"1px solid #E2E8F0", borderRadius:9,
    padding:"9px 14px", fontSize:13, color:"#0F172A", outline:"none",
    fontFamily:"inherit", boxSizing:"border-box",
  };

  return (
    <div style={{padding:"24px 28px"}}>

      {/* ── Header ── */}
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12,marginBottom:24}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,color:C.text,margin:"0 0 4px"}}>Central de Relatórios</h2>
          <p style={{fontSize:13,color:C.sub,margin:0}}>Gere, visualize e exporte relatórios em PDF com um clique</p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          {/* Seletor de período */}
          <div style={{position:"relative"}}>
            <button
              onClick={() => setPeriodOpen(v => !v)}
              style={{display:"flex",alignItems:"center",gap:8,background:C.card,border:`1px solid ${C.border}`,
                      borderRadius:10,padding:"9px 16px",color:C.text,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
              <Calendar size={14} color={C.blue}/>
              {PERIOD_LABELS[period]}
              <ChevronDown size={13} color={C.muted}/>
            </button>
            {periodOpen && (
              <>
                <div style={{position:"fixed",inset:0,zIndex:10}} onClick={() => setPeriodOpen(false)}/>
                <div style={{position:"absolute",right:0,top:44,zIndex:20,background:C.card,border:`1px solid ${C.border}`,
                             borderRadius:14,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",overflow:"hidden",width:200,padding:4}}>
                  {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
                    <button key={p} onClick={() => { setPeriod(p); setPeriodOpen(false); }}
                      style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"9px 12px",border:"none",
                              background:period===p?"#EFF6FF":"transparent",color:period===p?C.blue:C.text,
                              fontSize:13,fontWeight:period===p?700:500,cursor:"pointer",fontFamily:"inherit",borderRadius:8,textAlign:"left"}}
                      onMouseEnter={e => { if(period!==p)(e.currentTarget as HTMLElement).style.background="#F8FAFC"; }}
                      onMouseLeave={e => { if(period!==p)(e.currentTarget as HTMLElement).style.background="transparent"; }}>
                      {period===p && <span style={{color:C.blue,fontSize:10}}>●</span>}
                      {PERIOD_LABELS[p]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button style={{display:"flex",alignItems:"center",gap:6,background:C.card,border:`1px solid ${C.border}`,
                          borderRadius:10,padding:"9px 14px",color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
            <RefreshCw size={14}/> Atualizar
          </button>
        </div>
      </div>

      {/* Filtro período personalizado */}
      {period === "custom" && (
        <div style={{display:"flex",alignItems:"center",gap:10,background:C.card,border:`1px solid ${C.border}`,
                     borderRadius:12,padding:"14px 18px",marginBottom:18,flexWrap:"wrap"}}>
          <Calendar size={15} color={C.blue}/>
          <span style={{fontSize:13,fontWeight:600,color:C.text}}>Período personalizado:</span>
          <input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)}
            style={{...inp,width:160}}/>
          <span style={{fontSize:13,color:C.muted}}>até</span>
          <input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)}
            style={{...inp,width:160}}/>
        </div>
      )}

      {/* ── KPIs rápidos ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:14,marginBottom:24}}>
        {[
          {label:"Relatórios Gerados", value:"38",        color:C.blue,   icon:"📄",sub:"este mês"},
          {label:"Último Gerado",      value:"há 2h",     color:C.orange, icon:"🕐",sub:"Vendas - Março"},
          {label:"Tipos Disponíveis",  value:"6",         color:"#10B981",icon:"📊",sub:"completos"},
          {label:"Exportações PDF",    value:"12",        color:"#8B5CF6",icon:"⬇️",sub:"esta semana"},
        ].map(k => (
          <div key={k.label} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,
                                     padding:"18px",boxShadow:"0 1px 8px rgba(15,23,42,0.06)",
                                     position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:k.color,borderRadius:"14px 14px 0 0"}}/>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <span style={{fontSize:11,color:C.sub,fontWeight:600}}>{k.label}</span>
              <span style={{fontSize:20}}>{k.icon}</span>
            </div>
            <div style={{fontSize:26,fontWeight:900,color:k.color,lineHeight:1}}>{k.value}</div>
            <div style={{fontSize:11,color:C.muted,marginTop:4}}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Grid de cards de relatório ── */}
      <div style={{marginBottom:activeReport ? 20 : 0}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
          <FileText size={16} color={C.blue}/>
          <h3 style={{fontSize:14,fontWeight:700,color:C.text,margin:0}}>Selecione o Relatório</h3>
          <span style={{fontSize:12,color:C.muted,marginLeft:4}}>Clique para pré-visualizar · botão PDF para exportar</span>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14}}>
          {REPORT_CARDS.map(card => {
            const Icon    = card.icon;
            const isActive= activeReport === card.key;
            const isLoading= loading === card.key;
            return (
              <div key={card.key}
                style={{background:C.card,border:`1.5px solid ${isActive ? card.accent : C.border}`,
                        borderRadius:16,padding:"20px",cursor:"pointer",
                        boxShadow: isActive ? `0 6px 24px ${card.accent}22` : "0 1px 8px rgba(15,23,42,0.06)",
                        transition:"all 0.18s",position:"relative",overflow:"hidden"}}
                onClick={() => setActiveReport(isActive ? null : card.key)}
                onMouseEnter={e => {
                  if(!isActive){
                    (e.currentTarget as HTMLElement).style.borderColor = card.accent;
                    (e.currentTarget as HTMLElement).style.transform   = "translateY(-2px)";
                    (e.currentTarget as HTMLElement).style.boxShadow   = `0 8px 28px ${card.accent}18`;
                  }
                }}
                onMouseLeave={e => {
                  if(!isActive){
                    (e.currentTarget as HTMLElement).style.borderColor = C.border;
                    (e.currentTarget as HTMLElement).style.transform   = "translateY(0)";
                    (e.currentTarget as HTMLElement).style.boxShadow   = "0 1px 8px rgba(15,23,42,0.06)";
                  }
                }}>
                {/* Barra de cor no topo */}
                <div style={{position:"absolute",top:0,left:0,right:0,height:3,
                             background:card.accent,borderRadius:"16px 16px 0 0"}}/>

                {/* Indicador de selecionado */}
                {isActive && (
                  <div style={{position:"absolute",top:12,right:12,width:20,height:20,borderRadius:"50%",
                               background:card.accent,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <CheckCircle2 size={12} color="#fff"/>
                  </div>
                )}

                <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:16}}>
                  <div style={{width:46,height:46,borderRadius:13,background:card.bg,
                               border:`1px solid ${card.accent}22`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <Icon size={20} color={card.accent}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginBottom:4}}>
                      <p style={{fontSize:14,fontWeight:700,color:C.text,margin:0}}>{card.title}</p>
                      <span style={{fontSize:10,fontWeight:700,color:card.badgeColor,
                                   background:`${card.badgeColor}18`,borderRadius:20,padding:"2px 8px"}}>
                        {card.badge}
                      </span>
                    </div>
                    <p style={{fontSize:12,color:C.sub,margin:0,lineHeight:1.5}}>{card.desc}</p>
                  </div>
                </div>

                {/* Mini KPIs do card */}
                <div style={{display:"flex",gap:6,marginBottom:16}}>
                  {REPORT_DATA[card.key].kpis.slice(0,2).map(k => (
                    <div key={k.label} style={{flex:1,background:card.bg,borderRadius:9,padding:"8px 10px"}}>
                      <p style={{fontSize:10,color:C.muted,margin:"0 0 2px",fontWeight:600,
                                 overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{k.label}</p>
                      <p style={{fontSize:13,fontWeight:800,color:card.accent,margin:0}}>{k.value}</p>
                    </div>
                  ))}
                </div>

                {/* Ações */}
                <div style={{display:"flex",gap:8}} onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => setActiveReport(isActive ? null : card.key)}
                    style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                            background:isActive ? card.accent : card.bg,
                            border:`1px solid ${isActive ? card.accent : card.accent+"33"}`,
                            borderRadius:9,padding:"9px",cursor:"pointer",
                            color:isActive ? "#fff" : card.accent,
                            fontSize:12,fontWeight:700,fontFamily:"inherit",transition:"all 0.15s"}}>
                    <Eye size={13}/> {isActive ? "Ocultar" : "Pré-visualizar"}
                  </button>
                  <button
                    onClick={() => handleGenerate(card.key)}
                    disabled={!!loading}
                    style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                            background: isLoading
                              ? "#F1F5F9"
                              : `linear-gradient(135deg,${card.accent},${card.accent}CC)`,
                            border:"none",borderRadius:9,padding:"9px",cursor:isLoading?"not-allowed":"pointer",
                            color:isLoading?C.muted:"#fff",fontSize:12,fontWeight:700,fontFamily:"inherit",
                            boxShadow:isLoading?"none":`0 4px 14px ${card.accent}33`,transition:"all 0.15s"}}>
                    {isLoading
                      ? <><RefreshCw size={13} style={{animation:"spin 0.8s linear infinite"}}/> Gerando…</>
                      : <><Download size={13}/> Gerar PDF</>
                    }
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Painel de pré-visualização ── */}
      {activeReport && preview && previewCard && (
        <div style={{background:C.card,border:`1.5px solid ${previewCard.accent}44`,borderRadius:18,
                     overflow:"hidden",boxShadow:`0 4px 24px ${previewCard.accent}14`,marginTop:8}}>

          {/* Header do painel */}
          <div style={{background:`linear-gradient(135deg,${previewCard.accent},${previewCard.accent}CC)`,
                       padding:"18px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:36,height:36,borderRadius:10,background:"rgba(255,255,255,0.18)",
                           display:"flex",alignItems:"center",justifyContent:"center"}}>
                <previewCard.icon size={17} color="#fff"/>
              </div>
              <div>
                <p style={{fontSize:15,fontWeight:800,color:"#fff",margin:0}}>{previewCard.title}</p>
                <p style={{fontSize:11,color:"rgba(255,255,255,0.75)",margin:"2px 0 0"}}>{preview.summary}</p>
              </div>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <span style={{fontSize:11,fontWeight:700,background:"rgba(255,255,255,0.18)",
                            color:"#fff",borderRadius:20,padding:"4px 12px",whiteSpace:"nowrap"}}>
                <Clock size={10} style={{verticalAlign:"middle",marginRight:4}}/>
                {PERIOD_LABELS[period]}
              </span>
              <button
                onClick={() => handleGenerate(activeReport)}
                style={{display:"flex",alignItems:"center",gap:6,background:C.orange,color:"#fff",
                        border:"none",borderRadius:10,padding:"9px 18px",fontSize:13,fontWeight:700,
                        cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",
                        boxShadow:"0 4px 14px rgba(245,166,35,0.45)"}}>
                <Printer size={14}/> Imprimir / PDF
              </button>
              <button onClick={() => setActiveReport(null)}
                style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.25)",
                        borderRadius:9,padding:"8px 10px",cursor:"pointer",color:"#fff",lineHeight:0,fontFamily:"inherit"}}>
                <X size={16}/>
              </button>
            </div>
          </div>

          <div style={{padding:"24px"}}>

            {/* KPIs */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:22}}>
              {preview.kpis.map(k => {
                const up = k.trend >= 0;
                return (
                  <div key={k.label} style={{background:previewCard.bg,border:`1px solid ${previewCard.accent}22`,
                                             borderRadius:13,padding:"16px"}}>
                    <p style={{fontSize:11,color:C.muted,fontWeight:600,margin:"0 0 6px",
                               textTransform:"uppercase",letterSpacing:"0.07em"}}>{k.label}</p>
                    <p style={{fontSize:22,fontWeight:900,color:previewCard.accent,margin:"0 0 6px",lineHeight:1}}>
                      {k.value}
                    </p>
                    <span style={{display:"inline-flex",alignItems:"center",gap:3,
                                  fontSize:11,fontWeight:700,
                                  color:up?"#059669":"#DC2626",
                                  background:up?"#D1FAE5":"#FEE2E2",
                                  borderRadius:20,padding:"2px 8px"}}>
                      {up ? <ArrowUpRight size={10}/> : <ArrowDownRight size={10}/>}
                      {Math.abs(k.trend)}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Tabela de dados */}
            <div style={{background:"#FAFBFF",border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden"}}>
              <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.border}`,
                           display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <Filter size={13} color={C.muted}/>
                  <span style={{fontSize:13,fontWeight:700,color:C.text}}>Dados Detalhados</span>
                  <span style={{fontSize:11,color:C.muted,background:C.card,border:`1px solid ${C.border}`,
                                borderRadius:20,padding:"2px 9px"}}>
                    {preview.table.rows.length} registros
                  </span>
                </div>
                <span style={{fontSize:11,color:C.muted}}>
                  <Zap size={11} style={{verticalAlign:"middle",marginRight:3}}/>
                  Atualizado agora mesmo
                </span>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",minWidth:560}}>
                  <thead>
                    <tr style={{background:"#F8FAFC",borderBottom:`1px solid ${C.border}`}}>
                      {preview.table.headers.map(h => (
                        <th key={h} style={{padding:"10px 14px",textAlign:"left",fontSize:11,fontWeight:700,
                                            color:C.muted,letterSpacing:"0.07em",whiteSpace:"nowrap"}}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.table.rows.map((row, i) => (
                      <tr key={i} style={{borderBottom:`1px solid ${C.border}`,
                                         background:i%2===0?"#fff":"#FAFBFF",transition:"background 0.12s"}}
                        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F0F7FF")}
                        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = i%2===0?"#fff":"#FAFBFF")}>
                        {preview.table.headers.map(h => {
                          const val = String(row[h] ?? "");
                          const badgeCols = ["Status","Tier","Tipo"];
                          const isBadge  = badgeCols.includes(h);
                          return (
                            <td key={h} style={{padding:"11px 14px",fontSize:13,
                                               color:C.text,fontWeight:500,whiteSpace:"nowrap"}}>
                              {isBadge ? <StatusBadge value={val}/> : val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{padding:"12px 18px",borderTop:`1px solid ${C.border}`,
                           display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:12,color:C.muted}}>
                  {preview.table.rows.length} de {preview.table.rows.length} registros
                </span>
                <button onClick={() => handleGenerate(activeReport)}
                  style={{display:"flex",alignItems:"center",gap:6,
                          background:`linear-gradient(135deg,${previewCard.accent},${previewCard.accent}CC)`,
                          border:"none",borderRadius:9,padding:"8px 16px",cursor:"pointer",
                          color:"#fff",fontSize:12,fontWeight:700,fontFamily:"inherit",
                          boxShadow:`0 3px 10px ${previewCard.accent}33`}}>
                  <Download size={12}/> Exportar PDF completo
                </button>
              </div>
            </div>

            {/* Aviso informativo */}
            <div style={{display:"flex",alignItems:"flex-start",gap:10,marginTop:16,
                         background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:10,padding:"12px 16px"}}>
              <AlertTriangle size={15} color="#D97706" style={{flexShrink:0,marginTop:1}}/>
              <p style={{fontSize:12,color:"#92400E",margin:0,lineHeight:1.6}}>
                <strong>Dados demonstrativos:</strong> os valores exibidos são mock. Ao integrar com sua API, substitua
                o objeto <code style={{background:"#FEF3C7",borderRadius:4,padding:"1px 5px",fontFamily:"monospace"}}>REPORT_DATA</code> pelas
                chamadas reais do backend. O layout e a geração de PDF permanecem idênticos.
              </p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media(max-width:640px){
          div[style*="repeat(auto-fill,minmax(280px"]{grid-template-columns:1fr!important}
        }
      `}</style>
    </div>
  );
}