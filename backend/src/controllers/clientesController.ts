import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";

const clienteSchema = z.object({
  nome:     z.string().min(1),
  cpf:      z.string().optional(),
  telefone: z.string().optional(),
  email:    z.string().email().optional().or(z.literal("")),
  endereco: z.string().optional(),
  cidade:   z.string().optional(),
});

export async function listar(req: Request, res: Response) {
  try {
    const { busca } = req.query;
    const clientes = await prisma.cliente.findMany({
      where: {
        ativo: true,
        ...(busca ? {
          OR: [
            { nome:     { contains: String(busca), mode: "insensitive" } },
            { cpf:      { contains: String(busca) } },
            { telefone: { contains: String(busca) } },
          ],
        } : {}),
      },
      orderBy: { nome: "asc" },
    });
    return res.json(clientes);
  } catch {
    return res.status(500).json({ erro: "Erro ao listar clientes." });
  }
}

export async function buscarPorId(req: Request, res: Response) {
  try {
    const cliente = await prisma.cliente.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        vendas:     { orderBy: { criadoEm: "desc" }, take: 10 },
        pagamentos: { orderBy: { criadoEm: "desc" }, take: 5  },
      },
    });
    if (!cliente) return res.status(404).json({ erro: "Cliente não encontrado." });
    return res.json(cliente);
  } catch {
    return res.status(500).json({ erro: "Erro ao buscar cliente." });
  }
}

export async function criar(req: Request, res: Response) {
  try {
    const data = clienteSchema.parse(req.body);
    const cliente = await prisma.cliente.create({ data });
    return res.status(201).json(cliente);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ erro: err.errors[0].message });
    }
    return res.status(500).json({ erro: "Erro ao criar cliente." });
  }
}

export async function atualizar(req: Request, res: Response) {
  try {
    const id   = Number(req.params.id);
    const data = clienteSchema.partial().parse(req.body);
    const cliente = await prisma.cliente.update({ where: { id }, data });
    return res.json(cliente);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ erro: err.errors[0].message });
    }
    return res.status(500).json({ erro: "Erro ao atualizar cliente." });
  }
}

export async function remover(req: Request, res: Response) {
  try {
    await prisma.cliente.update({
      where: { id: Number(req.params.id) },
      data:  { ativo: false },
    });
    return res.json({ mensagem: "Cliente removido com sucesso." });
  } catch {
    return res.status(500).json({ erro: "Erro ao remover cliente." });
  }
}