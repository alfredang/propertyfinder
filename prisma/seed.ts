import { PrismaClient, ListingType, PropertyType, PropertyStatus, Tenure, Furnishing, AmenityCategory, NearbyType } from "@prisma/client";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SINGAPORE_DISTRICTS = [
  { code: "D01", name: "Raffles Place, Cecil, Marina", region: "Central" },
  { code: "D02", name: "Anson, Tanjong Pagar", region: "Central" },
  { code: "D03", name: "Queenstown, Tiong Bahru", region: "Central" },
  { code: "D04", name: "Telok Blangah, Harbourfront", region: "Central" },
  { code: "D05", name: "Pasir Panjang, Clementi", region: "West" },
  { code: "D09", name: "Orchard, Cairnhill", region: "Central" },
  { code: "D10", name: "Ardmore, Bukit Timah", region: "Central" },
  { code: "D11", name: "Watten Estate, Novena", region: "Central" },
  { code: "D12", name: "Balestier, Toa Payoh", region: "Central" },
  { code: "D15", name: "Katong, Joo Chiat", region: "East" },
  { code: "D16", name: "Bedok, Upper East Coast", region: "East" },
  { code: "D19", name: "Serangoon, Hougang", region: "North-East" },
  { code: "D20", name: "Bishan, Ang Mo Kio", region: "Central" },
  { code: "D21", name: "Upper Bukit Timah", region: "West" },
  { code: "D22", name: "Jurong", region: "West" },
  { code: "D23", name: "Hillview, Bukit Panjang", region: "West" },
  { code: "D25", name: "Kranji, Woodlands", region: "North" },
  { code: "D27", name: "Yishun, Sembawang", region: "North" },
];

const AMENITIES = [
  { name: "Swimming Pool", icon: "pool", category: AmenityCategory.FACILITY },
  { name: "Gym", icon: "gym", category: AmenityCategory.FACILITY },
  { name: "BBQ Pit", icon: "bbq", category: AmenityCategory.FACILITY },
  { name: "Tennis Court", icon: "tennis", category: AmenityCategory.FACILITY },
  { name: "Playground", icon: "playground", category: AmenityCategory.FACILITY },
  { name: "24hr Security", icon: "security", category: AmenityCategory.SECURITY },
  { name: "CCTV", icon: "cctv", category: AmenityCategory.SECURITY },
  { name: "Intercom", icon: "intercom", category: AmenityCategory.SECURITY },
  { name: "Air Conditioning", icon: "ac", category: AmenityCategory.INTERIOR },
  { name: "Renovated", icon: "renovated", category: AmenityCategory.INTERIOR },
  { name: "City View", icon: "view", category: AmenityCategory.EXTERIOR },
  { name: "Balcony", icon: "balcony", category: AmenityCategory.EXTERIOR },
  { name: "Garden", icon: "garden", category: AmenityCategory.EXTERIOR },
  { name: "Covered Parking", icon: "parking", category: AmenityCategory.FACILITY },
  { name: "Function Room", icon: "function", category: AmenityCategory.FACILITY },
];

const CONDO_NAMES = [
  "The Sail @ Marina Bay", "Marina Bay Suites", "Reflections at Keppel Bay",
  "Sky Habitat", "The Interlace", "D'Leedon", "Forestville", "Parc Riviera",
  "Principal Garden", "Commonwealth Towers", "One North Eden", "Leedon Green",
  "Fourth Avenue Residences", "Amber Park", "Riviere", "The Avenir",
  "Midtown Modern", "Canninghill Piers", "Perfect Ten", "Klimt Cairnhill",
];

const HDB_NAMES = [
  "Pinnacle@Duxton", "SkyVille@Dawson", "SkyTerrace@Dawson", "Treelodge@Punggol",
  "Waterway Terraces", "The Peak@Toa Payoh", "Skyville@Bedok", "Natura Loft",
  "City View@Boon Keng", "Waterway Ridges", "Alkaff Vista", "Tampines GreenVerge",
];

const PROPERTY_IMAGES = [
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
  "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800",
];

const AGENCIES = ["ERA", "PropNex", "OrangeTee", "Huttons", "Knight Frank", "CBRE", "JLL", "Savills"];

