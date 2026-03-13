import * as React from 'react';
import { extractErrorMessage } from '../../utils/errorUtils';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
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
import { useDialogs } from '../../hooks/useDialogs/useDialogs';
import useNotifications from '../../hooks/useNotifications/useNotifications';
import {
  useGetTagsQuery,
  useCreateTagMutation,
  useUpdateTagMutation,
  useDeleteTagMutation,
} from '../../store/adminApi';
import type { Tag } from '../../store/adminApi';
import PageContainer from './../PageContainer';

export default function TagList() {
  const dialogs = useDialogs();
  const notifications = useNotifications();

  const { data: tags = [], isLoading, isFetching, error, refetch } = useGetTagsQuery();
  const [createTag, { isLoading: isCreating }] = useCreateTagMutation();
  const [updateTag, { isLoading: isUpdating }] = useUpdateTagMutation();
  const [deleteTag] = useDeleteTagMutation();

  const [openDialog, setOpenDialog] = React.useState(false);
  const [editingTag, setEditingTag] = React.useState<Tag | null>(null);
  const [formData, setFormData] = React.useState({ name: '', imageURL: '' });

  const handleRefresh = React.useCallback(() => {
    if (!isFetching) refetch();
  }, [isFetching, refetch]);

  const handleOpenCreate = React.useCallback(() => {
    setEditingTag(null);
    setFormData({ name: '', imageURL: '' });
    setOpenDialog(true);
  }, []);

  const handleOpenEdit = React.useCallback((tag: Tag) => () => {
    setEditingTag(tag);
    setFormData({ name: tag.name, imageURL: tag.imageURL || '' });
    setOpenDialog(true);
  }, []);

  const handleCloseDialog = React.useCallback(() => {
    setOpenDialog(false);
    setEditingTag(null);
    setFormData({ name: '', imageURL: '' });
  }, []);

  const handleSubmit = React.useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      notifications.show('El nombre es requerido', { severity: 'error' });
      return;
    }

    try {
      if (editingTag) {
        await updateTag({
          ...editingTag,
          name: formData.name,
          imageURL: formData.imageURL || undefined,
        }).unwrap();
        notifications.show('Categoría actualizada exitosamente', { severity: 'success' });
      } else {
        await createTag({
          name: formData.name,
          imageURL: formData.imageURL || undefined,
        }).unwrap();
        notifications.show('Categoría creada exitosamente', { severity: 'success' });
      }
      handleCloseDialog();
    } catch (err) {
      notifications.show(
        extractErrorMessage(err),
        { severity: 'error' }
      );
    }
  }, [formData, editingTag, createTag, updateTag, notifications, handleCloseDialog]);

  const handleDelete = React.useCallback((tag: Tag) => async () => {
    const confirmed = await dialogs.confirm(
      `¿Deseas eliminar la categoría "${tag.name}"?`,
      {
        title: '¿Eliminar categoría?',
        severity: 'error',
        okText: 'Eliminar',
        cancelText: 'Cancelar',
      }
    );

    if (confirmed) {
      try {
        await deleteTag(tag.id).unwrap();
        notifications.show('Categoría eliminada exitosamente', { severity: 'success' });
      } catch (err) {
        notifications.show(
          extractErrorMessage(err),
          { severity: 'error' }
        );
      }
    }
  }, [dialogs, deleteTag, notifications]);

  const columns = React.useMemo<GridColDef[]>(
    () => [
      { field: 'id', headerName: 'ID', width: 80 },
      { field: 'name', headerName: 'Nombre', flex: 1, minWidth: 200 },
      {
        field: 'imageURL',
        headerName: 'URL Imagen',
        flex: 1,
        minWidth: 300,
        renderCell: (params) => (
          params.value ? (
            <Tooltip title={params.value}>
              <Box
                component="span"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {params.value}
              </Box>
            </Tooltip>
          ) : (
            <Box component="span" sx={{ color: 'text.secondary' }}>
              Sin imagen
            </Box>
          )
        ),
      },
      {
        field: 'actions',
        type: 'actions',
        headerName: 'Acciones',
        width: 100,
        getActions: ({ row }) => [
          <GridActionsCellItem
            key="edit"
            icon={<EditIcon />}
            label="Editar"
            onClick={handleOpenEdit(row)}
          />,
          <GridActionsCellItem
            key="delete"
            icon={<DeleteIcon />}
            label="Eliminar"
            onClick={handleDelete(row)}
          />,
        ],
      },
    ],
    [handleOpenEdit, handleDelete]
  );

  return (
    <PageContainer
      title="Categorías"
      breadcrumbs={[{ title: 'Categorías' }]}
      actions={
        <Stack direction="row" alignItems="center" spacing={1}>
          <Tooltip title="Recargar datos">
            <div>
              <IconButton size="small" onClick={handleRefresh}>
                <RefreshIcon />
              </IconButton>
            </div>
          </Tooltip>
          <Button
            variant="contained"
            onClick={handleOpenCreate}
            startIcon={<AddIcon />}
          >
            Nueva Categoría
          </Button>
        </Stack>
      }
    >
      <Box sx={{ flex: 1, width: '100%' }}>
        {error ? (
          <Alert severity="error">{extractErrorMessage(error)}</Alert>
        ) : (
          <DataGrid
            rows={tags}
            columns={columns}
            loading={isLoading || isFetching}
            disableRowSelectionOnClick
            autoHeight
            sx={{
              [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
                outline: 'transparent',
              },
              [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
                outline: 'none',
              },
            }}
          />
        )}
      </Box>

      {/* Dialog para Crear/Editar */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingTag ? 'Editar Categoría' : 'Nueva Categoría'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Nombre"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                fullWidth
                autoFocus
              />
              <TextField
                label="URL de Imagen (opcional)"
                value={formData.imageURL}
                onChange={(e) => setFormData({ ...formData, imageURL: e.target.value })}
                fullWidth
                placeholder="https://ejemplo.com/imagen.jpg"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isCreating || isUpdating}
              startIcon={
                (isCreating || isUpdating) ? <CircularProgress size={20} /> : null
              }
            >
              {editingTag ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </PageContainer>
  );
}
