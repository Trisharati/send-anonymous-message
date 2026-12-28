import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { username, verifyCode } = await request.json();
    const decodedUsername = decodeURIComponent(username);
    const user = await UserModel.findOne({ username: decodedUsername });
    if (!user) {
      return Response.json(
        {
          success: false,
          message: "User not found",
        },
        {
          status: 500,
        },
      );
    }
    console.log('user.verifycode',user.verifyCode)
    console.log('verifycode',verifyCode)
    console.log('username',username)
    const isCodeValid = user.verifyCode === verifyCode    
    const isCodeLive = new Date(user.verifyCodeExpiry) > new Date()
    if(isCodeLive && isCodeValid){
        user.isVerified = true
        await user.save()
          return Response.json({
            success:true,
            message:'User verified successfully'
        },
    {
        status:200
    })
    }
    else if(!isCodeLive){
          return Response.json({
            success:false,
            message:'Code expired, please sign up again'
        },
    {
        status:500
    })
    }
    else if(!isCodeValid){
          return Response.json({
            success:false,
            message:'Incorrect code entered'
        },
    {
        status:400
    })
    }
  } catch (error) {
    console.error("Error verifying user");
    return Response.json(
      {
        success: false,
        message: "Error verifying user",
      },
      {
        status: 500,
      },
    );
  }
}
