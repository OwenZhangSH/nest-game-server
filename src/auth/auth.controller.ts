import { Body, Controller, Post, ValidationPipe, UseGuards, UseInterceptors, Get, Req, Res, HttpException } from '@nestjs/common';
import { User } from 'src/pages/users/user.entity';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiResponse } from '@nestjs/swagger';
import { EntityManager } from 'typeorm';
import { AuthService } from './auth.service';
import { AuthCredentialDto } from './dto/auth-credential.dto';
import { TransactionManager } from 'src/decorators/TransactionManager.decorator';
import { DefaultResponseDto } from './dto/default-response.dto';


@Controller('auth')
@UseInterceptors()
@ApiTags('用户认证')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('/signup')
  async signUp(
    @Body(ValidationPipe) authCredentialsDto: AuthCredentialDto,
    @TransactionManager() queryRunnerManager: EntityManager): Promise<DefaultResponseDto> {
    try {
      await result = this.authService.signUp({ authCredentialsDto, queryRunner: queryRunnerManager });
      return result;
    } catch (error) {
      throw new HttpException(error.message, 401);
    }
  }

  @UseGuards(AuthGuard('local'))
  @Post('/login')
  @ApiOperation({ summary: '用户登录' })
  @ApiCreatedResponse({ description: '登录成功', type: User })
  @ApiResponse({ status: 401, description: '登录失败' })
  async login(@Req() req) {
    return req.user;
  }
}
