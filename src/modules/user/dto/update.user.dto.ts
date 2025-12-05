import { PartialType } from '@nestjs/mapped-types';
import { IsEmail, IsMongoId, IsNotEmpty, IsStrongPassword, Matches, } from 'class-validator';
import { Types } from 'mongoose';
import { CreateUserDto } from './create.user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) { }


export class UserParamsDto {
    @IsMongoId()
    userId: Types.ObjectId
}


export class ResendConfirmEmailDto {
    @IsEmail({}, { message: "Email must be valid" })
    email: string;



}
export class ResetConfirmPasswordDto extends ResendConfirmEmailDto {

    @IsStrongPassword()
    @IsNotEmpty()
    newPassword: string;

    @IsStrongPassword()
    @IsNotEmpty({ message: "Old password is required" })
    password: string;

    @Matches(/^\d{6}$/)
    code: string;
}

