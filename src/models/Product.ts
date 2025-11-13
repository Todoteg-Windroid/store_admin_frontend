export interface SizeDTO {
    id: number;
    name: string;
}

export interface ColorDTO {
    id: number;
    name: string;
}

export interface TagDTO {
    id: number;
    name: string;
    imageURL?: string;
}

export interface ImageDTO {
    id: number;
    url: string;
}

export interface Product {
    id: number;
    title: string;
    price: string;
    description: string;
    slug: string;
    stock: number;
    status: 'draft' | 'published';
    published: string;
    sizes: SizeDTO[];
    colors: ColorDTO[];
    tags: TagDTO[];
    images: ImageDTO[];
}

export interface PaginaProduct {
    content: Product[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        sort: {
            empty: boolean;
            sorted: boolean;
            unsorted: boolean;
        };
        offset: number;
        paged: boolean;
        unpaged: boolean;
    };
    last: boolean;
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    sort: {
        empty: boolean;
        sorted: boolean;
        unsorted: boolean;
    };
    first: boolean;
    numberOfElements: number;
    empty: boolean;
}

export interface CreateProductRequest {
    title: string;
    price: number;
    description: string;
    slug: string;
    stock: number;
    status: 'draft' | 'published';
    sizeIds: number[];
    colorIds: number[];
    tagIds: number[];
}

export interface UpdateProductRequest {
    title?: string;
    price?: number;
    description?: string;
    slug?: string;
    stock?: number;
    status?: 'draft' | 'published';
    sizeIds?: number[];
    colorIds?: number[];
    tagIds?: number[];
}

export interface UploadImageRequest {
    productId: number;
    imageBase64: string;
}