import {resend} from '../lib/resend'
import verificationEmail from '../emails/verificationEmail'
import {ApiResponse} from '@/Types/ApiResponse'

export async function sendVerificationEmail(
    email:string,
    username:string,
    verifyCode:string
):Promise<ApiResponse>{
try{
    console.log('send verification email',email)
const {error} = await resend.emails.send({
  from: 'onboarding@resend.dev',
  to: email,
  subject: 'Mystry Message | Verify Email',
  react: verificationEmail({username:username,otp:verifyCode}),
});
console.log('send',error)
return {
        success:true,
        message:'Verification email sent'
    }
}
catch(error){
    console.log('Error sending verification email:', error);
    return {
        success:false,
        message:'Error sending verification email'
    }
}
}




