// src/pages/func/Scanner.tsx
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Scan, Search, ShoppingCart, Plus, Minus, Trash2,
  CheckCircle2, XCircle, Clock, AlertTriangle,
  RotateCcw, Barcode, User, X, Printer,
  TrendingUp, TrendingDown, Package, Zap,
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

// ─── Dados ────────────────────────────────────────────────────────────────────
interface Produto {
  id: number; codigo: string; nome: string; preco: number;
  estoque: number; categoria: string; unidade: string; emoji: string; sku: string;
}

const PRODUTOS_DB: Produto[] = [
  { id:1, codigo:"7891234567890", nome:"Antena Parabólica 90cm",    preco:349.90, estoque:3,   categoria:"Antenas",    unidade:"un", emoji:"📡", sku:"ANT-001" },
  { id:2, codigo:"7890987654321", nome:"Cabo Coaxial RG6 100m",     preco:159.90, estoque:9,   categoria:"Cabos",      unidade:"rl", emoji:"🔌", sku:"CAB-001" },
  { id:3, codigo:"7891122334455", nome:"Receptor Digital HD",       preco:499.90, estoque:7,   categoria:"Receptores", unidade:"un", emoji:"📺", sku:"REC-001" },
  { id:4, codigo:"7891567891234", nome:"Suporte TV 55\" Articulado",preco:129.90, estoque:15,  categoria:"Suportes",   unidade:"un", emoji:"🖥️", sku:"SUP-001" },
  { id:5, codigo:"7891999888777", nome:"LNB Banda KU Universal",    preco:59.90,  estoque:22,  categoria:"Antenas",    unidade:"un", emoji:"📶", sku:"LNB-001" },
  { id:6, codigo:"7891444555666", nome:"Cabo HDMI 5m Premium",      preco:79.90,  estoque:48,  categoria:"Cabos",      unidade:"un", emoji:"🔗", sku:"CAB-002" },
  { id:7, codigo:"7891777000111", nome:"Receptor IPTV 4K Ultra",    preco:749.00, estoque:12,  categoria:"Receptores", unidade:"un", emoji:"🎬", sku:"REC-002" },
  { id:8, codigo:"7891333222111", nome:"Conector F Compressão cx",  preco:49.90,  estoque:120, categoria:"Acessórios", unidade:"cx", emoji:"🔩", sku:"ACE-001" },
];

const CAT_COLOR: Record<string, string> = {
  Antenas:"#2563EB", Receptores:"#8B5CF6", Cabos:"#F59E0B",
  Suportes:"#10B981", Acessórios:"#0891B2",
};

const PAYMENT_OPTS = [
  { key:"dinheiro", label:"Dinheiro", icon:"💵" },
  { key:"cartao",   label:"Cartão",   icon:"💳" },
  { key:"pix",      label:"PIX",      icon:"📱" },
  { key:"boleto",   label:"Boleto",   icon:"📄" },
];

interface CartItem { produto: Produto; qty: number; }
interface ScanHist { codigo: string; produto: Produto | null; ts: number; status: "found" | "not_found"; }

const fmt    = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits:2, maximumFractionDigits:2 });
const fmtBRL = (v: number) => `R$ ${fmt(v)}`;

