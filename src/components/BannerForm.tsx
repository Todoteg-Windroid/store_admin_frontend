import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorageIcon from '@mui/icons-material/Storage';
import type { CreateBannerRequest } from '../models/EditorialBanner';
import httpClient from '../services/httpClient';

export interface BannerFormState {
  values: Partial<CreateBannerRequest>;
  errors: Partial<Record<keyof CreateBannerRequest, string>>;
}

export type FormFieldValue = string | number | boolean;

interface BannerFormProps {
  formState: BannerFormState;
  onFieldChange: (name: keyof BannerFormState['values'], value: FormFieldValue) => void;
  onSubmit: () => void;
  onReset: () => void;
  submitButtonLabel?: string;
}

export default function BannerForm({
  formState,
  onFieldChange,
  onSubmit,
  onReset,
  submitButtonLabel = 'Guardar',
}: BannerFormProps) {
  const { values, errors } = formState;
  const [isUploadingCloudinary, setIsUploadingCloudinary] = useState(false);
  const [isUploadingLocal, setIsUploadingLocal] = useState(false);

  const handleUpload = async (
    file: File,
    endpoint: '/admin/banners/upload-image' | '/admin/upload',
    setLoading: (v: boolean) => void
  ) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await httpClient.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onFieldChange('imageUrl', data.url);
    } catch {
      // Error handled by httpClient interceptors
    } finally {
      setLoading(false);
    }
  };

  const isUploading = isUploadingCloudinary || isUploadingLocal;

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>

        {/* ── Imagen: upload dual-mode ── */}
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
            Imagen del anuncio *
          </Typography>

          <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
            {/* Cloudinary — primario */}
            <Button
              component="label"
              variant="contained"
              color="primary"
              startIcon={isUploadingCloudinary ? <CircularProgress size={18} color="inherit" /> : <CloudUploadIcon />}
              disabled={isUploading}
              size="small"
            >
              {isUploadingCloudinary ? 'Subiendo...' : 'Subir a Cloudinary'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, '/admin/banners/upload-image', setIsUploadingCloudinary);
                  e.target.value = '';
                }}
              />
            </Button>

            {/* Local — fallback */}
            <Button
              component="label"
              variant="outlined"
              color="secondary"
              startIcon={isUploadingLocal ? <CircularProgress size={18} /> : <StorageIcon />}
              disabled={isUploading}
              size="small"
            >
              {isUploadingLocal ? 'Subiendo...' : 'Subir al servidor'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, '/admin/upload', setIsUploadingLocal);
                  e.target.value = '';
                }}
              />
            </Button>
          </Stack>

          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 1.5 }}>
            Cloudinary (recomendado) · Servidor local (fallback)
          </Typography>

          <TextField
            label="URL de imagen"
            value={values.imageUrl || ''}
            onChange={(e) => onFieldChange('imageUrl', e.target.value)}
            error={!!errors.imageUrl}
            helperText={errors.imageUrl || 'O pegá una URL directamente'}
            placeholder="https://res.cloudinary.com/... o https://ejemplo.com/imagen.jpg"
            required
            fullWidth
            size="small"
          />

          {values.imageUrl && (
            <Box sx={{ mt: 1.5, width: 220, borderRadius: 2, overflow: 'hidden', bgcolor: 'grey.100' }}>
              <img
                src={values.imageUrl}
                alt="Preview"
                style={{ width: '100%', height: 'auto', objectFit: 'cover', display: 'block' }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </Box>
          )}
        </Box>

        <Divider />

        <TextField
          label="Título"
          value={values.title || ''}
          onChange={(e) => onFieldChange('title', e.target.value)}
          error={!!errors.title}
          helperText={errors.title}
          required
          fullWidth
        />

        <TextField
          label="Subtítulo"
          value={values.subtitle || ''}
          onChange={(e) => onFieldChange('subtitle', e.target.value)}
          error={!!errors.subtitle}
          helperText={errors.subtitle}
          fullWidth
        />

        <TextField
          label="URL de destino"
          value={values.linkUrl || ''}
          onChange={(e) => onFieldChange('linkUrl', e.target.value)}
          error={!!errors.linkUrl}
          helperText={errors.linkUrl}
          placeholder="https://ejemplo.com/categoria o /productos/slug"
          fullWidth
        />

        <TextField
          label="Posición en el grid"
          type="number"
          value={values.position ?? ''}
          onChange={(e) => onFieldChange('position', Number(e.target.value))}
          error={!!errors.position}
          helperText={errors.position}
          fullWidth
          inputProps={{ min: 0 }}
        />

        <TextField
          label="ID de producto vinculado (opcional)"
          type="number"
          value={values.productId ?? ''}
          onChange={(e) => {
            const val = e.target.value;
            onFieldChange('productId', val === '' ? ('' as unknown as number) : Number(val));
          }}
          error={!!errors.productId}
          helperText={errors.productId}
          fullWidth
          inputProps={{ min: 1 }}
        />

        <Box>
          <FormControlLabel
            control={
              <Switch
                checked={values.active ?? true}
                onChange={(e) => onFieldChange('active', e.target.checked)}
              />
            }
            label={
              <Typography variant="body2">
                Activo
              </Typography>
            }
          />
        </Box>

        {Object.values(errors).some(Boolean) && (
          <Alert severity="error">Por favor corrige los errores antes de continuar.</Alert>
        )}

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button variant="outlined" onClick={onReset}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={onSubmit}>
            {submitButtonLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
