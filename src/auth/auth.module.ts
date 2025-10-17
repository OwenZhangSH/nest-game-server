import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/pages/users/user.entity';
import { AuthService } from './auth.service';




@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          secret: process.env.JWT_SECRET,
          signOptions: {
            expiresIn: 3600,
          }
        }
      },
    }),
    TypeOrmModule.forFeature([User])
  ],
  controllers: [],
  providers: [AuthService],
  exports: []
})
export class AuthModule { }
