import joi from "joi";
import { generalRule } from "../../utils/generalRule.js";



export const signUpSchema = {
  body: joi
    .object({
      fname: joi.string().required(),
      lname: joi.string().required(),
      email: generalRule.email.required(),
      password: generalRule.password.required(),
    //   confirmPassword: joi.string().valid(joi.ref("password")).required(),
      age: joi.number().required(),
      phone: joi.string().required(),
      gender: joi.string().valid("male" , "female").required(),
    })
    .required().messages({
      "any.required": "body is empty"
    }),
    

   
// for fieldsmethod
files : 
joi.object({
  attachment: joi.array().items(generalRule.files.required()).messages({
      "any.required": "file is required"
    }),
  attachments: joi.array().items(generalRule.files.required()).messages({
      "any.required": "file is required"
    })
})


}

export const confirmEmailSchema = {
  body: joi
    .object({ 
      email: generalRule.email.required(),
      otp: joi.string().pattern(/^[0-9]{6}$/).required()
    })
    }
export const resendOtpSchema = {
  body: joi
    .object({ 
      email: generalRule.email.required()
    })
    }

   export const forgetPasswordSchema = {
  body: joi
    .object({ 
      email: generalRule.email.required()
    })
    } 

    
       export const resetPasswordSchema = {
  body: joi
    .object({ 
      email: generalRule.email.required(),
      code: joi.string().pattern(/^[0-9]{6}$/).required(),
      password: generalRule.password.required()
    })
    } 

    export const signInSchema = {
  body: joi
    .object({ 
      email: generalRule.email.required(),
      password: generalRule.password.required(),
    })
    }
    
export const refreshTokenSchema = {
  headers: joi
    .object({ authorization: joi.string().required() })
    .unknown(true)
    .required(),
};

export const logOutSchema = {
  query: joi.object({ flag: joi.string().valid("all") }),
};

export const sharedProfileSchema = {
  params: joi
    .object({ 
      id: generalRule.id.required(),
    
    }).required()
    }

export const updateProfileSchema = {
  body: joi
    .object({
      fname: joi.string().min(3).max(20),
      lname: joi.string().min(3).max(20),
      username: joi.string().pattern(/^[a-zA-Z0-9_.]{3,30}$/).messages({
        "string.pattern.base":
          "username must be 3-30 chars: letters, numbers, _ or .",
      }),
      bio: joi.string().max(200).allow(""),
      age: joi.number().min(13).max(100),
      phone: joi.string(),
      gender: joi.string().valid("male", "female"),
    })
    .required(),
};

export const userIdSchema = {
  params: joi.object({ id: generalRule.id.required() }).required(),
};

export const privacySchema = {
  body: joi.object({ isPrivate: joi.boolean().required() }).required(),
};

export const searchSchema = {
  query: joi
    .object({
      q: joi.string().trim().min(1).max(50).required(),
      page: joi.number().integer().min(1).default(1),
      limit: joi.number().integer().min(1).max(50).default(10),
    })
    .required(),
};

export const suggestionsSchema = {
  query: joi.object({
    limit: joi.number().integer().min(1).max(30).default(10),
  }),
};