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
import { useNavigate } from 'react-router';
import { useDialogs } from '../hooks/useDialogs/useDialogs';
import useNotifications from '../hooks/useNotifications/useNotifications';
import {
    useGetCollectionsQuery,
    useDeleteCollectionMutation,
} from '../store/adminApi';
import PageContainer from './PageContainer';
import type { Collection } from '../models/Collection';

export default function CollectionList() {
    const navigate = useNavigate();
    const dialogs = useDialogs();
    const notifications = useNotifications();

    const { data: collections, isLoading, isFetching, error, refetch } = useGetCollectionsQuery();
    const [deleteCollection] = useDeleteCollectionMutation();

    const handleRefresh = React.useCallback(() => {
        if (!isFetching) refetch();
    }, [isFetching, refetch]);

    const handleCreateClick = React.useCallback(() => {
        navigate('/collections/new');
    }, [navigate]);

    const handleRowEdit = React.useCallback(
        (collection: Collection) => () => {
            navigate(`/collections/${collection.id}/edit`);
        },
        [navigate],
    );

    const handleRowDelete = React.useCallback(
        (collection: Collection) => async () => {
            const confirmed = await dialogs.confirm(
                `¿Deseas eliminar la colección "${collection.title}"?`,
                {
                    title: '¿Eliminar colección?',
                    severity: 'error',
                    okText: 'Eliminar',
                    cancelText: 'Cancelar',
                },
            );
            if (confirmed) {
                try {
                    await deleteCollection(collection.id).unwrap();
                    notifications.show('Colección eliminada exitosamente.', {
                        severity: 'success',
                        autoHideDuration: 3000,
                    });
                } catch (deleteError) {
                    notifications.show(
                        extractErrorMessage(deleteError),
                        { severity: 'error', autoHideDuration: 3000 },
                    );
                }
            }
        },
        [dialogs, notifications, deleteCollection],
    );

    const columns = React.useMemo<GridColDef[]>(
        () => [
            { field: 'id', headerName: 'ID', width: 80 },
            { field: 'title', headerName: 'Título', width: 220 },
            { field: 'slug', headerName: 'Slug', width: 200 },
            { field: 'position', headerName: 'Posición', width: 100, type: 'number' },
            {
                field: 'active',
                headerName: 'Estado',
                width: 120,
                renderCell: (params) => (
                    <Chip
                        label={params.value ? 'Activa' : 'Inactiva'}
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
            title="Colecciones"
            breadcrumbs={[{ title: 'Colecciones' }]}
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
                    <Alert severity="error">{extractErrorMessage(error)}</Alert>
                ) : (
                    <DataGrid
                        rows={collections || []}
                        columns={columns}
                        loading={isLoading || isFetching}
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
