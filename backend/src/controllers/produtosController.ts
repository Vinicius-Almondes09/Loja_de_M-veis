import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";

const produtoSchema = z.object({
  codigo:      z.string().min(1),
  sku:         z.string().min(1),
  nome:        z.string().min(1),
  descricao:   z.string().optional(),
  preco:       z.number().positive(),
  precoCusto:  z.number().positive(),
  estoqueMin:  z.number().int().min(0).default(0),
  unidade:     z.string().default("un"),
  ncm:         z.string().optional(),
  cfop:        z.string().optional(),
  cst:         z.string().optional(),
  categoriaId: z.number().int(),
});

export async function listar(req: Request, res: Response) {
  try {
    const { busca, categoriaId } = req.query;
    const produtos = await prisma.produto.findMany({
      where: {
        ativo: true,
        ...(busca ? {
          OR: [
            { nome:   { contains: String(busca), mode: "insensitive" } },
            { codigo: { contains: String(busca), mode: "insensitive" } },
            { sku:    { contains: String(busca), mode: "insensitive" } },
          ],
        } : {}),
        ...(categoriaId ? { categoriaId: Number(categoriaId) } : {}),
      },
      include: { categoria: true },
      orderBy: { nome: "asc" },
    });
    return res.json(produtos);
  } catch {
    return res.status(500).json({ erro: "Erro ao listar produtos." });
  }
}

export async function buscarPorCodigo(req: Request, res: Response) {
  try {
    const { codigo } = req.params;
    const produto = await prisma.produto.findFirst({
      where: {
        ativo: true,
        OR: [
          { codigo: codigo },
          { sku: { equals: codigo, mode: "insensitive" } },
        ],
      },
      include: { categoria: true },
    });
    if (!produto) return res.status(404).json({ erro: "Produto não encontrado." });
    return res.json(produto);
  } catch {
    return res.status(500).json({ erro: "Erro ao buscar produto." });
  }
}

export async function criar(req: Request, res: Response) {
  try {
    const data = produtoSchema.parse(req.body);
    const produto = await prisma.produto.create({
      data: { ...data, estoque: 0 },
      include: { categoria: true },
    });
    return res.status(201).json(produto);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ erro: err.errors[0].message });
    }
    return res.status(500).json({ erro: "Erro ao criar produto." });
  }
}

export async function atualizar(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const data = produtoSchema.partial().parse(req.body);
    const produto = await prisma.produto.update({
      where: { id },
      data,
      include: { categoria: true },
    });
    return res.json(produto);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ erro: err.errors[0].message });
    }
    return res.status(500).json({ erro: "Erro ao atualizar produto." });
  }
}

export async function remover(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await prisma.produto.update({ where: { id }, data: { ativo: false } });
    return res.json({ mensagem: "Produto desativado com sucesso." });
  } catch {
    return res.status(500).json({ erro: "Erro ao remover produto." });
  }
}