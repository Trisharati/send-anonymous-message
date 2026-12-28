"use client";
import React, { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useDebounceCallback } from "usehooks-ts";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { signUpSchema } from "@/schemas/signUpSchema";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/Types/ApiResponse";
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/form';  
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "@/components/ui/toast"


function Signup() {
  const [username, setUsername] = useState("");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const debounced = useDebounceCallback(setUsername, 300);

  
  const router = useRouter();
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { username: "", email: "", password: "" },
  });
  useEffect(() => {
    if (username) {
      setIsCheckingUsername(true);
      setMessage("");
      async function checkUsernameUnique() {
        try {
          const response = await axios.get(
            `/api/check-unique-username?username=${username}`,
          );
          setMessage(response.data.message);
        } catch (error) {
          const axiosError = error as AxiosError<ApiResponse>;
          const errorMessage = await axiosError.response?.data.message
          console.log('axiosError', axiosError.response?.data.message)
            setMessage(
            errorMessage ||
              "An error occurred while checking username uniqueness.",
          );       
        } finally {
          setIsCheckingUsername(false);
        }
      }
      checkUsernameUnique();
    }
  }, [username]);

const onSubmit = async (data:z.infer<typeof signUpSchema>)=>{
  setIsSubmitting(true);
  try{
    const response = await axios.post<ApiResponse>('/api/sign-up',data)
    toast.add({
      type:"success",
      title:'Success',
      description:response.data.message,
    })
    router.replace(`/verify-code/${username}`)    
  } catch (error) {
    const axiosError = error as AxiosError<ApiResponse>;
    let errorMessage = axiosError.response?.data.message || "An error occurred while signing up.";    
    console.log('errormessage',errorMessage)
    toast.add({
      type:"error",
      title:'Sign up failed',
      description:errorMessage,      
    })    
  } finally {
    setIsSubmitting(false);
  }
}

  return (
    <>
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 tracking-tight lg:text-2xl">
            Join Mystry Message</h1>
            <p className="mb-6">
              Create your account to get started.
            </p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field}) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl className='flex flex-row'>
                        <>
                        <Input 
                        {...field} 
                        placeholder="Enter your username"                         
                         onChange={(e)=>{field.onChange(e); debounced(e.target.value)}}/>                        
                        {isCheckingUsername && <Loader2 className="animate-spin h-4 w-4 ml-2" />}
                        {message && <p className={`text-sm text-muted-foreground mt-1 flex
                      ${message === "username is unique"?'text-green-500' : 'text-red-500'}`}>*{message}</p>}
                      </>
                      </FormControl>
                      {/* <FormDescription>
                        This is your public display name.
                      </FormDescription> */}
                      <FormMessage/>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your email" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Enter your password" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="animate-spin mr-2 h-4 w-4" />Signing up...</> : 'Signup'}
                </Button>
              </form>
            </Form>            
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/sign-in" className="underline underline-offset-4 hover:text-primary">
                  Sign in
                </Link>
              </p>
            </div>
        </div>
      </div>      
    </>
  );
}

export default Signup;
