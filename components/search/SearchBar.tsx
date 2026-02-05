"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ListingType } from "@/types";

interface SearchBarProps {
  variant?: "hero" | "compact";
  className?: string;
  defaultListingType?: ListingType;
  defaultQuery?: string;
}

export function SearchBar({
  variant = "hero",
  className,
  defaultListingType = ListingType.SALE,
  defaultQuery = "",
}: SearchBarProps) {
  const router = useRouter();
  const [listingType, setListingType] = useState<ListingType>(defaultListingType);
  const [query, setQuery] = useState(defaultQuery);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("listingType", listingType);
    if (query) params.set("q", query);
    router.push(`/search?${params.toString()}`);
  };

  if (variant === "compact") {
    return (
      <form onSubmit={handleSearch} className={cn("flex gap-2", className)}>
        <div className="relative flex-1">
          <Input
            type="text"
            placeholder="Search location, property name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            className="pr-4"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSearch}
      className={cn(
        "bg-white rounded-xl shadow-lg p-4 md:p-6",
        className
      )}
    >
      {/* Listing Type Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setListingType(ListingType.SALE)}
          className={cn(
            "px-4 py-2 rounded-lg font-medium transition-colors",
            listingType === ListingType.SALE
              ? "bg-primary-600 text-white"
              : "bg-secondary-100 text-secondary-600 hover:bg-secondary-200"
          )}
        >
          Buy
        </button>
        <button
          type="button"
          onClick={() => setListingType(ListingType.RENT)}
          className={cn(
            "px-4 py-2 rounded-lg font-medium transition-colors",
            listingType === ListingType.RENT
              ? "bg-primary-600 text-white"
              : "bg-secondary-100 text-secondary-600 hover:bg-secondary-200"
          )}
        >
          Rent
        </button>
      </div>

      {/* Search Input */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
          <input
            type="text"
            placeholder="Search by location, property name, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-14 pl-12 pr-4 rounded-lg border border-secondary-200 text-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
          />
        </div>
        <Button type="submit" size="xl" className="md:w-40">
          <Search className="w-5 h-5 mr-2" />
          Search
        </Button>
      </div>

      {/* Quick Filters */}
      <div className="mt-4 flex flex-wrap gap-2">
        <QuickFilterButton
          onClick={() => router.push(`/search?listingType=${listingType}&propertyType=HDB`)}
        >
          HDB
        </QuickFilterButton>
        <QuickFilterButton
          onClick={() => router.push(`/search?listingType=${listingType}&propertyType=CONDO`)}
        >
          Condo
        </QuickFilterButton>
        <QuickFilterButton
          onClick={() => router.push(`/search?listingType=${listingType}&propertyType=LANDED`)}
        >
          Landed
        </QuickFilterButton>
        <QuickFilterButton
          onClick={() => router.push(`/search?listingType=${listingType}&minBedrooms=3`)}
        >
          3+ Bedrooms
        </QuickFilterButton>
        <QuickFilterButton
          onClick={() => router.push(`/search?listingType=${listingType}&maxPrice=${listingType === ListingType.SALE ? 1000000 : 3000}`)}
        >
          {listingType === ListingType.SALE ? "Under $1M" : "Under $3K/mo"}
        </QuickFilterButton>
      </div>
    </form>
  );
}

function QuickFilterButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-1.5 text-sm rounded-full border border-secondary-200 text-secondary-600 hover:border-primary-500 hover:text-primary-600 transition-colors"
    >
      {children}
    </button>
  );
}
