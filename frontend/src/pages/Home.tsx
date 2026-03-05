import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: "100dvh",
      fontFamily: "'DM Sans','Segoe UI',sans-serif",
      background: "#E8EDF4",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px 20px",
    }}>

      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 44,
        width: "100%",
        maxWidth: 860,
        animation: "fadeIn 0.5s ease both",
      }}>

        {/* ── LOGO: ícone + texto ── */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "clamp(20px, 4vw, 48px)",
          flexWrap: "wrap" as const,
          width: "100%",
        }}>

          {/* ÍCONE COMPOSTO */}
          <div style={{
            width: "clamp(140px, 20vw, 200px)",
            height: "clamp(140px, 20vw, 200px)",
            borderRadius: 24,
            background: "#1B3A8A",
            position: "relative",
            overflow: "hidden",
            flexShrink: 0,
            boxShadow: "0 10px 36px rgba(27,58,138,0.22)",
          }}>
            {/* Metade direita laranja */}
            <div style={{
              position: "absolute",
              top: 0, right: 0,
              width: "50%", height: "100%",
              background: "#F5A623",
            }} />

            {/* SVG: sofá esquerda (branco) + antena direita (azul) */}
            <svg
              viewBox="0 0 200 200"
              fill="none"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            >
              {/* ══ SOFÁ — metade esquerda, branco sobre azul ══ */}
              {/* Encosto */}
              <rect x="10" y="70" width="78" height="32" rx="10" fill="white"/>
              {/* Braço esquerdo */}
              <rect x="8"  y="78" width="14" height="38" rx="7" fill="white"/>
              {/* Braço direito */}
              <rect x="76" y="78" width="14" height="38" rx="7" fill="white"/>
              {/* Assento */}
              <rect x="8" y="98" width="82" height="20" rx="6" fill="white" opacity="0.82"/>
              {/* Pés */}
              <rect x="18" y="116" width="8" height="13" rx="4" fill="white" opacity="0.55"/>
              <rect x="72" y="116" width="8" height="13" rx="4" fill="white" opacity="0.55"/>

              {/* ══ SINAL WiFi/Broadcast — metade direita, azul sobre laranja ══
                  Ícone de broadcast: ponto central + 3 arcos concêntricos         */}
              {/* Ponto central */}
              <circle cx="152" cy="130" r="7" fill="#1B3A8A"/>
              <circle cx="152" cy="130" r="4" fill="white"/>
              {/* Arco 1 — pequeno */}
              <path d="M136 114 A22 22 0 0 1 168 114"
                fill="none" stroke="#1B3A8A" strokeWidth="6" strokeLinecap="round"/>
              {/* Arco 2 — médio */}
              <path d="M124 100 A36 36 0 0 1 180 100"
                fill="none" stroke="#1B3A8A" strokeWidth="6" strokeLinecap="round"/>
              {/* Arco 3 — grande */}
              <path d="M112 86 A50 50 0 0 1 192 86"
                fill="none" stroke="#1B3A8A" strokeWidth="6" strokeLinecap="round"/>
              {/* Haste abaixo do ponto */}
              <line x1="152" y1="137" x2="152" y2="158"
                stroke="#1B3A8A" strokeWidth="5" strokeLinecap="round"/>
              {/* Base */}
              <rect x="140" y="156" width="24" height="7" rx="3.5" fill="#1B3A8A"/>
            </svg>
          </div>

          {/* TEXTO DA MARCA */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: 0,
            lineHeight: 1.05,
          }}>
            <span style={{
              fontSize: "clamp(36px, 6.5vw, 76px)",
              fontWeight: 900,
              color: "#1B3A8A",
              letterSpacing: "-1px",
              display: "block",
            }}>
              CASA DAS
            </span>
            <span style={{
              fontSize: "clamp(36px, 6.5vw, 76px)",
              fontWeight: 900,
              color: "#1B3A8A",
              letterSpacing: "-1px",
              display: "block",
            }}>
              ANTENAS
            </span>
            <span style={{
              fontSize: "clamp(36px, 6.5vw, 76px)",
              fontWeight: 900,
              color: "#F5A623",
              letterSpacing: "-1px",
              display: "block",
            }}>
              MÓVEIS
            </span>
            <span style={{
              fontSize: "clamp(14px, 2vw, 22px)",
              fontWeight: 600,
              color: "#C8960A",
              marginTop: 6,
              letterSpacing: "0.02em",
              display: "block",
            }}>
              Produtos de qualidade
            </span>
          </div>
        </div>

        {/* ── BOTÃO ENTRAR ── */}
        <button
          onClick={() => navigate("/login")}
          style={{
            background: "linear-gradient(135deg, #F5A623, #E08A00)",
            color: "#fff",
            border: "none",
            borderRadius: 14,
            padding: "18px 64px",
            fontSize: "clamp(15px, 2vw, 18px)",
            fontWeight: 800,
            cursor: "pointer",
            fontFamily: "inherit",
            letterSpacing: "0.3px",
            boxShadow: "0 8px 28px rgba(245,166,35,0.45)",
            transition: "transform 0.15s, box-shadow 0.15s",
            animation: "fadeUp 0.5s ease 0.15s both",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 36px rgba(245,166,35,0.55)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 28px rgba(245,166,35,0.45)";
          }}
        >
          Entrar no Sistema
        </button>

      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>
    </div>
  );
}