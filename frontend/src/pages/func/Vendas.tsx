// src/pages/func/Vendas.tsx — CONECTADO AO BACKEND REAL
import { useState, useMemo, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { vendasAPI, produtosAPI } from "@/services/api";
import {
  Plus, Eye, Search, ShoppingCart, TrendingUp, TrendingDown,
  DollarSign, CheckCircle2, Clock, XCircle, ChevronUp, ChevronDown,
  X, Trash2, RefreshCw, Loader2, Package, User, CreditCard,
  FileText, AlertTriangle,
} from "lucide-react";

const C = {
  bg: "#B8C4D4", card: "#ffffff", border: "#E8EDF4",
  blue: "#1B3A8A", blueM: "#2563EB", orange: "#F5A623",
  text: "#0F172A", sub: "#64748B", muted: "#94A3B8",
  success: "#10B981", danger: "#EF4444",
};

type VendaStatus = "Concluída" | "Pendente" | "Cancelada" | "Orçamento";
type Pagamento = "Dinheiro" | "PIX" | "Crédito" | "Débito" | "Fiado";

interface ItemVenda { produtoId: number; nome: string; preco: number; quantidade: number; codigo: string; }
interface Venda {
  id: number; codigo: string; cliente: string; clienteId?: number;
  itens: ItemVenda[]; total: number; pagamento: Pagamento;
  status: VendaStatus; desconto: number; observacao: string;
  criadoEm: string;
}
interface Produto { id: number; codigo: string; nome: string; preco: number; estoque: number; }

const fmtBRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDate = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const STATUS_CFG: Record<VendaStatus, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
  "Concluída": { color: "#059669", bg: "#D1FAE5", border: "#A7F3D0", icon: <CheckCircle2 size={11} /> },
  "Pendente":  { color: "#D97706", bg: "#FEF3C7", border: "#FDE68A", icon: <Clock size={11} /> },
  "Cancelada": { color: "#DC2626", bg: "#FEE2E2", border: "#FECACA", icon: <XCircle size={11} /> },
  "Orçamento": { color: "#7C3AED", bg: "#EDE9FE", border: "#C4B5FD", icon: <FileText size={11} /> },
};

