// src/pages/func/Estoque.tsx — CONECTADO AO BACKEND REAL
import { useState, useMemo, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { estoqueAPI } from "@/services/api";
import {
  Search, RefreshCw, AlertTriangle, Plus, X, Package,
  TrendingDown, TrendingUp, CheckCircle2, Loader2,
  ChevronRight, ArrowUpCircle, BarChart3, Warehouse,
  Clock, Hash, Building2, FileText, DollarSign,
} from "lucide-react";

const C = {
  bg: "#B8C4D4", card: "#ffffff", border: "#E8EDF4",
  blue: "#1B3A8A", blueM: "#2563EB", orange: "#F5A623",
  text: "#0F172A", sub: "#64748B", muted: "#94A3B8",
  success: "#10B981", danger: "#EF4444",
};

interface Entrada {
  id: number;
  produtoId: number;
  nomeProduto: string;
  codigoProduto: string;
  quantidade: number;
  custoUnitario: number;
  nfNumero?: string;
  fornecedor?: string;
  observacao?: string;
  criadoEm: string;
  operador?: string;
}

interface Alerta {
  id: number;
  nome: string;
  estoque: number;
  estoqueMin: number;
  categoria: string;
  status: "critico" | "baixo" | "esgotado";
}

const fmtBRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDate = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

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

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, display: "flex", alignItems: "center", gap: 10, padding: "13px 18px", borderRadius: 14, background: "#fff", border: `1px solid ${C.border}`, borderLeft: `4px solid ${ok ? C.success : C.danger}`, boxShadow: "0 8px 32px rgba(15,23,42,0.14)", fontSize: 13, fontWeight: 600, color: C.text }}>
    {ok ? <CheckCircle2 size={15} color={C.success} /> : <AlertTriangle size={15} color={C.danger} />} {msg}
  </div>;
}

