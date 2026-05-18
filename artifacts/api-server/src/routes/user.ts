import { Router } from "express";

import { ACADEMY_CURRICULUM_COUNTS } from "../lib/academy-snapshot";
import { appData } from "../lib/app-data-store";

import type { Request, Response } from "express";

const router = Router();

type AuthedRequest = Request & { user: { id: string; role: string; username: string } };

router.get("/me", (req: Request, res: Response) => {
  const { user } = req as AuthedRequest;
  res.json({
    id: user.id,
    username: user.username,
    role: user.role,
  });
});

router.get("/courses", (_req: Request, res: Response) => {
  const summaries = appData.courses.map((c: any) => ({
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    level: c.level,
    status: c.status,
    isPremium: c.isPremium,
    lessonsCount: Array.isArray(c.lessons) ? c.lessons.length : (c.lessonsCount ?? 0),
    thumbnailUrl: c.thumbnailUrl,
  }));
  res.json({ courses: summaries, curriculum: ACADEMY_CURRICULUM_COUNTS });
});

export default router;
