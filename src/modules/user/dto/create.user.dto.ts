import { Type } from "class-transformer";
import { IsBoolean, IsEmail, IsEnum, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Matches, ValidateNested } from "class-validator";
import { Types } from "mongoose";
import { GenderEnum, ICompany, IUser } from "src/common";





export class CreateUserDto implements Partial<IUser> {

    @Matches(/^\+?[1-9]\d{9,14}$/, {
        message: "Phone number must be a valid international number with 10–15 digits, e.g. +201234567890"
    })
    phoneNumber: string;


    @IsNotEmpty()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: "DOB must be in YYYY-MM-DD format "
    })
    DOB: Date;

    @IsNotEmpty()
    @IsString()
    firstName: string;

    @IsNotEmpty()
    @IsString()
    lastName: string;

    @IsNotEmpty()
    @IsString()
    @IsEnum(GenderEnum, { message: "Gender must be male or female" })
    gender: GenderEnum;




}