// src/pages/func/Produtos.tsx
import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Plus, Download, Edit2, Trash2, Eye, Tag, Star,
  CheckCircle2, ChevronUp, ChevronDown, Search, Package,
  Filter, AlertTriangle, X, Save, Layers,
  TrendingDown, TrendingUp, BarChart2, Grid, List, ChevronRight,
  Palette, Ruler, Zap, Shield, Hash, Type, Building2,
  Calendar, Box, DollarSign, Warehouse, FileText, Sparkles,
  RefreshCw,
} from "lucide-react";

// ─── Paleta (idêntica ao Clientes) ────────────────────────────────────────────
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
  success:"#10B981",
  danger: "#EF4444",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type ViewMode    = "grid" | "list";
type StockStatus = "ok" | "low" | "critical" | "out";

interface Product {
  id: number;
  code: string;
  name: string;
  category: string;
  subcategory: string;
  brand: string;
  brandCustom: string;
  model: string;
  year: number | string;
  color: string;
  colorCustom: string;
  material: string;
  materialCustom: string;
  weight: string;
  dimensions: string;
  voltage: string;
  voltageCustom: string;
  warranty: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
  unitCustom: string;
  description: string;
  features: string;
  active: boolean;
  rating: number;
  tags: string[];
}

// ─── Dados iniciais ───────────────────────────────────────────────────────────
const INITIAL_PRODUCTS: Product[] = [
  { id:1,  code:"ANT-001", name:"Antena Parabólica 90cm",  category:"Antenas",     subcategory:"Parabólica",  brand:"Inova",      brandCustom:"", model:"IPA-90K",    year:2024, color:"Branco",   colorCustom:"", material:"ABS/Alumínio", materialCustom:"", weight:"2,4 kg",  dimensions:"90×90×12cm", voltage:"—",     voltageCustom:"", warranty:"12 meses", price:349.90, cost:189.90, stock:3,  minStock:10, unit:"un", unitCustom:"", description:"Antena parabólica 90cm para Banda KU com LNB incluso e suporte articulado.", features:"Kit completo, LNB incluso, suporte regulável, Banda KU, captação até 3 satélites",     active:true,  rating:4.8, tags:["Destaque","Kit"] },
  { id:2,  code:"REC-002", name:"Receptor Digital HD",     category:"Receptores",  subcategory:"Satélite HD", brand:"Azamerica",  brandCustom:"", model:"S1007",      year:2024, color:"Preto",    colorCustom:"", material:"Plástico ABS", materialCustom:"", weight:"0,8 kg",  dimensions:"22×15×4cm",  voltage:"Bivolt", voltageCustom:"", warranty:"12 meses", price:499.90, cost:299.00, stock:7,  minStock:10, unit:"un", unitCustom:"", description:"Receptor full HD com suporte a canais abertos e pagos via cartão.",              features:"Full HD 1080p, HDMI, USB, Wi-Fi opcional, IKS/SKS",                                    active:true,  rating:4.5, tags:["Top Vendas"] },
  { id:3,  code:"CAB-003", name:"Cabo Coaxial RG6",        category:"Cabos",       subcategory:"Coaxial",     brand:"Furukawa",   brandCustom:"", model:"RG6-100",    year:2023, color:"Branco",   colorCustom:"", material:"Cobre+PVC",    materialCustom:"", weight:"8,0 kg",  dimensions:"Rolo 100m",  voltage:"—",     voltageCustom:"", warranty:"—",        price:159.90, cost:87.50,  stock:9,  minStock:10, unit:"rl", unitCustom:"", description:"Rolo de 100m de cabo coaxial RG6 com blindagem dupla e malha de alumínio.",      features:"Blindagem dupla, malha 60%, condutor cobre, baixa perda de sinal",                    active:true,  rating:4.7, tags:[] },
  { id:4,  code:"SUP-004", name:"Suporte TV 55\"",         category:"Suportes",    subcategory:"Articulado",  brand:"Multivisão", brandCustom:"", model:"MV-A55",     year:2024, color:"Preto",    colorCustom:"", material:"Aço",          materialCustom:"", weight:"4,2 kg",  dimensions:"Max 55\"",   voltage:"—",     voltageCustom:"", warranty:"24 meses", price:129.90, cost:79.90,  stock:15, minStock:5,  unit:"un", unitCustom:"", description:"Suporte articulado para TVs de 32\" a 65\", com inclinação e rotação 180°.",       features:"Inclinação ±15°, rotação 180°, suporte até 40kg, VESA 400×400",                        active:true,  rating:4.3, tags:[] },
  { id:5,  code:"LNB-005", name:"LNB Banda KU Universal",  category:"Antenas",     subcategory:"LNB",         brand:"Inova",      brandCustom:"", model:"LNB-KU02",   year:2024, color:"Cinza",    colorCustom:"", material:"ABS",          materialCustom:"", weight:"0,2 kg",  dimensions:"9×6×6cm",    voltage:"13/18V", voltageCustom:"", warranty:"6 meses",  price:59.90,  cost:34.90,  stock:22, minStock:10, unit:"un", unitCustom:"", description:"LNB universal banda KU para recepção de satélite StarOne, SES6 e outros.",        features:"Ganho 55-60 dB, Low Noise 0.1dB, frequência 10,7 a 12,75 GHz",                        active:true,  rating:4.6, tags:[] },
  { id:6,  code:"CAB-006", name:"Cabo HDMI 5m Premium",    category:"Cabos",       subcategory:"HDMI",        brand:"Vinik",      brandCustom:"", model:"HD50-4K",    year:2024, color:"Preto",    colorCustom:"", material:"Nylon+Cobre",  materialCustom:"", weight:"0,3 kg",  dimensions:"5m",         voltage:"—",     voltageCustom:"", warranty:"12 meses", price:79.90,  cost:39.90,  stock:48, minStock:15, unit:"un", unitCustom:"", description:"Cabo HDMI 2.0 4K 60Hz com malha de nylon e conectores banhados a ouro.",          features:"4K 60Hz, HDR, 18Gbps, conector dourado, malha trançada",                              active:true,  rating:4.4, tags:[] },
  { id:7,  code:"ANT-007", name:"Antena Digital Interna",  category:"Antenas",     subcategory:"Digital",     brand:"Aquário",    brandCustom:"", model:"DTV-1000",   year:2024, color:"Branco",   colorCustom:"", material:"ABS",          materialCustom:"", weight:"0,3 kg",  dimensions:"28×18×2cm",  voltage:"5V USB", voltageCustom:"", warranty:"12 meses", price:89.90,  cost:49.90,  stock:18, minStock:8,  unit:"un", unitCustom:"", description:"Antena digital interna com amplificador de sinal e cabo de 3m incluso.",          features:"Amplificada, ganho 28 dBi, cabo 3m, alimentação USB, canais abertos",                 active:true,  rating:4.2, tags:[] },
  { id:8,  code:"REC-008", name:"Receptor IPTV 4K Ultra",  category:"Receptores",  subcategory:"IPTV 4K",     brand:"Megabox",    brandCustom:"", model:"MG7",        year:2024, color:"Preto",    colorCustom:"", material:"Plástico ABS", materialCustom:"", weight:"0,5 kg",  dimensions:"18×12×3cm",  voltage:"Bivolt", voltageCustom:"", warranty:"12 meses", price:749.00, cost:459.00, stock:12, minStock:5,  unit:"un", unitCustom:"", description:"Receptor IPTV Ultra HD 4K com Wi-Fi integrado, Android e suporte a streaming.",    features:"4K UHD, Android, Wi-Fi, Bluetooth, H.265, 2GB RAM, 16GB ROM",                         active:true,  rating:4.9, tags:["Top Vendas","Destaque"] },
  { id:9,  code:"SUP-009", name:"Suporte de Parede Fixo",  category:"Suportes",    subcategory:"Fixo",        brand:"Multivisão", brandCustom:"", model:"MV-F40",     year:2023, color:"Preto",    colorCustom:"", material:"Aço",          materialCustom:"", weight:"1,8 kg",  dimensions:"Max 40\"",   voltage:"—",     voltageCustom:"", warranty:"24 meses", price:99.90,  cost:59.90,  stock:0,  minStock:10, unit:"un", unitCustom:"", description:"Suporte fixo slim para TVs de 14\" a 40\", ultra-fino com acabamento fosco.",       features:"Perfil ultra-slim, VESA 200×200, suporte até 25kg, incl. parafusos",                  active:false, rating:4.1, tags:[] },
  { id:10, code:"CAB-010", name:"Conector F Compressão",   category:"Acessórios",  subcategory:"Conectores",  brand:"Cabletech",  brandCustom:"", model:"CF-100",     year:2023, color:"Prata",    colorCustom:"", material:"Metal",        materialCustom:"", weight:"0,5 kg",  dimensions:"Cx 100un",   voltage:"—",     voltageCustom:"", warranty:"—",        price:49.90,  cost:24.90,  stock:120,minStock:50, unit:"cx", unitCustom:"", description:"Caixa com 100 conectores F de compressão para cabo RG6, resistente à corrosão.",  features:"Compatível RG6, resistente à corrosão, pressão uniforme, vedação IP67",               active:true,  rating:4.5, tags:[] },
];

