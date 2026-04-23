import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

export async function GET(request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json({
        error: "Database unavailable"
      }, { status: 503 });
    }

    const users = db.collection("Users");
    const supportChats = db.collection("SupportChats");

    const currentUser = await users.findOne({ email: session.user.email });
    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get existing support chat
    const chat = await supportChats.findOne({
      $or: [
        { userId: currentUser._id, status: "open" },
        { adminId: currentUser._id, status: "open" }
      ]
    });

    if (!chat) {
      return NextResponse.json({
        messages: [],
        status: "no-chat"
      });
    }

    // Sort messages by date
    const sortedMessages = (chat.messages || []).sort((a, b) => 
      new Date(a.createdAt) - new Date(b.createdAt)
    );

    return NextResponse.json({
      _id: chat._id,
      messages: sortedMessages,
      status: chat.status,
      subject: chat.subject
    });
  } catch (error) {
    console.error("Error fetching support chat:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to fetch support chat" 
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json({
        error: "Database unavailable"
      }, { status: 503 });
    }

    const users = db.collection("Users");
    const supportChats = db.collection("SupportChats");

    const currentUser = await users.findOne({ email: session.user.email });
    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const data = await request.json();
    if (!data.message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Get admin - if current user is not admin
    let admin = currentUser.role === "admin" 
      ? currentUser 
      : await users.findOne({ role: "admin" });

    if (!admin) {
      return NextResponse.json({ error: "No admin available" }, { status: 404 });
    }

    // Check if support chat already exists
    let supportChat = await supportChats.findOne({
      $or: [
        { userId: currentUser._id, adminId: admin._id, status: "open" },
        { userId: admin._id, adminId: currentUser._id, status: "open" }
      ]
    });

    if (!supportChat) {
      // Determine who is the user and who is the admin
      const isCurrentUserAdmin = currentUser.role === "admin";
      const userId = isCurrentUserAdmin ? admin._id : currentUser._id;
      const adminId = isCurrentUserAdmin ? currentUser._id : admin._id;
      const userName = isCurrentUserAdmin ? admin.name : currentUser.name;
      const userEmail = isCurrentUserAdmin ? admin.email : currentUser.email;
      const adminName = isCurrentUserAdmin ? currentUser.name : admin.name;
      const adminEmail = isCurrentUserAdmin ? currentUser.email : admin.email;

      supportChat = {
        _id: new ObjectId(),
        userId,
        userName,
        userEmail,
        adminId,
        adminName,
        adminEmail,
        messages: [],
        status: "open",
        subject: data.subject || "Support Request",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await supportChats.insertOne(supportChat);
    }

    // Add message
    const result = await supportChats.updateOne(
      { _id: supportChat._id },
      {
        $push: {
          messages: {
            _id: new ObjectId(),
            sender: currentUser.email,
            senderName: currentUser.name,
            message: data.message.trim(),
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          }
        },
        $set: { updatedAt: new Date() }
      }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json({ 
        error: "Failed to send message" 
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      chatId: supportChat._id,
      message: "Message sent"
    });
  } catch (error) {
    console.error("Error sending support message:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to send message" 
    }, { status: 500 });
  }
}
