
import express from "express";

import { getAllActivityLogs } from "./activity-log.controller.js";
import { activityLogQuerySchema } from "./activity-log.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { validateQuery } from "../../middlewares/validate-query.middleware.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("admin"));

router.get(
  "/",
  validateQuery(activityLogQuerySchema),
  getAllActivityLogs
);

export default router;
