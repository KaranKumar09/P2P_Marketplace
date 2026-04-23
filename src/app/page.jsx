import Home from "@/app/home";
import { getBaseUrl } from "@/modules/url";

async function getData() {
  try{
    const baseUrl = getBaseUrl();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8 second timeout
    
    const res = await fetch(`${baseUrl}/api/GetData`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    
    clearTimeout(timeout);
    
    if (!res.ok) {
      console.error(`getData API error: ${res.status} ${res.statusText}`);
      return { items: [], cities: [] };
    }
    
    const json = await res.json();
    // Check if response is an error object
    if (json.error) {
      console.warn("getData error response:", json.error);
      return { items: [], cities: [] };
    }
    // Handle both old format (array) and new format (object with items/filters)
    if (Array.isArray(json)) {
      return { items: json, cities: [] };
    }
    return { 
      items: json.items || [], 
      cities: json.filters?.cities || [] 
    };
  }
  catch(e) {
    console.error("getData error:", e.message);
    // Return empty data on error - page will show "No results found" message
    return { items: [], cities: [] };
  }
}

export const metadata = {
  title: "Provertos",
  description: "A platform where people can buy and sell things directly with another person without the involvemant of third party.",
};

export default async function Index() {
  const { items, cities } = await getData();

  return <Home data={items.reverse()} cities={cities} />;
}