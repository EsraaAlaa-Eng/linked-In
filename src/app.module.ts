import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'path';
import { S3Service } from './common';
import { SharedAuthenticationModule } from './common/modules';
import { AuthenticationModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { CompanyModule } from './modules/company/company.module';


@Module({

  imports: [

    ConfigModule.forRoot({ envFilePath: resolve("./config/.env.development"), isGlobal: true }),
    MongooseModule.forRoot(process.env.DB_URL as string,

      {
        serverSelectionTimeoutMS: 30000,
      }),
    SharedAuthenticationModule,
    AuthenticationModule,
    ScheduleModule.forRoot(),
    UserModule,
    CompanyModule,
  ],
  controllers: [AppController],
  providers: [AppService, S3Service],
})

export class AppModule { }
