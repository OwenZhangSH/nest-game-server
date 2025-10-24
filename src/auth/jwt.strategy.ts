import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AuthService } from "./auth.service";
import { UserRepository } from "src/pages/users/users.repository";
import { UnauthorizedException } from "@nestjs/common";
import { User } from "src/pages/users/user.entity";
import { InjectRepository } from "@nestjs/typeorm";

export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(UserRepository)
    private userRepository: UserRepository
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any): Promise<User> {
    const { customId } = payload;
    const user = await this.userRepository.findOne({ where: { customId } });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}