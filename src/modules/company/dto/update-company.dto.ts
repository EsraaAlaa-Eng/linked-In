import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyDto } from './create-company.dto';
import { IsMongoId } from 'class-validator';
import { Types } from 'mongoose';

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {}


export class CompanyParamsDto {
    @IsMongoId()
    companyId: Types.ObjectId
}
