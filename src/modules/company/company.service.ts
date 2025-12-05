import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CompanyDocument, CompanyRepository, UserDocument, UserRepository } from 'src/DB';
import { FolderEnum, S3Service } from 'src/common';

@Injectable()
export class CompanyService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly s3Service: S3Service,
  ) { }
  async createCompany(
    createCompanyDto: CreateCompanyDto,
    User: UserDocument
  ) {

    const company = await this.companyRepository.findOne({
      filter: {
        $or: [
          { email: createCompanyDto.email },
          { companyName: createCompanyDto.companyName }
        ]
      }
    });

    if (company) {
      throw new BadRequestException('Company name or email already exists');
    }

    const [newCompany] = await this.companyRepository.create({
      data: [{
        ...createCompanyDto,
        owner: User._id

      }]
    })
    if (!newCompany) {
      throw new BadRequestException("fail to create this company")
    }
    return await newCompany.save();

  }


  async update(
    companyId: number,
    updateCompanyDto: UpdateCompanyDto,
    user: UserDocument,
  ) {

    const company = await this.companyRepository.findOne({
      filter: { _id: companyId }

    })


    if (!company) throw new NotFoundException('Company not found');

    if (company.owner.toString() !== user._id.toString()) {
      throw new UnauthorizedException('Only the company owner can update this company');
    }


    if ('legalAttachments' in updateCompanyDto) {
      delete updateCompanyDto.legalAttachments;
    }


    const updateCompany = await this.companyRepository.updateOne({
      filter: {
        _id: companyId
      },
      update: {
        updateCompanyDto
      }
    })
        return updateCompany;
  }












    findAll() {
      return `This action returns all company`;
    }

    findOne(id: number) {
      return `This action returns a #${id} company`;
    }


    remove(id: number) {
      return `This action removes a #${id} company`;
    }
  }
