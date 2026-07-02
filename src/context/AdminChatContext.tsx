import React, { createContext, useContext, useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getToken, isTokenExpired, getRefreshToken, isRefreshTokenExpired, setToken, setRefreshToken } from '../utils/tokenManagement';
import { refreshTokenUrl } from '../constants/serviceUrl';

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8081/chat-socket';
const CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL || 'http://localhost:8081/api';

interface ChatUser {
    name?: string;
    email?: string;
    status?: boolean;
    storeUserId?: number;
}

interface ChatMessage {
    id?: string;
    type: string;
    sender: string;
    recipient: string;
    content: string;
    date?: string;
    isRead?: boolean;
    productName?: string;
    productImage?: string;
    productPrice?: number;
    productSlug?: string;
    variantDetails?: string;
}

interface AdminChatContextType {
    connected: boolean;
    contacts: ChatUser[];
    currentChat: string | null;
    messages: ChatMessage[];
    joinChat: (recipientEmail: string) => void;
    leaveChat: () => void;
    sendMessage: (content: string) => void;
    getMyEmail: () => string | null;
}

/**
 * Ensures a valid access token is available before WS/REST calls.
 * If the current token is expired but the refresh token is still valid,
 * it calls the refresh endpoint to obtain a new pair of tokens.
 * Returns the valid access token or null if no authentication is possible.
 *
 * Singleton: concurrent calls reuse the same in-flight refresh request
 * to avoid duplicate token refreshes (e.g. React 19 StrictMode double-mount).
 */
let _refreshPromise: Promise<string | null> | null = null;

