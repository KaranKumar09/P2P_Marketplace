// Move this file to: src/app/api/CreateUser/route.js
// After creating the directory with: mkdir "src\app\api\CreateUser"

import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Password validation
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Connect to database
    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      console.error("[CreateUser] Database connection failed:", error);
      return NextResponse.json(
        { error: "Database connection failed. Please try again." },
        { status: 500 }
      );
    }

    const users = db.collection("Users");

    // Check if user exists
    const existingUser = await users.findOne({ 
      email: email.toLowerCase().trim() 
    });
    
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const newUser = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      image: null,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      role: "user",
      isAdmin: false,
      status: "active",
      provider: "credentials",
      city: null,
      location: null,
    };

    const result = await users.insertOne(newUser);

    if (!result.insertedId) {
      throw new Error("Failed to create user");
    }

    console.log(`[CreateUser] New user registered: ${email}`);

    return NextResponse.json(
      { 
        success: true,
        message: "Account created successfully",
        user: {
          id: result.insertedId.toString(),
          name: newUser.name,
          email: newUser.email,
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("[CreateUser] Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
