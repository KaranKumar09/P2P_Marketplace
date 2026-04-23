// Admin middleware to check if user has admin privileges
import { getServerSession } from "next-auth";
import { authOptions } from "@/modules/auth";
import ConnectToDatabase from "@/modules/mongodb";
import { ObjectId } from "mongodb";

export async function checkAdminAccess() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return { isAdmin: false, error: "Not authenticated" };
    }

    const { db } = await ConnectToDatabase();
    const users = db.collection("Users");
    
    const user = await users.findOne({
      email: session.user.email
    });

    if (!user) {
      return { isAdmin: false, error: "User not found" };
    }

    return {
      isAdmin: user.role === "admin" || user.isAdmin === true,
      user: user,
      error: null
    };
  } catch (error) {
    return { isAdmin: false, error: error.message };
  }
}

export async function requireAdminAccess() {
  const { isAdmin, error } = await checkAdminAccess();
  if (!isAdmin) {
    throw new Error(error || "Admin access required");
  }
}
