import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Types } from "mongoose";
import { createNumericalOtp, emailEvent, generateEncryptedPhone, generateHash, OtpEnum, ProviderEnum, S3Service, SecurityService, StorageEnum } from "src/common";
import { Lean, OtpRepository, UserDocument, UserRepository } from "src/DB";
import { ResendConfirmEmailDto, ResetConfirmPasswordDto, UpdateUserDto } from "./dto/update.user.dto";
import { userResponse } from "./entity/user.entity";
import { CreateUserDto } from "./dto/create.user.dto";
import { GetAllDTo } from "./dto/find.user.dto";

@Injectable()
export class UserService {

    constructor(
        private readonly userRepository: UserRepository,
        private readonly s3Service: S3Service,
        private readonly otpRepository: OtpRepository,
        private readonly securityService: SecurityService,

    ) { }

    async update(
        user: UserDocument,
        userId: Types.ObjectId,
        updateUserDto: UpdateUserDto

    ): Promise<userResponse> {

        const findUser = await this.userRepository.findOne({
            filter: {
                _id: userId
            }
        })
        if (!findUser) {
            throw new NotFoundException("User not found")
        }

        if (updateUserDto.phoneNumber) {
            const { iv, encryptedData } = await generateEncryptedPhone(updateUserDto.phoneNumber);
            updateUserDto.phoneNumber = JSON.stringify({ iv, encryptedData });

        }


        const updatedUser = await this.userRepository.findOneAndUpdate({
            filter: {
                _id: userId
            },
            update: updateUserDto
        })

        if (!updatedUser) {
            throw new NotFoundException("User not found")
        }

        return updatedUser as unknown as userResponse;
    }



    async getLoginUser(
        user: UserDocument,


    ): Promise<userResponse> {


        const findUser = await this.userRepository.findOne({
            filter: {
                _id: user._id
            }
        })
        if (!findUser) {
            throw new NotFoundException("User not found")
        }



        console.log(findUser);
        return findUser as unknown as userResponse;
    }




    async getProfile(
        userId: Types.ObjectId

    ): Promise<any> {

        const user = await this.userRepository.findOne({
            filter: {
                _id: userId,
            }

        })
        if (!user) {
            throw new NotFoundException("User not found")
        }

        return ({
            firstName: user.firstName,
            lastName: user.lastName,
            phoneNumber: user.phoneNumber,
            profilePicture: user.profilePicture,
            coverPicture: user.coverPicture
        })





    }



    async forgetPassword(data: ResendConfirmEmailDto) {
        const { email } = data;

        console.log({ data, email });

        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM,
                confirmedAt: { $exists: true }
            }
        });


        if (!user) {
            throw new BadRequestException("invalid account due to one of the following reason")
        }

        await this.otpRepository.deleteOne({
            filter: {
                createdBy: user._id,
                type: OtpEnum.ResetPassword
            }
        })


        const code = createNumericalOtp();
        await this.otpRepository.create({
            data: [
                {
                    code,
                    expiredAt: new Date(Date.now() + 2 * 60 * 1000),//2min
                    createdBy: user._id,
                    type: OtpEnum.ResetPassword,
                }
            ]
        })

        emailEvent.emit(OtpEnum.ResetPassword, { to: email, code });




        return `done`


    }



    async verifyConfirmPassword(data: ResetConfirmPasswordDto) {
        const { email, newPassword, code } = data;

        // if (!code) throw new BadRequestException("Code is required");

        const user = await this.userRepository.findOne({
            filter: {
                email,
                confirmedAt: { $exists: true },
            },
            options: {
                populate: [{ path: "otp", match: { type: OtpEnum.ResetPassword, expiredAt: { $gt: new Date() } } }]
            }
        });

        // console.log("user:", user);

        if (!user) {
            throw new NotFoundException("Invalid account due to one of the following reasons");
        }

        const userOtp = user.otp?.[0];
        if (!userOtp) {
            throw new BadRequestException("Enter your code first");
        }

        if (userOtp.expiredAt < new Date()) {
            throw new BadRequestException("OTP expired");
        }

        if (!newPassword) {
            throw new BadRequestException("New password is required");
        }

        if (!(await this.securityService.compareHash(code, userOtp.code))) {
            throw new ConflictException(`Invalid OTP code`)
        }


        const result = await this.userRepository.updateOne({
            filter: { email },
            update: {
                password: await this.securityService.generateHash(newPassword),
                changeCredentialsTime: new Date(),
            }
        });

        if (!result.matchedCount) {
            throw new BadRequestException("Failed to reset account password");
        }

        return "done";
    }



    async ProfileImage(
        file: Express.Multer.File,
        user: UserDocument
    ): Promise<UserDocument> {

        user.profilePicture = await this.s3Service.uploadFile({
            file,
            storageApproach: StorageEnum.disk,
            path: `user/${user._id.toString()}`
        })
        await user.save()

        return user;

    }


    async coverImage(
        file: Express.Multer.File,
        user: UserDocument
    ): Promise<UserDocument> {

        user.coverPicture = await this.s3Service.uploadFile({
            file,
            storageApproach: StorageEnum.disk,
            path: `user/${user._id.toString()}`
        })
        await user.save()

        return user;

    }

    async freeze(userId: Types.ObjectId) {
        // جيب اليوزر
        const user = await this.userRepository.findOne({
            filter: { _id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const updatedUser = await this.userRepository.findOneAndUpdate({
            filter: { _id: userId },
            update: { freezeAt: new Date() },
            options: { new: true }, 
        });

        return { message: 'User account has been frozen', user: updatedUser };
    }

}

