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
  UseInterceptors,
} from "@nestjs/common";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { AdminGuard } from "src/common/guards/admin.guard";
import { CreateTaskInterceptor } from "src/common/interceptors/create-task.interceptor";
import { HeaderInterceptor } from "src/common/interceptors/header.interceptor";
import { LoggerInterceptor } from "src/common/interceptors/logger.interceptor";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@Controller("tasks")
@UseGuards(AdminGuard)
export class TasksController {
  constructor(private readonly taskService: TasksService) {}

  @Get("/")
  @UseInterceptors(LoggerInterceptor)
  @UseInterceptors(HeaderInterceptor)
  findAllTasks(@Query() params: PaginationDto) {
    return this.taskService.findAll(params);
  }

  @Get("/:id")
  findOneTask(@Param("id", ParseIntPipe) id: number) {
    return this.taskService.findOne(id);
  }

  @Post("/")
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(CreateTaskInterceptor)
  createTask(@Body() body: CreateTaskDto) {
    return this.taskService.create(body);
  }

  @Patch("/:id")
  @HttpCode(HttpStatus.CREATED)
  updateTask(
    @Param("id", ParseIntPipe) id: number,
    @Body() body: UpdateTaskDto
  ) {
    return this.taskService.update(id, body);
  }

  @Delete("/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteTask(@Param("id", ParseIntPipe) id: number) {
    return this.taskService.delete(id);
  }
}
