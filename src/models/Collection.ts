export interface CollectionFilters {
    tagNames: string[];
    minPrice: number | null;
    maxPrice: number | null;
    type: 'product' | 'service' | null;
    sort: 'price-low' | 'price-high' | 'latest';
}

export interface Collection {
    id: number;
    slug: string;
    title: string;
    description?: string;
    heroImageUrl?: string;
    active: boolean;
    position: number;
    filters: CollectionFilters;
    createdAt: string;
}

export interface CollectionCreateRequest {
    slug: string;
    title: string;
    description?: string;
    heroImageUrl?: string;
    active: boolean;
    position: number;
    filters: CollectionFilters;
}

export interface CollectionUpdateRequest {
    slug?: string;
    title?: string;
    description?: string;
    heroImageUrl?: string;
    active?: boolean;
    position?: number;
    filters?: CollectionFilters;
}
