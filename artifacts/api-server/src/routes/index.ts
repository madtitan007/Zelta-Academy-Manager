import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import membersRouter from "./members";
import classesRouter from "./classes";
import transactionsRouter from "./transactions";
import coachesRouter from "./coaches";
import workoutsRouter from "./workouts";
import nutritionRouter from "./nutrition";
import analyticsRouter from "./analytics";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/members", membersRouter);
router.use("/classes", classesRouter);
router.use("/transactions", transactionsRouter);
router.use("/coaches", coachesRouter);
router.use("/workouts", workoutsRouter);
router.use("/nutrition", nutritionRouter);
router.use("/analytics", analyticsRouter);
router.use("/settings", settingsRouter);

export default router;
