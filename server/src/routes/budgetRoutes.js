import { Router } from "express";
import { deleteBudget, listBudgets, upsertBudget } from "../controllers/budgetController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/", listBudgets);
router.post("/", upsertBudget);
router.delete("/:id", deleteBudget);

export default router;
