// src/pages/func/Scanner.tsx — CONECTADO AO BACKEND REAL
import { useState, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { produtosAPI, estoqueAPI } from "@/services/api";
import {
  Search, ShoppingCart, Package, Plus, Minus, Trash2,
  CheckCircle2, AlertTriangle, X, Loader2, ArrowUpCircle,
  RefreshCw, Barcode, Zap, DollarSign, CreditCard,
} from "lucide-react";

const C = {
  bg: "#B8C4D4", card: "#ffffff", border: "#E8EDF4",
  blue: "#1B3A8A", blueM: "#2563EB", orange: "#F5A623",
  text: "#0F172A", sub: "#64748B", muted: "#94A3B8",
  success: "#10B981", danger: "#EF4444",
};

interface Produto { id: number; codigo: string; nome: string; preco: number; precoCusto: number; estoque: number; estoqueMin: number; categoria: string; unidade: string; emoji: string; marca?: string; }
interface ItemCarrinho { produto: Produto; quantidade: number; }
type Modo = "pdv" | "entrada";
type Pagamento = "Dinheiro" | "PIX" | "Crédito" | "Débito";

const fmtBRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, display: "flex", alignItems: "center", gap: 10, padding: "13px 18px", borderRadius: 14, background: "#fff", border: `1px solid ${C.border}`, borderLeft: `4px solid ${ok ? C.success : C.danger}`, boxShadow: "0 8px 32px rgba(15,23,42,0.14)", fontSize: 13, fontWeight: 600, color: C.text }}>
    {ok ? <CheckCircle2 size={15} color={C.success} /> : <AlertTriangle size={15} color={C.danger} />} {msg}
  </div>;
}

