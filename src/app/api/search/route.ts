import { NextResponse } from "next/server";
import { getSearchSuggestions } from "@/lib/products";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const suggestions = await getSearchSuggestions(q.slice(0, 60));
  return NextResponse.json(suggestions);
}
