// src/pages/func/Comprovante.tsx
import { useState } from "react";
import {
  Printer, Download, Share2, Mail, Smartphone, FileText,
  Receipt, ClipboardList, CheckCircle2, ChevronDown,
  Copy, Building2, User, Calendar, Hash, Package,
  RefreshCw, X, Shield, TrendingUp,
} from "lucide-react";

// ─── Paleta idêntica ao Clientes.tsx ─────────────────────────────────────────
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
  surface: "#F8FAFC",
  amber:   "#F59E0B",
  purple:  "#8B5CF6",
};

// ─── Dados Mock ───────────────────────────────────────────────────────────────
const VENDA = {
  numero:    "PDV-0147",
  data:      "06/03/2026",
  hora:      "14:32",
  cliente:   "João Silva",
  cpf:       "123.456.789-00",
  vendedor:  "Administrador",
  pagamento: "Dinheiro",
  troco:     0,
  desconto:  0,
  itens: [
    { nome:"Antena Parabólica 60cm",  codigo:"7891234567890", qty:1, unit:180.00, total:180.00, emoji:"📡" },
    { nome:"Receptor Digital HD",     codigo:"7891122334455", qty:1, unit:230.00, total:230.00, emoji:"📺" },
    { nome:"Cabo Coaxial RG6 100m",   codigo:"7890987654321", qty:2, unit:95.00,  total:190.00, emoji:"🔌" },
  ],
  subtotal: 600.00,
  total:    600.00,
  chaveAcesso: "3526 0312 3456 7800 0199 5500 0010 1474 7400 1414 7422",
  protocolo:   "135210000027419",
};

const EMPRESA = {
  nome:     "Casa das Antenas Móveis",
  tagline:  "Tecnologia em Conectividade",
  cnpj:     "12.345.678/0001-99",
  ie:       "19.869.580-5",
  tel:      "(86) 99999-0000",
  email:    "contato@casadasantenas.com.br",
  cidade:   "Santo Antônio de Lisboa – PI",
  cep:      "64.700-000",
};

const PAYMENT_ICON: Record<string,string> = {
  Dinheiro:"💵", Cartão:"💳", PIX:"📱", Boleto:"📄",
};
const PAYMENT_COLOR: Record<string,string> = {
  Dinheiro:C.success, Cartão:C.blueM, PIX:"#0891B2", Boleto:C.amber,
};

type DocType = "comprovante" | "nfe" | "orcamento";

const DOC_META: Record<DocType,{ label:string; title:string; accent:string; badge:string }> = {
  comprovante: { label:"Comprovante",  title:"COMPROVANTE DE VENDA",   accent:C.success, badge:"✓" },
  nfe:         { label:"NF-e",         title:"NOTA FISCAL ELETRÔNICA", accent:C.blueM,   badge:"§" },
  orcamento:   { label:"Orçamento",    title:"ORÇAMENTO",              accent:C.amber,   badge:"◎" },
};

const fmt    = (v:number) => v.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtBRL = (v:number) => `R$ ${fmt(v)}`;

