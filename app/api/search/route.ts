import { NextRequest, NextResponse } from "next/server";
import { searchProperties, searchAutocomplete } from "@/lib/search";
import { SearchParams, ListingType, PropertyType, Furnishing, Tenure } from "@/types";

// GET /api/search - Search properties
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const params: SearchParams = {
      q: searchParams.get("q") || undefined,
      listingType: searchParams.get("listingType") as ListingType | undefined,
      propertyType: parsePropertyType(searchParams.get("propertyType")),
      minPrice: parseNumber(searchParams.get("minPrice")),
      maxPrice: parseNumber(searchParams.get("maxPrice")),
      minBedrooms: parseNumber(searchParams.get("minBedrooms")),
      maxBedrooms: parseNumber(searchParams.get("maxBedrooms")),
      minBathrooms: parseNumber(searchParams.get("minBathrooms")),
      maxBathrooms: parseNumber(searchParams.get("maxBathrooms")),
      minFloorArea: parseNumber(searchParams.get("minFloorArea")),
      maxFloorArea: parseNumber(searchParams.get("maxFloorArea")),
      district: searchParams.get("district") || undefined,
      region: searchParams.get("region") || undefined,
      amenities: searchParams.get("amenities")?.split(",").filter(Boolean),
      furnishing: searchParams.get("furnishing") as Furnishing | undefined,
      tenure: searchParams.get("tenure") as Tenure | undefined,
      lat: parseNumber(searchParams.get("lat")),
      lng: parseNumber(searchParams.get("lng")),
      radius: parseNumber(searchParams.get("radius")),
      north: parseNumber(searchParams.get("north")),
      south: parseNumber(searchParams.get("south")),
      east: parseNumber(searchParams.get("east")),
      west: parseNumber(searchParams.get("west")),
      sort: (searchParams.get("sort") as "price" | "createdAt" | "floorArea") || "createdAt",
      order: (searchParams.get("order") as "asc" | "desc") || "desc",
      page: parseNumber(searchParams.get("page")) || 1,
      limit: Math.min(parseNumber(searchParams.get("limit")) || 20, 100),
    };

    const results = await searchProperties(params);

    return NextResponse.json(results);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}

function parseNumber(value: string | null): number | undefined {
  if (!value) return undefined;
  const num = parseFloat(value);
  return isNaN(num) ? undefined : num;
}

function parsePropertyType(value: string | null): PropertyType | PropertyType[] | undefined {
  if (!value) return undefined;
  const types = value.split(",").filter(Boolean) as PropertyType[];
  return types.length === 1 ? types[0] : types.length > 1 ? types : undefined;
}
