import { Router } from "express";
import { autenticar } from "../middlewares/auth";
import * as vendas from "../controllers/vendasController";

const router = Router();

router.get("/",                 autenticar, vendas.listar);
router.get("/:id",              autenticar, vendas.buscarPorId);
router.post("/",                autenticar, vendas.criar);
router.patch("/:id/converter",  autenticar, vendas.converterOrcamento);

export default router;