async function main() {
  console.log("🌱 Starting database seed...\n");

  // Clean existing data
  console.log("Cleaning existing data...");
  await prisma.inquiry.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.savedSearch.deleteMany();
  await prisma.nearbyPlace.deleteMany();
  await prisma.propertyAmenity.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.amenity.deleteMany();

  // Create amenities
  console.log("Creating amenities...");
  const amenities = await Promise.all(
    AMENITIES.map((a) =>
      prisma.amenity.create({
        data: a,
      })
    )
  );
  console.log(`✓ Created ${amenities.length} amenities`);

  // Create admin user
  console.log("Creating admin user...");
  const adminPassword = await bcrypt.hash("admin123", 12);
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@propertyfinder.sg",
      passwordHash: adminPassword,
      firstName: "Admin",
      lastName: "User",
      role: "ADMIN",
      emailVerified: new Date(),
      isActive: true,
    },
  });
  console.log(`✓ Created admin user: ${adminUser.email}`);

  // Create agents
  console.log("Creating agents...");
  const agents: any[] = [];
  for (let i = 0; i < 10; i++) {
    const agentPassword = await bcrypt.hash("agent123", 12);
    const user = await prisma.user.create({
      data: {
        email: faker.internet.email().toLowerCase(),
        passwordHash: agentPassword,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        phone: `+65 9${faker.string.numeric(3)} ${faker.string.numeric(4)}`,
        avatar: `https://i.pravatar.cc/150?u=${faker.string.uuid()}`,
        role: "AGENT",
        emailVerified: new Date(),
        isActive: true,
      },
    });

    const agent = await prisma.agent.create({
      data: {
        userId: user.id,
        licenseNumber: `CEA-${faker.string.numeric(6)}`,
        agency: faker.helpers.arrayElement(AGENCIES),
        specializations: faker.helpers.arrayElements(
          ["Residential", "Commercial", "Landed", "HDB", "Luxury", "Investment"],
          faker.number.int({ min: 2, max: 4 })
        ),
        bio: faker.lorem.paragraph(),
        yearsExperience: faker.number.int({ min: 1, max: 20 }),
        rating: faker.number.float({ min: 3.5, max: 5, fractionDigits: 1 }),
        reviewCount: faker.number.int({ min: 10, max: 200 }),
        isVerified: true,
      },
    });
    agents.push(agent);
  }
  console.log(`✓ Created ${agents.length} agents`);

  // Create properties
  console.log("Creating 120 properties...");
  for (let i = 0; i < 120; i++) {
    const listingType = faker.helpers.arrayElement([ListingType.SALE, ListingType.RENT]);
    const propertyType = faker.helpers.weightedArrayElement([
      { value: PropertyType.HDB, weight: 4 },
      { value: PropertyType.CONDO, weight: 4 },
      { value: PropertyType.LANDED, weight: 1 },
      { value: PropertyType.COMMERCIAL, weight: 1 },
    ]);
    const district = faker.helpers.arrayElement(SINGAPORE_DISTRICTS);
    const bedrooms = faker.number.int({ min: 1, max: 5 });
    const floorArea = faker.number.int({
      min: propertyType === PropertyType.LANDED ? 1500 : 400,
      max: propertyType === PropertyType.LANDED ? 5000 : 2000,
    });

    // Price based on property type and listing type
    let basePrice: number;
    if (propertyType === PropertyType.HDB) {
      basePrice = faker.number.int({ min: 300000, max: 900000 });
    } else if (propertyType === PropertyType.CONDO) {
      basePrice = faker.number.int({ min: 800000, max: 5000000 });
    } else if (propertyType === PropertyType.LANDED) {
      basePrice = faker.number.int({ min: 3000000, max: 20000000 });
    } else {
      basePrice = faker.number.int({ min: 500000, max: 10000000 });
    }

    const price =
      listingType === ListingType.RENT
        ? faker.number.int({ min: 1800, max: 15000 })
        : basePrice;

    // Generate property name
    let propertyName: string;
    if (propertyType === PropertyType.HDB) {
      propertyName = `${faker.helpers.arrayElement(HDB_NAMES)} - ${bedrooms} Room Flat`;
    } else if (propertyType === PropertyType.CONDO) {
      propertyName = `${faker.helpers.arrayElement(CONDO_NAMES)} - ${bedrooms}BR`;
    } else {
      propertyName = `${faker.location.street()} ${propertyType}`;
    }

    const title = propertyName;
    let slug = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/--+/g, "-")
      .trim();
    slug = `${slug}-${faker.string.alphanumeric(6)}`;

    // Singapore coordinates with variation
    const lat = 1.3521 + (Math.random() - 0.5) * 0.12;
    const lng = 103.8198 + (Math.random() - 0.5) * 0.18;

    const property = await prisma.property.create({
      data: {
        title,
        description: generateDescription(propertyType, bedrooms, floorArea, district.name),
        slug,
        listingType,
        propertyType,
        status: PropertyStatus.ACTIVE,
        price,
        pricePerSqft: Math.round(price / floorArea),
        bedrooms,
        bathrooms: faker.number.int({ min: 1, max: Math.min(bedrooms + 1, 4) }),
        floorArea,
        landArea: propertyType === PropertyType.LANDED ? faker.number.int({ min: 2000, max: 8000 }) : null,
        floor: propertyType !== PropertyType.LANDED ? faker.number.int({ min: 1, max: 40 }) : null,
        totalFloors: propertyType !== PropertyType.LANDED ? faker.number.int({ min: 10, max: 50 }) : null,
        yearBuilt: faker.number.int({ min: 1990, max: 2024 }),
        tenure: faker.helpers.arrayElement([Tenure.FREEHOLD, Tenure.LEASEHOLD_99, Tenure.LEASEHOLD_999]),
        furnishing: faker.helpers.arrayElement([Furnishing.UNFURNISHED, Furnishing.PARTIAL, Furnishing.FULLY_FURNISHED]),
        facing: faker.helpers.arrayElement(["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"]),
        address: `${faker.number.int({ min: 1, max: 999 })} ${faker.location.street()}, Singapore ${faker.string.numeric(6)}`,
        unitNumber: propertyType !== PropertyType.LANDED ? `#${faker.number.int({ min: 1, max: 40 })}-${faker.number.int({ min: 1, max: 99 }).toString().padStart(2, "0")}` : null,
        postalCode: faker.string.numeric(6),
        district: district.name,
        region: district.region,
        latitude: lat,
        longitude: lng,
        views: faker.number.int({ min: 0, max: 5000 }),
        isFeatured: faker.datatype.boolean({ probability: 0.1 }),
        isVerified: faker.datatype.boolean({ probability: 0.8 }),
        availableFrom: faker.date.future(),
        publishedAt: faker.date.recent({ days: 60 }),
        agentId: faker.helpers.arrayElement(agents).id,
      },
    });

    // Add images (3-6 per property)
    const imageCount = faker.number.int({ min: 3, max: 6 });
    const selectedImages = faker.helpers.arrayElements(PROPERTY_IMAGES, imageCount);
    await prisma.propertyImage.createMany({
      data: selectedImages.map((url, index) => ({
        propertyId: property.id,
        url,
        thumbnail: url.replace("w=800", "w=400"),
        order: index,
        isPrimary: index === 0,
      })),
    });

    // Add amenities (3-8 per property)
    const selectedAmenities = faker.helpers.arrayElements(amenities, faker.number.int({ min: 3, max: 8 }));
    await prisma.propertyAmenity.createMany({
      data: selectedAmenities.map((amenity) => ({
        propertyId: property.id,
        amenityId: amenity.id,
      })),
    });

    // Add nearby places
    const nearbyTypes = [NearbyType.MRT, NearbyType.BUS_STOP, NearbyType.SCHOOL, NearbyType.MALL, NearbyType.SUPERMARKET];
    for (const type of nearbyTypes) {
      if (faker.datatype.boolean({ probability: 0.7 })) {
        await prisma.nearbyPlace.create({
          data: {
            propertyId: property.id,
            name: generateNearbyPlaceName(type),
            type,
            distance: faker.number.int({ min: 100, max: 1000 }),
          },
        });
      }
    }

    if ((i + 1) % 20 === 0) {
      console.log(`  Created ${i + 1}/120 properties...`);
    }
  }
  console.log(`✓ Created 120 properties`);

  // Create sample users
  console.log("Creating sample users...");
  for (let i = 0; i < 20; i++) {
    const userPassword = await bcrypt.hash("user123", 12);
    const user = await prisma.user.create({
      data: {
        email: faker.internet.email().toLowerCase(),
        passwordHash: userPassword,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        phone: `+65 9${faker.string.numeric(3)} ${faker.string.numeric(4)}`,
        role: "USER",
        emailVerified: faker.datatype.boolean({ probability: 0.7 }) ? new Date() : null,
        isActive: true,
      },
    });

    // Add random favorites
    const properties = await prisma.property.findMany({
      take: faker.number.int({ min: 0, max: 10 }),
      orderBy: { createdAt: "desc" },
    });

    for (const property of properties) {
      try {
        await prisma.favorite.create({
          data: {
            userId: user.id,
            propertyId: property.id,
          },
        });
      } catch {
        // Skip duplicates
      }
    }
  }
  console.log(`✓ Created 20 sample users with favorites`);

  console.log("\n✅ Database seeded successfully!");
  console.log("\nTest accounts:");
  console.log("  Admin: admin@propertyfinder.sg / admin123");
  console.log("  Agents: [various emails] / agent123");
  console.log("  Users: [various emails] / user123");
}

