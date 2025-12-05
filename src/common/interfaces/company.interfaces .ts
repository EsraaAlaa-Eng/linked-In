import { Types } from "mongoose";
import { IUser } from "./user.interfaces";

export interface ICompany {
    _id?: Types.ObjectId,

    companyName: string;
    description: string;
    industry: string;
    address: string;
    numberOfEmployees: number;
    email: string;
    owner: Types.ObjectId;

    logo: {
        secure_url: string;
        public_id: string;
    };

    coverPic: {
        secure_url: string;
        public_id: string;
    };

    HRs?: Types.ObjectId[];

    legalAttachments: {
        secure_url: string;
        public_id: string;
    }[];

    approvedByAdmin: boolean;


    createdAt?: Date;
    updateAt?: Date;


    deletedAt?: Date;
    freezedAt?: Date;

    createdBy?: Types.ObjectId | IUser;
    updatedBy?: Types.ObjectId | IUser;




}


