"use client";
import React,{Suspense, useState} from 'react'
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { verifySchema } from '@/schemas/verifySchema';
import axios, { AxiosError } from 'axios';
import { toast } from "@/components/ui/toast"
import { ApiResponse } from '@/Types/ApiResponse';
import { Button } from '@/components/ui/button';
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/form';  
import { Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';


function VerifyCodeForm() {
    const router = useRouter();
const params = useParams();
const [isSubmitting, setIsSubmitting] = useState(false);
    const form = useForm<z.infer<typeof verifySchema>>({
        resolver: zodResolver(verifySchema)        
      });
      const onSubmit = async(data:z.infer<typeof verifySchema>)=>{
        try {
            setIsSubmitting(true)
            const result = await axios.post(`/api/verify-code/`,
                {username:params.username,verifyCode:data.code})
                toast.add({
                    type:'success',
                    title:'Account status',
                    description:'Account verified successfully'
                })
                router.replace('/sign-in')
        } catch (error) {
            let axiosError = error as AxiosError <ApiResponse>
            let errorMessage = axiosError.response?.data.message || 
            'An error occurred'
            toast.add({
                  type:"error",
                  title:'Verification failed',
                  description:errorMessage,      
                }) 
        }
        finally{
            setIsSubmitting(false)
        }
      }
  return (
    <div className='flex justify-center items-center min-h-screen bg-gray-10'>
    <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
            <div className="text-center">
                <h1 className="text-2xl font-bold mb-4 tracking-tight lg:text-2xl">
            Verify Your Account</h1>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field}) => (
                    <FormItem>
                      <FormLabel>Enter verification code</FormLabel>
                      <FormControl className='flex flex-row'>                        
                        <Input
                        {...field} 
                        placeholder="Enter your verification code"                         
                         onChange={(e)=>{field.onChange(e)}}/>                                                                                          
                      </FormControl>                      
                      <FormMessage/>
                    </FormItem>
                  )}
                />                
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="animate-spin mr-2 h-4 w-4" />Verifying...</> : 'Submit'}
                </Button>
              </form>
            </Form>
            
            </div>
        </div>
        </div>
)
}

export default function VerifyCode(){
  return(
  <Suspense fallback={null}>
<VerifyCodeForm/>
</Suspense>
  )
}