function generateDescription(propertyType: PropertyType, bedrooms: number, floorArea: number, district: string): string {
  const features = [
    "This stunning property offers modern living at its finest.",
    "Enjoy breathtaking views from your private sanctuary.",
    "Thoughtfully designed for comfortable family living.",
    "Prime location with excellent connectivity.",
    "A rare gem in a prestigious neighborhood.",
  ];

  const amenityPhrases = [
    "Features include a fully equipped kitchen, elegant bathrooms, and spacious bedrooms.",
    "Comes with premium finishes and high ceilings.",
    "Well-maintained with recent renovations.",
    "Natural light floods through large windows.",
    "Perfect for those seeking quality and convenience.",
  ];

  const locationPhrases = [
    `Located in the heart of ${district}, close to amenities and transport.`,
    `Situated in the vibrant ${district} area with easy access to schools and shopping.`,
    `Nestled in peaceful ${district}, perfect for families.`,
    `Prime ${district} location, walking distance to MRT.`,
  ];

  return `${faker.helpers.arrayElement(features)}\n\n${faker.helpers.arrayElement(amenityPhrases)}\n\n${faker.helpers.arrayElement(locationPhrases)}\n\nThis ${bedrooms}-bedroom ${propertyType.toLowerCase()} spans ${floorArea} sqft of well-designed living space. Don't miss this opportunity!`;
}

