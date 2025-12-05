import { Injectable } from "@nestjs/common";
import { DatabaseRepository } from "./database.repository";
import {  CompanyDocument as TDocument, Company } from "../models";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

@Injectable()
export class CompanyRepository extends DatabaseRepository<Company> {


    constructor(@InjectModel(Company.name) protected readonly model: Model<TDocument>) {
        super(model)
    }
}