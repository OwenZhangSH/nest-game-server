import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class AuthCredentialDto {
  @ApiProperty({ description: 'The unique id of the user', example: 'jswcyber' })
  @IsNotEmpty()
  customId: string;

  @ApiProperty({ description: 'The username of the user', example: 'zsh' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'The email of the user', example: 'jswcyber@qq.com' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'The password of the user', example: '123456' })
  @IsNotEmpty()
  password: string;
}