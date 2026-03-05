// src/pages/func/Estoque.tsx
import { useState } from "react";
import {
  Plus, Filter, Download, RefreshCw, AlertTriangle,
  TrendingDown, TrendingUp, Eye, ChevronUp, ChevronDown, Search,
} from "lucide-react";

interface StockItem {
  id:number; code:string; name:string; category:string;
  qty:number; min:number; max:number; unit:string;
  cost:number; location:string; status:"ok"|"low"|"critical"|"excess";
}

const MOCK: StockItem[] = [
  { id:1,  code:"ANT-001", name:"Antena Parabólica 90cm",  category:"Antenas",    qty:3,   min:10, max:50,  unit:"un", cost:189.90, location:"A1-01", status:"critical" },
  { id:2,  code:"REC-002", name:"Receptor Digital HD",     category:"Receptores", qty:7,   min:10, max:40,  unit:"un", cost:299.00, location:"B2-03", status:"low"      },
  { id:3,  code:"CAB-003", name:"Cabo Coaxial RG6",        category:"Cabos",      qty:9,   min:10, max:30,  unit:"rl", cost:87.50,  location:"C1-02", status:"low"      },
  { id:4,  code:"SUP-004", name:"Suporte TV 55\"",         category:"Suportes",   qty:15,  min:5,  max:25,  unit:"un", cost:79.90,  location:"D3-01", status:"ok"       },
  { id:5,  code:"LNB-005", name:"LNB Banda KU Universal",  category:"Antenas",    qty:22,  min:10, max:40,  unit:"un", cost:34.90,  location:"A1-04", status:"ok"       },
  { id:6,  code:"CAB-006", name:"Cabo HDMI 5m",            category:"Cabos",      qty:48,  min:15, max:40,  unit:"un", cost:39.90,  location:"C2-01", status:"excess"   },
  { id:7,  code:"ANT-007", name:"Antena Digital Interna",  category:"Antenas",    qty:18,  min:8,  max:30,  unit:"un", cost:49.90,  location:"A2-02", status:"ok"       },
  { id:8,  code:"REC-008", name:"Receptor IPTV 4K",        category:"Receptores", qty:12,  min:5,  max:20,  unit:"un", cost:459.00, location:"B1-01", status:"ok"       },
  { id:9,  code:"SUP-009", name:"Suporte de Parede Fixo",  category:"Suportes",   qty:31,  min:10, max:30,  unit:"un", cost:59.90,  location:"D2-03", status:"excess"   },
  { id:10, code:"CAB-010", name:"Conector F Compressão",   category:"Cabos",      qty:120, min:50, max:200, unit:"cx", cost:24.90,  location:"C1-05", status:"ok"       },
];

const STATUS_CFG = {
  critical:{label:"Crítico",color:"#EF4444",bg:"#FEF2F2",border:"#FECACA"},
  low:     {label:"Baixo",  color:"#F59E0B",bg:"#FFFBEB",border:"#FDE68A"},
  ok:      {label:"Normal", color:"#10B981",bg:"#F0FDF4",border:"#A7F3D0"},
  excess:  {label:"Excesso",color:"#8B5CF6",bg:"#F5F3FF",border:"#DDD6FE"},
};

export default function Estoque() {
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("Todas");
  const [statusF,  setStatusF]  = useState("Todos");
  const [sort, setSort] = useState<{col:keyof StockItem;dir:"asc"|"desc"}>({col:"name",dir:"asc"});

  const filtered = MOCK
    .filter(i=>category==="Todas"||i.category===category)
    .filter(i=>statusF==="Todos"||i.status===statusF.toLowerCase())
    .filter(i=>i.name.toLowerCase().includes(search.toLowerCase())||i.code.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>{ const av=a[sort.col],bv=b[sort.col]; if(av===bv)return 0; return(av<bv?-1:1)*(sort.dir==="asc"?1:-1); });

  const critical=MOCK.filter(i=>i.status==="critical").length;
  const low     =MOCK.filter(i=>i.status==="low").length;
  const total   =MOCK.reduce((s,i)=>s+i.qty,0);
  const value   =MOCK.reduce((s,i)=>s+i.qty*i.cost,0);
  const toggleSort=(col:keyof StockItem)=>setSort(s=>s.col===col?{...s,dir:s.dir==="asc"?"desc":"asc"}:{col,dir:"asc"});

  return(
    <div style={{padding:"24px 28px"}}>

      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap" as const,gap:12,marginBottom:22}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,color:"#0F172A",margin:"0 0 4px"}}>Controle de Estoque</h2>
          <p style={{fontSize:13,color:"#64748B",margin:0}}>Monitoramento e gestão do inventário</p>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap" as const}}>
          <button style={{display:"flex",alignItems:"center",gap:6,background:"#F1F5F9",border:"1px solid #E2E8F0",borderRadius:9,padding:"9px 16px",color:"#475569",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}><Download size={14}/> Exportar</button>
          <button style={{display:"flex",alignItems:"center",gap:6,background:"#F1F5F9",border:"1px solid #E2E8F0",borderRadius:9,padding:"9px 16px",color:"#475569",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}><RefreshCw size={14}/> Atualizar</button>
          <button style={{display:"flex",alignItems:"center",gap:6,background:"linear-gradient(135deg,#1E3A8A,#2563EB)",border:"none",borderRadius:9,padding:"9px 18px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 14px rgba(37,99,235,0.30)"}}><Plus size={14}/> Nova Entrada</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:14,marginBottom:20}}>
        {[
          {label:"Total de Itens",   value:total.toLocaleString("pt-BR"),   icon:"📦",color:"#2563EB",sub:"em estoque"    },
          {label:"Valor em Estoque", value:`R$ ${(value/1000).toFixed(0)}k`,icon:"💰",color:"#10B981",sub:"custo total"   },
          {label:"Itens Críticos",   value:String(critical),                icon:"🚨",color:"#EF4444",sub:"repor urgente" },
          {label:"Estoque Baixo",    value:String(low),                     icon:"⚠️",color:"#F59E0B",sub:"atenção"       },
        ].map(k=>(
          <div key={k.label} style={{background:"#fff",border:"1px solid #EEF2F8",borderRadius:14,padding:"18px",boxShadow:"0 1px 8px rgba(15,23,42,0.06)",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:k.color,borderRadius:"14px 14px 0 0"}}/>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <span style={{fontSize:11,color:"#64748B",fontWeight:600}}>{k.label}</span>
              <span style={{fontSize:20}}>{k.icon}</span>
            </div>
            <div style={{fontSize:26,fontWeight:900,color:k.color,lineHeight:1}}>{k.value}</div>
            <div style={{fontSize:11,color:"#94A3B8",marginTop:4}}>{k.sub}</div>
          </div>
        ))}
      </div>

      {(critical>0||low>0)&&(
        <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:12,padding:"12px 16px",marginBottom:18}}>
          <AlertTriangle size={16} color="#EF4444"/>
          <span style={{fontSize:13,color:"#DC2626",fontWeight:600}}>{critical} iten(s) em nível crítico e {low} com estoque baixo — reposição recomendada!</span>
        </div>
      )}

      <div style={{display:"flex",gap:10,flexWrap:"wrap" as const,marginBottom:16}}>
        <div style={{position:"relative",flex:"1 1 220px"}}>
          <Search size={14} color="#94A3B8" style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome ou código…"
            style={{width:"100%",background:"#fff",border:"1px solid #E2E8F0",borderRadius:9,padding:"9px 14px 9px 36px",fontSize:13,color:"#0F172A",outline:"none",fontFamily:"inherit",boxSizing:"border-box" as const}}/>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,background:"#fff",border:"1px solid #E2E8F0",borderRadius:9,padding:"0 12px"}}>
          <Filter size={13} color="#94A3B8"/>
          <select value={category} onChange={e=>setCategory(e.target.value)} style={{background:"none",border:"none",color:"#475569",fontSize:13,outline:"none",cursor:"pointer",padding:"9px 0",fontFamily:"inherit"}}>
            {["Todas","Antenas","Receptores","Cabos","Suportes"].map(c=><option key={c}>{c}</option>)}
          </select>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,background:"#fff",border:"1px solid #E2E8F0",borderRadius:9,padding:"0 12px"}}>
          <select value={statusF} onChange={e=>setStatusF(e.target.value)} style={{background:"none",border:"none",color:"#475569",fontSize:13,outline:"none",cursor:"pointer",padding:"9px 0",fontFamily:"inherit"}}>
            {["Todos","critical","low","ok","excess"].map(s=>(
              <option key={s} value={s}>{s==="Todos"?"Todos os Status":STATUS_CFG[s as keyof typeof STATUS_CFG]?.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{background:"#fff",border:"1px solid #EEF2F8",borderRadius:16,overflow:"hidden",boxShadow:"0 1px 8px rgba(15,23,42,0.06)"}}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:720}}>
            <thead>
              <tr style={{background:"#F8FAFC",borderBottom:"1px solid #EEF2F8"}}>
                {[{label:"Código",col:"code"},{label:"Produto",col:"name"},{label:"Categoria",col:"category"},{label:"Qtd",col:"qty"},{label:"Mín/Máx",col:null},{label:"Custo Unit.",col:"cost"},{label:"Local",col:"location"},{label:"Status",col:"status"},{label:"",col:null}].map(h=>(
                  <th key={h.label} onClick={()=>h.col&&toggleSort(h.col as keyof StockItem)}
                    style={{padding:"11px 14px",textAlign:"left" as const,fontSize:11,fontWeight:700,color:"#64748B",letterSpacing:"0.07em",cursor:h.col?"pointer":"default",whiteSpace:"nowrap" as const,userSelect:"none" as const}}>
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}>
                      {h.label}
                      {h.col&&<span style={{display:"inline-flex",flexDirection:"column" as const,verticalAlign:"middle"}}>
                        <ChevronUp   size={9} color={sort.col===h.col&&sort.dir==="asc" ?"#2563EB":"#CBD5E1"}/>
                        <ChevronDown size={9} color={sort.col===h.col&&sort.dir==="desc"?"#2563EB":"#CBD5E1"} style={{marginTop:-2}}/>
                      </span>}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item,i)=>{
                const st=STATUS_CFG[item.status];
                const pct=Math.min((item.qty/item.max)*100,100);
                return(
                  <tr key={item.id} style={{borderBottom:"1px solid #F8FAFC",background:i%2===0?"#fff":"#FAFBFF",transition:"background 0.12s"}}
                    onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")}
                    onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=i%2===0?"#fff":"#FAFBFF")}>
                    <td style={{padding:"12px 14px"}}><code style={{fontSize:12,color:"#2563EB",background:"#EFF6FF",borderRadius:5,padding:"2px 7px",fontWeight:700}}>{item.code}</code></td>
                    <td style={{padding:"12px 14px",fontSize:13,fontWeight:600,color:"#0F172A"}}>{item.name}</td>
                    <td style={{padding:"12px 14px",fontSize:12,color:"#64748B"}}>{item.category}</td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{minWidth:70}}>
                        <span style={{fontSize:15,fontWeight:800,color:item.status==="critical"?"#EF4444":item.status==="low"?"#F59E0B":"#0F172A"}}>{item.qty} <span style={{fontSize:10,fontWeight:500,color:"#94A3B8"}}>{item.unit}</span></span>
                        <div style={{height:3,borderRadius:3,background:"#F1F5F9",overflow:"hidden",marginTop:4}}>
                          <div style={{height:"100%",width:`${pct}%`,background:st.color,borderRadius:3}}/>
                        </div>
                      </div>
                    </td>
                    <td style={{padding:"12px 14px",fontSize:12,color:"#64748B",whiteSpace:"nowrap" as const}}>{item.min} / {item.max}</td>
                    <td style={{padding:"12px 14px",fontSize:13,fontWeight:600,color:"#0F172A"}}>R$ {item.cost.toFixed(2)}</td>
                    <td style={{padding:"12px 14px"}}><code style={{fontSize:12,color:"#64748B",background:"#F1F5F9",borderRadius:5,padding:"2px 7px"}}>{item.location}</code></td>
                    <td style={{padding:"12px 14px"}}>
                      <span style={{fontSize:11,fontWeight:700,color:st.color,background:st.bg,border:`1px solid ${st.border}`,borderRadius:20,padding:"3px 10px",display:"inline-flex",alignItems:"center",gap:4}}>
                        {item.status==="critical"&&<TrendingDown size={10}/>}{item.status==="excess"&&<TrendingUp size={10}/>}{st.label}
                      </span>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <button style={{display:"flex",alignItems:"center",gap:4,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#2563EB",fontSize:12,fontWeight:600,fontFamily:"inherit"}}><Eye size={13}/> Ver</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{padding:"12px 16px",borderTop:"1px solid #EEF2F8",display:"flex",justifyContent:"space-between"}}>
          <span style={{fontSize:12,color:"#64748B"}}>{filtered.length} de {MOCK.length} itens</span>
          <span style={{fontSize:12,color:"#94A3B8"}}>Atualizado agora mesmo</span>
        </div>
      </div>
    </div>
  );
}