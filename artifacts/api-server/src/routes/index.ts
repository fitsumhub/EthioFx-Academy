import { Router, type IRouter } from "express";

import authRouter from "./auth";
import healthRouter from "./health";
import publicRouter from "./public";
import userRouter from "./user";
import { authenticateToken } from "../middleware/auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/public", publicRouter);
router.use("/auth", authRouter);
router.use("/user", authenticateToken, userRouter);

export default router;
