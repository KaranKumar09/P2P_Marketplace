import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";

export async function POST(request) {
  try {
    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      console.error("Cleanup error:", error || "Database not available");
      return NextResponse.json({ 
        error: "Database connection unavailable",
        success: false
      }, { status: 503 });
    }

    const chats = db.collection("Chats");

    // Delete messages with expiresAt in the past
    const result = await chats.updateMany(
      {},
      {
        $pull: {
          messages: {
            expiresAt: { $lt: new Date() }
          }
        }
      }
    );

    return NextResponse.json({
      success: true,
      modifiedCount: result.modifiedCount,
      message: `Cleaned up expired messages from ${result.modifiedCount} chats`
    });
  } catch (error) {
    console.error("Cleanup error:", error);
    return NextResponse.json({ 
      error: error.message || "An error occurred during cleanup",
      success: false
    }, { status: 500 });
  }
}

// Optional: GET endpoint to check cleanup status
export async function GET(request) {
  try {
    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      return NextResponse.json({ 
        error: "Database connection unavailable",
        success: false
      }, { status: 503 });
    }

    const chats = db.collection("Chats");

    // Count messages that will expire soon
    const result = await chats.countDocuments({
      messages: {
        $elemMatch: {
          expiresAt: { 
            $lt: new Date(Date.now() + 60 * 1000), // Expire in next 1 minute
            $gt: new Date()
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      expiringSoonCount: result,
      currentTime: new Date()
    });
  } catch (error) {
    return NextResponse.json({ 
      error: error.message || "An error occurred",
      success: false
    }, { status: 500 });
  }
}
