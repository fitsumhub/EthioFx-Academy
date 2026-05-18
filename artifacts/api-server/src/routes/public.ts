import { Router } from "express";

import { appData } from "../lib/app-data-store";

const router = Router();

/**
 * Public, read-only app content endpoint (no auth).
 * Used by the learner app to fetch latest content snapshots.
 */
router.get("/data", (_req, res) => {
  res.json(appData);
});

export default router;
