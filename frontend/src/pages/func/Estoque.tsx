// src/pages/func/Estoque.tsx
import { useState, useMemo } from "react";
import {
  Plus, Filter, Download, RefreshCw, AlertTriangle,
  TrendingDown, TrendingUp, Eye, ChevronUp, ChevronDown, Search,
  Package, Warehouse, X, BarChart3, Bell,
  ArrowUpRight, ArrowDownRight, Minus, MapPin,
  CheckCircle2, Clock, Zap, ShieldAlert, BoxSelect,
  SlidersHorizontal, History, Activity,
} from "lucide-react";

// ─── Paleta do sistema ────────────────────────────────────────────────────────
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
  warn:   "#F59E0B",
  purple: "#8B5CF6",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type StockStatus = "ok"|"low"|"critical"|"excess";
interface StockItem {
  id:number; code:string; name:string; category:string;
  qty:number; min:number; max:number; unit:string;
  cost:number; price:number; location:string;
  status:StockStatus; supplier:string;
  lastEntry:string; lastExit:string;
  history:number[];
  turnover:number;
}

// ─── Mock ─────────────────────────────────────────────────────────────────────
const MOCK: StockItem[] = [
  { id:1,  code:"ANT-001", name:"Antena Parabólica 90cm",  category:"Antenas",    qty:3,   min:10, max:50,  unit:"un", cost:189.90, price:349.90, location:"A1-01", status:"critical", supplier:"Inova Dist.",  lastEntry:"28/02/2025", lastExit:"05/03/2025", history:[12,10,8,6,5,4,3],    turnover:8.2 },
  { id:2,  code:"REC-002", name:"Receptor Digital HD",     category:"Receptores", qty:7,   min:10, max:40,  unit:"un", cost:299.00, price:499.90, location:"B2-03", status:"low",      supplier:"Azamerica BR", lastEntry:"01/03/2025", lastExit:"04/03/2025", history:[15,14,12,11,10,8,7],  turnover:5.4 },
  { id:3,  code:"CAB-003", name:"Cabo Coaxial RG6",        category:"Cabos",      qty:9,   min:10, max:30,  unit:"rl", cost:87.50,  price:159.90, location:"C1-02", status:"low",      supplier:"Furukawa SP",  lastEntry:"25/02/2025", lastExit:"03/03/2025", history:[18,16,14,12,11,10,9], turnover:6.1 },
  { id:4,  code:"SUP-004", name:"Suporte TV 55\"",         category:"Suportes",   qty:15,  min:5,  max:25,  unit:"un", cost:79.90,  price:129.90, location:"D3-01", status:"ok",       supplier:"Multivisão",   lastEntry:"20/02/2025", lastExit:"02/03/2025", history:[14,14,15,16,15,15,15],turnover:3.2 },
  { id:5,  code:"LNB-005", name:"LNB Banda KU Universal",  category:"Antenas",    qty:22,  min:10, max:40,  unit:"un", cost:34.90,  price:59.90,  location:"A1-04", status:"ok",       supplier:"Inova Dist.",  lastEntry:"15/02/2025", lastExit:"01/03/2025", history:[20,21,22,23,22,22,22],turnover:4.8 },
  { id:6,  code:"CAB-006", name:"Cabo HDMI 5m Premium",    category:"Cabos",      qty:48,  min:15, max:40,  unit:"un", cost:39.90,  price:79.90,  location:"C2-01", status:"excess",   supplier:"Vinik Cabos",  lastEntry:"10/02/2025", lastExit:"28/02/2025", history:[40,42,44,46,47,48,48],turnover:1.9 },
  { id:7,  code:"ANT-007", name:"Antena Digital Interna",  category:"Antenas",    qty:18,  min:8,  max:30,  unit:"un", cost:49.90,  price:89.90,  location:"A2-02", status:"ok",       supplier:"Aquário Tec.", lastEntry:"18/02/2025", lastExit:"03/03/2025", history:[22,21,20,20,19,18,18],turnover:5.7 },
  { id:8,  code:"REC-008", name:"Receptor IPTV 4K Ultra",  category:"Receptores", qty:12,  min:5,  max:20,  unit:"un", cost:459.00, price:749.00, location:"B1-01", status:"ok",       supplier:"Megabox BR",   lastEntry:"22/02/2025", lastExit:"04/03/2025", history:[10,11,12,12,13,12,12],turnover:7.3 },
  { id:9,  code:"SUP-009", name:"Suporte de Parede Fixo",  category:"Suportes",   qty:31,  min:10, max:30,  unit:"un", cost:59.90,  price:99.90,  location:"D2-03", status:"excess",   supplier:"Multivisão",   lastEntry:"05/02/2025", lastExit:"20/02/2025", history:[28,29,30,31,31,31,31],turnover:1.2 },
  { id:10, code:"CAB-010", name:"Conector F Compressão",   category:"Acessórios", qty:120, min:50, max:200, unit:"cx", cost:24.90,  price:49.90,  location:"C1-05", status:"ok",       supplier:"Cabletech",    lastEntry:"01/03/2025", lastExit:"05/03/2025", history:[100,105,110,115,118,120,120],turnover:9.1 },
];

