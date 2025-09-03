import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from "@nestjs/common";
import { Request, Response } from "express";

@Catch(HttpException)
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getResponse<Request>();
    const status = exception.getStatus();
    const errorResponse = exception.getResponse();

    return response.status(status).json({
      status: status,
      message: errorResponse,
      time: new Date().toISOString(),
      path: request.url,
    });
  }
}
