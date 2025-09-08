import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import { PrismaService } from "src/prisma/prisma.service";
import jwtConfig from "../config/jwt.config";
import { reqTokenPayloadName } from "../constants/auth.constant";

@Injectable()
export class AuthTokenGuard implements CanActivate {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfig,
    private readonly jwtService: JwtService,
    private readonly db: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = this.extractTokenHeader(request);

    if (!token) throw new UnauthorizedException("Token não encontrado");

    try {
      const payload = await this.jwtService.verifyAsync(token, this.jwtConfig);
      request[reqTokenPayloadName] = payload;

      const user = await this.db.users.findFirst({
        where: {
          id: payload.sub,
        },
      });

      if (!user?.active)
        throw new UnauthorizedException("Aceso não autorizado");
    } catch (error) {
      console.error(error);
      throw new UnauthorizedException("Acesso não autorizado");
    }

    return true;
  }

  private extractTokenHeader(request: Request) {
    const authorization = request.headers.authorization;
    if (!authorization || typeof authorization !== "string") return;
    return authorization.split(" ")[1];
  }
}
