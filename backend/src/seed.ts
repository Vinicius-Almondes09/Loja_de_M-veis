import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "./config/prisma";

async function main() {
  console.log("🌱 Iniciando seed...");

  // ── Categorias ────────────────────────────────────────────────
  const categorias = await Promise.all([
    prisma.categoria.upsert({ where: { nome: "Sofás" },        update: {}, create: { nome: "Sofás",        emoji: "🛋️" } }),
    prisma.categoria.upsert({ where: { nome: "Racks" },        update: {}, create: { nome: "Racks",        emoji: "📺" } }),
    prisma.categoria.upsert({ where: { nome: "Mesas" },        update: {}, create: { nome: "Mesas",        emoji: "🪑" } }),
    prisma.categoria.upsert({ where: { nome: "Decoração" },    update: {}, create: { nome: "Decoração",    emoji: "🎨" } }),
    prisma.categoria.upsert({ where: { nome: "Iluminação" },   update: {}, create: { nome: "Iluminação",   emoji: "💡" } }),
    prisma.categoria.upsert({ where: { nome: "Tapetes" },      update: {}, create: { nome: "Tapetes",      emoji: "🪞" } }),
    prisma.categoria.upsert({ where: { nome: "Poltronas" },    update: {}, create: { nome: "Poltronas",    emoji: "💺" } }),
    prisma.categoria.upsert({ where: { nome: "Prateleiras" },  update: {}, create: { nome: "Prateleiras",  emoji: "📚" } }),
  ]);
  console.log(`✅ ${categorias.length} categorias criadas`);

  // ── Fornecedores ──────────────────────────────────────────────
  const fornecedores = await Promise.all([
    prisma.fornecedor.upsert({ where: { cnpj: "11.222.333/0001-44" }, update: {}, create: { nome: "Móveis Brasil Ltda",    cnpj: "11.222.333/0001-44", telefone: "(11) 99999-1111", email: "contato@moveisbrasil.com" } }),
    prisma.fornecedor.upsert({ where: { cnpj: "22.333.444/0001-55" }, update: {}, create: { nome: "Decorlar Distribuidora", cnpj: "22.333.444/0001-55", telefone: "(21) 98888-2222", email: "vendas@decorlar.com" } }),
  ]);
  console.log(`✅ ${fornecedores.length} fornecedores criados`);

  // ── Produtos ──────────────────────────────────────────────────
  const produtos = await Promise.all([
    prisma.produto.upsert({ where: { codigo: "7891234560001" }, update: {}, create: { codigo: "7891234560001", sku: "SOF-001", nome: "Sofá 3 Lugares Bege",      preco: 1899.90, precoCusto: 950.00,  estoque: 8,  estoqueMin: 2, categoriaId: categorias[0].id, ncm: "94013000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560002" }, update: {}, create: { codigo: "7891234560002", sku: "SOF-002", nome: "Sofá Retrátil Cinza",       preco: 2499.90, precoCusto: 1250.00, estoque: 4,  estoqueMin: 2, categoriaId: categorias[0].id, ncm: "94013000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560003" }, update: {}, create: { codigo: "7891234560003", sku: "RAC-001", nome: "Rack TV 65\" Carvalho",     preco: 899.90,  precoCusto: 450.00,  estoque: 12, estoqueMin: 3, categoriaId: categorias[1].id, ncm: "94036000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560004" }, update: {}, create: { codigo: "7891234560004", sku: "MES-001", nome: "Mesa de Jantar 6 Lugares",  preco: 1299.90, precoCusto: 650.00,  estoque: 6,  estoqueMin: 2, categoriaId: categorias[2].id, ncm: "94036000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560005" }, update: {}, create: { codigo: "7891234560005", sku: "POL-001", nome: "Poltrona Decorativa Nude",  preco: 799.90,  precoCusto: 400.00,  estoque: 1,  estoqueMin: 2, categoriaId: categorias[6].id, ncm: "94013000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560006" }, update: {}, create: { codigo: "7891234560006", sku: "TAP-001", nome: "Tapete Sala 2x3m Cinza",    preco: 349.90,  precoCusto: 175.00,  estoque: 0,  estoqueMin: 3, categoriaId: categorias[5].id, ncm: "57050000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560007" }, update: {}, create: { codigo: "7891234560007", sku: "ILU-001", nome: "Luminária de Piso Tripé",   preco: 459.90,  precoCusto: 230.00,  estoque: 7,  estoqueMin: 2, categoriaId: categorias[4].id, ncm: "94054000", cfop: "5102", cst: "400" } }),
    prisma.produto.upsert({ where: { codigo: "7891234560008" }, update: {}, create: { codigo: "7891234560008", sku: "PRA-001", nome: "Prateleira Flutuante 80cm", preco: 189.90,  precoCusto: 95.00,   estoque: 15, estoqueMin: 4, categoriaId: categorias[7].id, ncm: "94036000", cfop: "5102", cst: "400" } }),
  ]);
  console.log(`✅ ${produtos.length} produtos criados`);

  // ── Usuário ADM ───────────────────────────────────────────────
  const senhaHash = await bcrypt.hash("admin123", 10);
  const adm = await prisma.usuario.upsert({
    where:  { email: "admin@casadasantenas.com.br" },
    update: {},
    create: {
      nome:   "Administrador",
      email:  "admin@casadasantenas.com.br",
      senha:  senhaHash,
      perfil: "ADM",
      ativo:  true,
    },
  });
  console.log(`✅ Usuário ADM criado: ${adm.email}`);

  // ── Usuário Funcionário ───────────────────────────────────────
  const senhaFunc = await bcrypt.hash("func123", 10);
  const func = await prisma.usuario.upsert({
    where:  { email: "func@casadasantenas.com.br" },
    update: {},
    create: {
      nome:   "Funcionário",
      email:  "func@casadasantenas.com.br",
      senha:  senhaFunc,
      perfil: "Funcionario",
      ativo:  true,
    },
  });
  console.log(`✅ Usuário Funcionário criado: ${func.email}`);

  console.log("\n🎉 Seed concluído com sucesso!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("👑 ADM:         admin@casadasantenas.com.br / admin123");
  console.log("👷 Funcionário: func@casadasantenas.com.br  / func123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch(e => { console.error("❌ Erro no seed:", e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });