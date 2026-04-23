import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";
import { getServerSession } from "next-auth";

export async function GET(request) {
  try {
    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: error },
        { status: 503 }
      );
    }

    const users = await db.collection("Users");
    const user = await getServerSession();
    if (!user) {
      return NextResponse.json({ message: "Not logged in" }, { status: 401 });
    }

    const items = await users.aggregate([
      {
        $match: {
          email: user.user.email
        }
      },
      {
        $lookup: {
          from: "Items",
          localField: "_id",
          foreignField: "seller",
          as: "items"
        }
      }
    ]).toArray();
    
    return NextResponse.json(items);
  } catch (error) {
    console.error("GetMyItems API error:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch items", message: error.message },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";