import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class DefaultResponseDto {
  @ApiProperty({ description: 'Response code', example: '2xx' })
  @IsNotEmpty()
  statusCode: string;

  @ApiProperty({ description: 'Response contents', example: '' })
  @IsNotEmpty()
  contents: string;
}