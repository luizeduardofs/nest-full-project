import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
// import * as request from 'supertest';
import { App } from "supertest/types";
import { AppModule } from "./../src/app.module";

describe("Users (e2e)", () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  it("/ (GET)", () => {});
});
