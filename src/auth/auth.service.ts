import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "src/prisma/prisma.service";
import jwtConfig from "./config/jwt.config";
import { SignInDto } from "./dto/signin.dto";
import { HashingServiceProtocol } from "./hash/hashing.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly db: PrismaService,
    private readonly hashingService: HashingServiceProtocol,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfig,
    private readonly jwtService: JwtService
  ) {}

  async authenticate(body: SignInDto) {
    const user = await this.db.users.findUnique({
      where: {
        email: body.email,
        active: true,
      },
    });

    if (!user)
      throw new HttpException(
        "Falha ao autenticar o usuário",
        HttpStatus.UNAUTHORIZED
      );

    const passwordIsValid = await this.hashingService.compare(
      body.password,
      user.password
    );

    if (!passwordIsValid) {
      throw new HttpException(
        "Email ou Senha incorretos",
        HttpStatus.UNAUTHORIZED
      );
    }

    const token = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
      },
      {
        secret: this.jwtConfig.secret,
        expiresIn: this.jwtConfig.jwtTtl,
        audience: this.jwtConfig.audience,
        issuer: this.jwtConfig.issuer,
      }
    );

    return {
      token,
    };
  }
}
