import { Module } from "@nestjs/common";
import { otpModel } from "src/DB/models";
import { AuthenticationService } from "./auth.services";
import { AuthenticationController } from "./auth.controller";
import { OtpRepository} from "src/DB";
import { SecurityService } from "src/common/service/security.service";
import { SharedAuthenticationModule } from "src/common/modules/auth.module";
import { MongooseModule } from "@nestjs/mongoose";


@Module({
    imports: [SharedAuthenticationModule, otpModel],
    providers: [
        AuthenticationService,
        OtpRepository,
        SecurityService,

    ], //services ,factors,
    controllers: [AuthenticationController],
    exports: [ MongooseModule],
})
export class AuthenticationModule { }