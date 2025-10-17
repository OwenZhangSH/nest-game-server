import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class AuthLoginDto {
  @ApiProperty({ description: 'The customId of the user', example: 'jswcyber' })
  @IsNotEmpty()
  customId: string

  @ApiProperty({ description: 'The password of the user', example: '123456' })
  @IsNotEmpty()
  password: string
}