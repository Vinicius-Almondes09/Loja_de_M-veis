import { Router } from "express";
import { autenticar, apenasADM } from "../middlewares/auth";
import * as produtos from "../controllers/produtosController";

const router = Router();

router.get("/",          autenticar,              produtos.listar);
router.get("/:codigo",   autenticar,              produtos.buscarPorCodigo);
router.post("/",         autenticar, apenasADM,   produtos.criar);
router.put("/:id",       autenticar, apenasADM,   produtos.atualizar);
router.delete("/:id",    autenticar, apenasADM,   produtos.remover);

export default router;