import {z} from 'zod';

// middleware factory for validating the request body

export const validateBody = (schema) => (req,res,next) =>{
    try {
        req.body = schema.parse(req.body); //validate and attach sanitized data
        console.log("sanitized body: ", req.body);
        next();
    } catch (error) {
        if(error instanceof z.ZodError){
            return res.status(400).json({
                message: 'Validation Failed',
                errors: error.errors.map((e)=>{
                    return {
                        path: e.path.join('.'),
                        message: e.message
                    }
                })
            })
        }

        next(error)
    }
};



//Schema for  the login endpoint

export const loginSchema = z.object({
    email: z.email('Invalid email format'),
    password: z.string().min(1, 'password is required')
})