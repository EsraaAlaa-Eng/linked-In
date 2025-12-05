import { Controller, Get, Post, Body, Patch, Param, Delete, UsePipes, ValidationPipe, UseInterceptors, UploadedFile } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { cloudFileUpload, fileValidation } from 'src/common/utils/multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { IResponse, successResponse, User } from 'src/common';
import { CompanyResponse } from './entities/company.entity';
import type { UserDocument } from 'src/DB';

@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) { }

  @UseInterceptors(FileInterceptor('attachment', cloudFileUpload({ validation: fileValidation.image })))
  @Post()
  async createCompany
    (

      @Body() createCompanyDto: CreateCompanyDto,
      @UploadedFile() file: Express.Multer.File,
      @User() user:UserDocument
    ):Promise<IResponse<CompanyResponse>> {
    const company = await this.companyService.createCompany(createCompanyDto, file,user);

    return successResponse<CompanyResponse>({
      status: 201,
      data:{ company }
  })































    }

  @Get()
  findAll() {
    return this.companyService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.companyService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCompanyDto: UpdateCompanyDto) {
    return this.companyService.update(+id, updateCompanyDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.companyService.remove(+id);
  }
}
