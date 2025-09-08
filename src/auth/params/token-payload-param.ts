import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import { reqTokenPayloadName } from "../constants/auth.constant";

export const TokenPayloadParam = createParamDecorator(
  (data, ctx: ExecutionContext) => {
    const context = ctx.switchToHttp();
    const request: Request = context.getRequest();

    return request[reqTokenPayloadName];
  }
);
