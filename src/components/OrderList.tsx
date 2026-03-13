import * as React from 'react';
import { extractErrorMessage } from '../utils/errorUtils';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import {
  DataGrid,
  GridActionsCellItem,
  type GridColDef,
  type GridPaginationModel,
} from '@mui/x-data-grid';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useGetOrdersQuery } from '../store/adminApi';
import PageContainer from './PageContainer';
import type { OrderSummaryDTO, CustomerBasicDTO } from '../models/Order';

const INITIAL_PAGE_SIZE = 10;

export default function OrderList() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: searchParams.get('page') ? Number(searchParams.get('page')) : 0,
    pageSize: searchParams.get('pageSize')
      ? Number(searchParams.get('pageSize'))
      : INITIAL_PAGE_SIZE,
  });

  const [statusFilter, setStatusFilter] = React.useState(searchParams.get('status') || 'ALL');

  const { data, isLoading, isFetching, error, refetch } = useGetOrdersQuery({
    page: paginationModel.page,
    pageSize: paginationModel.pageSize,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
  });

  const orders = data?.content ?? [];
  const totalElements = data?.totalElements ?? 0;

  const handlePaginationModelChange = React.useCallback(
    (model: GridPaginationModel) => {
      setPaginationModel(model);
      searchParams.set('page', String(model.page));
      searchParams.set('pageSize', String(model.pageSize));
      navigate(`${pathname}?${searchParams.toString()}`);
    },
    [navigate, pathname, searchParams],
  );

  const handleStatusFilterChange = React.useCallback(
    (e: any) => {
      const newStatus = e.target.value;
      setStatusFilter(newStatus);
      if (newStatus === 'ALL') searchParams.delete('status');
      else searchParams.set('status', newStatus);
      searchParams.set('page', '0');
      setPaginationModel((prev) => ({ ...prev, page: 0 }));
      navigate(`${pathname}?${searchParams.toString()}`);
    },
    [navigate, pathname, searchParams],
  );

  const handleViewOrder = React.useCallback(
    (order: OrderSummaryDTO) => () => {
      navigate(`/orders/${order.id}`);
    },
    [navigate],
  );

  const getStatusColor = React.useCallback(
    (status: string): 'warning' | 'info' | 'secondary' | 'success' | 'error' | 'default' => {
      const map: Record<string, 'warning' | 'info' | 'secondary' | 'success' | 'error'> = {
        'Pendiente': 'warning',
        'En Preparacion': 'info',
        'Enviado': 'secondary',
        'Entregado': 'success',
        'Cancelado': 'error',
      };
      return map[status] ?? 'default';
    },
    [],
  );

  const columns = React.useMemo<GridColDef<OrderSummaryDTO>[]>(
    () => [
      { field: 'id', headerName: 'ID', width: 80 },
      { field: 'date', headerName: 'Fecha', width: 120 },
      {
        field: 'customer',
        headerName: 'Cliente',
        width: 200,
        valueGetter: (value: CustomerBasicDTO) => value?.name || 'N/A',
      },
      {
        field: 'amount',
        headerName: 'Total',
        type: 'number',
        width: 120,
        valueFormatter: (value) => `$${value}`,
      },
      { field: 'itemCount', headerName: 'Items', type: 'number', width: 100 },
      {
        field: 'status',
        headerName: 'Estado',
        width: 150,
        renderCell: (params) => (
          <Chip
            label={params.value}
            color={getStatusColor(params.value)}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 'bold' }}
          />
        ),
      },
      {
        field: 'actions',
        type: 'actions',
        flex: 1,
        align: 'right',
        getActions: ({ row }) => [
          <GridActionsCellItem
            key="view-item"
            icon={<VisibilityIcon />}
            label="Ver"
            onClick={handleViewOrder(row)}
          />,
        ],
      },
    ],
    [handleViewOrder, getStatusColor],
  );

  return (
    <PageContainer title="Pedidos" breadcrumbs={[{ title: 'Pedidos' }]}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Estado</InputLabel>
          <Select value={statusFilter} label="Estado" onChange={handleStatusFilterChange}>
            <MenuItem value="ALL">Todos</MenuItem>
            <MenuItem value="Pendiente">Pendiente</MenuItem>
            <MenuItem value="En Preparacion">En Preparación</MenuItem>
            <MenuItem value="Enviado">Enviado</MenuItem>
            <MenuItem value="Entregado">Entregado</MenuItem>
            <MenuItem value="Cancelado">Cancelado</MenuItem>
          </Select>
        </FormControl>
        <Tooltip title="Recargar">
          <IconButton onClick={() => refetch()} disabled={isFetching}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Stack>
      <Box sx={{ flex: 1, width: '100%', height: 600 }}>
        {error ? (
          <Alert severity="error">{extractErrorMessage(error)}</Alert>
        ) : (
          <DataGrid<OrderSummaryDTO>
            rows={orders}
            rowCount={totalElements}
            columns={columns}
            pagination
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            loading={isLoading || isFetching}
            pageSizeOptions={[10, 25, 50]}
          />
        )}
      </Box>
    </PageContainer>
  );
}
