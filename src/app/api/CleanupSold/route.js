// Move this file to: src/app/api/CleanupSold/route.js
// After creating the directory with: mkdir "src\app\api\CleanupSold"
// This endpoint should be called by a cron job every 5-10 minutes

import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";

export async function POST(request) {
  try {
    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
    }

    const items = db.collection("Items");
    const chats = db.collection("Chats");
    const now = new Date();

    // 1. Delete sold items that have passed their deletion time
    const soldItemsResult = await items.deleteMany({
      status: "sold",
      deleteAt: { $lt: now }
    });

    // 2. Delete expired chat messages (1 hour old)
    const chatMessagesResult = await chats.updateMany(
      {},
      {
        $pull: {
          messages: {
            expiresAt: { $lt: now }
          }
        }
      }
    );

    // 3. Delete empty chats (no messages left)
    const emptyChatsResult = await chats.deleteMany({
      messages: { $size: 0 }
    });

    // 4. Also clean up old sold items that may have been missed
    const oldSoldResult = await items.deleteMany({
      status: "sold",
      soldAt: { $lt: new Date(Date.now() - 2 * 60 * 60 * 1000) } // 2 hours ago (safety margin)
    });

    console.log(`[Cleanup] Deleted ${soldItemsResult.deletedCount} sold items, cleaned ${chatMessagesResult.modifiedCount} chats, removed ${emptyChatsResult.deletedCount} empty chats`);

    return NextResponse.json({
      success: true,
      results: {
        soldItemsDeleted: soldItemsResult.deletedCount,
        chatsWithMessagesRemoved: chatMessagesResult.modifiedCount,
        emptyChatsDeleted: emptyChatsResult.deletedCount,
        oldSoldItemsDeleted: oldSoldResult.deletedCount
      },
      timestamp: now
    });

  } catch (error) {
    console.error("[CleanupSold] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// GET endpoint for testing/health check
export async function GET() {
  try {
    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
    }

    const items = db.collection("Items");
    const chats = db.collection("Chats");
    const now = new Date();

    // Count items pending deletion
    const pendingSoldItems = await items.countDocuments({
      status: "sold",
      deleteAt: { $exists: true }
    });

    // Count expired messages
    const expiredMessagesCount = await chats.aggregate([
      { $unwind: "$messages" },
      { $match: { "messages.expiresAt": { $lt: now } } },
      { $count: "count" }
    ]).toArray();

    return NextResponse.json({
      status: "ok",
      pending: {
        soldItemsToDelete: pendingSoldItems,
        expiredMessages: expiredMessagesCount[0]?.count || 0
      },
      currentTime: now
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
