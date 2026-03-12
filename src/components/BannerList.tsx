import * as React from 'react';
import { extractErrorMessage } from '../utils/errorUtils';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import {
  DataGrid,
  GridActionsCellItem,
  type GridColDef,
  gridClasses,
} from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageIcon from '@mui/icons-material/Image';
import { useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useDialogs } from '../hooks/useDialogs/useDialogs';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { AccionesBanner } from '../store/actions/banner';
import {
  listaBannersSelector,
  obtenerBannersEnProgresoSelector,
  errorObtenerBannersSelector,
} from '../store/selectors/banner';
import PageContainer from './PageContainer';
import type { EditorialBanner } from '../models/EditorialBanner';

export default function BannerList() {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const dialogs = useDialogs();
  const notifications = useNotifications();

  const banners = useSelector(listaBannersSelector);
  const isLoading = useSelector(obtenerBannersEnProgresoSelector);
  const error = useSelector(errorObtenerBannersSelector);

  const loadData = React.useCallback(() => {
    dispatch(AccionesBanner.obtenerBanners());
  }, [dispatch]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = React.useCallback(() => {
    if (!isLoading) loadData();
  }, [isLoading, loadData]);

  const handleCreateClick = React.useCallback(() => {
    navigate('/banners/new');
  }, [navigate]);

  const handleRowEdit = React.useCallback(
    (banner: EditorialBanner) => () => {
      navigate(`/banners/${banner.id}/edit`);
    },
    [navigate],
  );

  const handleRowDelete = React.useCallback(
    (banner: EditorialBanner) => async () => {
      const confirmed = await dialogs.confirm(
        `¿Deseas eliminar el banner "${banner.title}"?`,
        {
          title: '¿Eliminar banner?',
          severity: 'error',
          okText: 'Eliminar',
          cancelText: 'Cancelar',
        },
      );
      if (confirmed) {
        try {
          await dispatch(AccionesBanner.borrarBanner(banner.id));
          notifications.show('Banner eliminado exitosamente.', {
            severity: 'success',
            autoHideDuration: 3000,
          });
          loadData();
        } catch (deleteError) {
          notifications.show(
            extractErrorMessage(deleteError),
            { severity: 'error', autoHideDuration: 3000 },
          );
        }
      }
    },
    [dialogs, notifications, loadData, dispatch],
  );

  const columns = React.useMemo<GridColDef[]>(
    () => [
      { field: 'id', headerName: 'ID', width: 80 },
      {
        field: 'imageUrl',
        headerName: 'Imagen',
        width: 100,
        renderCell: (params) => (
          <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
            {params.value ? (
              <Box
                component="img"
                src={params.value}
                alt="banner"
                sx={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 1 }}
              />
            ) : (
              <ImageIcon color="disabled" />
            )}
          </Box>
        ),
      },
      { field: 'title', headerName: 'Título', width: 200 },
      { field: 'subtitle', headerName: 'Subtítulo', width: 200 },
      { field: 'position', headerName: 'Posición', width: 100, type: 'number' },
      {
        field: 'active',
        headerName: 'Estado',
        width: 120,
        renderCell: (params) => (
          <Chip
            label={params.value ? 'Activo' : 'Inactivo'}
            size="small"
            color={params.value ? 'success' : 'default'}
            variant="outlined"
          />
        ),
      },
      {
        field: 'createdAt',
        headerName: 'Creado',
        width: 180,
        valueFormatter: (value) => value ? new Date(value).toLocaleDateString('es') : '-',
      },
      {
        field: 'actions',
        type: 'actions',
        flex: 1,
        align: 'right',
        getActions: ({ row }) => [
          <GridActionsCellItem
            key="edit"
            icon={<EditIcon />}
            label="Editar"
            onClick={handleRowEdit(row)}
          />,
          <GridActionsCellItem
            key="delete"
            icon={<DeleteIcon />}
            label="Eliminar"
            onClick={handleRowDelete(row)}
          />,
        ],
      },
    ],
    [handleRowEdit, handleRowDelete],
  );

  return (
    <PageContainer
      title="Anuncios"
      breadcrumbs={[{ title: 'Anuncios' }]}
      actions={
        <Stack direction="row" alignItems="center" spacing={1}>
          <Tooltip title="Recargar datos">
            <div>
              <IconButton size="small" onClick={handleRefresh}>
                <RefreshIcon />
              </IconButton>
            </div>
          </Tooltip>
          <Button variant="contained" onClick={handleCreateClick} startIcon={<AddIcon />}>
            Crear
          </Button>
        </Stack>
      }
    >
      <Box sx={{ flex: 1, width: '100%' }}>
        {error ? (
          <Alert severity="error">{error.message}</Alert>
        ) : (
          <DataGrid
            rows={banners || []}
            columns={columns}
            loading={isLoading}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
            sx={{
              [`& .${gridClasses.row}:hover`]: { cursor: 'pointer' },
            }}
            slotProps={{
              loadingOverlay: {
                variant: 'circular-progress',
                noRowsVariant: 'circular-progress',
              },
            }}
          />
        )}
      </Box>
    </PageContainer>
  );
}
