import {type NextFunction,type Request, type Response } from 'express';
import { AppError } from '../../common/utils/globalErrorHandling.js';
import userModel, { IUser } from '../../DB/models/user.model.js';

class AuthService {
  private readonly _userModel = userModel;

  constructor() {}

  signUp = async (req: Request, res: Response, next: NextFunction) => {
    let { email, fname, lname, password, gender, phone }: IUser = req.body;

    const emailExist = await this._userModel.findOne({ email });
    if (emailExist) throw new AppError('email already exist', 409);
    const user = await this._userModel.create({
      email,
      fname,
      lname,
      password,
      gender,
      phone,
    })

    res.status(200).json({ message: 'done', user });
  }
}

export default new AuthService();