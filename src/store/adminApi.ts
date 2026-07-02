import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../services/axiosBaseQuery';
import type {
  Product,
  PaginaProduct,
  CreateProductRequest,
  UpdateProductRequest,
  UploadImageRequest,
  ImageDTO,
} from '../models/Product';
import type {
  OrderDetailDTO,
  PaginaOrder,
} from '../models/Order';
import type { UserDetailDTO, PaginaUser } from '../models/User';
import type { VariantTypeDTO, VariantTypeCreateRequest } from '../models/Variant';
import type { VideoReel, CreateVideoRequest, UpdateVideoRequest } from '../models/VideoReel';
import type { EditorialBanner, CreateBannerRequest, UpdateBannerRequest } from '../models/EditorialBanner';
import type { Collection, CollectionCreateRequest, CollectionUpdateRequest } from '../models/Collection';

import {
  productsUrl,
  productImagesUrl,
  tagsUrl,
  variantsUrl,
  videosUrl,
  bannersUrl,
  collectionsUrl,
  ordersUrl,
  usersUrl,
} from '../constants/serviceUrl';

export interface Tag {
  id: number;
  name: string;
  imageURL?: string;
}

// Envelope que el backend wrappea en ApiResponseDTO para Orders y Users
interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

// Tags (cache keys) — RTK Query usa estos para saber qué invalidar
const TAGS = {
  Product: 'Product',
  Order: 'Order',
  User: 'User',
  Variant: 'Variant',
  Tag: 'Tag',
  Video: 'Video',
  Banner: 'Banner',
  Collection: 'Collection',
} as const;

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: axiosBaseQuery,
  tagTypes: Object.values(TAGS),
  // Cache por 60 segundos antes de considerar los datos "stale"
  keepUnusedDataFor: 60,
  endpoints: (builder) => ({

    // ─── PRODUCTS ────────────────────────────────────────────────────────────

    getProducts: builder.query<PaginaProduct, { page?: number; pageSize?: number; search?: string }>({
      query: ({ page = 0, pageSize = 10, search } = {}) => {
        const params: Record<string, string> = {
          page: String(page),
          page_size: String(pageSize),
        };
        if (search?.trim()) params.search = search.trim();
        return { url: productsUrl, params };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.content.map(({ id }) => ({ type: TAGS.Product, id })),
              { type: TAGS.Product, id: 'LIST' },
            ]
          : [{ type: TAGS.Product, id: 'LIST' }],
    }),

    getProductById: builder.query<Product, number>({
      query: (id) => ({ url: `${productsUrl}/${id}` }),
      providesTags: (_result, _error, id) => [{ type: TAGS.Product, id }],
    }),

    createProduct: builder.mutation<Product, CreateProductRequest>({
      query: (body) => ({ url: productsUrl, method: 'POST', data: body }),
      invalidatesTags: [{ type: TAGS.Product, id: 'LIST' }],
    }),

    updateProduct: builder.mutation<Product, { id: number; body: UpdateProductRequest }>({
      query: ({ id, body }) => ({ url: `${productsUrl}/${id}`, method: 'PUT', data: body }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TAGS.Product, id },
        { type: TAGS.Product, id: 'LIST' },
      ],
    }),

    deleteProduct: builder.mutation<void, number>({
      query: (id) => ({ url: `${productsUrl}/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [
        { type: TAGS.Product, id },
        { type: TAGS.Product, id: 'LIST' },
      ],
    }),

    uploadProductImage: builder.mutation<ImageDTO, UploadImageRequest>({
      query: (body) => ({ url: productImagesUrl, method: 'POST', data: body }),
      invalidatesTags: (_result, _error, { productId }) => [{ type: TAGS.Product, id: productId }],
    }),

    deleteProductImage: builder.mutation<void, { imageId: number; productId: number }>({
      query: ({ imageId }) => ({ url: `${productImagesUrl}/${imageId}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, { productId }) => [{ type: TAGS.Product, id: productId }],
    }),

    // ─── TAGS (catálogo) ──────────────────────────────────────────────────────

    getTags: builder.query<Tag[], void>({
      query: () => ({ url: tagsUrl }),
      providesTags: [{ type: TAGS.Tag, id: 'LIST' }],
    }),

    createTag: builder.mutation<Tag, Partial<Tag>>({
      query: (body) => ({ url: tagsUrl, method: 'POST', data: body }),
      invalidatesTags: [{ type: TAGS.Tag, id: 'LIST' }],
    }),

    updateTag: builder.mutation<Tag, Tag>({
      query: (tag) => ({ url: `${tagsUrl}/${tag.id}`, method: 'PUT', data: tag }),
      invalidatesTags: [{ type: TAGS.Tag, id: 'LIST' }],
    }),

    deleteTag: builder.mutation<void, number>({
      query: (id) => ({ url: `${tagsUrl}/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: TAGS.Tag, id: 'LIST' }],
    }),

    // ─── VARIANTS ─────────────────────────────────────────────────────────────

    getVariants: builder.query<VariantTypeDTO[], void>({
      query: () => ({ url: variantsUrl }),
      providesTags: [{ type: TAGS.Variant, id: 'LIST' }],
    }),

    createVariant: builder.mutation<VariantTypeDTO, VariantTypeCreateRequest>({
      query: (body) => ({ url: variantsUrl, method: 'POST', data: body }),
      invalidatesTags: [{ type: TAGS.Variant, id: 'LIST' }],
    }),

    updateVariant: builder.mutation<VariantTypeDTO, { id: number; body: Partial<VariantTypeCreateRequest> }>({
      query: ({ id, body }) => ({ url: `${variantsUrl}/${id}`, method: 'PUT', data: body }),
      invalidatesTags: [{ type: TAGS.Variant, id: 'LIST' }],
    }),

    deleteVariant: builder.mutation<void, number>({
      query: (id) => ({ url: `${variantsUrl}/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: TAGS.Variant, id: 'LIST' }],
    }),

    // ─── ORDERS ───────────────────────────────────────────────────────────────

    getOrders: builder.query<PaginaOrder, { page?: number; pageSize?: number; status?: string }>({
      query: ({ page = 0, pageSize = 10, status } = {}) => {
        const params: Record<string, string> = {
          page: String(page),
          page_size: String(pageSize),
        };
        if (status) params.status = status;
        return { url: ordersUrl, params };
      },
      transformResponse: (response: ApiEnvelope<PaginaOrder>) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.content.map(({ id }) => ({ type: TAGS.Order, id })),
              { type: TAGS.Order, id: 'LIST' },
            ]
          : [{ type: TAGS.Order, id: 'LIST' }],
    }),

    getOrderById: builder.query<OrderDetailDTO, number>({
      query: (id) => ({ url: `${ordersUrl}/${id}` }),
      transformResponse: (response: ApiEnvelope<OrderDetailDTO>) => response.data,
      providesTags: (_result, _error, id) => [{ type: TAGS.Order, id }],
    }),

    updateOrderStatus: builder.mutation<OrderDetailDTO, { id: number; status: string }>({
      query: ({ id, status }) => ({ url: `${ordersUrl}/${id}/status`, method: 'PATCH', params: { status } }),
      transformResponse: (response: ApiEnvelope<OrderDetailDTO>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: TAGS.Order, id },
        { type: TAGS.Order, id: 'LIST' },
      ],
    }),

    // ─── USERS ────────────────────────────────────────────────────────────────

    getUsers: builder.query<PaginaUser, { page?: number; pageSize?: number; search?: string }>({
      query: ({ page = 0, pageSize = 10, search } = {}) => {
        const params: Record<string, string> = {
          page: String(page),
          page_size: String(pageSize),
        };
        if (search?.trim()) params.search = search.trim();
        return { url: usersUrl, params };
      },
      transformResponse: (response: ApiEnvelope<PaginaUser>) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.content.map(({ id }) => ({ type: TAGS.User, id })),
              { type: TAGS.User, id: 'LIST' },
            ]
          : [{ type: TAGS.User, id: 'LIST' }],
    }),

    getUserById: builder.query<UserDetailDTO, number>({
      query: (id) => ({ url: `${usersUrl}/${id}` }),
      transformResponse: (response: ApiEnvelope<UserDetailDTO>) => response.data,
      providesTags: (_result, _error, id) => [{ type: TAGS.User, id }],
    }),

    toggleUserStatus: builder.mutation<UserDetailDTO, number>({
      query: (id) => ({ url: `${usersUrl}/${id}/toggle-status`, method: 'PATCH' }),
      transformResponse: (response: ApiEnvelope<UserDetailDTO>) => response.data,
      invalidatesTags: (_result, _error, id) => [{ type: TAGS.User, id }],
    }),

    updateUserRoles: builder.mutation<UserDetailDTO, { id: number; isStaff: boolean; isSuperuser: boolean }>({
      query: ({ id, ...body }) => ({ url: `${usersUrl}/${id}/roles`, method: 'PATCH', data: body }),
      transformResponse: (response: ApiEnvelope<UserDetailDTO>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: TAGS.User, id }],
    }),

    // ─── VIDEOS ───────────────────────────────────────────────────────────────

    getVideos: builder.query<VideoReel[], void>({
      query: () => ({ url: videosUrl }),
      providesTags: [{ type: TAGS.Video, id: 'LIST' }],
    }),

    getVideoById: builder.query<VideoReel, number>({
      query: (id) => ({ url: `${videosUrl}/${id}` }),
      providesTags: (_result, _error, id) => [{ type: TAGS.Video, id }],
    }),

    createVideo: builder.mutation<VideoReel, CreateVideoRequest>({
      query: (body) => ({ url: videosUrl, method: 'POST', data: body }),
      invalidatesTags: [{ type: TAGS.Video, id: 'LIST' }],
    }),

    updateVideo: builder.mutation<VideoReel, { id: number; body: UpdateVideoRequest }>({
      query: ({ id, body }) => ({ url: `${videosUrl}/${id}`, method: 'PUT', data: body }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TAGS.Video, id },
        { type: TAGS.Video, id: 'LIST' },
      ],
    }),

    deleteVideo: builder.mutation<void, number>({
      query: (id) => ({ url: `${videosUrl}/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: TAGS.Video, id: 'LIST' }],
    }),

    // ─── BANNERS ──────────────────────────────────────────────────────────────

    getBanners: builder.query<EditorialBanner[], void>({
      query: () => ({ url: bannersUrl }),
      providesTags: [{ type: TAGS.Banner, id: 'LIST' }],
    }),

    getBannerById: builder.query<EditorialBanner, number>({
      query: (id) => ({ url: `${bannersUrl}/${id}` }),
      providesTags: (_result, _error, id) => [{ type: TAGS.Banner, id }],
    }),

    createBanner: builder.mutation<EditorialBanner, CreateBannerRequest>({
      query: (body) => ({ url: bannersUrl, method: 'POST', data: body }),
      invalidatesTags: [{ type: TAGS.Banner, id: 'LIST' }],
    }),

    updateBanner: builder.mutation<EditorialBanner, { id: number; body: UpdateBannerRequest }>({
      query: ({ id, body }) => ({ url: `${bannersUrl}/${id}`, method: 'PUT', data: body }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TAGS.Banner, id },
        { type: TAGS.Banner, id: 'LIST' },
      ],
    }),

    deleteBanner: builder.mutation<void, number>({
      query: (id) => ({ url: `${bannersUrl}/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: TAGS.Banner, id: 'LIST' }],
    }),

    // ─── COLLECTIONS ──────────────────────────────────────────────────────────

    getCollections: builder.query<Collection[], void>({
      query: () => ({ url: collectionsUrl }),
      providesTags: [{ type: TAGS.Collection, id: 'LIST' }],
    }),

    getCollectionById: builder.query<Collection, number>({
      query: (id) => ({ url: `${collectionsUrl}/${id}` }),
      providesTags: (_result, _error, id) => [{ type: TAGS.Collection, id }],
    }),

    createCollection: builder.mutation<Collection, CollectionCreateRequest>({
      query: (body) => ({ url: collectionsUrl, method: 'POST', data: body }),
      invalidatesTags: [{ type: TAGS.Collection, id: 'LIST' }],
    }),

    updateCollection: builder.mutation<Collection, { id: number; body: CollectionUpdateRequest }>({
      query: ({ id, body }) => ({ url: `${collectionsUrl}/${id}`, method: 'PUT', data: body }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TAGS.Collection, id },
        { type: TAGS.Collection, id: 'LIST' },
      ],
    }),

    deleteCollection: builder.mutation<void, number>({
      query: (id) => ({ url: `${collectionsUrl}/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: TAGS.Collection, id: 'LIST' }],
    }),
  }),
});

// Hooks auto-generados por RTK Query
export const {
  // Products
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUploadProductImageMutation,
  useDeleteProductImageMutation,
  // Tags
  useGetTagsQuery,
  useCreateTagMutation,
  useUpdateTagMutation,
  useDeleteTagMutation,
  // Variants
  useGetVariantsQuery,
  useCreateVariantMutation,
  useUpdateVariantMutation,
  useDeleteVariantMutation,
  // Orders
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
  // Users
  useGetUsersQuery,
  useGetUserByIdQuery,
  useToggleUserStatusMutation,
  useUpdateUserRolesMutation,
  // Videos
  useGetVideosQuery,
  useGetVideoByIdQuery,
  useCreateVideoMutation,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
  // Banners
  useGetBannersQuery,
  useGetBannerByIdQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  // Collections
  useGetCollectionsQuery,
  useGetCollectionByIdQuery,
  useCreateCollectionMutation,
  useUpdateCollectionMutation,
  useDeleteCollectionMutation,
} = adminApi;
