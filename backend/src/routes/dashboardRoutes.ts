import { Router } from "express";
import { autenticar } from "../middlewares/auth";
import * as dashboard from "../controllers/dashboardController";

const router = Router();

router.get("/resumo", autenticar, dashboard.resumo);

export default router;