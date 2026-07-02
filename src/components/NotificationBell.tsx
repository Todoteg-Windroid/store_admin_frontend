import * as React from 'react';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useNavigate } from 'react-router';
import notificationService from '../services/notificationService';
import type { NotificationDTO } from '../services/notificationService';

// Ruta destino según el tipo de notificación; null = solo informativa
function getTargetRoute(notif: NotificationDTO): string | null {
    if (!notif.relatedEntityId) return null;
    switch (notif.type) {
        case 'ORDER_CREATED':
            return `/orders/${notif.relatedEntityId}`;
        case 'LOW_STOCK':
        case 'OUT_OF_STOCK':
            // Notificaciones previas al cambio de esquema apuntaban a la variante:
            // sin productId no hay destino navegable
            if (notif.relatedEntityType !== 'PRODUCT') return null;
            return notif.relatedVariantId
                ? `/products/${notif.relatedEntityId}?variant=${notif.relatedVariantId}`
                : `/products/${notif.relatedEntityId}`;
        default:
            return null;
    }
}

function getIcon(type: NotificationDTO['type']) {
    switch (type) {
        case 'ORDER_CREATED': return <ShoppingCartIcon fontSize="small" color="primary" />;
        case 'ORDER_STATUS_CHANGED': return <LocalShippingIcon fontSize="small" color="info" />;
        case 'LOW_STOCK': return <WarningAmberIcon fontSize="small" color="warning" />;
        case 'OUT_OF_STOCK': return <ErrorOutlineIcon fontSize="small" color="error" />;
    }
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'ahora';
    if (m < 60) return `hace ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `hace ${h}h`;
    return `hace ${Math.floor(h / 24)}d`;
}

export default function NotificationBell() {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
    const [notifications, setNotifications] = React.useState<NotificationDTO[]>([]);
    const [unreadCount, setUnreadCount] = React.useState(0);
    const [loading, setLoading] = React.useState(false);
    const [nextCursor, setNextCursor] = React.useState<number | null>(null);
    const [hasMore, setHasMore] = React.useState(false);
    const eventSourceRef = React.useRef<EventSource | null>(null);

    // ── SSE connection ──────────────────────────────────────────
    React.useEffect(() => {
        const url = notificationService.getStreamUrl();
        const es = new EventSource(url);
        eventSourceRef.current = es;

        es.addEventListener('notification', (e: MessageEvent) => {
            const notif: NotificationDTO = JSON.parse(e.data);
            setNotifications(prev => [notif, ...prev]);
            setUnreadCount(prev => prev + 1);
        });

        es.onerror = () => es.close();

        notificationService.getUnreadCount()
            .then((res: any) => setUnreadCount(res.data.count))
            .catch(() => {});

        return () => es.close();
    }, []);

    const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(e.currentTarget);
        loadPage(null, true);
    };

    const handleClose = () => setAnchorEl(null);

    const loadPage = (cursor: number | null, reset = false) => {
        setLoading(true);
        notificationService.getNotifications(cursor, 10)
            .then((res: any) => {
                const data = res.data;
                setNotifications(prev => reset ? data.items : [...prev, ...data.items]);
                setHasMore(data.hasMore);
                setNextCursor(data.nextCursor);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    const handleMarkRead = (notif: NotificationDTO) => {
        if (notif.read) return;
        notificationService.markAsRead(notif.id).catch(() => {});
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const handleClickNotification = (notif: NotificationDTO) => {
        handleMarkRead(notif);
        const route = getTargetRoute(notif);
        if (route) {
            handleClose();
            navigate(route);
        }
    };

    const handleDelete = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        const wasUnread = notifications.find(n => n.id === id && !n.read);
        notificationService.deleteNotification(id).catch(() => {});
        setNotifications(prev => prev.filter(n => n.id !== id));
        if (wasUnread) setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const handleMarkAllRead = () => {
        notificationService.markAllAsRead().catch(() => {});
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    };

    const open = Boolean(anchorEl);

    return (
        <>
            <Tooltip title="Notificaciones">
                <IconButton size="small" onClick={handleOpen}>
                    <Badge badgeContent={unreadCount > 0 ? unreadCount : undefined} color="error" max={99}>
                        <NotificationsIcon />
                    </Badge>
                </IconButton>
            </Tooltip>

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ paper: { sx: { width: 360, maxHeight: 520, display: 'flex', flexDirection: 'column' } } }}
            >
                <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle1" fontWeight={600}>Notificaciones</Typography>
                    {unreadCount > 0 && (
                        <Button size="small" onClick={handleMarkAllRead}>Marcar todas</Button>
                    )}
                </Box>

                <Box sx={{ overflowY: 'auto', flex: 1 }}>
                    {notifications.length === 0 && !loading ? (
                        <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                            <NotificationsIcon sx={{ fontSize: 40, mb: 1, opacity: 0.3 }} />
                            <Typography variant="body2">Sin notificaciones</Typography>
                        </Box>
                    ) : (
                        <List disablePadding>
                            {notifications.map((notif, i) => (
                                <React.Fragment key={notif.id}>
                                    {i > 0 && <Divider component="li" />}
                                    <ListItem
                                        alignItems="flex-start"
                                        onClick={() => handleClickNotification(notif)}
                                        sx={{
                                            cursor: 'pointer',
                                            bgcolor: notif.read ? 'transparent' : 'action.hover',
                                            '&:hover .delete-btn': { opacity: 1 },
                                            pr: 5,
                                        }}
                                    >
                                        <ListItemIcon sx={{ mt: 0.5, minWidth: 36 }}>
                                            {getIcon(notif.type)}
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={
                                                <Typography variant="body2" fontWeight={notif.read ? 400 : 600} noWrap>
                                                    {notif.title}
                                                </Typography>
                                            }
                                            secondary={
                                                <>
                                                    <Typography variant="caption" color="text.secondary" component="span" display="block"
                                                        sx={{ whiteSpace: 'normal', lineHeight: 1.4, mb: 0.25 }}>
                                                        {notif.message}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.disabled" component="span">
                                                        {timeAgo(notif.createdAt)}
                                                    </Typography>
                                                </>
                                            }
                                        />
                                        <IconButton
                                            className="delete-btn"
                                            size="small"
                                            onClick={(e) => handleDelete(e, notif.id)}
                                            sx={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', opacity: 0, transition: 'opacity 0.2s' }}
                                        >
                                            <DeleteOutlineIcon fontSize="small" />
                                        </IconButton>
                                    </ListItem>
                                </React.Fragment>
                            ))}
                        </List>
                    )}

                    {loading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                            <CircularProgress size={20} />
                        </Box>
                    )}

                    {hasMore && !loading && (
                        <Box sx={{ p: 1, textAlign: 'center' }}>
                            <Button size="small" onClick={() => loadPage(nextCursor)}>Ver más</Button>
                        </Box>
                    )}
                </Box>
            </Popover>
        </>
    );
}
