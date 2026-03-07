// src/pages/admin/Usuarios.tsx
import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Plus, Edit2, Trash2, Eye, Shield, User, Search,
  CheckCircle2, X, Save, Lock, Unlock, Key, Clock,
  TrendingUp, TrendingDown, AlertTriangle, RefreshCw,
  Users, Crown, Briefcase, UserCheck, MoreVertical,
  Mail, Phone, Calendar, Activity, ChevronUp, ChevronDown,
  Copy, RotateCcw, Zap,
} from "lucide-react";

const C = {
  bg:"#B8C4D4", card:"#ffffff", border:"#E8EDF4",
  blue:"#1B3A8A", blueM:"#2563EB", orange:"#F5A623",
  text:"#0F172A", sub:"#64748B", muted:"#94A3B8",
  success:"#10B981", danger:"#EF4444", surface:"#F8FAFC",
  amber:"#F59E0B", purple:"#8B5CF6",
};

type Profile = "ADM" | "Vendedor" | "Funcionário" | "Estoque";
type Status  = "ativo" | "inativo" | "bloqueado";

interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  perfil: Profile;
  status: Status;
  modulos: string[];
  ultimoAcesso: string;
  dataCadastro: string;
  avatar: string;
  senha?: string;
}

const PERFIS: Profile[] = ["ADM", "Vendedor", "Funcionário", "Estoque"];

const PERFIL_META: Record<Profile, { label: string; color: string; bg: string; border: string; icon: React.ReactNode; desc: string }> = {
  ADM:         { label:"ADM",         color:"#D97706", bg:"#FFFBEB", border:"#FDE68A", icon:<Crown size={12}/>,     desc:"Acesso total ao sistema" },
  Vendedor:    { label:"Vendedor",    color:C.blueM,   bg:"#EFF6FF", border:"#BFDBFE", icon:<Briefcase size={12}/>, desc:"Vendas, Scanner, Clientes" },
  "Funcionário": { label:"Funcionário", color:C.purple,  bg:"#F5F3FF", border:"#DDD6FE", icon:<UserCheck size={12}/>, desc:"Acesso básico ao sistema" },
  Estoque:     { label:"Estoque",     color:C.success, bg:"#F0FDF4", border:"#A7F3D0", icon:<Briefcase size={12}/>, desc:"Produtos e Estoque" },
};

const STATUS_META: Record<Status, { label: string; color: string; bg: string; border: string }> = {
  ativo:     { label:"Ativo",     color:"#059669", bg:"#D1FAE5", border:"#A7F3D0" },
  inativo:   { label:"Inativo",   color:C.muted,   bg:"#F1F5F9", border:"#E2E8F0" },
  bloqueado: { label:"Bloqueado", color:C.danger,  bg:"#FEE2E2", border:"#FECACA" },
};

const MODULOS_DISPONIVEIS = [
  "Dashboard","Produtos","Estoque","Clientes","Vendas",
  "Scanner","Comprovante","Financeiro","Relatórios","Usuários","Configurações",
];

const MODULOS_POR_PERFIL: Record<Profile, string[]> = {
  ADM:           MODULOS_DISPONIVEIS,
  Vendedor:      ["Dashboard","Clientes","Vendas","Scanner","Comprovante"],
  "Funcionário": ["Dashboard","Estoque","Produtos"],
  Estoque:       ["Dashboard","Produtos","Estoque"],
};