async function ensureToken(): Promise<string | null> {
    const token = getToken();
    if (token && !isTokenExpired(token)) return token;

    // Access token missing or expired — try refreshing
    if (isRefreshTokenExpired()) return null;

    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    // Reuse in-flight refresh to prevent duplicate requests
    if (_refreshPromise) return _refreshPromise;

    _refreshPromise = (async () => {
        try {
            const response = await fetch(`http://localhost:8000/API/V1.0${refreshTokenUrl}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh: refreshToken }),
            });

            if (!response.ok) return null;

            const { access: accessToken, refresh: newRefreshToken } = await response.json();

            const decodedAccess: any = jwtDecode(accessToken);
            const decodedRefresh: any = jwtDecode(newRefreshToken);

            setToken(accessToken, new Date(decodedAccess.exp * 1000));
            setRefreshToken(newRefreshToken, new Date(decodedRefresh.exp * 1000));

            return accessToken;
        } catch (e) {
            console.warn('Chat: failed to refresh token', e);
            return null;
        } finally {
            _refreshPromise = null;
        }
    })();

    return _refreshPromise;
}

const AdminChatContext = createContext<AdminChatContextType | null>(null);

export function AdminChatProvider({ children }: { children: React.ReactNode }) {
    const [connected, setConnected] = useState(false);
    const [contacts, setContacts] = useState<ChatUser[]>([]);
    const [currentChat, setCurrentChat] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const getMyEmail = useCallback((): string | null => {
        const token = getToken();
        if (!token) return null;
        try { return (jwtDecode(token) as any).sub || null; } catch { return null; }
    }, []);

    const wsRef = useRef<WebSocket | null>(null);
    const joinedRef = useRef(false);
    const currentChatRef = useRef<string | null>(null);
    const contactsRef = useRef<ChatUser[]>([]);
    const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const reconnectAttempts = useRef(0);
    const MAX_RECONNECT = 5;
    const intentionalClose = useRef(false);

    useEffect(() => { currentChatRef.current = currentChat; }, [currentChat]);

    const connectWs = useCallback(async () => {
        intentionalClose.current = false;

        if (wsRef.current?.readyState === WebSocket.OPEN ||
            wsRef.current?.readyState === WebSocket.CONNECTING) return;

        const token = await ensureToken();
        if (!token) {
            console.warn('Chat: no valid token available, skipping connection');
            return;
        }

        const ws = new WebSocket(`${CHAT_WS_URL}?token=${token}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setConnected(true);
            reconnectAttempts.current = 0;
            ws.send(JSON.stringify({ type: 'JOIN', username: 'Admin' }));
            joinedRef.current = true;
        };

        ws.onmessage = (event: MessageEvent) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type && ['CHAT', 'JOIN_CHAT', 'LEAVE_CHAT'].includes(data.type)) {
                    if (data.type === 'CHAT') {
                        setMessages(prev => {
                            const exists = prev.some(m => m.id && m.id === data.id);
                            if (exists) return prev.map(m => m.id === data.id ? data : m);
                            return [...prev, data];
                        });
                    }
                } else if (data.name !== undefined || data.email !== undefined) {
                    // Real-time contact update (status change or new contact from first message)
                    setContacts(prev => {
                        const idx = prev.findIndex(c => c.email === data.email);
                        let next;
                        if (idx >= 0) {
                            next = [...prev];
                            next[idx] = { ...prev[idx], ...data };
                        } else {
                            next = [...prev, data];
                        }
                        contactsRef.current = next;
                        return next;
                    });
                }
            } catch (e) {
                console.warn('Chat: failed to parse message', e);
            }
        };

        ws.onerror = () => {
            console.error('Chat WebSocket error — closing connection');
            ws.close();
        };
        ws.onclose = (event: CloseEvent) => {
            setConnected(false);
            wsRef.current = null;
            joinedRef.current = false;

            if (intentionalClose.current) return;
            if (event.code === 1000) return;

            reconnectAttempts.current += 1;
            if (reconnectAttempts.current > MAX_RECONNECT) {
                console.warn(`Chat: max reconnect attempts (${MAX_RECONNECT}) reached — giving up`);
                return;
            }

            const delay = Math.min(3000 * Math.pow(2, reconnectAttempts.current - 1), 30000);
            if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
            reconnectTimer.current = setTimeout(async () => {
                const t = await ensureToken();
                if (t) connectWs();
            }, delay);
        };
    }, []);

    // Connect on mount (DashboardLayout = authenticated).
    // Uses a `cancelled` closure to survive React 19 StrictMode double-mount:
    // mount1 → await suspends → unmount cleanup sets cancelled=true → mount2 starts fresh.
    useEffect(() => {
        let cancelled = false;

        const init = async () => {
            // Fetch contacts (fire-and-forget style but still check cancelled)
            const contactToken = await ensureToken();
            if (cancelled) return;
            if (contactToken) {
                try {
                    const res = await fetch(`${CHAT_API_URL}/contacts`, {
                        headers: { Authorization: `Bearer ${contactToken}` },
                    });
                    if (cancelled) return;
                    if (res.ok) {
                        const data: ChatUser[] = await res.json();
                        if (cancelled) return;
                        setContacts(data);
                        contactsRef.current = data;
                    }
                } catch (e) {
                    console.warn('Chat: failed to fetch contacts', e);
                }
            }

            // Connect WebSocket
            if (cancelled) return;
            connectWs();
        };

        init();

        return () => {
            cancelled = true;
            if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
            reconnectTimer.current = null;
            intentionalClose.current = true;
            const ws = wsRef.current;
            if (ws) {
                ws.onclose = null;
                // Leave active conversation before disconnecting
                if (currentChatRef.current && joinedRef.current) {
                    try {
                        ws.send(JSON.stringify({
                            type: 'LEAVE_CHAT',
                            sender: getMyEmail() || '',
                            recipient: currentChatRef.current,
                        }));
                    } catch {}
                }
                if (joinedRef.current) {
                    try { ws.send(JSON.stringify({ type: 'LEAVE', sender: getMyEmail() })); } catch {}
                }
                ws.close();
                wsRef.current = null;
            }
            setConnected(false);
            joinedRef.current = false;
        };
    }, [connectWs, getMyEmail]);

    const joinChat = useCallback((recipientEmail: string) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        if (currentChatRef.current) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: getMyEmail() || '',
                recipient: currentChatRef.current,
            }));
        }

        setCurrentChat(recipientEmail);
        setMessages([]);

        ws.send(JSON.stringify({
            type: 'JOIN_CHAT',
            sender: getMyEmail() || '',
            recipient: recipientEmail,
        }));
    }, [getMyEmail]);

    const leaveChat = useCallback(() => {
        const ws = wsRef.current;
        if (currentChatRef.current && ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: getMyEmail() || '',
                recipient: currentChatRef.current,
            }));
        }
        setCurrentChat(null);
        setMessages([]);
    }, [getMyEmail]);

    const sendMessage = useCallback((content: string) => {
        const ws = wsRef.current;
        if (!ws || !currentChatRef.current || ws.readyState !== WebSocket.OPEN || !content.trim()) return;

        ws.send(JSON.stringify({
            type: 'CHAT',
            sender: getMyEmail() || '',
            recipient: currentChatRef.current,
            content: content.trim(),
        }));
    }, [getMyEmail]);

    const value = useMemo<AdminChatContextType>(() => ({
        connected, contacts, currentChat, messages,
        joinChat, leaveChat, sendMessage, getMyEmail,
    }), [connected, contacts, currentChat, messages, joinChat, leaveChat, sendMessage, getMyEmail]);

    return (
        <AdminChatContext.Provider value={value}>
            {children}
        </AdminChatContext.Provider>
    );
}

export function useAdminChat() {
    const ctx = useContext(AdminChatContext);
    if (!ctx) throw new Error('useAdminChat must be used within AdminChatProvider');
    return ctx;
}