function Skeleton({ w = "100%", h = 16, r = 6 }: { w?: string | number; h?: number; r?: number }) {
  return <div style={{ width: w, height: h, borderRadius: r, background: "linear-gradient(90deg,#E2E8F0 25%,#F1F5F9 50%,#E2E8F0 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />;
}

function KpiCard({ label, value, icon, accent, trend, loading }: { label: string; value: string; icon: string; accent: string; trend: number; loading?: boolean }) {
  const up = trend >= 0;
  return (
    <div style={{ background: C.card, borderRadius: 16, padding: "20px 22px", border: `1px solid ${C.border}`, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg,${accent},${accent}66)` }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 11, background: `${accent}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
        <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, background: up ? "#DCFCE7" : "#FEE2E2", color: up ? "#16A34A" : "#DC2626" }}>
          {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}{up ? "+" : ""}{trend}%
        </span>
      </div>
      {loading ? <Skeleton h={26} w={80} /> : <div style={{ fontSize: 26, fontWeight: 900, color: accent, letterSpacing: "-0.5px" }}>{value}</div>}
      <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>{label}</div>
    </div>
  );
}

// ─── Modal de Detalhes ────────────────────────────────────────────────────────
function ModalDetalhe({ venda, onClose }: { venda: Venda; onClose: () => void }) {
  const cfg = STATUS_CFG[venda.status];
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.card, borderRadius: 20, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(15,23,42,0.22)" }}>
        <div style={{ background: `linear-gradient(135deg,${C.blue},${C.blueM})`, padding: "22px 24px", borderRadius: "20px 20px 0 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <code style={{ fontSize: 11, background: "rgba(255,255,255,0.2)", color: "#fff", borderRadius: 6, padding: "2px 8px" }}>{venda.codigo}</code>
              <p style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "6px 0 4px" }}>Detalhes da Venda</p>
              <span style={{ fontSize: 11, fontWeight: 700, background: cfg.bg, color: cfg.color, borderRadius: 20, padding: "2px 9px", display: "inline-flex", alignItems: "center", gap: 4 }}>
                {cfg.icon} {venda.status}
              </span>
            </div>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 9, width: 32, height: 32, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={15} /></button>
          </div>
        </div>
        <div style={{ padding: "22px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
            {[
              { label: "Cliente", value: venda.cliente || "—", icon: <User size={13} color={C.blueM} /> },
              { label: "Pagamento", value: venda.pagamento, icon: <CreditCard size={13} color={C.blueM} /> },
              { label: "Data/Hora", value: fmtDate(venda.criadoEm), icon: <Clock size={13} color={C.blueM} /> },
              { label: "Desconto", value: fmtBRL(venda.desconto || 0), icon: <DollarSign size={13} color={C.blueM} /> },
            ].map(r => (
              <div key={r.label} style={{ background: "#F8FAFC", borderRadius: 10, padding: "11px 13px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>{r.icon}<span style={{ fontSize: 10, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em" }}>{r.label}</span></div>
                <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: 0 }}>{r.value}</p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 12, fontWeight: 700, color: C.sub, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 10px" }}>Itens</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {venda.itens.map((it, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F8FAFC", borderRadius: 10, padding: "11px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center" }}><Package size={14} color={C.blueM} /></div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 1px" }}>{it.nome}</p>
                    <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{it.quantidade}× {fmtBRL(it.preco)}</p>
                  </div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 800, color: C.success }}>{fmtBRL(it.quantidade * it.preco)}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: "14px 16px", background: `linear-gradient(135deg,${C.blue}08,${C.blueM}08)`, borderRadius: 12, border: `1px solid ${C.blueM}20` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>Total da Venda</span>
              <span style={{ fontSize: 22, fontWeight: 900, color: C.success }}>{fmtBRL(venda.total)}</span>
            </div>
          </div>
          {venda.observacao && <p style={{ fontSize: 13, color: C.sub, marginTop: 12, padding: "12px", background: "#F8FAFC", borderRadius: 10 }}>💬 {venda.observacao}</p>}
        </div>
      </div>
    </div>
  );
}

