import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class PaginationDto {
  @IsInt()
  @Type(() => Number)
  @Min(0)
  @Max(50)
  @IsOptional()
  limit: number;

  @IsInt()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  offset: number;
}
