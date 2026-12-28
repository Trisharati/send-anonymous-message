import mongoose from "mongoose";

type ConnectionObject = {
    isConnected ?: number   //data type of isConnected is number and it is optional
}                           //if returns then number

const connection : ConnectionObject = {}

async function dbConnect() : Promise<void>{
// function returns a promise that resolves to void (any value can contain but we don't care about it)
if(connection.isConnected){
    console.log('Already connected to database')
    return
}
try{
    const db = await mongoose.connect(process.env.MONGODB_URI || '',{})
    console.log('Connected to database')
    console.log('ready state : ',db.connections[0].readyState)
    connection.isConnected = db.connections[0].readyState
}
catch(error){
    console.log('Error connecting to database',error)
    process.exit(1) //exit the process with error code 1
}
}
export default dbConnect