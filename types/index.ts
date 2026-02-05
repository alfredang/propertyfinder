import {
  Property,
  PropertyImage,
  Agent,
  User,
  Amenity,
  NearbyPlace,
  ListingType,
  PropertyType,
  PropertyStatus,
  Tenure,
  Furnishing,
  NearbyType,
  AmenityCategory,
  UserRole,
} from "@prisma/client";

// Re-export Prisma enums
export {
  ListingType,
  PropertyType,
  PropertyStatus,
  Tenure,
  Furnishing,
  NearbyType,
  AmenityCategory,
  UserRole,
};

// Extended types with relations
export type PropertyWithRelations = Property & {
  images: PropertyImage[];
  agent: AgentWithUser;
  amenities: { amenity: Amenity }[];
  nearbyPlaces: NearbyPlace[];
  _count?: {
    favorites: number;
  };
};

export type PropertyCardData = Property & {
  images: Pick<PropertyImage, "id" | "url" | "thumbnail">[];
  agent: {
    user: Pick<User, "firstName" | "lastName" | "avatar">;
    agency: string;
  };
};

export type AgentWithUser = Agent & {
  user: Pick<User, "id" | "firstName" | "lastName" | "email" | "phone" | "avatar">;
};

export type UserProfile = Pick<
  User,
  "id" | "email" | "firstName" | "lastName" | "phone" | "avatar" | "role"
>;

// Search and Filter types
export interface SearchFilters {
  q?: string;
  listingType?: ListingType;
  propertyType?: PropertyType | PropertyType[];
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  maxBedrooms?: number;
  minBathrooms?: number;
  maxBathrooms?: number;
  minFloorArea?: number;
  maxFloorArea?: number;
  district?: string;
  region?: string;
  amenities?: string[];
  furnishing?: Furnishing;
  tenure?: Tenure;
  // Geospatial
  lat?: number;
  lng?: number;
  radius?: number; // in km
  // Bounds for map
  north?: number;
  south?: number;
  east?: number;
  west?: number;
}

export interface SearchParams extends SearchFilters {
  sort?: "price" | "createdAt" | "floorArea";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SearchResponse extends PaginatedResponse<PropertyCardData> {
  aggregations?: {
    priceRange: {
      min: number;
      max: number;
      avg: number;
    };
    propertyTypes: {
      type: PropertyType;
      count: number;
    }[];
    districts: {
      district: string;
      count: number;
    }[];
  };
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

// Form types
export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface PropertyFormData {
  title: string;
  description: string;
  listingType: ListingType;
  propertyType: PropertyType;
  price: number;
  bedrooms: number;
  bathrooms: number;
  floorArea: number;
  landArea?: number;
  floor?: number;
  totalFloors?: number;
  yearBuilt?: number;
  tenure?: Tenure;
  furnishing?: Furnishing;
  facing?: string;
  address: string;
  unitNumber?: string;
  postalCode: string;
  district: string;
  region: string;
  latitude: number;
  longitude: number;
  amenityIds?: string[];
  images?: File[];
}

// Map types
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapCenter {
  lat: number;
  lng: number;
}

export interface MapViewState {
  latitude: number;
  longitude: number;
  zoom: number;
}

// Singapore specific data
export interface SingaporeDistrict {
  code: string;
  name: string;
  region: string;
}

export const SINGAPORE_DISTRICTS: SingaporeDistrict[] = [
  { code: "D01", name: "Raffles Place, Cecil, Marina", region: "Central" },
  { code: "D02", name: "Anson, Tanjong Pagar", region: "Central" },
  { code: "D03", name: "Queenstown, Tiong Bahru", region: "Central" },
  { code: "D04", name: "Telok Blangah, Harbourfront", region: "Central" },
  { code: "D05", name: "Pasir Panjang, Clementi", region: "West" },
  { code: "D06", name: "High Street, Beach Road", region: "Central" },
  { code: "D07", name: "Middle Road, Golden Mile", region: "Central" },
  { code: "D08", name: "Little India, Farrer Park", region: "Central" },
  { code: "D09", name: "Orchard, Cairnhill", region: "Central" },
  { code: "D10", name: "Ardmore, Bukit Timah", region: "Central" },
  { code: "D11", name: "Watten Estate, Novena", region: "Central" },
  { code: "D12", name: "Balestier, Toa Payoh", region: "Central" },
  { code: "D13", name: "Macpherson, Braddell", region: "Central" },
  { code: "D14", name: "Geylang, Eunos", region: "East" },
  { code: "D15", name: "Katong, Joo Chiat", region: "East" },
  { code: "D16", name: "Bedok, Upper East Coast", region: "East" },
  { code: "D17", name: "Loyang, Changi", region: "East" },
  { code: "D18", name: "Tampines, Pasir Ris", region: "East" },
  { code: "D19", name: "Serangoon, Hougang", region: "North-East" },
  { code: "D20", name: "Bishan, Ang Mo Kio", region: "Central" },
  { code: "D21", name: "Upper Bukit Timah", region: "West" },
  { code: "D22", name: "Jurong", region: "West" },
  { code: "D23", name: "Hillview, Bukit Panjang", region: "West" },
  { code: "D24", name: "Lim Chu Kang, Tengah", region: "West" },
  { code: "D25", name: "Kranji, Woodlands", region: "North" },
  { code: "D26", name: "Upper Thomson", region: "North" },
  { code: "D27", name: "Yishun, Sembawang", region: "North" },
  { code: "D28", name: "Seletar", region: "North-East" },
];

export const SINGAPORE_REGIONS = ["Central", "East", "West", "North", "North-East"];

// Price ranges for filters
export const PRICE_RANGES = {
  SALE: {
    min: 100000,
    max: 50000000,
    step: 50000,
    default: [500000, 2000000],
  },
  RENT: {
    min: 500,
    max: 50000,
    step: 100,
    default: [2000, 5000],
  },
};

// Property type labels
export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  HDB: "HDB",
  CONDO: "Condominium",
  LANDED: "Landed",
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
};

// Furnishing labels
export const FURNISHING_LABELS: Record<Furnishing, string> = {
  UNFURNISHED: "Unfurnished",
  PARTIAL: "Partially Furnished",
  FULLY_FURNISHED: "Fully Furnished",
};

// Tenure labels
export const TENURE_LABELS: Record<Tenure, string> = {
  FREEHOLD: "Freehold",
  LEASEHOLD_99: "99-year Leasehold",
  LEASEHOLD_999: "999-year Leasehold",
};
