import { useState, useEffect, useCallback, CSSProperties, KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

type Profile = "ADM" | "Funcionário";
type Step    = "form" | "sent";
type Screen  = "login" | "forgot";

interface IconProps { size?: number; color?: string; style?: CSSProperties; }

const Icon = ({ d, size = 16, color = "currentColor", style = {} }: IconProps & { d: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d={d} />
  </svg>
);
const IcoLock   = (p: IconProps) => <Icon {...p} d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4" />;
const IcoUser   = (p: IconProps) => <Icon {...p} d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />;
const IcoMail   = (p: IconProps) => <Icon {...p} d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" />;
const IcoEye    = (p: IconProps) => <Icon {...p} d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />;
const IcoEyeOff = (p: IconProps) => <Icon {...p} d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" />;
const IcoAlert  = (p: IconProps) => <Icon {...p} d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" />;
const IcoCheck  = (p: IconProps) => <Icon {...p} d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3" />;
const IcoBack   = (p: IconProps) => <Icon {...p} d="M19 12H5M12 19l-7-7 7-7" />;
const IcoShield = (p: IconProps) => <Icon {...p} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />;
const IcoSend   = (p: IconProps) => <Icon {...p} d="M22 2 11 13M22 2 15 22 11 13 2 9l20-7z" />;
const IcoLoader = ({ size = 16, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={style}>
    <line x1="12" y1="2"     x2="12" y2="6"     />
    <line x1="12" y1="18"    x2="12" y2="22"    />
    <line x1="4.93"  y1="4.93"  x2="7.76"  y2="7.76"  />
    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
    <line x1="2"  y1="12" x2="6"  y2="12" />
    <line x1="18" y1="12" x2="22" y2="12" />
    <line x1="4.93"  y1="19.07" x2="7.76"  y2="16.24" />
    <line x1="16.24" y1="7.76"  x2="19.07" y2="4.93"  />
  </svg>
);

// ── Ícone da marca — idêntico ao da Home ──────────────────────────────────
function BrandIcon() {
  return (
    <div style={{
      width: 72, height: 72,
      borderRadius: 14,
      background: "#1B3A8A",
      position: "relative",
      overflow: "hidden",
      flexShrink: 0,
      boxShadow: "0 6px 24px rgba(27,58,138,0.28)",
    }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: "50%", height: "100%", background: "#F5A623" }} />
      <svg viewBox="0 0 200 200" fill="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Sofá */}
        <rect x="10" y="70" width="78" height="32" rx="10" fill="white"/>
        <rect x="8"  y="78" width="14" height="38" rx="7"  fill="white"/>
        <rect x="76" y="78" width="14" height="38" rx="7"  fill="white"/>
        <rect x="8"  y="98" width="82" height="20" rx="6"  fill="white" opacity="0.82"/>
        <rect x="18" y="116" width="8" height="13" rx="4"  fill="white" opacity="0.55"/>
        <rect x="72" y="116" width="8" height="13" rx="4"  fill="white" opacity="0.55"/>
        {/* Sinal broadcast */}
        <circle cx="152" cy="130" r="7" fill="#1B3A8A"/>
        <circle cx="152" cy="130" r="4" fill="white"/>
        <path d="M136 114 A22 22 0 0 1 168 114" fill="none" stroke="#1B3A8A" strokeWidth="6" strokeLinecap="round"/>
        <path d="M124 100 A36 36 0 0 1 180 100" fill="none" stroke="#1B3A8A" strokeWidth="6" strokeLinecap="round"/>
        <path d="M112 86  A50 50 0 0 1 192 86"  fill="none" stroke="#1B3A8A" strokeWidth="6" strokeLinecap="round"/>
        <line x1="152" y1="137" x2="152" y2="158" stroke="#1B3A8A" strokeWidth="5" strokeLinecap="round"/>
        <rect x="140" y="156" width="24" height="7" rx="3.5" fill="#1B3A8A"/>
      </svg>
    </div>
  );
}

// ── Força da senha ─────────────────────────────────────────────────────────
function pwdScore(pwd: string) {
  let s = 0;
  if (pwd.length >= 8)          s++;
  if (pwd.length >= 12)         s++;
  if (/[A-Z]/.test(pwd))        s++;
  if (/[0-9]/.test(pwd))        s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  const lvl = [
    { label: "Muito fraca", color: "#D0021B" },
    { label: "Fraca",       color: "#F5A100" },
    { label: "Razoável",    color: "#F5C623" },
    { label: "Forte",       color: "#2E9E3A" },
    { label: "Forte",       color: "#2E9E3A" },
    { label: "Muito forte", color: "#1B7A2F" },
  ];
  return { score: s, ...lvl[s] };
}

const CREDENTIALS: Record<Profile, { username: string; password: string; name: string }> = {
  "ADM":         { username: "adm@casaantenas.com",  password: "Antenas@2025", name: "Administrador" },
  "Funcionário": { username: "func@casaantenas.com", password: "Func@2025",    name: "Funcionário"   },
};

const PROFILES: { id: Profile; emoji: string; label: string }[] = [
  { id: "ADM",         emoji: "👑", label: "ADM"        },
  { id: "Funcionário", emoji: "👷", label: "Funcionário" },
];

const TIMELINE = [
  { icon: "✅", label: "Solicitação registrada no sistema", done: true  },
  { icon: "📬", label: "Administrador notificado",          done: true  },
  { icon: "🔍", label: "Validação de identidade pendente",  done: false },
  { icon: "🔑", label: "Redefinição de senha liberada",     done: false },
];

const BG = "#E8EDF4";

// ── Estilos de campo reutilizáveis ────────────────────────────────────────
const fieldStyle: CSSProperties = {
  width: "100%", background: "#F8FAFC",
  border: "1.5px solid rgba(27,58,138,0.15)", borderRadius: 14,
  padding: "15px 16px 15px 44px", fontSize: 15, color: "#0C1A3A",
  outline: "none", boxSizing: "border-box", fontFamily: "inherit",
};

// ══════════════════════════════════════════════════════════════════════════════
// ESQUECEU A SENHA
// ══════════════════════════════════════════════════════════════════════════════
function ForgotPassword({ onBack }: { onBack: () => void }) {
  const [step, setStep]           = useState<Step>("form");
  const [email, setEmail]         = useState("");
  const [sending, setSending]     = useState(false);
  const [error, setError]         = useState("");
  const [countdown, setCountdown] = useState(0);
  const [ticketId] = useState(() => `CAM-${Math.random().toString(36).slice(2,8).toUpperCase()}`);

  useEffect(() => {
    if (step !== "sent") return;
    setCountdown(60);
    const id = setInterval(() => setCountdown(c => { if (c <= 1) { clearInterval(id); return 0; } return c - 1; }), 1000);
    return () => clearInterval(id);
  }, [step]);

  const handleSend = async () => {
    setError("");
    if (!email.trim()) { setError("Informe seu e-mail cadastrado."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("E-mail inválido."); return; }
    setSending(true);
    await new Promise<void>(r => setTimeout(r, 1800));
    setSending(false);
    setStep("sent");
  };

  return (
    <div style={{ minHeight: "100dvh", fontFamily: "'DM Sans','Segoe UI',sans-serif", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 24px" }}>
      <div style={{ width: "100%", maxWidth: 420, boxSizing: "border-box" as const }}>

        <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "1px solid rgba(27,58,138,0.15)", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#4A5A80", marginBottom: 28, fontFamily: "inherit" }}>
          <IcoBack size={13} color="#4A5A80" /> Voltar ao login
        </button>

        {step === "form" && (
          <>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: "rgba(27,58,138,0.06)", border: "1.5px solid rgba(27,58,138,0.12)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <IcoLock size={26} color="#1B3A8A" />
              </div>
              <h2 style={{ fontSize: 21, fontWeight: 900, color: "#0C1A3A", margin: "0 0 8px" }}>Recuperar senha</h2>
              <p style={{ fontSize: 13, color: "#6A7A9A", lineHeight: 1.65, maxWidth: 310, margin: "0 auto" }}>
                Informe o e-mail da sua conta. O administrador será notificado para redefinir seu acesso.
              </p>
            </div>

            <div style={{ position: "relative", marginBottom: 12 }}>
              <IcoMail size={16} color="#8A9BC0" style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              <input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(""); }}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") handleSend(); }}
                placeholder="seu@email.com" autoComplete="email" style={fieldStyle}
                onFocus={e => (e.target.style.borderColor = "#1B3A8A")}
                onBlur={e  => (e.target.style.borderColor = "rgba(27,58,138,0.15)")}
              />
            </div>

            {error && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(208,2,27,0.07)", border: "1px solid rgba(208,2,27,0.22)", borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#C0021A", marginBottom: 12 }}>
                <IcoAlert size={14} color="#C0021A" style={{ flexShrink: 0 }} /> {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, background: "rgba(27,58,138,0.04)", border: "1px solid rgba(27,58,138,0.10)", borderRadius: 14, padding: "14px", marginBottom: 22 }}>
              <IcoShield size={15} color="#1B3A8A" style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 12, color: "#4A5A80", lineHeight: 1.65, margin: 0 }}>
                O administrador validará sua identidade antes de autorizar a redefinição.
                <strong style={{ display: "block", marginTop: 4, color: "#1B3A8A" }}>Nenhuma senha é enviada por e-mail.</strong>
              </p>
            </div>

            <button onClick={handleSend} disabled={sending} style={{ width: "100%", background: sending ? "#E8EDF4" : "linear-gradient(135deg,#1B3A8A,#2A52C9)", color: sending ? "#8A9BC0" : "#fff", border: "none", borderRadius: 16, padding: "16px", fontSize: 15, fontWeight: 800, cursor: sending ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: sending ? "none" : "0 6px 20px rgba(27,58,138,0.28)", fontFamily: "inherit", transition: "all 0.2s" }}>
              {sending ? <><IcoLoader size={17} style={{ animation: "spin 1s linear infinite" }} /> Enviando…</> : <><IcoSend size={15} color="#fff" /> Enviar solicitação de recuperação</>}
            </button>
          </>
        )}

        {step === "sent" && (
          <div style={{ animation: "slideIn 0.4s ease" }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ width: 72, height: 72, borderRadius: 22, background: "rgba(30,150,80,0.08)", border: "1.5px solid rgba(30,150,80,0.22)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
                <IcoCheck size={34} color="#1B7A2F" />
              </div>
              <h2 style={{ fontSize: 21, fontWeight: 900, color: "#0C1A3A", margin: "0 0 8px" }}>Solicitação enviada!</h2>
              <p style={{ fontSize: 13, color: "#6A7A9A", lineHeight: 1.65, maxWidth: 330, margin: "0 auto" }}>
                O administrador foi notificado e entrará em contato com <strong style={{ color: "#1B3A8A" }}>{email}</strong>.
              </p>
            </div>

            <div style={{ background: "#F8FAFC", border: "1px solid rgba(27,58,138,0.10)", borderRadius: 16, padding: "16px 18px", marginBottom: 14 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#8A9BC0", letterSpacing: "0.08em", margin: "0 0 10px", textTransform: "uppercase" as const }}>Protocolo de atendimento</p>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 800, color: "#1B3A8A", letterSpacing: "0.06em" }}>#{ticketId}</span>
                <span style={{ background: "rgba(30,150,80,0.10)", border: "1px solid rgba(30,150,80,0.22)", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700, color: "#1B7A2F" }}>Em análise</span>
              </div>
              <p style={{ fontSize: 11, color: "#8A9BC0", margin: "8px 0 0" }}>Guarde este número para referência.</p>
            </div>

            <div style={{ background: "rgba(27,58,138,0.03)", border: "1px solid rgba(27,58,138,0.08)", borderRadius: 14, padding: "16px", marginBottom: 18 }}>
              {TIMELINE.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: i < TIMELINE.length - 1 ? 11 : 0, marginBottom: i < TIMELINE.length - 1 ? 11 : 0, borderBottom: i < TIMELINE.length - 1 ? "1px dashed rgba(27,58,138,0.10)" : "none", opacity: item.done ? 1 : 0.42 }}>
                  <span style={{ fontSize: 15, width: 22, textAlign: "center" as const, flexShrink: 0 }}>{item.icon}</span>
                  <span style={{ fontSize: 13, flex: 1, fontWeight: item.done ? 700 : 500, color: item.done ? "#2A3A5A" : "#6A7A9A" }}>{item.label}</span>
                  {item.done && <span style={{ fontSize: 10, fontWeight: 700, color: "#1B7A2F", background: "rgba(30,150,80,0.10)", borderRadius: 6, padding: "2px 8px", flexShrink: 0 }}>Concluído</span>}
                </div>
              ))}
            </div>

            <div style={{ textAlign: "center", marginBottom: 14 }}>
              {countdown > 0
                ? <p style={{ fontSize: 12, color: "#8A9BC0", margin: 0 }}>Reenviar em <strong style={{ color: "#1B3A8A" }}>{countdown}s</strong></p>
                : <button onClick={() => { setStep("form"); setEmail(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#1B3A8A", fontWeight: 700, textDecoration: "underline", fontFamily: "inherit" }}>Não recebeu? Reenviar</button>
              }
            </div>

            <button onClick={onBack} style={{ width: "100%", background: "linear-gradient(135deg,#F5A623,#E08A00)", color: "#fff", border: "none", borderRadius: 16, padding: "16px", fontSize: 15, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 6px 20px rgba(245,166,35,0.35)", fontFamily: "inherit" }}>
              <IcoBack size={15} color="#fff" /> Voltar ao login
            </button>
          </div>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes slideIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} *{box-sizing:border-box}`}</style>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LOGIN PRINCIPAL
// ══════════════════════════════════════════════════════════════════════════════
export default function Login() {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [screen, setScreen]       = useState<Screen>("login");
  const [vis, setVis]             = useState(false);
  const [profile, setProfile]     = useState<Profile>("ADM");
  const [username, setUsername]   = useState("");
  const [password, setPassword]   = useState("");
  const [remember, setRemember]   = useState(false);
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState(false);
  const [attempts, setAttempts]   = useState(0);
  const [locked, setLocked]       = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  const strength = pwdScore(password);

  useEffect(() => { setTimeout(() => setVis(true), 80); }, []);
  useEffect(() => { if (attempts >= 5) { setLocked(true); setLockTimer(30); } }, [attempts]);
  useEffect(() => {
    if (!locked) return;
    const id = setInterval(() => setLockTimer(t => {
      if (t <= 1) { setLocked(false); setAttempts(0); clearInterval(id); return 0; }
      return t - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [locked]);

  const handleSubmit = useCallback(async () => {
    if (locked) return;
    setError("");
    if (!username.trim())    { setError("Informe o e-mail."); return; }
    if (password.length < 6) { setError("Senha deve ter no mínimo 6 caracteres."); return; }
    setLoading(true);
    await new Promise<void>(r => setTimeout(r, 1000));
    const cred = CREDENTIALS[profile];
    if (username !== cred.username || password !== cred.password) {
      setAttempts(a => a + 1); setError("E-mail ou senha inválidos."); setLoading(false); return;
    }
    login({ name: cred.name, email: cred.username, profile, loginAt: new Date().toISOString() });
    setSuccess(true); setLoading(false);
    setTimeout(() => navigate("/dashboard"), 800);
  }, [username, password, profile, locked, navigate, login]);

  useEffect(() => {
    const h = (e: globalThis.KeyboardEvent) => { if (e.key === "Enter") handleSubmit(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [handleSubmit]);

  if (screen === "forgot") return <ForgotPassword onBack={() => setScreen("login")} />;

  return (
    <div style={{ minHeight: "100dvh", fontFamily: "'DM Sans','Segoe UI',sans-serif", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 24px" }}>
      <div style={{
        width: "100%", maxWidth: 420,
        opacity: vis ? 1 : 0,
        transform: vis ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.5s ease",
        boxSizing: "border-box" as const,
      }}>

        {/* Voltar */}
        <button onClick={() => navigate("/")} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "1px solid rgba(27,58,138,0.15)", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#4A5A80", marginBottom: 28, fontFamily: "inherit" }}>
          <IcoBack size={14} color="#4A5A80" /> Voltar
        </button>

        {/* ── Logo: mesmo ícone + texto da Home ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 32 }}>
          <BrandIcon />
          <div style={{ lineHeight: 1.05 }}>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#1B3A8A", letterSpacing: "-0.5px", display: "block" }}>CASA DAS</span>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#1B3A8A", letterSpacing: "-0.5px", display: "block" }}>ANTENAS</span>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#F5A623", letterSpacing: "-0.5px", display: "block" }}>MÓVEIS</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#C8960A", marginTop: 3, display: "block" }}>Produtos de qualidade</span>
          </div>
        </div>

        {/* Perfis */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, justifyContent: "center" }}>
          {PROFILES.map(p => {
            const active = profile === p.id;
            return (
              <button key={p.id} onClick={() => { setProfile(p.id); setUsername(""); setPassword(""); setError(""); }}
                style={{ background: active ? "#1B3A8A" : "rgba(27,58,138,0.06)", border: `2px solid ${active ? "#1B3A8A" : "rgba(27,58,138,0.14)"}`, borderRadius: 14, padding: "14px 20px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontFamily: "inherit", transition: "all 0.22s", minWidth: 110, boxSizing: "border-box" as const }}>
                <span style={{ fontSize: 26 }}>{p.emoji}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: active ? "#fff" : "#1B3A8A" }}>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* E-mail */}
        <div style={{ position: "relative", marginBottom: 12 }}>
          <IcoUser size={16} color="#8A9BC0" style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
          <input type="text" value={username} onChange={e => setUsername(e.target.value)}
            placeholder="E-mail" disabled={loading || locked} autoComplete="username"
            style={fieldStyle}
            onFocus={e => (e.target.style.borderColor = "#1B3A8A")}
            onBlur={e  => (e.target.style.borderColor = "rgba(27,58,138,0.15)")}
          />
        </div>

        {/* Senha */}
        <div style={{ position: "relative", marginBottom: 8 }}>
          <IcoLock size={16} color="#8A9BC0" style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
          <input type={showPwd ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
            placeholder="Senha" disabled={loading || locked} autoComplete="current-password"
            style={{ ...fieldStyle, padding: "15px 50px 15px 44px" }}
            onFocus={e => (e.target.style.borderColor = "#1B3A8A")}
            onBlur={e  => (e.target.style.borderColor = "rgba(27,58,138,0.15)")}
          />
          <button type="button" onClick={() => setShowPwd(v => !v)} style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", padding: 4 }}>
            {showPwd ? <IcoEyeOff size={17} color="#8A9BC0" /> : <IcoEye size={17} color="#8A9BC0" />}
          </button>
        </div>

        {/* Força da senha */}
        {password.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ height: 3, borderRadius: 3, background: "rgba(27,58,138,0.10)", overflow: "hidden", marginBottom: 4 }}>
              <div style={{ height: "100%", width: `${(strength.score / 5) * 100}%`, background: strength.color, borderRadius: 3, transition: "width 0.3s" }} />
            </div>
            <span style={{ fontSize: 11, color: strength.color, fontWeight: 600 }}>{strength.label}</span>
          </div>
        )}

        {/* Lembrar-me + Esqueceu senha */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => setRemember(v => !v)} style={{ width: 22, height: 22, borderRadius: 7, border: `2px solid ${remember ? "#1B3A8A" : "rgba(27,58,138,0.22)"}`, background: remember ? "#1B3A8A" : "#F8FAFC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}>
              {remember && <span style={{ color: "#fff", fontSize: 13, lineHeight: 1 }}>✓</span>}
            </button>
            <span style={{ fontSize: 13, color: "#4A5A70", fontWeight: 600 }}>Lembrar-me</span>
          </div>
          <button onClick={() => setScreen("forgot")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, color: "#1B3A8A", textDecoration: "underline", textUnderlineOffset: 3, fontFamily: "inherit", padding: 0 }}>
            Esqueceu a senha?
          </button>
        </div>

        {/* Mensagens de erro/bloqueio/sucesso */}
        {error && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(208,2,27,0.07)", border: "1px solid rgba(208,2,27,0.20)", borderRadius: 12, padding: "11px 14px", fontSize: 13, color: "#C0021A", marginBottom: 14 }}>
            <IcoAlert size={14} color="#C0021A" style={{ flexShrink: 0 }} /> {error}
            {attempts > 0 && attempts < 5 && <span style={{ marginLeft: "auto", fontSize: 11, opacity: 0.7, whiteSpace: "nowrap" }}>{5 - attempts} tentativa{5 - attempts !== 1 ? "s" : ""} restante{5 - attempts !== 1 ? "s" : ""}</span>}
          </div>
        )}
        {locked && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(245,166,35,0.08)", border: "1px solid rgba(245,166,35,0.28)", borderRadius: 12, padding: "11px 14px", fontSize: 13, color: "#9A6000", marginBottom: 14 }}>
            <IcoLock size={14} color="#9A6000" style={{ flexShrink: 0 }} /> Acesso bloqueado. Aguarde {lockTimer}s.
          </div>
        )}
        {success && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(30,150,80,0.08)", border: "1px solid rgba(30,150,80,0.22)", borderRadius: 12, padding: "11px 14px", fontSize: 13, color: "#1B7A2F", marginBottom: 14 }}>
            <IcoCheck size={14} color="#1B7A2F" /> Login realizado! Redirecionando…
          </div>
        )}

        {/* Botão Entrar */}
        <button onClick={handleSubmit} disabled={loading || locked || success} style={{ width: "100%", background: locked || success ? "#E8EDF4" : "linear-gradient(135deg,#F5A623,#E08A00)", color: locked || success ? "#8A9BC0" : "#fff", border: "none", borderRadius: 16, padding: "17px", fontSize: 16, fontWeight: 800, cursor: locked || success ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: locked || success ? "none" : "0 6px 24px rgba(245,166,35,0.40)", fontFamily: "inherit", transition: "all 0.2s" }}>
          {loading ? <><IcoLoader size={18} style={{ animation: "spin 1s linear infinite" }} /> Autenticando…</> : "Entrar no Sistema"}
        </button>

        {/* Rodapé */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 16 }}>
          <IcoLock size={10} color="#C0CCD8" />
          <p style={{ fontSize: 11, color: "#C0CCD8", margin: 0 }}>Casa das Antenas Móveis · Sistema Seguro</p>
        </div>
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}} *{box-sizing:border-box}`}</style>
    </div>
  );
}