// src/pages/admin/Configuracoes.tsx
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Save, Building2, Phone, Mail, MapPin, Hash, Globe,
  Bell, Shield, Palette, Database, Printer, Receipt,
  CheckCircle2, AlertTriangle, RefreshCw, X, Zap,
  Monitor, Moon, Sun, Eye, EyeOff, Lock, Unlock, Key,
  TrendingUp, Download, Upload, Trash2, Clock, Info,
  ChevronRight, Settings, Sliders, FileText, Package,
} from "lucide-react";

const C = {
  bg:"#B8C4D4", card:"#ffffff", border:"#E8EDF4",
  blue:"#1B3A8A", blueM:"#2563EB", orange:"#F5A623",
  text:"#0F172A", sub:"#64748B", muted:"#94A3B8",
  success:"#10B981", danger:"#EF4444", surface:"#F8FAFC",
  amber:"#F59E0B", purple:"#8B5CF6",
};

type TabKey = "empresa"|"sistema"|"fiscal"|"notificacoes"|"seguranca"|"backup";

const TABS: { key:TabKey; label:string; icon:React.ReactNode; desc:string }[] = [
  { key:"empresa",       label:"Empresa",        icon:<Building2 size={15}/>,  desc:"Dados da empresa" },
  { key:"sistema",       label:"Sistema",         icon:<Sliders size={15}/>,    desc:"Preferências gerais" },
  { key:"fiscal",        label:"Fiscal",          icon:<FileText size={15}/>,   desc:"NF-e e impostos" },
  { key:"notificacoes",  label:"Notificações",    icon:<Bell size={15}/>,       desc:"Alertas e avisos" },
  { key:"seguranca",     label:"Segurança",       icon:<Shield size={15}/>,     desc:"Acesso e senha" },
  { key:"backup",        label:"Backup",          icon:<Database size={15}/>,   desc:"Dados e exportação" },
];

interface EmpresaData {
  nome:string; cnpj:string; ie:string; email:string; telefone:string;
  cidade:string; estado:string; cep:string; endereco:string; site:string;
  logo:string; slogan:string;
}
interface SistemaData {
  tema:"claro"|"escuro"|"auto"; moeda:string; idioma:string;
  timezone:string; formatoData:string; casasDecimais:number;
  margemPadrao:number; estoqueMinPadrao:number; modoPDV:boolean;
}
interface FiscalData {
  regimeTributario:string; aliquotaISS:string; aliquotaICMS:string;
  serieNFe:string; ambienteNFe:"producao"|"homologacao";
  certificadoValidade:string; emiteNFe:boolean; emiteNFCe:boolean;
}
interface NotifData {
  estoqueMinimo:boolean; novaVenda:boolean; novoCadastro:boolean;
  alertaFinanceiro:boolean; backupDiario:boolean; emailAlertas:string;
  somAlertas:boolean; popupDesktop:boolean;
}
interface SegData {
  senhaAtual:string; novaSenha:string; confirmSenha:string;
  timeout:number; duplo:boolean; logAcessos:boolean;
  ipBloqueio:string; tentativasMax:number;
}

const fmtBRL = (v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

function Toast({ msg, ok }: { msg:string; ok:boolean }) {
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:2000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderRadius:14,background:"#fff",border:"1px solid #EEF2F8",borderLeft:`4px solid ${ok?C.success:C.danger}`,boxShadow:"0 8px 32px rgba(15,23,42,0.14)",fontSize:13,fontWeight:600,color:C.text,animation:"fadeUp 0.25s ease"}}>
      {ok?<CheckCircle2 size={15} color={C.success}/>:<AlertTriangle size={15} color={C.danger}/>} {msg}
    </div>
  );
}

function SectionCard({ title, icon, children, accent=C.blueM }: { title:string; icon:React.ReactNode; children:React.ReactNode; accent?:string }) {
  return (
    <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden",marginBottom:16}}>
      <div style={{height:3,background:`linear-gradient(90deg,${accent},${accent}55)`}}/>
      <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:34,height:34,borderRadius:10,background:`${accent}12`,display:"flex",alignItems:"center",justifyContent:"center",color:accent}}>{icon}</div>
        <span style={{fontSize:14,fontWeight:800,color:C.text}}>{title}</span>
      </div>
      <div style={{padding:"20px"}}>{children}</div>
    </div>
  );
}

