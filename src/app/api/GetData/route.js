import { NextResponse } from "next/server";
import ConnectToDatabase from "@/modules/mongodb";

export async function GET(request) {
  try {
    const { db, error } = await ConnectToDatabase();

    if (error || !db) {
      console.error("GetData API error:", error);
      return NextResponse.json(
        {
          error: "Database connection unavailable",
          message: error,
          hint: "Please check MongoDB connection string and IP whitelist"
        },
        { status: 503 }
      );
    }

    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const category = searchParams.get('category');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const condition = searchParams.get('condition');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'newest';

    const items = await db.collection("Items");

    // Build filter query
    const matchQuery = {
      status: "available",
      visibility: "public",
    };

    // City/Location filter
    if (city) {
      matchQuery.my_location = { $regex: city, $options: 'i' };
    }

    // Category filter
    if (category && category !== 'all') {
      matchQuery.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      matchQuery['price.amount'] = {};
      if (minPrice) matchQuery['price.amount'].$gte = parseInt(minPrice);
      if (maxPrice) matchQuery['price.amount'].$lte = parseInt(maxPrice);
    }

    // Condition filter
    if (condition && condition !== 'all') {
      matchQuery.condition = condition;
    }

    // Search filter (name, description, keywords)
    if (search) {
      matchQuery.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { keywords: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort query
    let sortQuery = {};
    switch (sortBy) {
      case 'newest':
        sortQuery = { created_at: -1 };
        break;
      case 'oldest':
        sortQuery = { created_at: 1 };
        break;
      case 'price_low':
        sortQuery = { 'price.amount': 1 };
        break;
      case 'price_high':
        sortQuery = { 'price.amount': -1 };
        break;
      case 'views':
        sortQuery = { views: -1 };
        break;
      default:
        sortQuery = { created_at: -1 };
    }

    const allItems = await items.aggregate([
      { $match: matchQuery },
      { $sort: sortQuery },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          images: 1,
          condition: 1,
          category: 1,
          price: 1,
          delivery: 1,
          my_location: 1,
          status: 1,
          seller: 1,
          views: 1,
          keywords: 1,
          created_at: 1,
        }
      }
    ])
    .toArray();

    // Get unique cities for filter dropdown
    const uniqueCities = await items.distinct('my_location', {
      status: 'available',
      visibility: 'public'
    });

    return NextResponse.json({
      items: allItems,
      filters: {
        cities: uniqueCities.filter(c => c).sort(),
        totalCount: allItems.length
      }
    });
  } catch (error) {
    console.error("GetData API error:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch items", message: error.message },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";