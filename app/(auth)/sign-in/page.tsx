"use client";
import React, { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useDebounceCallback } from "usehooks-ts";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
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
import { signInSchema } from "@/schemas/signInSchema";


function Signin() {
  const [username, setUsername] = useState("");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const debounced = useDebounceCallback(setUsername, 300);

  
  const router = useRouter();
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { identifier: "", password: "" },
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
      
    }
  }, [username]);

const onSubmit = async (data:z.infer<typeof signInSchema>)=>{
  setIsSubmitting(true);
  try{
    const result =  await signIn('credentials',{
        redirect:false,
        identifier:data.identifier,
        password:data.password
    })
    console.log('result')
    if(result?.error){
        if(result.error == 'CredentialsSignin'){
            toast.add({
            type:'error',
            title:'Error',
            description:'Wrong credentials'
        })
      }
        else{
            toast.add({
            type:'error',
            title:'Error',
            description:result.error
        })
        }
        }     
    if(result?.url)   {
            router.replace('/dashboard')
            console.log('data',data)
        } 
  }
  catch(error){
    console.log('error',error)
  }
  finally {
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
              Sign in to get started.
            </p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                
                <FormField
                  control={form.control}
                  name="identifier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email/Username</FormLabel>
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
                  {isSubmitting ? <><Loader2 className="animate-spin mr-2 h-4 w-4" />Signing in...</> : 'Sign in'}
                </Button>
              </form>
            </Form>            
              <p className="text-sm text-muted-foreground">
                Need a signup ?{' '}
                <Link href="/sign-up" className="underline underline-offset-4 hover:text-primary">
                  Sign up
                </Link>
              </p>
            </div>
        </div>
      </div>      
    </>
  );
}

export default Signin;
