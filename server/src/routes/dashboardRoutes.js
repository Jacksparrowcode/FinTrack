import { Router } from "express";
import { getDashboardOverview } from "../controllers/dashboardController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/overview", getDashboardOverview);

export default router;
