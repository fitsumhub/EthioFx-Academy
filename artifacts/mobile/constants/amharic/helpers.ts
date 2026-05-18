import type { Lesson, Question } from "../data";

export function aq(
  id: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string,
): Question {
  return { id, prompt, options, correctIndex, explanation };
}

export function amharicLesson(args: {
  id: string;
  moduleId: string;
  title: string;
  duration: number;
  intro: string;
  heading: string;
  body: string;
  bullets?: string[];
  tips: string[];
  warnings: string[];
  xp: number;
  isPremium: boolean;
  quiz: Question[];
}): Lesson {
  const { heading, body, bullets, ...rest } = args;
  return {
    ...rest,
    language: "Amharic",
    sections: bullets?.length ? [{ heading, body, bullets }] : [{ heading, body }],
  };
}
