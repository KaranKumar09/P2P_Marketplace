import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";
import { getServerSession } from "next-auth";

export async function GET(request) {
  try {
    const id = request.nextUrl.searchParams.get("id");

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }

    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: error },
        { status: 503 }
      );
    }

    const items = await db.collection("Items");
    const users = await db.collection("Users");
    const user = await getServerSession();
    if (!user) {
      return NextResponse.json({}, { status: 401 });
    }

    const item = await items.findOne({
      _id: new ObjectId(id),
    });

    if (!item) {
      return NextResponse.json({}, { status: 404 });
    }

    const userSearch = await users.findOne({
      email: user.user.email,
    });

    if (!userSearch) {
      return NextResponse.json({}, { status: 401 });
    }

    if (item.seller.toString() == userSearch._id.toString()) {
      return NextResponse.json(item);
    }
    else {
      return NextResponse.json({}, { status: 401 });
    }
  } catch (error) {
    console.error("GetItemEverything API error:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch item", message: error.message },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";