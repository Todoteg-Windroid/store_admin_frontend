import React, { useState, useEffect, useRef, useCallback } from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { getToken, isTokenExpired } from '../utils/tokenManagement';

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL || 'ws://localhost:8081/chat-socket';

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
}

export default function ChatPage() {
    const [connected, setConnected] = useState(false);
    const [contacts, setContacts] = useState<ChatUser[]>([]);
    const [currentChat, setCurrentChat] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');

    const wsRef = useRef<WebSocket | null>(null);
    const currentChatRef = useRef<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => { currentChatRef.current = currentChat; }, [currentChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleWsMessage = useCallback((event: MessageEvent) => {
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
                setContacts(prev => {
                    const idx = prev.findIndex(c => c.email === data.email);
                    if (idx >= 0) {
                        const updated = [...prev];
                        updated[idx] = data;
                        return updated;
                    }
                    return [...prev, data];
                });
            }
        } catch (e) {
            console.warn('Chat: failed to parse message', e);
        }
    }, []);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        const token = getToken();
        if (!token || isTokenExpired(token)) return;

        const ws = new WebSocket(`${CHAT_WS_URL}?token=${token}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setConnected(true);
            ws.send(JSON.stringify({ type: 'JOIN', username: 'Admin' }));
        };

        ws.onmessage = handleWsMessage;
        ws.onerror = () => ws.close();
        ws.onclose = () => {
            setConnected(false);
            wsRef.current = null;
        };
    }, [handleWsMessage]);

    useEffect(() => {
        connect();
        return () => {
            if (wsRef.current) {
                wsRef.current.onclose = null;
                wsRef.current.close();
            }
        };
    }, [connect]);

    const joinChat = (recipientEmail: string) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        // Leave current chat if any
        if (currentChatRef.current) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: '',
                recipient: currentChatRef.current,
            }));
        }

        setCurrentChat(recipientEmail);
        setMessages([]);

        ws.send(JSON.stringify({
            type: 'JOIN_CHAT',
            sender: '',
            recipient: recipientEmail,
        }));
    };

    const leaveChat = () => {
        const ws = wsRef.current;
        if (currentChatRef.current && ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'LEAVE_CHAT',
                sender: '',
                recipient: currentChatRef.current,
            }));
        }
        setCurrentChat(null);
        setMessages([]);
    };

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        const ws = wsRef.current;
        if (!ws || !currentChatRef.current || ws.readyState !== WebSocket.OPEN || !input.trim()) return;

        ws.send(JSON.stringify({
            type: 'CHAT',
            sender: '',
            recipient: currentChatRef.current,
            content: input.trim(),
        }));
        setInput('');
    };

    const onlineContacts = contacts.filter(c => c.status);
    const selectedContact = contacts.find(c => c.email === currentChat);

    return (
        <Box sx={{ display: 'flex', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
            {/* Contacts Panel */}
            <Paper
                elevation={0}
                sx={{
                    width: 320,
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    flexDirection: 'column',
                    flexShrink: 0,
                }}
            >
                <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" fontWeight={600}>Chat</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {connected ? `${onlineContacts.length} en línea` : 'Conectando...'}
                    </Typography>
                </Box>

                {!connected ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : onlineContacts.length === 0 ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, px: 3 }}>
                        <Typography color="text.secondary" textAlign="center" variant="body2">
                            No hay usuarios en línea
                        </Typography>
                    </Box>
                ) : (
                    <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                        {onlineContacts.map(contact => (
                            <React.Fragment key={contact.email}>
                                <ListItemButton
                                    selected={currentChat === contact.email}
                                    onClick={() => joinChat(contact.email!)}
                                >
                                    <ListItemAvatar>
                                        <Badge
                                            overlap="circular"
                                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                            badgeContent={
                                                <Box sx={{
                                                    width: 10, height: 10,
                                                    borderRadius: '50%',
                                                    bgcolor: 'success.main',
                                                    border: '2px solid white',
                                                }} />
                                            }
                                        >
                                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                                                {(contact.name || contact.email || '?')[0].toUpperCase()}
                                            </Avatar>
                                        </Badge>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={contact.name || contact.email}
                                        secondary="En línea"
                                        primaryTypographyProps={{ fontWeight: 500, noWrap: true }}
                                        secondaryTypographyProps={{ color: 'success.main', fontSize: '0.75rem' }}
                                    />
                                </ListItemButton>
                                <Divider component="li" />
                            </React.Fragment>
                        ))}
                    </List>
                )}
            </Paper>

            {/* Chat Area */}
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {!currentChat ? (
                    <Box sx={{
                        display: 'flex', flexDirection: 'column',
                        justifyContent: 'center', alignItems: 'center',
                        flex: 1, color: 'text.secondary',
                    }}>
                        <ChatBubbleOutlineIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
                        <Typography variant="h6" color="text.secondary">
                            Selecciona una conversación
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Elige un usuario de la lista para iniciar un chat
                        </Typography>
                    </Box>
                ) : (
                    <>
                        {/* Chat Header */}
                        <Box sx={{
                            p: 1.5, borderBottom: '1px solid', borderColor: 'divider',
                            display: 'flex', alignItems: 'center', gap: 1,
                        }}>
                            <IconButton size="small" onClick={leaveChat}>
                                <ArrowBackIcon />
                            </IconButton>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.875rem' }}>
                                {(selectedContact?.name || currentChat)[0].toUpperCase()}
                            </Avatar>
                            <Typography fontWeight={600} fontSize="0.9rem">
                                {selectedContact?.name || currentChat}
                            </Typography>
                        </Box>

                        {/* Messages */}
                        <Box sx={{
                            flex: 1, overflow: 'auto', p: 2,
                            display: 'flex', flexDirection: 'column', gap: 1,
                            bgcolor: 'action.hover',
                        }}>
                            {messages.filter(m => m.type === 'CHAT').map((msg, i) => {
                                const isMine = msg.sender !== currentChat;
                                return (
                                    <Box key={msg.id || i} sx={{
                                        display: 'flex',
                                        justifyContent: isMine ? 'flex-end' : 'flex-start',
                                    }}>
                                        <Paper
                                            elevation={0}
                                            sx={{
                                                px: 2, py: 1, maxWidth: '70%',
                                                borderRadius: 2,
                                                bgcolor: isMine ? 'primary.main' : 'background.paper',
                                                color: isMine ? 'primary.contrastText' : 'text.primary',
                                                border: isMine ? 'none' : '1px solid',
                                                borderColor: 'divider',
                                            }}
                                        >
                                            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                                                {msg.content}
                                            </Typography>
                                            {msg.date && (
                                                <Typography variant="caption" sx={{
                                                    display: 'block', mt: 0.5,
                                                    opacity: 0.7, fontSize: '0.65rem',
                                                }}>
                                                    {msg.date}
                                                </Typography>
                                            )}
                                        </Paper>
                                    </Box>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </Box>

                        {/* Input */}
                        <Box
                            component="form"
                            onSubmit={sendMessage}
                            sx={{
                                p: 1.5, borderTop: '1px solid', borderColor: 'divider',
                                display: 'flex', gap: 1, alignItems: 'center',
                            }}
                        >
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Escribe un mensaje..."
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                autoComplete="off"
                            />
                            <IconButton
                                type="submit"
                                color="primary"
                                disabled={!input.trim()}
                            >
                                <SendIcon />
                            </IconButton>
                        </Box>
                    </>
                )}
            </Box>
        </Box>
    );
}
