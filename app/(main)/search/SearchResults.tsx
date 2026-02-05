"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Grid, List, Map, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyGrid } from "@/components/property/PropertyGrid";
import { SearchBar } from "@/components/search/SearchBar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  PropertyCardData,
  SearchResponse,
  ListingType,
  PropertyType,
  PROPERTY_TYPE_LABELS,
} from "@/types";

interface SearchResultsProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export function SearchResults({ searchParams: initialParams }: SearchResultsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [results, setResults] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">("grid");
  const [showFilters, setShowFilters] = useState(false);

  // Current filters from URL
  const currentFilters = {
    q: searchParams.get("q") || "",
    listingType: searchParams.get("listingType") as ListingType || undefined,
    propertyType: searchParams.get("propertyType") as PropertyType || undefined,
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minBedrooms: searchParams.get("minBedrooms") || "",
    sort: searchParams.get("sort") || "createdAt",
    order: searchParams.get("order") || "desc",
    page: parseInt(searchParams.get("page") || "1"),
  };

  // Fetch results
  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        searchParams.forEach((value, key) => {
          params.set(key, value);
        });

        const response = await fetch(`/api/search?${params.toString()}`);
        const data = await response.json();
        setResults(data);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [searchParams]);

  // Update URL with new filters
  const updateFilters = (newFilters: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    // Reset to page 1 when filters change
    if (!newFilters.page) {
      params.set("page", "1");
    }

    router.push(`/search?${params.toString()}`);
  };

  // Clear all filters
  const clearFilters = () => {
    router.push("/search");
  };

  // Active filter count
  const activeFilterCount = [
    currentFilters.listingType,
    currentFilters.propertyType,
    currentFilters.minPrice,
    currentFilters.maxPrice,
    currentFilters.minBedrooms,
  ].filter(Boolean).length;

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-secondary-200 sticky top-16 z-40">
        <div className="container-custom py-4">
          {/* Search Bar */}
          <div className="mb-4">
            <SearchBar
              variant="compact"
              defaultQuery={currentFilters.q}
              defaultListingType={currentFilters.listingType || ListingType.SALE}
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Listing Type */}
            <div className="flex rounded-lg border border-secondary-200 overflow-hidden">
              <button
                onClick={() => updateFilters({ listingType: "SALE" })}
                className={cn(
                  "px-4 py-2 text-sm font-medium transition-colors",
                  currentFilters.listingType === "SALE" || !currentFilters.listingType
                    ? "bg-primary-600 text-white"
                    : "bg-white text-secondary-600 hover:bg-secondary-50"
                )}
              >
                Buy
              </button>
              <button
                onClick={() => updateFilters({ listingType: "RENT" })}
                className={cn(
                  "px-4 py-2 text-sm font-medium transition-colors",
                  currentFilters.listingType === "RENT"
                    ? "bg-primary-600 text-white"
                    : "bg-white text-secondary-600 hover:bg-secondary-50"
                )}
              >
                Rent
              </button>
            </div>

            {/* Property Type */}
            <Select
              value={currentFilters.propertyType || "all"}
              onValueChange={(value) =>
                updateFilters({ propertyType: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Bedrooms */}
            <Select
              value={currentFilters.minBedrooms || "any"}
              onValueChange={(value) =>
                updateFilters({ minBedrooms: value === "any" ? undefined : value })
              }
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Bedrooms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Beds</SelectItem>
                <SelectItem value="1">1+ Bed</SelectItem>
                <SelectItem value="2">2+ Beds</SelectItem>
                <SelectItem value="3">3+ Beds</SelectItem>
                <SelectItem value="4">4+ Beds</SelectItem>
                <SelectItem value="5">5+ Beds</SelectItem>
              </SelectContent>
            </Select>

            {/* More Filters */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="relative"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            {/* Clear Filters */}
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="w-4 h-4 mr-1" />
                Clear
              </Button>
            )}

            {/* Spacer */}
            <div className="flex-1" />

            {/* Sort */}
            <Select
              value={`${currentFilters.sort}-${currentFilters.order}`}
              onValueChange={(value) => {
                const [sort, order] = value.split("-");
                updateFilters({ sort, order });
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt-desc">Newest First</SelectItem>
                <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="floorArea-desc">Size: Large to Small</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode */}
            <div className="hidden md:flex border border-secondary-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 transition-colors",
                  viewMode === "grid"
                    ? "bg-secondary-100 text-secondary-900"
                    : "text-secondary-500 hover:bg-secondary-50"
                )}
                title="Grid view"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-2 transition-colors",
                  viewMode === "list"
                    ? "bg-secondary-100 text-secondary-900"
                    : "text-secondary-500 hover:bg-secondary-50"
                )}
                title="List view"
              >
                <List className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("map")}
                className={cn(
                  "p-2 transition-colors",
                  viewMode === "map"
                    ? "bg-secondary-100 text-secondary-900"
                    : "text-secondary-500 hover:bg-secondary-50"
                )}
                title="Map view"
              >
                <Map className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="container-custom py-8">
        {/* Results Count */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-secondary-900">
            {isLoading
              ? "Searching..."
              : `${results?.pagination.total || 0} Properties Found`}
          </h1>
          {currentFilters.q && (
            <p className="text-secondary-500">
              Showing results for &quot;{currentFilters.q}&quot;
            </p>
          )}
        </div>

        {/* Property Grid */}
        <PropertyGrid
          properties={results?.data || []}
          isLoading={isLoading}
          columns={viewMode === "list" ? 2 : 3}
          emptyMessage="No properties match your search criteria. Try adjusting your filters."
        />

        {/* Pagination */}
        {results && results.pagination.totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <Button
              variant="outline"
              disabled={currentFilters.page <= 1}
              onClick={() =>
                updateFilters({ page: String(currentFilters.page - 1) })
              }
            >
              Previous
            </Button>
            <span className="flex items-center px-4 text-secondary-600">
              Page {currentFilters.page} of {results.pagination.totalPages}
            </span>
            <Button
              variant="outline"
              disabled={currentFilters.page >= results.pagination.totalPages}
              onClick={() =>
                updateFilters({ page: String(currentFilters.page + 1) })
              }
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
