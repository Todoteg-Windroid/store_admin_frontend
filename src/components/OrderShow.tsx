import * as React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams } from 'react-router';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import {
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
} from '../store/adminApi';
import PageContainer from './PageContainer';

export default function OrderShow() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const { data: order, isLoading, error } = useGetOrderByIdQuery(
    Number(orderId),
    { skip: !orderId },
  );

  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  const [status, setStatus] = React.useState('');

  React.useEffect(() => {
    if (order) setStatus(order.status);
  }, [order]);

  const handleStatusChange = React.useCallback(async () => {
    if (!orderId || !status || status === order?.status) return;
    try {
      await updateOrderStatus({ id: Number(orderId), status }).unwrap();
      notifications.show('Estado de la orden actualizado exitosamente.', { severity: 'success' });
    } catch (err) {
      notifications.show(extractErrorMessage(err), { severity: 'error' });
    }
  }, [orderId, status, order?.status, updateOrderStatus, notifications]);

  if (isLoading || (!order && !error)) {
    return (
      <PageContainer title="Pedido">
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </PageContainer>
    );
  }

  if (error || !order) {
    return (
      <PageContainer title="Pedido" breadcrumbs={[{ title: 'Pedidos', path: '/orders' }, { title: 'Error' }]}>
        <Alert severity="error">{extractErrorMessage(error)}</Alert>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={`Pedido #${order.id}`}
      breadcrumbs={[
        { title: 'Pedidos', path: '/orders' },
        { title: `Pedido #${order.id}` },
      ]}
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Productos</Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={2}>
              {order.items.map((item, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    pb: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                  }}
                >
                  {item.product?.firstImage ? (
                    <Box
                      component="img"
                      src={item.product.firstImage}
                      alt={item.product.title}
                      sx={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 1 }}
                    />
                  ) : (
                    <Box sx={{ width: 60, height: 60, bgcolor: 'grey.200', borderRadius: 1 }} />
                  )}
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2">{item.product?.title || 'Producto'}</Typography>
                    <Typography variant="body2" color="text.secondary">{item.variantDetails}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="body2">Cant: {item.quantity}</Typography>
                    <Typography variant="subtitle2" color="primary.main">${item.price}</Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h5" color="primary.main" fontWeight="bold">${order.amount}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Cliente</Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle2">{order.customer?.name}</Typography>
            <Typography variant="body2" color="text.secondary">{order.customer?.email}</Typography>
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Dirección de Envío</Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body2" color={order.shippingAddress ? 'text.primary' : 'text.secondary'}>
              {order.shippingAddress || 'Sin dirección registrada'}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Estado</Typography>
            <Divider sx={{ mb: 2 }} />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Estado</InputLabel>
              <Select value={status} label="Estado" onChange={(e) => setStatus(e.target.value)}>
                <MenuItem value="Pendiente">Pendiente</MenuItem>
                <MenuItem value="En Preparacion">En Preparación</MenuItem>
                <MenuItem value="Enviado">Enviado</MenuItem>
                <MenuItem value="Entregado">Entregado</MenuItem>
                <MenuItem value="Cancelado">Cancelado</MenuItem>
              </Select>
            </FormControl>
            <Button
              color="primary"
              variant="contained"
              fullWidth
              onClick={handleStatusChange}
              disabled={isUpdating || status === order.status}
            >
              Actualizar
            </Button>
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ mt: 2 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/orders')}
        >
          Volver
        </Button>
      </Box>
    </PageContainer>
  );
}