function Toggle({ value, onChange, label, desc }: { value:boolean; onChange:(v:boolean)=>void; label:string; desc?:string }) {
  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:C.surface,borderRadius:11,border:`1px solid ${C.border}`,marginBottom:8}}>
      <div>
        <p style={{fontSize:13,fontWeight:700,color:C.text,margin:"0 0 2px"}}>{label}</p>
        {desc&&<p style={{fontSize:11,color:C.muted,margin:0}}>{desc}</p>}
      </div>
      <button onClick={()=>onChange(!value)} style={{
        width:44,height:24,borderRadius:12,border:"none",cursor:"pointer",
        background:value?`linear-gradient(135deg,${C.success},#059669)`:"#E2E8F0",
        position:"relative" as const,transition:"all 0.2s",flexShrink:0,
      }}>
        <div style={{position:"absolute",top:3,left:value?22:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,0.2)"}}/>
      </button>
    </div>
  );
}

const inp: React.CSSProperties = {
  width:"100%", background:C.surface, border:`1.5px solid ${C.border}`, borderRadius:10,
  padding:"10px 13px", fontSize:13, color:C.text, outline:"none", fontFamily:"inherit",
  boxSizing:"border-box" as const, transition:"border-color 0.15s",
};
const sel: React.CSSProperties = { ...inp, cursor:"pointer" };
const lbl: React.CSSProperties = {
  fontSize:11, fontWeight:700, color:C.sub, display:"flex", alignItems:"center", gap:5,
  marginBottom:6, textTransform:"uppercase" as const, letterSpacing:"0.07em",
};

function Grid2({ children }: { children:React.ReactNode }) {
  return <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>{children}</div>;
}
function Field({ label, icon, children, span=1 }: { label:string; icon?:React.ReactNode; children:React.ReactNode; span?:number }) {
  return (
    <div style={{gridColumn:`span ${span}`}}>
      <label style={lbl}>{icon}{label}</label>
      {children}
    </div>
  );
}

