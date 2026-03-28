import { Router } from "express";

import authRoutes      from "./authRoutes";
import dashboardRoutes from "./dashboardRoutes";
import produtosRoutes  from "./produtosRoutes";
import clientesRoutes  from "./clientesRoutes";
import vendasRoutes    from "./vendasRoutes";
import estoqueRoutes   from "./estoqueRoutes";

const router = Router();

router.use("/auth",       authRoutes);
router.use("/dashboard",  dashboardRoutes);
router.use("/produtos",   produtosRoutes);
router.use("/clientes",   clientesRoutes);
router.use("/vendas",     vendasRoutes);
router.use("/estoque",    estoqueRoutes);

export default router;