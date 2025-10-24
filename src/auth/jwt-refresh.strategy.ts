import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AuthService } from "./auth.service";

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh-token') {
  constructor(private readonly authService: AuthService,) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => {
          if (!request?.headers?.refreshToken) {
            return request?.headers?.refresh_token;
          }
          return request?.cookies?.Refresh;
        },
      ]),
      secretOrKey: process.env.JWT_REFRESH_TOKEN_SECRET,
      passReqToCallback: true,
    });
  }

  /**
   * Validates a refresh token.
   * @param req - The request object.
   * @param payload - The payload of the JWT token.
   * @returns The user if the refresh token matches, or null if not.
   */
  async validate(req: any, payload: any) {
    const refreshToken = req.cookies?.Refresh || req.headers?.refresh_token;
    return this.authService.getUserIfRefreshTokenMatches(refreshToken, payload.id);
  }
}