import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
@Injectable()
export class UsersService {
  constructor(private db: PrismaService) {}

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
    const user = await this.db.users.create({
      data: {
        name: body.name,
        email: body.email,
        password: body.password,
      },
      omit: {
        password: true,
      },
    });

    return user;
  }

  async update(id: number, body: UpdateUserDto) {
    const user = await this.db.users.findUnique({
      where: {
        id: id,
      },
    });

    if (!user)
      throw new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND);

    const updateUser = await this.db.users.update({
      where: {
        id: user.id,
      },
      data: body,
      omit: {
        password: true,
      },
    });

    return updateUser;
  }

  async delete(id: number) {
    const user = await this.db.users.findUnique({
      where: {
        id: id,
      },
    });

    if (!user)
      throw new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND);

    await this.db.users.delete({
      where: {
        id: user.id,
      },
    });
  }
}
