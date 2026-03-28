// src/pages/func/Pagamentos.tsx
import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Plus, Download, Eye, X, Save, Search,
  RefreshCw, ChevronUp, ChevronDown,
  CheckCircle2, AlertTriangle, TrendingUp, TrendingDown,
  Calendar, DollarSign, CreditCard, Banknote, Smartphone,
  Clock, Check, XCircle, Bell, BellOff, User,
  Wallet, FileText, ChevronRight, Layers, MoreHorizontal,
  Trash2, BarChart2, Receipt, ArrowDownCircle,
} from "lucide-react";

// ─── Paleta (idêntica ao Clientes/Produtos/Vendas) ────────────────────────────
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
  warning: "#F59E0B",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type FormaPag   = "Dinheiro" | "Cartão Crédito" | "Cartão Débito" | "PIX" | "Boleto" | "Crediário" | "Transferência";
type StatusPag  = "quitado" | "pendente" | "atrasado" | "cancelado" | "parcial";

interface Parcela {
  numero: number;
  valor: number;
  vencimento: string;
  pago: boolean;
  dataPagamento?: string;
  valorPago?: number;
}

interface Pagamento {
  id: number;
  codigo: string;
  clienteId: number;
  cliente: string;
  clienteInitials: string;
  clienteColor: string;
  descricao: string;
  forma: FormaPag;
  valorTotal: number;
  totalPago: number;
  parcelas: Parcela[];
  qtdParcelas: number;
  status: StatusPag;
  dataCriacao: string;
  proximoVencimento?: string;
  observacao?: string;
  alertaAtivo: boolean;
  vendaOrigem?: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_PAGAMENTOS: Pagamento[] = [
  {
    id: 1, codigo: "PAG-001", clienteId: 3, cliente: "Carlos Oliveira",
    clienteInitials: "CO", clienteColor: "#7C3AED",
    descricao: "Receptor IPTV 4K Ultra + Antena Parabólica",
    forma: "Crediário", valorTotal: 1098.90, totalPago: 366.30, qtdParcelas: 3,
    parcelas: [
      { numero:1, valor:366.30, vencimento:"15/02/2025", pago:true,  dataPagamento:"14/02/2025", valorPago:366.30 },
      { numero:2, valor:366.30, vencimento:"15/03/2025", pago:false },
      { numero:3, valor:366.30, vencimento:"15/04/2025", pago:false },
    ],
    status: "parcial", dataCriacao: "10/01/2025", proximoVencimento: "15/03/2025",
    observacao: "Cliente solicitou pagamento via crediário interno.", alertaAtivo: true, vendaOrigem: "#0145",
  },
  {
    id: 2, codigo: "PAG-002", clienteId: 6, cliente: "Fernanda Rocha",
    clienteInitials: "FR", clienteColor: "#0891B2",
    descricao: "Receptor Digital HD",
    forma: "Cartão Crédito", valorTotal: 499.90, totalPago: 166.63, qtdParcelas: 3,
    parcelas: [
      { numero:1, valor:166.63, vencimento:"02/02/2025", pago:true,  dataPagamento:"02/02/2025", valorPago:166.63 },
      { numero:2, valor:166.63, vencimento:"02/03/2025", pago:false },
      { numero:3, valor:166.64, vencimento:"02/04/2025", pago:false },
    ],
    status: "parcial", dataCriacao: "02/01/2025", proximoVencimento: "02/03/2025",
    alertaAtivo: true, vendaOrigem: "#0142",
  },
  {
    id: 3, codigo: "PAG-003", clienteId: 9, cliente: "Roberto Alves",
    clienteInitials: "RA", clienteColor: "#DC2626",
    descricao: "Receptor IPTV 4K Ultra",
    forma: "Cartão Crédito", valorTotal: 749.00, totalPago: 0, qtdParcelas: 6,
    parcelas: [
      { numero:1, valor:124.83, vencimento:"28/01/2025", pago:false },
      { numero:2, valor:124.83, vencimento:"28/02/2025", pago:false },
      { numero:3, valor:124.83, vencimento:"28/03/2025", pago:false },
      { numero:4, valor:124.83, vencimento:"28/04/2025", pago:false },
      { numero:5, valor:124.84, vencimento:"28/05/2025", pago:false },
      { numero:6, valor:124.84, vencimento:"28/06/2025", pago:false },
    ],
    status: "atrasado", dataCriacao: "28/12/2024", proximoVencimento: "28/01/2025",
    observacao: "Parcelas 1 e 2 em atraso. Entrar em contato.", alertaAtivo: true, vendaOrigem: "#0139",
  },
  {
    id: 4, codigo: "PAG-004", clienteId: 10, cliente: "Juliana Melo",
    clienteInitials: "JM", clienteColor: "#059669",
    descricao: "Cabo Coaxial RG6 (3 rolos)",
    forma: "Boleto", valorTotal: 479.70, totalPago: 479.70, qtdParcelas: 1,
    parcelas: [
      { numero:1, valor:479.70, vencimento:"10/03/2025", pago:true, dataPagamento:"09/03/2025", valorPago:479.70 },
    ],
    status: "quitado", dataCriacao: "01/03/2025", alertaAtivo: false, vendaOrigem: "#0138",
  },
  {
    id: 5, codigo: "PAG-005", clienteId: 2, cliente: "Maria Santos",
    clienteInitials: "MS", clienteColor: "#059669",
    descricao: "Sofá 3 Lugares + Rack TV",
    forma: "Cartão Crédito", valorTotal: 1850.00, totalPago: 1850.00, qtdParcelas: 12,
    parcelas: Array.from({length:12},(_,i)=>({
      numero: i+1, valor: 154.17, vencimento: `${String(i+3).padStart(2,"0")}/2025`,
      pago: true, dataPagamento: `${String(i+3).padStart(2,"0")}/2025`, valorPago: 154.17,
    })),
    status: "quitado", dataCriacao: "04/01/2025", alertaAtivo: false, vendaOrigem: "#0146",
  },
  {
    id: 6, codigo: "PAG-006", clienteId: 5, cliente: "Pedro Costa",
    clienteInitials: "PC", clienteColor: "#DC2626",
    descricao: "Cabo HDMI 5m Premium (2un)",
    forma: "PIX", valorTotal: 159.80, totalPago: 0, qtdParcelas: 1,
    parcelas: [
      { numero:1, valor:159.80, vencimento:"10/03/2025", pago:false },
    ],
    status: "pendente", dataCriacao: "03/03/2025", proximoVencimento: "10/03/2025",
    alertaAtivo: true, vendaOrigem: "#0143",
  },
  {
    id: 7, codigo: "PAG-007", clienteId: 1, cliente: "João Silva",
    clienteInitials: "JS", clienteColor: "#1E40AF",
    descricao: "Antena Parabólica 90cm + Receptor Digital",
    forma: "Crediário", valorTotal: 600.00, totalPago: 400.00, qtdParcelas: 3,
    parcelas: [
      { numero:1, valor:200.00, vencimento:"10/01/2025", pago:true,  dataPagamento:"09/01/2025", valorPago:200.00 },
      { numero:2, valor:200.00, vencimento:"10/02/2025", pago:true,  dataPagamento:"12/02/2025", valorPago:200.00 },
      { numero:3, valor:200.00, vencimento:"10/03/2025", pago:false },
    ],
    status: "parcial", dataCriacao: "05/12/2024", proximoVencimento: "10/03/2025",
    alertaAtivo: true, vendaOrigem: "#0147",
  },
];

const FORMAS: FormaPag[] = ["Dinheiro","Cartão Crédito","Cartão Débito","PIX","Boleto","Crediário","Transferência"];
const CLIENTES_MOCK = [
  { id:1, nome:"João Silva",      initials:"JS", color:"#1E40AF" },
  { id:2, nome:"Maria Santos",    initials:"MS", color:"#059669" },
  { id:3, nome:"Carlos Oliveira", initials:"CO", color:"#7C3AED" },
  { id:5, nome:"Pedro Costa",     initials:"PC", color:"#DC2626" },
  { id:6, nome:"Fernanda Rocha",  initials:"FR", color:"#0891B2" },
  { id:9, nome:"Roberto Alves",   initials:"RA", color:"#DC2626" },
  { id:10,nome:"Juliana Melo",    initials:"JM", color:"#059669" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtBRL = (v: number) => v.toLocaleString("pt-BR", { style:"currency", currency:"BRL" });
const hoje = new Date();
const parseDate = (d: string) => { const [dd,mm,yyyy] = d.split("/"); return new Date(`${yyyy}-${mm}-${dd}`); };
const isAtrasado    = (v: string) => parseDate(v) < hoje;
const diasAtraso    = (v: string) => Math.max(0, Math.floor((hoje.getTime() - parseDate(v).getTime()) / 86400000));
const diasRestantes = (v: string) => Math.max(0, Math.ceil((parseDate(v).getTime() - hoje.getTime()) / 86400000));

const statusCfg: Record<StatusPag,{label:string;color:string;bg:string;border:string;icon:React.ReactNode}> = {
  quitado:  {label:"Quitado",  color:"#059669",bg:"#D1FAE5",border:"#A7F3D0",icon:<Check size={10}/>},
  parcial:  {label:"Parcial",  color:"#2563EB",bg:"#EFF6FF",border:"#BFDBFE",icon:<BarChart2 size={10}/>},
  pendente: {label:"Pendente", color:"#D97706",bg:"#FEF3C7",border:"#FDE68A",icon:<Clock size={10}/>},
  atrasado: {label:"Atrasado", color:"#DC2626",bg:"#FEE2E2",border:"#FECACA",icon:<AlertTriangle size={10}/>},
  cancelado:{label:"Cancelado",color:"#64748B",bg:"#F1F5F9",border:"#E2E8F0",icon:<XCircle size={10}/>},
};

const formaCfg: Record<FormaPag,{color:string;bg:string;icon:React.ReactNode}> = {
  "Dinheiro":       {color:"#059669",bg:"#D1FAE5",icon:<Banknote size={11}/>},
  "Cartão Crédito": {color:"#2563EB",bg:"#EFF6FF",icon:<CreditCard size={11}/>},
  "Cartão Débito":  {color:"#7C3AED",bg:"#EDE9FE",icon:<CreditCard size={11}/>},
  "PIX":            {color:"#0891B2",bg:"#CFFAFE",icon:<Smartphone size={11}/>},
  "Boleto":         {color:"#D97706",bg:"#FEF3C7",icon:<FileText size={11}/>},
  "Crediário":      {color:"#BE185D",bg:"#FCE7F3",icon:<Wallet size={11}/>},
  "Transferência":  {color:"#065F46",bg:"#D1FAE5",icon:<ArrowDownCircle size={11}/>},
};

const inp: React.CSSProperties = {
  width:"100%",background:"#F8FAFC",border:"1.5px solid #E2E8F0",borderRadius:10,
  padding:"10px 13px",fontSize:13,color:C.text,outline:"none",
  fontFamily:"inherit",boxSizing:"border-box",transition:"border-color 0.15s",
};
const sel: React.CSSProperties = {...inp,cursor:"pointer"};
const lbl: React.CSSProperties = {
  fontSize:11,fontWeight:700,color:C.sub,display:"block",
  marginBottom:6,textTransform:"uppercase",letterSpacing:"0.07em",
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({label,value,icon,accent,trend,trendNote,sub}:{label:string;value:string;icon:string;accent:string;trend:number;trendNote:string;sub?:string}) {
  const [hov,setHov]=useState(false);
  const up=trend>=0;
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:C.card,borderRadius:16,padding:"22px 22px 18px",border:`1px solid ${hov?accent+"44":C.border}`,boxShadow:hov?`0 6px 24px ${accent}18`:"0 1px 4px rgba(15,23,42,0.06)",display:"flex",flexDirection:"column",gap:14,transition:"all 0.2s",cursor:"default",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0"}}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div style={{width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{icon}</div>
        <span style={{display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
          {up?<TrendingUp size={10}/>:<TrendingDown size={10}/>} {up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>{value}</div>
        <div style={{fontSize:13,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div>
        {sub&&<div style={{fontSize:11,color:C.muted,marginTop:2}}>{sub}</div>}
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
function Toast({msg,ok}:{msg:string;ok:boolean}) {
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:2000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:"#fff",border:"1px solid #EEF2F8",borderLeft:`4px solid ${ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text}}>
      {ok?<CheckCircle2 size={15} color={C.success}/>:<AlertTriangle size={15} color={C.danger}/>} {msg}
    </div>
  );
}

// ─── Modal Detalhes + Dar Baixa ───────────────────────────────────────────────
function ModalDetalhe({pag,onClose,onBaixa,isADM}:{pag:Pagamento;onClose:()=>void;onBaixa:(pagId:number,parcelaNum:number,valorPago:number)=>void;isADM:boolean}) {
  const [baixaAtiva,setBaixaAtiva]=useState<number|null>(null);
  const [valorBaixa,setValorBaixa]=useState("");
  const st=statusCfg[pag.status];
  const fc=formaCfg[pag.forma];
  const prog=pag.valorTotal>0?(pag.totalPago/pag.valorTotal)*100:0;
  const pagas=pag.parcelas.filter(p=>p.pago).length;

  const handleBaixa=(num:number)=>{
    const v=parseFloat(valorBaixa)||0;
    if(v<=0) return;
    onBaixa(pag.id,num,v);
    setBaixaAtiva(null);
    setValorBaixa("");
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.60)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:22,width:"100%",maxWidth:620,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(15,23,42,0.22)"}}>

        <div style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,padding:"24px 28px",borderRadius:"22px 22px 0 0",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",right:-20,top:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.08)"}}/>
          <div style={{position:"absolute",left:-20,bottom:-30,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`}}/>
          <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",border:"none",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#fff",fontSize:16,lineHeight:1}}>✕</button>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:52,height:52,borderRadius:15,background:pag.clienteColor,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:18,fontWeight:800,flexShrink:0,boxShadow:`0 4px 16px ${pag.clienteColor}66`}}>
              {pag.clienteInitials}
            </div>
            <div>
              <code style={{fontSize:11,background:"rgba(255,255,255,0.20)",color:"#fff",borderRadius:6,padding:"2px 8px",fontWeight:700}}>{pag.codigo}</code>
              <p style={{fontSize:17,fontWeight:800,color:"#fff",margin:"5px 0 4px"}}>{pag.cliente}</p>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <span style={{fontSize:11,fontWeight:700,background:st.bg,color:st.color,borderRadius:20,padding:"2px 9px",display:"flex",alignItems:"center",gap:4}}>{st.icon} {st.label}</span>
                <span style={{fontSize:11,fontWeight:700,background:fc.bg,color:fc.color,borderRadius:20,padding:"2px 9px",display:"flex",alignItems:"center",gap:4}}>{fc.icon} {pag.forma}</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{padding:"22px 28px"}}>
          {/* Progresso */}
          <div style={{background:"#F8FAFC",borderRadius:14,padding:"18px",marginBottom:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div>
                <p style={{fontSize:11,color:C.muted,margin:"0 0 2px",textTransform:"uppercase",letterSpacing:"0.08em"}}>Progresso de Pagamento</p>
                <p style={{fontSize:13,fontWeight:700,color:C.text,margin:0}}>{pag.descricao}</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontSize:22,fontWeight:900,color:C.success,margin:0}}>{fmtBRL(pag.totalPago)}</p>
                <p style={{fontSize:12,color:C.muted,margin:0}}>de {fmtBRL(pag.valorTotal)}</p>
              </div>
            </div>
            <div style={{height:10,borderRadius:10,background:"#E2E8F0",overflow:"hidden",marginBottom:8}}>
              <div style={{height:"100%",width:`${prog}%`,background:prog>=100?C.success:prog>=50?"#2563EB":"#F59E0B",borderRadius:10,transition:"width 0.6s"}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <span style={{fontSize:12,color:C.muted}}><strong style={{color:C.text}}>{pagas}</strong> de <strong style={{color:C.text}}>{pag.qtdParcelas}</strong> parcela{pag.qtdParcelas!==1?"s":""} paga{pagas!==1?"s":""}</span>
              <span style={{fontSize:13,fontWeight:800,color:prog>=100?C.success:"#D97706"}}>{prog.toFixed(0)}%</span>
            </div>
          </div>

          {/* Resumo financeiro */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:18}}>
            {[
              {label:"Total",v:fmtBRL(pag.valorTotal),color:C.text},
              {label:"Pago", v:fmtBRL(pag.totalPago),color:C.success},
              {label:"Saldo",v:fmtBRL(pag.valorTotal-pag.totalPago),color:C.danger},
            ].map(d=>(
              <div key={d.label} style={{background:"#F8FAFC",borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
                <p style={{fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.07em"}}>{d.label}</p>
                <p style={{fontSize:16,fontWeight:800,color:d.color,margin:0}}>{d.v}</p>
              </div>
            ))}
          </div>

          {/* Parcelas */}
          <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 10px",textTransform:"uppercase",letterSpacing:"0.08em",display:"flex",alignItems:"center",gap:6}}>
            <Layers size={12}/> Parcelas ({pag.qtdParcelas}x)
          </p>
          <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:18}}>
            {pag.parcelas.map(parc=>{
              const atrasada=!parc.pago&&isAtrasado(parc.vencimento);
              const emAberto=baixaAtiva===parc.numero;
              return (
                <div key={parc.numero} style={{border:`1.5px solid ${parc.pago?"#A7F3D0":atrasada?"#FECACA":"#E2E8F0"}`,borderRadius:12,padding:"12px 14px",background:parc.pago?"#F0FDF4":atrasada?"#FEF2F2":"#FAFAFA",transition:"all 0.15s"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,flex:1}}>
                      <div style={{width:32,height:32,borderRadius:9,background:parc.pago?C.success:atrasada?C.danger:"#E2E8F0",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {parc.pago?<Check size={15} color="#fff"/>:<span style={{fontSize:11,fontWeight:800,color:atrasada?"#fff":C.sub}}>{parc.numero}</span>}
                      </div>
                      <div>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <span style={{fontSize:13,fontWeight:700,color:C.text}}>{fmtBRL(parc.valor)}</span>
                          {parc.pago&&parc.valorPago&&parc.valorPago!==parc.valor&&<span style={{fontSize:10,color:C.muted}}>(pago: {fmtBRL(parc.valorPago)})</span>}
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
                          <Calendar size={10} color={C.muted}/>
                          <span style={{fontSize:11,color:C.muted}}>Venc.: {parc.vencimento}</span>
                          {parc.pago&&parc.dataPagamento&&<span style={{fontSize:11,color:C.success,fontWeight:600}}>· Pago em {parc.dataPagamento}</span>}
                          {atrasada&&<span style={{fontSize:11,color:C.danger,fontWeight:700}}>· {diasAtraso(parc.vencimento)}d em atraso</span>}
                          {!parc.pago&&!atrasada&&<span style={{fontSize:11,color:"#D97706",fontWeight:600}}>· {diasRestantes(parc.vencimento)}d restantes</span>}
                        </div>
                      </div>
                    </div>
                    {!parc.pago&&isADM&&(
                      <button onClick={()=>{setBaixaAtiva(emAberto?null:parc.numero);setValorBaixa(String(parc.valor));}}
                        style={{display:"flex",alignItems:"center",gap:5,background:emAberto?C.danger:"#EFF6FF",border:`1px solid ${emAberto?"#FECACA":"#BFDBFE"}`,borderRadius:9,padding:"7px 13px",cursor:"pointer",color:emAberto?C.danger:C.blueM,fontSize:12,fontWeight:700,fontFamily:"inherit",transition:"all 0.15s",flexShrink:0}}>
                        {emAberto?<><X size={11}/> Cancelar</>:<><ArrowDownCircle size={11}/> Dar Baixa</>}
                      </button>
                    )}
                  </div>
                  {emAberto&&(
                    <div style={{marginTop:12,paddingTop:12,borderTop:"1px dashed #E2E8F0",display:"grid",gridTemplateColumns:"1fr 130px",gap:10,alignItems:"flex-end"}}>
                      <div>
                        <label style={{...lbl,marginBottom:4}}>Valor Recebido (R$)</label>
                        <input type="number" value={valorBaixa} onChange={e=>setValorBaixa(e.target.value)} placeholder={String(parc.valor)} style={{...inp,borderColor:C.blueM}} autoFocus/>
                      </div>
                      <button onClick={()=>handleBaixa(parc.numero)}
                        style={{display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:`linear-gradient(135deg,${C.success},#059669)`,border:"none",borderRadius:10,padding:"11px 16px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 12px #10B98133`,height:"42px"}}>
                        <Check size={13}/> Confirmar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {pag.observacao&&(
            <div style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:12,padding:"12px 16px",display:"flex",gap:10,alignItems:"flex-start",marginBottom:16}}>
              <AlertTriangle size={14} color={C.warning} style={{marginTop:2,flexShrink:0}}/>
              <p style={{fontSize:13,color:"#92400E",margin:0,lineHeight:1.6}}>{pag.observacao}</p>
            </div>
          )}
        </div>

        <div style={{display:"flex",gap:10,padding:"16px 28px",borderTop:`1px solid ${C.border}`,background:"#F8FAFC",borderRadius:"0 0 22px 22px"}}>
          <button onClick={onClose} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,padding:"12px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Fechar</button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Novo Pagamento ─────────────────────────────────────────────────────
function ModalNovoPagamento({onClose,onSave,nextCod}:{onClose:()=>void;onSave:(p:Omit<Pagamento,"id">)=>void;nextCod:string}) {
  const [clienteId,setClienteId]=useState(0);
  const [descricao,setDescricao]=useState("");
  const [forma,setForma]=useState<FormaPag>("PIX");
  const [valorTotal,setValorTotal]=useState("");
  const [qtdParcelas,setQtdParcelas]=useState(1);
  const [primeiroVenc,setPrimeiroVenc]=useState("");
  const [obs,setObs]=useState("");
  const [tab,setTab]=useState<"dados"|"parcelas"|"resumo">("dados");

  const vt=parseFloat(valorTotal)||0;
  const valorParcela=qtdParcelas>0?vt/qtdParcelas:0;

  const gerarParcelas=():Parcela[]=>{
    if(!primeiroVenc) return [];
    return Array.from({length:qtdParcelas},(_,i)=>{
      const d=new Date(primeiroVenc);
      d.setMonth(d.getMonth()+i);
      const dd=String(d.getDate()).padStart(2,"0");
      const mm=String(d.getMonth()+1).padStart(2,"0");
      const yyyy=d.getFullYear();
      const val=i<qtdParcelas-1?parseFloat(valorParcela.toFixed(2)):parseFloat((vt-parseFloat(valorParcela.toFixed(2))*(qtdParcelas-1)).toFixed(2));
      return {numero:i+1,valor:val,vencimento:`${dd}/${mm}/${yyyy}`,pago:false};
    });
  };

  const parcelas=gerarParcelas();
  const cl=CLIENTES_MOCK.find(c=>c.id===clienteId);
  const canSave=clienteId>0&&descricao.trim()&&vt>0&&primeiroVenc;

  const TABS=[
    {key:"dados",    label:"Dados",    emoji:"📋"},
    {key:"parcelas", label:"Parcelas", emoji:"📅"},
    {key:"resumo",   label:"Resumo",   emoji:"✅"},
  ] as const;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.70)",backdropFilter:"blur(10px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bg,borderRadius:24,width:"100%",maxWidth:600,maxHeight:"94vh",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(15,23,42,0.28)"}}>

        <div style={{padding:"20px 26px 0",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:14,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 6px 18px ${C.blueM}44`}}>
                <Receipt size={20} color="#fff"/>
              </div>
              <div>
                <h2 style={{fontSize:16,fontWeight:900,color:C.text,margin:0}}>Registrar Pagamento <code style={{fontSize:11,color:C.muted,fontWeight:400,marginLeft:4}}>{nextCod}</code></h2>
                <p style={{fontSize:11,color:C.muted,margin:0}}>Preencha os dados do acordo de pagamento</p>
              </div>
            </div>
            <button onClick={onClose} style={{width:34,height:34,background:"#F1F5F9",border:"none",borderRadius:10,cursor:"pointer",color:C.sub,display:"flex",alignItems:"center",justifyContent:"center"}}><X size={16}/></button>
          </div>
          <div style={{display:"flex",gap:2,background:"#F1F5F9",borderRadius:12,padding:4}}>
            {TABS.map(t=>(
              <button key={t.key} onClick={()=>setTab(t.key)}
                style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"8px 6px",border:"none",background:tab===t.key?"#fff":"transparent",cursor:"pointer",fontSize:11,fontWeight:tab===t.key?700:500,color:tab===t.key?C.blueM:C.muted,borderRadius:9,fontFamily:"inherit",transition:"all 0.15s",boxShadow:tab===t.key?"0 2px 8px rgba(0,0,0,0.08)":"none"}}>
                <span>{t.emoji}</span><span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{flex:1,overflowY:"auto",padding:"20px 26px"}}>

          {tab==="dados"&&(
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div style={{background:C.card,borderRadius:14,padding:"16px",display:"flex",flexDirection:"column",gap:12}}>
                <div>
                  <label style={lbl}><User size={9} style={{display:"inline",marginRight:4}}/>Cliente *</label>
                  <select value={clienteId} onChange={e=>setClienteId(parseInt(e.target.value))} style={sel}>
                    <option value={0}>Selecione o cliente…</option>
                    {CLIENTES_MOCK.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}><FileText size={9} style={{display:"inline",marginRight:4}}/>Descrição / Produto(s) *</label>
                  <input value={descricao} onChange={e=>setDescricao(e.target.value)} placeholder="Ex: Receptor IPTV + Antena Parabólica" style={inp}/>
                </div>
                <div>
                  <label style={lbl}><DollarSign size={9} style={{display:"inline",marginRight:4}}/>Valor Total (R$) *</label>
                  <input type="number" min={0} step={0.01} value={valorTotal} onChange={e=>setValorTotal(e.target.value)} placeholder="0,00" style={inp}/>
                </div>
              </div>

              <div style={{background:C.card,borderRadius:14,padding:"16px"}}>
                <label style={{...lbl,marginBottom:10}}>Forma de Pagamento *</label>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:16}}>
                  {FORMAS.map(f=>{
                    const fc=formaCfg[f];
                    const active=forma===f;
                    return (
                      <button key={f} onClick={()=>setForma(f)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,padding:"10px 6px",border:`1.5px solid ${active?fc.color:C.border}`,background:active?fc.bg:"#F8FAFC",borderRadius:11,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                        <span style={{color:fc.color}}>{fc.icon}</span>
                        <span style={{fontSize:10,fontWeight:active?700:500,color:active?fc.color:C.sub,textAlign:"center"}}>{f}</span>
                      </button>
                    );
                  })}
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div>
                    <label style={lbl}>Número de Parcelas</label>
                    <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                      {[1,2,3,4,6,8,10,12].map(n=>(
                        <button key={n} onClick={()=>setQtdParcelas(n)}
                          style={{padding:"7px 13px",borderRadius:9,border:`1.5px solid ${qtdParcelas===n?C.blueM:C.border}`,background:qtdParcelas===n?"#EFF6FF":"#F8FAFC",color:qtdParcelas===n?C.blueM:C.sub,fontSize:12,fontWeight:qtdParcelas===n?700:500,cursor:"pointer",fontFamily:"inherit",transition:"all 0.12s"}}>
                          {n===1?"À vista":`${n}x`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={lbl}>1º Vencimento *</label>
                    <input type="date" value={primeiroVenc} onChange={e=>setPrimeiroVenc(e.target.value)} style={inp}/>
                  </div>
                </div>
                {vt>0&&qtdParcelas>1&&(
                  <div style={{marginTop:12,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:10,padding:"10px 14px",fontSize:13,color:C.blueM,fontWeight:600}}>
                    {qtdParcelas}x de {fmtBRL(valorParcela)} mensais
                  </div>
                )}
              </div>

              <div style={{background:C.card,borderRadius:14,padding:"16px"}}>
                <label style={lbl}>Observação</label>
                <textarea value={obs} onChange={e=>setObs(e.target.value)} placeholder="Anotações internas sobre o acordo…" style={{...inp,minHeight:80,resize:"vertical",lineHeight:1.7}}/>
              </div>
            </div>
          )}

          {tab==="parcelas"&&(
            <div>
              {!primeiroVenc||vt===0?(
                <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF3C7",border:"1px solid #FDE68A",borderRadius:12,padding:"14px 16px"}}>
                  <AlertTriangle size={15} color={C.warning}/>
                  <span style={{fontSize:13,color:"#92400E",fontWeight:600}}>Preencha o valor e a data do primeiro vencimento na aba Dados.</span>
                </div>
              ):(
                <div>
                  <div style={{background:C.card,borderRadius:14,padding:"14px 16px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:13,fontWeight:700,color:C.text}}>{qtdParcelas} parcela{qtdParcelas!==1?"s":""} de {fmtBRL(valorParcela)}</span>
                    <span style={{fontSize:14,fontWeight:900,color:C.success}}>{fmtBRL(vt)}</span>
                  </div>
                  {parcelas.map(p=>(
                    <div key={p.numero} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 16px",marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:30,height:30,borderRadius:8,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:C.blueM}}>{p.numero}</div>
                        <div>
                          <p style={{fontSize:13,fontWeight:700,color:C.text,margin:0}}>{fmtBRL(p.valor)}</p>
                          <p style={{fontSize:11,color:C.muted,margin:0,display:"flex",alignItems:"center",gap:4}}><Calendar size={9}/>Vencimento: {p.vencimento}</p>
                        </div>
                      </div>
                      <span style={{fontSize:11,fontWeight:700,color:"#D97706",background:"#FEF3C7",borderRadius:20,padding:"3px 9px",display:"flex",alignItems:"center",gap:4}}><Clock size={9}/> Pendente</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab==="resumo"&&(
            <div>
              {!canSave&&(
                <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF3C7",border:"1px solid #FDE68A",borderRadius:12,padding:"12px 16px",marginBottom:14}}>
                  <AlertTriangle size={15} color={C.warning}/>
                  <span style={{fontSize:13,color:"#92400E",fontWeight:600}}>Preencha todos os campos obrigatórios (*) antes de finalizar.</span>
                </div>
              )}
              <div style={{background:C.card,borderRadius:14,padding:"16px",marginBottom:12}}>
                {[
                  {k:"Código",      v:nextCod},
                  {k:"Cliente",     v:cl?.nome||"—"},
                  {k:"Descrição",   v:descricao||"—"},
                  {k:"Forma",       v:forma},
                  {k:"Valor Total", v:fmtBRL(vt)},
                  {k:"Parcelas",    v:qtdParcelas===1?"À vista":`${qtdParcelas}x de ${fmtBRL(valorParcela)}`},
                  {k:"1º Venc.",    v:primeiroVenc?primeiroVenc.split("-").reverse().join("/"):"—"},
                ].map(row=>(
                  <div key={row.k} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                    <span style={{fontSize:12,color:C.muted}}>{row.k}</span>
                    <span style={{fontSize:13,fontWeight:600,color:C.text}}>{row.v}</span>
                  </div>
                ))}
              </div>
              {obs&&<div style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:12,padding:"12px 16px",fontSize:13,color:"#92400E"}}>{obs}</div>}
            </div>
          )}
        </div>

        <div style={{padding:"14px 26px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,flexShrink:0,background:"#F8FAFC",borderRadius:"0 0 24px 24px"}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:11,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          {tab!=="resumo"&&(
            <button onClick={()=>setTab(tab==="dados"?"parcelas":"resumo")}
              style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:C.blueM,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
              Próximo <ChevronRight size={15}/>
            </button>
          )}
          {tab==="resumo"&&(
            <button disabled={!canSave}
              onClick={()=>{
                if(!canSave||!cl) return;
                const ps=gerarParcelas();
                onSave({
                  codigo:nextCod, clienteId:cl.id, cliente:cl.nome,
                  clienteInitials:cl.initials, clienteColor:cl.color,
                  descricao, forma, valorTotal:vt, totalPago:0,
                  parcelas:ps, qtdParcelas,
                  status:"pendente", dataCriacao:new Date().toLocaleDateString("pt-BR"),
                  proximoVencimento:ps[0]?.vencimento,
                  observacao:obs||undefined, alertaAtivo:true,
                });
                onClose();
              }}
              style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:canSave?`linear-gradient(135deg,${C.blue},${C.blueM})`:"#94A3B8",border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:canSave?"pointer":"not-allowed",fontFamily:"inherit",boxShadow:canSave?`0 4px 16px ${C.blueM}44`:"none"}}>
              <Save size={14}/> Registrar Pagamento
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Pagamentos() {
  const { user } = useAuth();
  const isADM = user?.profile === "ADM";

  const [pagamentos,setPagamentos]=useState<Pagamento[]>(MOCK_PAGAMENTOS);
  const [search,    setSearch]    =useState("");
  const [stFilter,  setStFilter]  =useState<"todos"|StatusPag>("todos");
  const [formaFilt, setFormaFilt] =useState("Todos");
  const [sort,      setSort]      =useState<{col:string;dir:"asc"|"desc"}>({col:"id",dir:"desc"});
  const [modal,     setModal]     =useState<"novo"|"detalhe"|null>(null);
  const [selected,  setSelected]  =useState<Pagamento|null>(null);
  const [toast,     setToast]     =useState<{msg:string;ok:boolean}|null>(null);
  const [rowMenu,   setRowMenu]   =useState<number|null>(null);
  const [abaView,   setAbaView]   =useState<"lista"|"vencimentos"|"clientes">("lista");

  const showToast=(msg:string,ok=true)=>{setToast({msg,ok});setTimeout(()=>setToast(null),3200);};
  const toggleSort=(col:string)=>setSort(s=>({col,dir:s.col===col&&s.dir==="asc"?"desc":"asc"}));

  const handleBaixa=(pagId:number,parcelaNum:number,valorPago:number)=>{
    const update=(p:Pagamento)=>{
      if(p.id!==pagId) return p;
      const novasParcelas=p.parcelas.map(parc=>parc.numero===parcelaNum?{...parc,pago:true,dataPagamento:new Date().toLocaleDateString("pt-BR"),valorPago}:parc);
      const novoTotalPago=novasParcelas.reduce((s,parc)=>s+(parc.pago?(parc.valorPago??parc.valor):0),0);
      const todasPagas=novasParcelas.every(parc=>parc.pago);
      const proximaAberta=novasParcelas.find(parc=>!parc.pago);
      return {...p,parcelas:novasParcelas,totalPago:novoTotalPago,status:(todasPagas?"quitado":"parcial") as StatusPag,proximoVencimento:proximaAberta?.vencimento};
    };
    setPagamentos(prev=>prev.map(update));
    setSelected(prev=>prev&&prev.id===pagId?update(prev):prev);
    showToast("Baixa registrada com sucesso! ✓");
  };

  const handleNovoSave=(data:Omit<Pagamento,"id">)=>{
    setPagamentos(prev=>[{id:Date.now(),...data},...prev]);
    showToast("Pagamento registrado com sucesso!");
  };

  const nextCod=`PAG-${String(pagamentos.length+1).padStart(3,"0")}`;

  const filtered=useMemo(()=>{
    let d=pagamentos
      .filter(p=>stFilter==="todos"||p.status===stFilter)
      .filter(p=>formaFilt==="Todos"||p.forma===formaFilt)
      .filter(p=>{
        const q=search.toLowerCase();
        return p.cliente.toLowerCase().includes(q)||p.codigo.toLowerCase().includes(q)||p.descricao.toLowerCase().includes(q);
      });
    return [...d].sort((a,b)=>{
      const av=(a as unknown as Record<string,unknown>)[sort.col];
      const bv=(b as unknown as Record<string,unknown>)[sort.col];
      if(av===bv) return 0;
      const cmp=typeof av==="string"&&typeof bv==="string"?av.localeCompare(bv):(av as number)<(bv as number)?-1:1;
      return cmp*(sort.dir==="asc"?1:-1);
    });
  },[pagamentos,stFilter,formaFilt,search,sort]);

  const kpis=useMemo(()=>{
    const ativos=pagamentos.filter(p=>p.status!=="quitado"&&p.status!=="cancelado");
    const totalAReceber=ativos.reduce((s,p)=>s+(p.valorTotal-p.totalPago),0);
    const totalRecebido=pagamentos.reduce((s,p)=>s+p.totalPago,0);
    const atrasados=pagamentos.filter(p=>p.status==="atrasado").length;
    return {totalAReceber,totalRecebido,atrasados,totalAcordos:pagamentos.length};
  },[pagamentos]);

  const parcelasAbertas=useMemo(()=>{
    const list:{pag:Pagamento;parc:Parcela}[]=[];
    pagamentos.forEach(p=>p.parcelas.filter(parc=>!parc.pago).forEach(parc=>list.push({pag:p,parc})));
    return list.sort((a,b)=>parseDate(a.parc.vencimento).getTime()-parseDate(b.parc.vencimento).getTime());
  },[pagamentos]);

  const clientesSaldo=useMemo(()=>{
    const map=new Map<number,{cliente:string;initials:string;color:string;saldo:number;qtdAbertos:number;atrasado:boolean}>();
    pagamentos.forEach(p=>{
      if(p.status==="quitado"||p.status==="cancelado") return;
      const saldo=p.valorTotal-p.totalPago;
      if(saldo<=0) return;
      const atual=map.get(p.clienteId)||{cliente:p.cliente,initials:p.clienteInitials,color:p.clienteColor,saldo:0,qtdAbertos:0,atrasado:false};
      map.set(p.clienteId,{...atual,saldo:atual.saldo+saldo,qtdAbertos:atual.qtdAbertos+1,atrasado:atual.atrasado||p.status==="atrasado"});
    });
    return Array.from(map.entries()).sort((a,b)=>b[1].saldo-a[1].saldo);
  },[pagamentos]);

  const SortIcon=({col}:{col:string})=>(
    <span style={{display:"inline-flex",flexDirection:"column",verticalAlign:"middle"}}>
      <ChevronUp   size={9} color={sort.col===col&&sort.dir==="asc"  ?C.blueM:"#CBD5E1"}/>
      <ChevronDown size={9} color={sort.col===col&&sort.dir==="desc" ?C.blueM:"#CBD5E1"} style={{marginTop:-2}}/>
    </span>
  );

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%",fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>

      {modal==="novo"&&<ModalNovoPagamento nextCod={nextCod} onClose={()=>setModal(null)} onSave={handleNovoSave}/>}
      {modal==="detalhe"&&selected&&<ModalDetalhe pag={selected} isADM={isADM} onClose={()=>{setModal(null);setSelected(null);}} onBaixa={handleBaixa}/>}
      {toast&&<Toast msg={toast.msg} ok={toast.ok}/>}

      {/* ── Hero Banner ── */}
      <div style={{background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,borderRadius:18,padding:"24px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,gap:16,flexWrap:"wrap" as const,boxShadow:`0 8px 32px ${C.blue}33`,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>
        <div>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px"}}>
            Controle de <span style={{color:"#FDE68A"}}>Pagamentos</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/> {kpis.totalAcordos} acordos registrados
            </span>
            {kpis.atrasados>0&&<span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#FCA5A5",fontWeight:600}}><AlertTriangle size={12}/> {kpis.atrasados} em atraso</span>}
          </div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const}}>
          <button style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            <Download size={14}/> Exportar
          </button>
          <button onClick={()=>setModal("novo")}
            style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}
            onMouseEnter={e=>((e.currentTarget as HTMLElement).style.transform="translateY(-1px)")}
            onMouseLeave={e=>((e.currentTarget as HTMLElement).style.transform="translateY(0)")}>
            <Plus size={15}/> Registrar Pagamento
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22}}>
        <KpiCard label="A Receber"        value={fmtBRL(kpis.totalAReceber)}                     icon="💳" accent={C.blueM}  trend={3.4}  trendNote="saldo devedor"  sub="de acordos ativos"/>
        <KpiCard label="Total Recebido"   value={`R$ ${(kpis.totalRecebido/1000).toFixed(1)}k`}  icon="💰" accent={C.success} trend={11.2} trendNote="acumulado"      sub="pagamentos baixados"/>
        <KpiCard label="Em Atraso"        value={String(kpis.atrasados)}                         icon="🚨" accent={C.danger}  trend={-2.1} trendNote="clientes"       sub="requerem ação imediata"/>
        <KpiCard label="Clientes c/ Saldo" value={String(clientesSaldo.length)}                  icon="👤" accent={C.orange}  trend={0.0}  trendNote="com débito"    />
        <KpiCard label="Quitados"         value={String(pagamentos.filter(p=>p.status==="quitado").length)} icon="✅" accent="#059669" trend={8.5} trendNote="100% pagos"/>
      </div>

      {kpis.atrasados>0&&(
        <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:12,padding:"12px 18px",marginBottom:14}}>
          <AlertTriangle size={16} color={C.danger}/>
          <span style={{fontSize:13,color:C.danger,fontWeight:600}}>{kpis.atrasados} acordo{kpis.atrasados!==1?"s":""} em atraso — entre em contato com o{kpis.atrasados!==1?"s":""} cliente{kpis.atrasados!==1?"s":""} imediatamente!</span>
          <button onClick={()=>setStFilter("atrasado")} style={{marginLeft:"auto",background:"#FEE2E2",border:"1px solid #FECACA",borderRadius:8,padding:"5px 12px",cursor:"pointer",fontSize:12,fontWeight:700,color:C.danger,fontFamily:"inherit"}}>Ver atrasados</button>
        </div>
      )}

      {/* ── Abas de visualização ── */}
      <div style={{display:"flex",gap:2,background:"#F1F5F9",borderRadius:13,padding:5,marginBottom:16,width:"fit-content"}}>
        {[
          {key:"lista",       label:"📋 Lista de Acordos"},
          {key:"vencimentos", label:"📅 Calendário de Vencimentos"},
          {key:"clientes",    label:"👥 Clientes Devedores"},
        ].map(t=>(
          <button key={t.key} onClick={()=>setAbaView(t.key as typeof abaView)}
            style={{padding:"9px 18px",border:"none",background:abaView===t.key?"#fff":"transparent",cursor:"pointer",fontSize:12,fontWeight:abaView===t.key?700:500,color:abaView===t.key?C.blueM:C.sub,borderRadius:10,fontFamily:"inherit",transition:"all 0.15s",boxShadow:abaView===t.key?"0 2px 8px rgba(0,0,0,0.08)":"none",whiteSpace:"nowrap"}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ══ ABA LISTA ══ */}
      {abaView==="lista"&&(
        <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden"}}>
          <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>
            <div style={{position:"relative",flex:"1 1 260px"}}>
              <Search size={14} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por cliente, código ou produto…"
                style={{width:"100%",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px 9px 36px",fontSize:13,color:C.text,outline:"none",fontFamily:"inherit",boxSizing:"border-box" as const}}
                onFocus={e=>(e.target.style.borderColor=C.blueM)} onBlur={e=>(e.target.style.borderColor=C.border)}/>
            </div>
            <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
              {(["todos","pendente","parcial","atrasado","quitado"] as const).map((s,i)=>{
                const labels:Record<string,string>={todos:"Todos",pendente:"Pendente",parcial:"Parcial",atrasado:"Atrasado",quitado:"Quitado"};
                return (
                  <button key={s} onClick={()=>setStFilter(s)}
                    style={{padding:"9px 13px",border:"none",cursor:"pointer",background:stFilter===s?"#EFF6FF":"transparent",color:stFilter===s?C.blueM:C.sub,fontSize:11,fontWeight:stFilter===s?700:500,fontFamily:"inherit",borderRight:i<4?`1px solid ${C.border}`:"none",transition:"all 0.15s",whiteSpace:"nowrap"}}>
                    {labels[s]}
                  </button>
                );
              })}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"0 12px"}}>
              <CreditCard size={13} color={C.muted}/>
              <select value={formaFilt} onChange={e=>setFormaFilt(e.target.value)} style={{background:"transparent",border:"none",fontSize:12,color:C.sub,fontFamily:"inherit",cursor:"pointer",outline:"none",padding:"9px 0"}}>
                <option>Todos</option>
                {FORMAS.map(f=><option key={f}>{f}</option>)}
              </select>
            </div>
            <button style={{display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit"}}><RefreshCw size={12}/> Atualizar</button>
            <span style={{fontSize:12,color:C.muted,marginLeft:"auto"}}><strong style={{color:C.text}}>{filtered.length}</strong> acordo{filtered.length!==1?"s":""}</span>
          </div>

          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",minWidth:1000}}>
              <thead>
                <tr style={{background:"#F8FAFC"}}>
                  {[{h:"Código",col:"codigo"},{h:"Cliente",col:"cliente"},{h:"Descrição",col:null},{h:"Forma",col:"forma"},{h:"Total",col:"valorTotal"},{h:"Pago",col:"totalPago"},{h:"Saldo",col:null},{h:"Parcelas",col:null},{h:"Próx. Venc.",col:"proximoVencimento"},{h:"Status",col:"status"},{h:"",col:null}].map(({h,col})=>(
                    <th key={h} onClick={()=>col&&toggleSort(col)}
                      style={{padding:"11px 14px",textAlign:"left",fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.07em",cursor:col?"pointer":"default",whiteSpace:"nowrap",userSelect:"none",borderBottom:`1px solid ${C.border}`}}>
                      <span style={{display:"inline-flex",alignItems:"center",gap:4}}>{h}{col&&<SortIcon col={col}/>}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length===0&&(
                  <tr><td colSpan={11} style={{padding:"56px",textAlign:"center",color:C.muted,fontSize:14}}>
                    <div style={{fontSize:40,marginBottom:12}}>💳</div>
                    <p style={{fontWeight:600,margin:"0 0 4px",color:C.sub}}>Nenhum pagamento encontrado</p>
                  </td></tr>
                )}
                {filtered.map((p,i)=>{
                  const st=statusCfg[p.status];
                  const fc=formaCfg[p.forma];
                  const prog=p.valorTotal>0?(p.totalPago/p.valorTotal)*100:0;
                  const saldo=p.valorTotal-p.totalPago;
                  const pagas=p.parcelas.filter(parc=>parc.pago).length;
                  const atrasadoFlag=p.status==="atrasado";
                  return (
                    <tr key={p.id}
                      style={{borderBottom:`1px solid ${C.bg}`,background:atrasadoFlag?"#FFF5F5":i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}
                      onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                      onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=atrasadoFlag?"#FFF5F5":i%2===0?C.card:"#FAFBFF")}>

                      <td style={{padding:"12px 14px"}}><code style={{fontSize:11,fontWeight:800,color:C.blueM,background:"#EFF6FF",borderRadius:6,padding:"2px 8px"}}>{p.codigo}</code></td>
                      <td style={{padding:"12px 14px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <div style={{width:32,height:32,borderRadius:9,background:p.clienteColor,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:10,fontWeight:800,flexShrink:0}}>{p.clienteInitials}</div>
                          <div>
                            <p style={{fontSize:13,fontWeight:600,color:C.text,margin:"0 0 1px"}}>{p.cliente}</p>
                            {p.vendaOrigem&&<p style={{fontSize:10,color:C.muted,margin:0}}>Venda {p.vendaOrigem}</p>}
                          </div>
                        </div>
                      </td>
                      <td style={{padding:"12px 14px",maxWidth:180}}><p style={{fontSize:12,color:C.sub,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.descricao}</p></td>
                      <td style={{padding:"12px 14px"}}><span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,color:fc.color,background:fc.bg,borderRadius:20,padding:"3px 9px"}}>{fc.icon} {p.forma}</span></td>
                      <td style={{padding:"12px 14px",fontSize:13,fontWeight:700,color:C.text}}>{fmtBRL(p.valorTotal)}</td>
                      <td style={{padding:"12px 14px",fontSize:13,fontWeight:700,color:C.success}}>{fmtBRL(p.totalPago)}</td>
                      <td style={{padding:"12px 14px",fontSize:13,fontWeight:700,color:saldo>0?C.danger:C.success}}>{saldo>0?`-${fmtBRL(saldo)}`:<Check size={13} color={C.success}/>}</td>
                      <td style={{padding:"12px 14px"}}>
                        <div>
                          <div style={{fontSize:12,fontWeight:700,color:C.text,marginBottom:3}}>{pagas}/{p.qtdParcelas}</div>
                          <div style={{height:4,borderRadius:4,background:"#E2E8F0",overflow:"hidden",width:64}}>
                            <div style={{height:"100%",width:`${prog}%`,background:prog>=100?C.success:prog>=50?C.blueM:"#F59E0B",borderRadius:4}}/>
                          </div>
                        </div>
                      </td>
                      <td style={{padding:"12px 14px"}}>
                        {p.proximoVencimento?(
                          <div>
                            <p style={{fontSize:12,fontWeight:600,color:atrasadoFlag?C.danger:C.text,margin:"0 0 1px",display:"flex",alignItems:"center",gap:4}}>
                              {atrasadoFlag&&<AlertTriangle size={10} color={C.danger}/>}{p.proximoVencimento}
                            </p>
                            <p style={{fontSize:10,color:atrasadoFlag?C.danger:C.muted,fontWeight:atrasadoFlag?700:400,margin:0}}>
                              {atrasadoFlag?`${diasAtraso(p.proximoVencimento)}d em atraso`:`${diasRestantes(p.proximoVencimento)}d restantes`}
                            </p>
                          </div>
                        ):<span style={{fontSize:12,color:C.muted}}>—</span>}
                      </td>
                      <td style={{padding:"12px 14px"}}><span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,color:st.color,background:st.bg,border:`1px solid ${st.border}`,borderRadius:20,padding:"3px 10px",whiteSpace:"nowrap"}}>{st.icon} {st.label}</span></td>
                      <td style={{padding:"12px 14px",position:"relative"}}>
                        <button onClick={()=>setRowMenu(rowMenu===p.id?null:p.id)}
                          style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:9,border:"1px solid transparent",background:"transparent",cursor:"pointer",color:C.sub,transition:"all 0.15s"}}
                          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background="#F1F5F9"}
                          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background="transparent"}>
                          <MoreHorizontal size={15}/>
                        </button>
                        {rowMenu===p.id&&(
                          <>
                            <div style={{position:"fixed",inset:0,zIndex:10}} onClick={()=>setRowMenu(null)}/>
                            <div style={{position:"absolute",right:8,top:46,zIndex:20,background:C.card,border:`1px solid ${C.border}`,borderRadius:13,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",overflow:"hidden",width:180,padding:"5px"}}>
                              <button onClick={()=>{setSelected(p);setModal("detalhe");setRowMenu(null);}}
                                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.text,fontFamily:"inherit",borderRadius:9,textAlign:"left"}}
                                onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                                onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
                                <Eye size={13} color={C.blueM}/> Ver / Dar Baixa
                              </button>
                              <button onClick={()=>{setPagamentos(prev=>prev.map(x=>x.id===p.id?{...x,alertaAtivo:!x.alertaAtivo}:x));setRowMenu(null);showToast(p.alertaAtivo?"Alerta desativado.":"Alerta ativado!");}}
                                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.text,fontFamily:"inherit",borderRadius:9,textAlign:"left"}}
                                onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                                onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
                                {p.alertaAtivo?<BellOff size={13} color={C.muted}/>:<Bell size={13} color={C.warning}/>}
                                {p.alertaAtivo?"Desativar alerta":"Ativar alerta"}
                              </button>
                              {isADM&&(
                                <>
                                  <div style={{height:1,background:"#F1F5F9",margin:"4px 0"}}/>
                                  <button onClick={()=>{setPagamentos(prev=>prev.filter(x=>x.id!==p.id));setRowMenu(null);showToast("Pagamento removido.",false);}}
                                    style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,color:C.danger,fontFamily:"inherit",borderRadius:9,textAlign:"left"}}
                                    onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#FEF2F2")}
                                    onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background="transparent")}>
                                    <Trash2 size={13}/> Excluir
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

          <div style={{padding:"13px 20px",borderTop:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:"#F8FAFC",flexWrap:"wrap" as const,gap:8}}>
            <span style={{fontSize:12,color:C.sub}}>Exibindo <strong style={{color:C.text}}>{filtered.length}</strong> de <strong style={{color:C.text}}>{pagamentos.length}</strong> acordos</span>
            <div style={{display:"flex",alignItems:"center",gap:16}}>
              <span style={{fontSize:12,color:C.sub}}>Total a receber: <strong style={{color:C.danger}}>{fmtBRL(filtered.filter(p=>p.status!=="quitado").reduce((s,p)=>s+(p.valorTotal-p.totalPago),0))}</strong></span>
              <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>
                Atualizado agora mesmo
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ ABA VENCIMENTOS ══ */}
      {abaView==="vencimentos"&&(
        <div>
          {parcelasAbertas.length===0?(
            <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,padding:"56px",textAlign:"center",color:C.muted}}>
              <div style={{fontSize:40,marginBottom:12}}>🎉</div>
              <p style={{fontWeight:700,fontSize:15,color:C.sub,margin:"0 0 4px"}}>Nenhuma parcela em aberto!</p>
            </div>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))",gap:12}}>
              {parcelasAbertas.map(({pag,parc})=>{
                const atrasada=isAtrasado(parc.vencimento);
                const dias=atrasada?diasAtraso(parc.vencimento):diasRestantes(parc.vencimento);
                const urgente=!atrasada&&dias<=3;
                const fc=formaCfg[pag.forma];
                return (
                  <div key={`${pag.id}-${parc.numero}`}
                    style={{background:C.card,border:`1.5px solid ${atrasada?"#FECACA":urgente?"#FDE68A":"#E2E8F0"}`,borderRadius:14,padding:"16px",display:"flex",flexDirection:"column",gap:10,boxShadow:"0 1px 6px rgba(15,23,42,0.05)",transition:"all 0.2s"}}
                    onMouseEnter={e=>((e.currentTarget as HTMLElement).style.transform="translateY(-2px)")}
                    onMouseLeave={e=>((e.currentTarget as HTMLElement).style.transform="translateY(0)")}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:40,height:40,borderRadius:11,background:pag.clienteColor,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800,flexShrink:0}}>{pag.clienteInitials}</div>
                        <div>
                          <p style={{fontSize:13,fontWeight:700,color:C.text,margin:"0 0 2px"}}>{pag.cliente}</p>
                          <p style={{fontSize:11,color:C.muted,margin:0}}>{pag.codigo} · Parcela {parc.numero}/{pag.qtdParcelas}</p>
                        </div>
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <p style={{fontSize:18,fontWeight:900,color:atrasada?C.danger:C.text,margin:0}}>{fmtBRL(parc.valor)}</p>
                        <span style={{fontSize:10,fontWeight:700,display:"inline-flex",alignItems:"center",gap:4,color:atrasada?C.danger:urgente?"#D97706":"#059669",background:atrasada?"#FEF2F2":urgente?"#FFFBEB":"#F0FDF4",borderRadius:20,padding:"2px 8px",marginTop:3}}>
                          {atrasada?<AlertTriangle size={9}/>:<Clock size={9}/>}
                          {atrasada?`${dias}d em atraso`:dias===0?"Vence hoje!":`${dias}d restantes`}
                        </span>
                      </div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"#F8FAFC",borderRadius:10,padding:"8px 12px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <Calendar size={12} color={C.muted}/>
                        <span style={{fontSize:12,color:C.sub}}>Vencimento: <strong style={{color:atrasada?C.danger:C.text}}>{parc.vencimento}</strong></span>
                      </div>
                      <span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:10,fontWeight:700,color:fc.color,background:fc.bg,borderRadius:20,padding:"2px 8px"}}>{fc.icon} {pag.forma}</span>
                    </div>
                    <p style={{fontSize:11,color:C.muted,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{pag.descricao}</p>
                    {isADM&&(
                      <button onClick={()=>{setSelected(pag);setModal("detalhe");}}
                        style={{display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:atrasada?`linear-gradient(135deg,${C.danger},#b91c1c)`:`linear-gradient(135deg,${C.success},#059669)`,border:"none",borderRadius:10,padding:"10px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 3px 12px ${atrasada?C.danger:C.success}33`}}>
                        <ArrowDownCircle size={13}/> {atrasada?"Regularizar":"Dar Baixa"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ ABA CLIENTES DEVEDORES ══ */}
      {abaView==="clientes"&&(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {clientesSaldo.length===0?(
            <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,padding:"56px",textAlign:"center",color:C.muted}}>
              <div style={{fontSize:40,marginBottom:12}}>🎉</div>
              <p style={{fontWeight:700,fontSize:15,color:C.sub,margin:"0 0 4px"}}>Nenhum cliente com saldo devedor!</p>
            </div>
          ):clientesSaldo.map(([clienteId,info])=>{
            const acordosCliente=pagamentos.filter(p=>p.clienteId===clienteId&&p.status!=="quitado"&&p.status!=="cancelado");
            return (
              <div key={clienteId} style={{background:C.card,border:`1.5px solid ${info.atrasado?"#FECACA":C.border}`,borderRadius:16,overflow:"hidden",boxShadow:"0 1px 6px rgba(15,23,42,0.06)"}}>
                <div style={{padding:"16px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${C.border}`,background:info.atrasado?"#FEF2F2":"#FAFAFA",flexWrap:"wrap",gap:12}}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:44,height:44,borderRadius:13,background:info.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:15,fontWeight:800,flexShrink:0,boxShadow:`0 3px 10px ${info.color}55`}}>{info.initials}</div>
                    <div>
                      <p style={{fontSize:15,fontWeight:800,color:C.text,margin:"0 0 3px"}}>{info.cliente}</p>
                      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                        <span style={{fontSize:11,fontWeight:600,color:C.muted}}>{info.qtdAbertos} acordo{info.qtdAbertos!==1?"s":""} em aberto</span>
                        {info.atrasado&&<span style={{fontSize:11,fontWeight:700,color:C.danger,background:"#FEE2E2",borderRadius:20,padding:"1px 8px",display:"flex",alignItems:"center",gap:3}}><AlertTriangle size={9}/> Possui atraso</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <p style={{fontSize:11,color:C.muted,margin:"0 0 2px",textTransform:"uppercase",letterSpacing:"0.07em"}}>Saldo Devedor</p>
                    <p style={{fontSize:24,fontWeight:900,color:C.danger,margin:0}}>{fmtBRL(info.saldo)}</p>
                  </div>
                </div>
                <div style={{padding:"12px 20px",display:"flex",flexDirection:"column",gap:8}}>
                  {acordosCliente.map(pag=>{
                    const st=statusCfg[pag.status];
                    const fc=formaCfg[pag.forma];
                    const saldo=pag.valorTotal-pag.totalPago;
                    const pagas=pag.parcelas.filter(p=>p.pago).length;
                    const prog=pag.valorTotal>0?(pag.totalPago/pag.valorTotal)*100:0;
                    return (
                      <div key={pag.id} style={{background:"#F8FAFC",border:`1px solid ${pag.status==="atrasado"?"#FECACA":"#E2E8F0"}`,borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                        <div style={{flex:"1 1 200px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                            <code style={{fontSize:10,color:C.blueM,background:"#EFF6FF",borderRadius:5,padding:"1px 7px",fontWeight:700}}>{pag.codigo}</code>
                            <span style={{fontSize:11,fontWeight:700,color:st.color,background:st.bg,border:`1px solid ${st.border}`,borderRadius:20,padding:"1px 8px",display:"inline-flex",alignItems:"center",gap:3}}>{st.icon}{st.label}</span>
                          </div>
                          <p style={{fontSize:12,color:C.sub,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{pag.descricao}</p>
                        </div>
                        <div style={{display:"flex",gap:16,alignItems:"center",flexWrap:"wrap"}}>
                          <div style={{textAlign:"center"}}>
                            <p style={{fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase"}}>Parcelas</p>
                            <p style={{fontSize:13,fontWeight:700,color:C.text,margin:0}}>{pagas}/{pag.qtdParcelas}</p>
                          </div>
                          <div style={{textAlign:"center"}}>
                            <p style={{fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase"}}>Pago</p>
                            <p style={{fontSize:13,fontWeight:700,color:C.success,margin:0}}>{fmtBRL(pag.totalPago)}</p>
                          </div>
                          <div style={{textAlign:"center"}}>
                            <p style={{fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase"}}>Falta</p>
                            <p style={{fontSize:13,fontWeight:700,color:C.danger,margin:0}}>{fmtBRL(saldo)}</p>
                          </div>
                          <div style={{minWidth:80}}>
                            <div style={{height:5,borderRadius:5,background:"#E2E8F0",overflow:"hidden",marginBottom:2}}>
                              <div style={{height:"100%",width:`${prog}%`,background:prog>=100?C.success:prog>=50?C.blueM:"#F59E0B",borderRadius:5}}/>
                            </div>
                            <span style={{fontSize:9,color:C.muted}}>{prog.toFixed(0)}% quitado</span>
                          </div>
                          {isADM&&(
                            <button onClick={()=>{setSelected(pag);setModal("detalhe");}}
                              style={{display:"flex",alignItems:"center",gap:5,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:9,padding:"7px 12px",cursor:"pointer",color:C.blueM,fontSize:12,fontWeight:700,fontFamily:"inherit"}}>
                              <ArrowDownCircle size={12}/> Baixar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @media(max-width:960px){div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr 1fr !important}}
        @media(max-width:520px){div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr !important}}
      `}</style>
    </div>
  );
}