function ProdutoCard({ produto, onAdd }: { produto: Produto; onAdd: () => void }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 2px 12px rgba(15,23,42,0.08)" }}>
      <div style={{ width: 48, height: 48, borderRadius: 13, background: `${C.blueM}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Package size={22} color={C.blueM} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>{produto.nome}</p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" as const }}>
          <code style={{ fontSize: 11, color: C.blueM, background: "#EFF6FF", borderRadius: 5, padding: "1px 6px", fontWeight: 700 }}>{produto.codigo}</code>
          <span style={{ fontSize: 11, color: C.muted }}>{produto.categoria}</span>
          <span style={{ fontSize: 11, color: produto.estoque > 0 ? C.success : C.danger, fontWeight: 600 }}>
            {produto.estoque > 0 ? `${produto.estoque} em estoque` : "Esgotado"}
          </span>
        </div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <p style={{ fontSize: 16, fontWeight: 900, color: C.success, margin: "0 0 6px" }}>{fmtBRL(produto.preco)}</p>
        <button onClick={onAdd} style={{ display: "flex", alignItems: "center", gap: 5, background: `linear-gradient(135deg,${C.blue},${C.blueM})`, border: "none", borderRadius: 9, padding: "7px 14px", cursor: "pointer", color: "#fff", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
          <Plus size={13} /> Adicionar
        </button>
      </div>
    </div>
  );
}

export default function Scanner() {
  const { user } = useAuth();
  const [modo,       setModo]       = useState<Modo>("pdv");
  const [codigo,     setCodigo]     = useState("");
  const [buscando,   setBuscando]   = useState(false);
  const [prodAtual,  setProdAtual]  = useState<Produto | null>(null);
  const [erro,       setErro]       = useState("");
  const [carrinho,   setCarrinho]   = useState<ItemCarrinho[]>([]);
  const [pagamento,  setPagamento]  = useState<Pagamento>("PIX");
  const [finalizando,setFinalizando]= useState(false);
  const [toast,      setToast]      = useState<{ msg: string; ok: boolean } | null>(null);
  const [qtdEntrada, setQtdEntrada] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  // ── Buscar produto pela API ──────────────────────────────────────────────
  const buscarProduto = useCallback(async (cod: string) => {
    if (!cod.trim()) return;
    setBuscando(true);
    setErro("");
    setProdAtual(null);
    try {
      const raw = await produtosAPI.buscarPorCodigo(cod.trim());
      // Normaliza campos do backend → interface Produto
      const produto: Produto = {
        id:        raw.id,
        codigo:    raw.codigo    ?? raw.code    ?? cod,
        nome:      raw.nome      ?? raw.name    ?? "",
        preco:     Number(raw.preco ?? raw.price ?? 0),
        precoCusto:Number(raw.precoCusto ?? raw.cost ?? 0),
        estoque:   raw.estoque   ?? raw.stock   ?? 0,
        estoqueMin:raw.estoqueMin ?? raw.minStock ?? 0,
        categoria: raw.categoria ?? raw.category ?? "",
        unidade:   raw.unidade   ?? raw.unit    ?? "un",
        emoji:     raw.emoji     ?? "📦",
      };
      setProdAtual(produto);
    } catch {
      setErro(`Produto "${cod}" não encontrado no sistema.`);
    } finally {
      setBuscando(false);
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") buscarProduto(codigo);
  };

  const addCarrinho = (p: Produto) => {
    setCarrinho(prev => {
      const ex = prev.find(i => i.produto.id === p.id);
      if (ex) return prev.map(i => i.produto.id === p.id ? { ...i, quantidade: i.quantidade + 1 } : i);
      return [...prev, { produto: p, quantidade: 1 }];
    });
    setCodigo("");
    setProdAtual(null);
    inputRef.current?.focus();
    showToast(`${p.nome} adicionado!`);
  };

  const removeCarrinho = (id: number) => setCarrinho(p => p.filter(i => i.produto.id !== id));
  const setQtdItem = (id: number, q: number) => {
    if (q < 1) { removeCarrinho(id); return; }
    setCarrinho(p => p.map(i => i.produto.id === id ? { ...i, quantidade: q } : i));
  };

  const total = carrinho.reduce((s, i) => s + i.produto.preco * i.quantidade, 0);

  // ── Finalizar venda ──────────────────────────────────────────────────────
  const finalizarVenda = async () => {
    if (carrinho.length === 0) return;
    setFinalizando(true);
    
    try {
      const itensPayload = carrinho.map(i => ({ produtoId: i.produto.id, qty: i.quantidade, desconto: 0 }));
      await (await import("@/services/api")).vendasAPI.criar({ itens: itensPayload, pagamento, status: "CONCLUIDA", desconto: 0, troco: 0 });
      setCarrinho([]);
      showToast(`Venda de ${fmtBRL(total)} finalizada!`);
    } catch { showToast("Erro ao finalizar venda.", false); }
    finally { setFinalizando(false); }
  };

  // ── Registrar entrada de estoque ─────────────────────────────────────────
  const registrarEntrada = async () => {
    if (!prodAtual) return;
    setFinalizando(true);
    
    try {
      await estoqueAPI.registrarEntrada({ itens: [{ produtoId: prodAtual.id, qty: qtdEntrada, precoCusto: prodAtual.precoCusto || 0 }] });
      showToast(`+${qtdEntrada} unidades de ${prodAtual.nome} adicionadas!`);
      setCodigo("");
      setProdAtual(null);
      setQtdEntrada(1);
    } catch { showToast("Erro ao registrar entrada.", false); }
    finally { setFinalizando(false); }
  };

  const inp: React.CSSProperties = { width: "100%", background: "#F8FAFC", border: `1.5px solid ${C.border}`, borderRadius: 12, padding: "12px 16px", fontSize: 14, color: C.text, outline: "none", fontFamily: "inherit", boxSizing: "border-box", letterSpacing: "0.04em", transition: "border-color 0.15s" };

  return (
    <div style={{ padding: "24px 28px", background: C.bg, minHeight: "100%" }}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}

      {/* Hero */}
      <div style={{ background: `linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`, borderRadius: 18, padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, gap: 16, flexWrap: "wrap" as const, boxShadow: `0 8px 32px ${C.blue}33`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -30, top: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" }} />
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "#fff", margin: "0 0 10px" }}>
            Scanner de <span style={{ color: "#FDE68A" }}>Produtos</span>
          </h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
            <span style={{ fontSize: 12, fontWeight: 600, background: "rgba(255,255,255,0.12)", padding: "4px 10px", borderRadius: 20, color: "#fff" }}>
              <Zap size={11} style={{ marginRight: 4 }} />Leitura por código
            </span>
          </div>
        </div>
        <div style={{ display: "flex", background: "rgba(255,255,255,0.10)", border: "1.5px solid rgba(255,255,255,0.20)", borderRadius: 12, overflow: "hidden" }}>
          {(["pdv", "entrada"] as Modo[]).map(m => (
            <button key={m} onClick={() => { setModo(m); setCodigo(""); setProdAtual(null); setErro(""); }} style={{ display: "flex", alignItems: "center", gap: 7, padding: "11px 22px", border: "none", cursor: "pointer", background: modo === m ? "rgba(255,255,255,0.22)" : "transparent", color: "#fff", fontSize: 13, fontWeight: modo === m ? 800 : 500, fontFamily: "inherit", transition: "all 0.15s" }}>
              {m === "pdv" ? <><ShoppingCart size={15} /> PDV</> : <><ArrowUpCircle size={15} /> Entrada</>}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: modo === "pdv" ? "1fr 360px" : "1fr", gap: 18 }}>
        {/* Coluna principal */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Leitor */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "24px", boxShadow: "0 1px 8px rgba(15,23,42,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${C.blueM}12`, display: "flex", alignItems: "center", justifyContent: "center" }}><Barcode size={18} color={C.blueM} /></div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Leitor de Código</p>
                <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>{modo === "pdv" ? "Modo PDV — venda direta" : "Modo Entrada — reposição de estoque"}</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ position: "relative", flex: 1 }}>
                <Barcode size={16} color={C.muted} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input ref={inputRef} value={codigo} onChange={e => setCodigo(e.target.value)} onKeyDown={handleKeyDown} placeholder="Digite ou escaneie o código…" style={{ ...inp, paddingLeft: 44 }} onFocus={e => (e.target.style.borderColor = C.blueM)} onBlur={e => (e.target.style.borderColor = C.border)} autoFocus />
              </div>
              <button onClick={() => buscarProduto(codigo)} disabled={buscando || !codigo.trim()} style={{ display: "flex", alignItems: "center", gap: 8, background: buscando ? "#94A3B8" : `linear-gradient(135deg,${C.blue},${C.blueM})`, border: "none", borderRadius: 12, padding: "12px 22px", cursor: buscando || !codigo.trim() ? "not-allowed" : "pointer", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", whiteSpace: "nowrap" as const }}>
                {buscando ? <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> : <Search size={15} />}
                {buscando ? "Buscando…" : "Buscar"}
              </button>
            </div>
            <p style={{ fontSize: 12, color: C.muted, marginTop: 10, display: "flex", alignItems: "center", gap: 5 }}>
              <Zap size={11} color={C.orange} /> Pressione <kbd style={{ background: "#F1F5F9", border: `1px solid ${C.border}`, borderRadius: 4, padding: "1px 5px", fontSize: 11, fontFamily: "monospace" }}>Enter</kbd> para buscar rapidamente
            </p>
          </div>

          {/* Resultado */}
          {buscando && (
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "24px", textAlign: "center" as const }}>
              <Loader2 size={32} color={C.blueM} style={{ animation: "spin 1s linear infinite" }} />
              <p style={{ fontSize: 14, color: C.sub, marginTop: 10 }}>Buscando produto no banco de dados…</p>
            </div>
          )}

          {!buscando && erro && (
            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 12 }}>
              <AlertTriangle size={20} color={C.danger} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: C.danger, margin: "0 0 2px" }}>Produto não encontrado</p>
                <p style={{ fontSize: 13, color: "#EF4444AA", margin: 0 }}>{erro}</p>
              </div>
              <button onClick={() => { setErro(""); setCodigo(""); inputRef.current?.focus(); }} style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", color: C.danger }}><X size={18} /></button>
            </div>
          )}

          {!buscando && prodAtual && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: C.muted, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.07em" }}>Produto encontrado</p>
              <ProdutoCard
                produto={prodAtual}
                onAdd={() => {
                  if (modo === "pdv") addCarrinho(prodAtual);
                }}
              />
              {modo === "entrada" && (
                <div style={{ marginTop: 12, background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 20px" }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: C.text, margin: "0 0 14px" }}>Quantidade a Adicionar ao Estoque</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <button onClick={() => setQtdEntrada(q => Math.max(1, q - 1))} style={{ width: 40, height: 40, borderRadius: 10, border: `1.5px solid ${C.border}`, background: "#F8FAFC", cursor: "pointer", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}><Minus size={16} /></button>
                    <input type="number" min={1} value={qtdEntrada} onChange={e => setQtdEntrada(Math.max(1, parseInt(e.target.value) || 1))} style={{ ...inp, width: 80, textAlign: "center" as const, fontWeight: 800, fontSize: 18 }} />
                    <button onClick={() => setQtdEntrada(q => q + 1)} style={{ width: 40, height: 40, borderRadius: 10, border: `1.5px solid ${C.border}`, background: "#F8FAFC", cursor: "pointer", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}><Plus size={16} /></button>
                    <span style={{ fontSize: 13, color: C.muted }}>unidades</span>
                    <button onClick={registrarEntrada} disabled={finalizando} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, background: finalizando ? "#94A3B8" : `linear-gradient(135deg,${C.success},#059669)`, border: "none", borderRadius: 11, padding: "12px 22px", cursor: finalizando ? "not-allowed" : "pointer", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                      {finalizando ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <ArrowUpCircle size={14} />}
                      {finalizando ? "Registrando…" : "Confirmar Entrada"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Instruções */}
          {!prodAtual && !buscando && !erro && (
            <div style={{ background: C.card, border: `1.5px dashed ${C.border}`, borderRadius: 16, padding: "40px 24px", textAlign: "center" as const }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: `${C.blueM}10`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <Barcode size={32} color={C.blueM} />
              </div>
              <p style={{ fontSize: 16, fontWeight: 700, color: C.text, margin: "0 0 8px" }}>
                {modo === "pdv" ? "Pronto para venda" : "Pronto para entrada"}
              </p>
              <p style={{ fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.6 }}>
                {modo === "pdv"
                  ? "Escaneie ou digite o código do produto para adicioná-lo ao carrinho"
                  : "Escaneie ou digite o código do produto para registrar entrada no estoque"
                }
              </p>
            </div>
          )}
        </div>

        {/* Carrinho PDV */}
        {modo === "pdv" && (
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, boxShadow: "0 1px 8px rgba(15,23,42,0.06)", display: "flex", flexDirection: "column", maxHeight: "calc(100vh - 200px)", overflow: "hidden" }}>
            <div style={{ padding: "18px 18px 14px", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: `${C.orange}12`, display: "flex", alignItems: "center", justifyContent: "center" }}><ShoppingCart size={16} color={C.orange} /></div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>Carrinho</p>
                    <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{carrinho.length} item(s)</p>
                  </div>
                </div>
                {carrinho.length > 0 && (
                  <button onClick={() => setCarrinho([])} style={{ display: "flex", alignItems: "center", gap: 5, background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 9, padding: "5px 10px", cursor: "pointer", fontSize: 11, color: C.danger, fontFamily: "inherit" }}>
                    <Trash2 size={11} /> Limpar
                  </button>
                )}
              </div>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "14px" }}>
              {carrinho.length === 0 ? (
                <div style={{ textAlign: "center", padding: "48px 0", color: C.muted }}>
                  <div style={{ fontSize: 40, marginBottom: 8 }}>🛒</div>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>Carrinho vazio</p>
                  <p style={{ fontSize: 12 }}>Adicione produtos acima</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {carrinho.map(item => (
                    <div key={item.produto.id} style={{ background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 12, padding: "11px 14px" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>{item.produto.nome}</p>
                          <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{fmtBRL(item.produto.preco)} × {item.quantidade}</p>
                        </div>
                        <button onClick={() => removeCarrinho(item.produto.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: C.muted, padding: 2, display: "flex", alignItems: "center" }}><X size={13} /></button>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button onClick={() => setQtdItem(item.produto.id, item.quantidade - 1)} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${C.border}`, background: C.card, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Minus size={12} /></button>
                          <span style={{ fontSize: 14, fontWeight: 700, minWidth: 18, textAlign: "center" as const }}>{item.quantidade}</span>
                          <button onClick={() => setQtdItem(item.produto.id, item.quantidade + 1)} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${C.border}`, background: C.card, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Plus size={12} /></button>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 800, color: C.success }}>{fmtBRL(item.produto.preco * item.quantidade)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {carrinho.length > 0 && (
              <div style={{ padding: "16px 18px", borderTop: `1px solid ${C.border}`, background: "#F8FAFC" }}>
                <div style={{ marginBottom: 12 }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: C.muted, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.07em" }}>Pagamento</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    {(["PIX", "Dinheiro", "Crédito", "Débito"] as Pagamento[]).map(m => (
                      <button key={m} onClick={() => setPagamento(m)} style={{ padding: "8px", borderRadius: 9, border: `1.5px solid ${pagamento === m ? C.blueM : C.border}`, background: pagamento === m ? "#EFF6FF" : C.card, color: pagamento === m ? C.blueM : C.sub, fontSize: 12, fontWeight: pagamento === m ? 700 : 500, cursor: "pointer", fontFamily: "inherit" }}>
                        {m === "PIX" ? "💚 PIX" : m === "Dinheiro" ? "💵" : m === "Crédito" ? "💳 Crédito" : "🏦 Débito"}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: C.sub }}>Total</span>
                  <span style={{ fontSize: 24, fontWeight: 900, color: C.success }}>{fmtBRL(total)}</span>
                </div>
                <button onClick={finalizarVenda} disabled={finalizando} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, background: finalizando ? "#94A3B8" : `linear-gradient(135deg,${C.success},#059669)`, border: "none", borderRadius: 12, padding: "14px", cursor: finalizando ? "not-allowed" : "pointer", color: "#fff", fontSize: 14, fontWeight: 800, fontFamily: "inherit", boxShadow: `0 4px 16px ${C.success}44` }}>
                  {finalizando ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <CheckCircle2 size={16} />}
                  {finalizando ? "Finalizando…" : `Finalizar • ${fmtBRL(total)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}