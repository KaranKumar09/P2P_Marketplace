import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request) {
  try {
    const user = await getServerSession();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: error },
        { status: 503 }
      );
    }

    const items = await db.collection("Items");
    const data = await request.json();

    if (data.id) {
      if (!ObjectId.isValid(data.id)) {
        return NextResponse.json(
          { error: "Invalid ID format" },
          { status: 400 }
        );
      }

      await items.deleteOne({ _id: new ObjectId(data.id) });

      return NextResponse.json({
        message: "Success"
      });
    }
    else {
      return NextResponse.json({
        message: "Invalid ID"
      }, { status: 400 });
    }
  }
  catch (error) {
    console.error("DeleteAd API error:", error.message);
    return NextResponse.json(
      { error: "Failed to delete ad", message: error.message },
      { status: 500 }
    );
  }
}