const CATEGORIES = ["Antenas","Receptores","Cabos","Suportes","Acessórios","TVs","Amplificadores","Fontes","Móveis","Outros"];
const SUBCATEGORIES: Record<string,string[]> = {
  Antenas:       ["Parabólica","Digital","LNB","Cabo Flat","Amplificador"],
  Receptores:    ["Satélite HD","IPTV 4K","Analógico","DVB-T2"],
  Cabos:         ["Coaxial","HDMI","USB","Flat","Fibra Óptica","P2/P3"],
  Suportes:      ["Articulado","Fixo","Mesa","Teto","Piso"],
  Acessórios:    ["Conectores","Splitters","Amplificadores","Fixadores","Proteção"],
  TVs:           ["Smart TV","LED","OLED","QLED","Monitor"],
  Amplificadores:["Sinal","Antena","Distribuição"],
  Fontes:        ["Nobreak","Estabilizador","Fonte Universal"],
  Móveis:        ["Rack","Painel TV","Armário","Estante","Prateleira","Suporte","Bancada","Nicho"],
  Outros:        ["Geral","Personalizado"],
};
const BRANDS   = ["Inova","Azamerica","Furukawa","Multivisão","Aquário","Megabox","Vinik","Cabletech","Intelbras","Elsys","Claro","Sky","Outros"];
const COLORS   = ["Preto","Branco","Cinza","Prata","Dourado","Azul","Vermelho","Verde","Amadeirado","Bege","Marrom","Personalizado"];
const MATERIALS= ["ABS","Alumínio","Aço","MDF","MDP","Madeira Maciça","Vidro","Nylon","Cobre+PVC","Plástico ABS","Metal","Fibra de Vidro","Personalizado"];
const UNITS    = ["un","cx","rl","kit","par","m","pc","Personalizado"];
const VOLTAGES = ["—","110V","220V","Bivolt","5V USB","12V","24V","Sem voltagem","Personalizado"];
const CAT_COLOR: Record<string,string> = {
  Antenas:"#2563EB", Receptores:"#8B5CF6", Cabos:"#F59E0B",
  Suportes:"#10B981", Acessórios:"#0891B2", TVs:"#EF4444",
  Amplificadores:"#F97316", Fontes:"#6366F1", Móveis:"#84CC16", Outros:"#6B7280",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtBRL = (v: number) => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const stockStatus = (p: Product): StockStatus => {
  if (p.stock === 0)               return "out";
  if (p.stock <= p.minStock * 0.4) return "critical";
  if (p.stock <= p.minStock)       return "low";
  return "ok";
};
const stockCfg: Record<StockStatus,{label:string;color:string;bg:string;border:string}> = {
  ok:      {label:"Normal",   color:"#059669",bg:"#D1FAE5",border:"#A7F3D0"},
  low:     {label:"Baixo",    color:"#D97706",bg:"#FEF3C7",border:"#FDE68A"},
  critical:{label:"Crítico",  color:"#DC2626",bg:"#FEE2E2",border:"#FECACA"},
  out:     {label:"Esgotado", color:"#7C3AED",bg:"#EDE9FE",border:"#C4B5FD"},
};
const newProduct = (): Omit<Product,"id"> => ({
  code:"", name:"", category:"Antenas", subcategory:"Parabólica", brand:"Inova", brandCustom:"",
  model:"", year:new Date().getFullYear(), color:"Preto", colorCustom:"", material:"ABS", materialCustom:"",
  weight:"", dimensions:"", voltage:"—", voltageCustom:"", warranty:"12 meses", price:0, cost:0, stock:0,
  minStock:5, unit:"un", unitCustom:"", description:"", features:"", active:true, rating:0, tags:[],
});

// ─── KPI Card (mesmo padrão do Clientes) ─────────────────────────────────────
function KpiCard({ label, value, icon, accent, trend, trendNote }: {
  label:string; value:string; icon:string;
  accent:string; trend:number; trendNote:string;
}) {
  const [hov, setHov] = useState(false);
  const up = trend >= 0;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background:C.card, borderRadius:16, padding:"22px 22px 18px",
        border:`1px solid ${hov ? accent+"44" : C.border}`,
        boxShadow: hov ? `0 6px 24px ${accent}18` : "0 1px 4px rgba(15,23,42,0.06)",
        display:"flex", flexDirection:"column", gap:14,
        transition:"all 0.2s", cursor:"default", position:"relative", overflow:"hidden",
      }}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0"}}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div style={{width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>
          {icon}
        </div>
        <span style={{display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
          {up ? <TrendingUp size={10}/> : <TrendingDown size={10}/>} {up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>{value}</div>
        <div style={{fontSize:13,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{height:3,borderRadius:3,background:C.border,flex:1,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,background:`linear-gradient(90deg,${accent},${accent}aa)`,borderRadius:3,transition:"width 0.6s"}}/>
        </div>
        <span style={{fontSize:11,color:C.muted,whiteSpace:"nowrap" as const}}>{trendNote}</span>
      </div>
    </div>
  );
}

// ─── Stars ────────────────────────────────────────────────────────────────────
function Stars({ rating, size=11 }: { rating:number; size?:number }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:2}}>
      {[1,2,3,4,5].map(s=>(
        <Star key={s} size={size} color="#F59E0B" fill={s<=Math.round(rating)?"#F59E0B":"none"}/>
      ))}
      <span style={{fontSize:size,color:C.muted,marginLeft:3}}>{rating>0?rating.toFixed(1):"—"}</span>
    </div>
  );
}

// ─── Estilos reutilizáveis ────────────────────────────────────────────────────
const inp: React.CSSProperties = {
  width:"100%", background:"#F8FAFC", border:"1.5px solid #E2E8F0", borderRadius:10,
  padding:"10px 13px", fontSize:13, color:C.text, outline:"none",
  fontFamily:"inherit", boxSizing:"border-box", transition:"border-color 0.15s",
};
const sel: React.CSSProperties = { ...inp, cursor:"pointer" };
const lbl: React.CSSProperties = {
  fontSize:11, fontWeight:700, color:C.sub, display:"flex", alignItems:"center", gap:5,
  marginBottom:6, textTransform:"uppercase" as const, letterSpacing:"0.07em",
};

// ─── Campo com label + ícone ──────────────────────────────────────────────────
function Field({ label, icon, children, span=1 }: { label:string; icon:React.ReactNode; children:React.ReactNode; span?:number }) {
  return (
    <div style={{gridColumn:`span ${span}`}}>
      <label style={lbl}>{icon}{label}</label>
      {children}
    </div>
  );
}

// ─── Select com opção "Personalizado" ────────────────────────────────────────
function SelectCustom({
  value, customValue, onChange, onCustomChange, options, placeholder="Digite aqui…"
}: {
  value:string; customValue:string;
  onChange:(v:string)=>void; onCustomChange:(v:string)=>void;
  options:string[]; placeholder?:string;
}) {
  const isCustom = value === "Personalizado" || value === "Outros";
  return (
    <div style={{display:"flex",flexDirection:"column",gap:6}}>
      <select value={value} onChange={e=>onChange(e.target.value)} style={sel}>
        {options.map(o=><option key={o}>{o}</option>)}
      </select>
      {isCustom && (
        <div style={{display:"flex",alignItems:"center",gap:6,background:"#FFFBEB",border:"1.5px solid #FDE68A",borderRadius:10,padding:"2px 10px"}}>
          <Sparkles size={12} color="#D97706"/>
          <input
            value={customValue}
            onChange={e=>onCustomChange(e.target.value)}
            placeholder={placeholder}
            style={{...inp,background:"transparent",border:"none",padding:"8px 0",flex:1}}
          />
        </div>
      )}
    </div>
  );
}

