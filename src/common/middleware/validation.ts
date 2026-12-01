import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

type Part = "body" | "query" | "params" | "headers" | "files";
export type ValidationSchema = Partial<Record<Part, ZodType>>;

type Issue = { key: string; message: string };

export class ValidationError extends Error {
  details: Issue[];
  constructor(details: Issue[]) {
    super("validation error", { cause: 400 });
    this.details = details;
  }
}

export const validation = (schema: ValidationSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const errors: Issue[] = [];

    for (const key of Object.keys(schema) as Part[]) {
      const rule = schema[key];
      if (!rule) continue;

      const input = key === "body" ? (req.body ?? {}) : (req as unknown as Record<string, unknown>)[key];
      const result = rule.safeParse(input);

      if (!result.success) {
        errors.push(
          ...result.error.issues.map((issue) => ({
            key,
            message: issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message,
          }))
        );
      } else if (key === "body") {
        // الـ body بس نحط فيه القيم بعد التحويل (lowercase للإيميل مثلاً)
        req.body = result.data;
      }
    }

    if (errors.length) throw new ValidationError(errors);
    next();
  };
};