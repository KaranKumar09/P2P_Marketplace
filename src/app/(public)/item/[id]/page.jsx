import { cookies, headers } from "next/headers";
import ItemNotFound from "./404";
import ItemClient from "./client";
import { getBaseUrl } from "@/modules/url";

async function getItem(id) {
  try{
    const baseUrl = getBaseUrl(headers());
    const res = await fetch(`${baseUrl}/api/GetItem?id=${id}`, {
      method: "GET",
      headers: {
        Cookie: cookies().toString(),
      },
      cache: "no-store"
    });
    const json = await res.json();
    return json;
  }
  catch(e) {
    return {};
  }
}

export const metadata = {};

export default async function Item({ params }) {
  const { id } = params;
  const item = await getItem(id);
  metadata.title = item.name;
  metadata.description = item.description;

  if (Object.keys(item).length <= 1) {
    return <ItemNotFound />;
  }

  return <ItemClient item={item.item} related={item.related} />;
}