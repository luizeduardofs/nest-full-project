import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable, tap } from "rxjs";

@Injectable()
export class LoggerInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>
  ): Observable<any> | Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();

    const method = request.method;
    const url = request.url;
    const now = Date.now();

    console.table({
      type: "Request",
      method,
      url,
      now,
    });

    return next.handle().pipe(
      tap(() => {
        console.table({
          type: "Response",
          method,
          url,
          now,
        });
      })
    );
  }
}