const STATUS_CFG: Record<StockStatus,{label:string;color:string;bg:string;border:string;icon:React.ReactNode}> = {
  critical:{label:"Crítico", color:C.danger,  bg:"#FEF2F2", border:"#FECACA", icon:<ShieldAlert size={10}/>},
  low:     {label:"Baixo",   color:C.warn,    bg:"#FFFBEB", border:"#FDE68A", icon:<TrendingDown size={10}/>},
  ok:      {label:"Normal",  color:C.success, bg:"#F0FDF4", border:"#A7F3D0", icon:<CheckCircle2 size={10}/>},
  excess:  {label:"Excesso", color:C.purple,  bg:"#F5F3FF", border:"#DDD6FE", icon:<TrendingUp size={10}/>},
};

const CAT_COLOR: Record<string,string> = {
  Antenas:"#2563EB", Receptores:"#8B5CF6", Cabos:"#F59E0B",
  Suportes:"#10B981", Acessórios:"#0891B2",
};

const fmt = (v:number) => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

// ─── Sparkline ────────────────────────────────────────────────────────────────
function Sparkline({data,color,height=28,width=64}:{data:number[];color:string;height?:number;width?:number}) {
  if(!data||data.length<2) return null;
  const mn=Math.min(...data), mx=Math.max(...data), range=mx-mn||1;
  const pts=data.map((v,i)=>`${(i/(data.length-1))*width},${height-((v-mn)/range)*(height-4)-2}`).join(" ");
  const area=`${pts} ${width},${height} 0,${height}`;
  const uid=color.replace(/[^a-z0-9]/gi,"");
  return (
    <svg width={width} height={height} style={{display:"block",flexShrink:0}}>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.02"/>
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#g${uid})`}/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={(data.length-1)/(data.length-1)*width} cy={height-((data[data.length-1]-mn)/range)*(height-4)-2} r="2.5" fill={color}/>
    </svg>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({label,value,icon,accent,trend,trendNote,sub}:{label:string;value:string;icon:string;accent:string;trend:number;trendNote:string;sub?:string}) {
  const [hov,setHov]=useState(false);
  const up=trend>=0;
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:C.card,borderRadius:16,padding:"20px 20px 16px",border:`1px solid ${hov?accent+"55":C.border}`,boxShadow:hov?`0 8px 28px ${accent}18`:"0 1px 4px rgba(15,23,42,0.06)",display:"flex",flexDirection:"column",gap:12,transition:"all 0.22s",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0"}}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div style={{width:42,height:42,borderRadius:11,background:`${accent}14`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{icon}</div>
        <span style={{display:"flex",alignItems:"center",gap:3,fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
          {up?<ArrowUpRight size={10}/>:<ArrowDownRight size={10}/>}{up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{fontSize:26,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>{value}</div>
        {sub&&<div style={{fontSize:11,color:C.muted,marginTop:3}}>{sub}</div>}
        <div style={{fontSize:12,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{height:3,borderRadius:3,background:C.border,flex:1,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,background:`linear-gradient(90deg,${accent},${accent}aa)`,borderRadius:3,transition:"width 0.7s"}}/>
        </div>
        <span style={{fontSize:10,color:C.muted,whiteSpace:"nowrap"as const}}>{trendNote}</span>
      </div>
    </div>
  );
}

// ─── Modal Detalhes ───────────────────────────────────────────────────────────
function ModalDetail({item,onClose}:{item:StockItem;onClose:()=>void}) {
  const st=STATUS_CFG[item.status];
  const pct=Math.min((item.qty/item.max)*100,100);
  const margin=((item.price-item.cost)/item.price*100).toFixed(1);
  const cc=CAT_COLOR[item.category]??C.blueM;
  const val=item.qty*item.cost;
  const trend7=item.history[6]-item.history[0];

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.65)",backdropFilter:"blur(10px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:22,width:"100%",maxWidth:600,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 28px 72px rgba(15,23,42,0.24)"}}>

        {/* Header */}
        <div style={{background:`linear-gradient(130deg,${C.blue},${C.blueM})`,padding:"22px 26px",borderRadius:"22px 22px 0 0",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",right:-20,top:-20,width:130,height:130,borderRadius:"50%",background:"rgba(255,255,255,0.07)"}}/>
          <div style={{position:"absolute",left:-15,bottom:-25,width:90,height:90,borderRadius:"50%",background:`${C.orange}18`}}/>
          <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.16)",border:"none",borderRadius:9,width:32,height:32,cursor:"pointer",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <X size={15}/>
          </button>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:52,height:52,borderRadius:15,background:"rgba(255,255,255,0.18)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <Package size={24} color="#fff"/>
            </div>
            <div>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                <code style={{fontSize:11,background:"rgba(255,255,255,0.20)",color:"#fff",borderRadius:6,padding:"2px 9px",fontWeight:700}}>{item.code}</code>
                <span style={{fontSize:11,fontWeight:700,background:st.bg,color:st.color,borderRadius:20,padding:"2px 9px",display:"flex",alignItems:"center",gap:4}}>{st.icon}{st.label}</span>
              </div>
              <p style={{fontSize:17,fontWeight:800,color:"#fff",margin:"0 0 4px",lineHeight:1.2}}>{item.name}</p>
              <p style={{fontSize:12,color:"#BAE6FD",margin:0,display:"flex",alignItems:"center",gap:5}}>
                <MapPin size={11}/>{item.location} · {item.supplier}
              </p>
            </div>
          </div>
        </div>

        <div style={{padding:"22px 26px"}}>

          {/* Barra de nível */}
          <div style={{marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
              <span style={{fontSize:12,fontWeight:700,color:C.sub}}>Nível de Estoque</span>
              <span style={{fontSize:12,fontWeight:700,color:st.color}}>{item.qty} / {item.max} {item.unit}</span>
            </div>
            <div style={{height:10,borderRadius:10,background:"#F1F5F9",overflow:"hidden",position:"relative"}}>
              <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${st.color},${st.color}bb)`,borderRadius:10,transition:"width 0.8s"}}/>
              <div style={{position:"absolute",top:0,bottom:0,left:`${(item.min/item.max)*100}%`,width:2,background:`${C.warn}cc`}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
              <span style={{fontSize:10,color:C.muted}}>0</span>
              <span style={{fontSize:10,color:C.warn,fontWeight:600}}>Mín: {item.min}</span>
              <span style={{fontSize:10,color:C.muted}}>Máx: {item.max}</span>
            </div>
          </div>

          {/* Métricas 3x2 */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
            {[
              {l:"Custo Unit.",  v:fmt(item.cost),       c:C.text,    e:"💵"},
              {l:"Preço Venda",  v:fmt(item.price),      c:C.success, e:"💰"},
              {l:"Margem Bruta", v:`${margin}%`,          c:C.warn,    e:"📊"},
              {l:"Valor em Stk", v:fmt(val),             c:C.blueM,   e:"🏦"},
              {l:"Giro Mensal",  v:`${item.turnover}x`,  c:C.purple,  e:"🔄"},
              {l:"Localização",  v:item.location,        c:C.text,    e:"📍"},
            ].map(d=>(
              <div key={d.l} style={{background:"#F8FAFC",borderRadius:12,padding:"12px 14px"}}>
                <div style={{fontSize:16,marginBottom:4}}>{d.e}</div>
                <p style={{fontSize:10,color:C.muted,margin:"0 0 3px",textTransform:"uppercase"as const,letterSpacing:"0.07em"}}>{d.l}</p>
                <p style={{fontSize:14,fontWeight:800,color:d.c,margin:0}}>{d.v}</p>
              </div>
            ))}
          </div>

          {/* Sparkline 7 dias */}
          <div style={{background:"#F8FAFC",borderRadius:14,padding:"16px",marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <div style={{display:"flex",alignItems:"center",gap:7}}>
                <Activity size={14} color={C.blueM}/>
                <span style={{fontSize:12,fontWeight:700,color:C.text}}>Histórico — últimos 7 dias</span>
              </div>
              <span style={{fontSize:11,color:trend7>0?C.success:trend7<0?C.danger:C.muted,fontWeight:600,display:"flex",alignItems:"center",gap:3}}>
                {trend7>0?<ArrowUpRight size={11}/>:trend7<0?<ArrowDownRight size={11}/>:<Minus size={11}/>}
                {trend7>0?"+":""}{trend7} {item.unit}
              </span>
            </div>
            <Sparkline data={item.history} color={cc} height={44} width={520}/>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
              {["D-6","D-5","D-4","D-3","D-2","D-1","Hoje"].map((d,i)=>(
                <span key={i} style={{fontSize:9,color:C.muted,flex:1,textAlign:"center"as const}}>{d}</span>
              ))}
            </div>
          </div>

          {/* Movimentações */}
          <div style={{background:"#F8FAFC",borderRadius:14,padding:"16px",marginBottom:18}}>
            <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
              <History size={14} color={C.blueM}/>
              <span style={{fontSize:12,fontWeight:700,color:C.text}}>Últimas Movimentações</span>
            </div>
            {[
              {tipo:"Entrada",data:item.lastEntry,qty:`+${Math.floor(item.max*0.4)}`,color:C.success,bg:"#F0FDF4",Icon:ArrowUpRight},
              {tipo:"Saída",  data:item.lastExit, qty:`-${Math.floor(item.max*0.1)}`,color:C.danger, bg:"#FEF2F2",Icon:ArrowDownRight},
            ].map((m,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",background:m.bg,borderRadius:10,marginBottom:i===0?6:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:30,height:30,borderRadius:9,background:m.color+"20",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <m.Icon size={13} color={m.color}/>
                  </div>
                  <div>
                    <p style={{fontSize:12,fontWeight:700,color:C.text,margin:0}}>{m.tipo}</p>
                    <p style={{fontSize:10,color:C.muted,margin:0}}>{m.data}</p>
                  </div>
                </div>
                <span style={{fontSize:14,fontWeight:900,color:m.color}}>{m.qty} {item.unit}</span>
              </div>
            ))}
          </div>

          {/* Ações */}
          <div style={{display:"flex",gap:10,paddingTop:16,borderTop:`1px solid ${C.border}`}}>
            <button style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blueM}33`}}>
              <Plus size={14}/> Registrar Entrada
            </button>
            <button style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:10,padding:"12px",color:"#D97706",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
              <ArrowDownRight size={14}/> Registrar Saída
            </button>
            <button onClick={onClose} style={{padding:"12px 18px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Fechar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Painel de Alertas (drawer lateral) ──────────────────────────────────────
function AlertPanel({items,onClose}:{items:StockItem[];onClose:()=>void}) {
  const alerts=items.filter(i=>i.status!=="ok");
  return (
    <div style={{position:"fixed",top:0,right:0,bottom:0,width:340,background:C.card,boxShadow:"-6px 0 36px rgba(15,23,42,0.14)",zIndex:900,display:"flex",flexDirection:"column",borderLeft:`1px solid ${C.border}`}}>
      <div style={{padding:"20px 20px 14px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:9}}>
          <div style={{width:36,height:36,borderRadius:11,background:"#FEF2F2",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <Bell size={16} color={C.danger}/>
          </div>
          <div>
            <p style={{fontSize:14,fontWeight:800,color:C.text,margin:0}}>Central de Alertas</p>
            <p style={{fontSize:11,color:C.muted,margin:0}}>{alerts.length} itens precisam de atenção</p>
          </div>
        </div>
        <button onClick={onClose} style={{background:"#F1F5F9",border:"none",borderRadius:9,width:30,height:30,cursor:"pointer",color:C.sub,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <X size={14}/>
        </button>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"14px 16px"}}>
        {alerts.length===0&&(
          <div style={{textAlign:"center",padding:"40px 20px",color:C.muted}}>
            <CheckCircle2 size={40} color="#A7F3D0" style={{margin:"0 auto 12px",display:"block"}}/>
            <p style={{fontWeight:700,color:C.success,margin:"0 0 4px"}}>Tudo em ordem!</p>
            <p style={{fontSize:12,margin:0}}>Nenhum alerta no momento.</p>
          </div>
        )}
        {alerts.map(item=>{
          const st=STATUS_CFG[item.status];
          const pct=Math.min((item.qty/item.max)*100,100);
          return (
            <div key={item.id} style={{background:st.bg,border:`1px solid ${st.border}`,borderRadius:13,padding:"14px",marginBottom:10}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8,marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:32,height:32,borderRadius:9,background:st.color+"22",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <Package size={14} color={st.color}/>
                  </div>
                  <div>
                    <p style={{fontSize:12,fontWeight:700,color:C.text,margin:"0 0 2px"}}>{item.name}</p>
                    <code style={{fontSize:10,color:st.color,background:st.color+"18",borderRadius:5,padding:"1px 6px",fontWeight:700}}>{item.code}</code>
                  </div>
                </div>
                <span style={{fontSize:10,fontWeight:700,color:st.color,background:"#fff",borderRadius:20,padding:"2px 8px",whiteSpace:"nowrap"as const,display:"flex",alignItems:"center",gap:3,border:`1px solid ${st.border}`,flexShrink:0}}>
                  {st.icon}{st.label}
                </span>
              </div>
              <div>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:10,color:C.muted}}>Estoque atual</span>
                  <span style={{fontSize:10,fontWeight:700,color:st.color}}>{item.qty} / {item.max} {item.unit}</span>
                </div>
                <div style={{height:5,borderRadius:5,background:"rgba(255,255,255,0.6)",overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:st.color,borderRadius:5}}/>
                </div>
              </div>
              {item.status==="critical"&&(
                <div style={{marginTop:8,display:"flex",alignItems:"center",gap:5,fontSize:11,color:st.color,fontWeight:700}}>
                  <Zap size={11}/> Solicitar reposição urgente
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{padding:"14px 16px",borderTop:`1px solid ${C.border}`,background:"#F8FAFC"}}>
        <button style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
          <Download size={14}/> Exportar Relatório de Alertas
        </button>
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Estoque() {
  const [search,    setSearch]    = useState("");
  const [category,  setCategory]  = useState("Todas");
  const [statusF,   setStatusF]   = useState("Todos");
  const [sort,      setSort]      = useState<{col:keyof StockItem;dir:"asc"|"desc"}>({col:"name",dir:"asc"});
  const [selected,  setSelected]  = useState<StockItem|null>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const [refreshing,setRefreshing]= useState(false);
  const [refreshTime,setRefreshTime]=useState(()=>new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}));

  const handleRefresh=()=>{
    setRefreshing(true);
    setTimeout(()=>{setRefreshing(false);setRefreshTime(new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}));},1200);
  };

  const filtered = useMemo(()=>MOCK
    .filter(i=>category==="Todas"||i.category===category)
    .filter(i=>statusF==="Todos"||i.status===statusF)
    .filter(i=>i.name.toLowerCase().includes(search.toLowerCase())||i.code.toLowerCase().includes(search.toLowerCase())||i.supplier.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>{const av=a[sort.col],bv=b[sort.col];if(av===bv)return 0;return(av<bv?-1:1)*(sort.dir==="asc"?1:-1);}),
    [search,category,statusF,sort]);

  const critical=MOCK.filter(i=>i.status==="critical").length;
  const low=MOCK.filter(i=>i.status==="low").length;
  const excess=MOCK.filter(i=>i.status==="excess").length;
  const total=MOCK.reduce((s,i)=>s+i.qty,0);
  const value=MOCK.reduce((s,i)=>s+i.qty*i.cost,0);
  const alertCount=critical+low;

  const toggleSort=(col:keyof StockItem)=>setSort(s=>s.col===col?{...s,dir:s.dir==="asc"?"desc":"asc"}:{col,dir:"asc"});
  const CATEGORIES=["Todas","Antenas","Receptores","Cabos","Suportes","Acessórios"];

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%",transition:"margin-right 0.3s",marginRight:alertOpen?344:0}}>

      {selected&&<ModalDetail item={selected} onClose={()=>setSelected(null)}/>}
      {alertOpen&&<AlertPanel items={MOCK} onClose={()=>setAlertOpen(false)}/>}

      {/* ── Hero Banner ── */}
      <div style={{background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 55%,${C.blueM} 100%)`,borderRadius:18,padding:"22px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,gap:16,flexWrap:"wrap"as const,boxShadow:`0 8px 32px ${C.blue}33`,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:110,height:110,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>
        <div>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 8px",letterSpacing:"-0.3px"}}>
            Controle de <span style={{color:"#FDE68A"}}>Estoque</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80",boxShadow:"0 0 6px #4ADE80"}}/> {total.toLocaleString("pt-BR")} itens em estoque
            </span>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD"}}>
              <Warehouse size={12}/> {MOCK.length} SKUs monitorados
            </span>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD"}}>
              <Clock size={12}/> Sincronizado às {refreshTime}
            </span>
          </div>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"as const}}>
          {alertCount>0&&(
            <button onClick={()=>setAlertOpen(v=>!v)}
              style={{display:"flex",alignItems:"center",gap:7,background:alertOpen?"rgba(239,68,68,0.35)":"rgba(239,68,68,0.2)",color:"#FCA5A5",border:`1.5px solid ${alertOpen?"rgba(239,68,68,0.6)":"rgba(239,68,68,0.35)"}`,borderRadius:11,padding:"11px 16px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",position:"relative"as const}}>
              <Bell size={14}/>
              {alertCount} Alertas
              <span style={{position:"absolute"as const,top:-5,right:-5,width:16,height:16,background:C.danger,borderRadius:"50%",fontSize:9,fontWeight:900,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}>{alertCount}</span>
            </button>
          )}
          <button onClick={handleRefresh}
            style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 16px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            <RefreshCw size={14} style={{animation:refreshing?"spin 0.9s linear infinite":"none"}}/>
            {refreshing?"Atualizando…":"Atualizar"}
          </button>
          <button style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 16px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            <Download size={14}/> Exportar
          </button>
          <button style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}
            onMouseEnter={e=>((e.currentTarget as HTMLElement).style.transform="translateY(-1px)")}
            onMouseLeave={e=>((e.currentTarget as HTMLElement).style.transform="translateY(0)")}>
            <Plus size={15}/> Nova Entrada
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(185px,1fr))",gap:13,marginBottom:18}}>
        <KpiCard label="Total de Itens"    value={total.toLocaleString("pt-BR")} sub={`${MOCK.length} SKUs`}       icon="📦" accent={C.blueM}   trend={3.8}  trendNote="vs mês anterior"/>
        <KpiCard label="Valor em Estoque"  value={`R$ ${(value/1000).toFixed(0)}k`} sub="custo de aquisição"       icon="💰" accent={C.success}  trend={5.2}  trendNote="acumulado"/>
        <KpiCard label="Itens Críticos"    value={String(critical)} sub="abaixo do limite"                          icon="🚨" accent={C.danger}   trend={-1.5} trendNote="vs semana ant."/>
        <KpiCard label="Estoque Baixo"     value={String(low)}      sub="atenção necessária"                        icon="⚠️" accent={C.warn}     trend={-4.0} trendNote="em melhora"/>
        <KpiCard label="Em Excesso"        value={String(excess)}   sub="revisar pedidos"                           icon="📊" accent={C.purple}   trend={2.1}  trendNote="acima do máximo"/>
      </div>

      {/* Banner de alerta */}
      {(critical>0||low>0)&&(
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:12,padding:"12px 18px",marginBottom:14}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <AlertTriangle size={16} color={C.danger}/>
            <span style={{fontSize:13,color:C.danger,fontWeight:600}}>{critical} item(ns) crítico(s) e {low} com estoque baixo — reposição recomendada!</span>
          </div>
          <button onClick={()=>setAlertOpen(true)} style={{display:"flex",alignItems:"center",gap:5,background:C.danger,border:"none",borderRadius:8,padding:"6px 14px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"as const}}>
            <Bell size={12}/> Ver alertas
          </button>
        </div>
      )}

      {/* ── Filtros ── */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:14}}>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"as const,alignItems:"center",marginBottom:11}}>
          <div style={{position:"relative"as const,flex:"1 1 260px"}}>
            <Search size={14} color={C.muted} style={{position:"absolute"as const,left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome, código ou fornecedor…"
              style={{width:"100%",background:"#F8FAFC",border:"1.5px solid #E2E8F0",borderRadius:10,padding:"9px 14px 9px 36px",fontSize:13,color:C.text,outline:"none",fontFamily:"inherit",boxSizing:"border-box"as const,transition:"border-color 0.15s"}}
              onFocus={e=>(e.target.style.borderColor=C.blueM)} onBlur={e=>(e.target.style.borderColor="#E2E8F0")}/>
          </div>

          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {(["Todos","critical","low","ok","excess"] as const).map((s,i)=>{
              const labels:Record<string,string>={Todos:"Todos",critical:"Crítico",low:"Baixo",ok:"Normal",excess:"Excesso"};
              const colors:Record<string,string>={Todos:C.blueM,critical:C.danger,low:C.warn,ok:C.success,excess:C.purple};
              const active=statusF===s;
              return (
                <button key={s} onClick={()=>setStatusF(s)}
                  style={{padding:"8px 13px",border:"none",cursor:"pointer",background:active?`${colors[s]}14`:"transparent",color:active?colors[s]:C.sub,fontSize:12,fontWeight:active?700:500,fontFamily:"inherit",borderRight:i<4?`1px solid ${C.border}`:"none",transition:"all 0.15s"}}>
                  {labels[s]}
                </button>
              );
            })}
          </div>

          <div style={{display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"0 12px"}}>
            <Filter size={12} color={C.muted}/>
            <select value={category} onChange={e=>setCategory(e.target.value)}
              style={{background:"none",border:"none",color:C.sub,fontSize:13,outline:"none",cursor:"pointer",padding:"9px 0",fontFamily:"inherit"}}>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>

          <div style={{display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 12px",cursor:"pointer"}}>
            <SlidersHorizontal size={13} color={C.muted}/>
            <span style={{fontSize:12,color:C.sub}}>Colunas</span>
          </div>

          <span style={{fontSize:12,color:C.muted,marginLeft:"auto"}}>
            <strong style={{color:C.text}}>{filtered.length}</strong> de {MOCK.length} itens
          </span>
        </div>

        <div style={{display:"flex",gap:7,flexWrap:"wrap"as const}}>
          {CATEGORIES.map(c=>{
            const active=category===c;
            const color=c==="Todas"?C.blueM:(CAT_COLOR[c]??C.blueM);
            return (
              <button key={c} onClick={()=>setCategory(c)}
                style={{display:"flex",alignItems:"center",gap:5,padding:"4px 12px",borderRadius:20,border:`1px solid ${active?color:C.border}`,background:active?`${color}14`:C.card,color:active?color:C.sub,fontSize:11,fontWeight:active?700:500,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                <BoxSelect size={9}/>{c}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Tabela ── */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,overflow:"hidden",boxShadow:"0 2px 12px rgba(15,23,42,0.07)"}}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:1020}}>
            <thead>
              <tr style={{background:"#F8FAFC"}}>
                {[
                  {label:"Código",      col:"code"},
                  {label:"Produto",     col:"name"},
                  {label:"Categoria",   col:"category"},
                  {label:"Qtd / Nível", col:"qty"},
                  {label:"Tendência",   col:null},
                  {label:"Mín → Máx",  col:null},
                  {label:"Custo Unit.", col:"cost"},
                  {label:"Valor Total", col:null},
                  {label:"Giro/Mês",   col:"turnover"},
                  {label:"Local",      col:"location"},
                  {label:"Status",     col:"status"},
                  {label:"",           col:null},
                ].map(h=>(
                  <th key={h.label} onClick={()=>h.col&&toggleSort(h.col as keyof StockItem)}
                    style={{padding:"11px 13px",textAlign:"left"as const,fontSize:10,fontWeight:700,color:C.muted,letterSpacing:"0.08em",cursor:h.col?"pointer":"default",whiteSpace:"nowrap"as const,userSelect:"none"as const,borderBottom:`1px solid ${C.border}`,textTransform:"uppercase"as const}}>
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}>
                      {h.label}
                      {h.col&&<span style={{display:"inline-flex",flexDirection:"column"as const,verticalAlign:"middle"}}>
                        <ChevronUp   size={8} color={sort.col===h.col&&sort.dir==="asc"?C.blueM:"#CBD5E1"}/>
                        <ChevronDown size={8} color={sort.col===h.col&&sort.dir==="desc"?C.blueM:"#CBD5E1"} style={{marginTop:-2}}/>
                      </span>}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length===0&&(
                <tr><td colSpan={12} style={{padding:56,textAlign:"center"as const,color:C.muted}}>
                  <div style={{fontSize:36,marginBottom:10}}>🔍</div>
                  <p style={{fontWeight:700,margin:"0 0 4px",color:C.sub}}>Nenhum item encontrado</p>
                  <p style={{fontSize:12,margin:0}}>Ajuste os filtros acima</p>
                </td></tr>
              )}
              {filtered.map((item,i)=>{
                const st=STATUS_CFG[item.status];
                const pct=Math.min((item.qty/item.max)*100,100);
                const cc=CAT_COLOR[item.category]??C.blueM;
                const val=item.qty*item.cost;
                const trend7=item.history[6]-item.history[0];
                return (
                  <tr key={item.id}
                    style={{borderBottom:`1px solid ${C.bg}`,background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}
                    onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                    onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=i%2===0?C.card:"#FAFBFF")}>

                    <td style={{padding:"13px 13px"}}>
                      <code style={{fontSize:11,color:cc,background:`${cc}12`,borderRadius:5,padding:"2px 8px",fontWeight:700}}>{item.code}</code>
                    </td>

                    <td style={{padding:"13px 13px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:9}}>
                        <div style={{width:34,height:34,borderRadius:10,background:`${cc}14`,border:`1px solid ${cc}22`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                          <Package size={15} color={cc}/>
                        </div>
                        <div>
                          <p style={{fontSize:13,fontWeight:700,color:C.text,margin:"0 0 2px",lineHeight:1.2}}>{item.name}</p>
                          <p style={{fontSize:10,color:C.muted,margin:0}}>{item.supplier}</p>
                        </div>
                      </div>
                    </td>

                    <td style={{padding:"13px 13px"}}>
                      <span style={{fontSize:10,fontWeight:700,color:cc,background:`${cc}14`,borderRadius:20,padding:"3px 10px"}}>{item.category}</span>
                    </td>

                    <td style={{padding:"13px 13px",minWidth:100}}>
                      <div style={{display:"flex",alignItems:"baseline",gap:4,marginBottom:5}}>
                        <span style={{fontSize:16,fontWeight:900,color:item.status==="critical"?C.danger:item.status==="low"?C.warn:C.text,lineHeight:1}}>{item.qty}</span>
                        <span style={{fontSize:10,color:C.muted}}>{item.unit}</span>
                      </div>
                      <div style={{height:5,borderRadius:5,background:"#F1F5F9",overflow:"hidden",width:80}}>
                        <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${st.color},${st.color}bb)`,borderRadius:5,transition:"width 0.6s"}}/>
                      </div>
                      <div style={{fontSize:9,color:C.muted,marginTop:2}}>{pct.toFixed(0)}% do máx.</div>
                    </td>

                    <td style={{padding:"13px 13px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:5}}>
                        <Sparkline data={item.history} color={cc} height={26} width={60}/>
                        <span style={{fontSize:10,fontWeight:700,color:trend7>0?C.success:trend7<0?C.danger:C.muted,display:"flex",alignItems:"center",gap:1}}>
                          {trend7>0?<ArrowUpRight size={10}/>:trend7<0?<ArrowDownRight size={10}/>:<Minus size={10}/>}{trend7>0?"+":""}{trend7}
                        </span>
                      </div>
                    </td>

                    <td style={{padding:"13px 13px",fontSize:12,color:C.sub,whiteSpace:"nowrap"as const}}>
                      <span style={{color:C.warn,fontWeight:700}}>{item.min}</span> → <span style={{color:C.blueM,fontWeight:700}}>{item.max}</span>
                    </td>

                    <td style={{padding:"13px 13px",fontSize:13,fontWeight:800,color:C.text}}>{fmt(item.cost)}</td>

                    <td style={{padding:"13px 13px",fontSize:13,fontWeight:800,color:C.success}}>{fmt(val)}</td>

                    <td style={{padding:"13px 13px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:4}}>
                        <BarChart3 size={12} color={item.turnover>=5?C.success:item.turnover>=3?C.warn:C.danger}/>
                        <span style={{fontSize:13,fontWeight:700,color:item.turnover>=5?C.success:item.turnover>=3?C.warn:C.danger}}>{item.turnover}x</span>
                      </div>
                    </td>

                    <td style={{padding:"13px 13px"}}>
                      <code style={{fontSize:11,color:C.sub,background:"#F1F5F9",borderRadius:6,padding:"3px 8px",display:"inline-flex",alignItems:"center",gap:4}}>
                        <MapPin size={9}/>{item.location}
                      </code>
                    </td>

                    <td style={{padding:"13px 13px"}}>
                      <span style={{fontSize:10,fontWeight:700,color:st.color,background:st.bg,border:`1px solid ${st.border}`,borderRadius:20,padding:"4px 10px",display:"inline-flex",alignItems:"center",gap:4,whiteSpace:"nowrap"as const}}>
                        {st.icon}{st.label}
                      </span>
                    </td>

                    <td style={{padding:"13px 13px"}}>
                      <button onClick={()=>setSelected(item)}
                        style={{display:"flex",alignItems:"center",gap:5,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:9,padding:"6px 12px",cursor:"pointer",color:C.blueM,fontSize:12,fontWeight:600,fontFamily:"inherit",transition:"all 0.15s",whiteSpace:"nowrap"as const}}
                        onMouseEnter={e=>{const el=e.currentTarget as HTMLElement;el.style.background=C.blueM;el.style.color="#fff";el.style.borderColor=C.blueM;}}
                        onMouseLeave={e=>{const el=e.currentTarget as HTMLElement;el.style.background="#EFF6FF";el.style.color=C.blueM;el.style.borderColor="#BFDBFE";}}>
                        <Eye size={12}/> Detalhes
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{padding:"13px 18px",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:"#F8FAFC",flexWrap:"wrap"as const,gap:8}}>
          <div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"as const}}>
            <span style={{fontSize:12,color:C.sub}}>
              Exibindo <strong style={{color:C.text}}>{filtered.length}</strong> de <strong style={{color:C.text}}>{MOCK.length}</strong> itens
            </span>
            <span style={{fontSize:12,color:C.sub}}>
              Valor filtrado: <strong style={{color:C.success}}>{fmt(filtered.reduce((s,i)=>s+i.qty*i.cost,0))}</strong>
            </span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80",boxShadow:"0 0 6px #4ADE80"}}/>
            Sincronizado às {refreshTime}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @media(max-width:960px){div[style*="repeat(auto-fit,minmax(185px"]{grid-template-columns:1fr 1fr !important}}
        @media(max-width:520px){div[style*="repeat(auto-fit,minmax(185px"]{grid-template-columns:1fr !important}}
      `}</style>
    </div>
  );
}