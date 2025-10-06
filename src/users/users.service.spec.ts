import { HttpException, HttpStatus } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PayloadTokenDto } from "src/auth/dto/payload-token.dto";
import { HashingServiceProtocol } from "src/auth/hash/hashing.service";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UsersService } from "./users.service";

import * as fs from "node:fs/promises";
import * as path from "node:path";

jest.mock("node:fs/promises");

describe("UserService", () => {
  let userService: UsersService;
  let prismaService: PrismaService;
  let hashingService: HashingServiceProtocol;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            users: {
              create: jest.fn().mockResolvedValue({
                id: 1,
                name: "Eduardo Silva",
                email: "edu@gmail.com",
              }),
              findUnique: jest.fn(),
              findFirst: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: HashingServiceProtocol,
          useValue: {
            hash: jest.fn(),
          },
        },
      ],
    }).compile();

    userService = module.get<UsersService>(UsersService);
    prismaService = module.get<PrismaService>(PrismaService);
    hashingService = module.get<HashingServiceProtocol>(HashingServiceProtocol);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should be define user service", () => {
    expect(userService).toBeDefined();
  });

  describe("Create User", () => {
    it("should be able create new users", async () => {
      const body: CreateUserDto = {
        name: "Eduardo Silva",
        email: "edu@gmail.com",
        password: "12345678",
      };

      jest.spyOn(hashingService, "hash").mockResolvedValue("HASH_MOCK_EXAMPLE");

      const result = await userService.create(body);

      expect(hashingService.hash).toHaveBeenCalled();

      expect(prismaService.users.create).toHaveBeenCalledWith({
        data: {
          name: body.name,
          email: body.email,
          password: "HASH_MOCK_EXAMPLE",
        },
        omit: {
          password: true,
        },
      });

      expect(result).toEqual({
        id: 1,
        name: "Eduardo Silva",
        email: "edu@gmail.com",
      });
    });
  });

  describe("FindOne User", () => {
    it("should be called when find one user", async () => {
      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(mockUser);

      const result = await userService.findOne(1);

      expect(prismaService.users.findUnique).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        include: {
          task: true,
        },
        omit: {
          password: true,
        },
      });

      expect(result).toEqual(mockUser);
    });

    it("should throw new error when user not found", async () => {
      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(null);

      await expect(userService.findOne(1)).rejects.toThrow(
        new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND)
      );
    });
  });

  describe("Update User", () => {
    it("should throw exception when user not found", async () => {
      const updateUserDto: UpdateUserDto = {
        name: "Eduardo Luiz",
      };
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "edu@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(null);

      await expect(
        userService.update(1, updateUserDto, tokenPayload)
      ).rejects.toThrow(
        new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND)
      );
    });

    it("should throw exception when user not authorized", async () => {
      const updateUserDto: UpdateUserDto = {
        name: "Luiz Eduardo",
      };
      const tokenPayload: PayloadTokenDto = {
        sub: 2,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };
      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(mockUser);

      await expect(
        userService.update(1, updateUserDto, tokenPayload)
      ).rejects.toThrow(
        new HttpException("Acesso negado", HttpStatus.UNAUTHORIZED)
      );
    });

    it("should update user", async () => {
      const updateUserDto: UpdateUserDto = {
        name: "Luiz Eduardo",
        password: "new_hash_example",
      };
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };
      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };
      const updatedUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "new_hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(mockUser);
      jest.spyOn(hashingService, "hash").mockResolvedValue("new_hash_example");
      jest.spyOn(prismaService.users, "update").mockResolvedValue(updatedUser);

      const result = await userService.update(1, updateUserDto, tokenPayload);

      expect(hashingService.hash).toHaveBeenCalledWith(updateUserDto.password);
      expect(prismaService.users.update).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data: updateUserDto,
        omit: {
          password: true,
        },
      });
      expect(result).toEqual(updatedUser);
    });
  });

  describe("Delete user", () => {
    it("should throw error when user not found", async () => {
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(null);

      await expect(userService.delete(1, tokenPayload)).rejects.toThrow(
        new HttpException("Usuário não encontrado", HttpStatus.NOT_FOUND)
      );
    });

    it("should throw error when user not authorized", async () => {
      const tokenPayload: PayloadTokenDto = {
        sub: 2,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(mockUser);

      await expect(userService.delete(1, tokenPayload)).rejects.toThrow(
        new HttpException("Acesso negado", HttpStatus.UNAUTHORIZED)
      );

      expect(prismaService.users.delete).not.toHaveBeenCalled();
    });

    it("should delete user", async () => {
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findUnique").mockResolvedValue(mockUser);
      jest.spyOn(prismaService.users, "delete").mockResolvedValue(mockUser);

      await userService.delete(1, tokenPayload);

      expect(prismaService.users.delete).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });
  });

  describe("Upload Avatar User", () => {
    it("should throw error when user not found", async () => {
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      const file = {
        originalname: "avatar.png",
        mimetype: "image/png",
        buffer: Buffer.from(""),
      } as Express.Multer.File;

      jest.spyOn(prismaService.users, "findFirst").mockResolvedValue(null);

      await expect(
        userService.uploadAvatarImage(tokenPayload, file)
      ).rejects.toThrow(
        new HttpException("Falha au atualizar o avatar", HttpStatus.BAD_REQUEST)
      );
    });

    it("should upload avatar and update user successfully", async () => {
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      const file = {
        originalname: "avatar.png",
        mimetype: "image/png",
        buffer: Buffer.from(""),
      } as Express.Multer.File;

      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      const updatedUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: "1.png",
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findFirst").mockResolvedValue(mockUser);
      jest.spyOn(prismaService.users, "update").mockResolvedValue(updatedUser);
      jest.spyOn(fs, "writeFile").mockResolvedValue();

      const result = await userService.uploadAvatarImage(tokenPayload, file);

      const fileLocale = path.resolve(process.cwd(), "files", "1.png");

      expect(fs.writeFile).toHaveBeenCalledWith(fileLocale, file.buffer);
      expect(prismaService.users.update).toHaveBeenCalledWith({
        where: {
          id: mockUser.id,
        },
        data: {
          avatar: "1.png",
        },
        omit: {
          password: true,
        },
      });
      expect(result).toEqual(updatedUser);
    });

    it("should throw error if fire write fails", async () => {
      const tokenPayload: PayloadTokenDto = {
        sub: 1,
        aud: "",
        email: "luiz@gmail.com",
        exp: 123,
        iat: 123,
        iss: "",
      };

      const file = {
        originalname: "avatar.png",
        mimetype: "image/png",
        buffer: Buffer.from(""),
      } as Express.Multer.File;

      const mockUser = {
        id: 1,
        name: "Luiz Eduardo",
        email: "luiz@gmail.com",
        password: "hash_example",
        active: true,
        avatar: null,
        createdAt: new Date(),
        task: [],
      };

      jest.spyOn(prismaService.users, "findFirst").mockResolvedValue(mockUser);
      jest
        .spyOn(fs, "writeFile")
        .mockRejectedValue(new Error("File write error"));

      await expect(
        userService.uploadAvatarImage(tokenPayload, file)
      ).rejects.toThrow(
        new HttpException("Falha au atualizar o avatar", HttpStatus.BAD_REQUEST)
      );
    });
  });
});
