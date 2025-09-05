import { Injectable } from "@nestjs/common";
import { SignInDto } from "./dto/signin.dto";

@Injectable()
export class AuthService {
  async authenticate(body: SignInDto) {
    console.log(body);

    return "Ok";
  }
}
