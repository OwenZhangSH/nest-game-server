import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/pages/users/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRepository } from 'src/pages/users/users.repository';
import { AuthCredentialDto } from './dto/auth-credential.dto';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthLoginDto } from './dto/auth-login.dto';
import { DefaultResponseDto } from './dto/default-response.dto';
import { EntityManager } from 'typeorm';


@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserRepository)
    private userRepository: UserRepository,
    private jwtService: JwtService
  ) { }

  async signUp(args: {
    authCredentialsDto: AuthCredentialDto,
    queryRunner: EntityManager
  }): Promise<DefaultResponseDto> {
    try {
      console.log(args.queryRunner);
      const idChecker = await args.queryRunner.findOne(User, { where: { customId: args.authCredentialsDto.customId } });
      if (idChecker) {
        throw new UnauthorizedException('Username already exists');
      }

      const emailChecker = await args.queryRunner.findOne(User, { where: { email: args.authCredentialsDto.email } });
      if (emailChecker) {
        throw new UnauthorizedException('Email already exists');
      }
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
    const user = await this.userRepository.createUser(args.authCredentialsDto);
    return { statusCode: '200', contents: user };
  }

  async signIn(args: { authLoginDto: AuthLoginDto, queryRunnerManager: EntityManager }): Promise<DefaultResponseDto> {
    const { customId, password } = args.authLoginDto;
    const user = await this.userRepository.findOne({ where: { customId: customId } });

    if (user && (await bcrypt.compare(password, user.password))) {
      const payload = { customId: user.customId! };
      const options = { secret: '', expiresIn: 3600 };
      const accessToken = this.jwtService.sign(payload, options);

      const refreshToken = await this.jwtService.sign(payload, { secret: '', expiresIn: 3600 * 24 * 30 });

      await this.setCurrentRefreshToken(refreshToken, user.id);
      return { statusCode: "200", contents: { accessToken, refreshToken } };
    } else {
      throw new UnauthorizedException('Please check your login credentials');
    }
  }

  async setCurrentRefreshToken(refreshToken: string, id: number) {
    const currentHashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.userRepository.update(id, { refreshToken: currentHashedRefreshToken });
  }

  async getUserIfRefreshTokenMatches(refreshToken: string, id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new UnauthorizedException('user not found');
    }

    if (user.refreshToken == null) {
      throw new UnauthorizedException('refresh token is null');
    }

    const isRefreshTokenMatching = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );

    if (isRefreshTokenMatching) {
      return user;
    } else {
      throw new UnauthorizedException('not matching refresh token');
    }
  }

  async removeRefreshToken(id: number) {
    return this.userRepository.update(id, { refreshToken: '' });
  }

  async getAccessToken(user: User) {
    try {
      const options = { secret: '', expiresIn: 3600 };
      const payload = { customId: user.customId! };
      const accessToken = this.jwtService.sign(payload, options);
      return accessToken;
    } catch (e) {
      throw new UnauthorizedException(e.message);
    }
  }

  async signOut(user: User) {
    const userObject = await this.userRepository.findOne({ where: { customId: user.customId } });
    if (userObject) {
      await this.removeRefreshToken(userObject.id);
      return { statusCode: '200', contents: 'success' };
    } else {
      throw new UnauthorizedException('user not found');
    }
  }
}
