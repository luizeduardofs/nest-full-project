import { PayloadTokenDto } from "src/auth/dto/payload-token.dto";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UsersController } from "./users.controller";

describe("Users Controller", () => {
  let controller: any;
  const userServiceMock = {
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    uploadAvatarImage: jest.fn(),
  };

  beforeEach(() => {
    controller = new UsersController(userServiceMock as any);
  });

  it("should find one user", async () => {
    const id = 1;

    await controller.findOneUser(id);

    expect(userServiceMock.findOne).toHaveBeenCalledWith(id);
  });

  it("should create a new user", async () => {
    const body: CreateUserDto = {
      email: "luiz@gmail.com",
      name: "Luiz Eduardo",
      password: "Admin123@",
    };

    await controller.createUser(body);

    expect(userServiceMock.create).toHaveBeenCalledWith(body);
  });

  it("should update a user", async () => {
    const id = 1;
    const body: UpdateUserDto = {
      name: "Eduardo Luiz",
    };
    const tokenPayload: PayloadTokenDto = {
      sub: id,
      aud: "",
      email: "",
      exp: 1,
      iat: 1,
      iss: "",
    };

    const updatedUser = {
      name: "Eduardo Luiz",
      email: "luiz@gmail.com",
      id: id,
      active: true,
      avatar: null,
      createdAt: null,
    };

    (userServiceMock.update as jest.Mock).mockResolvedValue(updatedUser);

    const result = await controller.updateUser(id, body, tokenPayload);

    expect(userServiceMock.update).toHaveBeenCalledWith(id, body, tokenPayload);
    expect(result).toEqual(updatedUser);
  });

  it("should delete a user", async () => {
    const id = 1;
    const tokenPayload: PayloadTokenDto = {
      sub: id,
      aud: "",
      email: "",
      exp: 1,
      iat: 1,
      iss: "",
    };

    await controller.deleteUser(id, tokenPayload);

    expect(userServiceMock.delete).toHaveBeenCalledWith(id, tokenPayload);
  });

  it("should be able to upload avatar", async () => {
    const tokenPayload: PayloadTokenDto = {
      sub: 1,
      aud: "",
      email: "",
      exp: 1,
      iat: 1,
      iss: "",
    };

    const file = {
      originalname: "avatar.png",
      mimetype: "image/png",
      buffer: Buffer.from("mock"),
    } as Express.Multer.File;

    await controller.uploadAvatar(tokenPayload, file);

    expect(userServiceMock.uploadAvatarImage).toHaveBeenCalledWith(
      tokenPayload,
      file
    );
  });
});
