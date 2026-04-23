import { NextResponse } from "next/server";
import { checkAdminAccess, requireAdminAccess } from "@/modules/adminMiddleware";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

// GET: Fetch all users (admin only)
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

    const users = db.collection("Users");

    const allUsers = await users.find({}).toArray();

    return NextResponse.json({
      success: true,
      count: allUsers.length,
      users: allUsers.map(user => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
        isAdmin: user.isAdmin || false,
        status: user.status || "active",
        createdAt: user.createdAt,
      }))
    });
  } catch (error) {
    console.error("Admin users GET error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// POST: Create admin user or modify user role
export async function POST(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { userId, role, isAdmin: setAdmin, action } = body;

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const users = db.collection("Users");

    if (!ObjectId.isValid(userId)) {
      return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 });
    }

    if (action === "promote_admin") {
      const result = await users.updateOne(
        { _id: new ObjectId(userId) },
        { 
          $set: { 
            role: "admin",
            isAdmin: true,
            adminPromotedAt: new Date()
          } 
        }
      );

      if (result.modifiedCount === 0) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        message: "User promoted to admin"
      });
    }

    if (action === "demote_admin") {
      const result = await users.updateOne(
        { _id: new ObjectId(userId) },
        { 
          $set: { 
            role: "user",
            isAdmin: false,
            adminDemotedAt: new Date()
          } 
        }
      );

      if (result.modifiedCount === 0) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        message: "User demoted from admin"
      });
    }

    if (action === "update_role") {
      const result = await users.updateOne(
        { _id: new ObjectId(userId) },
        { $set: { role: role || "user" } }
      );

      if (result.modifiedCount === 0) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        message: "User role updated"
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Admin users POST error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// PUT: Update user status
export async function PUT(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { userId, status } = body;

    if (!userId || !status) {
      return NextResponse.json({ error: "User ID and status required" }, { status: 400 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const users = db.collection("Users");

    if (!ObjectId.isValid(userId)) {
      return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 });
    }

    const result = await users.updateOne(
      { _id: new ObjectId(userId) },
      { $set: { status, statusUpdatedAt: new Date() } }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `User status updated to ${status}`
    });
  } catch (error) {
    console.error("Admin users PUT error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// DELETE: Delete user
export async function DELETE(request) {
  try {
    const { isAdmin } = await checkAdminAccess();
    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const users = db.collection("Users");

    if (!ObjectId.isValid(userId)) {
      return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 });
    }

    const result = await users.deleteOne(
      { _id: new ObjectId(userId) }
    );

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Admin users DELETE error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}
