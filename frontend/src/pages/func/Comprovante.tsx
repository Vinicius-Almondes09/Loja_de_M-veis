// src/pages/func/Comprovante.tsx — CONECTADO AO BACKEND REAL
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { vendasAPI } from "@/services/api";
import {
  Printer, Download, Share2, ArrowLeft, CheckCircle2,
  Phone, Clock, Package, DollarSign, FileText, CreditCard,
  AlertTriangle, Loader2, RefreshCw, ShoppingCart,
  Building2, Wifi,
} from "lucide-react";

const C = {
  bg: "#B8C4D4", card: "#ffffff", border: "#E8EDF4",
  blue: "#1B3A8A", blueM: "#2563EB", orange: "#F5A623",
  text: "#0F172A", sub: "#64748B", muted: "#94A3B8",
  success: "#10B981", danger: "#EF4444",
};

type DocType = "comprovante" | "nfe" | "orcamento";

interface ItemVenda { nome: string; preco: number; quantidade: number; codigo: string; }
interface Venda {
  id: number; codigo: string; cliente: string;
  itens: ItemVenda[]; total: number; pagamento: string;
  status: string; desconto: number; observacao: string;
  criadoEm: string;
}

const fmtBRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDate = (s: string) => new Date(s).toLocaleString("pt-BR", { dateStyle: "full", timeStyle: "short" });

const DOC_CFG: Record<DocType, { label: string; emoji: string; color: string; bg: string }> = {
  comprovante: { label: "Comprovante de Venda",  emoji: "🧾", color: C.success, bg: "#F0FDF4" },
  nfe:         { label: "Nota Fiscal Eletrônica", emoji: "📄", color: C.blueM,   bg: "#EFF6FF" },
  orcamento:   { label: "Orçamento",              emoji: "📋", color: "#D97706",  bg: "#FFFBEB" },
};

