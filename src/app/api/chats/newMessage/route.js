import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request) {
  try {
    const user = await getServerSession();
    if (!user) {
      return NextResponse.json({
        error: "Unauthorized"
      },
      { status: 401 });
    }

    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      console.error("Database connection error:", error);
      return NextResponse.json({
        error: "Database connection unavailable. Please try again."
      }, { status: 503 });
    }

    const chats = db.collection("Chats");

    const data = await request.json();
    const chatId = data.chatId;
    data._id = new ObjectId();
    data.sender = new ObjectId(data.sender);
    
    // Add expiration time: 5 minutes from now
    data.expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    
    delete data.chatId;

    const response = await chats.updateOne(
      { _id: new ObjectId(chatId) },
      { $push: { messages: data } }
    );

    if (response.modifiedCount === 0) {
      return NextResponse.json({
        error: "Message not sent"
      },
      { status: 500 });
    }

    return NextResponse.json({
      _id: data._id,
      expiresAt: data.expiresAt
    });
  }
  catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json({ error: error.message || "Failed to send message" }, { status: 500 });
  }
}