import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export const validateRequest = (schema: ZodType) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const parsedData = await schema.parseAsync(req.body);
    req.body = parsedData;
    next();
  };
};