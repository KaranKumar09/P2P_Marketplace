// Move this file to: src/app/api/MarkAsSold/route.js
// After creating the directory with: mkdir "src\app\api\MarkAsSold"

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { itemId } = await request.json();

    if (!itemId) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
    }

    const items = db.collection("Items");
    const users = db.collection("Users");

    // Get the item
    const item = await items.findOne({ _id: new ObjectId(itemId) });
    
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Get seller info
    const seller = await users.findOne({ _id: item.seller });
    
    // Check if user owns this item
    if (seller?.email !== session.user.email) {
      return NextResponse.json({ error: "You can only mark your own items as sold" }, { status: 403 });
    }

    // Set item as sold with deletion time (1 hour from now)
    const deleteAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await items.updateOne(
      { _id: new ObjectId(itemId) },
      { 
        $set: { 
          status: "sold",
          soldAt: new Date().toISOString(),
          deleteAt: deleteAt,
          visibility: "private" // Hide from public listings
        } 
      }
    );

    return NextResponse.json({
      success: true,
      message: "Item marked as sold. It will be automatically deleted in 1 hour.",
      deleteAt: deleteAt
    });

  } catch (error) {
    console.error("[MarkAsSold] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
