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

    if (data._id) {
      const id = data._id;
      data.seller = new ObjectId(data.seller);
      delete data._id;
      await items.updateOne({
        _id: new ObjectId(id)
      }, {
        $set: data
      });

      return NextResponse.json({
        id: id,
      });
    }
    else {
      const seller = await db.collection("Users").findOne({ email: data.tempSellerRef });
      if (!seller) {
        return NextResponse.json(
          { error: "Seller not found" },
          { status: 404 }
        );
      }
      
      data.seller = seller._id;
      delete data.tempSellerRef;
      
      const response = await items.insertOne(data);
      return NextResponse.json({
        id: response.insertedId,
      });
    }
  }
  catch (error) {
    console.error("CreateAd API error:", error.message);
    return NextResponse.json(
      { error: "Failed to create ad", message: error.message },
      { status: 500 }
    );
  }
}