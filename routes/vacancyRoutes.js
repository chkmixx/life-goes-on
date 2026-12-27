import express from "express";
import { vacancyController } from "../controllers/vacancyController.js";

const router = express.Router();

router.get("/", vacancyController.getAll);
router.get("/:id", vacancyController.getById);
router.post("/", vacancyController.create);
router.put("/:id", vacancyController.update);
router.patch("/:id", vacancyController.update);
router.delete("/:id", vacancyController.delete);

export default router;
