import httpClient from './httpClient';
import { getToken } from '../utils/tokenManagement';

const BASE_URL = 'http://localhost:8000/API/V1.0';

export interface NotificationDTO {
    id: number;
    recipientScope: string;
    type: 'ORDER_CREATED' | 'ORDER_STATUS_CHANGED' | 'LOW_STOCK' | 'OUT_OF_STOCK';
    title: string;
    message: string;
    relatedEntityType: string;
    relatedEntityId: number;
    relatedVariantId: number | null;
    read: boolean;
    createdAt: string;
}

export interface NotificationPageDTO {
    items: NotificationDTO[];
    nextCursor: number | null;
    hasMore: boolean;
}

const notificationService = {
    getStreamUrl: (): string => {
        const token = getToken();
        return `${BASE_URL}/admin/notifications/stream?token=${token ?? ''}`;
    },

    getNotifications: (cursor: number | null = null, size = 10) =>
        httpClient.get(`/admin/notifications?size=${size}${cursor != null ? `&cursor=${cursor}` : ''}`),

    getUnreadCount: () =>
        httpClient.get('/admin/notifications/unread-count'),

    markAsRead: (id: number) =>
        httpClient.patch(`/admin/notifications/${id}/read`),

    markAllAsRead: () =>
        httpClient.patch('/admin/notifications/read-all'),

    deleteNotification: (id: number) =>
        httpClient.delete(`/admin/notifications/${id}`),
};

export default notificationService;
