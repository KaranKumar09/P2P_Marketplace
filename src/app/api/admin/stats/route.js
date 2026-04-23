import { NextResponse } from "next/server";
import { checkAdminAccess } from "@/modules/adminMiddleware";
import ConnectToDatabase from "@/modules/mongodb";

// GET: Dashboard stats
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

    const users = db.collection("Users");
    const items = db.collection("Items");
    const chats = db.collection("Chats");

    const totalUsers = await users.countDocuments();
    const adminUsers = await users.countDocuments({ isAdmin: true });
    const totalListings = await items.countDocuments();
    const totalChats = await chats.countDocuments();
    const totalMessages = await chats.aggregate([
      { $group: { _id: null, total: { $sum: { $size: "$messages" } } } }
    ]).toArray();

    const stats = {
      totalUsers,
      adminUsers,
      totalListings,
      totalChats,
      totalMessages: totalMessages[0]?.total || 0,
    };

    return NextResponse.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error("Admin stats GET error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}
