import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export async function resumo(req: Request, res: Response) {
  try {
    const hoje      = new Date();
    const inicioDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const inicioSemanaPassada = new Date(inicioDia);
    inicioSemanaPassada.setDate(inicioSemanaPassada.getDate() - 14);

    // ── Faturamento do mês ──────────────────────────────────────
    const faturamentoMes = await prisma.venda.aggregate({
      where:  { status: "CONCLUIDA", criadoEm: { gte: inicioMes } },
      _sum:   { total: true },
    });

    const faturamentoMesAnterior = await prisma.venda.aggregate({
      where: {
        status:   "CONCLUIDA",
        criadoEm: {
          gte: new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1),
          lt:  inicioMes,
        },
      },
      _sum: { total: true },
    });

    // ── Vendas realizadas ───────────────────────────────────────
    const vendasSemana = await prisma.venda.count({
      where: { status: "CONCLUIDA", criadoEm: { gte: new Date(inicioDia.getTime() - 7 * 86400000) } },
    });
    const vendasSemanaAnterior = await prisma.venda.count({
      where: { status: "CONCLUIDA", criadoEm: { gte: inicioSemanaPassada, lt: new Date(inicioDia.getTime() - 7 * 86400000) } },
    });

    // ── Estoque ─────────────────────────────────────────────────
    const totalEstoque = await prisma.produto.aggregate({
      where:  { ativo: true },
      _sum:   { estoque: true },
      _count: { id: true },
    });
    const criticos = await prisma.produto.count({
      where: { ativo: true, estoque: { lte: prisma.produto.fields.estoqueMin } },
    });

    // ── Clientes ────────────────────────────────────────────────
    const totalClientes  = await prisma.cliente.count({ where: { ativo: true } });
    const novosClientes  = await prisma.cliente.count({ where: { ativo: true, criadoEm: { gte: inicioMes } } });

    // ── Últimas vendas ──────────────────────────────────────────
    const ultimasVendas = await prisma.venda.findMany({
      where:   { status: { not: "CANCELADA" } },
      orderBy: { criadoEm: "desc" },
      take:    5,
      include: {
        cliente: { select: { nome: true } },
        itens:   { include: { produto: { select: { nome: true } } }, take: 1 },
      },
    });

    // ── Gráfico 7 dias ──────────────────────────────────────────
    const grafico7dias = await Promise.all(
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(inicioDia.getTime() - (6 - i) * 86400000);
        const fim = new Date(d.getTime() + 86400000);
        return prisma.venda.aggregate({
          where:  { status: "CONCLUIDA", criadoEm: { gte: d, lt: fim } },
          _sum:   { total: true },
        }).then(r => ({ data: d.toISOString().slice(0, 10), total: Number(r._sum.total ?? 0) }));
      })
    );

    // ── Estoque crítico ─────────────────────────────────────────
    const estoqueCritico = await prisma.$queryRaw<any[]>`
      SELECT id, nome, estoque, "estoqueMin",
        (SELECT emoji FROM categorias WHERE id = "categoriaId") as emoji
      FROM produtos
      WHERE ativo = true AND estoque <= "estoqueMin"
      ORDER BY estoque ASC
      LIMIT 5
    `;

    // ── Calcular trends ─────────────────────────────────────────
    const fatAtual   = Number(faturamentoMes._sum.total ?? 0);
    const fatAnterior = Number(faturamentoMesAnterior._sum.total ?? 0);
    const trendFat   = fatAnterior > 0 ? +((fatAtual - fatAnterior) / fatAnterior * 100).toFixed(1) : 0;
    const trendVendas = vendasSemanaAnterior > 0 ? +((vendasSemana - vendasSemanaAnterior) / vendasSemanaAnterior * 100).toFixed(1) : 0;

    return res.json({
      kpis: {
        faturamentoMes:    fatAtual,
        trendFaturamento:  trendFat,
        vendasSemana,
        trendVendas,
        totalEstoque:      Number(totalEstoque._sum.estoque ?? 0),
        totalProdutos:     totalEstoque._count.id,
        itensCriticos:     criticos,
        totalClientes,
        novosClientes,
      },
      grafico7dias,
      ultimasVendas: ultimasVendas.map(v => ({
        id:       v.numero,
        product:  v.itens[0]?.produto.nome ?? "—",
        client:   v.cliente?.nome ?? "Consumidor Final",
        value:    Number(v.total),
        method:   v.pagamento,
        time:     v.criadoEm.toISOString(),
        status:   v.status === "CONCLUIDA" ? "Concluída" : v.status === "ORCAMENTO" ? "Pendente" : "Cancelada",
      })),
      estoqueCritico,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: "Erro ao carregar dashboard." });
  }
}