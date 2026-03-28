// src/pages/func/Produtos.tsx  ── CONECTADO À API REAL
import { useState, useMemo, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { produtosAPI } from "@/services/api";
import {
  Plus, Edit2, Trash2, Eye, Tag, Star, CheckCircle2,
  ChevronUp, ChevronDown, Search, Package, AlertTriangle,
  X, Save, TrendingDown, TrendingUp, BarChart2, Grid, List,
  ChevronRight, Palette, Ruler, Zap, Shield, Hash, Type,
  Building2, Calendar, Box, DollarSign, Warehouse, FileText,
  Sparkles, RefreshCw, Loader2, Download,
} from "lucide-react";

const C = {
  bg:"#B8C4D4", card:"#ffffff", border:"#E8EDF4",
  blue:"#1B3A8A", blueM:"#2563EB", orange:"#F5A623",
  text:"#0F172A", sub:"#64748B", muted:"#94A3B8",
  success:"#10B981", danger:"#EF4444",
};

type ViewMode    = "grid"|"list";
type StockStatus = "ok"|"low"|"critical"|"out";

interface Product {
  id:number; code:string; name:string; category:string; subcategory:string;
  brand:string; brandCustom:string; model:string; year:number|string;
  color:string; colorCustom:string; material:string; materialCustom:string;
  weight:string; dimensions:string; voltage:string; voltageCustom:string;
  warranty:string; price:number; cost:number; stock:number; minStock:number;
  unit:string; unitCustom:string; description:string; features:string;
  active:boolean; rating:number; tags:string[];
}

// ─── Mapeadores API ───────────────────────────────────────────────────────────
function mapIn(p: any): Product {
  return {
    id: p.id,
    code:          p.codigo          ?? p.code          ?? "",
    name:          p.nome            ?? p.name          ?? "",
    category:      p.categoria       ?? p.category      ?? "Outros",
    subcategory:   p.subcategoria    ?? p.subcategory   ?? "",
    brand:         p.marca           ?? p.brand         ?? "",
    brandCustom:   p.marcaCustom     ?? p.brandCustom   ?? "",
    model:         p.modelo          ?? p.model         ?? "",
    year:          p.ano             ?? p.year          ?? new Date().getFullYear(),
    color:         p.cor             ?? p.color         ?? "",
    colorCustom:   p.corCustom       ?? p.colorCustom   ?? "",
    material:      p.material        ?? "",
    materialCustom:p.materialCustom  ?? "",
    weight:        p.peso            ?? p.weight        ?? "",
    dimensions:    p.dimensoes       ?? p.dimensions    ?? "",
    voltage:       p.voltagem        ?? p.voltage       ?? "—",
    voltageCustom: p.voltagemCustom  ?? p.voltageCustom ?? "",
    warranty:      p.garantia        ?? p.warranty      ?? "",
    price:         parseFloat(p.preco    ?? p.price  ?? 0),
    cost:          parseFloat(p.custo    ?? p.cost   ?? 0),
    stock:         parseInt(  p.estoque  ?? p.stock  ?? 0),
    minStock:      parseInt(  p.estoqueMinimo ?? p.minStock ?? 5),
    unit:          p.unidade         ?? p.unit          ?? "un",
    unitCustom:    p.unidadeCustom   ?? p.unitCustom    ?? "",
    description:   p.descricao       ?? p.description   ?? "",
    features:      p.caracteristicas ?? p.features      ?? "",
    active:        p.ativo           ?? p.active        ?? true,
    rating:        parseFloat(p.avaliacao ?? p.rating   ?? 0),
    tags:          Array.isArray(p.tags) ? p.tags : [],
  };
}

function mapOut(p: Omit<Product,"id">): any {
  return {
    codigo:p.code, nome:p.name, categoria:p.category, subcategoria:p.subcategory,
    marca:p.brand, marcaCustom:p.brandCustom, modelo:p.model, ano:p.year,
    cor:p.color, corCustom:p.colorCustom, material:p.material,
    materialCustom:p.materialCustom, peso:p.weight, dimensoes:p.dimensions,
    voltagem:p.voltage, voltagemCustom:p.voltageCustom, garantia:p.warranty,
    preco:p.price, custo:p.cost, estoque:p.stock, estoqueMinimo:p.minStock,
    unidade:p.unit, unidadeCustom:p.unitCustom, descricao:p.description,
    caracteristicas:p.features, ativo:p.active, avaliacao:p.rating, tags:p.tags,
  };
}

const CATEGORIES=["Antenas","Receptores","Cabos","Suportes","Acessórios","TVs","Amplificadores","Fontes","Móveis","Outros"];
const SUBCATEGORIES:Record<string,string[]>={
  Antenas:["Parabólica","Digital","LNB","Cabo Flat","Amplificador"],
  Receptores:["Satélite HD","IPTV 4K","Analógico","DVB-T2"],
  Cabos:["Coaxial","HDMI","USB","Flat","Fibra Óptica","P2/P3"],
  Suportes:["Articulado","Fixo","Mesa","Teto","Piso"],
  Acessórios:["Conectores","Splitters","Amplificadores","Fixadores","Proteção"],
  TVs:["Smart TV","LED","OLED","QLED","Monitor"],
  Amplificadores:["Sinal","Antena","Distribuição"],
  Fontes:["Nobreak","Estabilizador","Fonte Universal"],
  Móveis:["Rack","Painel TV","Armário","Estante","Prateleira","Suporte","Bancada","Nicho"],
  Outros:["Geral","Personalizado"],
};
const BRANDS=["Inova","Azamerica","Furukawa","Multivisão","Aquário","Megabox","Vinik","Cabletech","Intelbras","Elsys","Claro","Sky","Outros"];
const COLORS=["Preto","Branco","Cinza","Prata","Dourado","Azul","Vermelho","Verde","Amadeirado","Bege","Marrom","Personalizado"];
const MATERIALS=["ABS","Alumínio","Aço","MDF","MDP","Madeira Maciça","Vidro","Nylon","Cobre+PVC","Plástico ABS","Metal","Fibra de Vidro","Personalizado"];
const UNITS=["un","cx","rl","kit","par","m","pc","Personalizado"];
const VOLTAGES=["—","110V","220V","Bivolt","5V USB","12V","24V","Sem voltagem","Personalizado"];
const CAT_COLOR:Record<string,string>={
  Antenas:"#2563EB",Receptores:"#8B5CF6",Cabos:"#F59E0B",Suportes:"#10B981",
  Acessórios:"#0891B2",TVs:"#EF4444",Amplificadores:"#F97316",Fontes:"#6366F1",
  Móveis:"#84CC16",Outros:"#6B7280",
};

const fmtBRL=(v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const stockStatus=(p:Product):StockStatus=>{
  if(p.stock===0) return "out";
  if(p.stock<=p.minStock*0.4) return "critical";
  if(p.stock<=p.minStock) return "low";
  return "ok";
};
const SC:Record<StockStatus,{label:string;color:string;bg:string;border:string}>={
  ok:{label:"Normal",color:"#059669",bg:"#D1FAE5",border:"#A7F3D0"},
  low:{label:"Baixo",color:"#D97706",bg:"#FEF3C7",border:"#FDE68A"},
  critical:{label:"Crítico",color:"#DC2626",bg:"#FEE2E2",border:"#FECACA"},
  out:{label:"Esgotado",color:"#7C3AED",bg:"#EDE9FE",border:"#C4B5FD"},
};
const blank=():Omit<Product,"id">=>({
  code:"",name:"",category:"Antenas",subcategory:"Parabólica",brand:"Inova",brandCustom:"",
  model:"",year:new Date().getFullYear(),color:"Preto",colorCustom:"",material:"ABS",materialCustom:"",
  weight:"",dimensions:"",voltage:"—",voltageCustom:"",warranty:"12 meses",price:0,cost:0,stock:0,
  minStock:5,unit:"un",unitCustom:"",description:"",features:"",active:true,rating:0,tags:[],
});

const inp:React.CSSProperties={width:"100%",background:"#F8FAFC",border:"1.5px solid #E2E8F0",borderRadius:10,padding:"10px 13px",fontSize:13,color:C.text,outline:"none",fontFamily:"inherit",boxSizing:"border-box",transition:"border-color 0.15s"};
const sel:React.CSSProperties={...inp,cursor:"pointer"};
const lbl:React.CSSProperties={fontSize:11,fontWeight:700,color:C.sub,display:"flex",alignItems:"center",gap:5,marginBottom:6,textTransform:"uppercase" as const,letterSpacing:"0.07em"};

function Stars({rating,size=11}:{rating:number;size?:number}){
  return <div style={{display:"flex",alignItems:"center",gap:2}}>{[1,2,3,4,5].map(s=><Star key={s} size={size} color="#F59E0B" fill={s<=Math.round(rating)?"#F59E0B":"none"}/>)}<span style={{fontSize:size,color:C.muted,marginLeft:3}}>{rating>0?rating.toFixed(1):"—"}</span></div>;
}

function KpiCard({label,value,icon,accent,trend,note}:{label:string;value:string;icon:string;accent:string;trend:number;note:string}){
  const [hov,setHov]=useState(false);const up=trend>=0;
  return <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{background:C.card,borderRadius:16,padding:"22px 22px 18px",border:`1px solid ${hov?accent+"44":C.border}`,boxShadow:hov?`0 6px 24px ${accent}18`:"0 1px 4px rgba(15,23,42,0.06)",display:"flex",flexDirection:"column",gap:14,transition:"all 0.2s",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0"}}/>
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
      <div style={{width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{icon}</div>
      <span style={{display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>{up?<TrendingUp size={10}/>:<TrendingDown size={10}/>}{up?"+":""}{trend}%</span>
    </div>
    <div><div style={{fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>{value}</div><div style={{fontSize:13,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div></div>
    <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{height:3,borderRadius:3,background:C.border,flex:1,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,background:`linear-gradient(90deg,${accent},${accent}aa)`,borderRadius:3}}/></div><span style={{fontSize:11,color:C.muted,whiteSpace:"nowrap" as const}}>{note}</span></div>
  </div>;
}

function SelectCustom({value,customValue,onChange,onCustomChange,options,placeholder="Digite aqui…"}:{value:string;customValue:string;onChange:(v:string)=>void;onCustomChange:(v:string)=>void;options:string[];placeholder?:string}){
  const isCustom=value==="Personalizado"||value==="Outros";
  return <div style={{display:"flex",flexDirection:"column",gap:6}}>
    <select value={value} onChange={e=>onChange(e.target.value)} style={sel}>{options.map(o=><option key={o}>{o}</option>)}</select>
    {isCustom&&<div style={{display:"flex",alignItems:"center",gap:6,background:"#FFFBEB",border:"1.5px solid #FDE68A",borderRadius:10,padding:"2px 10px"}}><Sparkles size={12} color="#D97706"/><input value={customValue} onChange={e=>onCustomChange(e.target.value)} placeholder={placeholder} style={{...inp,background:"transparent",border:"none",padding:"8px 0",flex:1}}/></div>}
  </div>;
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function ModalForm({initial,onClose,onSave,saving}:{initial:Partial<Product>|null;onClose:()=>void;onSave:(d:Omit<Product,"id">)=>void;saving?:boolean}){
  const [form,setForm]=useState<Omit<Product,"id">>({...blank(),...initial});
  const [tab,setTab]=useState<"identity"|"specs"|"pricing"|"desc">("identity");
  const [tagInput,setTagInput]=useState("");
  const set=<K extends keyof Omit<Product,"id">>(k:K,v:Omit<Product,"id">[K])=>setForm(f=>({...f,[k]:v,...(k==="category"?{subcategory:(SUBCATEGORIES[v as string]??[""])[0]}:{})}));
  const addTag=()=>{const t=tagInput.trim();if(t&&!form.tags.includes(t)){set("tags",[...form.tags,t]);setTagInput("");}};
  const TABS=[{key:"identity",label:"Identidade",emoji:"🏷️"},{key:"specs",label:"Especificações",emoji:"⚙️"},{key:"pricing",label:"Preços & Estoque",emoji:"💰"},{key:"desc",label:"Descrição",emoji:"📝"}] as const;
  const margin=form.price>0?((form.price-form.cost)/form.price*100):0;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.70)",backdropFilter:"blur(10px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bg,borderRadius:24,width:"100%",maxWidth:660,maxHeight:"94vh",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(15,23,42,0.28)"}}>
        <div style={{padding:"20px 26px 0",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:14,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,display:"flex",alignItems:"center",justifyContent:"center"}}><Package size={20} color="#fff"/></div>
              <div><h2 style={{fontSize:16,fontWeight:900,color:C.text,margin:0}}>{initial?.id?"Editar Produto":"Cadastrar Produto"}</h2><p style={{fontSize:11,color:C.muted,margin:0}}>Preencha as informações</p></div>
            </div>
            <button onClick={onClose} style={{width:34,height:34,background:"#F1F5F9",border:"none",borderRadius:10,cursor:"pointer",color:C.sub,display:"flex",alignItems:"center",justifyContent:"center"}}><X size={16}/></button>
          </div>
          <div style={{display:"flex",gap:2,background:"#F1F5F9",borderRadius:12,padding:4}}>
            {TABS.map(t=><button key={t.key} onClick={()=>setTab(t.key)} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"8px 6px",border:"none",background:tab===t.key?"#fff":"transparent",cursor:"pointer",fontSize:11,fontWeight:tab===t.key?700:500,color:tab===t.key?C.blueM:C.muted,borderRadius:9,fontFamily:"inherit",boxShadow:tab===t.key?"0 2px 8px rgba(0,0,0,0.08)":"none",whiteSpace:"nowrap"}}><span>{t.emoji}</span><span>{t.label}</span></button>)}
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"20px 26px"}}>
          {tab==="identity"&&<div>
            <div style={{display:"grid",gridTemplateColumns:"140px 1fr",gap:12,marginBottom:12}}>
              <div><label style={lbl}><Hash size={10} color={C.muted}/>Código *</label><input value={form.code} onChange={e=>set("code",e.target.value)} placeholder="ANT-001" style={inp}/></div>
              <div><label style={lbl}><Type size={10} color={C.muted}/>Nome *</label><input value={form.name} onChange={e=>set("name",e.target.value)} placeholder="Nome completo" style={inp}/></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div><label style={lbl}><Tag size={10} color={C.muted}/>Categoria *</label><select value={form.category} onChange={e=>set("category",e.target.value)} style={sel}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
              <div><label style={lbl}><ChevronRight size={10} color={C.muted}/>Subcategoria</label><select value={form.subcategory} onChange={e=>set("subcategory",e.target.value)} style={sel}>{(SUBCATEGORIES[form.category]??["Geral"]).map(s=><option key={s}>{s}</option>)}</select></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 90px",gap:12,marginBottom:16}}>
              <div><label style={lbl}><Building2 size={10} color={C.muted}/>Marca</label><SelectCustom value={form.brand} customValue={form.brandCustom} onChange={v=>set("brand",v)} onCustomChange={v=>set("brandCustom",v)} options={BRANDS}/></div>
              <div><label style={lbl}><Box size={10} color={C.muted}/>Modelo</label><input value={form.model} onChange={e=>set("model",e.target.value)} placeholder="S1007" style={inp}/></div>
              <div><label style={lbl}><Calendar size={10} color={C.muted}/>Ano</label><input type="number" value={form.year} onChange={e=>set("year",Number(e.target.value))} style={inp}/></div>
            </div>
            <div style={{marginBottom:16}}>
              <label style={lbl}><CheckCircle2 size={10} color={C.muted}/>Status</label>
              <div style={{display:"flex",gap:8}}>
                {([true,false] as const).map(v=><button key={String(v)} onClick={()=>set("active",v)} style={{flex:1,padding:"11px",borderRadius:11,border:`1.5px solid ${form.active===v?(v?C.success:C.danger):C.border}`,background:form.active===v?(v?"#F0FDF4":"#FEF2F2"):"#F8FAFC",color:form.active===v?(v?C.success:C.danger):C.muted,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{v?"✓ Ativo":"✗ Inativo"}</button>)}
              </div>
            </div>
            <div>
              <label style={lbl}><Sparkles size={10} color={C.muted}/>Tags</label>
              <div style={{display:"flex",gap:4,flexWrap:"wrap",minHeight:32,marginBottom:8}}>
                {form.tags.length===0&&<span style={{fontSize:12,color:C.muted}}>Nenhuma tag</span>}
                {form.tags.map(t=><span key={t} style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:12,background:`${C.blueM}14`,color:C.blueM,borderRadius:20,padding:"4px 11px",fontWeight:600}}>{t}<button onClick={()=>set("tags",form.tags.filter(x=>x!==t))} style={{background:"none",border:"none",cursor:"pointer",color:C.blueM,padding:0}}><X size={10}/></button></span>)}
              </div>
              <div style={{display:"flex",gap:8}}>
                <input value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(e.preventDefault(),addTag())} placeholder="Top Vendas, Destaque…" style={{...inp,flex:1}}/>
                <button onClick={addTag} style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"10px 16px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>+ Add</button>
              </div>
            </div>
          </div>}
          {tab==="specs"&&<div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div><label style={lbl}><Palette size={10} color={C.muted}/>Cor</label><SelectCustom value={form.color} customValue={form.colorCustom} onChange={v=>set("color",v)} onCustomChange={v=>set("colorCustom",v)} options={COLORS}/></div>
              <div><label style={lbl}><Box size={10} color={C.muted}/>Material</label><SelectCustom value={form.material} customValue={form.materialCustom} onChange={v=>set("material",v)} onCustomChange={v=>set("materialCustom",v)} options={MATERIALS}/></div>
              <div><label style={lbl}><Ruler size={10} color={C.muted}/>Peso</label><input value={form.weight} onChange={e=>set("weight",e.target.value)} placeholder="2,4 kg" style={inp}/></div>
              <div><label style={lbl}><Ruler size={10} color={C.muted}/>Dimensões</label><input value={form.dimensions} onChange={e=>set("dimensions",e.target.value)} placeholder="90×90×12cm" style={inp}/></div>
              <div><label style={lbl}><Zap size={10} color={C.muted}/>Voltagem</label><SelectCustom value={form.voltage} customValue={form.voltageCustom} onChange={v=>set("voltage",v)} onCustomChange={v=>set("voltageCustom",v)} options={VOLTAGES}/></div>
              <div><label style={lbl}><Shield size={10} color={C.muted}/>Garantia</label><input value={form.warranty} onChange={e=>set("warranty",e.target.value)} placeholder="12 meses" style={inp}/></div>
            </div>
            <div><label style={lbl}><Star size={10} color={C.muted}/>Avaliação</label>
              <div style={{display:"flex",alignItems:"center",gap:12}}><input type="range" min={0} max={5} step={0.1} value={form.rating} onChange={e=>set("rating",parseFloat(e.target.value))} style={{flex:1,accentColor:C.blueM}}/><span style={{fontSize:15,fontWeight:900,color:C.blueM,minWidth:32}}>{form.rating.toFixed(1)}</span><Stars rating={form.rating} size={13}/></div>
            </div>
            <div style={{marginTop:12}}><label style={lbl}><Tag size={10} color={C.muted}/>Características</label><textarea value={form.features} onChange={e=>set("features",e.target.value)} placeholder="Full HD, HDMI, USB…" style={{...inp,minHeight:80,resize:"vertical",lineHeight:1.7}}/></div>
          </div>}
          {tab==="pricing"&&<div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
              <div><label style={lbl}><DollarSign size={10} color={C.muted}/>Preço de Venda *</label><input type="number" min={0} step={0.01} value={form.price||""} onChange={e=>set("price",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/></div>
              <div><label style={lbl}><DollarSign size={10} color={C.muted}/>Custo</label><input type="number" min={0} step={0.01} value={form.cost||""} onChange={e=>set("cost",parseFloat(e.target.value)||0)} placeholder="0,00" style={inp}/></div>
            </div>
            {form.price>0&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
              {[{l:"Margem",v:`${margin.toFixed(1)}%`,c:margin>=40?C.success:margin>=20?"#D97706":C.danger,bg:margin>=40?"#F0FDF4":margin>=20?"#FFFBEB":"#FEF2F2"},{l:"Lucro",v:fmtBRL(form.price-form.cost),c:C.success,bg:"#F0FDF4"},{l:"Markup",v:`${form.cost>0?(form.price/form.cost).toFixed(2):"—"}x`,c:C.blueM,bg:"#EFF6FF"}].map(m=><div key={m.l} style={{background:m.bg,borderRadius:12,padding:"12px 14px",textAlign:"center"}}><p style={{fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.06em"}}>{m.l}</p><p style={{fontSize:20,fontWeight:900,color:m.c,margin:0}}>{m.v}</p></div>)}
            </div>}
            <div style={{borderTop:`1px solid ${C.border}`,paddingTop:16}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 80px",gap:12}}>
                <div><label style={lbl}><Warehouse size={10} color={C.muted}/>Qtd. Estoque *</label><input type="number" min={0} value={form.stock||""} onChange={e=>set("stock",parseInt(e.target.value)||0)} placeholder="0" style={inp}/></div>
                <div><label style={lbl}><AlertTriangle size={10} color={C.muted}/>Estoque Mínimo</label><input type="number" min={1} value={form.minStock||""} onChange={e=>set("minStock",parseInt(e.target.value)||1)} placeholder="5" style={inp}/></div>
                <div><label style={lbl}><Box size={10} color={C.muted}/>Unidade</label><SelectCustom value={form.unit} customValue={form.unitCustom} onChange={v=>set("unit",v)} onCustomChange={v=>set("unitCustom",v)} options={UNITS}/></div>
              </div>
            </div>
          </div>}
          {tab==="desc"&&<div>
            <label style={lbl}><FileText size={10} color={C.muted}/>Descrição</label>
            <textarea value={form.description} onChange={e=>set("description",e.target.value)} placeholder="Descreva o produto…" style={{...inp,minHeight:200,resize:"vertical",lineHeight:1.8}}/>
            <div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}><span style={{fontSize:11,color:C.muted}}>{form.description.length} caracteres</span></div>
          </div>}
        </div>
        <div style={{padding:"14px 26px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,flexShrink:0,background:"#F8FAFC",borderRadius:"0 0 24px 24px"}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:11,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          <button onClick={()=>onSave(form)} disabled={saving} style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:saving?"#94A3B8":`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:saving?"not-allowed":"pointer",fontFamily:"inherit"}}>
            {saving?<Loader2 size={14} style={{animation:"spin 1s linear infinite"}}/>:<Save size={14}/>}
            {saving?"Salvando…":initial?.id?"Salvar Alterações":"Cadastrar Produto"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({msg,ok}:{msg:string;ok:boolean}){
  return <div style={{position:"fixed",bottom:24,right:24,zIndex:2000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:"#fff",border:"1px solid #EEF2F8",borderLeft:`4px solid ${ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text}}>
    {ok?<CheckCircle2 size={15} color={C.success}/>:<AlertTriangle size={15} color={C.danger}/>} {msg}
  </div>;
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function Produtos() {
  const { user } = useAuth();
  const isADM = user?.profile === "ADM";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [search,   setSearch]   = useState("");
  const [catFilter,setCatFilter]= useState("Todas");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [activeOnly,setActiveOnly]=useState(false);
  const [stFilter, setStFilter] = useState("Todos");
  const [sort,     setSort]     = useState<{col:string;dir:"asc"|"desc"}>({col:"name",dir:"asc"});
  const [modal,    setModal]    = useState<"new"|"edit"|"detail"|null>(null);
  const [selected, setSelected] = useState<Product|null>(null);
  const [toast,    setToast]    = useState<{msg:string;ok:boolean}|null>(null);

  const showToast=(msg:string,ok=true)=>{setToast({msg,ok});setTimeout(()=>setToast(null),3200);};

  const load = useCallback(async()=>{
    setLoading(true);
    try {
      const data = await produtosAPI.listar();
      setProducts((data??[]).map(mapIn));
    } catch { showToast("Erro ao carregar produtos.",false); }
    finally { setLoading(false); }
  },[]);

  useEffect(()=>{load();},[load]);

  const handleSave=async(data:Omit<Product,"id">)=>{
    setSaving(true);
    try {
      const payload=mapOut(data);
      if(modal==="edit"&&selected){
        const r=await produtosAPI.atualizar(selected.id,payload);
        setProducts(p=>p.map(x=>x.id===selected.id?mapIn(r):x));
        showToast("Produto atualizado!");
      } else {
        const r=await produtosAPI.criar(payload);
        setProducts(p=>[mapIn(r),...p]);
        showToast("Produto cadastrado!");
      }
      setModal(null);setSelected(null);
    } catch(e:any){ showToast(e?.message??"Erro ao salvar.",false); }
    finally{ setSaving(false); }
  };

  const handleDelete=async(p:Product)=>{
    if(!confirm(`Remover "${p.name}"?`)) return;
    try {
      await produtosAPI.remover(p.id);
      setProducts(prev=>prev.filter(x=>x.id!==p.id));
      showToast("Produto removido.",false);
    } catch { showToast("Erro ao remover.",false); }
  };

  const filtered=useMemo(()=>{
    let d=products
      .filter(p=>catFilter==="Todas"||p.category===catFilter)
      .filter(p=>!activeOnly||p.active)
      .filter(p=>stFilter==="Todos"||stockStatus(p)===stFilter)
      .filter(p=>{const q=search.toLowerCase();return p.name.toLowerCase().includes(q)||p.code.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)||p.category.toLowerCase().includes(q);});
    return [...d].sort((a,b)=>{
      const av=(a as any)[sort.col],bv=(b as any)[sort.col];
      if(av===bv) return 0;
      const c=typeof av==="string"&&typeof bv==="string"?av.localeCompare(bv):(av<bv?-1:1);
      return c*(sort.dir==="asc"?1:-1);
    });
  },[products,catFilter,activeOnly,stFilter,search,sort]);

  const toggleSort=(col:string)=>setSort(s=>({col,dir:s.col===col&&s.dir==="asc"?"desc":"asc"}));
  const kpis=useMemo(()=>({
    total:products.length,ativos:products.filter(p=>p.active).length,
    criticos:products.filter(p=>["critical","out"].includes(stockStatus(p))).length,
    valorTotal:products.reduce((s,p)=>s+p.price*p.stock,0),
    cats:new Set(products.map(p=>p.category)).size,
  }),[products]);

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%"}}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

      {(modal==="new"||modal==="edit")&&<ModalForm initial={modal==="edit"?selected:null} onClose={()=>{setModal(null);setSelected(null);}} onSave={handleSave} saving={saving}/>}
      {modal==="detail"&&selected&&(
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.6)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={()=>{setModal(null);setSelected(null);}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:22,width:"100%",maxWidth:580,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(15,23,42,0.22)"}}>
            <div style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,padding:"24px 28px",borderRadius:"22px 22px 0 0",position:"relative",overflow:"hidden"}}>
              <button onClick={()=>{setModal(null);setSelected(null);}} style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",border:"none",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#fff",fontSize:16,lineHeight:1}}>✕</button>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:52,height:52,borderRadius:15,background:"rgba(255,255,255,0.20)",display:"flex",alignItems:"center",justifyContent:"center"}}><Package size={24} color="#fff"/></div>
                <div>
                  <code style={{fontSize:11,background:"rgba(255,255,255,0.20)",color:"#fff",borderRadius:6,padding:"2px 8px",fontWeight:700}}>{selected.code}</code>
                  <p style={{fontSize:17,fontWeight:800,color:"#fff",margin:"5px 0 4px"}}>{selected.name}</p>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                    <span style={{fontSize:11,fontWeight:700,background:SC[stockStatus(selected)].bg,color:SC[stockStatus(selected)].color,borderRadius:20,padding:"2px 9px"}}>{SC[stockStatus(selected)].label}</span>
                    <span style={{fontSize:11,fontWeight:700,background:selected.active?"#D1FAE5":"#FEE2E2",color:selected.active?"#059669":"#DC2626",borderRadius:20,padding:"2px 9px"}}>{selected.active?"Ativo":"Inativo"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div style={{padding:"24px 28px"}}>
              <Stars rating={selected.rating} size={13}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:14}}>
                {[{l:"Preço",v:fmtBRL(selected.price),c:"#059669"},{l:"Custo",v:fmtBRL(selected.cost),c:C.text},{l:"Em Estoque",v:`${selected.stock} ${selected.unit}`,c:C.text},{l:"Estoque Mín.",v:`${selected.minStock} ${selected.unit}`,c:C.text},{l:"Garantia",v:selected.warranty,c:C.text},{l:"Categoria",v:selected.category,c:C.blueM}].map(d=><div key={d.l} style={{background:"#F8FAFC",borderRadius:10,padding:"12px 14px"}}><p style={{fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.07em"}}>{d.l}</p><p style={{fontSize:15,fontWeight:800,color:d.c,margin:0}}>{d.v}</p></div>)}
              </div>
              {selected.description&&<div style={{marginTop:12}}><p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 6px",textTransform:"uppercase",letterSpacing:"0.07em"}}>Descrição</p><p style={{fontSize:13,color:C.sub,lineHeight:1.7,margin:0}}>{selected.description}</p></div>}
              {isADM&&<div style={{display:"flex",gap:10,marginTop:20,paddingTop:16,borderTop:`1px solid ${C.border}`}}>
                <button onClick={()=>setModal("edit")} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"11px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}><Edit2 size={14}/> Editar</button>
                <button onClick={()=>{setModal(null);setSelected(null);}} style={{flex:1,padding:"11px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Fechar</button>
              </div>}
            </div>
          </div>
        </div>
      )}
      {toast&&<Toast msg={toast.msg} ok={toast.ok}/>}

      {/* Hero */}
      <div style={{background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,borderRadius:18,padding:"24px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,gap:16,flexWrap:"wrap" as const,boxShadow:`0 8px 32px ${C.blue}33`,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>
        <div>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px"}}>Catálogo de <span style={{color:"#FDE68A"}}>Produtos</span></h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}><div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>{kpis.ativos} ativos</span>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#BAE6FD"}}><Package size={12}/> {kpis.total} cadastrados</span>
          </div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const}}>
          <button onClick={load} disabled={loading} style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.12)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.22)",borderRadius:11,padding:"11px 18px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            {loading?<Loader2 size={14} style={{animation:"spin 1s linear infinite"}}/>:<RefreshCw size={14}/>} Atualizar
          </button>
          {isADM&&<button onClick={()=>setModal("new")} style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`}}><Plus size={15}/> Novo Produto</button>}
        </div>
      </div>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:22}}>
        <KpiCard label="Total de Produtos"    value={String(kpis.total)}                          icon="📦" accent={C.blueM}  trend={4.2}  note="vs mês anterior"/>
        <KpiCard label="Produtos Ativos"      value={String(kpis.ativos)}                         icon="✅" accent={C.success} trend={6.1}  note="disponíveis"/>
        <KpiCard label="Críticos / Esgotados" value={String(kpis.criticos)}                       icon="🚨" accent={C.danger}  trend={-2.5} note="precisam atenção"/>
        <KpiCard label="Categorias"           value={String(kpis.cats)}                           icon="🏷️" accent="#8B5CF6" trend={0.0}  note="tipos cadastrados"/>
        <KpiCard label="Valor em Catálogo"    value={`R$ ${(kpis.valorTotal/1000).toFixed(0)}k`} icon="💰" accent={C.orange}  trend={9.7}  note="estoque × preço"/>
      </div>

      {kpis.criticos>0&&<div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:12,padding:"12px 18px",marginBottom:18}}><AlertTriangle size={16} color={C.danger}/><span style={{fontSize:13,color:C.danger,fontWeight:600}}>{kpis.criticos} produto(s) com estoque crítico!</span></div>}

      {/* Filtros */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
          <div style={{position:"relative",flex:"1 1 260px"}}><Search size={14} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome, código, marca…" style={{...inp,paddingLeft:36}} onFocus={e=>(e.target.style.borderColor=C.blueM)} onBlur={e=>(e.target.style.borderColor="#E2E8F0")}/></div>
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {(["Todos","ok","low","critical","out"] as const).map((s,i)=>{const ls:Record<string,string>={Todos:"Todos",ok:"Normal",low:"Baixo",critical:"Crítico",out:"Esgotado"};return <button key={s} onClick={()=>setStFilter(s)} style={{padding:"9px 13px",border:"none",cursor:"pointer",background:stFilter===s?"#EFF6FF":"transparent",color:stFilter===s?C.blueM:C.sub,fontSize:12,fontWeight:stFilter===s?700:500,fontFamily:"inherit",borderRight:i<4?`1px solid ${C.border}`:"none"}}>{ls[s]}</button>;})}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"0 12px"}}><BarChart2 size={13} color={C.muted}/><select value={catFilter} onChange={e=>setCatFilter(e.target.value)} style={{...sel,background:"transparent",border:"none",padding:"9px 0",width:"auto"}}><option value="Todas">Todas</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
          <button onClick={()=>setActiveOnly(v=>!v)} style={{display:"flex",alignItems:"center",gap:6,background:activeOnly?"#F0FDF4":C.card,border:`1px solid ${activeOnly?"#A7F3D0":C.border}`,borderRadius:10,padding:"9px 14px",color:activeOnly?C.success:C.sub,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}><CheckCircle2 size={14}/> Apenas ativos</button>
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden",marginLeft:"auto"}}>{(["grid","list"] as const).map(v=><button key={v} onClick={()=>setViewMode(v)} style={{display:"flex",alignItems:"center",gap:5,padding:"9px 14px",border:"none",cursor:"pointer",background:viewMode===v?"#EFF6FF":"transparent",color:viewMode===v?C.blueM:C.sub,fontSize:12,fontWeight:viewMode===v?700:500,fontFamily:"inherit"}}>{v==="grid"?<Grid size={13}/>:<List size={13}/>}{v==="grid"?"Grid":"Lista"}</button>)}</div>
          <span style={{fontSize:12,color:C.muted}}><strong style={{color:C.text}}>{filtered.length}</strong> produto(s)</span>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>
          {["Todas",...CATEGORIES].map(c=>{const active=catFilter===c,color=c==="Todas"?C.blueM:(CAT_COLOR[c]??C.blueM);return <button key={c} onClick={()=>setCatFilter(c)} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 13px",borderRadius:20,border:`1px solid ${active?color:C.border}`,background:active?`${color}18`:C.card,color:active?color:C.sub,fontSize:12,fontWeight:active?700:500,cursor:"pointer",fontFamily:"inherit"}}><Tag size={10}/>{c}</button>;})}
        </div>
      </div>

      {/* Loading */}
      {loading&&<div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:"60px",gap:12,color:C.muted}}><Loader2 size={24} style={{animation:"spin 1s linear infinite"}} color={C.blueM}/><span style={{fontSize:14,fontWeight:600}}>Carregando produtos…</span></div>}

      {/* Grid */}
      {!loading&&viewMode==="grid"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))",gap:14}}>
          {filtered.length===0&&<div style={{gridColumn:"1/-1",textAlign:"center",padding:"48px",color:C.muted,fontSize:14}}><div style={{fontSize:40,marginBottom:12}}>🔍</div>Nenhum produto encontrado</div>}
          {filtered.map(p=>{
            const cc=CAT_COLOR[p.category]??C.blueM,st=stockStatus(p),cfg=SC[st],margin=p.price>0?((p.price-p.cost)/p.price*100).toFixed(0):"0";
            return <div key={p.id} style={{background:C.card,border:`1.5px solid ${st==="out"?"#C4B5FD":st==="critical"?"#FECACA":C.border}`,borderRadius:16,display:"flex",flexDirection:"column",position:"relative",boxShadow:"0 1px 8px rgba(15,23,42,0.06)",transition:"all 0.2s",overflow:"hidden"}} onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(-2px)";}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(0)";}}>
              <div style={{height:4,background:cc,borderRadius:"16px 16px 0 0"}}/>
              <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10,flex:1}}>
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
                  <div style={{width:44,height:44,borderRadius:12,background:`${cc}14`,display:"flex",alignItems:"center",justifyContent:"center"}}><Package size={20} color={cc}/></div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:p.active?C.success:"#94A3B8"}}/>
                    <span style={{fontSize:10,fontWeight:700,color:cfg.color,background:cfg.bg,borderRadius:20,padding:"2px 7px"}}>{cfg.label}</span>
                  </div>
                </div>
                <div>
                  <code style={{fontSize:10,color:cc,background:`${cc}12`,borderRadius:5,padding:"1px 6px",fontWeight:700}}>{p.code}</code>
                  <p style={{fontSize:14,fontWeight:700,color:C.text,margin:"5px 0 2px",lineHeight:1.3}}>{p.name}</p>
                  <p style={{fontSize:11,color:C.muted,margin:0}}>{p.brand} · {p.category}</p>
                </div>
                <Stars rating={p.rating}/>
                {p.tags.length>0&&<div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{p.tags.map(t=><span key={t} style={{fontSize:10,fontWeight:700,background:`${C.blueM}14`,color:C.blueM,borderRadius:20,padding:"2px 7px"}}>{t}</span>)}</div>}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginTop:"auto"}}>
                  <div><p style={{fontSize:18,fontWeight:900,color:C.success,margin:0}}>{fmtBRL(p.price)}</p><p style={{fontSize:11,color:C.muted,margin:0}}>Margem: <span style={{color:C.orange,fontWeight:700}}>{margin}%</span></p></div>
                  <div style={{textAlign:"right"}}><p style={{fontSize:16,fontWeight:800,color:cfg.color,margin:0}}>{p.stock}</p><p style={{fontSize:10,color:C.muted,margin:0}}>{p.unit}</p></div>
                </div>
                <div style={{height:3,borderRadius:3,background:"#F1F5F9",overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min((p.stock/Math.max(p.minStock*2,1))*100,100)}%`,background:cfg.color,borderRadius:3}}/></div>
                <div style={{display:"flex",gap:6,paddingTop:6,borderTop:`1px solid ${C.border}`}} onClick={e=>e.stopPropagation()}>
                  <button onClick={()=>{setSelected(p);setModal("detail");}} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:8,padding:"7px",cursor:"pointer",color:C.blueM,fontSize:12,fontWeight:600,fontFamily:"inherit"}}><Eye size={13}/> Ver</button>
                  {isADM&&<><button onClick={()=>{setSelected(p);setModal("edit");}} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:8,padding:"7px",cursor:"pointer",color:"#D97706",fontSize:12,fontWeight:600,fontFamily:"inherit"}}><Edit2 size={13}/> Editar</button><button onClick={()=>handleDelete(p)} style={{display:"flex",alignItems:"center",justifyContent:"center",background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:8,padding:"7px 9px",cursor:"pointer",color:C.danger,fontFamily:"inherit"}}><Trash2 size={13}/></button></>}
                </div>
              </div>
            </div>;
          })}
        </div>
      )}

      {/* List */}
      {!loading&&viewMode==="list"&&(
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,overflow:"hidden"}}>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",minWidth:800}}>
              <thead><tr style={{background:"#F8FAFC"}}>
                {[{h:"Código",col:"code"},{h:"Produto",col:"name"},{h:"Categoria",col:"category"},{h:"Preço",col:"price"},{h:"Estoque",col:"stock"},{h:"Status",col:null},{h:"",col:null}].map(({h,col})=>(
                  <th key={h} onClick={()=>col&&toggleSort(col)} style={{padding:"11px 14px",textAlign:"left",fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.07em",cursor:col?"pointer":"default",whiteSpace:"nowrap",userSelect:"none",borderBottom:`1px solid ${C.border}`}}>
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}>{h}{col&&<span style={{display:"inline-flex",flexDirection:"column",verticalAlign:"middle"}}><ChevronUp size={9} color={sort.col===col&&sort.dir==="asc"?C.blueM:"#CBD5E1"}/><ChevronDown size={9} color={sort.col===col&&sort.dir==="desc"?C.blueM:"#CBD5E1"} style={{marginTop:-2}}/></span>}</span>
                  </th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.length===0&&<tr><td colSpan={7} style={{padding:48,textAlign:"center",color:C.muted}}><div style={{fontSize:36,marginBottom:10}}>🔍</div>Nenhum produto encontrado</td></tr>}
                {filtered.map((p,i)=>{
                  const cc=CAT_COLOR[p.category]??C.blueM,st=stockStatus(p),cfg=SC[st];
                  return <tr key={p.id} style={{borderBottom:`1px solid ${C.bg}`,background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}} onMouseEnter={e=>((e.currentTarget as HTMLElement).style.background="#F0F7FF")} onMouseLeave={e=>((e.currentTarget as HTMLElement).style.background=i%2===0?C.card:"#FAFBFF")}>
                    <td style={{padding:"12px 14px"}}><code style={{fontSize:12,color:cc,background:`${cc}12`,borderRadius:5,padding:"2px 7px",fontWeight:700}}>{p.code}</code></td>
                    <td style={{padding:"12px 14px"}}><p style={{fontSize:13,fontWeight:600,color:C.text,margin:"0 0 1px"}}>{p.name}</p><p style={{fontSize:11,color:C.muted,margin:0}}>{p.brand}</p></td>
                    <td style={{padding:"12px 14px"}}><span style={{fontSize:11,fontWeight:700,color:cc,background:`${cc}14`,borderRadius:20,padding:"3px 10px"}}>{p.category}</span></td>
                    <td style={{padding:"12px 14px",fontSize:14,fontWeight:800,color:C.success}}>{fmtBRL(p.price)}</td>
                    <td style={{padding:"12px 14px"}}><span style={{fontSize:14,fontWeight:800,color:cfg.color}}>{p.stock} <span style={{fontSize:10,color:C.muted,fontWeight:400}}>{p.unit}</span></span></td>
                    <td style={{padding:"12px 14px"}}><span style={{fontSize:11,fontWeight:700,color:cfg.color,background:cfg.bg,border:`1px solid ${cfg.border}`,borderRadius:20,padding:"3px 10px"}}>{cfg.label}</span></td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",gap:6}}>
                        <button onClick={()=>{setSelected(p);setModal("detail");}} style={{background:"#EFF6FF",border:"1px solid #BFDBFE",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:C.blueM,fontSize:12,fontFamily:"inherit",fontWeight:600,display:"flex",alignItems:"center",gap:4}}><Eye size={12}/> Ver</button>
                        {isADM&&<><button onClick={()=>{setSelected(p);setModal("edit");}} style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:8,padding:"5px 8px",cursor:"pointer",color:"#D97706",fontFamily:"inherit"}}><Edit2 size={12}/></button><button onClick={()=>handleDelete(p)} style={{background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:8,padding:"5px 8px",cursor:"pointer",color:C.danger,fontFamily:"inherit"}}><Trash2 size={12}/></button></>}
                      </div>
                    </td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <div style={{padding:"13px 18px",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:"#F8FAFC"}}>
            <span style={{fontSize:12,color:C.sub}}>Exibindo <strong style={{color:C.text}}>{filtered.length}</strong> de <strong style={{color:C.text}}>{products.length}</strong> produtos</span>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}><div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/>Atualizado em tempo real</div>
          </div>
        </div>
      )}
    </div>
  );
}