// ─── Modal Nova Venda ─────────────────────────────────────────────────────────
function ModalNovaVenda({ onClose, onSave, produtos }: {
  onClose: () => void;
  onSave: (d: Partial<Venda>) => Promise<void>;
  produtos: Produto[];
}) {
  const [tab, setTab] = useState<"itens" | "pagamento" | "resumo">("itens");
  const [itens, setItens] = useState<ItemVenda[]>([]);
  const [cliente, setCliente] = useState("");
  const [pagamento, setPagamento] = useState<Pagamento>("PIX");
  const [status, setStatus] = useState<VendaStatus>("Concluída");
  const [desconto, setDesconto] = useState(0);
  const [obs, setObs] = useState("");
  const [busca, setBusca] = useState("");
  const [saving, setSaving] = useState(false);

  const prodsFiltrados = produtos.filter(p =>
    p.nome.toLowerCase().includes(busca.toLowerCase()) || p.codigo.includes(busca)
  );

  const addItem = (p: Produto) => {
    setItens(prev => {
      const ex = prev.find(i => i.produtoId === p.id);
      if (ex) return prev.map(i => i.produtoId === p.id ? { ...i, quantidade: i.quantidade + 1 } : i);
      return [...prev, { produtoId: p.id, nome: p.nome, preco: p.preco, quantidade: 1, codigo: p.codigo }];
    });
  };
  const removeItem = (id: number) => setItens(prev => prev.filter(i => i.produtoId !== id));
  const setQtd = (id: number, q: number) => {
    if (q < 1) { removeItem(id); return; }
    setItens(prev => prev.map(i => i.produtoId === id ? { ...i, quantidade: q } : i));
  };

  const subtotal = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
  const total = Math.max(0, subtotal - desconto);

  const handleSave = async () => {
    if (itens.length === 0) return;
    setSaving(true);
    await onSave({ cliente, itens, total, pagamento, status, desconto, observacao: obs });
    setSaving(false);
    onClose();
  };

  const inp: React.CSSProperties = { width: "100%", background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 13px", fontSize: 13, color: C.text, outline: "none", fontFamily: "inherit", boxSizing: "border-box", transition: "border-color 0.15s" };

  const TABS = [
    { key: "itens", label: "Itens", emoji: "🛒", ok: itens.length > 0 },
    { key: "pagamento", label: "Pagamento", emoji: "💳", ok: false },
    { key: "resumo", label: "Resumo", emoji: "📋", ok: false },
  ] as const;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", backdropFilter: "blur(10px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.bg, borderRadius: 24, width: "100%", maxWidth: 680, maxHeight: "94vh", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(15,23,42,0.28)" }}>
        <div style={{ padding: "20px 24px 0", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div style={{ width: 42, height: 42, borderRadius: 13, background: `linear-gradient(135deg,${C.blue},${C.blueM})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ShoppingCart size={18} color="#fff" />
              </div>
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 900, color: C.text, margin: "0 0 2px" }}>Nova Venda</h2>
                <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>Preencha os dados da venda</p>
              </div>
            </div>
            <button onClick={onClose} style={{ background: "#F1F5F9", border: "none", borderRadius: 9, width: 32, height: 32, cursor: "pointer", color: C.sub, display: "flex", alignItems: "center", justifyContent: "center" }}><X size={15} /></button>
          </div>
          <div style={{ display: "flex", gap: 2, background: "#F1F5F9", borderRadius: 12, padding: 4 }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "8px 6px", border: "none", background: tab === t.key ? "#fff" : "transparent", cursor: "pointer", fontSize: 11, fontWeight: tab === t.key ? 700 : 500, color: tab === t.key ? C.blueM : C.muted, borderRadius: 9, fontFamily: "inherit", transition: "all 0.15s" }}>
                <span>{t.emoji}</span><span>{t.label}</span>
                {t.ok && <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.success }} />}
              </button>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "18px 24px" }}>
          {tab === "itens" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 6, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Cliente</label>
                <input value={cliente} onChange={e => setCliente(e.target.value)} placeholder="Nome do cliente (opcional)" style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 6, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Buscar Produto</label>
                <div style={{ position: "relative" }}>
                  <Search size={14} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                  <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Nome ou código…" style={{ ...inp, paddingLeft: 36 }} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
                </div>
                {busca && (
                  <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, marginTop: 6, maxHeight: 200, overflowY: "auto" }}>
                    {prodsFiltrados.length === 0 ? (
                      <p style={{ padding: "12px 16px", fontSize: 13, color: C.muted }}>Nenhum produto encontrado</p>
                    ) : prodsFiltrados.map(p => (
                      <div key={p.id} onClick={() => { addItem(p); setBusca(""); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", cursor: "pointer", borderBottom: `1px solid ${C.bg}`, transition: "background 0.1s" }} onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F0F7FF")} onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 1px" }}>{p.nome}</p>
                          <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>Estoque: {p.estoque} un</p>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 800, color: C.success }}>{fmtBRL(p.preco)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {itens.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: C.sub, margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.07em" }}>Itens adicionados</p>
                  {itens.map(it => (
                    <div key={it.produtoId} style={{ display: "flex", alignItems: "center", gap: 10, background: C.card, borderRadius: 11, padding: "11px 14px" }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 2px" }}>{it.nome}</p>
                        <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{fmtBRL(it.preco)} × {it.quantidade} = <strong style={{ color: C.success }}>{fmtBRL(it.preco * it.quantidade)}</strong></p>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button onClick={() => setQtd(it.produtoId, it.quantidade - 1)} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${C.border}`, background: "#F8FAFC", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                        <span style={{ fontSize: 14, fontWeight: 700, minWidth: 20, textAlign: "center" }}>{it.quantidade}</span>
                        <button onClick={() => setQtd(it.produtoId, it.quantidade + 1)} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${C.border}`, background: "#F8FAFC", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                        <button onClick={() => removeItem(it.produtoId)} style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid #FECACA", background: "#FEF2F2", cursor: "pointer", color: C.danger, display: "flex", alignItems: "center", justifyContent: "center" }}><Trash2 size={12} /></button>
                      </div>
                    </div>
                  ))}
                  <div style={{ background: `${C.success}10`, border: `1px solid ${C.success}30`, borderRadius: 10, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Subtotal</span>
                    <span style={{ fontSize: 16, fontWeight: 900, color: C.success }}>{fmtBRL(subtotal)}</span>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "32px", color: C.muted, background: C.card, borderRadius: 12 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🛒</div>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>Busque e adicione produtos acima</p>
                </div>
              )}
            </div>
          )}

          {tab === "pagamento" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 8, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Forma de Pagamento</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {(["PIX", "Dinheiro", "Crédito", "Débito", "Fiado"] as Pagamento[]).map(m => (
                    <button key={m} onClick={() => setPagamento(m)} style={{ padding: "14px", borderRadius: 11, border: `1.5px solid ${pagamento === m ? C.blueM : C.border}`, background: pagamento === m ? "#EFF6FF" : "#F8FAFC", color: pagamento === m ? C.blueM : C.sub, fontSize: 13, fontWeight: pagamento === m ? 700 : 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
                      {m === "PIX" ? "💚 PIX" : m === "Dinheiro" ? "💵 Dinheiro" : m === "Crédito" ? "💳 Crédito" : m === "Débito" ? "🏦 Débito" : "🤝 Fiado"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 8, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Status da Venda</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {(["Concluída", "Pendente", "Orçamento"] as VendaStatus[]).map(s => {
                    const cfg = STATUS_CFG[s];
                    return <button key={s} onClick={() => setStatus(s)} style={{ padding: "12px", borderRadius: 11, border: `1.5px solid ${status === s ? cfg.color : C.border}`, background: status === s ? cfg.bg : "#F8FAFC", color: status === s ? cfg.color : C.sub, fontSize: 13, fontWeight: status === s ? 700 : 500, cursor: "pointer", fontFamily: "inherit" }}>{s}</button>;
                  })}
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 6, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Desconto (R$)</label>
                <input type="number" min={0} value={desconto} onChange={e => setDesconto(parseFloat(e.target.value) || 0)} style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 6, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Observação</label>
                <textarea value={obs} onChange={e => setObs(e.target.value)} placeholder="Observações da venda…" style={{ ...inp, minHeight: 80, resize: "vertical", lineHeight: 1.7 }} />
              </div>
            </div>
          )}

          {tab === "resumo" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: `linear-gradient(135deg,${C.blue},${C.blueM})`, borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
                <p style={{ fontSize: 12, color: "#BAE6FD", margin: "0 0 6px" }}>Total da Venda</p>
                <p style={{ fontSize: 32, fontWeight: 900, margin: "0 0 4px" }}>{fmtBRL(total)}</p>
                {desconto > 0 && <p style={{ fontSize: 12, color: "#FDE68A", margin: 0 }}>Desconto aplicado: {fmtBRL(desconto)}</p>}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: C.card, borderRadius: 12, padding: "14px" }}>
                  <p style={{ fontSize: 10, color: C.muted, margin: "0 0 4px", textTransform: "uppercase" as const }}>Cliente</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: 0 }}>{cliente || "Não informado"}</p>
                </div>
                <div style={{ background: C.card, borderRadius: 12, padding: "14px" }}>
                  <p style={{ fontSize: 10, color: C.muted, margin: "0 0 4px", textTransform: "uppercase" as const }}>Pagamento</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: 0 }}>{pagamento}</p>
                </div>
                <div style={{ background: C.card, borderRadius: 12, padding: "14px" }}>
                  <p style={{ fontSize: 10, color: C.muted, margin: "0 0 4px", textTransform: "uppercase" as const }}>Status</p>
                  <span style={{ fontSize: 12, fontWeight: 700, color: STATUS_CFG[status].color, background: STATUS_CFG[status].bg, borderRadius: 20, padding: "2px 9px" }}>{status}</span>
                </div>
                <div style={{ background: C.card, borderRadius: 12, padding: "14px" }}>
                  <p style={{ fontSize: 10, color: C.muted, margin: "0 0 4px", textTransform: "uppercase" as const }}>Itens</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: 0 }}>{itens.length} produto(s)</p>
                </div>
              </div>
              {itens.length === 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#FEF2F2", borderRadius: 10, padding: "12px 14px" }}>
                  <AlertTriangle size={14} color={C.danger} />
                  <span style={{ fontSize: 13, color: C.danger }}>Adicione ao menos 1 produto antes de finalizar.</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ padding: "14px 24px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 10, background: "#F8FAFC", borderRadius: "0 0 24px 24px", flexShrink: 0 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 11, border: `1px solid ${C.border}`, background: C.card, color: C.sub, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
          {tab !== "resumo" ? (
            <button onClick={() => setTab(tab === "itens" ? "pagamento" : "resumo")} style={{ flex: 2, padding: "12px", borderRadius: 11, border: "none", background: `linear-gradient(135deg,${C.blue},${C.blueM})`, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Próximo →</button>
          ) : (
            <button onClick={handleSave} disabled={saving || itens.length === 0} style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px", borderRadius: 11, border: "none", background: saving || itens.length === 0 ? "#94A3B8" : `linear-gradient(135deg,${C.success},#059669)`, color: "#fff", fontSize: 13, fontWeight: 700, cursor: saving || itens.length === 0 ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
              {saving ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Salvando…</> : <><CheckCircle2 size={14} /> Finalizar Venda</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, display: "flex", alignItems: "center", gap: 10, padding: "13px 18px", borderRadius: 14, background: "#fff", border: `1px solid ${C.border}`, borderLeft: `4px solid ${ok ? C.success : C.danger}`, boxShadow: "0 8px 32px rgba(15,23,42,0.14)", fontSize: 13, fontWeight: 600, color: C.text }}>
    {ok ? <CheckCircle2 size={15} color={C.success} /> : <AlertTriangle size={15} color={C.danger} />} {msg}
  </div>;
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Vendas() {
  const { user } = useAuth();
  const [vendas,   setVendas]   = useState<Venda[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [statusF,  setStatusF]  = useState("Todos");
  const [sort,     setSort]     = useState<{ col: string; dir: "asc" | "desc" }>({ col: "criadoEm", dir: "desc" });
  const [selected, setSelected] = useState<Venda | null>(null);
  const [modal,    setModal]    = useState<"nova" | "detalhe" | null>(null);
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };
  const toggleSort = (col: string) => setSort(s => ({ col, dir: s.col === col && s.dir === "desc" ? "asc" : "desc" }));

  // Normaliza status do backend (CONCLUIDA) → frontend (Concluída)
  const mapVenda = (v: any): Venda => {
    const statusMap: Record<string, VendaStatus> = {
      CONCLUIDA: "Concluída", CANCELADA: "Cancelada",
      ORCAMENTO: "Orçamento", PENDENTE: "Pendente",
      "Concluída": "Concluída", "Cancelada": "Cancelada",
      "Orçamento": "Orçamento", "Pendente": "Pendente",
    };
    return {
      ...v,
      codigo:   v.numero   ?? v.codigo   ?? "",
      cliente:  typeof v.cliente === "object" ? v.cliente?.nome : (v.cliente ?? ""),
      total:    Number(v.total    ?? 0),
      desconto: Number(v.desconto ?? 0),
      status:   statusMap[v.status] ?? "Concluída",
      itens: (v.itens ?? []).map((i: any) => ({
        produtoId:  i.produtoId,
        nome:       i.produto?.nome ?? i.nome ?? "",
        codigo:     i.produto?.codigo ?? i.codigo ?? "",
        preco:      Number(i.precoUnit ?? i.preco ?? 0),
        quantidade: i.qty ?? i.quantidade ?? 1,
      })),
    };
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [v, p] = await Promise.all([vendasAPI.listar(), produtosAPI.listar()]);
      setVendas((v ?? []).map(mapVenda));
      setProdutos(p ?? []);
    } catch { showToast("Erro ao carregar dados.", false); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (data: Partial<Venda>) => {
    try {
      const statusEnum: Record<string, "CONCLUIDA" | "ORCAMENTO"> = { "Concluída": "CONCLUIDA", "Orçamento": "ORCAMENTO" };
      const payload = { ...data, status: statusEnum[data.status as string] ?? "CONCLUIDA", itens: (data.itens ?? []).map(i => ({ produtoId: i.produtoId, qty: i.quantidade, desconto: 0 })) };
      const nova = await vendasAPI.criar(payload as any);
      setVendas(v => [mapVenda(nova), ...v]);
      showToast("Venda registrada!");
    } catch { showToast("Erro ao registrar venda.", false); }
  };

  const filtered = useMemo(() => {
    let d = vendas.filter(v => {
      const q = search.toLowerCase();
      const cod = (v.codigo ?? "").toLowerCase();
      const cli = (v.cliente ?? "").toLowerCase();
      return cod.includes(q) || cli.includes(q);
    });
    if (statusF !== "Todos") d = d.filter(v => v.status === statusF);
    return [...d].sort((a, b) => {
      const av = (a as any)[sort.col], bv = (b as any)[sort.col];
      if (av === bv) return 0;
      return (av < bv ? -1 : 1) * (sort.dir === "asc" ? 1 : -1);
    });
  }, [vendas, search, statusF, sort]);

  const kpis = useMemo(() => ({
    total: vendas.length,
    concluidas: vendas.filter(v => v.status === "Concluída").length,
    faturamento: vendas.filter(v => v.status === "Concluída").reduce((s, v) => s + v.total, 0),
    pendentes: vendas.filter(v => v.status === "Pendente").length,
  }), [vendas]);

  const HEADERS = [
    { h: "Código", col: "codigo" }, { h: "Cliente", col: "cliente" },
    { h: "Itens", col: null }, { h: "Total", col: "total" },
    { h: "Pagamento", col: "pagamento" }, { h: "Data", col: "criadoEm" },
    { h: "Status", col: null }, { h: "", col: null },
  ];

  return (
    <div style={{ padding: "24px 28px", background: C.bg, minHeight: "100%" }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}} @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

      {modal === "nova" && <ModalNovaVenda onClose={() => setModal(null)} onSave={handleSave} produtos={produtos} />}
      {modal === "detalhe" && selected && <ModalDetalhe venda={selected} onClose={() => { setModal(null); setSelected(null); }} />}
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}

      {/* Hero */}
      <div style={{ background: `linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`, borderRadius: 18, padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, gap: 16, flexWrap: "wrap" as const, boxShadow: `0 8px 32px ${C.blue}33`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -30, top: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" }} />
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "#fff", margin: "0 0 10px", letterSpacing: "-0.3px" }}>
            Controle de <span style={{ color: "#FDE68A" }}>Vendas</span>
          </h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
            <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(255,255,255,0.12)", padding: "4px 10px", borderRadius: 20, color: "#fff" }}><ShoppingCart size={11} style={{ marginRight: 4 }} />{kpis.total} registros</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={fetchData} style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.12)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.22)", borderRadius: 11, padding: "11px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}><RefreshCw size={14} /> Atualizar</button>
          <button onClick={() => setModal("nova")} style={{ display: "flex", alignItems: "center", gap: 7, background: C.orange, color: "#fff", border: "none", borderRadius: 11, padding: "11px 20px", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", boxShadow: `0 4px 16px ${C.orange}55` }}><Plus size={15} /> Nova Venda</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginBottom: 22 }}>
        <KpiCard label="Total de Vendas"     value={String(kpis.total)}              icon="🛒" accent={C.blueM}   trend={5.2}  loading={loading} />
        <KpiCard label="Vendas Concluídas"   value={String(kpis.concluidas)}         icon="✅" accent={C.success} trend={8.1}  loading={loading} />
        <KpiCard label="Faturamento"         value={`R$ ${(kpis.faturamento/1000).toFixed(1)}k`} icon="💰" accent={C.orange} trend={12.4} loading={loading} />
        <KpiCard label="Pendentes"           value={String(kpis.pendentes)}          icon="⏳" accent="#D97706"  trend={-3.2} loading={loading} />
      </div>

      {/* Tabela */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 8px rgba(15,23,42,0.06)" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 10, flexWrap: "wrap" as const, alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <Search size={14} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por código ou cliente…" style={{ width: "100%", background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 10, padding: "9px 14px 9px 36px", fontSize: 13, color: C.text, outline: "none", fontFamily: "inherit", boxSizing: "border-box" as const }} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
          </div>
          <div style={{ display: "flex", background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>
            {["Todos", "Concluída", "Pendente", "Orçamento", "Cancelada"].map((s, i, arr) => (
              <button key={s} onClick={() => setStatusF(s)} style={{ padding: "9px 13px", border: "none", cursor: "pointer", background: statusF === s ? "#EFF6FF" : "transparent", color: statusF === s ? C.blueM : C.sub, fontSize: 11, fontWeight: statusF === s ? 700 : 500, fontFamily: "inherit", borderRight: i < arr.length - 1 ? `1px solid ${C.border}` : "none" }}>{s}</button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: C.muted, marginLeft: "auto" }}><strong style={{ color: C.text }}>{filtered.length}</strong> resultado(s)</span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {HEADERS.map(({ h, col }) => (
                  <th key={h} onClick={() => col && toggleSort(col)} style={{ padding: "11px 14px", textAlign: "left" as const, fontSize: 11, fontWeight: 700, color: C.sub, letterSpacing: "0.07em", cursor: col ? "pointer" : "default", whiteSpace: "nowrap" as const, borderBottom: `1px solid ${C.border}`, userSelect: "none" as const }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      {h}
                      {col && <span style={{ display: "inline-flex", flexDirection: "column" as const }}><ChevronUp size={9} color={sort.col === col && sort.dir === "asc" ? C.blueM : "#CBD5E1"} /><ChevronDown size={9} color={sort.col === col && sort.dir === "desc" ? C.blueM : "#CBD5E1"} style={{ marginTop: -2 }} /></span>}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  {Array.from({ length: 8 }).map((_, j) => <td key={j} style={{ padding: "14px" }}><Skeleton h={14} /></td>)}
                </tr>
              )) : filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: "48px", textAlign: "center" as const, color: C.muted }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🛒</div>Nenhuma venda encontrada
                </td></tr>
              ) : filtered.map((v, i) => {
                const cfg = STATUS_CFG[v.status];
                return (
                  <tr key={v.id} style={{ borderBottom: `1px solid ${C.bg}`, background: i % 2 === 0 ? C.card : "#FAFBFF", transition: "background 0.12s" }} onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F0F7FF")} onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = i % 2 === 0 ? C.card : "#FAFBFF")}>
                    <td style={{ padding: "12px 14px" }}><code style={{ fontSize: 12, color: C.blueM, background: "#EFF6FF", borderRadius: 5, padding: "2px 7px", fontWeight: 700 }}>{v.codigo}</code></td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.text, fontWeight: 500 }}>{v.cliente || <span style={{ color: C.muted, fontStyle: "italic" }}>—</span>}</td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.muted }}>{v.itens?.length ?? 0} item(s)</td>
                    <td style={{ padding: "12px 14px", fontSize: 14, fontWeight: 800, color: C.success }}>{fmtBRL(v.total)}</td>
                    <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, background: "#F1F5F9", color: C.sub, borderRadius: 20, padding: "3px 9px", fontWeight: 600 }}>{v.pagamento}</span></td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.muted }}>{fmtDate(v.criadoEm)}</td>
                    <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, fontWeight: 700, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 20, padding: "3px 9px", display: "inline-flex", alignItems: "center", gap: 4 }}>{cfg.icon}{v.status}</span></td>
                    <td style={{ padding: "12px 14px" }}>
                      <button onClick={() => { setSelected(v); setModal("detalhe"); }} style={{ display: "flex", alignItems: "center", gap: 5, background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 8, padding: "5px 11px", cursor: "pointer", color: C.blueM, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Eye size={12} /> Ver</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: "13px 20px", borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F8FAFC" }}>
          <span style={{ fontSize: 12, color: C.sub }}>Exibindo <strong style={{ color: C.text }}>{filtered.length}</strong> de <strong style={{ color: C.text }}>{vendas.length}</strong> vendas</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted }}><div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ADE80" }} />Dados do banco real</div>
        </div>
      </div>
    </div>
  );
}