export default function Configuracoes() {
  const { user } = useAuth();
  const isADM = user?.profile === "ADM";

  const [tab, setTab] = useState<TabKey>("empresa");
  const [toast, setToast] = useState<{msg:string;ok:boolean}|null>(null);
  const [showPass, setShowPass] = useState(false);

  const showToast = (msg:string,ok=true) => { setToast({msg,ok}); setTimeout(()=>setToast(null),3000); };

  const [empresa, setEmpresa] = useState<EmpresaData>({
    nome:"Casa das Antenas Móveis", cnpj:"12.345.678/0001-99", ie:"19.869.580-5",
    email:"contato@casadasantenas.com.br", telefone:"(86) 99999-0000",
    cidade:"Santo Antônio de Lisboa", estado:"PI", cep:"64.700-000",
    endereco:"Rua Principal, 123 - Centro", site:"casadasantenas.com.br",
    logo:"", slogan:"Tecnologia em Conectividade",
  });

  const [sistema, setSistema] = useState<SistemaData>({
    tema:"claro", moeda:"BRL", idioma:"pt-BR", timezone:"America/Fortaleza",
    formatoData:"DD/MM/YYYY", casasDecimais:2, margemPadrao:40,
    estoqueMinPadrao:5, modoPDV:true,
  });

  const [fiscal, setFiscal] = useState<FiscalData>({
    regimeTributario:"Simples Nacional", aliquotaISS:"5.0", aliquotaICMS:"12.0",
    serieNFe:"001", ambienteNFe:"homologacao", certificadoValidade:"31/12/2025",
    emiteNFe:true, emiteNFCe:false,
  });

  const [notif, setNotif] = useState<NotifData>({
    estoqueMinimo:true, novaVenda:true, novoCadastro:false,
    alertaFinanceiro:true, backupDiario:true, emailAlertas:"admin@casadasantenas.com.br",
    somAlertas:true, popupDesktop:false,
  });

  const [seg, setSeg] = useState<SegData>({
    senhaAtual:"", novaSenha:"", confirmSenha:"",
    timeout:30, duplo:false, logAcessos:true, ipBloqueio:"", tentativasMax:5,
  });

  const setE   = <K extends keyof EmpresaData>(k:K, v:EmpresaData[K])   => setEmpresa(f=>({...f,[k]:v}));
  const setSis = <K extends keyof SistemaData>(k:K, v:SistemaData[K])   => setSistema(f=>({...f,[k]:v}));
  const setFis = <K extends keyof FiscalData>(k:K, v:FiscalData[K])     => setFiscal(f=>({...f,[k]:v}));
  const setN   = <K extends keyof NotifData>(k:K, v:NotifData[K])       => setNotif(f=>({...f,[k]:v}));
  const setSeg2= <K extends keyof SegData>(k:K, v:SegData[K])           => setSeg(f=>({...f,[k]:v}));

  const handleSave = () => { showToast("Configurações salvas com sucesso!"); };

  const tabMeta = TABS.find(t=>t.key===tab)!;

  return (
    <div style={{padding:"24px 28px",background:C.bg,minHeight:"100%",fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes blinkDot{0%,100%{opacity:1}50%{opacity:0.3}}
        .tab-btn:hover{background:#F0F7FF!important;color:${C.blueM}!important;}
        input:focus,select:focus{border-color:${C.blueM}!important;box-shadow:0 0 0 3px ${C.blueM}22!important;}
      `}</style>

      {toast&&<Toast msg={toast.msg} ok={toast.ok}/>}

      {/* Hero */}
      <div style={{background:`linear-gradient(130deg,${C.blue} 0%,#1E40AF 50%,${C.blueM} 100%)`,borderRadius:18,padding:"24px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,gap:16,flexWrap:"wrap" as const,boxShadow:`0 8px 32px ${C.blue}33`,position:"relative" as const,overflow:"hidden"}}>
        <div style={{position:"absolute",right:-30,top:-30,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,0.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",left:-20,top:-20,width:100,height:100,borderRadius:"50%",background:`${C.orange}14`,pointerEvents:"none"}}/>
        <div style={{position:"relative",zIndex:1}}>
          <h2 style={{fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 10px",letterSpacing:"-0.3px"}}>
            Configurações <span style={{color:"#FDE68A"}}>do Sistema</span>
          </h2>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" as const}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:600,background:"rgba(255,255,255,0.12)",padding:"4px 10px",borderRadius:20,color:"#fff"}}>
              <span style={{width:6,height:6,borderRadius:"50%",background:"#4ADE80",display:"inline-block",animation:"blinkDot 2s ease infinite"}}/> Sistema operacional
            </span>
            <span style={{fontSize:12,color:"#BAE6FD"}}>Casa das Antenas Móveis · v1.0.0</span>
          </div>
        </div>
        <div style={{display:"flex",gap:10,position:"relative",zIndex:1,flexWrap:"wrap" as const}}>
          <button onClick={handleSave} style={{display:"flex",alignItems:"center",gap:7,background:C.orange,color:"#fff",border:"none",borderRadius:11,padding:"11px 22px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.orange}55`,transition:"transform 0.15s"}}
            onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(-1px)"}}
            onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="translateY(0)"}}>
            <Save size={14}/> Salvar Alterações
          </button>
        </div>
      </div>

      {/* Layout: nav lateral + conteúdo */}
      <div style={{display:"grid",gridTemplateColumns:"220px 1fr",gap:16,alignItems:"start"}}>

        {/* Nav lateral */}
        <div style={{background:C.card,borderRadius:16,border:`1px solid ${C.border}`,boxShadow:"0 1px 8px rgba(15,23,42,0.06)",overflow:"hidden",position:"sticky" as const,top:24}}>
          <div style={{height:3,background:`linear-gradient(90deg,${C.blueM},${C.purple})`}}/>
          <div style={{padding:"8px"}}>
            {TABS.map(t=>{
              const act=tab===t.key;
              return (
                <button key={t.key} onClick={()=>setTab(t.key)} className="tab-btn" style={{
                  width:"100%",display:"flex",alignItems:"center",gap:11,padding:"11px 13px",
                  border:"none",borderRadius:11,marginBottom:2,
                  background:act?`${C.blueM}12`:"transparent",
                  color:act?C.blueM:C.sub,
                  cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",textAlign:"left" as const,
                }}>
                  <div style={{width:30,height:30,borderRadius:9,background:act?`${C.blueM}18`:"#F1F5F9",display:"flex",alignItems:"center",justifyContent:"center",color:act?C.blueM:C.muted,flexShrink:0}}>{t.icon}</div>
                  <div style={{minWidth:0}}>
                    <p style={{fontSize:13,fontWeight:act?700:500,color:act?C.blueM:C.text,margin:0,lineHeight:1.2}}>{t.label}</p>
                    <p style={{fontSize:10,color:C.muted,margin:0}}>{t.desc}</p>
                  </div>
                  {act&&<ChevronRight size={12} color={C.blueM} style={{marginLeft:"auto",flexShrink:0}}/>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conteúdo da aba */}
        <div style={{animation:"fadeUp 0.25s ease"}}>

          {/* ABA: EMPRESA */}
          {tab==="empresa"&&(
            <>
              <SectionCard title="Identidade da Empresa" icon={<Building2 size={16}/>} accent={C.blueM}>
                <Grid2>
                  <Field label="Nome da Empresa *" icon={<Building2 size={10} color={C.muted}/>} span={2}>
                    <input value={empresa.nome} onChange={e=>setE("nome",e.target.value)} style={inp}/>
                  </Field>
                  <Field label="CNPJ" icon={<Hash size={10} color={C.muted}/>}>
                    <input value={empresa.cnpj} onChange={e=>setE("cnpj",e.target.value)} placeholder="00.000.000/0001-00" style={inp}/>
                  </Field>
                  <Field label="Inscrição Estadual" icon={<Hash size={10} color={C.muted}/>}>
                    <input value={empresa.ie} onChange={e=>setE("ie",e.target.value)} style={inp}/>
                  </Field>
                  <Field label="Slogan / Tagline" icon={<Zap size={10} color={C.muted}/>} span={2}>
                    <input value={empresa.slogan} onChange={e=>setE("slogan",e.target.value)} placeholder="Ex: Tecnologia em Conectividade" style={inp}/>
                  </Field>
                </Grid2>
              </SectionCard>

              <SectionCard title="Contato & Localização" icon={<MapPin size={16}/>} accent={C.purple}>
                <Grid2>
                  <Field label="E-mail" icon={<Mail size={10} color={C.muted}/>}>
                    <input type="email" value={empresa.email} onChange={e=>setE("email",e.target.value)} style={inp}/>
                  </Field>
                  <Field label="Telefone" icon={<Phone size={10} color={C.muted}/>}>
                    <input value={empresa.telefone} onChange={e=>setE("telefone",e.target.value)} style={inp}/>
                  </Field>
                  <Field label="Endereço" icon={<MapPin size={10} color={C.muted}/>} span={2}>
                    <input value={empresa.endereco} onChange={e=>setE("endereco",e.target.value)} style={inp}/>
                  </Field>
                  <Field label="Cidade" icon={<MapPin size={10} color={C.muted}/>}>
                    <input value={empresa.cidade} onChange={e=>setE("cidade",e.target.value)} style={inp}/>
                  </Field>
                  <div style={{display:"grid",gridTemplateColumns:"80px 1fr",gap:10}}>
                    <Field label="UF">
                      <input value={empresa.estado} onChange={e=>setE("estado",e.target.value)} maxLength={2} style={inp}/>
                    </Field>
                    <Field label="CEP" icon={<Hash size={10} color={C.muted}/>}>
                      <input value={empresa.cep} onChange={e=>setE("cep",e.target.value)} style={inp}/>
                    </Field>
                  </div>
                  <Field label="Site / Redes Sociais" icon={<Globe size={10} color={C.muted}/>} span={2}>
                    <input value={empresa.site} onChange={e=>setE("site",e.target.value)} placeholder="casadasantenas.com.br" style={inp}/>
                  </Field>
                </Grid2>
              </SectionCard>
            </>
          )}

          {/* ABA: SISTEMA */}
          {tab==="sistema"&&(
            <>
              <SectionCard title="Aparência" icon={<Palette size={16}/>} accent={C.purple}>
                <label style={lbl}><Monitor size={10} color={C.muted}/>Tema da Interface</label>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:16}}>
                  {([{v:"claro",label:"☀️ Claro"},{v:"escuro",label:"🌙 Escuro"},{v:"auto",label:"🖥️ Automático"}] as const).map(t=>(
                    <button key={t.v} onClick={()=>setSis("tema",t.v)} style={{padding:"11px",border:`1.5px solid ${sistema.tema===t.v?C.blueM:C.border}`,borderRadius:10,background:sistema.tema===t.v?"#EFF6FF":C.surface,color:sistema.tema===t.v?C.blueM:C.sub,fontSize:12,fontWeight:sistema.tema===t.v?700:500,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Regionalização" icon={<Globe size={16}/>} accent={C.success}>
                <Grid2>
                  <Field label="Moeda" icon={<TrendingUp size={10} color={C.muted}/>}>
                    <select value={sistema.moeda} onChange={e=>setSis("moeda",e.target.value)} style={sel}>
                      {["BRL","USD","EUR"].map(c=><option key={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="Idioma">
                    <select value={sistema.idioma} onChange={e=>setSis("idioma",e.target.value)} style={sel}>
                      <option value="pt-BR">Português (Brasil)</option>
                      <option value="en-US">English (US)</option>
                    </select>
                  </Field>
                  <Field label="Fuso Horário" span={2}>
                    <select value={sistema.timezone} onChange={e=>setSis("timezone",e.target.value)} style={sel}>
                      {["America/Fortaleza","America/Sao_Paulo","America/Manaus","America/Belem"].map(z=><option key={z}>{z}</option>)}
                    </select>
                  </Field>
                  <Field label="Casas Decimais">
                    <input type="number" min={0} max={4} value={sistema.casasDecimais} onChange={e=>setSis("casasDecimais",parseInt(e.target.value))} style={inp}/>
                  </Field>
                  <Field label="Margem Padrão (%)">
                    <input type="number" min={0} max={100} value={sistema.margemPadrao} onChange={e=>setSis("margemPadrao",parseInt(e.target.value))} style={inp}/>
                  </Field>
                </Grid2>
              </SectionCard>

              <SectionCard title="PDV" icon={<Package size={16}/>} accent={C.orange}>
                <Toggle value={sistema.modoPDV} onChange={v=>setSis("modoPDV",v)} label="Modo PDV ativado" desc="Habilita o Scanner e Comprovante no sistema"/>
                <Field label="Estoque Mínimo Padrão (novo produto)" icon={<AlertTriangle size={10} color={C.muted}/>}>
                  <input type="number" min={1} value={sistema.estoqueMinPadrao} onChange={e=>setSis("estoqueMinPadrao",parseInt(e.target.value))} style={inp}/>
                </Field>
              </SectionCard>
            </>
          )}

          {/* ABA: FISCAL */}
          {tab==="fiscal"&&(
            <>
              <SectionCard title="Regime Tributário" icon={<FileText size={16}/>} accent={C.amber}>
                <Grid2>
                  <Field label="Regime Tributário" span={2}>
                    <select value={fiscal.regimeTributario} onChange={e=>setFis("regimeTributario",e.target.value)} style={sel}>
                      {["Simples Nacional","Lucro Presumido","Lucro Real","MEI"].map(r=><option key={r}>{r}</option>)}
                    </select>
                  </Field>
                  <Field label="Alíquota ISS (%)">
                    <input value={fiscal.aliquotaISS} onChange={e=>setFis("aliquotaISS",e.target.value)} placeholder="5.0" style={inp}/>
                  </Field>
                  <Field label="Alíquota ICMS (%)">
                    <input value={fiscal.aliquotaICMS} onChange={e=>setFis("aliquotaICMS",e.target.value)} placeholder="12.0" style={inp}/>
                  </Field>
                </Grid2>
              </SectionCard>

              <SectionCard title="Nota Fiscal Eletrônica" icon={<Receipt size={16}/>} accent={C.blueM}>
                <Toggle value={fiscal.emiteNFe}  onChange={v=>setFis("emiteNFe",v)}  label="Emissão de NF-e"  desc="Nota Fiscal Eletrônica de produto"/>
                <Toggle value={fiscal.emiteNFCe} onChange={v=>setFis("emiteNFCe",v)} label="Emissão de NFC-e" desc="Nota Fiscal de Consumidor Eletrônica"/>
                <Grid2>
                  <Field label="Série NF-e">
                    <input value={fiscal.serieNFe} onChange={e=>setFis("serieNFe",e.target.value)} placeholder="001" style={inp}/>
                  </Field>
                  <Field label="Ambiente">
                    <select value={fiscal.ambienteNFe} onChange={e=>setFis("ambienteNFe",e.target.value as any)} style={sel}>
                      <option value="homologacao">Homologação (Testes)</option>
                      <option value="producao">Produção (Real)</option>
                    </select>
                  </Field>
                  <Field label="Validade do Certificado" span={2}>
                    <input value={fiscal.certificadoValidade} onChange={e=>setFis("certificadoValidade",e.target.value)} placeholder="DD/MM/AAAA" style={inp}/>
                  </Field>
                </Grid2>
                {fiscal.ambienteNFe==="producao"&&(
                  <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:10,padding:"11px 14px",marginTop:12}}>
                    <AlertTriangle size={14} color={C.danger}/>
                    <p style={{fontSize:12,color:C.danger,fontWeight:600,margin:0}}>Ambiente de Produção — as notas emitidas terão validade fiscal real!</p>
                  </div>
                )}
              </SectionCard>
            </>
          )}

          {/* ABA: NOTIFICAÇÕES */}
          {tab==="notificacoes"&&(
            <>
              <SectionCard title="Alertas do Sistema" icon={<Bell size={16}/>} accent={C.orange}>
                <Toggle value={notif.estoqueMinimo}    onChange={v=>setN("estoqueMinimo",v)}    label="Alerta de estoque mínimo"    desc="Notifica quando produto atinge o mínimo"/>
                <Toggle value={notif.novaVenda}        onChange={v=>setN("novaVenda",v)}         label="Confirmação de nova venda"   desc="Notifica a cada venda finalizada"/>
                <Toggle value={notif.novoCadastro}     onChange={v=>setN("novoCadastro",v)}      label="Novo cadastro de cliente"    desc="Notifica ao cadastrar um cliente"/>
                <Toggle value={notif.alertaFinanceiro} onChange={v=>setN("alertaFinanceiro",v)}  label="Alerta financeiro"           desc="Avisos sobre metas e resultados"/>
                <Toggle value={notif.backupDiario}     onChange={v=>setN("backupDiario",v)}      label="Backup diário automático"    desc="Realiza backup às 00:00"/>
              </SectionCard>

              <SectionCard title="Canais de Notificação" icon={<Mail size={16}/>} accent={C.purple}>
                <Toggle value={notif.somAlertas}    onChange={v=>setN("somAlertas",v)}    label="Som nos alertas"      desc="Reproduz som ao receber notificações"/>
                <Toggle value={notif.popupDesktop}  onChange={v=>setN("popupDesktop",v)}  label="Popup na área de trabalho" desc="Notificações push no desktop"/>
                <div style={{marginTop:12}}>
                  <Field label="E-mail para alertas" icon={<Mail size={10} color={C.muted}/>}>
                    <input type="email" value={notif.emailAlertas} onChange={e=>setN("emailAlertas",e.target.value)} style={inp}/>
                  </Field>
                </div>
              </SectionCard>
            </>
          )}

          {/* ABA: SEGURANÇA */}
          {tab==="seguranca"&&(
            <>
              <SectionCard title="Alterar Senha" icon={<Lock size={16}/>} accent={C.danger}>
                <Grid2>
                  <Field label="Senha Atual" icon={<Lock size={10} color={C.muted}/>} span={2}>
                    <div style={{position:"relative" as const}}>
                      <input type={showPass?"text":"password"} value={seg.senhaAtual} onChange={e=>setSeg2("senhaAtual",e.target.value)} placeholder="Senha atual" style={{...inp,paddingRight:40}}/>
                      <button onClick={()=>setShowPass(v=>!v)} style={{position:"absolute",right:11,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:C.muted,display:"flex",alignItems:"center"}}>
                        {showPass?<EyeOff size={14}/>:<Eye size={14}/>}
                      </button>
                    </div>
                  </Field>
                  <Field label="Nova Senha" icon={<Key size={10} color={C.muted}/>}>
                    <input type="password" value={seg.novaSenha} onChange={e=>setSeg2("novaSenha",e.target.value)} placeholder="Nova senha" style={inp}/>
                  </Field>
                  <Field label="Confirmar Nova Senha" icon={<Key size={10} color={C.muted}/>}>
                    <input type="password" value={seg.confirmSenha} onChange={e=>setSeg2("confirmSenha",e.target.value)} placeholder="Repetir nova senha" style={inp}/>
                  </Field>
                  {seg.novaSenha&&seg.confirmSenha&&seg.novaSenha!==seg.confirmSenha&&(
                    <div style={{gridColumn:"span 2",display:"flex",alignItems:"center",gap:8,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:10,padding:"10px 13px"}}>
                      <AlertTriangle size={13} color={C.danger}/><span style={{fontSize:12,color:C.danger,fontWeight:600}}>As senhas não conferem</span>
                    </div>
                  )}
                  {seg.novaSenha&&seg.confirmSenha&&seg.novaSenha===seg.confirmSenha&&(
                    <div style={{gridColumn:"span 2",display:"flex",alignItems:"center",gap:8,background:"#F0FDF4",border:"1px solid #A7F3D0",borderRadius:10,padding:"10px 13px"}}>
                      <CheckCircle2 size={13} color={C.success}/><span style={{fontSize:12,color:C.success,fontWeight:600}}>Senhas conferem</span>
                    </div>
                  )}
                </Grid2>
              </SectionCard>

              <SectionCard title="Controle de Acesso" icon={<Shield size={16}/>} accent={C.blueM}>
                <Toggle value={seg.duplo}      onChange={v=>setSeg2("duplo",v)}      label="Autenticação em dois fatores (2FA)" desc="Aumenta a segurança do login"/>
                <Toggle value={seg.logAcessos} onChange={v=>setSeg2("logAcessos",v)} label="Registrar log de acessos"           desc="Guarda histórico de quem acessou o sistema"/>
                <Grid2>
                  <Field label="Timeout de sessão (min)" icon={<Clock size={10} color={C.muted}/>}>
                    <input type="number" min={5} max={480} value={seg.timeout} onChange={e=>setSeg2("timeout",parseInt(e.target.value))} style={inp}/>
                  </Field>
                  <Field label="Tentativas máximas de login" icon={<AlertTriangle size={10} color={C.muted}/>}>
                    <input type="number" min={1} max={10} value={seg.tentativasMax} onChange={e=>setSeg2("tentativasMax",parseInt(e.target.value))} style={inp}/>
                  </Field>
                </Grid2>
              </SectionCard>
            </>
          )}

          {/* ABA: BACKUP */}
          {tab==="backup"&&(
            <>
              <SectionCard title="Exportar Dados" icon={<Download size={16}/>} accent={C.success}>
                <p style={{fontSize:13,color:C.sub,margin:"0 0 14px",lineHeight:1.6}}>Exporte todos os dados do sistema em formato JSON ou CSV para backup externo ou migração.</p>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  {[
                    {label:"Exportar Produtos",  icon:"📦", color:C.blueM,  bg:"#EFF6FF",bc:"#BFDBFE"},
                    {label:"Exportar Clientes",  icon:"👥", color:C.purple, bg:"#F5F3FF",bc:"#DDD6FE"},
                    {label:"Exportar Vendas",    icon:"💰", color:C.success,bg:"#F0FDF4",bc:"#A7F3D0"},
                    {label:"Exportar Completo",  icon:"🗄️", color:C.orange, bg:"#FFFBEB",bc:"#FDE68A"},
                  ].map(btn=>(
                    <button key={btn.label} style={{display:"flex",alignItems:"center",gap:10,padding:"13px 16px",border:`1px solid ${btn.bc}`,borderRadius:12,background:btn.bg,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",textAlign:"left" as const}}>
                      <span style={{fontSize:20}}>{btn.icon}</span>
                      <div>
                        <p style={{fontSize:13,fontWeight:700,color:btn.color,margin:"0 0 1px"}}>{btn.label}</p>
                        <p style={{fontSize:10,color:C.muted,margin:0}}>Formato JSON / CSV</p>
                      </div>
                      <Download size={13} color={btn.color} style={{marginLeft:"auto"}}/>
                    </button>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Importar Dados" icon={<Upload size={16}/>} accent={C.blueM}>
                <p style={{fontSize:13,color:C.sub,margin:"0 0 14px",lineHeight:1.6}}>Importe dados de backup ou de outro sistema. Certifique-se de que o formato é compatível.</p>
                <div style={{border:`2px dashed ${C.border}`,borderRadius:12,padding:"28px",textAlign:"center" as const,background:C.surface,cursor:"pointer"}}>
                  <div style={{fontSize:32,marginBottom:8}}>📂</div>
                  <p style={{fontSize:13,fontWeight:700,color:C.text,margin:"0 0 4px"}}>Arraste o arquivo aqui</p>
                  <p style={{fontSize:11,color:C.muted,margin:"0 0 12px"}}>ou clique para selecionar (.json, .csv)</p>
                  <button style={{background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:10,padding:"9px 20px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Selecionar Arquivo</button>
                </div>
              </SectionCard>

              <SectionCard title="Zona de Perigo" icon={<AlertTriangle size={16}/>} accent={C.danger}>
                <div style={{display:"flex",alignItems:"center",gap:10,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:10,padding:"12px 14px",marginBottom:12}}>
                  <AlertTriangle size={14} color={C.danger}/>
                  <p style={{fontSize:12,color:C.danger,fontWeight:600,margin:0}}>Atenção: as ações abaixo são irreversíveis!</p>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  <button style={{display:"flex",alignItems:"center",gap:8,padding:"12px 16px",border:`1px solid ${C.danger}22`,borderRadius:11,background:"#FEF2F2",cursor:"pointer",fontFamily:"inherit",color:C.danger,fontSize:12,fontWeight:700}}>
                    <Trash2 size={13}/> Limpar Histórico de Vendas
                  </button>
                  <button style={{display:"flex",alignItems:"center",gap:8,padding:"12px 16px",border:`1px solid ${C.danger}22`,borderRadius:11,background:"#FEF2F2",cursor:"pointer",fontFamily:"inherit",color:C.danger,fontSize:12,fontWeight:700}}>
                    <RefreshCw size={13}/> Resetar Sistema
                  </button>
                </div>
              </SectionCard>
            </>
          )}

          {/* Botão salvar */}
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:4}}>
            <button onClick={()=>setTab(TABS[Math.max(0,TABS.findIndex(t=>t.key===tab)-1)].key)} style={{padding:"12px 20px",border:`1px solid ${C.border}`,borderRadius:11,background:C.card,color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Voltar</button>
            <button onClick={handleSave} style={{display:"flex",alignItems:"center",gap:8,background:`linear-gradient(135deg,${C.blue},${C.blueM})`,border:"none",borderRadius:11,padding:"12px 28px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${C.blueM}44`}}>
              <Save size={14}/> Salvar {tabMeta.label}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}