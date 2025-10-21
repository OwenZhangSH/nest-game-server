import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class ErrorResponseDto {
  @ApiProperty({ description: 'Error code', example: '4XX' })
  @IsNotEmpty()
  statusCode: number;

  @ApiProperty({ description: 'Error contents', example: '' })
  @IsNotEmpty()
  contents: any;
}