// ─── KPI Card (mesmo padrão Clientes) ────────────────────────────────────────
function KpiCard({ label, value, icon, accent, sub }: {
  label: string; value: string; icon: string; accent: string; sub: string;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: C.card, borderRadius: 16, padding: "20px 22px 16px",
        border: `1px solid ${hov ? accent + "44" : C.border}`,
        boxShadow: hov ? `0 6px 24px ${accent}18` : "0 1px 4px rgba(15,23,42,0.06)",
        display: "flex", flexDirection: "column" as const, gap: 12,
        transition: "all 0.2s", cursor: "default", position: "relative" as const, overflow: "hidden",
      }}>
      <div style={{ position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0" }}/>
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ width:42,height:42,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>
          {icon}
        </div>
        <span style={{ fontSize:11,color:C.muted,fontWeight:500 }}>{sub}</span>
      </div>
      <div>
        <div style={{ fontSize:26,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:12,color:C.sub,marginTop:4,fontWeight:500 }}>{label}</div>
      </div>
    </div>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────
export default function Scanner() {
  const [inputCod,   setInputCod]   = useState("");
  const [cart,       setCart]       = useState<CartItem[]>([]);
  const [history,    setHistory]    = useState<ScanHist[]>([]);
  const [lastScan,   setLastScan]   = useState<Produto | null | "searching" | "notfound">(null);
  const [payment,    setPayment]    = useState("dinheiro");
  const [desconto,   setDesconto]   = useState(0);
  const [cliente,    setCliente]    = useState("");
  const [showFinish, setShowFinish] = useState(false);
  const [pulse,      setPulse]      = useState(false);
  const [camActive,  setCamActive]  = useState(true);
  const [scanFlash,  setScanFlash]  = useState<"ok" | "err" | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const subtotal  = useMemo(() => cart.reduce((s, i) => s + i.produto.preco * i.qty, 0), [cart]);
  const total     = Math.max(0, subtotal - desconto);
  const totalQty  = cart.reduce((s, i) => s + i.qty, 0);
  const foundToday = history.filter(h => h.status === "found").length;

  const buscarProduto = useCallback((cod: string) => {
    const c = cod.trim();
    if (!c) return;
    setLastScan("searching");
    setPulse(true);
    setTimeout(() => setPulse(false), 500);

    setTimeout(() => {
      const found = PRODUTOS_DB.find(p => p.codigo === c || p.nome.toLowerCase().includes(c.toLowerCase()));
      const status: ScanHist["status"] = found ? "found" : "not_found";
      setHistory(h => [{ codigo:c, produto:found||null, ts:Date.now(), status }, ...h].slice(0, 30));
      if (found) {
        setLastScan(found);
        setScanFlash("ok");
        setCart(prev => {
          const idx = prev.findIndex(i => i.produto.id === found.id);
          if (idx >= 0) return prev.map((i, n) => n === idx ? { ...i, qty: i.qty + 1 } : i);
          return [...prev, { produto: found, qty: 1 }];
        });
      } else {
        setLastScan("notfound");
        setScanFlash("err");
      }
      setTimeout(() => setScanFlash(null), 900);
      setInputCod("");
    }, 260);
  }, []);

  const changeQty  = (id: number, d: number) => setCart(c => c.map(i => i.produto.id === id ? { ...i, qty: i.qty + d } : i).filter(i => i.qty > 0));
  const removeItem = (id: number) => setCart(c => c.filter(i => i.produto.id !== id));
  const clearAll   = () => { setCart([]); setDesconto(0); setCliente(""); setShowFinish(false); setLastScan(null); };

  const inp: React.CSSProperties = {
    width: "100%", background: C.surface, border: `1px solid ${C.border}`,
    borderRadius: 10, padding: "11px 14px", fontSize: 13, color: C.text,
    outline: "none", fontFamily: "'DM Sans','Segoe UI',sans-serif",
    boxSizing: "border-box" as const, transition: "border-color 0.15s",
  };

  return (
    <div style={{ padding:"24px 28px", background:C.bg, minHeight:"100%", fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>

      <style>{`
        @keyframes scanLine {
          0%   { top: 14%; opacity: 1; }
          46%  { top: 86%; opacity: 0.7; }
          50%  { top: 86%; opacity: 0; }
          54%  { top: 14%; opacity: 0; }
          100% { top: 14%; opacity: 1; }
        }
        @keyframes pulseRing {
          0%   { transform:scale(1);   opacity:0.7; }
          100% { transform:scale(1.8); opacity:0; }
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes blinkDot {
          0%,100% { opacity:1; } 50% { opacity:0.3; }
        }
        .scan-input:focus {
          border-color: ${C.blueM} !important;
          box-shadow: 0 0 0 3px ${C.blueM}22 !important;
        }
        .row-hover:hover { background: #F0F7FF !important; }
        .hist-row:hover  { background: ${C.surface} !important; }
        .btn-act:hover   { transform: translateY(-1px); }
        @media(max-width:1024px){ .main-grid { grid-template-columns:1fr !important; } }
        @media(max-width:640px) { .kpi-grid  { grid-template-columns:1fr 1fr !important; } }
      `}</style>

      {/* ── Hero Banner — idêntico ao Clientes ─────────────────────────────── */}
      <div style={{
        background: `linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,
        borderRadius: 18, padding: "24px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 22, gap: 16, flexWrap: "wrap" as const,
        boxShadow: `0 8px 32px ${C.blue}33`, position: "relative" as const, overflow: "hidden",
      }}>
        {/* Orbs */}
        <div style={{ position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none" }}/>

        <div>
          <h2 style={{ fontSize:22, fontWeight:900, color:"#fff", margin:"0 0 10px", letterSpacing:"-0.3px" }}>
            Scanner de <span style={{ color:"#FDE68A" }}>Código de Barras</span>
          </h2>
          <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" as const }}>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff" }}>
              <div style={{ width:6,height:6,borderRadius:"50%",background:"#4ADE80",animation:"blinkDot 2s ease infinite" }}/> Scanner ativo
            </span>
            <span style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD" }}>
              <Barcode size={12}/> {history.length} leituras · {totalQty} item(ns) no carrinho
            </span>
          </div>
        </div>

        <div style={{ display:"flex", gap:10, flexWrap:"wrap" as const }}>
          <button style={{
            display:"flex",alignItems:"center",gap:8,
            background:"rgba(255,255,255,0.12)",color:"#fff",
            border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,
            padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
          }}>
            <Printer size={14}/> Comprovante
          </button>
          {cart.length > 0 && (
            <button onClick={() => setShowFinish(true)} className="btn-act" style={{
              display:"flex",alignItems:"center",gap:8,
              background: C.orange, color:"#fff", border:"none",
              borderRadius:11, padding:"11px 22px",
              fontSize:13, fontWeight:800, cursor:"pointer", fontFamily:"inherit",
              boxShadow:`0 4px 16px ${C.orange}55`, transition:"transform 0.15s",
            }}>
              <CheckCircle2 size={14}/> Finalizar Venda · {fmtBRL(total)}
            </button>
          )}
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="kpi-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:22 }}>
        <KpiCard label="Leituras hoje"    value={String(history.length)}  icon="📊" accent={C.blueM}   sub="sessão atual" />
        <KpiCard label="Encontrados"      value={String(foundToday)}       icon="✅" accent={C.success}  sub={`${history.length ? Math.round(foundToday/history.length*100) : 0}% sucesso`} />
        <KpiCard label="Itens no carrinho" value={String(totalQty)}        icon="🛒" accent={C.orange}   sub={`${cart.length} produto(s)`} />
        <KpiCard label="Total do pedido"  value={fmtBRL(total)}            icon="💰" accent={C.purple}   sub={desconto > 0 ? `desc. ${fmtBRL(desconto)}` : "sem desconto"} />
      </div>

      {/* ── Layout Principal ── */}
      <div className="main-grid" style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:16, alignItems:"start" }}>

        {/* ── Coluna Esquerda ── */}
        <div style={{ display:"flex", flexDirection:"column" as const, gap:16 }}>

          {/* Card Scanner */}
          <div style={{ background:C.card, borderRadius:16, border:`1px solid ${C.border}`, boxShadow:"0 1px 8px rgba(15,23,42,0.06)", overflow:"hidden" }}>
            <div style={{ height:3, background:`linear-gradient(90deg,${C.blueM},${C.purple})` }}/>
            <div style={{ padding:"20px 22px" }}>

              {/* Viewport câmera */}
              <div style={{
                background:"#0A0F1E", borderRadius:14,
                height:220, display:"flex", flexDirection:"column" as const,
                alignItems:"center", justifyContent:"center",
                position:"relative" as const, overflow:"hidden", marginBottom:16,
                border:`1px solid ${scanFlash==="ok" ? C.success+"66" : scanFlash==="err" ? C.danger+"66" : C.border}`,
                transition:"border-color 0.3s",
                boxShadow: scanFlash==="ok" ? `0 0 20px ${C.success}22` : scanFlash==="err" ? `0 0 20px ${C.danger}22` : "none",
              }}>
                {/* Grid decorativo */}
                <div style={{ position:"absolute",inset:0,backgroundImage:`linear-gradient(rgba(37,99,235,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,0.05) 1px,transparent 1px)`,backgroundSize:"28px 28px",pointerEvents:"none" }}/>

                {/* Corner brackets */}
                {([
                  { top:14, left:14,  borderTop:`2.5px solid ${C.orange}`, borderLeft:`2.5px solid ${C.orange}` },
                  { top:14, right:14, borderTop:`2.5px solid ${C.orange}`, borderRight:`2.5px solid ${C.orange}` },
                  { bottom:14, left:14,  borderBottom:`2.5px solid ${C.orange}`, borderLeft:`2.5px solid ${C.orange}` },
                  { bottom:14, right:14, borderBottom:`2.5px solid ${C.orange}`, borderRight:`2.5px solid ${C.orange}` },
                ] as any[]).map((s, i) => (
                  <div key={i} style={{ position:"absolute",width:26,height:26,...s,pointerEvents:"none" }}/>
                ))}

                {/* Scan line animada */}
                {camActive && (
                  <div style={{
                    position:"absolute", left:"10%", right:"10%", height:2,
                    background:`linear-gradient(90deg,transparent,${C.orange},${C.blueM},${C.orange},transparent)`,
                    boxShadow:`0 0 10px ${C.orange}`,
                    animation:"scanLine 2.2s ease-in-out infinite",
                  }}/>
                )}

                {/* Centro */}
                <div style={{ textAlign:"center" as const, position:"relative", zIndex:1 }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>📷</div>
                  <p style={{ color:"rgba(255,255,255,0.5)", fontSize:13, margin:"0 0 3px", fontWeight:600 }}>
                    {camActive ? "Câmera ativa — aponte para o código" : "Câmera inativa"}
                  </p>
                  <p style={{ color:"rgba(255,255,255,0.3)", fontSize:11, margin:0 }}>Use o campo abaixo para digitar ou escanear</p>
                </div>

                {/* Cam toggle */}
                <button onClick={() => setCamActive(v => !v)} style={{
                  position:"absolute", bottom:12, right:12,
                  background: camActive ? `${C.success}22` : "rgba(255,255,255,0.08)",
                  border:`1px solid ${camActive ? C.success : "rgba(255,255,255,0.15)"}`,
                  borderRadius:8, padding:"5px 12px", cursor:"pointer",
                  color: camActive ? C.success : "rgba(255,255,255,0.6)",
                  fontSize:11, fontWeight:700, fontFamily:"inherit",
                  display:"flex", alignItems:"center", gap:5, transition:"all 0.2s",
                }}>
                  <div style={{ width:6,height:6,borderRadius:"50%",background:camActive ? C.success : "rgba(255,255,255,0.3)" }}/>
                  {camActive ? "CAM ON" : "CAM OFF"}
                </button>
              </div>

              {/* Input busca */}
              <div style={{ display:"flex", gap:8 }}>
                <div style={{ position:"relative" as const, flex:1 }}>
                  <Barcode size={15} color={C.muted} style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none" }}/>
                  <input
                    ref={inputRef}
                    className="scan-input"
                    value={inputCod}
                    onChange={e => setInputCod(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") buscarProduto(inputCod); }}
                    placeholder="Digite ou escaneie o código de barras…"
                    style={{ ...inp, paddingLeft:40, fontSize:14,
                      borderColor: pulse ? C.blueM : C.border,
                      boxShadow:   pulse ? `0 0 0 3px ${C.blueM}22` : "none",
                    }}
                  />
                </div>
                <button onClick={() => buscarProduto(inputCod)} style={{
                  display:"flex",alignItems:"center",gap:7,
                  background:`linear-gradient(135deg,${C.blue},${C.blueM})`,
                  border:"none", borderRadius:10, padding:"11px 20px",
                  color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer",
                  fontFamily:"inherit", boxShadow:`0 4px 14px ${C.blueM}33`,
                  whiteSpace:"nowrap" as const,
                }}>
                  <Search size={14}/> Buscar
                </button>
                <button onClick={() => { setInputCod(""); setLastScan(null); inputRef.current?.focus(); }} style={{
                  background:C.surface, border:`1px solid ${C.border}`, borderRadius:10,
                  padding:"11px 13px", cursor:"pointer", color:C.muted,
                  display:"flex", alignItems:"center", transition:"all 0.15s",
                }}>
                  <RotateCcw size={14}/>
                </button>
              </div>

              <p style={{ fontSize:11,color:C.muted,margin:"8px 0 0",textAlign:"center" as const }}>
                Pressione{" "}
                <kbd style={{ background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"1px 6px",fontSize:10,fontWeight:700,color:C.sub }}>Enter</kbd>
                {" "}para busca rápida · Teste:{" "}
                <span style={{ color:C.blueM,fontWeight:700,cursor:"pointer",fontFamily:"monospace" }}
                  onClick={() => { setInputCod("7891234567890"); inputRef.current?.focus(); }}>
                  7891234567890
                </span>
              </p>
            </div>
          </div>

          {/* Resultado do scan */}
          {lastScan && lastScan !== "searching" && (
            <div style={{ animation:"fadeUp 0.25s ease" }}>
              <div style={{
                background: C.card, borderRadius:16,
                border:`1px solid ${lastScan==="notfound" ? C.danger+"44" : C.success+"44"}`,
                boxShadow:`0 1px 8px ${lastScan==="notfound" ? C.danger : C.success}14`,
                overflow:"hidden",
              }}>
                <div style={{ height:3, background: lastScan==="notfound" ? C.danger : C.success }}/>
                <div style={{ padding:"16px 20px", display:"flex", alignItems:"center", gap:14 }}>
                  <div style={{
                    width:50,height:50,borderRadius:14,flexShrink:0,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,
                    background: lastScan==="notfound" ? "#FEF2F2" : "#F0FDF4",
                    border:`1px solid ${lastScan==="notfound" ? "#FECACA" : "#A7F3D0"}`,
                  }}>
                    {lastScan==="notfound" ? "❌" : lastScan.emoji}
                  </div>

                  {lastScan==="notfound" ? (
                    <div>
                      <p style={{ fontSize:15,fontWeight:800,color:C.danger,margin:"0 0 4px" }}>Produto não encontrado</p>
                      <p style={{ fontSize:12,color:C.muted,margin:0 }}>Código não localizado na base de dados</p>
                    </div>
                  ) : (
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:4 }}>
                        <CheckCircle2 size={13} color={C.success}/>
                        <span style={{ fontSize:11,fontWeight:700,color:C.success }}>Adicionado ao carrinho</span>
                        <span style={{
                          fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20,
                          background:`${CAT_COLOR[lastScan.categoria]??C.blueM}14`,
                          color: CAT_COLOR[lastScan.categoria]??C.blueM,
                          border:`1px solid ${CAT_COLOR[lastScan.categoria]??C.blueM}25`,
                        }}>{lastScan.categoria}</span>
                        <span style={{ fontSize:10,fontWeight:600,color:C.muted,fontFamily:"monospace" }}>{lastScan.sku}</span>
                      </div>
                      <p style={{ fontSize:15,fontWeight:800,color:C.text,margin:"0 0 4px" }}>{lastScan.nome}</p>
                      <div style={{ display:"flex",gap:14,alignItems:"center" }}>
                        <span style={{ fontSize:14,fontWeight:800,color:C.success }}>{fmtBRL(lastScan.preco)}</span>
                        <span style={{ fontSize:12,color:C.muted }}>
                          Estoque: <strong style={{ color:lastScan.estoque<=3?C.danger:C.text }}>{lastScan.estoque} {lastScan.unidade}</strong>
                        </span>
                        {lastScan.estoque<=3&&(
                          <span style={{ display:"flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,color:C.danger,background:"#FEF2F2",padding:"2px 8px",borderRadius:20,border:"1px solid #FECACA" }}>
                            <AlertTriangle size={10}/> Estoque baixo
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Histórico */}
          <div style={{ background:C.card, borderRadius:16, border:`1px solid ${C.border}`, boxShadow:"0 1px 8px rgba(15,23,42,0.06)", overflow:"hidden" }}>
            <div style={{ height:3, background:`linear-gradient(90deg,${C.orange},${C.amber})` }}/>
            <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                <Clock size={15} color={C.orange}/>
                <span style={{ fontSize:14,fontWeight:800,color:C.text }}>Histórico de Leituras</span>
                <span style={{ fontSize:11,fontWeight:700,background:`${C.orange}18`,color:C.orange,borderRadius:20,padding:"2px 8px" }}>{history.length}</span>
              </div>
              {history.length>0&&(
                <button onClick={() => setHistory([])} style={{
                  background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,
                  padding:"5px 12px",cursor:"pointer",fontSize:12,color:C.muted,
                  fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,
                }}>
                  <RotateCcw size={11}/> Limpar
                </button>
              )}
            </div>

            <div style={{ maxHeight:260, overflowY:"auto" }}>
              {history.length===0 ? (
                <div style={{ padding:"36px",textAlign:"center" as const }}>
                  <div style={{ fontSize:32,marginBottom:8 }}>📋</div>
                  <p style={{ fontSize:13,color:C.muted,margin:0,fontWeight:600 }}>Nenhuma leitura registrada</p>
                  <p style={{ fontSize:11,color:C.muted,margin:"4px 0 0" }}>Escaneie um código para começar</p>
                </div>
              ) : history.map((h, i) => {
                const cc = h.produto ? (CAT_COLOR[h.produto.categoria]??C.blueM) : C.muted;
                const elapsed = Math.floor((Date.now()-h.ts)/60000);
                return (
                  <div key={i} className="hist-row" style={{
                    display:"flex",alignItems:"center",gap:12,
                    padding:"11px 20px",
                    borderBottom: i<history.length-1 ? `1px solid ${C.border}` : undefined,
                    transition:"background 0.12s",
                  }}>
                    <div style={{
                      width:36,height:36,borderRadius:10,flexShrink:0,
                      display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,
                      background: h.produto ? `${cc}14` : "#FEF2F2",
                      border:`1px solid ${h.produto ? `${cc}22` : "#FECACA"}`,
                    }}>{h.produto ? h.produto.emoji : "❓"}</div>

                    <div style={{ flex:1,minWidth:0 }}>
                      <p style={{ fontSize:13,fontWeight:700,color:h.produto?C.text:C.danger,margin:"0 0 2px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const }}>
                        {h.produto ? h.produto.nome : "Produto não encontrado"}
                      </p>
                      <p style={{ fontSize:10,color:C.muted,margin:0,fontFamily:"monospace" }}>
                        {h.codigo} · {elapsed < 1 ? "agora" : `${elapsed}min atrás`}
                      </p>
                    </div>

                    <span style={{
                      fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:20,whiteSpace:"nowrap" as const,
                      background: h.status==="found" ? "#DCFCE7" : "#FEE2E2",
                      color:      h.status==="found" ? "#16A34A"  : "#DC2626",
                      border:`1px solid ${h.status==="found"?"#A7F3D0":"#FECACA"}`,
                    }}>{h.status==="found" ? "✓ Encontrado" : "✗ Não encontrado"}</span>

                    {h.produto&&(
                      <button onClick={() => setCart(c => {
                        const idx = c.findIndex(i => i.produto.id === h.produto!.id);
                        if (idx>=0) return c.map((i,n)=>n===idx?{...i,qty:i.qty+1}:i);
                        return [...c,{produto:h.produto!,qty:1}];
                      })} style={{
                        background:"#EFF6FF",border:`1px solid #BFDBFE`,borderRadius:8,
                        padding:"5px 10px",cursor:"pointer",color:C.blueM,
                        fontSize:11,fontWeight:700,fontFamily:"inherit",
                        flexShrink:0,display:"flex",alignItems:"center",gap:4,
                      }}>
                        <Plus size={10}/> Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Coluna Direita: Carrinho ── */}
        <div style={{ display:"flex",flexDirection:"column" as const,gap:14,position:"sticky" as const,top:80 }}>

          {/* Carrinho Header */}
          <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>
            <div style={{ height:3, background:`linear-gradient(90deg,${C.success},#059669)` }}/>
            <div style={{ padding:"14px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                <ShoppingCart size={16} color={C.success}/>
                <span style={{ fontSize:14,fontWeight:800,color:C.text }}>Carrinho</span>
                {cart.length>0&&(
                  <span style={{ fontSize:11,fontWeight:800,background:`${C.success}18`,color:C.success,borderRadius:20,padding:"2px 8px" }}>{totalQty} itens</span>
                )}
              </div>
              {cart.length>0&&(
                <button onClick={clearAll} style={{
                  background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,
                  padding:"4px 10px",cursor:"pointer",fontSize:11,color:C.muted,
                  fontFamily:"inherit",display:"flex",alignItems:"center",gap:4,
                }}>
                  <X size={10}/> Limpar
                </button>
              )}
            </div>

            {/* Itens */}
            <div style={{ maxHeight:290,overflowY:"auto" }}>
              {cart.length===0 ? (
                <div style={{ padding:"30px",textAlign:"center" as const }}>
                  <div style={{ fontSize:32,marginBottom:8 }}>🛒</div>
                  <p style={{ fontSize:13,color:C.muted,margin:"0 0 4px",fontWeight:600 }}>Carrinho vazio</p>
                  <p style={{ fontSize:11,color:C.muted,margin:0 }}>Escaneie um produto para começar</p>
                </div>
              ) : cart.map(item => {
                const cc = CAT_COLOR[item.produto.categoria]??C.blueM;
                return (
                  <div key={item.produto.id} className="row-hover" style={{
                    display:"flex",alignItems:"center",gap:10,padding:"11px 16px",
                    borderBottom:`1px solid ${C.border}`,transition:"background 0.12s",
                  }}>
                    <div style={{
                      width:34,height:34,borderRadius:10,flexShrink:0,
                      display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,
                      background:`${cc}12`,border:`1px solid ${cc}22`,
                    }}>{item.produto.emoji}</div>

                    <div style={{ flex:1,minWidth:0 }}>
                      <p style={{ fontSize:12,fontWeight:700,color:C.text,margin:"0 0 2px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const }}>
                        {item.produto.nome}
                      </p>
                      <p style={{ fontSize:11,fontWeight:700,color:C.success,margin:0 }}>{fmtBRL(item.produto.preco*item.qty)}</p>
                    </div>

                    <div style={{ display:"flex",alignItems:"center",gap:5,flexShrink:0 }}>
                      <button onClick={() => changeQty(item.produto.id,-1)} style={{
                        width:26,height:26,borderRadius:7,border:`1px solid ${C.border}`,
                        background:C.surface,cursor:"pointer",display:"flex",
                        alignItems:"center",justifyContent:"center",color:C.sub,fontFamily:"inherit",
                      }}><Minus size={10}/></button>
                      <span style={{ fontSize:13,fontWeight:800,color:C.text,minWidth:22,textAlign:"center" as const }}>{item.qty}</span>
                      <button onClick={() => changeQty(item.produto.id,+1)} style={{
                        width:26,height:26,borderRadius:7,border:`1px solid #BFDBFE`,
                        background:"#EFF6FF",cursor:"pointer",display:"flex",
                        alignItems:"center",justifyContent:"center",color:C.blueM,fontFamily:"inherit",
                      }}><Plus size={10}/></button>
                      <button onClick={() => removeItem(item.produto.id)} style={{
                        width:26,height:26,borderRadius:7,border:`1px solid #FECACA`,
                        background:"#FEF2F2",cursor:"pointer",display:"flex",
                        alignItems:"center",justifyContent:"center",color:C.danger,fontFamily:"inherit",marginLeft:2,
                      }}><Trash2 size={10}/></button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totais */}
            {cart.length>0&&(
              <div style={{ padding:"14px 16px",borderTop:`1px solid ${C.border}`,background:C.surface }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:7 }}>
                  <span style={{ fontSize:12,color:C.muted }}>Subtotal</span>
                  <span style={{ fontSize:13,fontWeight:700,color:C.text }}>{fmtBRL(subtotal)}</span>
                </div>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
                  <span style={{ fontSize:12,color:C.muted }}>Desconto (R$)</span>
                  <input
                    type="number" min={0} max={subtotal}
                    value={desconto||""}
                    onChange={e => setDesconto(parseFloat(e.target.value)||0)}
                    placeholder="0,00"
                    style={{ width:78,background:C.card,border:`1px solid ${C.border}`,borderRadius:7,padding:"4px 8px",fontSize:12,color:C.danger,outline:"none",fontFamily:"monospace",textAlign:"right" as const }}
                  />
                </div>
                <div style={{ display:"flex",justifyContent:"space-between",paddingTop:10,borderTop:`1px solid ${C.border}` }}>
                  <span style={{ fontSize:15,fontWeight:900,color:C.text }}>Total</span>
                  <span style={{ fontSize:18,fontWeight:900,color:C.orange,letterSpacing:"-0.5px" }}>{fmtBRL(total)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Pagamento */}
          {cart.length>0&&(
            <div style={{ background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden" }}>
              <div style={{ height:3,background:`linear-gradient(90deg,${C.purple},${C.blueM})` }}/>
              <div style={{ padding:"14px 16px" }}>
                <p style={{ fontSize:10,fontWeight:700,color:C.muted,margin:"0 0 10px",textTransform:"uppercase" as const,letterSpacing:"0.08em" }}>Forma de Pagamento</p>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:14 }}>
                  {PAYMENT_OPTS.map(p => (
                    <button key={p.key} onClick={() => setPayment(p.key)} style={{
                      display:"flex",alignItems:"center",gap:7,padding:"10px 12px",
                      border:`1.5px solid ${payment===p.key ? C.blueM : C.border}`,
                      borderRadius:10,
                      background: payment===p.key ? "#EFF6FF" : C.surface,
                      color:      payment===p.key ? C.blueM   : C.sub,
                      fontSize:12,fontWeight:payment===p.key?700:500,
                      cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",
                    }}>
                      <span style={{ fontSize:15 }}>{p.icon}</span>{p.label}
                    </button>
                  ))}
                </div>

                <p style={{ fontSize:10,fontWeight:700,color:C.muted,margin:"0 0 7px",textTransform:"uppercase" as const,letterSpacing:"0.08em" }}>Cliente (Opcional)</p>
                <div style={{ position:"relative" as const }}>
                  <User size={13} color={C.muted} style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none" }}/>
                  <input
                    value={cliente}
                    onChange={e => setCliente(e.target.value)}
                    placeholder="Nome ou CPF do cliente…"
                    style={{ ...inp, paddingLeft:34 }}
                    className="scan-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Botões ação */}
          {cart.length>0&&(
            <div style={{ display:"flex",flexDirection:"column" as const,gap:8 }}>
              <button onClick={() => setShowFinish(true)} className="btn-act" style={{
                width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,
                background:`linear-gradient(135deg,#059669,${C.success})`,
                border:"none",borderRadius:12,padding:"14px",
                color:"#fff",fontSize:14,fontWeight:800,cursor:"pointer",fontFamily:"inherit",
                boxShadow:`0 4px 20px ${C.success}44`,transition:"transform 0.15s",
              }}>
                <CheckCircle2 size={16}/> Finalizar Venda
              </button>
              <button style={{
                width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,
                background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"11px",
                color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",
              }}>
                <Printer size={14}/> Gerar Comprovante
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal Finalizar ── */}
      {showFinish&&(
        <>
          <div style={{ position:"fixed",inset:0,zIndex:999,background:"rgba(15,23,42,0.6)",backdropFilter:"blur(6px)" }} onClick={() => setShowFinish(false)}/>
          <div style={{ position:"fixed",inset:0,zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
            <div style={{
              background:C.card,borderRadius:22,padding:"28px 30px",
              width:"100%",maxWidth:460,
              boxShadow:"0 40px 100px rgba(15,23,42,0.30)",
              position:"relative" as const,animation:"fadeUp 0.25s ease",
            }}>
              <div style={{ position:"absolute",top:0,left:0,right:0,height:3,borderRadius:"22px 22px 0 0",background:`linear-gradient(90deg,#059669,${C.success})` }}/>

              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20 }}>
                <div>
                  <h3 style={{ fontSize:17,fontWeight:800,color:C.text,margin:"0 0 3px" }}>Confirmar Venda</h3>
                  <p style={{ fontSize:12,color:C.muted,margin:0 }}>Revise os dados antes de finalizar</p>
                </div>
                <button onClick={() => setShowFinish(false)} style={{
                  background:C.surface,border:`1px solid ${C.border}`,borderRadius:9,
                  padding:8,cursor:"pointer",display:"flex",alignItems:"center",color:C.sub,
                }}><X size={16}/></button>
              </div>

              <div style={{ background:C.surface,borderRadius:12,padding:"14px 16px",marginBottom:16,border:`1px solid ${C.border}` }}>
                {cart.map(i => (
                  <div key={i.produto.id} style={{ display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.border}` }}>
                    <span style={{ fontSize:13,color:C.sub }}>{i.produto.emoji} {i.produto.nome} <strong style={{ color:C.text }}>×{i.qty}</strong></span>
                    <span style={{ fontSize:13,fontWeight:700,color:C.text }}>{fmtBRL(i.produto.preco*i.qty)}</span>
                  </div>
                ))}
                {desconto>0&&(
                  <div style={{ display:"flex",justifyContent:"space-between",padding:"6px 0" }}>
                    <span style={{ fontSize:13,color:C.muted }}>Desconto</span>
                    <span style={{ fontSize:13,fontWeight:700,color:C.danger }}>− {fmtBRL(desconto)}</span>
                  </div>
                )}
                <div style={{ display:"flex",justifyContent:"space-between",paddingTop:10,marginTop:4 }}>
                  <span style={{ fontSize:15,fontWeight:900,color:C.text }}>Total</span>
                  <span style={{ fontSize:20,fontWeight:900,color:C.orange,letterSpacing:"-0.5px" }}>{fmtBRL(total)}</span>
                </div>
              </div>

              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:20 }}>
                {[
                  { label:"Pagamento", value:`${PAYMENT_OPTS.find(p=>p.key===payment)?.icon} ${PAYMENT_OPTS.find(p=>p.key===payment)?.label}` },
                  { label:"Cliente",   value: cliente||"Não informado" },
                ].map(f=>(
                  <div key={f.label} style={{ background:C.surface,borderRadius:10,padding:"12px 14px",border:`1px solid ${C.border}` }}>
                    <p style={{ fontSize:10,color:C.muted,margin:"0 0 3px",textTransform:"uppercase" as const,letterSpacing:"0.08em" }}>{f.label}</p>
                    <p style={{ fontSize:13,fontWeight:700,color:C.text,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const }}>{f.value}</p>
                  </div>
                ))}
              </div>

              <div style={{ display:"flex",gap:10 }}>
                <button onClick={() => setShowFinish(false)} style={{
                  flex:1,padding:"12px",border:`1px solid ${C.border}`,borderRadius:11,
                  background:"transparent",fontSize:13,fontWeight:700,color:C.sub,cursor:"pointer",fontFamily:"inherit",
                }}>Cancelar</button>
                <button onClick={clearAll} style={{
                  flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:7,
                  background:`linear-gradient(135deg,#059669,${C.success})`,border:"none",
                  borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:800,
                  cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.success}44`,
                }}>
                  <CheckCircle2 size={14}/> Confirmar e Finalizar
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}