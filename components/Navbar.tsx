'use client'
import React from 'react'
import Link from 'next/link'
import {useSession, signOut as nextAuthSignOut} from 'next-auth/react'
import { User } from 'next-auth'
import {Button} from '@/components/ui/button'
import { AxiosError } from 'axios'
import { ApiResponse } from '@/Types/ApiResponse'
import { toast } from "@/components/ui/toast"

function Navbar() {
    const {data:session} = useSession() //data is of type session that we defined in options.ts
    const user:User = session?.user as User //user's information is stored in session.
    //we could use data.user but according to docs its session.user.
    const handleSignOut=async()=>{
      try {
        await nextAuthSignOut({
  redirect: true,           // Redirect after sign out
  callbackUrl: '/'  // Where to redirect to
})
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>
      toast.add({
        type:'danger',
        title:"Error",
        description:axiosError.response?.data.message || "An error occurred while signing out",
      })
      }
    }
  return (
    <nav className='p-4 md:p-6 bg-blue-800 text-white shadow-md'>
    <div className='container margin-auto flex flex-col md:flex-row justify-between items-center space-x-4'>
        <a href="#" className='text-xl font-bold mb-4 md:mb-0'>Mystry Message</a>
        {session ? <><span className="mr-4">Welcome, {user?.username || user?.email}</span>
        <Button onClick={() => handleSignOut()} className="w-full md:w-auto">Signout</Button></> : 
        <Button><Link href="/sign-in">Please sign in </Link></Button>}

    </div>
    </nav>
  )
}

export default Navbar