const USUARIOS_MOCK: Usuario[] = [
  { id:1, nome:"Admin Geral",    email:"admin@casadaantenas.com.br", telefone:"(86) 99999-0000", perfil:"ADM",         status:"ativo",    modulos:MODULOS_DISPONIVEIS,  ultimoAcesso:"Hoje 08:00",    dataCadastro:"01/01/2024", avatar:"AG" },
  { id:2, nome:"Carlos Vendedor",email:"carlos@casadaantenas.com.br",telefone:"(86) 98888-1111", perfil:"Vendedor",    status:"ativo",    modulos:MODULOS_POR_PERFIL["Vendedor"],      ultimoAcesso:"Hoje 09:15",    dataCadastro:"15/02/2024", avatar:"CV" },
  { id:3, nome:"Ana Estoque",    email:"ana@casadaantenas.com.br",   telefone:"(86) 97777-2222", perfil:"Funcionário", status:"ativo",    modulos:MODULOS_POR_PERFIL["Funcionário"],   ultimoAcesso:"Ontem 17:00",   dataCadastro:"10/03/2024", avatar:"AE" },
  { id:4, nome:"João Financeiro",email:"joao@casadaantenas.com.br",  telefone:"(86) 96666-3333", perfil:"Estoque",     status:"inativo",  modulos:MODULOS_POR_PERFIL["Estoque"],       ultimoAcesso:"3 dias atrás",  dataCadastro:"20/04/2024", avatar:"JF" },
  { id:5, nome:"Maria Vendas",   email:"maria@casadaantenas.com.br", telefone:"(86) 95555-4444", perfil:"Vendedor",    status:"bloqueado",modulos:MODULOS_POR_PERFIL["Vendedor"],      ultimoAcesso:"1 semana atrás",dataCadastro:"05/05/2024", avatar:"MV" },
];

const fmt = (v: number) => v.toLocaleString("pt-BR");

function KpiCard({ label, value, icon, accent, trend, sub }: {
  label:string; value:string; icon:string; accent:string; trend:number; sub:string;
}) {
  const [hov, setHov] = useState(false);
  const up = trend >= 0;
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      background:C.card, borderRadius:16, padding:"22px 22px 18px",
      border:`1px solid ${hov?accent+"44":C.border}`,
      boxShadow: hov?`0 6px 24px ${accent}18`:"0 1px 4px rgba(15,23,42,0.06)",
      display:"flex", flexDirection:"column" as const, gap:14,
      transition:"all 0.2s", cursor:"default", position:"relative" as const, overflow:"hidden",
    }}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${accent},${accent}66)`,borderRadius:"16px 16px 0 0"}}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div style={{width:44,height:44,borderRadius:12,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{icon}</div>
        <span style={{display:"flex",alignItems:"center",gap:3,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:up?"#DCFCE7":"#FEE2E2",color:up?"#16A34A":"#DC2626"}}>
          {up?<TrendingUp size={10}/>:<TrendingDown size={10}/>}{up?"+":""}{trend}%
        </span>
      </div>
      <div>
        <div style={{fontSize:28,fontWeight:900,color:accent,letterSpacing:"-0.5px",lineHeight:1}}>{value}</div>
        <div style={{fontSize:13,color:C.sub,marginTop:4,fontWeight:500}}>{label}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{height:3,borderRadius:3,background:C.border,flex:1,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.min(100,Math.abs(trend)*4+40)}%`,background:`linear-gradient(90deg,${accent},${accent}aa)`,borderRadius:3}}/>
        </div>
        <span style={{fontSize:11,color:C.muted,whiteSpace:"nowrap" as const}}>{sub}</span>
      </div>
    </div>
  );
}

function AvatarCircle({ initials, perfil, size=40 }: { initials:string; perfil:Profile; size?:number }) {
  const meta = PERFIL_META[perfil];
  return (
    <div style={{
      width:size, height:size, borderRadius:"50%", flexShrink:0,
      background:`linear-gradient(135deg,${meta.color},${meta.color}99)`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:size*0.35, fontWeight:800, color:"#fff",
      boxShadow:`0 2px 8px ${meta.color}44`, border:`2px solid ${meta.border}`,
    }}>{initials}</div>
  );
}

