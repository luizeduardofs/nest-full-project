import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { PayloadTokenDto } from "src/auth/dto/payload-token.dto";
import { HashingServiceProtocol } from "src/auth/hash/hashing.service";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
@Injectable()
export class UsersService {
  constructor(
    private readonly db: PrismaService,
    private readonly hashingService: HashingServiceProtocol
  ) {}

  async findOne(id: number) {
    const user = await this.db.users.findUnique({
      where: {
        id: id,
      },
      include: {
        task: true,
      },
      omit: {
        password: true,
      },
    });

    if (!user)
      throw new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND);

    return user;
  }

  async create(body: CreateUserDto) {
    const passwordHahs = await this.hashingService.hash(body.password);
    const user = await this.db.users.create({
      data: {
        name: body.name,
        email: body.email,
        password: passwordHahs,
      },
      omit: {
        password: true,
      },
    });

    return user;
  }

  async update(id: number, body: UpdateUserDto, token: PayloadTokenDto) {
    const user = await this.db.users.findUnique({
      where: {
        id: id,
      },
    });

    const dataUser: { name?: string; password?: string } = {
      name: body.name ? body.name : user?.name,
    };

    if (body?.password) {
      dataUser["password"] = await this.hashingService.hash(body.password);
    }

    if (!user)
      throw new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND);

    if (token.sub !== user.id)
      throw new HttpException("Acesso negado", HttpStatus.UNAUTHORIZED);

    const updateUser = await this.db.users.update({
      where: {
        id: user.id,
      },
      data: dataUser,
      omit: {
        password: true,
      },
    });

    return updateUser;
  }

  async delete(id: number, token: PayloadTokenDto) {
    const user = await this.db.users.findUnique({
      where: {
        id: id,
      },
    });

    if (!user)
      throw new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND);

    if (token.sub !== user.id)
      throw new HttpException("Acesso negado", HttpStatus.UNAUTHORIZED);

    await this.db.users.delete({
      where: {
        id: user.id,
      },
    });
  }
}
