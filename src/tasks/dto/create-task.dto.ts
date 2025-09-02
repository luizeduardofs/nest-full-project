import { IsNotEmpty, IsNumber, IsString, MinLength } from "class-validator";

export class CreateTaskDto {
  @IsString({ message: "O nome precisa ser um texto" })
  @MinLength(3, { message: "O nome precisa ter mais de 3 caracteres" })
  @IsNotEmpty({ message: "O Nome é obrigatório" })
  readonly name: string;

  @IsString({ message: "O nome precisa ser um texto" })
  @MinLength(5, { message: "A descrição precisa ter mais de 5 caracteres" })
  @IsNotEmpty({ message: "A descrição é obrigatório" })
  readonly description: string;

  @IsNumber()
  @IsNotEmpty()
  readonly userId: number;
}
