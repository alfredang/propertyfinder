import { Suspense } from "react";
import { Metadata } from "next";
import { SearchResults } from "./SearchResults";
import { PropertyCardSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Search Properties",
  description: "Search for properties for sale and rent in Singapore",
};

interface SearchPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <div className="min-h-screen bg-secondary-50">
      <Suspense
        fallback={
          <div className="container-custom py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          </div>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
