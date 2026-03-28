import { Router } from "express";
import { autenticar, apenasADM } from "../middlewares/auth";
import * as clientes from "../controllers/clientesController";

const router = Router();

router.get("/",       autenticar,            clientes.listar);
router.get("/:id",    autenticar,            clientes.buscarPorId);
router.post("/",      autenticar,            clientes.criar);
router.put("/:id",    autenticar,            clientes.atualizar);
router.delete("/:id", autenticar, apenasADM, clientes.remover);

export default router;