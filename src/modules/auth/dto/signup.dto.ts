import { IsEmail, IsEnum, IsNotEmpty, IsString, IsStrongPassword, Length, Matches, Validate, ValidateIf } from "class-validator";
import { GenderEnum, IsMatch } from "src/common";


export class IGmailDTO {
    @IsString()
    idToken: string
}



export class ResendConfirmEmailDto {
    @IsEmail({}, { message: "Email must be valid" })
    email: string;

}


export class confirmEmailDto extends ResendConfirmEmailDto {
    @Matches(/^\d{6}$/)
    code: string;

}




export class LoginBodyDto extends ResendConfirmEmailDto {

    @IsNotEmpty({ message: "Password is required" })
    @IsStrongPassword()
    password: string;


}




export class SignupBodyDto extends LoginBodyDto {
    @Length(2, 52, { message: 'user min length is 2 char and max length is 6 char' })
    @IsNotEmpty()
    @IsString()
    username: string;


    @IsNotEmpty()
    @IsString()

    @ValidateIf((data: SignupBodyDto) => {
        return Boolean(data.password)
    })


    // @Validate(MatchBetweenFields, { message: "confirm password not identical with password" })  //validation option over write defaultMessage
    @IsMatch(['password'], { message: "confirm password not identical with password" })
    confirmPassword: string;


    @IsNotEmpty()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: "DOB must be in YYYY-MM-DD format "
    })
    
    DOB: string; 



    @IsNotEmpty()
    @IsString()
    @IsEnum(GenderEnum, { message: "Gender must be male or female" })
    gender: GenderEnum;

    @Matches(/^\+?[1-9]\d{9,14}$/, {
        message: "Phone number must be a valid international number with 10–15 digits, e.g. +201234567890"
    })
    phoneNumber: string;

}



export class ResetConfirmPasswordDto extends confirmEmailDto {

    @IsStrongPassword()
    @IsNotEmpty()
    newPassword: string;

    @IsStrongPassword()
    @IsNotEmpty({ message: "Old password is required" })
    password: string;
}







