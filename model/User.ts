import mongoose, {Schema, Document} from "mongoose";



export interface Message extends Document{
    content:String,
    createdAt:Date
}
const MessageSchema:Schema<Message> = new Schema({
    content:{
        type:String,
        required:true
    },
    createdAt:{
        type:Date,
        required:true,
        default:Date.now
    }
})

export interface User extends Document{
    username:string,
    email:string,
    password:string,
    verifyCode:string,
    verifyCodeExpiry:Date,
    isVerified:boolean,
    isAcceptingMessage:boolean,
    messages:Message[]
}
const UserSchema:Schema<User> = new Schema({
    username:{
        type:String,
        required:[true,'Username is required'],
        trim:true,
        unique:true
    },
    email:{
        type:String,
        required:[true,'Email is required'],
        trim:true,
        unique:true,
        regex:[/.+\@.+\..+/,'Please use a valid email address']
    },
    password:{
        type:String,
        required:[true,'Password is required'],
        trim:true,
        unique:true
    },
    verifyCode:{
        type:String,
        required:true
    },
    verifyCodeExpiry:{
        type:Date,
        required:true
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    isAcceptingMessage:{
        type:Boolean,
        default:true
    },
    messages:[MessageSchema]
})
export const UserModel = (mongoose.models.User as mongoose.Model<User>) 
|| mongoose.model<User>('User',UserSchema)  
// mongoose.models.User is used to check if the model already exists in 
// the mongoose models cache. If it does, it uses that model instead of 
// creating a new one. This is useful in serverless environments where the 
// code may be executed multiple times, and you want to avoid redefining the
//  model. Second part of the code creates a new model if it doesn't
//  exist in the cache.

export default UserModel