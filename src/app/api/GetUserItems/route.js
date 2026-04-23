import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";
import { getServerSession } from "next-auth";

export async function GET(request) {
  try {
    const id = request.nextUrl.searchParams.get("id");

    if (!ObjectId.isValid(id)) {
      return NextResponse.json([]);
    }

    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: error },
        { status: 503 }
      );
    }

    const users = await db.collection("Users");
    const items = await db.collection("Items");

    const userItems= await items.find({
      seller: new ObjectId(id),
    }).toArray();

    if (userItems.length != 0) {
      const sellerRes = await users.findOne({ _id: new ObjectId(id) });
      if (sellerRes) {
        userItems[0].seller_name = sellerRes.name;
      }
    }
    else {
      return NextResponse.json([]);
    }

    return NextResponse.json(userItems);
  } catch (error) {
    console.error("GetUserItems API error:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch user items", message: error.message },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";