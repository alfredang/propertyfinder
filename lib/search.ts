import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { SearchParams, SearchResponse, PropertyCardData } from "@/types";

export async function searchProperties(params: SearchParams): Promise<SearchResponse> {
  const {
    q,
    listingType,
    propertyType,
    minPrice,
    maxPrice,
    minBedrooms,
    maxBedrooms,
    minBathrooms,
    maxBathrooms,
    minFloorArea,
    maxFloorArea,
    district,
    region,
    amenities,
    furnishing,
    tenure,
    lat,
    lng,
    radius = 5,
    north,
    south,
    east,
    west,
    sort = "createdAt",
    order = "desc",
    page = 1,
    limit = 20,
  } = params;

  // Build where clause
  const where: Prisma.PropertyWhereInput = {
    status: "ACTIVE",
  };

  // Text search
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { address: { contains: q, mode: "insensitive" } },
      { district: { contains: q, mode: "insensitive" } },
    ];
  }

  // Listing type filter
  if (listingType) {
    where.listingType = listingType;
  }

  // Property type filter (can be array)
  if (propertyType) {
    if (Array.isArray(propertyType)) {
      where.propertyType = { in: propertyType };
    } else {
      where.propertyType = propertyType;
    }
  }

  // Furnishing filter
  if (furnishing) {
    where.furnishing = furnishing;
  }

  // Tenure filter
  if (tenure) {
    where.tenure = tenure;
  }

  // Price range
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  // Bedrooms
  if (minBedrooms !== undefined || maxBedrooms !== undefined) {
    where.bedrooms = {};
    if (minBedrooms !== undefined) where.bedrooms.gte = minBedrooms;
    if (maxBedrooms !== undefined) where.bedrooms.lte = maxBedrooms;
  }

  // Bathrooms
  if (minBathrooms !== undefined || maxBathrooms !== undefined) {
    where.bathrooms = {};
    if (minBathrooms !== undefined) where.bathrooms.gte = minBathrooms;
    if (maxBathrooms !== undefined) where.bathrooms.lte = maxBathrooms;
  }

  // Floor area
  if (minFloorArea !== undefined || maxFloorArea !== undefined) {
    where.floorArea = {};
    if (minFloorArea !== undefined) where.floorArea.gte = minFloorArea;
    if (maxFloorArea !== undefined) where.floorArea.lte = maxFloorArea;
  }

  // Location filters
  if (district) {
    where.district = { contains: district, mode: "insensitive" };
  }
  if (region) {
    where.region = region;
  }

  // Amenities filter
  if (amenities && amenities.length > 0) {
    where.amenities = {
      some: {
        amenityId: { in: amenities },
      },
    };
  }

  // Geospatial: radius search
  if (lat !== undefined && lng !== undefined && radius) {
    // Calculate bounding box for initial filtering
    const latDelta = radius / 111; // ~111km per degree of latitude
    const lngDelta = radius / (111 * Math.cos((lat * Math.PI) / 180));

    where.latitude = {
      gte: lat - latDelta,
      lte: lat + latDelta,
    };
    where.longitude = {
      gte: lng - lngDelta,
      lte: lng + lngDelta,
    };
  }

  // Geospatial: map bounds
  if (north !== undefined && south !== undefined && east !== undefined && west !== undefined) {
    where.latitude = {
      gte: south,
      lte: north,
    };
    where.longitude = {
      gte: west,
      lte: east,
    };
  }

  // Sorting
  const orderBy: Prisma.PropertyOrderByWithRelationInput = {};
  switch (sort) {
    case "price":
      orderBy.price = order;
      break;
    case "floorArea":
      orderBy.floorArea = order;
      break;
    case "createdAt":
    default:
      orderBy.createdAt = order;
      break;
  }

  // Pagination
  const skip = (page - 1) * limit;

  // Execute queries
  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
          select: {
            id: true,
            url: true,
            thumbnail: true,
          },
        },
        agent: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
        },
      },
      orderBy,
      skip,
      take: limit,
    }),
    prisma.property.count({ where }),
  ]);

  // Get aggregations
  const aggregations = await getAggregations(where);

  return {
    data: properties as unknown as PropertyCardData[],
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    aggregations,
  };
}

async function getAggregations(where: Prisma.PropertyWhereInput) {
  const [priceStats, typeCounts, districtCounts] = await Promise.all([
    prisma.property.aggregate({
      where,
      _min: { price: true },
      _max: { price: true },
      _avg: { price: true },
    }),
    prisma.property.groupBy({
      by: ["propertyType"],
      where,
      _count: true,
    }),
    prisma.property.groupBy({
      by: ["district"],
      where,
      _count: true,
      orderBy: { _count: { district: "desc" } },
      take: 10,
    }),
  ]);

  return {
    priceRange: {
      min: priceStats._min.price ? Number(priceStats._min.price) : 0,
      max: priceStats._max.price ? Number(priceStats._max.price) : 0,
      avg: priceStats._avg.price ? Number(priceStats._avg.price) : 0,
    },
    propertyTypes: typeCounts.map((t) => ({
      type: t.propertyType,
      count: t._count,
    })),
    districts: districtCounts.map((d) => ({
      district: d.district,
      count: d._count,
    })),
  };
}

export async function getPropertyById(id: string) {
  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: { order: "asc" },
      },
      agent: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
        },
      },
      amenities: {
        include: {
          amenity: true,
        },
      },
      nearbyPlaces: {
        orderBy: { distance: "asc" },
      },
      _count: {
        select: { favorites: true },
      },
    },
  });

  if (property) {
    // Increment view count
    await prisma.property.update({
      where: { id },
      data: { views: { increment: 1 } },
    });
  }

  return property;
}

export async function getFeaturedProperties(limit: number = 6) {
  return prisma.property.findMany({
    where: {
      status: "ACTIVE",
      isFeatured: true,
    },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
        select: {
          id: true,
          url: true,
          thumbnail: true,
        },
      },
      agent: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getRecentProperties(limit: number = 8) {
  return prisma.property.findMany({
    where: {
      status: "ACTIVE",
    },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
        select: {
          id: true,
          url: true,
          thumbnail: true,
        },
      },
      agent: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function searchAutocomplete(query: string, type: "location" | "property" = "location") {
  if (type === "location") {
    const [districts, regions] = await Promise.all([
      prisma.property.findMany({
        where: {
          district: { contains: query, mode: "insensitive" },
          status: "ACTIVE",
        },
        select: { district: true },
        distinct: ["district"],
        take: 5,
      }),
      prisma.property.findMany({
        where: {
          region: { contains: query, mode: "insensitive" },
          status: "ACTIVE",
        },
        select: { region: true },
        distinct: ["region"],
        take: 3,
      }),
    ]);

    return [
      ...districts.map((d) => ({ text: d.district, type: "district" as const })),
      ...regions.map((r) => ({ text: r.region, type: "region" as const })),
    ];
  }

  // Property search
  const properties = await prisma.property.findMany({
    where: {
      title: { contains: query, mode: "insensitive" },
      status: "ACTIVE",
    },
    select: { id: true, title: true, district: true },
    take: 5,
  });

  return properties.map((p) => ({
    text: p.title,
    type: "property" as const,
    data: { id: p.id, district: p.district },
  }));
}
