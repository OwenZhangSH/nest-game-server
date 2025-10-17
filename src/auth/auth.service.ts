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
      const idChecker = await args.queryRunner.findOne(User, { where: { customId: args.authCredentialsDto.customId } });
      if (idChecker) {
        throw new UnauthorizedException('Username already exists');
      }

      const emailChecker = await args.queryRunner.findOne(User, { where: { email: args.authCredentialsDto.email } });
      if (emailChecker) {
        throw new UnauthorizedException('Email already exists');
      }
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
    const user = await this.userRepository.createUser(args.authCredentialsDto);
    const payload = { id: user.id, customId: user.customId, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    return { accessToken };
  }

    const { customId, name, email, password } = authCredentialDto;
const salt = await bcrypt.genSalt();
const hashedPassword = await bcrypt.hash(password, salt);
const user = this.userRepository.create({ customId, name, email, password: hashedPassword });
try {
  await this.userRepository.save(user);
  return user;
} catch (error) {
  if (error.code === '23505') {
    throw new UnauthorizedException('Username already exists');
  } else {
    throw new UnauthorizedException();
  }
}
  }
}
