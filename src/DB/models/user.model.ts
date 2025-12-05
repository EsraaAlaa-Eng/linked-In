import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { decryptEncryptedPhone, decryptEncryptedPhoneSync, generateHash, IUser } from "src/common";
import { GenderEnum, languageEnum, ProviderEnum, RoleEnum } from "src/common/enums";
import { OtpDocument } from "./otp.model";
import { transform } from "zod";

//new Schema ({property },{optional})
@Schema({ strictQuery: true, timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

export class User implements IUser {

    //property
    @Prop({
        type: String,
        required: true,
        minLength: 2,
        maxLength: 25,
        trim: true
    })
    firstName: string;

    @Prop({
        type: String,
        required: true,
        minLength: 2,
        maxLength: 25,
        trim: true
    })
    lastName: string;

    @Prop({
        type: String,
        required: true,
        unique: true,
    })
    email: string;

    @Prop({
        type: Date,
        required: true,

    })
    DOB: Date;

    @Prop({
        type: String,
        required: true,
        match: /^\+?[1-9]\d{9,14}$/
    })
    phoneNumber: string;


    @Prop({
        type: String,
        required: function (this: User) {
            return this.provider === ProviderEnum.GOOGLE ? false : true
        }
    })
    password: string;


    @Prop({
        type: String,
        enum: ProviderEnum,
        default: ProviderEnum.SYSTEM,

    })
    provider: ProviderEnum

    @Prop({
        type: String,
        enum: RoleEnum,
        default: RoleEnum.user,

    })
    role: RoleEnum


    @Prop({
        type: String,
        enum: GenderEnum,
        default: GenderEnum.female
    })
    gender: GenderEnum;


    @Prop({
        type: Date,
        required: false,
    })
    changeCredentialsTime: Date;


    @Prop({ type: Date })
    confirmedAt: Date;


    @Prop({ type: Date })
    expiredAt: Date;


    @Virtual({
        get: function (this: User) {
            return this.firstName + ' ' + this.lastName;
        },
        set: function (value: string) {
            const [firstName, lastName] = value.split(' ') || [];

            this.firstName = firstName;
            this.lastName = lastName;
            // this.set()

        }

    })
    username: string;

    // @Virtual()
    otp: OtpDocument[];


    @Prop({
        type: String,
        enum: languageEnum,
        default: languageEnum.EN
    })
    PreferredLanguage: languageEnum;


    @Prop({ type: String })
    profilePicture: string

    @Prop({ type: String })
    coverPicture?: string;



}

//mongoose schema
const userSchema = SchemaFactory.createForClass(User);
export type UserDocument = HydratedDocument<User>


//list for all  the otp with user => for when do find it back user with his otp
userSchema.virtual('otp', {
    localField: "_id",
    foreignField: "createdBy",
    ref: "Otp",
})

//Hooks
userSchema.pre('save', async function (next) {

    if (this.isModified('password')) {
        this.password = await generateHash(this.password)
    }
    next()
})



// hash on phone number before save to db

// userSchema.post(["findOne","findOne"], function (doc) {

//     if (!doc?.phoneNumber) return;
//     try {
//         const phoneObj = JSON.parse(doc.phoneNumber);
//         doc.phoneNumber = decryptEncryptedPhoneSync(
//             phoneObj.iv,
//             phoneObj.encryptedData
//         );
//     } catch (err) {
//         console.log("decrypt error:", err);
//     }
// });

userSchema.post(["findOne", "findOne"], function (doc) {
    if (!doc?.phoneNumber) return;

    if (typeof doc.phoneNumber === 'string' && !doc.phoneNumber.includes('{')) return;

    try {
        const phoneObj = JSON.parse(doc.phoneNumber);
        if (phoneObj?.iv && phoneObj?.encryptedData) {
            doc.phoneNumber = decryptEncryptedPhoneSync(
                phoneObj.iv,
                phoneObj.encryptedData
            );
        }
    } catch (err) {
        console.log("decrypt error:", err);
    }
});






export const UserModel = MongooseModule.forFeature([
    { name: User.name, schema: userSchema }
]);

