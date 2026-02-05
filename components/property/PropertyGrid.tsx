"use client";

import { PropertyCard } from "./PropertyCard";
import { PropertyCardSkeleton } from "@/components/ui/skeleton";
import { PropertyCardData } from "@/types";

interface PropertyGridProps {
  properties: PropertyCardData[];
  isLoading?: boolean;
  onFavorite?: (id: string) => void;
  favoriteIds?: string[];
  emptyMessage?: string;
  columns?: 2 | 3 | 4;
}

export function PropertyGrid({
  properties,
  isLoading,
  onFavorite,
  favoriteIds = [],
  emptyMessage = "No properties found",
  columns = 3,
}: PropertyGridProps) {
  const gridCols = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  };

  if (isLoading) {
    return (
      <div className={`grid ${gridCols[columns]} gap-6`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-secondary-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`grid ${gridCols[columns]} gap-6`}>
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          onFavorite={onFavorite}
          isFavorited={favoriteIds.includes(property.id)}
        />
      ))}
    </div>
  );
}
