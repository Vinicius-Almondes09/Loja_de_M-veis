// src/services/api.ts — CORRIGIDO
// Fix: getToken() agora lê sessionStorage ?? localStorage
// (AuthContext salva em localStorage quando remember=true)

const BASE_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000/api";

function getToken(): string | null {
  try {
    // lê sessionStorage primeiro, depois localStorage (para "lembrar sessão")
    const raw = sessionStorage.getItem("cam_user") ?? localStorage.getItem("cam_user");
    if (!raw) return null;
    return JSON.parse(raw)?.token ?? null;
  } catch {
    return null;
  }
}

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    const erro = await res.json().catch(() => ({ erro: "Erro desconhecido" }));
    throw new Error(erro.erro ?? `Erro ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const authAPI = {
  login: (email: string, senha: string) =>
    apiFetch<{ token: string; usuario: { id:number; nome:string; email:string; perfil:string } }>(
      "/auth/login", { method: "POST", body: JSON.stringify({ email, senha }) }
    ),
};

export const produtosAPI = {
  listar: (params?: { busca?: string; categoriaId?: number }) => {
    const q = new URLSearchParams();
    if (params?.busca)       q.set("busca",       params.busca);
    if (params?.categoriaId) q.set("categoriaId", String(params.categoriaId));
    return apiFetch<any[]>(`/produtos${q.toString() ? "?" + q : ""}`);
  },
  buscarPorCodigo: (codigo: string) =>
    apiFetch<any>(`/produtos/${encodeURIComponent(codigo)}`),
  criar:    (data: any)             => apiFetch<any>("/produtos",    { method: "POST",   body: JSON.stringify(data) }),
  atualizar:(id: number, data: any) => apiFetch<any>(`/produtos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remover:  (id: number)            => apiFetch<any>(`/produtos/${id}`, { method: "DELETE" }),
};

export const clientesAPI = {
  listar:    (busca?: string)             => apiFetch<any[]>(`/clientes${busca ? `?busca=${encodeURIComponent(busca)}` : ""}`),
  buscarPorId:(id: number)               => apiFetch<any>(`/clientes/${id}`),
  criar:     (data: any)                 => apiFetch<any>("/clientes",    { method: "POST",   body: JSON.stringify(data) }),
  atualizar: (id: number, data: any)     => apiFetch<any>(`/clientes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remover:   (id: number)                => apiFetch<any>(`/clientes/${id}`, { method: "DELETE" }),
};

export const vendasAPI = {
  listar: (params?: { status?: string; de?: string; ate?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.de)     q.set("de",     params.de);
    if (params?.ate)    q.set("ate",    params.ate);
    return apiFetch<any[]>(`/vendas${q.toString() ? "?" + q : ""}`);
  },
  buscarPorId:       (id: number)  => apiFetch<any>(`/vendas/${id}`),
  criar: (data: {
    status:     "ORCAMENTO" | "CONCLUIDA";
    pagamento:  string;
    desconto:   number;
    troco:      number;
    clienteId?: number;
    itens:      { produtoId: number; qty: number; desconto: number }[];
  }) => apiFetch<any>("/vendas", { method: "POST", body: JSON.stringify(data) }),
  converterOrcamento:(id: number)  => apiFetch<any>(`/vendas/${id}/converter`, { method: "PATCH" }),
};

export const estoqueAPI = {
  listarEntradas: () => apiFetch<any[]>("/estoque/entradas"),
  registrarEntrada: (data: {
    nfNumero?:    string;
    nfData?:      string;
    fornecedorId?: number;
    itens: { produtoId: number; qty: number; precoCusto: number }[];
  }) => apiFetch<any>("/estoque/entradas", { method: "POST", body: JSON.stringify(data) }),
  alertas: () => apiFetch<any[]>("/estoque/alertas"),
};