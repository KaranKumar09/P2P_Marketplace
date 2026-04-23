import { NextResponse } from "next/server";
import { checkAdminAccess } from "@/modules/adminMiddleware";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

// GET: Fetch all chats
export async function GET(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const chats = db.collection("Chats");

    const allChats = await chats.find({}).toArray();

    return NextResponse.json({
      success: true,
      count: allChats.length,
      chats: allChats.map(chat => ({
        _id: chat._id,
        users: chat.users,
        itemInfo: chat.itemInfo,
        messageCount: chat.messages ? chat.messages.length : 0,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      }))
    });
  } catch (error) {
    console.error("Admin chats GET error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// DELETE: Remove chat conversation
export async function DELETE(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { chatId } = body;

    if (!chatId) {
      return NextResponse.json({ error: "Chat ID required" }, { status: 400 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const chats = db.collection("Chats");

    if (!ObjectId.isValid(chatId)) {
      return NextResponse.json({ error: "Invalid chat ID format" }, { status: 400 });
    }

    const result = await chats.deleteOne(
      { _id: new ObjectId(chatId) }
    );

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Chat deleted successfully"
    });
  } catch (error) {
    console.error("Admin chats DELETE error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// PUT: Clear messages in chat
export async function PUT(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { chatId, action } = body;

    if (!chatId) {
      return NextResponse.json({ error: "Chat ID required" }, { status: 400 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const chats = db.collection("Chats");

    if (action === "clear_messages") {
      if (!ObjectId.isValid(chatId)) {
        return NextResponse.json({ error: "Invalid chat ID format" }, { status: 400 });
      }

      const result = await chats.updateOne(
        { _id: new ObjectId(chatId) },
        { $set: { messages: [], messagesCleared: new Date() } }
      );

      if (result.modifiedCount === 0) {
        return NextResponse.json({ error: "Chat not found" }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        message: "Chat messages cleared successfully"
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Admin chats PUT error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}
