import { Module } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { S3Service } from 'src/common';
import { CompanyModel, CompanyRepository } from 'src/DB';

@Module({
  imports: [CompanyModel],
  controllers: [CompanyController],
  providers: [CompanyService, S3Service, CompanyRepository],
})
export class CompanyModule { }