function generateNearbyPlaceName(type: NearbyType): string {
  const mrtStations = ["Orchard", "Somerset", "Dhoby Ghaut", "City Hall", "Raffles Place", "Marina Bay", "Bayfront", "Tanjong Pagar", "Outram Park", "Tiong Bahru"];
  const schools = ["Anglo-Chinese School", "Raffles Institution", "Nanyang Girls", "Singapore Chinese Girls", "St. Joseph", "CHIJ"];
  const malls = ["VivoCity", "ION Orchard", "Takashimaya", "Paragon", "Bugis Junction", "Suntec City", "Marina Bay Sands", "Plaza Singapura"];
  const supermarkets = ["FairPrice", "Cold Storage", "Giant", "Sheng Siong", "NTUC"];

  switch (type) {
    case NearbyType.MRT:
      return `${faker.helpers.arrayElement(mrtStations)} MRT Station`;
    case NearbyType.BUS_STOP:
      return `Bus Stop (${faker.string.numeric(5)})`;
    case NearbyType.SCHOOL:
      return faker.helpers.arrayElement(schools);
    case NearbyType.MALL:
      return faker.helpers.arrayElement(malls);
    case NearbyType.SUPERMARKET:
      return faker.helpers.arrayElement(supermarkets);
    case NearbyType.HOSPITAL:
      return `${faker.location.city()} Hospital`;
    case NearbyType.PARK:
      return `${faker.location.city()} Park`;
    default:
      return faker.company.name();
  }
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
