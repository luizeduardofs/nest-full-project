import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { PayloadTokenDto } from "src/auth/dto/payload-token.dto";
import { AuthTokenGuard } from "src/auth/guards/auth-token.guard";
import { TokenPayloadParam } from "src/auth/params/token-payload-param";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@Controller("tasks")
export class TasksController {
  constructor(private readonly taskService: TasksService) {}

  @Get("/")
  findAllTasks(@Query() params: PaginationDto) {
    return this.taskService.findAll(params);
  }

  @Get("/:id")
  findOneTask(@Param("id", ParseIntPipe) id: number) {
    return this.taskService.findOne(id);
  }

  @Post("/")
  @UseGuards(AuthTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  createTask(
    @Body() body: CreateTaskDto,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto
  ) {
    return this.taskService.create(body, tokenPayload);
  }

  @Patch("/:id")
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthTokenGuard)
  updateTask(
    @Param("id", ParseIntPipe) id: number,
    @Body() body: UpdateTaskDto,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto
  ) {
    return this.taskService.update(id, body, tokenPayload);
  }

  @Delete("/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthTokenGuard)
  deleteTask(
    @Param("id", ParseIntPipe) id: number,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto
  ) {
    return this.taskService.delete(id, tokenPayload);
  }
}
