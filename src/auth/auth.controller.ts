import { Body, Controller, Post, ValidationPipe, UseGuards, UseInterceptors, Get, Req, Res, HttpException } from '@nestjs/common';
import { User } from 'src/pages/users/user.entity';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiResponse } from '@nestjs/swagger';
import { EntityManager } from 'typeorm';
import { AuthService } from './auth.service';
import { AuthCredentialDto } from './dto/auth-credential.dto';
import { TransactionManager } from 'src/decorators/TransactionManager.decorator';
import { DefaultResponseDto } from './dto/default-response.dto';
import { ErrorResponseDto } from './dto/error-response.dto';


@Controller('auth')
@UseInterceptors()
@ApiTags('用户认证')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('/signup')
  @ApiOperation({ summary: '用户注册' })
  @ApiResponse({ status: 401, description: '注册失败', type: ErrorResponseDto })
  @ApiResponse({ status: 201, description: '注册成功', type: DefaultResponseDto })
  async signUp(
    @Body(ValidationPipe) authCredentialsDto: AuthCredentialDto,
    @TransactionManager() queryRunnerManager: EntityManager): Promise<DefaultResponseDto> {
    try {
      const result = await this.authService.signUp({
        authCredentialsDto,
        queryRunner: queryRunnerManager
      });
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
