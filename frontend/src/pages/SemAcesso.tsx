import { useNavigate } from "react-router-dom";
import { ShieldOff, ArrowLeft, Lock, AlertTriangle, Home } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ── Paleta central (idêntica ao Dashboard/Clientes) ───────────────────────────
const C = {
  bg:     "#B8C4D4",
  card:   "#ffffff",
  border: "#E8EDF4",
  blue:   "#1B3A8A",
  blueM:  "#2563EB",
  orange: "#F5A623",
  text:   "#0F172A",
  sub:    "#64748B",
  muted:  "#94A3B8",
  danger: "#EF4444",
};

export default function SemAcesso() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{
      padding: "24px 28px",
      background: C.bg,
      minHeight: "100%",
      fontFamily: "'DM Sans','Segoe UI',sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}>

      {/* ── Hero Banner (padrão Clientes) ── */}
      <div style={{
        background: `linear-gradient(130deg, ${C.blue} 0%, #1E40AF 50%, ${C.blueM} 100%)`,
        borderRadius: 18,
        padding: "24px 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 22,
        gap: 16,
        flexWrap: "wrap" as const,
        boxShadow: `0 8px 32px ${C.blue}33`,
        position: "relative",
        overflow: "hidden",
        width: "100%",
        maxWidth: 560,
        boxSizing: "border-box" as const,
      }}>
        {/* Orbs decorativos */}
        <div style={{ position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }}/>
        <div style={{ position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none" }}/>

        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "#fff", margin: "0 0 10px", letterSpacing: "-0.3px" }}>
            Controle de <span style={{ color: "#FDE68A" }}>Acesso</span>
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" as const }}>
            <span style={{
              display: "flex", alignItems: "center", gap: 5,
              fontSize: 12, fontWeight: 600,
              background: "rgba(255,255,255,0.12)",
              padding: "4px 10px", borderRadius: 20, color: "#fff",
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#F87171" }}/>
              Permissão insuficiente
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#BAE6FD" }}>
              <Lock size={12}/> Acesso restrito
            </span>
          </div>
        </div>
      </div>

      {/* ── Card principal (padrão Clientes) ── */}
      <div style={{
        background: C.card,
        borderRadius: 16,
        border: `1px solid ${C.border}`,
        boxShadow: "0 1px 8px rgba(15,23,42,0.06)",
        overflow: "hidden",
        width: "100%",
        maxWidth: 560,
      }}>

        {/* Barra de cor no topo */}
        <div style={{ height: 4, background: `linear-gradient(90deg, ${C.danger}, #F87171)` }}/>

        {/* Corpo */}
        <div style={{ padding: "36px 32px 28px", textAlign: "center" }}>

          {/* Badge HTTP */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "#FEF2F2",
            border: "1px solid #FECACA",
            borderRadius: 100, padding: "5px 14px",
            marginBottom: 24,
          }}>
            <AlertTriangle size={12} color={C.danger}/>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.danger, letterSpacing: "0.08em", fontFamily: "monospace" }}>
              HTTP 403 · ACESSO NEGADO
            </span>
          </div>

          {/* Ícone */}
          <div style={{
            width: 72, height: 72, borderRadius: 18,
            background: "#FEF2F2",
            border: "1.5px solid #FECACA",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
          }}>
            <ShieldOff size={32} color={C.danger} strokeWidth={1.8}/>
          </div>

          {/* Título */}
          <h1 style={{
            fontSize: 26, fontWeight: 900, color: C.text,
            marginBottom: 10, lineHeight: 1.2, letterSpacing: "-0.3px",
          }}>
            Acesso Negado
          </h1>

          {/* Descrição */}
          <p style={{ fontSize: 14, color: C.sub, lineHeight: 1.7, marginBottom: 16 }}>
            Seu perfil não possui permissão para visualizar este recurso.
          </p>

          {/* Pill de perfil */}
          {user?.profile && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "#FFFBEB",
              border: "1px solid #FDE68A",
              borderRadius: 100, padding: "6px 14px",
              marginBottom: 24,
            }}>
              <Lock size={12} color={C.orange}/>
              <span style={{ fontSize: 12, color: "#92400E", fontWeight: 700, letterSpacing: "0.05em" }}>
                Perfil atual: {user.profile}
              </span>
            </div>
          )}

          {/* Divider */}
          <div style={{ height: 1, background: C.border, margin: "0 0 20px" }}/>

          {/* Info box */}
          <div style={{
            background: "#F8FAFC",
            border: `1px solid ${C.border}`,
            borderRadius: 12,
            padding: "14px 16px",
            marginBottom: 24,
            textAlign: "left",
            display: "flex", gap: 12, alignItems: "flex-start",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9,
              background: "#FFFBEB",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, marginTop: 1,
            }}>
              <AlertTriangle size={14} color={C.orange}/>
            </div>
            <p style={{ fontSize: 13, color: C.sub, lineHeight: 1.7, margin: 0 }}>
              Caso precise de acesso, entre em contato com o{" "}
              <strong style={{ color: C.text }}>administrador do sistema</strong>{" "}
              e solicite a elevação do seu nível de permissão.
            </p>
          </div>

          {/* Botões */}
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={() => navigate("/dashboard")}
              style={{
                flex: 1,
                display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
                background: `linear-gradient(135deg, ${C.blue}, ${C.blueM})`,
                color: "#fff", border: "none", borderRadius: 11,
                padding: "12px 20px", fontSize: 13, fontWeight: 700,
                cursor: "pointer", fontFamily: "inherit",
                boxShadow: `0 4px 16px ${C.blueM}33`,
                transition: "transform 0.15s",
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(-1px)")}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.transform = "translateY(0)")}
            >
              <Home size={14}/> Ir ao Dashboard
            </button>
            <button
              onClick={() => navigate(-1)}
              style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
                background: C.card,
                color: C.sub, border: `1px solid ${C.border}`,
                borderRadius: 11, padding: "12px 18px",
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", transition: "background 0.15s",
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#F8FAFC")}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = C.card)}
            >
              <ArrowLeft size={14}/> Voltar
            </button>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: "12px 20px",
          borderTop: `1px solid ${C.border}`,
          background: "#F8FAFC",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span style={{ fontSize: 12, color: C.sub }}>
            Código: <strong style={{ color: C.text, fontFamily: "monospace" }}>403 Forbidden</strong>
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.danger }}/>
            Acesso bloqueado
          </div>
        </div>
      </div>
    </div>
  );
}