"use client"
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import messages from '@/Data/messages.json'
export default function Home() {
  return (
    <div
      className="flex flex-col flex-1 items-center justify-center  font-sans dark:bg-black"
    >
      <main className="flex flex-col flex-1 w-full max-w-3xl items-center justify-between py-32 bg-white dark:bg-black sm:items-start">
        <div className="flex flex-row space-x-20">
          <Image
            className="dark:invert "
            src="/message.png"
            alt="Next.js logo"
            width={70}
            height={100}
            priority
          />
          <div className="flex items-center justify-center bg-black h-20 w-150 rounded-md">
            <p className="text-lg font-medium text-white">
              Dive into the world of anonymous messaging
            </p>
          </div>
        </div>        
          <Carousel className="mt-5 p-5 w-full"
        plugins={[Autoplay({delay:2000,stopOnInteraction:true})]}
        >          
          <CarouselContent>
            {messages.map((item,index)=>(
              <CarouselItem key={index} className="basis-full md:basis-1/2 lg:basis-1/3">
                <div className="p-1">
                  <Card className="h-40 w-auto">
                    <CardHeader>
                      <h3 className="text-lg font-semibold">{item.title}</h3>
                      <p className="mt-5">{item.content}</p>
                      </CardHeader>                    
                  </Card>
                </div>
              </CarouselItem>
            ))}                        
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>          
      </main>
    </div>
  );
}
