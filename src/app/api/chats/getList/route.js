import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";

export async function GET(request) {
  try {
    const user = await getServerSession();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { db, error } = await ConnectToDatabase();
    
    if (error || !db) {
      console.error("Database connection error:", error);
      return NextResponse.json({ 
        error: "Database connection unavailable. Please try again." 
      }, { status: 503 });
    }

    // Check if this is an admin fetching all support chats
    const isAdminFetch = request.nextUrl.searchParams.get("admin") === "true";
    
    if (isAdminFetch) {
      const users = db.collection("Users");
      const currentUser = await users.findOne({ email: user.user.email });
      
      if (!currentUser || currentUser.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }

      const supportChats = db.collection("SupportChats");
      const chats = await supportChats
        .find({ adminId: currentUser._id })
        .sort({ updatedAt: -1 })
        .toArray();

      return NextResponse.json(chats || []);
    }

    // Check if this is a support chat request
    const type = request.nextUrl.searchParams.get("type");
    if (type === "support") {
      const users = db.collection("Users");
      const supportChats = db.collection("SupportChats");

      const currentUser = await users.findOne({ email: user.user.email });
      if (!currentUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const chat = await supportChats.findOne({
        $or: [
          { userId: currentUser._id, status: "open" },
          { adminId: currentUser._id, status: "open" }
        ]
      });

      if (!chat) {
        return NextResponse.json({
          messages: [],
          status: "no-chat"
        });
      }

      const sortedMessages = (chat.messages || []).sort((a, b) => 
        new Date(a.createdAt) - new Date(b.createdAt)
      );

      return NextResponse.json({
        _id: chat._id,
        messages: sortedMessages,
        status: chat.status,
        subject: chat.subject
      });
    }

    const users = db.collection("Users");
    const chats = db.collection("Chats");

    const currentUser = await users.findOne({ email: user.user.email });
    
    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const result = await chats.aggregate([
      { $match: { "users._id": currentUser._id } },
      {
        $lookup: {
          from: "Items",
          localField: "item",
          foreignField: "_id",
          as: "itemInfo"
        }
      },
      {
        $unwind: "$itemInfo"
      },
      {
        $project: {
          _id: 1,
          users: 1,
          messages: {
            $slice: [
              {
                $map: {
                  input: "$messages",
                  as: "message",
                  in: {
                    $mergeObjects: [
                      "$$message",
                      {
                        sender: {
                          $arrayElemAt: [
                            {
                              $filter: {
                                input: "$users",
                                as: "user",
                                cond: {
                                  $eq: ["$$user._id", "$$message.sender"]
                                }
                              }
                            },
                            0
                          ]
                        }
                      }
                    ]
                  }
                }
              },
              -1
            ]
          },
          me: {
            $filter: {
              input: "$users",
              as: "user",
              cond: {
                $eq: ["$$user._id", currentUser._id]
              }
            }
          },
          
          "itemInfo.name": 1,
          "itemInfo.images": 1
        }
      }
    ]).toArray();
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching chat list:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to fetch chat list" 
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getServerSession();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { db, error } = await ConnectToDatabase();
    if (error || !db) {
      return NextResponse.json({
        error: "Database unavailable"
      }, { status: 503 });
    }

    const data = await request.json();
    
    // Check if this is a support chat request
    if (data.type === "support") {
      const users = db.collection("Users");
      const supportChats = db.collection("SupportChats");

      const currentUser = await users.findOne({ email: user.user.email });
      if (!currentUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      if (!data.message) {
        return NextResponse.json({ error: "Message is required" }, { status: 400 });
      }

      // Get admin
      let admin = currentUser.role === "admin" 
        ? currentUser 
        : await users.findOne({ role: "admin" });

      if (!admin) {
        return NextResponse.json({ error: "No admin available" }, { status: 404 });
      }

      // Check if support chat already exists
      let supportChat = await supportChats.findOne({
        $or: [
          { userId: currentUser._id, adminId: admin._id, status: "open" },
          { userId: admin._id, adminId: currentUser._id, status: "open" }
        ]
      });

      if (!supportChat) {
        const isCurrentUserAdmin = currentUser.role === "admin";
        const userId = isCurrentUserAdmin ? admin._id : currentUser._id;
        const adminId = isCurrentUserAdmin ? currentUser._id : admin._id;
        const userName = isCurrentUserAdmin ? admin.name : currentUser.name;
        const userEmail = isCurrentUserAdmin ? admin.email : currentUser.email;
        const adminName = isCurrentUserAdmin ? currentUser.name : admin.name;
        const adminEmail = isCurrentUserAdmin ? currentUser.email : admin.email;

        supportChat = {
          _id: new ObjectId(),
          userId,
          userName,
          userEmail,
          adminId,
          adminName,
          adminEmail,
          messages: [],
          status: "open",
          subject: data.subject || "Support Request",
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        await supportChats.insertOne(supportChat);
      }

      // Add message
      const result = await supportChats.updateOne(
        { _id: supportChat._id },
        {
          $push: {
            messages: {
              _id: new ObjectId(),
              sender: currentUser.email,
              senderName: currentUser.name,
              message: data.message.trim(),
              createdAt: new Date(),
              expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            }
          },
          $set: { updatedAt: new Date() }
        }
      );

      if (result.modifiedCount === 0) {
        return NextResponse.json({ 
          error: "Failed to send message" 
        }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        chatId: supportChat._id,
        message: "Message sent"
      });
    }

    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  } catch (error) {
    console.error("Error in support chat:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to process request" 
    }, { status: 500 });
  }
}