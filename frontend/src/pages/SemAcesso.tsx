import { useNavigate } from "react-router-dom";
import { ShieldOff, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SemAcesso() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{
      minHeight: "100vh", background: "#0D1525",
      fontFamily: "'DM Sans','Segoe UI',sans-serif",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "24px",
    }}>
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: "rgba(232,93,117,0.12)", border: "1.5px solid rgba(232,93,117,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
          <ShieldOff size={36} color="#E85D75" />
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: "#E8EDF5", marginBottom: 10 }}>Acesso Negado</h1>
        <p style={{ fontSize: 14, color: "#4A6080", lineHeight: 1.7, marginBottom: 32 }}>
          Seu perfil <strong style={{ color: "#F5A623" }}>{user?.profile}</strong> não tem permissão para acessar esta página.
          Entre em contato com o administrador caso precise de acesso.
        </p>
        <button onClick={() => navigate("/dashboard")} style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "linear-gradient(135deg,#1B3A8A,#2A52C9)", color: "#fff",
          border: "none", borderRadius: 12, padding: "13px 28px",
          fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
          boxShadow: "0 6px 20px rgba(27,58,138,0.30)",
        }}>
          <ArrowLeft size={16} /> Voltar ao Dashboard
        </button>
      </div>
    </div>
  );
}