function Skeleton({ w = "100%", h = 16, r = 6 }: { w?: string | number; h?: number; r?: number }) {
  return <div style={{ width: w, height: h, borderRadius: r, background: "linear-gradient(90deg,#E2E8F0 25%,#F1F5F9 50%,#E2E8F0 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />;
}

export default function Comprovante() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const printRef = useRef<HTMLDivElement>(null);

  const [venda,       setVenda]       = useState<Venda | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [erro,        setErro]        = useState("");
  const [docType,     setDocType]     = useState<DocType>("comprovante");
  const [converting,  setConverting]  = useState(false);
  const [converted,   setConverted]   = useState(false);

  const mapVenda = (raw: any): Venda => {
    const statusMap: Record<string, string> = {
      CONCLUIDA: "Concluída", CANCELADA: "Cancelada",
      ORCAMENTO: "Orçamento", PENDENTE: "Pendente",
    };
    return {
      ...raw,
      codigo:   raw.numero    ?? raw.codigo    ?? "",
      cliente:  typeof raw.cliente === "object" ? raw.cliente?.nome : (raw.cliente ?? ""),
      total:    Number(raw.total    ?? 0),
      desconto: Number(raw.desconto ?? 0),
      status:   statusMap[raw.status] ?? raw.status ?? "Concluída",
      itens: (raw.itens ?? []).map((i: any) => ({
        nome:       i.produto?.nome ?? i.nome ?? "",
        codigo:     i.produto?.codigo ?? i.codigo ?? "",
        preco:      Number(i.precoUnit ?? i.preco ?? 0),
        quantidade: i.qty ?? i.quantidade ?? 1,
      })),
    };
  };

  // ── Buscar venda da API ──────────────────────────────────────────────────
  const fetchVenda = useCallback(async () => {
    if (!id) { setErro("ID da venda não informado."); setLoading(false); return; }
    setLoading(true);
    setErro("");
    try {
      const data = await vendasAPI.buscarPorId(parseInt(id));
      const venda = mapVenda(data);
      setVenda(venda);
      if (venda.status === "Orçamento") setDocType("orcamento");
    } catch {
      setErro("Venda não encontrada ou erro ao carregar.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchVenda(); }, [fetchVenda]);

  // ── Imprimir ─────────────────────────────────────────────────────────────
  const handlePrint = () => window.print();

  // ── Compartilhar WhatsApp ─────────────────────────────────────────────────
  const handleWhatsApp = () => {
    if (!venda) return;
    const itens = venda.itens.map(i => `  • ${i.nome} (${i.quantidade}×) — ${fmtBRL(i.preco * i.quantidade)}`).join("\n");
    const msg = `*${DOC_CFG[docType].label}*\n*Casa das Antenas Móveis*\n\nCódigo: ${venda.codigo}\nCliente: ${venda.cliente || "Não informado"}\nPagamento: ${venda.pagamento}\nData: ${fmtDate(venda.criadoEm)}\n\n*Itens:*\n${itens}\n\n*Total: ${fmtBRL(venda.total)}*`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  // ── Converter orçamento em venda ─────────────────────────────────────────
  const handleConverter = async () => {
    if (!venda) return;
    if (!confirm("Confirma converter este orçamento em venda?")) return;
    setConverting(true);
    
    try {
      const atualizada = await vendasAPI.converterOrcamento(venda.id);
      setVenda(mapVenda(atualizada));
      setConverted(true);
      setDocType("comprovante");
    } catch {
      alert("Erro ao converter orçamento.");
    } finally {
      setConverting(false);
    }
  };

  if (loading) return (
    <div style={{ padding: "24px 28px", background: C.bg, minHeight: "100%" }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ background: C.card, borderRadius: 20, padding: "32px", maxWidth: 680, margin: "0 auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Skeleton h={40} w={200} />
          <Skeleton h={60} />
          <Skeleton h={20} w="60%" />
          <Skeleton h={20} w="40%" />
          <Skeleton h={120} />
          <Skeleton h={48} />
        </div>
      </div>
    </div>
  );

  if (erro) return (
    <div style={{ padding: "24px 28px", background: C.bg, minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: C.card, borderRadius: 20, padding: "40px 32px", textAlign: "center", maxWidth: 400 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}><AlertTriangle size={28} color={C.danger} /></div>
        <p style={{ fontSize: 18, fontWeight: 800, color: C.text, margin: "0 0 8px" }}>Venda não encontrada</p>
        <p style={{ fontSize: 14, color: C.muted, margin: "0 0 24px" }}>{erro}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={fetchVenda} style={{ display: "flex", alignItems: "center", gap: 7, background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 11, padding: "11px 20px", cursor: "pointer", fontSize: 13, color: C.blueM, fontWeight: 700, fontFamily: "inherit" }}><RefreshCw size={14} /> Tentar novamente</button>
          <button onClick={() => navigate("/vendas")} style={{ display: "flex", alignItems: "center", gap: 7, background: `linear-gradient(135deg,${C.blue},${C.blueM})`, border: "none", borderRadius: 11, padding: "11px 20px", cursor: "pointer", fontSize: 13, color: "#fff", fontWeight: 700, fontFamily: "inherit" }}><ArrowLeft size={14} /> Voltar</button>
        </div>
      </div>
    </div>
  );

  if (!venda) return null;

  const cfg = DOC_CFG[docType];
  const subtotal = venda.itens.reduce((s, i) => s + i.preco * i.quantidade, 0);

  return (
    <div style={{ padding: "24px 28px", background: C.bg, minHeight: "100%" }}>
      <style>{`
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @media print {
          body * { visibility: hidden !important; }
          #print-area, #print-area * { visibility: visible !important; }
          #print-area { position: fixed; inset: 0; background: white; padding: 24px; }
        }
      `}</style>

      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, gap: 12, flexWrap: "wrap" as const }}>
        <button onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: 7, background: C.card, border: `1px solid ${C.border}`, borderRadius: 11, padding: "10px 18px", cursor: "pointer", fontSize: 13, color: C.sub, fontWeight: 600, fontFamily: "inherit" }}><ArrowLeft size={14} /> Voltar</button>

        {/* Tipo de documento */}
        <div style={{ display: "flex", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          {(Object.keys(DOC_CFG) as DocType[]).map((k, i, arr) => {
            const d = DOC_CFG[k];
            return <button key={k} onClick={() => setDocType(k)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", border: "none", cursor: "pointer", background: docType === k ? d.bg : "transparent", color: docType === k ? d.color : C.sub, fontSize: 12, fontWeight: docType === k ? 700 : 500, fontFamily: "inherit", borderRight: i < arr.length - 1 ? `1px solid ${C.border}` : "none", transition: "all 0.15s" }}>
              <span>{d.emoji}</span>{d.label.split(" ")[0]}
            </button>;
          })}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" as const }}>
          {venda.status === "Orçamento" && !converted && (
            <button onClick={handleConverter} disabled={converting} style={{ display: "flex", alignItems: "center", gap: 7, background: converting ? "#94A3B8" : `linear-gradient(135deg,${C.success},#059669)`, border: "none", borderRadius: 11, padding: "10px 18px", cursor: converting ? "not-allowed" : "pointer", fontSize: 13, color: "#fff", fontWeight: 700, fontFamily: "inherit" }}>
              {converting ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <CheckCircle2 size={13} />}
              {converting ? "Convertendo…" : "Converter em Venda"}
            </button>
          )}
          <button onClick={handleWhatsApp} style={{ display: "flex", alignItems: "center", gap: 7, background: "#25D366", border: "none", borderRadius: 11, padding: "10px 18px", cursor: "pointer", fontSize: 13, color: "#fff", fontWeight: 700, fontFamily: "inherit" }}><Share2 size={13} /> WhatsApp</button>
          <button onClick={handlePrint} style={{ display: "flex", alignItems: "center", gap: 7, background: `linear-gradient(135deg,${C.blue},${C.blueM})`, border: "none", borderRadius: 11, padding: "10px 18px", cursor: "pointer", fontSize: 13, color: "#fff", fontWeight: 700, fontFamily: "inherit" }}><Printer size={13} /> Imprimir</button>
        </div>
      </div>

      {converted && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F0FDF4", border: "1px solid #A7F3D0", borderRadius: 12, padding: "12px 18px", marginBottom: 16 }}>
          <CheckCircle2 size={16} color={C.success} />
          <span style={{ fontSize: 13, color: C.success, fontWeight: 600 }}>Orçamento convertido em venda com sucesso!</span>
        </div>
      )}

      {/* Documento */}
      <div id="print-area" ref={printRef} style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ background: C.card, borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 32px rgba(15,23,42,0.12)", border: `2px solid ${cfg.color}22` }}>

          {/* Header */}
          <div style={{ background: `linear-gradient(135deg,${C.blue},${C.blueM})`, padding: "28px 32px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: -20, top: -20, width: 140, height: 140, borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 13, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>📡</div>
                  <div>
                    <p style={{ fontSize: 17, fontWeight: 900, color: "#fff", margin: 0, letterSpacing: "-0.3px" }}>Casa das Antenas Móveis</p>
                    <p style={{ fontSize: 11, color: "#BAE6FD", margin: 0 }}>Antenas, Receptores & Acessórios</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap" as const }}>
                  {[
                    { icon: <Phone size={11} />, text: "(86) 9 9999-0000" },
                    { icon: <Wifi size={11} />, text: "casadasantenas.com.br" },
                    { icon: <Building2 size={11} />, text: "CNPJ: 00.000.000/0001-00" },
                  ].map((row, i) => (
                    <span key={i} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#BAE6FD" }}>{row.icon}{row.text}</span>
                  ))}
                </div>
              </div>
              <div style={{ textAlign: "right" as const, flexShrink: 0 }}>
                <div style={{ background: cfg.bg, borderRadius: 12, padding: "10px 14px", border: `1.5px solid ${cfg.color}40` }}>
                  <p style={{ fontSize: 20, margin: "0 0 2px", lineHeight: 1 }}>{cfg.emoji}</p>
                  <p style={{ fontSize: 12, fontWeight: 800, color: cfg.color, margin: 0 }}>{cfg.label}</p>
                  <p style={{ fontSize: 10, color: C.muted, margin: "3px 0 0" }}>#{venda.codigo}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Info venda */}
          <div style={{ padding: "22px 28px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 22 }}>
              {[
                { icon: <ShoppingCart size={14} color={C.blueM} />, label: "Código", value: venda.codigo },
                { icon: <Clock size={14} color={C.blueM} />,         label: "Data/Hora", value: fmtDate(venda.criadoEm) },
                { icon: <Package size={14} color={C.blueM} />,       label: "Cliente", value: venda.cliente || "Não informado" },
                { icon: <CreditCard size={14} color={C.blueM} />,    label: "Pagamento", value: venda.pagamento },
                { icon: <FileText size={14} color={cfg.color} />,    label: "Status", value: venda.status, highlight: true },
                { icon: <DollarSign size={14} color={C.success} />,  label: "Desconto", value: fmtBRL(venda.desconto || 0) },
              ].map((row, i) => (
                <div key={i} style={{ background: "#F8FAFC", borderRadius: 12, padding: "12px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{row.icon}</div>
                  <div>
                    <p style={{ fontSize: 10, fontWeight: 600, color: C.muted, margin: "0 0 2px", textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>{row.label}</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: (row as any).highlight ? cfg.color : C.text, margin: 0 }}>{row.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Itens */}
            <div style={{ borderRadius: 14, overflow: "hidden", border: `1px solid ${C.border}`, marginBottom: 20 }}>
              <div style={{ background: "#F8FAFC", padding: "10px 16px", borderBottom: `1px solid ${C.border}` }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: C.sub, margin: 0, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>Itens da Venda</p>
              </div>
              {venda.itens.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: i < venda.itens.length - 1 ? `1px solid ${C.bg}` : "none", background: i % 2 === 0 ? C.card : "#FAFBFF" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Package size={15} color={C.blueM} /></div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 1px" }}>{item.nome}</p>
                      <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{fmtBRL(item.preco)} × {item.quantidade}</p>
                    </div>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 800, color: C.success }}>{fmtBRL(item.preco * item.quantidade)}</span>
                </div>
              ))}
            </div>

            {/* Totais */}
            <div style={{ background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, color: C.sub }}>Subtotal</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{fmtBRL(subtotal)}</span>
              </div>
              {(venda.desconto || 0) > 0 && (
                <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, color: C.sub }}>Desconto</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.danger }}>− {fmtBRL(venda.desconto)}</span>
                </div>
              )}
              <div style={{ padding: "16px", background: `linear-gradient(135deg,${C.success}08,${C.success}14)`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: C.text }}>TOTAL</span>
                <span style={{ fontSize: 28, fontWeight: 900, color: C.success }}>{fmtBRL(venda.total)}</span>
              </div>
            </div>

            {venda.observacao && (
              <div style={{ marginTop: 16, background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 12, padding: "13px 16px" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#D97706", margin: "0 0 4px", textTransform: "uppercase" as const }}>Observação</p>
                <p style={{ fontSize: 13, color: C.sub, margin: 0 }}>{venda.observacao}</p>
              </div>
            )}

            {/* Rodapé */}
            <div style={{ marginTop: 24, paddingTop: 18, borderTop: `1px solid ${C.border}`, textAlign: "center" as const }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>Obrigado pela preferência! 🙏</p>
              <p style={{ fontSize: 12, color: C.muted, margin: "0 0 2px" }}>Casa das Antenas Móveis — Qualidade e Confiança</p>
              <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>Este documento foi gerado eletronicamente em {new Date().toLocaleString("pt-BR")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}