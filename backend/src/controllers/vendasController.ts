import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";

const itemSchema = z.object({
  produtoId: z.number().int(),
  qty:       z.number().int().positive(),
  desconto:  z.number().min(0).default(0),
});

const vendaSchema = z.object({
  status:     z.enum(["ORCAMENTO", "CONCLUIDA"]).default("CONCLUIDA"),
  pagamento:  z.string().min(1),
  desconto:   z.number().min(0).default(0),
  troco:      z.number().min(0).default(0),
  observacao: z.string().optional(),
  clienteId:  z.number().int().optional(),
  itens:      z.array(itemSchema).min(1),
});

function gerarNumeroPDV() {
  return `PDV-${String(Math.floor(Math.random() * 90000) + 10000)}`;
}

export async function listar(req: Request, res: Response) {
  try {
    const { status, clienteId } = req.query;
    const vendas = await prisma.venda.findMany({
      where: {
        ...(status    ? { status: status as any }        : {}),
        ...(clienteId ? { clienteId: Number(clienteId) } : {}),
      },
      include: {
        cliente: { select: { id: true, nome: true, cpf: true } },
        usuario: { select: { id: true, nome: true } },
        itens:   { include: { produto: { select: { id: true, nome: true } } } },
      },
      orderBy: { criadoEm: "desc" },
    });
    return res.json(vendas);
  } catch {
    return res.status(500).json({ erro: "Erro ao listar vendas." });
  }
}

export async function buscarPorId(req: Request, res: Response) {
  try {
    const venda = await prisma.venda.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        cliente: true,
        usuario: { select: { id: true, nome: true } },
        itens:   { include: { produto: true } },
      },
    });
    if (!venda) return res.status(404).json({ erro: "Venda não encontrada." });
    return res.json(venda);
  } catch {
    return res.status(500).json({ erro: "Erro ao buscar venda." });
  }
}

export async function criar(req: Request, res: Response) {
  try {
    const data      = vendaSchema.parse(req.body);
    const usuarioId = req.usuario!.id;

    const produtos = await prisma.produto.findMany({
      where: { id: { in: data.itens.map(i => i.produtoId) } },
    });

    const itensComPreco = data.itens.map(item => {
      const produto = produtos.find(p => p.id === item.produtoId);
      if (!produto) throw new Error(`Produto ${item.produtoId} não encontrado`);
      const precoUnit = Number(produto.preco);
      const total     = (precoUnit - item.desconto) * item.qty;
      return { ...item, precoUnit, total };
    });

    const subtotal = itensComPreco.reduce((s, i) => s + i.total, 0);
    const total    = Math.max(0, subtotal - data.desconto);

    const venda = await prisma.$transaction(async (tx) => {
      const novaVenda = await tx.venda.create({
        data: {
          numero:    gerarNumeroPDV(),
          status:    data.status,
          pagamento: data.pagamento,
          desconto:  data.desconto,
          troco:     data.troco,
          subtotal,
          total,
          observacao: data.observacao,
          clienteId:  data.clienteId,
          usuarioId,
          itens: {
            create: itensComPreco.map(i => ({
              produtoId: i.produtoId,
              qty:       i.qty,
              precoUnit: i.precoUnit,
              desconto:  i.desconto,
              total:     i.total,
            })),
          },
        },
        include: { itens: { include: { produto: true } }, cliente: true },
      });

      if (data.status === "CONCLUIDA") {
        for (const item of itensComPreco) {
          await tx.produto.update({
            where: { id: item.produtoId },
            data:  { estoque: { decrement: item.qty } },
          });
        }
      }

      return novaVenda;
    });

    return res.status(201).json(venda);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ erro: err.errors[0].message });
    }
    if (err instanceof Error) {
      return res.status(400).json({ erro: err.message });
    }
    return res.status(500).json({ erro: "Erro ao criar venda." });
  }
}

export async function converterOrcamento(req: Request, res: Response) {
  try {
    const id    = Number(req.params.id);
    const venda = await prisma.venda.findUnique({ where: { id }, include: { itens: true } });

    if (!venda) return res.status(404).json({ erro: "Venda não encontrada." });
    if (venda.status !== "ORCAMENTO") {
      return res.status(400).json({ erro: "Esta venda não é um orçamento." });
    }

    const convertida = await prisma.$transaction(async (tx) => {
      const atualizada = await tx.venda.update({
        where: { id },
        data:  { status: "CONCLUIDA" },
        include: { itens: { include: { produto: true } }, cliente: true },
      });
      for (const item of venda.itens) {
        await tx.produto.update({
          where: { id: item.produtoId },
          data:  { estoque: { decrement: item.qty } },
        });
      }
      return atualizada;
    });

    return res.json(convertida);
  } catch {
    return res.status(500).json({ erro: "Erro ao converter orçamento." });
  }
}