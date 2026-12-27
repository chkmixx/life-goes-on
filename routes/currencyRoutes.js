import { Router } from "express";
import { convert } from "../controllers/currencyController.js";

const router = Router();

router.get("/convert", convert);

export default router;
