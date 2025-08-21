import { Router } from "express";
import { loginUser, register, resgiterAsAdmin } from "../controller/authController";

const router = Router();

router.route("/").post(register)
router.route("/login").post(loginUser)
router.route("/admin").post(resgiterAsAdmin)

export default router;