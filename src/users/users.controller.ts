import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { PayloadTokenDto } from "src/auth/dto/payload-token.dto";
import { AuthTokenGuard } from "src/auth/guards/auth-token.guard";
import { TokenPayloadParam } from "src/auth/params/token-payload-param";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Get("/:id")
  findOneUser(@Param("id", ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Post("/")
  @HttpCode(HttpStatus.CREATED)
  createUser(@Body() body: CreateUserDto) {
    return this.userService.create(body);
  }

  @Patch("/:id")
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(AuthTokenGuard)
  updateUser(
    @Param("id", ParseIntPipe) id: number,
    @Body() body: UpdateUserDto,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto
  ) {
    return this.userService.update(id, body, tokenPayload);
  }

  @Delete("/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthTokenGuard)
  deleteUser(
    @Param("id", ParseIntPipe) id: number,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto
  ) {
    return this.userService.delete(id, tokenPayload);
  }

  @Post("/upload")
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor("file"))
  @UseGuards(AuthTokenGuard)
  async uploadAvatar(
    @TokenPayloadParam() tokenPayload: PayloadTokenDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType: /jpeg|jpg|png/g,
        })
        .addMaxSizeValidator({
          maxSize: 3 * (1024 * 1024),
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        })
    )
    file: Express.Multer.File
  ) {
    return this.userService.uploadAvatarImage(tokenPayload, file);
  }
}
