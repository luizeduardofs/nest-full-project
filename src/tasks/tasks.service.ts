import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

@Injectable()
export class TasksService {
  constructor(private readonly db: PrismaService) {}

  async findAll(params: PaginationDto) {
    const { limit = 10, offset = 0 } = params;

    return await this.db.tasks.findMany({
      take: limit,
      skip: offset,
      // orderBy: {
      //   createdAt: "desc",
      // },
    });
  }

  async findOne(id: number) {
    const task = await this.db.tasks.findUnique({ where: { id: id } });

    if (!task)
      throw new HttpException("Tarefa não encontrada", HttpStatus.NOT_FOUND);

    return task;
  }

  async create(body: CreateTaskDto) {
    const newTask = await this.db.tasks.create({
      data: {
        name: body.name,
        description: body.description,
        completed: false,
        userId: body.userId,
      },
    });

    return newTask;
  }

  async update(id: number, body: UpdateTaskDto) {
    const findTask = await this.db.tasks.findUnique({
      where: {
        id: id,
      },
    });

    if (!findTask)
      throw new HttpException("Tarefa não encontrada", HttpStatus.NOT_FOUND);

    const task = await this.db.tasks.update({
      where: {
        id: findTask.id,
      },
      data: {
        name: body.name ? body.name : findTask.name,
        description: body.description ? body.description : findTask.description,
        completed: body.completed ? body.completed : findTask.completed,
      },
    });

    return task;
  }

  async delete(id: number) {
    const findTask = await this.db.tasks.findUnique({
      where: {
        id: id,
      },
    });

    if (!findTask)
      throw new HttpException("Tarefa não encontrada", HttpStatus.NOT_FOUND);

    await this.db.tasks.delete({
      where: {
        id: findTask.id,
      },
    });

    HttpStatus.NO_CONTENT;
  }
}
