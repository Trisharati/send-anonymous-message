import dbConnect from "@/lib/dbConnect";
import {UserModel} from "@/model/User";

import bcrypt from 'bcryptjs'
import {sendVerificationEmail} from '@/helper/sendVerificationEmail'

export async function POST(request:Request){
    await dbConnect()
    try{
        const {username,email,password} = await request.json()
        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString() // generate a 6-digit code
        const hashedPassword = await bcrypt.hash(password,10)   
        const expiryDate = new Date()
        expiryDate.setHours(expiryDate.getHours() + 1) // 1 hour from now  
        
        const existingVerifiedUser = await UserModel.findOne({
            username,isVerified:true
        })
        if(existingVerifiedUser){
            return Response.json({
                success:false,message:'Username is already taken'},
                {status:400})
        }
        const existingUserByEmail = await UserModel.findOne({email})
        if(existingUserByEmail){
            if(existingUserByEmail?.isVerified){
                return Response.json({
                    success:false,message:'Email is already registered and verified'},
                    {status:400})
                }
            else{
                existingUserByEmail.password = hashedPassword
                existingUserByEmail.verifyCode = verifyCode
                existingUserByEmail.verifyCodeExpiry = expiryDate
                await existingUserByEmail.save()
            }
        }
        else{
            //first time registration, create a new user                               
            await new UserModel({
                    username,
                    email,
                    password: hashedPassword,
                    verifyCode,
                    verifyCodeExpiry: expiryDate,
                    isVerified: false,
                    isAcceptingMessage:true,
                    messages:[]
            }).save()
        }
    
        //send verification email
        const emailResponse = await sendVerificationEmail(email,username,verifyCode)
        if(!emailResponse.success){
            return Response.json({
                success:false,message:emailResponse.message}, {status:500})
        }

            return Response.json({
                success:true,message:'Verification email sent'}, {status:201
            })
        
        }
    catch(error){
        console.error('Error in signup route:', error);
        return Response.json({success:false,message:'Registration error'}, {status:500})
    }
}