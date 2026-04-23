import { NextResponse } from "next/server";
import { checkAdminAccess } from "@/modules/adminMiddleware";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

// GET: Fetch all listings
export async function GET(request) {
  try {
    const { isAdmin, error } = await checkAdminAccess();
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

    const items = db.collection("Items");

    const allListings = await items.find({}).toArray();

    return NextResponse.json({
      success: true,
      count: allListings.length,
      listings: allListings
    });
  } catch (error) {
    console.error("Admin listings GET error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// DELETE: Remove listing
export async function DELETE(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { listingId } = body;

    if (!listingId) {
      return NextResponse.json({ error: "Listing ID required" }, { status: 400 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const items = db.collection("Items");

    if (!ObjectId.isValid(listingId)) {
      return NextResponse.json({ error: "Invalid listing ID format" }, { status: 400 });
    }

    const result = await items.deleteOne(
      { _id: new ObjectId(listingId) }
    );

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Listing deleted successfully"
    });
  } catch (error) {
    console.error("Admin listings DELETE error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// PUT: Update listing status or flag
export async function PUT(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { listingId, status, flagged, flagReason } = body;

    if (!listingId) {
      return NextResponse.json({ error: "Listing ID required" }, { status: 400 });
    }

    const { db } = await ConnectToDatabase();
    const items = db.collection("Items");

    const updateData = { statusUpdatedAt: new Date() };
    if (status) updateData.status = status;
    if (flagged !== undefined) {
      updateData.flagged = flagged;
      if (flagged) updateData.flagReason = flagReason;
    }

    const result = await items.updateOne(
      { _id: new ObjectId(listingId) },
      { $set: updateData }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Listing updated successfully"
    });
  } catch (error) {
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}
