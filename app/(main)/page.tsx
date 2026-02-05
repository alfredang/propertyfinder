import Link from "next/link";
import Image from "next/image";
import { Building2, Home, Building, Factory, ArrowRight, CheckCircle } from "lucide-react";
import { SearchBar } from "@/components/search/SearchBar";
import { PropertyGrid } from "@/components/property/PropertyGrid";
import { Button } from "@/components/ui/button";
import { getFeaturedProperties, getRecentProperties } from "@/lib/search";
import { PropertyCardData, PROPERTY_TYPE_LABELS, PropertyType } from "@/types";

const propertyTypes = [
  {
    type: PropertyType.HDB,
    icon: Building2,
    label: PROPERTY_TYPE_LABELS.HDB,
    description: "Public housing flats",
    color: "bg-blue-500",
  },
  {
    type: PropertyType.CONDO,
    icon: Building,
    label: PROPERTY_TYPE_LABELS.CONDO,
    description: "Private condominiums",
    color: "bg-purple-500",
  },
  {
    type: PropertyType.LANDED,
    icon: Home,
    label: PROPERTY_TYPE_LABELS.LANDED,
    description: "Landed properties",
    color: "bg-green-500",
  },
  {
    type: PropertyType.COMMERCIAL,
    icon: Factory,
    label: PROPERTY_TYPE_LABELS.COMMERCIAL,
    description: "Commercial spaces",
    color: "bg-orange-500",
  },
];

const features = [
  "Thousands of verified property listings",
  "Direct contact with property agents",
  "Save favorites and get alerts",
  "Map-based property search",
  "Detailed property information",
  "Free to use",
];

export default async function HomePage() {
  // Fetch featured and recent properties
  let featuredProperties: PropertyCardData[] = [];
  let recentProperties: PropertyCardData[] = [];

  try {
    [featuredProperties, recentProperties] = await Promise.all([
      getFeaturedProperties(6) as Promise<PropertyCardData[]>,
      getRecentProperties(8) as Promise<PropertyCardData[]>,
    ]);
  } catch (error) {
    // Database might not be set up yet
    console.log("Could not fetch properties:", error);
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative gradient-hero text-white py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              Find Your Perfect Home in Singapore
            </h1>
            <p className="text-lg md:text-xl text-blue-100">
              Search thousands of properties for sale and rent across Singapore
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <SearchBar variant="hero" />
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* Property Types */}
      <section className="py-12 md:py-16">
        <div className="container-custom">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-secondary-900 mb-2">
              Browse by Property Type
            </h2>
            <p className="text-secondary-500">
              Find properties that match your lifestyle
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {propertyTypes.map((item) => (
              <Link
                key={item.type}
                href={`/search?propertyType=${item.type}`}
                className="group p-6 rounded-xl border border-secondary-200 hover:border-primary-500 hover:shadow-card-hover transition-all text-center"
              >
                <div
                  className={`w-14 h-14 ${item.color} rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}
                >
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-secondary-900 mb-1">
                  {item.label}
                </h3>
                <p className="text-sm text-secondary-500">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      {featuredProperties.length > 0 && (
        <section className="py-12 md:py-16 bg-secondary-50">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-secondary-900 mb-2">
                  Featured Properties
                </h2>
                <p className="text-secondary-500">
                  Hand-picked properties for you
                </p>
              </div>
              <Link href="/search?featured=true">
                <Button variant="outline">
                  View All
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <PropertyGrid properties={featuredProperties} columns={3} />
          </div>
        </section>
      )}

      {/* Recent Properties */}
      {recentProperties.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-secondary-900 mb-2">
                  Recently Added
                </h2>
                <p className="text-secondary-500">
                  Newest listings on the market
                </p>
              </div>
              <Link href="/search">
                <Button variant="outline">
                  View All
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <PropertyGrid properties={recentProperties} columns={4} />
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-12 md:py-16 bg-primary-600 text-white">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Why Choose PropertyFinder?
              </h2>
              <p className="text-blue-100 mb-8">
                We make finding your perfect property simple and straightforward.
                With our comprehensive database and powerful search tools, your
                dream home is just a few clicks away.
              </p>
              <ul className="space-y-3">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-300 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link href="/search">
                  <Button variant="secondary" size="lg">
                    Start Searching
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative h-80 md:h-96 rounded-xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
                alt="Singapore skyline"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-16">
        <div className="container-custom">
          <div className="bg-secondary-100 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-secondary-900 mb-4">
              Ready to Find Your Dream Home?
            </h2>
            <p className="text-secondary-600 mb-8 max-w-2xl mx-auto">
              Join thousands of happy homeowners who found their perfect property
              through PropertyFinder. Create an account to save favorites, set
              alerts, and more.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg">Create Free Account</Button>
              </Link>
              <Link href="/search">
                <Button variant="outline" size="lg">
                  Browse Properties
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
