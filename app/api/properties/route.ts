import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { generateSlug } from "@/lib/utils";

// GET /api/properties - List properties
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const featured = searchParams.get("featured") === "true";

    const where: any = {
      status: "ACTIVE",
    };

    if (featured) {
      where.isFeatured = true;
    }

    const skip = (page - 1) * limit;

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
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    return NextResponse.json({
      data: properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching properties:", error);
    return NextResponse.json(
      { error: "Failed to fetch properties" },
      { status: 500 }
    );
  }
}

// POST /api/properties - Create property (Agent/Admin only)
const createPropertySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  listingType: z.enum(["SALE", "RENT"]),
  propertyType: z.enum(["HDB", "CONDO", "LANDED", "COMMERCIAL", "INDUSTRIAL"]),
  price: z.number().positive(),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  floorArea: z.number().int().positive(),
  landArea: z.number().int().positive().optional(),
  floor: z.number().int().optional(),
  totalFloors: z.number().int().optional(),
  yearBuilt: z.number().int().optional(),
  tenure: z.enum(["FREEHOLD", "LEASEHOLD_99", "LEASEHOLD_999"]).optional(),
  furnishing: z.enum(["UNFURNISHED", "PARTIAL", "FULLY_FURNISHED"]).optional(),
  facing: z.string().optional(),
  address: z.string().min(1),
  unitNumber: z.string().optional(),
  postalCode: z.string().min(1),
  district: z.string().min(1),
  region: z.string().min(1),
  latitude: z.number(),
  longitude: z.number(),
  amenityIds: z.array(z.string()).optional(),
  imageUrls: z.array(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is agent or admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { agent: true },
    });

    if (!user || (user.role !== "ADMIN" && !user.agent)) {
      return NextResponse.json(
        { error: "Only agents and admins can create properties" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createPropertySchema.parse(body);

    // Generate unique slug
    let slug = generateSlug(validatedData.title);
    const existingSlug = await prisma.property.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    // Calculate price per sqft
    const pricePerSqft = validatedData.price / validatedData.floorArea;

    // Create property
    const property = await prisma.property.create({
      data: {
        ...validatedData,
        slug,
        pricePerSqft,
        agentId: user.agent?.id || (await getDefaultAgentId()),
        status: "ACTIVE",
        publishedAt: new Date(),
      },
    });

    // Add amenities
    if (validatedData.amenityIds?.length) {
      await prisma.propertyAmenity.createMany({
        data: validatedData.amenityIds.map((amenityId) => ({
          propertyId: property.id,
          amenityId,
        })),
      });
    }

    // Add images
    if (validatedData.imageUrls?.length) {
      await prisma.propertyImage.createMany({
        data: validatedData.imageUrls.map((url, index) => ({
          propertyId: property.id,
          url,
          order: index,
          isPrimary: index === 0,
        })),
      });
    }

    return NextResponse.json({ data: property }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error creating property:", error);
    return NextResponse.json(
      { error: "Failed to create property" },
      { status: 500 }
    );
  }
}

async function getDefaultAgentId(): Promise<string> {
  const agent = await prisma.agent.findFirst();
  if (!agent) {
    throw new Error("No agents found in the system");
  }
  return agent.id;
}
