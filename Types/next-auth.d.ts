import 'next-auth'
import { DefaultSession } from 'next-auth'

//modifying already declared module
//we can modify only defined interfaces inside the module
declare module 'next-auth'{
    interface User{
        _id?:string    //optional fields
        isVerified?:boolean
        isAcceptingMessage?:boolean
        username?:string
    }
    interface Session{
        user:{
            _id?:string,            
            isVerified?:boolean
            isAcceptingMessage?:boolean
            username?:string
        } & DefaultSession['user']  //it preserves the default properties 
        //such as name, email and image.
    }
}
//another way of declaring interface
declare module 'next-auth/jwt'{
    interface JWT{
        _id?:string    //optional fields
        isVerified?:boolean
        isAcceptingMessage?:boolean
        username?:string
    }
}