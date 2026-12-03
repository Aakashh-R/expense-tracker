import { Router } from "express";
import { getCategories } from "../contollers/categoryController.js";

const router = Router();

// LATER: router.use(auth) for user-specific suggestions
router.get("/", getCategories);

export default router;