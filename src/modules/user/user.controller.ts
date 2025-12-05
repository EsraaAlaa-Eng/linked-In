import { Body, Controller, Delete, Get, Headers, MaxFileSizeValidator, Param, ParseFilePipe, Patch, Post, Query, Req, UploadedFile, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import * as common from "src/common";
import { Auth } from "src/common/decorators/auth.decorators";
import type { UserDocument } from "src/DB";
import { PreferredLanguageInterceptor } from "src/common/interceptors";
import { delay, Observable, of } from "rxjs";
import { FileInterceptor } from "@nestjs/platform-express";
import { cloudFileUpload, fileValidation } from "src/common/utils/multer";
import { GetAllResponse, IResponse, IUser, RoleEnum, StorageEnum, successResponse, User } from "src/common";
import { UserService } from "./user.services";
import { ResendConfirmEmailDto, ResetConfirmPasswordDto, UpdateUserDto, UserParamsDto } from "./dto/update.user.dto";
import { userResponse } from "./entity/user.entity";
import { GetAllDTo } from "./dto/find.user.dto";


@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('user')
export class UserController {
  authenticationService: any;

  constructor(
    private readonly userService: UserService
  ) { }


  @Auth([RoleEnum.admin, RoleEnum.super_admin, RoleEnum.user])
  @Patch(':userId/update')
  async update(
    @User() user: UserDocument,
    @Param() params: UserParamsDto,
    @Body() updateUserDto: UpdateUserDto,

  ): Promise<IResponse<userResponse>> {
    const updatedUser = await this.userService.update(user, params.userId, updateUserDto)
    return successResponse<userResponse>({ data: updatedUser })
  }




  @Auth([RoleEnum.admin, RoleEnum.super_admin, RoleEnum.user])
  @Get()
  async getLoginUser(
    @User() user: UserDocument,
  ): Promise<IResponse<userResponse>> {
    const userLogin = await this.userService.getLoginUser(user)
    return successResponse<userResponse>({ data: userLogin })
  }



  @Auth([RoleEnum.admin, RoleEnum.super_admin, RoleEnum.user])
  @Get('/profile/:userId')
  async getProfile(
    @Param() params: UserParamsDto,

  ): Promise<IResponse<GetAllResponse<IUser>>> {
    const result = await this.userService.getProfile(params.userId)
    return successResponse<GetAllResponse<IUser>>({ data: { result } })
  }


  @Auth([RoleEnum.user])
  @Patch('forget-password')
  async forgetPassword(
    @Body()

    body: ResendConfirmEmailDto
  ): Promise<IResponse> {

    await this.userService.forgetPassword(body);
    return successResponse()
  }

  @Auth([RoleEnum.user])
  @Patch('reset-confirm-password')
  async verifyConfirmPassword(
    @Body()
    body: ResetConfirmPasswordDto
  ): Promise<IResponse> {
    await this.userService.verifyConfirmPassword(body)
    return successResponse()

  }




  @UseInterceptors(PreferredLanguageInterceptor)
  @Auth([common.RoleEnum.admin, common.RoleEnum.user])
  @Get('profile')
  Profile(
    @Headers() header: any,
    @common.User() user: UserDocument
  ):
    Observable<any> {
    console.log({
      hang: header['accept-language'],
      user
    });

    return of([{ message: 'Done', user }]).pipe(delay(200))
  }



  @UseInterceptors(
    FileInterceptor(
      'profileImage',
      cloudFileUpload({
        storageApproach: StorageEnum.disk,
        validation: fileValidation.image,
        fileSize: 2,
      })))
  @Auth([RoleEnum.user])
  @Patch('profile-image')
  async ProfileImage( //name in format data
    @User() user: UserDocument,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
        fileIsRequired: true
      })
    )
    file: Express.Multer.File
  ): Promise<any> {
    const profile = await this.userService.ProfileImage(file, user)
    return successResponse<any>({ data: { profile } })
  }



  @UseInterceptors(
    FileInterceptor(
      'coverImage',
      cloudFileUpload({
        storageApproach: StorageEnum.disk,
        validation: fileValidation.image,
        fileSize: 2,
      })))
  @Auth([RoleEnum.user])
  @Patch('cover-image')
  async coverImage( //name in format data
    @User() user: UserDocument,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
        fileIsRequired: true
      })
    )
    file: Express.Multer.File
  ): Promise<any> {
    const profile = await this.userService.coverImage(file, user)
    return successResponse<any>({ data: { profile } })
  }



  @Auth([common.RoleEnum.admin, common.RoleEnum.user])
  @Delete(':userId')
  async freeze(
    @Param() params: UserParamsDto,
    // @User() user: UserDocument
  ) {

    const result = await this.userService.freeze(params.userId);
    return { message: 'User account has been frozen', result };
  }




}
