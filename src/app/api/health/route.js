import { NextResponse } from "next/server";
import { testConnection } from "@/modules/mongodb";

export async function GET() {
  try {
    const dbStatus = await testConnection();

    const health = {
      status: dbStatus.success ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      database: {
        connected: dbStatus.success,
        message: dbStatus.message,
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        nextAuthUrl: process.env.NEXTAUTH_URL ? "configured" : "missing",
        mongodbUrl: process.env.MONGODB_URL ? "configured" : "missing",
      },
      diagnostics: {
        tip: dbStatus.success
          ? "Everything looks good!"
          : "MongoDB Atlas cluster may be down, paused, or IP not whitelisted. Check MongoDB Atlas console.",
      }
    };

    return NextResponse.json(
      health,
      { status: dbStatus.success ? 200 : 503 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        message: error.message,
      },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
