import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";

const itemEntradaSchema = z.object({
  produtoId:  z.number().int(),
  qty:        z.number().int().positive(),
  precoCusto: z.number().positive(),
});

const entradaSchema = z.object({
  nfNumero:     z.string().optional(),
  nfData:       z.string().optional(),
  observacao:   z.string().optional(),
  fornecedorId: z.number().int().optional(),
  itens:        z.array(itemEntradaSchema).min(1),
});

export async function listarEntradas(req: Request, res: Response) {
  try {
    const entradas = await prisma.entradaEstoque.findMany({
      include: {
        fornecedor: true,
        itens: { include: { produto: true } },
      },
      orderBy: { criadoEm: "desc" },
    });
    return res.json(entradas);
  } catch {
    return res.status(500).json({ erro: "Erro ao listar entradas." });
  }
}

export async function registrarEntrada(req: Request, res: Response) {
  try {
    const data       = entradaSchema.parse(req.body);
    const totalCusto = data.itens.reduce((s, i) => s + i.precoCusto * i.qty, 0);

    const entrada = await prisma.$transaction(async (tx) => {
      const novaEntrada = await tx.entradaEstoque.create({
        data: {
          nfNumero:     data.nfNumero,
          nfData:       data.nfData ? new Date(data.nfData) : null,
          observacao:   data.observacao,
          fornecedorId: data.fornecedorId,
          totalCusto,
          itens: {
            create: data.itens.map(i => ({
              produtoId:  i.produtoId,
              qty:        i.qty,
              precoCusto: i.precoCusto,
            })),
          },
        },
        include: { itens: { include: { produto: true } }, fornecedor: true },
      });

      for (const item of data.itens) {
        await tx.produto.update({
          where: { id: item.produtoId },
          data: {
            estoque:    { increment: item.qty },
            precoCusto: item.precoCusto,
          },
        });
      }

      return novaEntrada;
    });

    return res.status(201).json(entrada);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ erro: err.errors[0].message });
    }
    return res.status(500).json({ erro: "Erro ao registrar entrada." });
  }
}

export async function alertasEstoque(req: Request, res: Response) {
  try {
    const produtos = await prisma.$queryRaw`
      SELECT id, nome, sku, estoque, "estoqueMin"
      FROM produtos
      WHERE ativo = true AND estoque <= "estoqueMin"
      ORDER BY estoque ASC
    `;
    return res.json(produtos);
  } catch {
    return res.status(500).json({ erro: "Erro ao buscar alertas." });
  }
}