// ─── KPI Card (mesmo padrão Clientes) ────────────────────────────────────────
function KpiCard({ label, value, icon, accent, sub }: {
  label:string; value:string; icon:string; accent:string; sub:string;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background:C.card, borderRadius:16, padding:"20px 22px 16px",
        border:`1px solid ${hov ? accent+"44" : C.border}`,
        boxShadow: hov ? `0 6px 24px ${accent}18` : "0 1px 4px rgba(15,23,42,0.06)",
        display:"flex", flexDirection:"column" as const, gap:12,
        transition:"all 0.2s", cursor:"default",
        position:"relative" as const, overflow:"hidden",
      }}>
      <div style={{ position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0" }}/>
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ width:42,height:42,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>
          {icon}
        </div>
        <span style={{ fontSize:11,color:C.muted,fontWeight:500 }}>{sub}</span>
      </div>
      <div>
        <div style={{ fontSize:24,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:12,color:C.sub,marginTop:4,fontWeight:500 }}>{label}</div>
      </div>
    </div>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────
export default function Comprovante() {
  const [docType,   setDocType]   = useState<DocType>("comprovante");
  const [shareOpen, setShareOpen] = useState(false);
  const [copied,    setCopied]    = useState(false);

  const meta    = DOC_META[docType];
  const payIcon  = PAYMENT_ICON[VENDA.pagamento]  ?? "💵";
  const payColor = PAYMENT_COLOR[VENDA.pagamento] ?? C.success;

  const handleCopy = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const DOC_TABS: { key:DocType; icon:React.ReactNode }[] = [
    { key:"comprovante", icon:<Receipt size={14}/>       },
    { key:"nfe",         icon:<FileText size={14}/>      },
    { key:"orcamento",   icon:<ClipboardList size={14}/> },
  ];

  return (
    <div style={{ padding:"24px 28px", background:C.bg, minHeight:"100%", fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>

      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes blinkDot { 0%,100%{opacity:1} 50%{opacity:0.3} }
        .action-btn:hover { transform:translateX(3px)!important; }
        .share-opt:hover  { background:rgba(255,255,255,0.08)!important; }
        .tab-btn:hover    { color:${C.sub}!important; }
        .print-btn:hover  { transform:translateY(-1px)!important; box-shadow:0 6px 20px rgba(0,0,0,0.12)!important; }
        @media(max-width:1100px){ .main-grid{ grid-template-columns:1fr!important; } }
        @media(max-width:640px) { .kpi-grid { grid-template-columns:1fr 1fr!important; } }
        @media print {
          body * { visibility:hidden; }
          .print-doc, .print-doc * { visibility:visible; }
          .print-doc { position:absolute; left:0; top:0; width:100%; }
        }
      `}</style>

      {/* ── Hero Banner — idêntico ao Clientes ─────────────────────────────── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,
        borderRadius:18, padding:"24px 28px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        marginBottom:22, gap:16, flexWrap:"wrap" as const,
        boxShadow:`0 8px 32px ${C.blue}33`, position:"relative" as const, overflow:"visible",
      }}>
        {/* Orbs */}
        <div style={{ position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none" }}/>

        <div style={{ position:"relative",zIndex:1 }}>
          <h2 style={{ fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px" }}>
            Comprovante <span style={{ color:"#FDE68A" }}>& NF-e</span>
          </h2>
          <div style={{ display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const }}>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff" }}>
              <div style={{ width:6,height:6,borderRadius:"50%",background:"#4ADE80",animation:"blinkDot 2s ease infinite" }}/> {VENDA.numero}
            </span>
            <span style={{ fontSize:12,color:"#BAE6FD" }}>
              {VENDA.data} às {VENDA.hora} · {VENDA.cliente}
            </span>
          </div>
        </div>

        <div style={{ display:"flex",gap:10,flexWrap:"wrap" as const,position:"relative",zIndex:1 }}>
          <button style={{
            display:"flex",alignItems:"center",gap:8,
            background:"rgba(255,255,255,0.12)",color:"#fff",
            border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,
            padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
          }}>
            <Printer size={13}/> Imprimir
          </button>

          {/* Share dropdown */}
          <div style={{ position:"relative" }}>
            <button onClick={() => setShareOpen(v=>!v)} style={{
              display:"flex",alignItems:"center",gap:8,
              background:C.orange,color:"#fff",border:"none",
              borderRadius:11,padding:"11px 20px",
              fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",
              boxShadow:`0 4px 16px ${C.orange}55`,
            }}>
              <Share2 size={13}/> Compartilhar <ChevronDown size={11}/>
            </button>

            {shareOpen&&(
              <>
                <div style={{ position:"fixed",inset:0,zIndex:10 }} onClick={() => setShareOpen(false)}/>
                <div style={{
                  position:"absolute",right:0,top:50,zIndex:200,
                  background:"rgba(15,23,42,0.94)",backdropFilter:"blur(16px)",
                  border:"1px solid rgba(255,255,255,0.12)",borderRadius:14,
                  boxShadow:"0 16px 48px rgba(0,0,0,0.36)",width:200,padding:6,
                }}>
                  {[
                    { icon:<Smartphone size={13}/>, label:"WhatsApp",  color:"#25D366" },
                    { icon:<Mail size={13}/>,       label:"E-mail",    color:"#EA4335" },
                    { icon:<Download size={13}/>,   label:"Baixar PDF",color:C.blueM  },
                    { icon:<Copy size={13}/>,       label:copied?"Copiado!":"Copiar link", color:C.orange, action:handleCopy },
                  ].map(opt=>(
                    <button key={opt.label} onClick={opt.action} className="share-opt" style={{
                      width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 14px",
                      border:"none",background:"transparent",color:"rgba(255,255,255,0.85)",
                      fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"inherit",
                      borderRadius:9,textAlign:"left" as const,transition:"background 0.12s",
                    }}>
                      <span style={{ color:opt.color,display:"flex" }}>{opt.icon}</span>{opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="kpi-grid" style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22 }}>
        <KpiCard label="Número da Venda"  value={VENDA.numero}          icon="🔖" accent={C.blueM}  sub="identificador" />
        <KpiCard label="Total da Venda"   value={fmtBRL(VENDA.total)}   icon="💰" accent={C.orange} sub="valor final" />
        <KpiCard label="Itens vendidos"   value={String(VENDA.itens.reduce((s,i)=>s+i.qty,0))} icon="📦" accent={C.success} sub={`${VENDA.itens.length} produto(s)`} />
        <KpiCard label="Forma de pagto."  value={VENDA.pagamento}        icon={payIcon} accent={payColor} sub="método escolhido" />
      </div>

      {/* ── Layout Principal ── */}
      <div className="main-grid" style={{ display:"grid",gridTemplateColumns:"1fr 300px",gap:16,alignItems:"start" }}>

        {/* ── Preview Documento ── */}
        <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>
          <div style={{ height:3,background:`linear-gradient(90deg,${C.blueM},${C.purple})` }}/>

          {/* Tabs tipo documento */}
          <div style={{ display:"flex",borderBottom:`1px solid ${C.border}`,background:C.surface }}>
            {DOC_TABS.map(t => {
              const m = DOC_META[t.key];
              const act = docType===t.key;
              return (
                <button key={t.key} onClick={() => setDocType(t.key)} className="tab-btn" style={{
                  display:"flex",alignItems:"center",gap:7,padding:"14px 20px",
                  border:"none",borderBottom:`2.5px solid ${act ? m.accent : "transparent"}`,
                  background:"transparent",color:act ? m.accent : C.muted,
                  fontSize:13,fontWeight:act?700:500,cursor:"pointer",fontFamily:"inherit",
                  marginBottom:-1,transition:"all 0.15s",whiteSpace:"nowrap" as const,
                }}>
                  {t.icon}{m.label}
                </button>
              );
            })}
          </div>

          {/* Documento em si */}
          <div style={{ padding:"28px",display:"flex",justifyContent:"center" }}>
            <div className="print-doc" style={{
              width:"100%",maxWidth:520,background:"#fff",borderRadius:12,
              border:`1px solid ${C.border}`,
              boxShadow:"0 4px 24px rgba(15,23,42,0.10)",
              overflow:"hidden",animation:"fadeUp 0.3s ease",
            }}>

              {/* Cabeçalho empresa */}
              <div style={{
                background:`linear-gradient(135deg,${C.blue},${C.blueM})`,
                padding:"22px 26px",position:"relative" as const,overflow:"hidden",
              }}>
                <div style={{ position:"absolute",right:-20,top:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.08)",pointerEvents:"none" }}/>
                <div style={{ position:"absolute",left:-10,bottom:-30,width:80,height:80,borderRadius:"50%",background:`${C.orange}18`,pointerEvents:"none" }}/>

                <div style={{ display:"flex",alignItems:"center",gap:14,position:"relative" }}>
                  <div style={{
                    width:48,height:48,borderRadius:14,flexShrink:0,
                    background:`linear-gradient(135deg,${C.blue},${C.orange})`,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,
                    boxShadow:"0 4px 16px rgba(0,0,0,0.28)",
                  }}>📡</div>
                  <div>
                    <p style={{ fontSize:14,fontWeight:900,color:"#fff",margin:"0 0 2px",letterSpacing:"0.04em" }}>
                      {EMPRESA.nome.toUpperCase()}
                    </p>
                    <p style={{ fontSize:10,fontWeight:700,color:C.orange,margin:"0 0 8px",letterSpacing:"0.12em" }}>
                      {EMPRESA.tagline.toUpperCase()}
                    </p>
                    <div style={{ display:"flex",gap:6,flexWrap:"wrap" as const }}>
                      <span style={{ fontSize:10,fontWeight:800,background:meta.accent,color:"#fff",borderRadius:6,padding:"3px 10px" }}>
                        {meta.badge} {meta.title}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Barra empresa */}
              <div style={{
                background:C.surface,borderBottom:`1px solid ${C.border}`,
                padding:"9px 22px",display:"flex",gap:20,flexWrap:"wrap" as const,
              }}>
                {[
                  { label:"CNPJ",   value:EMPRESA.cnpj },
                  { label:"I.E.",   value:EMPRESA.ie   },
                  { label:"CEP",    value:EMPRESA.cep  },
                ].map(f=>(
                  <div key={f.label}>
                    <span style={{ fontSize:9,fontWeight:700,color:C.muted,letterSpacing:"0.1em" }}>{f.label}: </span>
                    <span style={{ fontSize:10,fontWeight:700,color:C.text,fontFamily:"monospace" }}>{f.value}</span>
                  </div>
                ))}
              </div>

              {/* Body do documento */}
              <div style={{ padding:"20px 24px" }}>

                {/* Info grid */}
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16 }}>
                  {[
                    { icon:<Hash size={12}/>,     label:"Nº da Venda", value:VENDA.numero },
                    { icon:<Calendar size={12}/>, label:"Data / Hora",  value:`${VENDA.data} — ${VENDA.hora}` },
                    { icon:<User size={12}/>,     label:"Cliente",      value:VENDA.cliente },
                    { icon:<Building2 size={12}/>,label:"Atendente",    value:VENDA.vendedor },
                  ].map(f=>(
                    <div key={f.label} style={{
                      background:C.surface,borderRadius:9,padding:"10px 12px",border:`1px solid ${C.border}`,
                    }}>
                      <div style={{ display:"flex",alignItems:"center",gap:5,marginBottom:4,color:C.muted }}>
                        {f.icon}
                        <span style={{ fontSize:9,fontWeight:700,textTransform:"uppercase" as const,letterSpacing:"0.08em" }}>{f.label}</span>
                      </div>
                      <p style={{ fontSize:13,fontWeight:700,color:C.text,margin:0 }}>{f.value}</p>
                    </div>
                  ))}
                </div>

                {/* Divider tracejado */}
                <div style={{ borderTop:"2px dashed #E2E8F0",margin:"14px 0",position:"relative" as const }}>
                  <span style={{
                    position:"absolute" as const,left:"50%",top:"50%",transform:"translate(-50%,-50%)",
                    background:"#fff",padding:"0 10px",fontSize:9,fontWeight:700,color:C.muted,letterSpacing:"0.1em",
                  }}>ITENS DA VENDA</span>
                </div>

                {/* Cabeçalho tabela */}
                <div style={{ display:"grid",gridTemplateColumns:"1fr 44px 82px 82px",gap:4,padding:"6px 4px",borderBottom:`1px solid ${C.border}`,marginBottom:4 }}>
                  {["PRODUTO","QTD","UNIT.","TOTAL"].map((h,i)=>(
                    <span key={h} style={{ fontSize:9,fontWeight:700,color:C.muted,letterSpacing:"0.09em",textAlign:i===0?"left" as const:"right" as const }}>{h}</span>
                  ))}
                </div>

                {/* Itens */}
                {VENDA.itens.map((item,i)=>(
                  <div key={i} style={{
                    display:"grid",gridTemplateColumns:"1fr 44px 82px 82px",
                    gap:4,padding:"9px 4px",alignItems:"center",
                    borderBottom:`1px solid ${C.surface}`,
                  }}>
                    <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                      <span style={{ fontSize:18,flexShrink:0 }}>{item.emoji}</span>
                      <div>
                        <p style={{ fontSize:12,fontWeight:700,color:C.text,margin:"0 0 1px" }}>{item.nome}</p>
                        <p style={{ fontSize:9,color:C.muted,margin:0,fontFamily:"monospace" }}>{item.codigo}</p>
                      </div>
                    </div>
                    <span style={{ fontSize:13,color:C.sub,textAlign:"right" as const }}>{item.qty}</span>
                    <span style={{ fontSize:12,color:C.sub,textAlign:"right" as const,fontFamily:"monospace" }}>{fmtBRL(item.unit)}</span>
                    <span style={{ fontSize:13,fontWeight:800,color:C.orange,textAlign:"right" as const,fontFamily:"monospace" }}>{fmtBRL(item.total)}</span>
                  </div>
                ))}

                {/* Totais */}
                <div style={{ background:C.surface,borderRadius:10,padding:"14px 16px",marginTop:14,border:`1px solid ${C.border}` }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                    <span style={{ fontSize:12,color:C.muted }}>Subtotal</span>
                    <span style={{ fontSize:13,fontWeight:600,color:C.text,fontFamily:"monospace" }}>{fmtBRL(VENDA.subtotal)}</span>
                  </div>
                  {VENDA.desconto>0&&(
                    <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                      <span style={{ fontSize:12,color:C.muted }}>Desconto</span>
                      <span style={{ fontSize:13,fontWeight:600,color:C.danger,fontFamily:"monospace" }}>− {fmtBRL(VENDA.desconto)}</span>
                    </div>
                  )}
                  <div style={{ display:"flex",justifyContent:"space-between",paddingTop:10,borderTop:`1px solid ${C.border}` }}>
                    <span style={{ fontSize:16,fontWeight:900,color:C.text }}>TOTAL</span>
                    <span style={{ fontSize:20,fontWeight:900,color:C.orange,letterSpacing:"-0.5px",fontFamily:"monospace" }}>{fmtBRL(VENDA.total)}</span>
                  </div>
                </div>

                {/* Pagamento */}
                <div style={{
                  background:"#F0FDF4",border:"1px solid #A7F3D0",borderRadius:10,
                  padding:"12px 14px",display:"flex",alignItems:"center",gap:10,marginTop:12,
                }}>
                  <span style={{ fontSize:22 }}>{payIcon}</span>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:13,fontWeight:800,color:C.success,margin:"0 0 2px" }}>Pago em {VENDA.pagamento}</p>
                    <p style={{ fontSize:11,color:"#059669",margin:0 }}>Troco: {fmtBRL(VENDA.troco)}</p>
                  </div>
                  <CheckCircle2 size={18} color={C.success}/>
                </div>

                {/* NF-e: chave de acesso */}
                {docType==="nfe"&&(
                  <div style={{
                    marginTop:12,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:10,padding:"12px 14px",
                  }}>
                    <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:6 }}>
                      <Shield size={12} color={C.blueM}/>
                      <p style={{ fontSize:9,fontWeight:700,color:C.blueM,letterSpacing:"0.1em",margin:0 }}>CHAVE DE ACESSO NF-e</p>
                    </div>
                    <p style={{ fontSize:9,color:C.sub,margin:"0 0 5px",fontFamily:"monospace",wordBreak:"break-all" as const,lineHeight:1.7 }}>
                      {VENDA.chaveAcesso}
                    </p>
                    <p style={{ fontSize:9,color:C.muted,margin:0 }}>
                      Protocolo: <strong style={{ fontFamily:"monospace",color:C.blueM }}>{VENDA.protocolo}</strong>
                    </p>
                  </div>
                )}

                {/* Rodapé */}
                <div style={{ textAlign:"center" as const,marginTop:16,paddingTop:14,borderTop:"2px dashed #E2E8F0" }}>
                  <p style={{ fontSize:12,fontWeight:700,color:C.blueM,margin:"0 0 3px" }}>{EMPRESA.nome} · {EMPRESA.cidade}</p>
                  <p style={{ fontSize:10,color:C.muted,margin:"0 0 2px" }}>Tel: {EMPRESA.tel} · {EMPRESA.email}</p>
                  <p style={{ fontSize:10,color:C.muted,margin:"0 0 12px" }}>Trocas em até 7 dias com nota fiscal.</p>

                  {/* Código de barras visual CSS */}
                  <div style={{ display:"inline-flex",flexDirection:"column" as const,alignItems:"center",gap:4,padding:"10px 16px",background:C.surface,borderRadius:8,border:`1px solid ${C.border}` }}>
                    <div style={{ display:"flex",gap:1.5,height:34,alignItems:"flex-end" }}>
                      {Array.from({length:44},(_,i)=>{
                        const heights=[1,.6,1,.5,.8,1,.7,.9,.5,1,.6,.8,1,.5,.7,.9,1,.6,.8,.5,1,.7,.9,.6,1,.5,.8,1,.7,.6,.9,1,.5,.8,.7,1,.6,.9,.5,1,.7,.8,.6,1];
                        return <div key={i} style={{ width:i%5===0?2.5:1.5,height:`${(heights[i]??0.7)*100}%`,background:C.text,borderRadius:1,flexShrink:0 }}/>;
                      })}
                    </div>
                    <p style={{ fontSize:8,fontFamily:"monospace",color:C.muted,margin:0,letterSpacing:"0.2em" }}>
                      {VENDA.numero.replace("-","")} {VENDA.data.replace(/\//g,"")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barra de ações abaixo do doc */}
          <div style={{
            padding:"14px 28px",borderTop:`1px solid ${C.border}`,
            display:"flex",alignItems:"center",justifyContent:"center",
            gap:10,background:C.surface,flexWrap:"wrap" as const,
          }}>
            {[
              { icon:<Printer size={13}/>,    label:"Imprimir",  accent:C.blueM,  bg:"#EFF6FF",bc:"#BFDBFE" },
              { icon:<Smartphone size={13}/>, label:"WhatsApp",  accent:"#25D366",bg:"#F0FDF4", bc:"#A7F3D0" },
              { icon:<Mail size={13}/>,       label:"E-mail",    accent:C.sub,    bg:C.surface, bc:C.border  },
              { icon:<Download size={13}/>,   label:"PDF",       accent:C.orange, bg:"#FFFBEB", bc:"#FDE68A" },
            ].map(btn=>(
              <button key={btn.label} className="print-btn" style={{
                display:"flex",alignItems:"center",gap:7,
                background:btn.bg,border:`1px solid ${btn.bc}`,borderRadius:10,
                padding:"9px 18px",cursor:"pointer",fontSize:13,fontWeight:700,
                color:btn.accent,fontFamily:"inherit",transition:"all 0.15s",
              }}>
                {btn.icon}{btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Painel Lateral ── */}
        <div style={{ display:"flex",flexDirection:"column" as const,gap:14,position:"sticky" as const,top:80 }}>

          {/* Info da venda */}
          <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>
            <div style={{ height:3,background:`linear-gradient(90deg,${C.success},#059669)` }}/>
            <div style={{ padding:"14px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:8 }}>
              <CheckCircle2 size={15} color={C.success}/>
              <span style={{ fontSize:14,fontWeight:800,color:C.text }}>Venda Concluída</span>
              <span style={{ fontSize:11,fontWeight:700,background:`${C.success}18`,color:C.success,borderRadius:20,padding:"2px 8px",marginLeft:"auto" }}>Autorizada</span>
            </div>
            <div style={{ padding:"14px 16px",display:"flex",flexDirection:"column" as const,gap:8 }}>
              {[
                { label:"Nº da Venda",  value:VENDA.numero,                     icon:"🔖" },
                { label:"Data / Hora",  value:`${VENDA.data} · ${VENDA.hora}`,  icon:"📅" },
                { label:"Vendedor",     value:VENDA.vendedor,                    icon:"👤" },
                { label:"Pagamento",    value:VENDA.pagamento,                   icon:payIcon },
                { label:"Total",        value:fmtBRL(VENDA.total),               icon:"💰" },
              ].map(f=>(
                <div key={f.label} style={{
                  display:"flex",alignItems:"center",justifyContent:"space-between",
                  padding:"9px 12px",background:C.surface,borderRadius:9,border:`1px solid ${C.border}`,
                }}>
                  <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                    <span style={{ fontSize:14 }}>{f.icon}</span>
                    <span style={{ fontSize:12,color:C.muted,fontWeight:600 }}>{f.label}</span>
                  </div>
                  <span style={{
                    fontSize:12,fontWeight:800,
                    color:f.label==="Total"?C.orange:C.text,
                    fontFamily:f.label==="Total"?"monospace":"inherit",
                  }}>{f.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Itens */}
          <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>
            <div style={{ height:3,background:`linear-gradient(90deg,${C.orange},${C.amber})` }}/>
            <div style={{ padding:"12px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:8 }}>
              <Package size={14} color={C.orange}/>
              <span style={{ fontSize:13,fontWeight:800,color:C.text }}>Itens da Venda</span>
              <span style={{ fontSize:11,fontWeight:700,background:`${C.orange}18`,color:C.orange,borderRadius:20,padding:"2px 8px",marginLeft:"auto" }}>{VENDA.itens.length}</span>
            </div>
            {VENDA.itens.map((item,i)=>(
              <div key={i} style={{
                display:"flex",alignItems:"center",gap:10,padding:"11px 16px",
                borderBottom:i<VENDA.itens.length-1?`1px solid ${C.surface}`:undefined,
              }}>
                <span style={{ fontSize:18,flexShrink:0 }}>{item.emoji}</span>
                <div style={{ flex:1,minWidth:0 }}>
                  <p style={{ fontSize:12,fontWeight:700,color:C.text,margin:"0 0 1px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const }}>{item.nome}</p>
                  <p style={{ fontSize:10,color:C.muted,margin:0 }}>× {item.qty}</p>
                </div>
                <span style={{ fontSize:13,fontWeight:800,color:C.orange,flexShrink:0,fontFamily:"monospace" }}>{fmtBRL(item.total)}</span>
              </div>
            ))}
            <div style={{
              padding:"11px 16px",background:C.surface,borderTop:`1px solid ${C.border}`,
              display:"flex",justifyContent:"space-between",alignItems:"center",
            }}>
              <span style={{ fontSize:13,fontWeight:700,color:C.text }}>Total</span>
              <span style={{ fontSize:14,fontWeight:900,color:C.orange,fontFamily:"monospace" }}>{fmtBRL(VENDA.total)}</span>
            </div>
          </div>

          {/* Ações rápidas */}
          <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>
            <div style={{ height:3,background:`linear-gradient(90deg,${C.purple},${C.blueM})` }}/>
            <div style={{ padding:"14px 16px" }}>
              <p style={{ fontSize:10,fontWeight:700,color:C.muted,margin:"0 0 10px",textTransform:"uppercase" as const,letterSpacing:"0.08em" }}>Ações Rápidas</p>
              <div style={{ display:"flex",flexDirection:"column" as const,gap:7 }}>
                {[
                  { icon:<Printer size={13}/>,    label:"Imprimir Comprovante",accent:C.blueM,  bg:"#EFF6FF",bc:"#BFDBFE" },
                  { icon:<Smartphone size={13}/>, label:"Enviar por WhatsApp", accent:"#25D366",bg:"#F0FDF4", bc:"#A7F3D0" },
                  { icon:<Mail size={13}/>,       label:"Enviar por E-mail",   accent:C.sub,    bg:C.surface, bc:C.border  },
                  { icon:<Download size={13}/>,   label:"Baixar PDF",          accent:C.orange, bg:"#FFFBEB", bc:"#FDE68A" },
                  { icon:<RefreshCw size={13}/>,  label:"Nova Venda",          accent:C.purple, bg:"#F5F3FF", bc:"#DDD6FE" },
                ].map(btn=>(
                  <button key={btn.label} className="action-btn" style={{
                    width:"100%",display:"flex",alignItems:"center",gap:9,padding:"10px 13px",
                    border:`1px solid ${btn.bc}`,borderRadius:10,background:btn.bg,
                    color:btn.accent,fontSize:12,fontWeight:700,cursor:"pointer",
                    fontFamily:"inherit",transition:"all 0.2s",textAlign:"left" as const,
                  }}>
                    {btn.icon}{btn.label}
                    <ChevronDown size={11} style={{ marginLeft:"auto",transform:"rotate(-90deg)",opacity:0.5 }}/>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* NF-e: status SEFAZ */}
          {docType==="nfe"&&(
            <div style={{ background:C.card,borderRadius:16,border:`1px solid #BFDBFE`,boxShadow:`0 1px 8px ${C.blueM}14`,overflow:"hidden" }}>
              <div style={{ height:3,background:`linear-gradient(90deg,${C.blueM},#0891B2)` }}/>
              <div style={{ padding:"14px 16px" }}>
                <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10 }}>
                  <Shield size={14} color={C.blueM}/>
                  <span style={{ fontSize:13,fontWeight:700,color:C.text }}>Status NF-e</span>
                </div>
                <div style={{ background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:10,padding:"12px",marginBottom:10 }}>
                  <p style={{ fontSize:12,fontWeight:800,color:C.blueM,margin:"0 0 2px" }}>✓ Autorizada pela SEFAZ</p>
                  <p style={{ fontSize:11,color:C.sub,margin:0 }}>Protocolo: {VENDA.protocolo}</p>
                </div>
                <div style={{ fontSize:9,color:C.muted,fontFamily:"monospace",padding:"8px 10px",background:C.surface,borderRadius:8,border:`1px solid ${C.border}`,wordBreak:"break-all" as const,lineHeight:1.8 }}>
                  {VENDA.chaveAcesso}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}