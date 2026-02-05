"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Bed, Bath, Maximize, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatArea, cn } from "@/lib/utils";
import { PropertyCardData, ListingType } from "@/types";

interface PropertyCardProps {
  property: PropertyCardData;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
  className?: string;
}

export function PropertyCard({
  property,
  onFavorite,
  isFavorited = false,
  className,
}: PropertyCardProps) {
  const primaryImage = property.images[0];
  const isRent = property.listingType === ListingType.RENT;

  return (
    <Link
      href={`/properties/${property.id}`}
      className={cn("property-card block overflow-hidden group", className)}
    >
      {/* Image */}
      <div className="relative aspect-property overflow-hidden bg-secondary-100">
        {primaryImage ? (
          <Image
            src={primaryImage.thumbnail || primaryImage.url}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-secondary-400">
            No image
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={isRent ? "rent" : "sale"}>
            {isRent ? "For Rent" : "For Sale"}
          </Badge>
          {property.isFeatured && <Badge variant="featured">Featured</Badge>}
        </div>

        {/* Favorite button */}
        {onFavorite && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onFavorite(property.id);
            }}
            className={cn(
              "absolute top-3 right-3 p-2 rounded-full transition-all",
              "bg-white/90 hover:bg-white shadow-sm",
              isFavorited && "text-error-500"
            )}
            aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart
              className={cn("w-5 h-5", isFavorited && "fill-current")}
            />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Price */}
        <div className="mb-2">
          <span className={cn("price-tag", isRent && "price-tag-rent")}>
            {formatPrice(Number(property.price), isRent)}
          </span>
          {property.pricePerSqft && (
            <span className="text-sm text-secondary-500 ml-2">
              ({formatPrice(Number(property.pricePerSqft))}/sqft)
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-secondary-900 line-clamp-1 mb-1 group-hover:text-primary-600 transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1 text-sm text-secondary-500 mb-3">
          <MapPin className="w-4 h-4 flex-shrink-0" />
          <span className="line-clamp-1">{property.district}</span>
        </div>

        {/* Specs */}
        <div className="flex items-center gap-4 text-sm text-secondary-600">
          <div className="flex items-center gap-1">
            <Bed className="w-4 h-4" />
            <span>{property.bedrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="w-4 h-4" />
            <span>{property.bathrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Maximize className="w-4 h-4" />
            <span>{formatArea(property.floorArea)}</span>
          </div>
        </div>

        {/* Agent */}
        {property.agent && (
          <div className="mt-3 pt-3 border-t border-secondary-100 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-secondary-200 flex items-center justify-center text-xs font-medium text-secondary-600">
              {property.agent.user.firstName[0]}
            </div>
            <span className="text-xs text-secondary-500">
              {property.agent.user.firstName} {property.agent.user.lastName} • {property.agent.agency}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