function ModalForm({ initial, onClose, onSave }: {
  initial: Usuario | null; onClose: ()=>void; onSave: (u: Omit<Usuario,"id">)=>void;
}) {
  const blank: Omit<Usuario,"id"> = {
    nome:"", email:"", telefone:"", perfil:"Vendedor", status:"ativo",
    modulos:[...MODULOS_POR_PERFIL["Vendedor"]], ultimoAcesso:"—", dataCadastro:new Date().toLocaleDateString("pt-BR"), avatar:"", senha:"",
  };
  const [form, setForm] = useState<Omit<Usuario,"id">>(initial ? {...initial} : blank);

  const set = <K extends keyof Omit<Usuario,"id">>(k:K, v: Omit<Usuario,"id">[K]) => setForm(f=>({...f,[k]:v}));
  const toggleMod = (m:string) => set("modulos", form.modulos.includes(m)?form.modulos.filter(x=>x!==m):[...form.modulos,m]);
  const applyPerfil = (p:Profile) => { set("perfil",p); set("modulos",[...MODULOS_POR_PERFIL[p]]); };

  const inp: React.CSSProperties = {
    width:"100%", background:C.surface, border:`1.5px solid ${C.border}`, borderRadius:10,
    padding:"10px 13px", fontSize:13, color:C.text, outline:"none", fontFamily:"inherit",
    boxSizing:"border-box" as const, transition:"border-color 0.15s",
  };
  const lbl: React.CSSProperties = { fontSize:11, fontWeight:700, color:C.sub, display:"flex", alignItems:"center", gap:5, marginBottom:6, textTransform:"uppercase" as const, letterSpacing:"0.07em" };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.65)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bg,borderRadius:22,width:"100%",maxWidth:560,maxHeight:"92vh",display:"flex",flexDirection:"column" as const,boxShadow:"0 32px 80px rgba(15,23,42,0.28)"}}>

        {/* Header */}
        <div style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,borderRadius:"22px 22px 0 0",padding:"22px 26px",position:"relative" as const,overflow:"hidden",flexShrink:0}}>
          <div style={{position:"absolute",right:-20,top:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.08)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",left:-10,bottom:-20,width:80,height:80,borderRadius:"50%",background:`${C.orange}18`,pointerEvents:"none"}}/>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",position:"relative"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:13,background:"rgba(255,255,255,0.18)",display:"flex",alignItems:"center",justifyContent:"center"}}><User size={20} color="#fff"/></div>
              <div>
                <h2 style={{fontSize:16,fontWeight:900,color:"#fff",margin:0}}>{initial?"Editar Usuário":"Novo Usuário"}</h2>
                <p style={{fontSize:11,color:"rgba(255,255,255,0.65)",margin:0}}>Defina permissões e dados de acesso</p>
              </div>
            </div>
            <button onClick={onClose} style={{width:32,height:32,background:"rgba(255,255,255,0.15)",border:"none",borderRadius:9,cursor:"pointer",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}><X size={15}/></button>
          </div>
        </div>

        <div style={{flex:1,overflowY:"auto",padding:"22px 26px"}}>
          {/* Dados pessoais */}
          <div style={{background:C.card,borderRadius:14,padding:"18px",border:`1px solid ${C.border}`,marginBottom:14}}>
            <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 14px",textTransform:"uppercase" as const,letterSpacing:"0.08em",display:"flex",alignItems:"center",gap:6}}><User size={11}/>Dados Pessoais</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div style={{gridColumn:"span 2"}}>
                <label style={lbl}><User size={10} color={C.muted}/>Nome Completo *</label>
                <input value={form.nome} onChange={e=>set("nome",e.target.value)} placeholder="Nome do usuário" style={inp}/>
              </div>
              <div>
                <label style={lbl}><Mail size={10} color={C.muted}/>E-mail *</label>
                <input type="email" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="email@empresa.com" style={inp}/>
              </div>
              <div>
                <label style={lbl}><Phone size={10} color={C.muted}/>Telefone</label>
                <input value={form.telefone} onChange={e=>set("telefone",e.target.value)} placeholder="(86) 99999-0000" style={inp}/>
              </div>
              <div>
                <label style={lbl}><Key size={10} color={C.muted}/>Senha {!initial&&"*"}</label>
                <input type="password" value={form.senha||""} onChange={e=>set("senha",e.target.value)} placeholder={initial?"Deixe em branco para manter":"Senha de acesso"} style={inp}/>
              </div>
              <div>
                <label style={lbl}><Activity size={10} color={C.muted}/>Status</label>
                <select value={form.status} onChange={e=>set("status",e.target.value as Status)} style={{...inp,cursor:"pointer"}}>
                  {(["ativo","inativo","bloqueado"] as Status[]).map(s=><option key={s} value={s}>{STATUS_META[s].label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Perfil */}
          <div style={{background:C.card,borderRadius:14,padding:"18px",border:`1px solid ${C.border}`,marginBottom:14}}>
            <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 12px",textTransform:"uppercase" as const,letterSpacing:"0.08em",display:"flex",alignItems:"center",gap:6}}><Shield size={11}/>Perfil de Acesso</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {PERFIS.map(p=>{
                const m=PERFIL_META[p]; const act=form.perfil===p;
                return (
                  <button key={p} onClick={()=>applyPerfil(p)} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 13px",border:`1.5px solid ${act?m.color:C.border}`,borderRadius:11,background:act?m.bg:C.surface,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",textAlign:"left" as const}}>
                    <div style={{width:30,height:30,borderRadius:9,background:act?`${m.color}22`:"#F1F5F9",display:"flex",alignItems:"center",justifyContent:"center",color:act?m.color:C.muted,flexShrink:0}}>{m.icon}</div>
                    <div>
                      <p style={{fontSize:13,fontWeight:act?700:500,color:act?m.color:C.text,margin:"0 0 1px"}}>{m.label}</p>
                      <p style={{fontSize:10,color:C.muted,margin:0}}>{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Módulos */}
          <div style={{background:C.card,borderRadius:14,padding:"18px",border:`1px solid ${C.border}`}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:0,textTransform:"uppercase" as const,letterSpacing:"0.08em",display:"flex",alignItems:"center",gap:6}}><Key size={11}/>Módulos Permitidos</p>
              <span style={{fontSize:11,fontWeight:700,background:`${C.blueM}14`,color:C.blueM,borderRadius:20,padding:"2px 9px"}}>{form.modulos.length}/{MODULOS_DISPONIVEIS.length}</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap" as const,gap:7}}>
              {MODULOS_DISPONIVEIS.map(m=>{
                const on=form.modulos.includes(m);
                return (
                  <button key={m} onClick={()=>toggleMod(m)} style={{display:"flex",alignItems:"center",gap:5,padding:"6px 12px",border:`1px solid ${on?C.blueM:C.border}`,borderRadius:20,background:on?"#EFF6FF":C.surface,color:on?C.blueM:C.muted,fontSize:12,fontWeight:on?700:400,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                    {on&&<CheckCircle2 size={10}/>}{m}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{padding:"14px 26px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,flexShrink:0,background:"#F8FAFC",borderRadius:"0 0 22px 22px"}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:11,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
          <button onClick={()=>{onSave({...form,avatar:form.nome.split(" ").map(w=>w[0]).join("").substring(0,2).toUpperCase()});onClose();}}
            style={{flex:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:11,padding:"12px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.blueM}44`}}>
            <Save size={14}/>{initial?"Salvar Alterações":"Cadastrar Usuário"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalDetail({ u, onClose, onEdit }: { u:Usuario; onClose:()=>void; onEdit:()=>void }) {
  const pm = PERFIL_META[u.perfil];
  const sm = STATUS_META[u.status];
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.65)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:22,width:"100%",maxWidth:500,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(15,23,42,0.22)"}}>
        <div style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,padding:"24px 28px",borderRadius:"22px 22px 0 0",position:"relative" as const,overflow:"hidden"}}>
          <div style={{position:"absolute",right:-20,top:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.08)",pointerEvents:"none"}}/>
          <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",border:"none",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#fff",fontSize:16,lineHeight:1}}>✕</button>
          <div style={{display:"flex",alignItems:"center",gap:16,position:"relative"}}>
            <AvatarCircle initials={u.avatar} perfil={u.perfil} size={56}/>
            <div>
              <p style={{fontSize:18,fontWeight:900,color:"#fff",margin:"0 0 6px"}}>{u.nome}</p>
              <div style={{display:"flex",gap:6,flexWrap:"wrap" as const}}>
                <span style={{fontSize:11,fontWeight:700,background:pm.bg,color:pm.color,borderRadius:20,padding:"2px 9px",display:"flex",alignItems:"center",gap:4}}>{pm.icon}{pm.label}</span>
                <span style={{fontSize:11,fontWeight:700,background:sm.bg,color:sm.color,borderRadius:20,padding:"2px 9px"}}>{sm.label}</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{padding:"24px 28px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
            {[
              {icon:<Mail size={12}/>,     label:"E-mail",         value:u.email},
              {icon:<Phone size={12}/>,    label:"Telefone",       value:u.telefone||"—"},
              {icon:<Clock size={12}/>,    label:"Último Acesso",  value:u.ultimoAcesso},
              {icon:<Calendar size={12}/>, label:"Cadastrado em",  value:u.dataCadastro},
            ].map(f=>(
              <div key={f.label} style={{background:C.surface,borderRadius:10,padding:"12px 14px",border:`1px solid ${C.border}`}}>
                <div style={{display:"flex",alignItems:"center",gap:5,color:C.muted,marginBottom:4}}>{f.icon}<span style={{fontSize:9,fontWeight:700,textTransform:"uppercase" as const,letterSpacing:"0.08em"}}>{f.label}</span></div>
                <p style={{fontSize:12,fontWeight:700,color:C.text,margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" as const}}>{f.value}</p>
              </div>
            ))}
          </div>

          <div style={{background:C.surface,borderRadius:12,padding:"14px 16px",border:`1px solid ${C.border}`,marginBottom:16}}>
            <p style={{fontSize:11,fontWeight:700,color:C.muted,margin:"0 0 10px",textTransform:"uppercase" as const,letterSpacing:"0.08em"}}>Módulos com Acesso</p>
            <div style={{display:"flex",flexWrap:"wrap" as const,gap:6}}>
              {u.modulos.map(m=>(
                <span key={m} style={{fontSize:11,fontWeight:700,background:`${C.blueM}14`,color:C.blueM,border:`1px solid ${C.blueM}30`,borderRadius:20,padding:"3px 10px"}}>{m}</span>
              ))}
            </div>
          </div>

          <div style={{display:"flex",gap:10}}>
            <button onClick={onEdit} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:7,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"11px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 14px ${C.blueM}33`}}>
              <Edit2 size={14}/> Editar Usuário
            </button>
            <button onClick={onClose} style={{flex:1,padding:"11px",borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Fechar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg, ok }: { msg:string; ok:boolean }) {
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:2000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:"#fff",border:"1px solid #EEF2F8",borderLeft:`4px solid ${ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text}}>
      {ok?<CheckCircle2 size={15} color={C.success}/>:<AlertTriangle size={15} color={C.danger}/>} {msg}
    </div>
  );
}

export default function Usuarios() {
  const { user } = useAuth();
  const isADM = user?.profile === "ADM";

  const [usuarios, setUsuarios] = useState<Usuario[]>(USUARIOS_MOCK);
  const [search,   setSearch]   = useState("");
  const [perfFilter, setPerfFilter] = useState<"Todos"|Profile>("Todos");
  const [stFilter,   setStFilter]   = useState<"Todos"|Status>("Todos");
  const [sort, setSort] = useState<{col:string;dir:"asc"|"desc"}>({col:"nome",dir:"asc"});
  const [modal,    setModal]    = useState<"new"|"edit"|"detail"|null>(null);
  const [selected, setSelected] = useState<Usuario|null>(null);
  const [toast,    setToast]    = useState<{msg:string;ok:boolean}|null>(null);
  const [openMenu, setOpenMenu] = useState<number|null>(null);

  const showToast = (msg:string,ok=true) => {setToast({msg,ok});setTimeout(()=>setToast(null),3200);};

  const filtered = useMemo(()=>{
    let d = usuarios
      .filter(u=>perfFilter==="Todos"||u.perfil===perfFilter)
      .filter(u=>stFilter==="Todos"||u.status===stFilter)
      .filter(u=>u.nome.toLowerCase().includes(search.toLowerCase())||u.email.toLowerCase().includes(search.toLowerCase()));
    return [...d].sort((a,b)=>{
      const av=(a as any)[sort.col]; const bv=(b as any)[sort.col];
      if(av===bv) return 0;
      const cmp=typeof av==="string"?av.localeCompare(bv):(av<bv?-1:1);
      return cmp*(sort.dir==="asc"?1:-1);
    });
  },[usuarios,perfFilter,stFilter,search,sort]);

  const toggleSort=(col:string)=>setSort(s=>({col,dir:s.col===col&&s.dir==="asc"?"desc":"asc"}));

  const handleSave=(data:Omit<Usuario,"id">)=>{
    if(modal==="edit"&&selected){setUsuarios(p=>p.map(x=>x.id===selected.id?{...x,...data}:x));showToast("Usuário atualizado!");}
    else{setUsuarios(p=>[{id:Date.now(),...data},...p]);showToast("Usuário cadastrado!");}
  };
  const handleDelete=(u:Usuario)=>{setUsuarios(p=>p.filter(x=>x.id!==u.id));showToast("Usuário removido.",false);};
  const handleBlock=(u:Usuario)=>{setUsuarios(p=>p.map(x=>x.id===u.id?{...x,status:x.status==="bloqueado"?"ativo":"bloqueado"}:x));showToast(u.status==="bloqueado"?"Usuário desbloqueado!":"Usuário bloqueado.",u.status==="bloqueado");};

  const kpis = useMemo(()=>({
    total:    usuarios.length,
    ativos:   usuarios.filter(u=>u.status==="ativo").length,
    bloqueados:usuarios.filter(u=>u.status==="bloqueado").length,
    adms:     usuarios.filter(u=>u.perfil==="ADM").length,
  }),[usuarios]);

  const inp: React.CSSProperties = {
    background:"#F8FAFC", border:`1.5px solid ${C.border}`, borderRadius:10,
    padding:"10px 13px", fontSize:13, color:C.text, outline:"none", fontFamily:"inherit",
    boxSizing:"border-box" as const,
  };

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%",fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes blinkDot{0%,100%{opacity:1}50%{opacity:0.3}}
        .rh:hover{background:#F0F7FF!important;}
        .btn-scale:hover{transform:translateY(-1px)!important;}
        @media(max-width:720px){.kg4{grid-template-columns:1fr 1fr!important;}}
      `}</style>

      {modal&&(modal==="new"||modal==="edit")&&<ModalForm initial={modal==="edit"?selected:null} onClose={()=>{setModal(null);setSelected(null);}} onSave={handleSave}/>}
      {modal==="detail"&&selected&&<ModalDetail u={selected} onClose={()=>{setModal(null);setSelected(null);}} onEdit={()=>setModal("edit")}/>}
      {toast&&<Toast msg={toast.msg} ok={toast.ok}/>}
      {openMenu!==null&&<div style={{position:"fixed",inset:0,zIndex:90}} onClick={()=>setOpenMenu(null)}/>}

      {/* Hero */}
      <div style={{background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,borderRadius:18,padding:"24px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,gap:16,flexWrap:"wrap" as const,boxShadow:`0 8px 32px ${C.blue}33`,position:"relative" as const,overflow:"hidden"}}>
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>
        <div style={{position:"relative",zIndex:1}}>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px"}}>
            Usuários <span style={{color:"#FDE68A"}}>&amp; Acesso</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <span style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80",display:"inline-block",animation:"blinkDot 2s ease infinite"}}/> {kpis.ativos} ativos
            </span>
            <span style={{fontSize:12,color:"#BAE6FD",display:"flex",alignItems:"center",gap:5}}><Users size={12}/> {kpis.total} usuários cadastrados</span>
          </div>
        </div>
        <div style={{display:"flex",gap:10,position:"relative",zIndex:1,flexWrap:"wrap" as const}}>
          {isADM&&(
            <button onClick={()=>{setSelected(null);setModal("new");}} className="btn-scale" style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 20px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}>
              <Plus size={15}/> Novo Usuário
            </button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="kg4" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
        <KpiCard label="Total de Usuários"  value={fmt(kpis.total)}      icon="👥" accent={C.blueM}  trend={12}  sub="cadastrados"/>
        <KpiCard label="Usuários Ativos"    value={fmt(kpis.ativos)}     icon="✅" accent={C.success} trend={5}   sub="com acesso"/>
        <KpiCard label="Bloqueados"         value={fmt(kpis.bloqueados)} icon="🔒" accent={C.danger}  trend={-8}  sub="sem acesso"/>
        <KpiCard label="Administradores"    value={fmt(kpis.adms)}       icon="👑" accent={C.amber}   trend={0}   sub="acesso total"/>
      </div>

      {/* Filtros */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
        <div style={{display:"flex",gap:10,flexWrap:"wrap" as const,alignItems:"center"}}>
          <div style={{position:"relative" as const,flex:"1 1 260px"}}>
            <Search size={14} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail…" style={{...inp,paddingLeft:36,width:"100%"}}/>
          </div>

          {/* Filtro perfil */}
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {(["Todos","ADM","Vendedor","Funcionário","Estoque"] as const).map((p,i,arr)=>(
              <button key={p} onClick={()=>setPerfFilter(p as any)}
                style={{padding:"9px 14px",border:"none",cursor:"pointer",background:perfFilter===p?"#EFF6FF":"transparent",color:perfFilter===p?C.blueM:C.sub,fontSize:12,fontWeight:perfFilter===p?700:500,fontFamily:"inherit",borderRight:i<arr.length-1?`1px solid ${C.border}`:"none",transition:"all 0.15s"}}>
                {p}
              </button>
            ))}
          </div>

          {/* Filtro status */}
          <div style={{display:"flex",background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {(["Todos","ativo","inativo","bloqueado"] as const).map((s,i,arr)=>{
              const labels:Record<string,string>={Todos:"Todos",ativo:"Ativo",inativo:"Inativo",bloqueado:"Bloqueado"};
              return (
                <button key={s} onClick={()=>setStFilter(s as any)}
                  style={{padding:"9px 14px",border:"none",cursor:"pointer",background:stFilter===s?"#EFF6FF":"transparent",color:stFilter===s?C.blueM:C.sub,fontSize:12,fontWeight:stFilter===s?700:500,fontFamily:"inherit",borderRight:i<arr.length-1?`1px solid ${C.border}`:"none",transition:"all 0.15s"}}>
                  {labels[s]}
                </button>
              );
            })}
          </div>

          <button style={{display:"flex",alignItems:"center",gap:5,background:"#F8FAFC",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px",cursor:"pointer",fontSize:12,color:C.sub,fontFamily:"inherit"}}>
            <RefreshCw size={12}/> Atualizar
          </button>
          <span style={{fontSize:12,color:C.muted,marginLeft:"auto"}}><strong style={{color:C.text}}>{filtered.length}</strong> usuário(s)</span>
        </div>
      </div>

      {/* Tabela */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,overflow:"hidden",boxShadow:"0 1px 8px rgba(15,23,42,0.06)"}}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:780}}>
            <thead>
              <tr style={{background:"#F8FAFC"}}>
                {[{h:"Usuário",col:"nome"},{h:"Perfil",col:"perfil"},{h:"Módulos",col:null},{h:"Último Acesso",col:"ultimoAcesso"},{h:"Status",col:"status"},{h:"",col:null}].map(({h,col})=>(
                  <th key={h} onClick={()=>col&&toggleSort(col)} style={{padding:"12px 16px",textAlign:"left",fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.07em",cursor:col?"pointer":"default",whiteSpace:"nowrap" as const,userSelect:"none" as const,borderBottom:`1px solid ${C.border}`}}>
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}>
                      {h}
                      {col&&<span style={{display:"inline-flex",flexDirection:"column" as const,verticalAlign:"middle"}}>
                        <ChevronUp size={9} color={sort.col===col&&sort.dir==="asc"?C.blueM:"#CBD5E1"}/>
                        <ChevronDown size={9} color={sort.col===col&&sort.dir==="desc"?C.blueM:"#CBD5E1"} style={{marginTop:-2}}/>
                      </span>}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length===0&&(
                <tr><td colSpan={6} style={{padding:48,textAlign:"center" as const,color:C.muted,fontSize:14}}>
                  <div style={{fontSize:36,marginBottom:10}}>👤</div>Nenhum usuário encontrado
                </td></tr>
              )}
              {filtered.map((u,i)=>{
                const pm=PERFIL_META[u.perfil];
                const sm=STATUS_META[u.status];
                return (
                  <tr key={u.id} className="rh" style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?C.card:"#FAFBFF",transition:"background 0.12s"}}>
                    <td style={{padding:"13px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:12}}>
                        <AvatarCircle initials={u.avatar} perfil={u.perfil} size={38}/>
                        <div>
                          <p style={{fontSize:13,fontWeight:700,color:C.text,margin:"0 0 2px"}}>{u.nome}</p>
                          <p style={{fontSize:11,color:C.muted,margin:0,display:"flex",alignItems:"center",gap:4}}><Mail size={10}/>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{padding:"13px 16px"}}>
                      <span style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,fontWeight:700,color:pm.color,background:pm.bg,border:`1px solid ${pm.border}`,borderRadius:20,padding:"3px 10px"}}>{pm.icon}{pm.label}</span>
                    </td>
                    <td style={{padding:"13px 16px"}}>
                      <div style={{display:"flex",gap:4,flexWrap:"wrap" as const,maxWidth:260}}>
                        {u.modulos.slice(0,3).map(m=>(
                          <span key={m} style={{fontSize:10,fontWeight:600,background:`${C.blueM}12`,color:C.blueM,borderRadius:20,padding:"2px 8px"}}>{m}</span>
                        ))}
                        {u.modulos.length>3&&<span style={{fontSize:10,fontWeight:600,background:C.surface,color:C.muted,borderRadius:20,padding:"2px 8px",border:`1px solid ${C.border}`}}>+{u.modulos.length-3}</span>}
                      </div>
                    </td>
                    <td style={{padding:"13px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.sub}}>
                        <Clock size={12} color={C.muted}/>{u.ultimoAcesso}
                      </div>
                    </td>
                    <td style={{padding:"13px 16px"}}>
                      <span style={{fontSize:11,fontWeight:700,color:sm.color,background:sm.bg,border:`1px solid ${sm.border}`,borderRadius:20,padding:"3px 10px",display:"inline-block",whiteSpace:"nowrap" as const}}>{sm.label}</span>
                    </td>
                    <td style={{padding:"13px 16px"}}>
                      <div style={{display:"flex",gap:6,alignItems:"center"}}>
                        <button onClick={()=>{setSelected(u);setModal("detail");}} style={{background:"#EFF6FF",border:`1px solid #BFDBFE`,borderRadius:8,padding:"5px 10px",cursor:"pointer",color:C.blueM,fontSize:12,fontFamily:"inherit",fontWeight:600,display:"flex",alignItems:"center",gap:4}}><Eye size={12}/> Ver</button>
                        {isADM&&(
                          <>
                            <button onClick={()=>{setSelected(u);setModal("edit");}} style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:8,padding:"5px 8px",cursor:"pointer",color:"#D97706",fontFamily:"inherit"}}><Edit2 size={12}/></button>
                            <div style={{position:"relative" as const}}>
                              <button onClick={()=>setOpenMenu(openMenu===u.id?null:u.id)} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"5px 8px",cursor:"pointer",color:C.muted,fontFamily:"inherit",display:"flex",alignItems:"center"}}><MoreVertical size={12}/></button>
                              {openMenu===u.id&&(
                                <div style={{position:"absolute" as const,right:0,top:36,zIndex:100,background:"rgba(15,23,42,0.94)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:12,boxShadow:"0 8px 32px rgba(0,0,0,0.3)",width:180,padding:5}}>
                                  {[
                                    {icon:<Lock size={12}/>,   label:u.status==="bloqueado"?"Desbloquear":"Bloquear", color:u.status==="bloqueado"?C.success:C.danger, action:()=>{handleBlock(u);setOpenMenu(null);}},
                                    {icon:<Trash2 size={12}/>, label:"Remover usuário",  color:C.danger, action:()=>{handleDelete(u);setOpenMenu(null);}},
                                  ].map(opt=>(
                                    <button key={opt.label} onClick={opt.action} style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"9px 12px",border:"none",background:"transparent",color:"rgba(255,255,255,0.85)",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",borderRadius:8,textAlign:"left" as const}}>
                                      <span style={{color:opt.color,display:"flex"}}>{opt.icon}</span>{opt.label}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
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
        <div style={{padding:"12px 18px",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:"#F8FAFC"}}>
          <span style={{fontSize:12,color:C.sub}}>Exibindo <strong style={{color:C.text}}>{filtered.length}</strong> de <strong style={{color:C.text}}>{usuarios.length}</strong> usuários</span>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80"}}/> Atualizado agora mesmo
          </div>
        </div>
      </div>
    </div>
  );
}