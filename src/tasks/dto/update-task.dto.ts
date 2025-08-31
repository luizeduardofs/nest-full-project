import { PartialType } from "@nestjs/mapped-types";
import { IsBoolean, IsOptional } from "class-validator";
import { CreateTaskDto } from "./create-task.dto";

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @IsBoolean({ message: "O campo completed precisar ser (true ou false)" })
  @IsOptional()
  readonly completed?: boolean;
}
