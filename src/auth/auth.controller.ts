import { Body, Controller, Post, ValidationPipe, UseGuards, UseInterceptors, Get, Req, Res, HttpException } from '@nestjs/common';
import { User } from 'src/pages/users/user.entity';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiResponse } from '@nestjs/swagger';
import { EntityManager } from 'typeorm';
import { AuthService } from './auth.service';
import { AuthCredentialDto } from './dto/auth-credential.dto';
import { AuthLoginDto } from './dto/auth-login.dto';
import { TransactionManager } from 'src/decorators/TransactionManager.decorator';
import { DefaultResponseDto } from './dto/default-response.dto';
import { ErrorResponseDto } from './dto/error-response.dto';
import { TransactionInterceptor } from 'src/decorators/TransactionInterceptor.decorator';
import { access } from 'fs';
import { GetUser } from './get-user.decorator';


@Controller('auth')
@UseInterceptors(TransactionInterceptor)
@ApiTags('用户认证')
export class AuthController {
  constructor(private authService: AuthService) {
    console.log('authController');
  }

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

  //@UseGuards(AuthGuard('local'))
  @Post('/signin')
  @ApiOperation({ summary: '用户登录' })
  @ApiCreatedResponse({ description: '登录成功', type: User })
  @ApiResponse({ status: 404, description: '登录失败' })
  async signIn(
    @Body(ValidationPipe) authLoginDto: AuthLoginDto,
    @TransactionManager() queryRunnerManager: EntityManager,
    @Res({ passthrough: true }) response,
  ): Promise<DefaultResponseDto> {
    try {
      const result = await this.authService.signIn({ authLoginDto, queryRunnerManager });
      response.cookie(
        'Refresh',
        result.contents.accessToken,
        { httpOnly: true, maxAge: process.env.JWT_REFRESH_EXPIRATION_TIME, }
      );
      return {
        statusCode: result.statusCode,
        contents: {
          accessToken: result.contents.accessToken,
          refreshToken: result.contents.refreshToken
        },
      };
    } catch (error) {
      throw new HttpException(error.message, 404);
    }
  }

  @Get('/signout')
  @ApiOperation({ summary: '用户登出' })
  @ApiResponse({ status: 200, description: '登出成功', type: DefaultResponseDto })
  @ApiResponse({ status: 401, description: '登出失败' })
  async signOut(
    @Res({ passthrough: true }) response,
    @GetUser() user: User
  ): Promise<DefaultResponseDto> {
    try {
      if (!user) {
        console.log("没有user");
        throw new HttpException('user not found', 401);
      }
      await this.authService.signOut(user);
      response.clearCookie('Refresh');
      return {
        statusCode: '200',
        contents: 'success',
      };
    } catch (error) {
      throw new HttpException(error.message, 500);
    }
  }

  @Get('/refresh')
  @UseGuards(AuthGuard('jwt-refresh-token'))
  @ApiOperation({ summary: '刷新token' })
  @ApiResponse({ status: 200, description: '刷新token成功', type: DefaultResponseDto })
  @ApiResponse({ status: 401, description: '刷新token失败' })
  async signInByRefreshToken(
    @TransactionManager() queryRunnerManager: EntityManager,
    @GetUser() user: User
  ) {
    try {
      const accessToken = await this.authService.getAccessToken(user);
      return { statusCode: '200', contents: { accessToken } };
    } catch (error) {
      throw new HttpException(error.message, 401);
    }
  }
}
