import { Router } from "express";
import { validateRequest } from "../../middleware/validate.middleware.js";
import { authController } from "./auth.controller.js";
import { loginSchema, signupSchema } from "./auth.validation.js";

const router = Router();

router.post(
	"/signup",
	validateRequest({ body: signupSchema }),
	authController.signup.bind(authController)
);

router.post(
	"/login",
	validateRequest({ body: loginSchema }),
	authController.login.bind(authController)
);

export default router;
