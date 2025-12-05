import { IsNotEmpty, IsString, Matches } from "class-validator";
import { IUser } from "src/common";

export class GetAllDTo implements Partial<IUser> {


    @IsNotEmpty()
    @IsString()
    firstName: string;

    @IsNotEmpty()
    @IsString()
    lastName: string;

    @Matches(/^\+?[1-9]\d{9,14}$/, {
        message: "Phone number must be a valid international number with 10–15 digits, e.g. +201234567890"
    })
    phoneNumber: string;

    @IsString()
    profilePicture: string;

    @IsString()
    coverPicture: string;

}