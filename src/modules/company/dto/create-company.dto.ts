import { Type } from "class-transformer";
import { IsBoolean, IsEmail, IsMongoId, IsNumber, IsOptional, IsPositive, IsString, Length, ValidateNested } from "class-validator";
import { Types } from "mongoose";
import { ICompany, IUser } from "src/common";



class FileDto {
    @IsString()
    secure_url: string;

    @IsString()
    public_id: string;
}

export class CreateCompanyDto implements Partial<ICompany> {
 

    @IsString()
    companyName: string;

    @Length(2, 1000)
    @IsString()
    @IsOptional()
    description: string;

    @IsString()
    address: string;

    @IsOptional()
    @IsBoolean()
    approvedByAdmin: boolean;


    @IsOptional()
    coverPic?: FileDto;

    @IsEmail()
    email: string;

    @IsString()
    industry: string;

    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => FileDto)
    legalAttachments?: FileDto[];


    @ValidateNested()
    @Type(() => FileDto)
    logo: FileDto;

    @IsNumber()
    @IsPositive()
    numberOfEmployees: number;










}