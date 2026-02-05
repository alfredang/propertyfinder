import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Bed,
  Bath,
  Maximize,
  MapPin,
  Calendar,
  Eye,
  Heart,
  Share2,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Building,
  Home,
  Clock,
  CheckCircle,
} from "lucide-react";
import { getPropertyById } from "@/lib/search";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  formatPrice,
  formatArea,
  formatDate,
  formatRelativeTime,
  getInitials,
} from "@/lib/utils";
import {
  ListingType,
  PROPERTY_TYPE_LABELS,
  FURNISHING_LABELS,
  TENURE_LABELS,
} from "@/types";

interface PropertyPageProps {
  params: { id: string };
}

export async function generateMetadata({
  params,
}: PropertyPageProps): Promise<Metadata> {
  const property = await getPropertyById(params.id);

  if (!property) {
    return { title: "Property Not Found" };
  }

  const isRent = property.listingType === ListingType.RENT;
  const title = `${property.title} - ${property.bedrooms} Bed ${PROPERTY_TYPE_LABELS[property.propertyType]} for ${isRent ? "Rent" : "Sale"} in ${property.district}`;
  const description = `${property.bedrooms} bedroom ${PROPERTY_TYPE_LABELS[property.propertyType].toLowerCase()} for ${isRent ? "rent" : "sale"} at ${property.address}. ${formatArea(property.floorArea)}. Price: ${formatPrice(Number(property.price), isRent)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: property.images?.map((img) => ({
        url: img.url,
        width: 1200,
        height: 630,
        alt: property.title,
      })),
    },
  };
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const property = await getPropertyById(params.id);

  if (!property) {
    notFound();
  }

  const isRent = property.listingType === ListingType.RENT;
  const primaryImage = property.images[0];

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description,
    url: `${process.env.NEXT_PUBLIC_APP_URL}/properties/${property.id}`,
    datePosted: property.createdAt,
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressLocality: property.district,
      addressRegion: property.region,
      postalCode: property.postalCode,
      addressCountry: "SG",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: property.latitude,
      longitude: property.longitude,
    },
    offers: {
      "@type": "Offer",
      price: Number(property.price),
      priceCurrency: "SGD",
    },
    numberOfRooms: property.bedrooms,
    numberOfBathroomsTotal: property.bathrooms,
    floorSize: {
      "@type": "QuantitativeValue",
      value: property.floorArea,
      unitCode: "FTK",
    },
    image: property.images?.map((img) => img.url),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-secondary-50">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-secondary-200">
          <div className="container-custom py-3">
            <nav className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-secondary-500 hover:text-primary-600">
                Home
              </Link>
              <span className="text-secondary-300">/</span>
              <Link
                href={`/search?listingType=${property.listingType}`}
                className="text-secondary-500 hover:text-primary-600"
              >
                {isRent ? "Rent" : "Buy"}
              </Link>
              <span className="text-secondary-300">/</span>
              <Link
                href={`/search?listingType=${property.listingType}&district=${encodeURIComponent(property.district)}`}
                className="text-secondary-500 hover:text-primary-600"
              >
                {property.district}
              </Link>
              <span className="text-secondary-300">/</span>
              <span className="text-secondary-900 font-medium truncate max-w-[200px]">
                {property.title}
              </span>
            </nav>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="bg-secondary-900">
          <div className="container-custom py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[500px]">
              {/* Main Image */}
              <div className="relative aspect-video md:aspect-auto md:row-span-2 rounded-lg overflow-hidden">
                {primaryImage ? (
                  <Image
                    src={primaryImage.url}
                    alt={property.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-secondary-800 flex items-center justify-center text-secondary-500">
                    No image available
                  </div>
                )}
              </div>

              {/* Secondary Images */}
              {property.images.slice(1, 5).map((image, index) => (
                <div
                  key={image.id}
                  className="relative aspect-video rounded-lg overflow-hidden hidden md:block"
                >
                  <Image
                    src={image.url}
                    alt={`${property.title} - Image ${index + 2}`}
                    fill
                    className="object-cover"
                  />
                  {index === 3 && property.images.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white text-lg font-medium">
                        +{property.images.length - 5} more
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container-custom py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={isRent ? "rent" : "sale"}>
                        {isRent ? "For Rent" : "For Sale"}
                      </Badge>
                      <Badge variant="secondary">
                        {PROPERTY_TYPE_LABELS[property.propertyType]}
                      </Badge>
                      {property.isFeatured && (
                        <Badge variant="featured">Featured</Badge>
                      )}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-secondary-900">
                      {property.title}
                    </h1>
                    <div className="flex items-center gap-1 text-secondary-500 mt-2">
                      <MapPin className="w-4 h-4" />
                      <span>{property.address}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon">
                      <Heart className="w-5 h-5" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-primary-600">
                    {formatPrice(Number(property.price), isRent)}
                  </span>
                  {property.pricePerSqft && (
                    <span className="text-secondary-500">
                      ({formatPrice(Number(property.pricePerSqft))}/sqft)
                    </span>
                  )}
                </div>
              </div>

              {/* Key Details */}
              <Card>
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Bed className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm text-secondary-500">Bedrooms</p>
                        <p className="font-semibold">{property.bedrooms}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Bath className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm text-secondary-500">Bathrooms</p>
                        <p className="font-semibold">{property.bathrooms}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Maximize className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm text-secondary-500">Floor Area</p>
                        <p className="font-semibold">{formatArea(property.floorArea)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Building className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm text-secondary-500">Floor</p>
                        <p className="font-semibold">
                          {property.floor
                            ? `${property.floor}/${property.totalFloors || "?"}`
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-secondary-600 whitespace-pre-line">
                    {property.description}
                  </p>
                </CardContent>
              </Card>

              {/* Property Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Property Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <DetailRow label="Property Type" value={PROPERTY_TYPE_LABELS[property.propertyType]} />
                    <DetailRow label="Listing Type" value={isRent ? "For Rent" : "For Sale"} />
                    {property.tenure && (
                      <DetailRow label="Tenure" value={TENURE_LABELS[property.tenure]} />
                    )}
                    {property.furnishing && (
                      <DetailRow label="Furnishing" value={FURNISHING_LABELS[property.furnishing]} />
                    )}
                    {property.yearBuilt && (
                      <DetailRow label="Year Built" value={property.yearBuilt.toString()} />
                    )}
                    {property.facing && (
                      <DetailRow label="Facing" value={property.facing} />
                    )}
                    {property.landArea && (
                      <DetailRow label="Land Area" value={formatArea(property.landArea)} />
                    )}
                    <DetailRow label="District" value={property.district} />
                    <DetailRow label="Region" value={property.region} />
                    <DetailRow label="Postal Code" value={property.postalCode} />
                  </div>
                </CardContent>
              </Card>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Amenities & Facilities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {property.amenities.map(({ amenity }) => (
                        <div
                          key={amenity.id}
                          className="flex items-center gap-2 text-secondary-600"
                        >
                          <CheckCircle className="w-4 h-4 text-success-500" />
                          <span>{amenity.name}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Nearby Places */}
              {property.nearbyPlaces.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Nearby Amenities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {property.nearbyPlaces.map((place) => (
                        <div
                          key={place.id}
                          className="flex items-center justify-between py-2 border-b border-secondary-100 last:border-0"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-secondary-100 rounded-full flex items-center justify-center">
                              <MapPin className="w-4 h-4 text-secondary-600" />
                            </div>
                            <div>
                              <p className="font-medium text-secondary-900">
                                {place.name}
                              </p>
                              <p className="text-sm text-secondary-500">
                                {place.type.replace("_", " ")}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm text-secondary-500">
                            {place.distance}m away
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Agent Card */}
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Listed By</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <Avatar className="w-16 h-16">
                      {property.agent.user.avatar ? (
                        <AvatarImage
                          src={property.agent.user.avatar}
                          alt={property.agent.user.firstName}
                        />
                      ) : null}
                      <AvatarFallback className="text-lg">
                        {getInitials(
                          property.agent.user.firstName,
                          property.agent.user.lastName
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-secondary-900">
                        {property.agent.user.firstName} {property.agent.user.lastName}
                      </h3>
                      <p className="text-sm text-secondary-500">
                        {property.agent.agency}
                      </p>
                      {property.agent.isVerified && (
                        <Badge variant="success" className="mt-1">
                          Verified Agent
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-secondary-600">
                      <Phone className="w-4 h-4" />
                      <span>{property.agent.user.phone || "Contact via form"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-secondary-600">
                      <Mail className="w-4 h-4" />
                      <span>{property.agent.user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-secondary-600">
                      <Clock className="w-4 h-4" />
                      <span>{property.agent.yearsExperience} years experience</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button className="w-full">Contact Agent</Button>
                    <Button variant="outline" className="w-full">
                      Schedule Viewing
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Listing Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm text-secondary-500">
                    <div className="flex items-center justify-between">
                      <span>Listed</span>
                      <span>{formatRelativeTime(property.publishedAt || property.createdAt)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Views</span>
                      <span>{property.views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Property ID</span>
                      <span className="font-mono">{property.id.slice(0, 8)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-secondary-100">
      <span className="text-secondary-500">{label}</span>
      <span className="font-medium text-secondary-900">{value}</span>
    </div>
  );
}
