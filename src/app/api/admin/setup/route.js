import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";

// POST: Setup - Make first user admin (one-time use)
// This is for initial setup only. Add proper authentication if using in production
export async function POST(request) {
  try {
    // Optional: Check authorization header for security
    const authHeader = request.headers.get("authorization");
    // You can add: if (authHeader !== `Bearer ${process.env.ADMIN_SETUP_KEY}`) { ... }

    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const users = db.collection("Users");

    // Check if any admin exists
    const adminExists = await users.findOne({ isAdmin: true });
    if (adminExists) {
      return NextResponse.json({ 
        error: "Admin user already exists",
        message: "Cannot set up admin - one already exists"
      }, { status: 400 });
    }

    // Get first user and promote to admin
    const firstUser = await users.findOne({});
    if (!firstUser) {
      return NextResponse.json({ 
        error: "No users found",
        message: "Please create a user account first"
      }, { status: 400 });
    }

    const result = await users.updateOne(
      { _id: firstUser._id },
      { 
        $set: { 
          isAdmin: true,
          role: "admin",
          adminCreatedAt: new Date()
        } 
      }
    );

    return NextResponse.json({
      success: true,
      message: `User ${firstUser.name} (${firstUser.email}) promoted to admin`,
      user: {
        name: firstUser.name,
        email: firstUser.email,
        role: "admin"
      }
    });
  } catch (error) {
    console.error("Admin setup POST error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}

// GET: Check if admin exists
export async function GET(request) {
  try {
    const { db, error: dbError } = await ConnectToDatabase();
    if (dbError || !db) {
      return NextResponse.json(
        { error: "Database connection unavailable", message: dbError, success: false },
        { status: 503 }
      );
    }

    const users = db.collection("Users");

    const adminExists = await users.findOne({ isAdmin: true });
    const totalUsers = await users.countDocuments();

    return NextResponse.json({
      success: true,
      adminExists: !!adminExists,
      totalUsers,
      adminUser: adminExists ? {
        name: adminExists.name,
        email: adminExists.email
      } : null
    });
  } catch (error) {
    console.error("Admin setup GET error:", error.message);
    return NextResponse.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
}
