import { ApiProperty } from "@nestjs/swagger";
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn, Unique } from "typeorm";

@Entity()
@Unique(['customId'])
export class User extends BaseEntity {
    @ApiProperty({ description: 'The unique id of the user', example: 1 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ description: 'The unique id of the user', example: 'jswcyber' })
    @Column()
    customId: string;

    @ApiProperty({ description: 'The username of the user', example: 'zsh' })
    @Column({ length: 30 })
    name: string;


    @ApiProperty({ description: 'The email of the user', example: 'jswcyber@qq.com' })
    @Column({ length: 60 })
    email: string;

    @ApiProperty({ description: 'The password of the user', example: '123456' })
    @Column()
    password: string;

    @ApiProperty({ description: 'The role of the user', example: 'admin' })
    @Column({ default: 1 })
    role: number;

    @ApiProperty({ description: 'The refreshToken of the user' })
    @Column({ nullable: true })
    refreshToken: string;

    @ApiProperty({ description: 'The socketId of the user' })
    @Column({ nullable: true })
    socketId: string;

    @ApiProperty({ description: 'The createTime of the user', example: '2022-01-01 00:00:00' })
    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    @ApiProperty({ description: 'The updateTime of the user', example: '2022-01-01 00:00:00' })
    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    updateAt: Date;


    @ApiProperty({ description: 'The exitTime of the user', example: '2022-01-01 00:00:00' })
    @Column({ type: 'timestamp', nullable: true })
    exitAt: Date
}