// ─── Modal Entrada NF ─────────────────────────────────────────────────────────
function ModalEntrada({ onClose, onSave }: {
  onClose: () => void;
  onSave: (d: Partial<Entrada>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    produtoId: 0, quantidade: 1, custoUnitario: 0,
    nfNumero: "", fornecedor: "", observacao: "",
  });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.produtoId || form.quantidade < 1) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  };

  const inp: React.CSSProperties = { width: "100%", background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 13px", fontSize: 13, color: C.text, outline: "none", fontFamily: "inherit", boxSizing: "border-box", transition: "border-color 0.15s" };
  const lbl: React.CSSProperties = { fontSize: 11, fontWeight: 700, color: C.sub, display: "block", marginBottom: 6, textTransform: "uppercase" as const, letterSpacing: "0.07em" };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.bg, borderRadius: 22, width: "100%", maxWidth: 480, boxShadow: "0 24px 64px rgba(15,23,42,0.22)", overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg,${C.blue},${C.blueM})`, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><ArrowUpCircle size={18} color="#fff" /></div>
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: "#fff", margin: "0 0 2px" }}>Registrar Entrada</h2>
              <p style={{ fontSize: 11, color: "#BAE6FD", margin: 0 }}>Nova entrada de nota fiscal</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 9, width: 32, height: 32, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={15} /></button>
        </div>
        <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={lbl}><Hash size={10} style={{ verticalAlign: "middle" }} /> ID Produto *</label>
              <input type="number" value={form.produtoId || ""} onChange={e => set("produtoId", parseInt(e.target.value) || 0)} placeholder="ID do produto" style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
            </div>
            <div>
              <label style={lbl}><Package size={10} style={{ verticalAlign: "middle" }} /> Quantidade *</label>
              <input type="number" min={1} value={form.quantidade} onChange={e => set("quantidade", parseInt(e.target.value) || 1)} style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={lbl}><DollarSign size={10} style={{ verticalAlign: "middle" }} /> Custo Unitário (R$)</label>
              <input type="number" min={0} step={0.01} value={form.custoUnitario || ""} onChange={e => set("custoUnitario", parseFloat(e.target.value) || 0)} placeholder="0,00" style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
            </div>
            <div>
              <label style={lbl}><FileText size={10} style={{ verticalAlign: "middle" }} /> Nº Nota Fiscal</label>
              <input value={form.nfNumero} onChange={e => set("nfNumero", e.target.value)} placeholder="Ex: NF-001234" style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
            </div>
          </div>
          <div>
            <label style={lbl}><Building2 size={10} style={{ verticalAlign: "middle" }} /> Fornecedor</label>
            <input value={form.fornecedor} onChange={e => set("fornecedor", e.target.value)} placeholder="Nome do fornecedor" style={inp} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
          </div>
          <div>
            <label style={lbl}><FileText size={10} style={{ verticalAlign: "middle" }} /> Observação</label>
            <textarea value={form.observacao} onChange={e => set("observacao", e.target.value)} placeholder="Observações da entrada…" style={{ ...inp, minHeight: 70, resize: "vertical", lineHeight: 1.7 }} />
          </div>
          {form.produtoId > 0 && form.quantidade > 0 && form.custoUnitario > 0 && (
            <div style={{ background: "#F0FDF4", border: "1px solid #A7F3D0", borderRadius: 10, padding: "12px 14px", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13, color: C.sub }}>Total da entrada</span>
              <span style={{ fontSize: 15, fontWeight: 800, color: C.success }}>{fmtBRL(form.quantidade * form.custoUnitario)}</span>
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, padding: "14px 24px", borderTop: `1px solid ${C.border}`, background: "#F8FAFC" }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.card, color: C.sub, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving} style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px", borderRadius: 10, border: "none", background: saving ? "#94A3B8" : `linear-gradient(135deg,${C.success},#059669)`, color: "#fff", fontSize: 13, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
            {saving ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Registrando…</> : <><ArrowUpCircle size={14} /> Registrar Entrada</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Painel de Alertas ────────────────────────────────────────────────────────
function PainelAlertas({ alertas, onClose }: { alertas: Alerta[]; onClose: () => void }) {
  const criticos = alertas.filter(a => a.status === "esgotado" || a.status === "critico");
  const baixos = alertas.filter(a => a.status === "baixo");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", backdropFilter: "blur(6px)", zIndex: 999, display: "flex", justifyContent: "flex-end" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ width: 380, background: C.card, height: "100%", overflowY: "auto", boxShadow: "-8px 0 40px rgba(15,23,42,0.16)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "22px 22px 16px", borderBottom: `1px solid ${C.border}`, background: `linear-gradient(135deg,#FEF2F2,#FFF7ED)` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center" }}><AlertTriangle size={18} color={C.danger} /></div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, color: C.text, margin: "0 0 2px" }}>Alertas de Estoque</h3>
                <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{alertas.length} item(s) com atenção</p>
              </div>
            </div>
            <button onClick={onClose} style={{ background: "#F1F5F9", border: "none", borderRadius: 9, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={15} color={C.sub} /></button>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "18px" }}>
          {criticos.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: C.danger, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.07em", display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.danger }} />Críticos ({criticos.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {criticos.map(a => (
                  <div key={a.id} style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 12, padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: C.text, margin: 0 }}>{a.nome}</p>
                      <span style={{ fontSize: 11, fontWeight: 700, color: C.danger, background: "#FEE2E2", borderRadius: 20, padding: "2px 8px" }}>{a.status === "esgotado" ? "Esgotado" : "Crítico"}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.sub }}>
                      <span>Atual: <strong style={{ color: C.danger }}>{a.estoque}</strong></span>
                      <span>Mínimo: <strong>{a.estoqueMin}</strong></span>
                    </div>
                    <div style={{ height: 4, borderRadius: 4, background: "#FECACA", marginTop: 8, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${Math.min((a.estoque / a.estoqueMin) * 100, 100)}%`, background: C.danger, borderRadius: 4 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {baixos.length > 0 && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#D97706", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.07em", display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#D97706" }} />Baixos ({baixos.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {baixos.map(a => (
                  <div key={a.id} style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 12, padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: C.text, margin: 0 }}>{a.nome}</p>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#D97706", background: "#FEF3C7", borderRadius: 20, padding: "2px 8px" }}>Baixo</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.sub }}>
                      <span>Atual: <strong style={{ color: "#D97706" }}>{a.estoque}</strong></span>
                      <span>Mínimo: <strong>{a.estoqueMin}</strong></span>
                    </div>
                    <div style={{ height: 4, borderRadius: 4, background: "#FDE68A", marginTop: 8, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${Math.min((a.estoque / a.estoqueMin) * 100, 100)}%`, background: "#D97706", borderRadius: 4 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {alertas.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: C.muted }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <p style={{ fontSize: 14, fontWeight: 600 }}>Nenhum alerta de estoque!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Estoque() {
  const { user } = useAuth();
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [alertas,  setAlertas]  = useState<Alerta[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [modal,    setModal]    = useState<"entrada" | "alertas" | null>(null);
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  // Normaliza resposta do backend → interface Entrada
  const mapEntrada = (e: any): Entrada => ({
    id:            e.id,
    produtoId:     e.itens?.[0]?.produtoId ?? e.produtoId ?? 0,
    nomeProduto:   e.itens?.[0]?.produto?.nome ?? e.nomeProduto ?? "—",
    codigoProduto: e.itens?.[0]?.produto?.codigo ?? e.codigoProduto ?? "—",
    quantidade:    e.itens?.[0]?.qty ?? e.itens?.[0]?.quantidade ?? e.quantidade ?? 0,
    custoUnitario: Number(e.itens?.[0]?.precoCusto ?? e.custoUnitario ?? 0),
    nfNumero:      e.nfNumero ?? e.nf_numero,
    fornecedor:    e.fornecedor?.nome ?? e.fornecedor,
    observacao:    e.observacao,
    criadoEm:      e.criadoEm ?? e.created_at ?? new Date().toISOString(),
    operador:      e.operador,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [e, a] = await Promise.all([estoqueAPI.listarEntradas(), estoqueAPI.alertas()]);
      setEntradas((e ?? []).map(mapEntrada));
      setAlertas(a ?? []);
    } catch { showToast("Erro ao carregar estoque.", false); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleEntrada = async (data: Partial<Entrada>) => {
    try {
      const payload = {
        nfNumero:    data.nfNumero,
        observacao:  data.observacao,
        itens: [{
          produtoId:  data.produtoId!,
          qty:        data.quantidade ?? 1,
          precoCusto: data.custoUnitario ?? 0,
        }],
      };
      const nova = await estoqueAPI.registrarEntrada(payload);
      setEntradas(e => [mapEntrada(nova), ...e]);
      showToast("Entrada registrada!");
      fetchData();
    } catch { showToast("Erro ao registrar entrada.", false); }
  };

  const filtered = useMemo(() =>
    entradas.filter(e => {
      const q = search.toLowerCase();
      return e.nomeProduto.toLowerCase().includes(q) || e.codigoProduto.toLowerCase().includes(q) || (e.nfNumero || "").includes(q);
    }),
    [entradas, search]
  );

  const criticos = alertas.filter(a => a.status === "esgotado" || a.status === "critico").length;
  const totalUnidades = entradas.reduce((s, e) => s + e.quantidade, 0);
  const totalValor = entradas.reduce((s, e) => s + e.quantidade * (e.custoUnitario || 0), 0);

  return (
    <div style={{ padding: "24px 28px", background: C.bg, minHeight: "100%" }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}} @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

      {modal === "entrada" && <ModalEntrada onClose={() => setModal(null)} onSave={handleEntrada} />}
      {modal === "alertas" && <PainelAlertas alertas={alertas} onClose={() => setModal(null)} />}
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}

      {/* Hero */}
      <div style={{ background: `linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`, borderRadius: 18, padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, gap: 16, flexWrap: "wrap" as const, boxShadow: `0 8px 32px ${C.blue}33`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -30, top: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" }} />
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "#fff", margin: "0 0 10px", letterSpacing: "-0.3px" }}>
            Controle de <span style={{ color: "#FDE68A" }}>Estoque</span>
          </h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
            <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(255,255,255,0.12)", padding: "4px 10px", borderRadius: 20, color: "#fff" }}>
              <Warehouse size={11} style={{ marginRight: 4 }} />{entradas.length} entradas
            </span>
            {criticos > 0 && (
              <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.4)", padding: "4px 10px", borderRadius: 20, color: "#FCA5A5" }}>
                ⚠️ {criticos} item(s) crítico(s)
              </span>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
          <button onClick={fetchData} style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.12)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.22)", borderRadius: 11, padding: "11px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}><RefreshCw size={14} /> Atualizar</button>
          {alertas.length > 0 && (
            <button onClick={() => setModal("alertas")} style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(239,68,68,0.15)", color: "#FCA5A5", border: "1.5px solid rgba(239,68,68,0.3)", borderRadius: 11, padding: "11px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              <AlertTriangle size={14} /> Alertas ({alertas.length})
            </button>
          )}
          <button onClick={() => setModal("entrada")} style={{ display: "flex", alignItems: "center", gap: 7, background: C.orange, color: "#fff", border: "none", borderRadius: 11, padding: "11px 20px", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", boxShadow: `0 4px 16px ${C.orange}55` }}><Plus size={15} /> Nova Entrada</button>
        </div>
      </div>

      {/* Alerta Banner */}
      {criticos > 0 && (
        <div onClick={() => setModal("alertas")} style={{ display: "flex", alignItems: "center", gap: 12, background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 12, padding: "12px 18px", marginBottom: 18, cursor: "pointer", transition: "all 0.15s" }} onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#FEE2E2")} onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "#FEF2F2")}>
          <AlertTriangle size={16} color={C.danger} />
          <span style={{ fontSize: 13, color: C.danger, fontWeight: 600, flex: 1 }}>{criticos} produto(s) com estoque crítico — clique para ver detalhes e repor</span>
          <ChevronRight size={14} color={C.danger} />
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginBottom: 22 }}>
        <KpiCard label="Total de Entradas"    value={String(entradas.length)}                        icon="📦" accent={C.blueM}   trend={3.2}  loading={loading} />
        <KpiCard label="Unidades Recebidas"   value={totalUnidades.toLocaleString()}                 icon="📊" accent={C.success} trend={7.8}  loading={loading} />
        <KpiCard label="Valor em Entradas"    value={`R$ ${(totalValor/1000).toFixed(1)}k`}          icon="💰" accent={C.orange}  trend={5.1}  loading={loading} />
        <KpiCard label="Itens com Alerta"     value={String(alertas.length)}                         icon="⚠️" accent={C.danger}  trend={criticos > 0 ? criticos : 0} loading={loading} />
      </div>

      {/* Tabela de Entradas */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 8px rgba(15,23,42,0.06)" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" as const }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <Search size={14} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por produto, código, NF…" style={{ width: "100%", background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 10, padding: "9px 14px 9px 36px", fontSize: 13, color: C.text, outline: "none", fontFamily: "inherit", boxSizing: "border-box" as const }} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} />
          </div>
          <button onClick={() => setModal("alertas")} style={{ display: "flex", alignItems: "center", gap: 6, background: alertas.length > 0 ? "#FEF2F2" : "#F8FAFC", border: `1px solid ${alertas.length > 0 ? "#FECACA" : C.border}`, borderRadius: 10, padding: "9px 14px", cursor: "pointer", fontSize: 12, color: alertas.length > 0 ? C.danger : C.sub, fontFamily: "inherit", fontWeight: 600 }}>
            <AlertTriangle size={12} /> {alertas.length} Alertas
          </button>
          <span style={{ fontSize: 12, color: C.muted, marginLeft: "auto" }}><strong style={{ color: C.text }}>{filtered.length}</strong> entrada(s)</span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Produto", "Código", "Quantidade", "Custo Unit.", "Total", "NF", "Fornecedor", "Data"].map(h => (
                  <th key={h} style={{ padding: "11px 14px", textAlign: "left" as const, fontSize: 11, fontWeight: 700, color: C.sub, letterSpacing: "0.07em", whiteSpace: "nowrap" as const, borderBottom: `1px solid ${C.border}` }}>{h}</th>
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
                  <div style={{ fontSize: 36, marginBottom: 8 }}>📦</div>
                  <p style={{ fontWeight: 600, margin: "0 0 4px" }}>Nenhuma entrada encontrada</p>
                  <p style={{ fontSize: 12 }}>Registre a primeira entrada de produtos</p>
                </td></tr>
              ) : filtered.map((e, i) => (
                <tr key={e.id} style={{ borderBottom: `1px solid ${C.bg}`, background: i % 2 === 0 ? C.card : "#FAFBFF", transition: "background 0.12s" }} onMouseEnter={ev => ((ev.currentTarget as HTMLElement).style.background = "#F0F7FF")} onMouseLeave={ev => ((ev.currentTarget as HTMLElement).style.background = i % 2 === 0 ? C.card : "#FAFBFF")}>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Package size={14} color={C.blueM} /></div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{e.nomeProduto}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px" }}><code style={{ fontSize: 11, color: C.blueM, background: "#EFF6FF", borderRadius: 5, padding: "2px 7px", fontWeight: 700 }}>{e.codigoProduto}</code></td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <ArrowUpCircle size={13} color={C.success} />
                      <span style={{ fontSize: 14, fontWeight: 800, color: C.success }}>+{e.quantidade}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: C.text }}>{e.custoUnitario ? fmtBRL(e.custoUnitario) : "—"}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 700, color: C.success }}>{e.custoUnitario ? fmtBRL(e.quantidade * e.custoUnitario) : "—"}</td>
                  <td style={{ padding: "12px 14px" }}>
                    {e.nfNumero ? <span style={{ fontSize: 11, background: "#F1F5F9", color: C.sub, borderRadius: 20, padding: "3px 9px" }}>{e.nfNumero}</span> : <span style={{ color: C.muted, fontSize: 12 }}>—</span>}
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: C.sub }}>{e.fornecedor || "—"}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: C.muted }}><Clock size={11} />{fmtDate(e.criadoEm)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: "13px 20px", borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F8FAFC" }}>
          <span style={{ fontSize: 12, color: C.sub }}>Exibindo <strong style={{ color: C.text }}>{filtered.length}</strong> de <strong style={{ color: C.text }}>{entradas.length}</strong> entradas</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted }}><div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ADE80" }} />Dados do banco real</div>
        </div>
      </div>
    </div>
  );
}