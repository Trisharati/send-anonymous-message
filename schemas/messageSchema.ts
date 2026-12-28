import {z} from 'zod'

export const MessageSchema = z.object({
    content : z
    .string()
    .min(5,{message:'Content must be at least 5 character long'})
    .max(100,{message:'Content must be at most 100 characters long'})
})