// ─── Modal Detalhes ───────────────────────────────────────────────────────────
function ModalDetail({ p, onClose, onEdit, isADM }:{p:Product;onClose:()=>void;onEdit:()=>void;isADM:boolean}) {
  const st  = stockStatus(p);
  const cfg = stockCfg[st];
  const margin = p.price > 0 ? ((p.price-p.cost)/p.price*100).toFixed(1) : "0";
  const cc = CAT_COLOR[p.category] ?? C.blue;
  const displayBrand = p.brand === "Outros" ? (p.brandCustom || "—") : p.brand;
  const displayColor = p.color === "Personalizado" ? (p.colorCustom || "—") : p.color;
  const displayMaterial = p.material === "Personalizado" ? (p.materialCustom || "—") : p.material;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.6)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:22,width:"100%",maxWidth:580,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(15,23,42,0.22)"}}>
        <div style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,padding:"24px 28px",borderRadius:"22px 22px 0 0",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",right:-20,top:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.08)"}}/>
          <div style={{position:"absolute",left:-20,bottom:-30,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`}}/>
          <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",border:"none",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#fff",fontSize:16,lineHeight:1}}>✕</button>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:52,height:52,borderRadius:15,background:"rgba(255,255,255,0.20)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <Package size={24} color="#fff"/>
            </div>
            <div>
              <code style={{fontSize:11,background:"rgba(255,255,255,0.20)",color:"#fff",borderRadius:6,padding:"2px 8px",fontWeight:700}}>{p.code}</code>
              <p style={{fontSize:17,fontWeight:800,color:"#fff",margin:"5px 0 4px"}}>{p.name}</p>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <span style={{fontSize:11,fontWeight:700,background:cfg.bg,color:cfg.color,borderRadius:20,padding:"2px 9px"}}>{cfg.label}</span>
                <span style={{fontSize:11,fontWeight:700,background:p.active?"#D1FAE5":"#FEE2E2",color:p.active?"#059669":"#DC2626",borderRadius:20,padding:"2px 9px"}}>{p.active?"Ativo":"Inativo"}</span>
                {p.tags.map(t=><span key={t} style={{fontSize:10,fontWeight:700,background:"rgba(255,255,255,0.20)",color:"#fff",borderRadius:20,padding:"2px 8px"}}>{t}</span>)}
              </div>
            </div>
          </div>
        </div>
        <div style={{padding:"24px 28px"}}>
          <Stars rating={p.rating} size={13}/>
          {st !== "ok" && (
            <div style={{display:"flex",alignItems:"center",gap:10,background:cfg.bg,border:`1px solid ${cfg.border}`,borderRadius:12,padding:"12px 16px",margin:"14px 0"}}>
              <AlertTriangle size={16} color={cfg.color}/>
              <p style={{fontSize:13,fontWeight:700,color:cfg.color,margin:0}}>
                {st==="out" ? "Produto esgotado — solicite reposição imediatamente!" : `Estoque ${cfg.label.toLowerCase()} — ${p.stock} un. (mínimo: ${p.minStock})`}
              </p>
            </div>
          )}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:14}}>
            {[
              {label:"Preço de Venda", value:fmtBRL(p.price),   color:"#059669"},
              {label:"Custo",          value:fmtBRL(p.cost),    color:C.text},
              {label:"Margem Bruta",   value:`${margin}%`,       color:"#D97706"},
              {label:"Em Estoque",     value:`${p.stock} ${p.unit}`, color:st==="out"?"#7C3AED":st==="critical"?"#DC2626":C.text},
              {label:"Estoque Mínimo", value:`${p.minStock} ${p.unit}`, color:C.text},
              {label:"Garantia",       value:p.warranty,         color:C.text},
            ].map(d=>(
              <div key={d.label} style={{background:"#F8FAFC",borderRadius:10,padding:"12px 14px"}}>
                <p style={{fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.07em"}}>{d.label}</p>
                <p style={{fontSize:16,fontWeight:800,color:d.color,margin:0}}>{d.value}</p>
              </div>
            ))}
          </div>
          <div style={{marginTop:16,background:"#F8FAFC",borderRadius:12,padding:"16px"}}>
            <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 10px",textTransform:"uppercase",letterSpacing:"0.08em"}}>Especificações</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
              {[
                ["Marca",       displayBrand],
                ["Modelo",      p.model],
                ["Ano",         String(p.year)],
                ["Cor",         displayColor],
                ["Material",    displayMaterial],
                ["Peso",        p.weight],
                ["Dimensões",   p.dimensions],
                ["Voltagem",    p.voltage==="Personalizado"?p.voltageCustom:p.voltage],
                ["Categoria",   p.category],
                ["Subcategoria",p.subcategory],
              ].filter(([,v])=>v&&v!=="—").map(([k,v])=>(
                <div key={k} style={{display:"flex",gap:6}}>
                  <span style={{fontSize:11,color:C.muted,minWidth:80}}>{k}:</span>
                  <span style={{fontSize:11,fontWeight:600,color:C.text}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          {p.description && (
            <div style={{marginTop:12}}>
              <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 6px",textTransform:"uppercase",letterSpacing:"0.07em"}}>Descrição</p>
              <p style={{fontSize:13,color:C.sub,lineHeight:1.7,margin:0}}>{p.description}</p>
            </div>
          )}
          {p.features && (
            <div style={{marginTop:12}}>
              <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 6px",textTransform:"uppercase",letterSpacing:"0.07em"}}>Características</p>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {p.features.split(",").map((f,i)=>(
                  <span key={i} style={{fontSize:11,background:`${C.blueM}14`,color:C.blueM,border:`1px solid ${C.blueM}30`,borderRadius:20,padding:"3px 10px",fontWeight:600}}>{f.trim()}</span>
                ))}
              </div>
            </div>
          )}
          {isADM && (
            <div style={{display:"flex",gap:10,marginTop:20,paddingTop:16,borderTop:`1px solid ${C.border}`}}>
              <button onClick={onEdit} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"11px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blueM}33`}}>
                <Edit2 size={14}/> Editar Produto
              </button>
              <button onClick={onClose} style={{flex:1,padding:"11px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Fechar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Seção do formulário ──────────────────────────────────────────────────────
function SectionTitle({ icon, title, subtitle }: { icon:React.ReactNode; title:string; subtitle:string }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 0 10px",borderBottom:`1px solid ${C.border}`,marginBottom:16}}>
      <div style={{width:34,height:34,borderRadius:10,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        {icon}
      </div>
      <div>
        <p style={{fontSize:13,fontWeight:800,color:C.text,margin:0}}>{title}</p>
        <p style={{fontSize:11,color:C.muted,margin:0}}>{subtitle}</p>
      </div>
    </div>
  );
}

// ─── Modal Cadastro / Edição ──────────────────────────────────────────────────
function ModalForm({ initial, onClose, onSave }: {
  initial: Partial<Product>|null; onClose:()=>void;
  onSave:(data:Omit<Product,"id">)=>void;
}) {
  const blank = newProduct();
  const [form, setForm] = useState<Omit<Product,"id">>({ ...blank, ...initial });
  const [tab, setTab] = useState<"identity"|"specs"|"pricing"|"desc">("identity");
  const [tagInput, setTagInput] = useState("");

  const set = <K extends keyof Omit<Product,"id">>(k: K, v: Omit<Product,"id">[K]) =>
    setForm(f => ({
      ...f, [k]: v,
      ...(k==="category" ? { subcategory: SUBCATEGORIES[v as string]?.[0] ?? "" } : {}),
    }));

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) { set("tags", [...form.tags, t]); setTagInput(""); }
  };

  const TABS = [
    { key:"identity", label:"Identidade",      emoji:"🏷️" },
    { key:"specs",    label:"Especificações",   emoji:"⚙️" },
    { key:"pricing",  label:"Preços & Estoque", emoji:"💰" },
    { key:"desc",     label:"Descrição",        emoji:"📝" },
  ] as const;

  const margin = form.price > 0 ? ((form.price - form.cost) / form.price * 100) : 0;
  const profit = form.price - form.cost;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.70)",backdropFilter:"blur(10px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bg,borderRadius:24,width:"100%",maxWidth:660,maxHeight:"94vh",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(15,23,42,0.28)"}}>

        {/* Header */}
        <div style={{padding:"20px 26px 0",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:14,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 6px 18px ${C.blueM}44`}}>
                <Package size={20} color="#fff"/>
              </div>
              <div>
                <h2 style={{fontSize:16,fontWeight:900,color:C.text,margin:0}}>{initial?.id ? "Editar Produto" : "Cadastrar Produto"}</h2>
                <p style={{fontSize:11,color:C.muted,margin:0}}>Preencha as informações do produto nos campos abaixo</p>
              </div>
            </div>
            <button onClick={onClose} style={{width:34,height:34,background:"#F1F5F9",border:"none",borderRadius:10,cursor:"pointer",color:C.sub,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <X size={16}/>
            </button>
          </div>

          {/* Tabs */}
          <div style={{display:"flex",gap:2,background:"#F1F5F9",borderRadius:12,padding:4}}>
            {TABS.map(t=>(
              <button key={t.key} onClick={()=>setTab(t.key)}
                style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"8px 6px",border:"none",background:tab===t.key?"#fff":"transparent",cursor:"pointer",fontSize:11,fontWeight:tab===t.key?700:500,color:tab===t.key?C.blueM:C.muted,borderRadius:9,fontFamily:"inherit",transition:"all 0.15s",boxShadow:tab===t.key?"0 2px 8px rgba(0,0,0,0.08)":"none",whiteSpace:"nowrap"}}>
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo */}
        <div style={{flex:1,overflowY:"auto",padding:"20px 26px"}}>

          {/* ABA: IDENTIDADE */}
          {tab==="identity" && (
            <div>
              <SectionTitle icon={<Hash size={16} color={C.blueM}/>} title="Identificação" subtitle="Código, nome e classificação do produto"/>
              <div style={{display:"grid",gridTemplateColumns:"140px 1fr",gap:12,marginBottom:12}}>
                <Field label="Código *" icon={<Hash size={10} color={C.muted}/>}>
                  <input value={form.code} onChange={e=>set("code",e.target.value)} placeholder="Ex: MOV-001" style={inp}/>
                </Field>
                <Field label="Nome do Produto *" icon={<Type size={10} color={C.muted}/>}>
                  <input value={form.name} onChange={e=>set("name",e.target.value)} placeholder="Nome completo e descritivo do produto" style={inp}/>
                </Field>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                <Field label="Categoria *" icon={<Tag size={10} color={C.muted}/>}>
                  <select value={form.category} onChange={e=>set("category",e.target.value as typeof form.category)} style={sel}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Subcategoria" icon={<ChevronRight size={10} color={C.muted}/>}>
                  <select value={form.subcategory} onChange={e=>set("subcategory",e.target.value)} style={sel}>
                    {(SUBCATEGORIES[form.category]??["Geral"]).map(s=><option key={s}>{s}</option>)}
                  </select>
                </Field>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 90px",gap:12,marginBottom:16}}>
                <Field label="Marca" icon={<Building2 size={10} color={C.muted}/>}>
                  <SelectCustom value={form.brand} customValue={form.brandCustom} onChange={v=>set("brand",v)} onCustomChange={v=>set("brandCustom",v)} options={BRANDS} placeholder="Informe a marca…"/>
                </Field>
                <Field label="Modelo" icon={<Box size={10} color={C.muted}/>}>
                  <input value={form.model} onChange={e=>set("model",e.target.value)} placeholder="Ex: S1007, MV-A55" style={inp}/>
                </Field>
                <Field label="Ano" icon={<Calendar size={10} color={C.muted}/>}>
                  <input type="number" value={form.year} onChange={e=>set("year",Number(e.target.value))} style={inp}/>
                </Field>
              </div>

              {/* Status */}
              <div style={{marginBottom:16}}>
                <label style={lbl}><CheckCircle2 size={10} color={C.muted}/>Status do Produto</label>
                <div style={{display:"flex",gap:8}}>
                  {([true,false] as const).map(v=>(
                    <button key={String(v)} onClick={()=>set("active",v)}
                      style={{flex:1,padding:"11px 16px",borderRadius:11,border:`1.5px solid ${form.active===v?(v?C.success:C.danger):C.border}`,background:form.active===v?(v?"#F0FDF4":"#FEF2F2"):"#F8FAFC",color:form.active===v?(v?C.success:C.danger):C.muted,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:7,transition:"all 0.15s"}}>
                      <span style={{fontSize:16}}>{v?"✓":"✗"}</span> {v?"Produto Ativo":"Inativo"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label style={lbl}><Sparkles size={10} color={C.muted}/>Tags e Destaques</label>
                <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap",minHeight:32}}>
                  {form.tags.length===0 && <span style={{fontSize:12,color:C.muted,alignSelf:"center"}}>Nenhuma tag adicionada</span>}
                  {form.tags.map(t=>(
                    <span key={t} style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:12,background:`${C.blueM}14`,color:C.blueM,border:`1px solid ${C.blueM}30`,borderRadius:20,padding:"4px 11px",fontWeight:600}}>
                      {t}
                      <button onClick={()=>set("tags",form.tags.filter(x=>x!==t))} style={{background:"none",border:"none",cursor:"pointer",color:C.blueM,lineHeight:0,padding:0,opacity:0.7}}><X size={10}/></button>
                    </span>
                  ))}
                </div>
                <div style={{display:"flex",gap:8}}>
                  <input value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(e.preventDefault(),addTag())} placeholder="Ex: Top Vendas, Promoção, Destaque, Novo…" style={{...inp,flex:1}}/>
                  <button onClick={addTag} style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"10px 16px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>+ Adicionar</button>
                </div>
              </div>
            </div>
          )}

          {/* ABA: ESPECIFICAÇÕES */}
          {tab==="specs" && (
            <div>
              <SectionTitle icon={<Ruler size={16} color="#8B5CF6"/>} title="Especificações Físicas" subtitle="Dimensões, materiais e propriedades do produto"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                <Field label="Cor / Acabamento" icon={<Palette size={10} color={C.muted}/>}>
                  <SelectCustom value={form.color} customValue={form.colorCustom} onChange={v=>set("color",v)} onCustomChange={v=>set("colorCustom",v)} options={COLORS} placeholder="Ex: Amadeirado Natural, Bicolor…"/>
                </Field>
                <Field label="Material Principal" icon={<Box size={10} color={C.muted}/>}>
                  <SelectCustom value={form.material} customValue={form.materialCustom} onChange={v=>set("material",v)} onCustomChange={v=>set("materialCustom",v)} options={MATERIALS} placeholder="Ex: MDF + Tampo de Vidro…"/>
                </Field>
                <Field label="Peso" icon={<Ruler size={10} color={C.muted}/>}>
                  <input value={form.weight} onChange={e=>set("weight",e.target.value)} placeholder="Ex: 12,5 kg" style={inp}/>
                </Field>
                <Field label="Dimensões (C×L×A)" icon={<Ruler size={10} color={C.muted}/>}>
                  <input value={form.dimensions} onChange={e=>set("dimensions",e.target.value)} placeholder="Ex: 180×60×75cm" style={inp}/>
                </Field>
                <Field label="Voltagem / Alimentação" icon={<Zap size={10} color={C.muted}/>}>
                  <SelectCustom value={form.voltage} customValue={form.voltageCustom} onChange={v=>set("voltage",v)} onCustomChange={v=>set("voltageCustom",v)} options={VOLTAGES} placeholder="Ex: 9V DC, PoE, Solar…"/>
                </Field>
                <Field label="Garantia" icon={<Shield size={10} color={C.muted}/>}>
                  <input value={form.warranty} onChange={e=>set("warranty",e.target.value)} placeholder="Ex: 12 meses, 2 anos, Sem garantia" style={inp}/>
                </Field>
              </div>

              <SectionTitle icon={<Star size={16} color="#F59E0B"/>} title="Avaliação e Características" subtitle="Nota do produto e lista de atributos técnicos"/>
              <div style={{marginBottom:12}}>
                <label style={lbl}><Star size={10} color={C.muted}/>Avaliação (0.0 – 5.0)</label>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <input type="range" min={0} max={5} step={0.1} value={form.rating} onChange={e=>set("rating",parseFloat(e.target.value))} style={{flex:1,accentColor:C.blueM}}/>
                  <div style={{background:`${C.blueM}14`,borderRadius:8,padding:"6px 14px",minWidth:52,textAlign:"center"}}>
                    <span style={{fontSize:15,fontWeight:900,color:C.blueM}}>{form.rating.toFixed(1)}</span>
                  </div>
                  <Stars rating={form.rating} size={13}/>
                </div>
              </div>
              <div>
                <label style={lbl}><Tag size={10} color={C.muted}/>Características Técnicas <span style={{fontWeight:400,textTransform:"none",letterSpacing:0,color:C.muted}}>(separadas por vírgula)</span></label>
                <textarea value={form.features} onChange={e=>set("features",e.target.value)}
                  placeholder="Ex: Full HD 1080p, HDMI, USB 3.0, Wi-Fi 5GHz, Bluetooth 5.0…"
                  style={{...inp,minHeight:80,resize:"vertical",lineHeight:1.7}}/>
                <p style={{fontSize:11,color:C.muted,margin:"4px 0 0",display:"flex",alignItems:"center",gap:4}}><Sparkles size={10}/>Cada item separado por vírgula vira um badge na visualização do produto.</p>
              </div>
            </div>
          )}

          {/* ABA: PREÇOS & ESTOQUE */}
          {tab==="pricing" && (
            <div>
              <SectionTitle icon={<DollarSign size={16} color={C.success}/>} title="Precificação" subtitle="Valores de venda, custo e margem de lucro"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
                <Field label="Preço de Venda (R$) *" icon={<DollarSign size={10} color={C.muted}/>}>
                  <input type="number" min={0} step={0.01} value={form.price||""} onChange={e=>set("price",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/>
                </Field>
                <Field label="Custo (R$)" icon={<DollarSign size={10} color={C.muted}/>}>
                  <input type="number" min={0} step={0.01} value={form.cost||""} onChange={e=>set("cost",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/>
                </Field>
              </div>

              {form.price > 0 && (
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:18}}>
                  {[
                    {label:"Margem Bruta",    value:`${margin.toFixed(1)}%`,                              color:margin>=40?C.success:margin>=20?"#D97706":C.danger, bg:margin>=40?"#F0FDF4":margin>=20?"#FFFBEB":"#FEF2F2"},
                    {label:"Lucro Unitário",  value:fmtBRL(profit),                                       color:C.success, bg:"#F0FDF4"},
                    {label:"Fator de Markup", value:`${form.cost>0?(form.price/form.cost).toFixed(2):"—"}x`, color:C.blueM, bg:"#EFF6FF"},
                  ].map(m=>(
                    <div key={m.label} style={{background:m.bg,borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
                      <p style={{fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.06em"}}>{m.label}</p>
                      <p style={{fontSize:20,fontWeight:900,color:m.color,margin:0}}>{m.value}</p>
                    </div>
                  ))}
                </div>
              )}

              <SectionTitle icon={<Warehouse size={16} color="#0891B2"/>} title="Controle de Estoque" subtitle="Quantidade disponível e alertas de reposição"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 80px",gap:12}}>
                <Field label="Qtd. em Estoque *" icon={<Warehouse size={10} color={C.muted}/>}>
                  <input type="number" min={0} value={form.stock||""} onChange={e=>set("stock",parseInt(e.target.value)||0)} placeholder="0" style={inp}/>
                </Field>
                <Field label="Estoque Mínimo (alerta)" icon={<AlertTriangle size={10} color={C.muted}/>}>
                  <input type="number" min={1} value={form.minStock||""} onChange={e=>set("minStock",parseInt(e.target.value)||1)} placeholder="5" style={inp}/>
                </Field>
                <Field label="Unidade" icon={<Box size={10} color={C.muted}/>}>
                  <SelectCustom value={form.unit} customValue={form.unitCustom} onChange={v=>set("unit",v)} onCustomChange={v=>set("unitCustom",v)} options={UNITS} placeholder="Ex: pç, m², lt…"/>
                </Field>
              </div>
              {form.stock > 0 && form.minStock > 0 && (
                <div style={{marginTop:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:11,color:C.muted}}>Nível de estoque atual</span>
                    <span style={{fontSize:11,fontWeight:700,color:stockCfg[stockStatus({...form,id:0})].color}}>{stockCfg[stockStatus({...form,id:0})].label}</span>
                  </div>
                  <div style={{height:6,borderRadius:6,background:"#F1F5F9",overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${Math.min((form.stock/Math.max(form.minStock*2,1))*100,100)}%`,background:stockCfg[stockStatus({...form,id:0})].color,borderRadius:6,transition:"width 0.5s"}}/>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ABA: DESCRIÇÃO */}
          {tab==="desc" && (
            <div>
              <SectionTitle icon={<FileText size={16} color="#6366F1"/>} title="Descrição do Produto" subtitle="Texto completo exibido na ficha técnica"/>
              <div>
                <label style={lbl}><FileText size={10} color={C.muted}/>Descrição Detalhada</label>
                <textarea value={form.description} onChange={e=>set("description",e.target.value)}
                  placeholder="Descreva o produto com todos os detalhes relevantes para o cliente…"
                  style={{...inp,minHeight:200,resize:"vertical",lineHeight:1.8}}/>
                <div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}>
                  <span style={{fontSize:11,color:C.muted}}>{form.description.length} caracteres</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{padding:"14px 26px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,flexShrink:0,background:"#F8FAFC",borderRadius:"0 0 24px 24px"}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:11,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          <button onClick={()=>{onSave(form);onClose();}}
            style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.blueM}44`}}>
            <Save size={14}/> {initial?.id ? "Salvar Alterações" : "Cadastrar Produto"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Lote ───────────────────────────────────────────────────────────────
function ModalBatch({ onClose, onSave }:{onClose:()=>void;onSave:(items:Omit<Product,"id">[])=>void}) {
  const [items, setItems] = useState<Omit<Product,"id">[]>([newProduct(), newProduct()]);
  const add    = () => setItems(v=>[...v, newProduct()]);
  const remove = (i:number) => setItems(v=>v.filter((_,j)=>j!==i));
  const setI   = <K extends keyof Omit<Product,"id">>(i:number, k:K, v:Omit<Product,"id">[K]) =>
    setItems(items => items.map((it,j) => j===i ? {...it,[k]:v} : it));

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.70)",backdropFilter:"blur(10px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bg,borderRadius:22,width:"100%",maxWidth:820,maxHeight:"90vh",display:"flex",flexDirection:"column",boxShadow:"0 24px 64px rgba(15,23,42,0.28)"}}>
        <div style={{padding:"20px 24px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:42,height:42,borderRadius:12,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Layers size={18} color={C.blueM}/>
            </div>
            <div>
              <h2 style={{fontSize:15,fontWeight:800,color:C.text,margin:0}}>Cadastro em Lote</h2>
              <p style={{fontSize:11,color:C.muted,margin:0}}>Adicione vários produtos da mesma categoria de uma só vez</p>
            </div>
          </div>
          <button onClick={onClose} style={{width:34,height:34,background:"#F1F5F9",border:"none",borderRadius:10,cursor:"pointer",color:C.sub,display:"flex",alignItems:"center",justifyContent:"center"}}><X size={16}/></button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 24px"}}>
          {items.map((item,i)=>(
            <div key={i} style={{background:"#F8FAFC",border:`1.5px solid ${C.border}`,borderRadius:14,padding:"16px",marginBottom:12,position:"relative"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:28,height:28,borderRadius:8,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <Package size={14} color={C.blueM}/>
                  </div>
                  <span style={{fontSize:13,fontWeight:700,color:C.blueM}}>Produto #{i+1}</span>
                  {item.name && <span style={{fontSize:12,color:C.muted}}>— {item.name}</span>}
                </div>
                {items.length>1 && (
                  <button onClick={()=>remove(i)} style={{background:"#FEF2F2",border:`1px solid #FECACA`,borderRadius:8,padding:"4px 10px",cursor:"pointer",color:C.danger,fontFamily:"inherit",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",gap:4}}>
                    <Trash2 size={11}/> Remover
                  </button>
                )}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"110px 1fr 1fr 1fr",gap:10}}>
                <div><label style={lbl}><Hash size={9} color={C.muted}/>Código</label><input value={item.code} onChange={e=>setI(i,"code",e.target.value)} placeholder="EX-001" style={inp}/></div>
                <div><label style={lbl}><Type size={9} color={C.muted}/>Nome *</label><input value={item.name} onChange={e=>setI(i,"name",e.target.value)} placeholder="Nome do produto" style={inp}/></div>
                <div>
                  <label style={lbl}><Tag size={9} color={C.muted}/>Categoria</label>
                  <select value={item.category} onChange={e=>setI(i,"category",e.target.value)} style={sel}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}><Building2 size={9} color={C.muted}/>Marca</label>
                  <select value={item.brand} onChange={e=>setI(i,"brand",e.target.value)} style={sel}>
                    {BRANDS.map(b=><option key={b}>{b}</option>)}
                  </select>
                </div>
                <div><label style={lbl}><DollarSign size={9} color={C.muted}/>Preço (R$)</label><input type="number" value={item.price||""} onChange={e=>setI(i,"price",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/></div>
                <div><label style={lbl}><DollarSign size={9} color={C.muted}/>Custo (R$)</label><input type="number" value={item.cost||""} onChange={e=>setI(i,"cost",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/></div>
                <div><label style={lbl}><Warehouse size={9} color={C.muted}/>Estoque</label><input type="number" value={item.stock||""} onChange={e=>setI(i,"stock",parseInt(e.target.value)||0)} placeholder="0" style={inp}/></div>
                <div><label style={lbl}><AlertTriangle size={9} color={C.muted}/>Mínimo</label><input type="number" value={item.minStock||""} onChange={e=>setI(i,"minStock",parseInt(e.target.value)||1)} placeholder="5" style={inp}/></div>
              </div>
            </div>
          ))}
          <button onClick={add} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"#EFF6FF",border:`2px dashed ${C.blueM}55`,borderRadius:12,padding:"14px",cursor:"pointer",color:C.blueM,fontSize:13,fontWeight:700,fontFamily:"inherit",marginTop:4}}>
            <Plus size={15}/> Adicionar mais um produto
          </button>
        </div>
        <div style={{padding:"16px 24px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,flexShrink:0,background:"#F8FAFC",borderRadius:"0 0 22px 22px"}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:11,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          <button onClick={()=>{onSave(items.filter(i=>i.name.trim()));onClose();}}
            style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.blueM}44`}}>
            <Save size={14}/> Cadastrar {items.filter(i=>i.name.trim()).length} Produto(s)
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, ok }: { msg:string; ok:boolean }) {
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:2000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:"#fff",border:"1px solid #EEF2F8",borderLeft:`4px solid ${ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text}}>
      {ok ? <CheckCircle2 size={15} color={C.success}/> : <AlertTriangle size={15} color={C.danger}/>} {msg}
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Produtos() {
  const { user } = useAuth();
  const isADM = user?.profile === "ADM";

  const [products,  setProducts]  = useState<Product[]>(INITIAL_PRODUCTS);
  const [search,    setSearch]    = useState("");
  const [catFilter, setCatFilter] = useState("Todas");
  const [viewMode,  setViewMode]  = useState<ViewMode>("grid");
  const [activeOnly,setActiveOnly]= useState(false);
  const [stFilter,  setStFilter]  = useState("Todos");
  const [sort,      setSort]      = useState<{col:string;dir:"asc"|"desc"}>({col:"name",dir:"asc"});
  const [modal,    setModal]    = useState<"new"|"edit"|"detail"|"batch"|null>(null);
  const [selected, setSelected] = useState<Product|null>(null);
  const [toast,    setToast]    = useState<{msg:string;ok:boolean}|null>(null);

  const showToast = (msg:string, ok=true) => { setToast({msg,ok}); setTimeout(()=>setToast(null),3200); };

  const filtered = useMemo(() => {
    let d = products
      .filter(p => catFilter==="Todas" || p.category===catFilter)
      .filter(p => !activeOnly || p.active)
      .filter(p => stFilter==="Todos" || stockStatus(p)===stFilter)
      .filter(p => {
        const q = search.toLowerCase();
        return p.name.toLowerCase().includes(q)||p.code.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)||p.model.toLowerCase().includes(q)||p.category.toLowerCase().includes(q);
      });
    return [...d].sort((a,b)=>{
      const av=(a as unknown as Record<string,unknown>)[sort.col];
      const bv=(b as unknown as Record<string,unknown>)[sort.col];
      if(av===bv) return 0;
      if(av==null && bv==null) return 0;
      if(av==null) return sort.dir==="asc"?-1:1;
      if(bv==null) return sort.dir==="asc"?1:-1;
      const comparison = typeof av==='string'&&typeof bv==='string' ? av.localeCompare(bv) : (av<bv?-1:1);
      return comparison*(sort.dir==="asc"?1:-1);
    });
  },[products,catFilter,activeOnly,stFilter,search,sort]);

  const toggleSort = (col:string) => setSort(s=>({col,dir:s.col===col&&s.dir==="asc"?"desc":"asc"}));

  const handleSave = (data:Omit<Product,"id">) => {
    if (modal==="edit"&&selected) { setProducts(p=>p.map(x=>x.id===selected.id?{...x,...data}:x)); showToast("Produto atualizado!"); }
    else { setProducts(p=>[{id:Date.now(),...data},...p]); showToast("Produto cadastrado!"); }
  };
  const handleBatch = (items:Omit<Product,"id">[]) => {
    setProducts(p=>[...items.map((it,i)=>({id:Date.now()+i,...it})),...p]);
    showToast(`${items.length} produto(s) cadastrado(s)!`);
  };
  const handleDelete = (p:Product) => { setProducts(prev=>prev.filter(x=>x.id!==p.id)); showToast("Produto removido.",false); };

  const kpis = useMemo(()=>({
    total:     products.length,
    ativos:    products.filter(p=>p.active).length,
    criticos:  products.filter(p=>["critical","out"].includes(stockStatus(p))).length,
    valorTotal:products.reduce((s,p)=>s+p.price*p.stock,0),
    cats:      new Set(products.map(p=>p.category)).size,
  }),[products]);

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%"}}>

      {(modal==="new"||modal==="edit") && (
        <ModalForm initial={modal==="edit"?selected:null} onClose={()=>{setModal(null);setSelected(null);}} onSave={handleSave}/>
      )}
      {modal==="detail"&&selected && (
        <ModalDetail p={selected} isADM={isADM} onClose={()=>{setModal(null);setSelected(null);}} onEdit={()=>setModal("edit")}/>
      )}
      {modal==="batch" && <ModalBatch onClose={()=>setModal(null)} onSave={handleBatch}/>}
      {toast && <Toast msg={toast.msg} ok={toast.ok}/>}

      {/* ── Hero Banner (mesmo padrão do Clientes) ── */}
      <div style={{
        background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,
        borderRadius:18, padding:"24px 28px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        marginBottom:22, gap:16, flexWrap:"wrap" as const,
        boxShadow:`0 8px 32px ${C.blue}33`, position:"relative", overflow:"hidden",
      }}>
        {/* Orbs decorativos */}
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>

        <div>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px"}}>
            Catálogo de <span style={{color:"#FDE68A"}}>Produtos</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/> {kpis.ativos} ativos em catálogo
            </span>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD"}}>
              <Package size={12}/> {kpis.total} produtos cadastrados
            </span>
          </div>
        </div>

        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const}}>
          <button style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            <Download size={14}/> Exportar
          </button>
          {isADM && (
            <>
              <button onClick={()=>setModal("batch")} style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                <Layers size={14}/> Cadastro em Lote
              </button>
              <button onClick={()=>setModal("new")}
                style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}
                onMouseEnter={e=>((e.currentTarget as HTMLElement).style.transform="translateY(-1px)")}
                onMouseLeave={e=>((e.currentTarget as HTMLElement).style.transform="translateY(0)")}>
                <Plus size={15}/> Novo Produto
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── KPIs (mesmo padrão do Clientes) ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22}}>
        <KpiCard label="Total de Produtos"    value={String(kpis.total)}                          icon="📦" accent={C.blueM}   trend={4.2}  trendNote="vs mês anterior"/>
        <KpiCard label="Produtos Ativos"      value={String(kpis.ativos)}                         icon="✅" accent={C.success}  trend={6.1}  trendNote="disponíveis"/>
        <KpiCard label="Críticos / Esgotados" value={String(kpis.criticos)}                       icon="🚨" accent={C.danger}   trend={-2.5} trendNote="precisam atenção"/>
        <KpiCard label="Categorias"           value={String(kpis.cats)}                           icon="🏷️" accent="#8B5CF6"   trend={0.0}  trendNote="tipos cadastrados"/>
        <KpiCard label="Valor em Catálogo"    value={`R$ ${(kpis.valorTotal/1000).toFixed(0)}k`} icon="💰" accent={C.orange}   trend={9.7}  trendNote="estoque × preço"/>
      </div>

      {kpis.criticos > 0 && (
        <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:12,padding:"12px 18px",marginBottom:18}}>
          <AlertTriangle size={16} color={C.danger}/>
          <span style={{fontSize:13,color:C.danger,fontWeight:600}}>{kpis.criticos} produto(s) com estoque crítico ou esgotado — reposição necessária!</span>
        </div>
      )}

      {/* ── Filtros (mesmo padrão do Clientes) ── */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
          <div style={{position:"relative",flex:"1 1 260px"}}>
            <Search size={14} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome, código, marca, modelo…"
              style={{...inp,paddingLeft:36}}
              onFocus={e=>(e.target.style.borderColor=C.blueM)} onBlur={e=>(e.target.style.borderColor="#E2E8F0")}/>
          </div>

          {/* Filtro estoque */}
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {(["Todos","ok","low","critical","out"] as const).map((s,i)=>{
              const labels:Record<string,string> = {Todos:"Todos",ok:"Normal",low:"Baixo",critical:"Crítico",out:"Esgotado"};
              return (
                <button key={s} onClick={()=>setStFilter(s)}
                  style={{padding:"9px 14px",border:"none",cursor:"pointer",background:stFilter===s?"#EFF6FF":"transparent",color:stFilter===s?C.blueM:C.sub,fontSize:12,fontWeight:stFilter===s?700:500,fontFamily:"inherit",borderRight:i<4?`1px solid ${C.border}`:"none",transition:"all 0.15s"}}>
                  {labels[s]}
                </button>
              );
            })}
          </div>

          <div style={{display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"0 12px"}}>
            <BarChart2 size={13} color={C.muted}/>
            <select value={catFilter} onChange={e=>setCatFilter(e.target.value)} style={{...sel,background:"transparent",border:"none",padding:"9px 0",width:"auto"}}>
              <option value="Todas">Todas as categorias</option>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>

          <button onClick={()=>setActiveOnly(v=>!v)}
            style={{display:"flex",alignItems:"center",gap:6,background:activeOnly?"#F0FDF4":C.card,border:`1px solid ${activeOnly?"#A7F3D0":C.border}`,borderRadius:10,padding:"9px 14px",color:activeOnly?C.success:C.sub,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
            <CheckCircle2 size={14}/> Apenas ativos
          </button>

          <button style={{display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit"}}>
            <RefreshCw size={12}/> Atualizar
          </button>

          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden",marginLeft:"auto"}}>
            {(["grid","list"] as const).map(v=>(
              <button key={v} onClick={()=>setViewMode(v)}
                style={{display:"flex",alignItems:"center",gap:5,padding:"9px 14px",border:"none",cursor:"pointer",background:viewMode===v?"#EFF6FF":"transparent",color:viewMode===v?C.blueM:C.sub,fontSize:12,fontWeight:viewMode===v?700:500,fontFamily:"inherit"}}>
                {v==="grid"?<Grid size={13}/>:<List size={13}/>}{v==="grid"?"Grid":"Lista"}
              </button>
            ))}
          </div>

          <span style={{fontSize:12,color:C.muted}}><strong style={{color:C.text}}>{filtered.length}</strong> produto(s)</span>
        </div>

        {/* Pills de categoria */}
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>
          {["Todas",...CATEGORIES].map(c=>{
            const active=catFilter===c;
            const color=c==="Todas"?C.blueM:(CAT_COLOR[c]??C.blueM);
            return (
              <button key={c} onClick={()=>setCatFilter(c)}
                style={{display:"flex",alignItems:"center",gap:5,padding:"5px 13px",borderRadius:20,border:`1px solid ${active?color:C.border}`,background:active?`${color}18`:C.card,color:active?color:C.sub,fontSize:12,fontWeight:active?700:500,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                <Tag size={10}/>{c}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Grid ── */}
      {viewMode==="grid" && (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))",gap:14}}>
          {filtered.length===0 && (
            <div style={{gridColumn:"1/-1",textAlign:"center",padding:"48px",color:C.muted,fontSize:14}}>
              <div style={{fontSize:40,marginBottom:12}}>🔍</div>Nenhum produto encontrado
            </div>
          )}
          {filtered.map(p=>{
            const cc=CAT_COLOR[p.category]??C.blueM;
            const st=stockStatus(p);
            const cfg=stockCfg[st];
            const margin=p.price>0?((p.price-p.cost)/p.price*100).toFixed(0):"0";
            const displayBrand=p.brand==="Outros"?(p.brandCustom||p.brand):p.brand;
            return (
              <div key={p.id}
                style={{background:C.card,border:`1.5px solid ${st==="out"?"#C4B5FD":st==="critical"?"#FECACA":C.border}`,borderRadius:16,display:"flex",flexDirection:"column",position:"relative",boxShadow:"0 1px 8px rgba(15,23,42,0.06)",transition:"all 0.2s",overflow:"hidden"}}
                onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(-2px)";(e.currentTarget as HTMLElement).style.boxShadow=`0 8px 28px ${cc}20`;}}
                onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(0)";(e.currentTarget as HTMLElement).style.boxShadow="0 1px 8px rgba(15,23,42,0.06)";}}>
                <div style={{height:4,background:cc,borderRadius:"16px 16px 0 0"}}/>
                {st==="out" && (
                  <div style={{position:"absolute",top:14,left:0,right:0,display:"flex",justifyContent:"center",zIndex:2}}>
                    <span style={{background:"#7C3AED",color:"#fff",fontSize:10,fontWeight:800,padding:"3px 12px",borderRadius:20,letterSpacing:"0.06em"}}>⚠ ESGOTADO</span>
                  </div>
                )}
                <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10,flex:1}}>
                  <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
                    <div style={{width:44,height:44,borderRadius:12,background:`${cc}14`,border:`1px solid ${cc}22`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      <Package size={20} color={cc}/>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                      <div style={{width:8,height:8,borderRadius:"50%",background:p.active?C.success:"#94A3B8"}}/>
                      <span style={{fontSize:10,fontWeight:700,color:cfg.color,background:cfg.bg,border:`1px solid ${cfg.border}`,borderRadius:20,padding:"2px 7px"}}>{cfg.label}</span>
                    </div>
                  </div>
                  <div>
                    <code style={{fontSize:10,color:cc,background:`${cc}12`,borderRadius:5,padding:"1px 6px",fontWeight:700}}>{p.code}</code>
                    <p style={{fontSize:14,fontWeight:700,color:C.text,margin:"5px 0 2px",lineHeight:1.3}}>{p.name}</p>
                    <p style={{fontSize:11,color:C.muted,margin:0}}>{displayBrand} · {p.model||p.subcategory}</p>
                  </div>
                  <Stars rating={p.rating}/>
                  {p.tags.length>0 && (
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      {p.tags.map(t=><span key={t} style={{fontSize:10,fontWeight:700,background:`${C.blueM}14`,color:C.blueM,borderRadius:20,padding:"2px 7px"}}>{t}</span>)}
                    </div>
                  )}
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginTop:"auto"}}>
                    <div>
                      <p style={{fontSize:18,fontWeight:900,color:C.success,margin:0}}>{fmtBRL(p.price)}</p>
                      <p style={{fontSize:11,color:C.muted,margin:0}}>Margem: <span style={{color:C.orange,fontWeight:700}}>{margin}%</span></p>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <p style={{fontSize:16,fontWeight:800,color:cfg.color,margin:0}}>{p.stock}</p>
                      <p style={{fontSize:10,color:C.muted,margin:0}}>{p.unit} em estoque</p>
                      {st==="low"&&<p style={{fontSize:9,color:"#D97706",margin:0,fontWeight:600}}>mín: {p.minStock}</p>}
                    </div>
                  </div>
                  <div style={{height:3,borderRadius:3,background:"#F1F5F9",overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${Math.min((p.stock/Math.max(p.minStock*2,1))*100,100)}%`,background:cfg.color,borderRadius:3,transition:"width 0.5s"}}/>
                  </div>
                  <div style={{display:"flex",gap:6,paddingTop:6,borderTop:`1px solid ${C.border}`}} onClick={e=>e.stopPropagation()}>
                    <button onClick={()=>{setSelected(p);setModal("detail");}}
                      style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,background:"#EFF6FF",border:`1px solid #BFDBFE`,borderRadius:8,padding:"7px",cursor:"pointer",color:C.blueM,fontSize:12,fontWeight:600,fontFamily:"inherit"}}>
                      <Eye size={13}/> Ver
                    </button>
                    {isADM && (
                      <>
                        <button onClick={()=>{setSelected(p);setModal("edit");}}
                          style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:8,padding:"7px",cursor:"pointer",color:"#D97706",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>
                          <Edit2 size={13}/> Editar
                        </button>
                        <button onClick={()=>handleDelete(p)}
                          style={{display:"flex",alignItems:"center",justifyContent:"center",background:"#FEF2F2",border:`1px solid #FECACA`,borderRadius:8,padding:"7px 9px",cursor:"pointer",color:C.danger,fontFamily:"inherit"}}>
                          <Trash2 size={13}/>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── List ── */}
      {viewMode==="list" && (
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,overflow:"hidden",boxShadow:"0 1px 8px rgba(15,23,42,0.06)"}}>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
              <thead>
                <tr style={{background:"#F8FAFC"}}>
                  {[{h:"Código",col:"code"},{h:"Produto",col:"name"},{h:"Categoria",col:"category"},{h:"Marca",col:"brand"},{h:"Preço",col:"price"},{h:"Margem",col:null},{h:"Estoque",col:"stock"},{h:"Status",col:"active"},{h:"Avaliação",col:"rating"},{h:"",col:null}].map(({h,col})=>(
                    <th key={h} onClick={()=>col&&toggleSort(col)}
                      style={{padding:"11px 14px",textAlign:"left",fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.07em",cursor:col?"pointer":"default",whiteSpace:"nowrap",userSelect:"none",borderBottom:`1px solid ${C.border}`}}>
                      <span style={{display:"inline-flex",alignItems:"center",gap:4}}>
                        {h}
                        {col&&<span style={{display:"inline-flex",flexDirection:"column",verticalAlign:"middle"}}>
                          <ChevronUp size={9} color={sort.col===col&&sort.dir==="asc"?C.blueM:"#CBD5E1"}/>
                          <ChevronDown size={9} color={sort.col===col&&sort.dir==="desc"?C.blueM:"#CBD5E1"} style={{marginTop:-2}}/>
                        </span>}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length===0&&<tr><td colSpan={10} style={{padding:48,textAlign:"center",color:C.muted,fontSize:14}}><div style={{fontSize:36,marginBottom:10}}>🔍</div>Nenhum produto encontrado</td></tr>}
                {filtered.map((p,i)=>{
                  const cc=CAT_COLOR[p.category]??C.blueM;
                  const st=stockStatus(p);
                  const cfg=stockCfg[st];
                  const margin=p.price>0?((p.price-p.cost)/p.price*100).toFixed(0):"0";
                  const displayBrand=p.brand==="Outros"?(p.brandCustom||p.brand):p.brand;
                  return (
                    <tr key={p.id}
                      style={{borderBottom:`1px solid ${C.bg}`,background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}
                      onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                      onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=i%2===0?C.card:"#FAFBFF")}>
                      <td style={{padding:"12px 14px"}}><code style={{fontSize:12,color:cc,background:`${cc}12`,borderRadius:5,padding:"2px 7px",fontWeight:700}}>{p.code}</code></td>
                      <td style={{padding:"12px 14px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          {st==="out"&&<TrendingDown size={13} color="#7C3AED"/>}
                          <div>
                            <p style={{fontSize:13,fontWeight:600,color:C.text,margin:"0 0 1px"}}>{p.name}</p>
                            <p style={{fontSize:11,color:C.muted,margin:0}}>{displayBrand} · {p.model||p.year}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{padding:"12px 14px"}}><span style={{fontSize:11,fontWeight:700,color:cc,background:`${cc}14`,borderRadius:20,padding:"3px 10px"}}>{p.category}</span></td>
                      <td style={{padding:"12px 14px",fontSize:13,color:C.sub}}>{displayBrand}</td>
                      <td style={{padding:"12px 14px",fontSize:14,fontWeight:800,color:C.success}}>{fmtBRL(p.price)}</td>
                      <td style={{padding:"12px 14px",fontSize:13,fontWeight:700,color:C.orange}}>{margin}%</td>
                      <td style={{padding:"12px 14px"}}>
                        <div>
                          <span style={{fontSize:14,fontWeight:800,color:cfg.color}}>{p.stock} <span style={{fontSize:10,color:C.muted,fontWeight:400}}>{p.unit}</span></span>
                          <div style={{height:3,borderRadius:3,background:"#F1F5F9",overflow:"hidden",marginTop:3,width:60}}>
                            <div style={{height:"100%",width:`${Math.min((p.stock/Math.max(p.minStock*2,1))*100,100)}%`,background:cfg.color}}/>
                          </div>
                        </div>
                      </td>
                      <td style={{padding:"12px 14px"}}>
                        <span style={{fontSize:11,fontWeight:700,color:cfg.color,background:cfg.bg,border:`1px solid ${cfg.border}`,borderRadius:20,padding:"3px 10px",display:"inline-block",whiteSpace:"nowrap"}}>{cfg.label}</span>
                      </td>
                      <td style={{padding:"12px 14px"}}><Stars rating={p.rating}/></td>
                      <td style={{padding:"12px 14px"}}>
                        <div style={{display:"flex",gap:6}}>
                          <button onClick={()=>{setSelected(p);setModal("detail");}} style={{background:"#EFF6FF",border:`1px solid #BFDBFE`,borderRadius:8,padding:"5px 10px",cursor:"pointer",color:C.blueM,fontSize:12,fontFamily:"inherit",fontWeight:600,display:"flex",alignItems:"center",gap:4}}><Eye size={12}/> Ver</button>
                          {isADM&&(
                            <>
                              <button onClick={()=>{setSelected(p);setModal("edit");}} style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:8,padding:"5px 8px",cursor:"pointer",color:"#D97706",fontFamily:"inherit"}}><Edit2 size={12}/></button>
                              <button onClick={()=>handleDelete(p)} style={{background:"#FEF2F2",border:`1px solid #FECACA`,borderRadius:8,padding:"5px 8px",cursor:"pointer",color:C.danger,fontFamily:"inherit"}}><Trash2 size={12}/></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{padding:"13px 18px",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:"#F8FAFC"}}>
            <span style={{fontSize:12,color:C.sub}}>
              Exibindo <strong style={{color:C.text}}>{filtered.length}</strong> de <strong style={{color:C.text}}>{products.length}</strong> produtos
            </span>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>
              Atualizado agora mesmo
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media(max-width:960px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr 1fr !important}
        }
        @media(max-width:520px){
          div[style*="repeat(auto-fit,minmax(200px"]{grid-template-columns:1fr !important}
        }
      `}</style>
    </div>
  );
}