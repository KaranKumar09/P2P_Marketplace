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

    const response = {};

    const item = await items.findOneAndUpdate({ 
      _id: new ObjectId(id),
    }, {
      $inc: {
        views: 1
      }
    });

    if (!item) {
      return NextResponse.json({}, { status: 404 });
    }

    // getting seller name and product ownership
    const sellerRes = await users.findOne({ _id: new ObjectId(item.seller) });
    if (!sellerRes) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }
    
    item.seller_name = sellerRes.name;
    
    let isOwner = false;
    if (user) {
      const userSearch = await users.findOne({ email: user.user.email });
      if (userSearch) {
        isOwner = item.seller.toString() == userSearch._id.toString();
        item.selfOwned = isOwner;
      } else {
        item.selfOwned = false;
      }
    }
    else {
      item.selfOwned = false;
    }

    // If item is private and user is not owner, don't show it
    if (item.visibility == "private" && !isOwner) {
      return NextResponse.json({});
    }

    // get all items to calculate related items using Collaborative Filtering algorithm
    const allItems = await items.find({
      visibility: "public",
      status: "available"
    }).toArray();

    const related = [];
    for (const listedItem of allItems) {
      if (listedItem._id.toString() == id) continue;
      let score = 0;
      if (listedItem.category == item.category) score += 3;
      for (const word of listedItem.keywords || []) {
        if ((item.keywords || []).includes(word)) score += 1;
      }
      for (const word of item.keywords || []) {
        if ((listedItem.keywords || []).includes(word)) score += 1;
      }
      for (const word of (listedItem.name || "").split(" ")) {
        if ((item.name || "").split(" ").includes(word)) score += 1;
      }
      if (listedItem.seller.toString() == item.seller.toString()) score += 1;
      if (score > 0) {
        related.push({
          ...listedItem,
          score: score
        });
      }
    }
    related.sort((a, b) => {
      return b.score - a.score;
    });
    related.splice(12);

    response.item = item;
    response.related = related;

    return NextResponse.json(response);
  } catch (error) {
    console.error("GetItem API error:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch item", message: error.message },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";