import { ConflictException, Injectable } from '@nestjs/common';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CompanyDocument, CompanyRepository, UserDocument } from 'src/DB';
import { FolderEnum, S3Service } from 'src/common';

@Injectable()
export class CompanyService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly s3Service: S3Service,
  ) { }
  async createCompany
    (
      createCompanyDto: CreateCompanyDto,
      file: Express.Multer.File,
      user:UserDocument,


    ): Promise<CompanyDocument> {
    const [companyName, email] = [createCompanyDto.companyName, createCompanyDto.email];

    const checkDuplicate = await this.companyRepository.findOne({
      filter: {
        companyName,
        email,
        paranoid: false
      }
    })

    if (checkDuplicate) {
      throw new ConflictException("Duplicated company name")
    }

    const image = await this.s3Service.uploadFile({ file, path: FolderEnum.logo });
    const [company] = await this.companyRepository.create({
      data: [
        {
          ...createCompanyDto,
          logo: {
            secure_url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${image}`,
            public_id: `${process.env.APPLICATION_NAME}/${FolderEnum.logo}/${image.split('/').pop()}`
          },

          // createdBy: user._id
        }]

    })
    if (!company) {
      await this.s3Service.deleteFile({ Key: image })
      throw new ConflictException("Fail to create company")
    }

    return company;
  }


















  findAll() {
    return `This action returns all company`;
  }

  findOne(id: number) {
    return `This action returns a #${id} company`;
  }

  update(id: number, updateCompanyDto: UpdateCompanyDto) {
    return `This action updates a #${id} company`;
  }

  remove(id: number) {
    return `This action removes a #${id} company`;
  }
}
