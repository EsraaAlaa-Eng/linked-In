import { Controller, Get, Post, Body, Patch, Param, Delete, UsePipes, ValidationPipe, UseInterceptors, UploadedFile } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { CompanyParamsDto, UpdateCompanyDto } from './dto/update-company.dto';
import { Auth, IResponse, RoleEnum, successResponse, User } from 'src/common';
import { CompanyResponse } from './entities/company.entity';
import type { UserDocument } from 'src/DB';

@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) { }

  @Auth([RoleEnum.user, RoleEnum.admin])
  @Post('/create')
  async createCompany(
    @Body() createCompanyDto: CreateCompanyDto,
    @User() user: UserDocument
  ): Promise<IResponse<CompanyResponse>> {

    console.log('user from token:', user);

    const company = await this.companyService.createCompany(createCompanyDto, user);

    return successResponse<CompanyResponse>({
      status: 201,
      data: { company }
    });









  }





  @Patch(':companyId')
  update(
    @Param() params: CompanyParamsDto,
    @Body() updateCompanyDto: UpdateCompanyDto,
    @User() user: UserDocument

  ) {
    const updatedCompany = this.companyService.update(params.companyId, updateCompanyDto, user);
    return successResponse({
      status: 200,
      data: { company: updatedCompany }
    });
  }































  // @Get()
  // findAll() {
  //   return this.companyService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.companyService.findOne(+id);
  // }



  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.companyService.remove(+id);
  // }
}
