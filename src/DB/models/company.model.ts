import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { generateHash, ICompany, IUser } from "src/common";
import { GenderEnum, languageEnum, ProviderEnum, RoleEnum } from "src/common/enums";
import { OtpDocument } from "./otp.model";
import { string } from "zod";

//new Schema ({property },{optional})
@Schema({ strictQuery: true, timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

export class Company implements ICompany {

    @Prop({ type: String, required: true, unique: true })
    companyName: string;

    @Prop({ type: String })
    address: string;

    @Prop({ type: [Types.ObjectId] })
    HRs: Types.ObjectId[];

    @Prop({ type: String })
    description: string;

    @Prop({ type: String })
    industry: string;

    @Prop({ type: Boolean })
    approvedByAdmin: boolean;

    @Prop({ type: String, required: true, unique: true })
    email: string;

    @Prop({ type: [{ secure_url: String, public_id: String }] })
    legalAttachments: { secure_url: string; public_id: string; }[];

    @Prop({ type: { secure_url: String, public_id: String } })
    logo: { secure_url: string; public_id: string; };

    @Prop({ type: { secure_url: String, public_id: String } })
    coverPic: { secure_url: string; public_id: string; };

    @Prop({ type: Number })
    numberOfEmployees: number;


    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    owner: Types.ObjectId;


}

//mongoose schema
const companySchema = SchemaFactory.createForClass(Company);
export type CompanyDocument = HydratedDocument<Company>


export const CompanyModel = MongooseModule.forFeature([
    { name: Company.name, schema: companySchema }
]);

