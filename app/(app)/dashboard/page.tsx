"use client";
import { Message } from "@/model/User";
import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/toast";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { acceptMessageSchema } from "@/schemas/acceptMessageSchema";
import { useCallback } from "react";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/Types/ApiResponse";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Loader2, RefreshCcw, Trash2 } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Dashboard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const [messageStatus, setMessageStatus] = useState(true);
  const { data: session } = useSession();
  const username = session?.user?.username;  
  const form = useForm({
    resolver: zodResolver(acceptMessageSchema),
  });

  const { register, watch, setValue } = form;

  const acceptMessages = watch("acceptMessages");

  const fetchAcceptMessages = useCallback(async () => {
    setIsSwitchLoading(true);

    try {
      const res = await axios.get("/api/accept-messages", {
        withCredentials: true,
      });
      setMessageStatus(res.data.isAcceptingMessages);
      setValue("acceptMessages", messageStatus);
    } catch (error) {
      console.error("Error fetching accept messages:", error);
      const axiosError = error as AxiosError<ApiResponse>;
      toast.add({
        type: "danger",
        title: "Error",
        description:
          axiosError.response?.data.message ||
          "An error occurred while fetching accept messages",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  const fetchMessages = useCallback(
    async (refresh: boolean = false) => {
      setLoading(true);
      try {
        const res = await axios.get("/api/get-messages");
        console.log("dashboard get messages", res);
        setMessages(res.data?.message || []);
        if (refresh) {
          toast.add({
            title: "Refreshed messages",
            description: "Showing latest messages",
          });
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
        const axiosError = error as AxiosError<ApiResponse>;
        toast.add({
          type: "danger",
          title: "Error",
          description:
            axiosError.response?.data.message ||
            "An error occurred while fetching messages",
        });
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setMessages],
  );

  useEffect(() => {
    if (!session || !session.user) {
      console.log("session dashboard", session?.user);
      return;
    }
    fetchAcceptMessages();
    fetchMessages();
  }, [session, setValue, fetchAcceptMessages, fetchMessages]);

const [origin, setOrigin] = useState("");
useEffect(() => {
  setOrigin(window.location.origin);
}, []);
const profileUrl = `${origin}/u/${username}`;

  const handleSwitchChange = async () => {
    try {
      const res = await axios.post(
        "/api/accept-messages",
        { acceptMessages: !acceptMessages },
        { withCredentials: true },
      );
      toast.add({
        type: "success",
        description: res?.data.message || "Message acceptance updated",
      });
    } catch (error) {
      console.error("Error updating accept messages:", error);
      const axiosError = error as AxiosError<ApiResponse>;
      toast.add({
        type: "danger",
        title: "Error",
        description:
          axiosError.response?.data.message ||
          "An error occurred while updating message acceptance",
      });
    }
  };
  if (!session || !session.user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h3>Please log in</h3>
      </div>
    );
  }
  const handleDeleteMessage = async (messageId: string) => {
    try {
      if (!window.confirm("Delete this message?")) return;
      const res = await axios.delete(`/api/delete-message/${messageId}`);
      toast.add({
        type: "success",
        description: res?.data.message || "Message deleted",
      });
      setMessages((prevMessages) =>
        prevMessages.filter((message) => String(message._id) !== messageId),
      );
    } catch (error) {
      console.error("Error deleting message:", error);
      const axiosError = error as AxiosError<ApiResponse>;
      toast.add({
        type: "danger",
        title: "Error",
        description:
          axiosError.response?.data.message ||
          "An error occurred while deleting the message",
      });
    }
  };
  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    toast.add({
      type: "success",
      title: "URL Copied!",
      description: "Profile URL has been copied to clipboard.",
    });
  };
  return (
    <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white rounded w-full max-w-6xl">
      <h1 className="text-4xl font-bold mb-4">User Dashboard</h1>

      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-2">Copy Your Unique Link</h2>{" "}
        <div className="flex items-center">
          <input
            type="text"
            value={profileUrl}
            disabled
            className="input input-bordered w-full p-2 mr-2"
          />
          <Button onClick={copyToClipboard}>Copy</Button>
        </div>
      </div>

      <div className="mb-4">
        <Switch
          checked={acceptMessages}
          onCheckedChange={handleSwitchChange}
          disabled={isSwitchLoading}
        />
        <span className="ml-2">
          Accept Messages: {acceptMessages ? "On" : "Off"}
        </span>
      </div>
      <Separator />

      <Button
        className="mt-4"
        // buttonVariants="outline"
        onClick={(e) => {
          e.preventDefault();
          fetchMessages(true);
        }}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCcw className="h-4 w-4" />
        )}
      </Button>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {messages.length > 0 ? (
          messages.map((message, index) => (
            <Card key={String(message._id)}>
  <CardContent className="grid grid-cols-[1fr_auto] items-start gap-2">
    <p className="min-w-0 wrap-break-word">{message.content}</p>
    <Button
      variant="ghost"
      size="icon"
      aria-label="Delete message"
      className="-mt-1 -mr-2 h-10 w-10"
      onClick={() => handleDeleteMessage(String(message._id))}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  </CardContent>
</Card>
          ))
        ) : (
          <p>No messages to display.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
