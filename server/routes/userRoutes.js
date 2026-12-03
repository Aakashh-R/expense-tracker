import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { registerSchema,loginSchema } from "../validators/schema.js";
import { registerUser, loginUser } from "../contollers/userController.js";

const router = Router();

router.post("/register", validate(registerSchema), registerUser);
router.post("/login", validate(loginSchema), loginUser);

export default router;