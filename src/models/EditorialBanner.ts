export interface EditorialBanner {
    id: number;
    imageUrl: string;
    title: string;
    subtitle?: string;
    linkUrl?: string;
    position: number;
    active: boolean;
    productId?: number;
    productTitle?: string;
    productSlug?: string;
    createdAt: string;
}

export interface CreateBannerRequest {
    imageUrl: string;
    title: string;
    subtitle?: string;
    linkUrl?: string;
    position: number;
    active: boolean;
    productId?: number;
}

export interface UpdateBannerRequest {
    imageUrl?: string;
    title?: string;
    subtitle?: string;
    linkUrl?: string;
    position?: number;
    active?: boolean;
    productId?: number;
}
