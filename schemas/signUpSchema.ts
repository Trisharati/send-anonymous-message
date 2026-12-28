import {z} from 'zod'

export const usernameValidation = z.
string()
.min(3,{message:'Username must be at least 3 characters long'})
.max(20,{message:'Username must be at most 20 characters long'})
.regex(/^[a-zA-Z0-9_]+$/,{message:'Username can only contain letters, numbers, and underscores'})

export const emailValidation = z.string().email({message:'Invalid email address'})

export const passwordValidation = z.string()
.min(6,{message:'Password must be at least 6 characters long'})
.max(10,{message:'Password must be at most 10 characters long'})
.regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,{message:'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'})

export const signUpSchema = z.object({
    username:usernameValidation,
    email:emailValidation,
    password:passwordValidation
})