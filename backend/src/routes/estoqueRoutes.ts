import { Router } from "express";
import { autenticar } from "../middlewares/auth";
import * as estoque from "../controllers/estoqueController";

const router = Router();

router.get("/entradas",   autenticar, estoque.listarEntradas);
router.post("/entradas",  autenticar, estoque.registrarEntrada);
router.get("/alertas",    autenticar, estoque.alertasEstoque);

export default router;