import {Message} from '@/model/User'
export interface ApiResponse{
    success:boolean
    message:string
    isAcceptingMessage?:boolean
    messageContent?:Array<Message>
}
// This interface defines the structure of the API response 
// that will be sent back to the client. It includes a success flag, 
// a message string, and optional properties for isAcceptingMessage and 
// messageContent.