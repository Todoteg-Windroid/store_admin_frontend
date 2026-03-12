import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorageIcon from '@mui/icons-material/Storage';
import type { Product } from '../models/Product';
import type { CreateVideoRequest } from '../models/VideoReel';
import httpClient from '../services/httpClient';

export interface VideoFormState {
  values: Partial<CreateVideoRequest>;
  errors: Partial<Record<keyof CreateVideoRequest, string>>;
}

export type FormFieldValue = string | number;

interface VideoFormProps {
  formState: VideoFormState;
  onFieldChange: (name: keyof VideoFormState['values'], value: FormFieldValue) => void;
  onSubmit: () => void;
  onReset: () => void;
  submitButtonLabel?: string;
  products: Product[];
}

const SUPPORTED_PLATFORMS = ['YouTube', 'TikTok', 'Instagram', 'Facebook', '.mp4'];

export default function VideoForm({
  formState,
  onFieldChange,
  onSubmit,
  onReset,
  submitButtonLabel = 'Guardar',
  products,
}: VideoFormProps) {
  const { values, errors } = formState;
  const [isUploadingThumbCloudinary, setIsUploadingThumbCloudinary] = useState(false);
  const [isUploadingThumbLocal, setIsUploadingThumbLocal] = useState(false);
  const [isUploadingVideoCloudinary, setIsUploadingVideoCloudinary] = useState(false);
  const [isUploadingVideoLocal, setIsUploadingVideoLocal] = useState(false);

  const handleUpload = async (
    file: File,
    endpoint: string,
    fieldName: 'thumbnailUrl' | 'videoUrl',
    setLoading: (v: boolean) => void
  ) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await httpClient.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onFieldChange(fieldName, data.url);
    } catch {
      // Error handled by httpClient interceptors
    } finally {
      setLoading(false);
    }
  };

  const isUploadingThumb = isUploadingThumbCloudinary || isUploadingThumbLocal;
  const isUploadingVideo = isUploadingVideoCloudinary || isUploadingVideoLocal;

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>

        {/* ── Miniatura: dual-mode ── */}
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
            Miniatura (thumbnail) *
          </Typography>

          <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
            <Button
              component="label"
              variant="contained"
              color="primary"
              startIcon={isUploadingThumbCloudinary ? <CircularProgress size={18} color="inherit" /> : <CloudUploadIcon />}
              disabled={isUploadingThumb}
              size="small"
            >
              {isUploadingThumbCloudinary ? 'Subiendo...' : 'Subir a Cloudinary'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, '/admin/videos/upload-image', 'thumbnailUrl', setIsUploadingThumbCloudinary);
                  e.target.value = '';
                }}
              />
            </Button>

            <Button
              component="label"
              variant="outlined"
              color="secondary"
              startIcon={isUploadingThumbLocal ? <CircularProgress size={18} /> : <StorageIcon />}
              disabled={isUploadingThumb}
              size="small"
            >
              {isUploadingThumbLocal ? 'Subiendo...' : 'Subir al servidor'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, '/admin/upload', 'thumbnailUrl', setIsUploadingThumbLocal);
                  e.target.value = '';
                }}
              />
            </Button>
          </Stack>

          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 1.5 }}>
            Cloudinary (recomendado) · Servidor local (fallback)
          </Typography>

          <TextField
            label="URL de Miniatura"
            value={values.thumbnailUrl || ''}
            onChange={(e) => onFieldChange('thumbnailUrl', e.target.value)}
            error={!!errors.thumbnailUrl}
            helperText={errors.thumbnailUrl || 'O pegá una URL directamente'}
            placeholder="https://res.cloudinary.com/..."
            required
            fullWidth
            size="small"
          />

          {values.thumbnailUrl && (
            <Box sx={{ mt: 1.5, width: 120, aspectRatio: '9/16', borderRadius: 2, overflow: 'hidden', bgcolor: 'grey.100' }}>
              <img
                src={values.thumbnailUrl}
                alt="Preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </Box>
          )}
        </Box>

        <Divider />

        {/* ── Video: dual-mode ── */}
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
            Video
          </Typography>

          <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
            <Button
              component="label"
              variant="outlined"
              color="secondary"
              startIcon={isUploadingVideoLocal ? <CircularProgress size={18} /> : <StorageIcon />}
              disabled={isUploadingVideo}
              size="small"
            >
              {isUploadingVideoLocal ? 'Subiendo...' : 'Subir al servidor'}
              <input
                type="file"
                accept="video/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, '/admin/upload', 'videoUrl', setIsUploadingVideoLocal);
                  e.target.value = '';
                }}
              />
            </Button>

            <Button
              component="label"
              variant="contained"
              color="primary"
              startIcon={isUploadingVideoCloudinary ? <CircularProgress size={18} color="inherit" /> : <CloudUploadIcon />}
              disabled={isUploadingVideo}
              size="small"
            >
              {isUploadingVideoCloudinary ? 'Subiendo...' : 'Subir a Cloudinary'}
              <input
                type="file"
                accept="video/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, '/admin/videos/upload-image', 'videoUrl', setIsUploadingVideoCloudinary);
                  e.target.value = '';
                }}
              />
            </Button>
          </Stack>

          <TextField
            label="URL del Video"
            value={values.videoUrl || ''}
            onChange={(e) => onFieldChange('videoUrl', e.target.value)}
            error={!!errors.videoUrl}
            helperText={errors.videoUrl}
            placeholder="https://www.youtube.com/watch?v=... o enlace de TikTok, Instagram, Facebook"
            fullWidth
          />

          <Stack direction="row" spacing={0.5} sx={{ mt: 1 }}>
            {SUPPORTED_PLATFORMS.map((p) => (
              <Chip key={p} label={p} size="small" variant="outlined" />
            ))}
          </Stack>

          {values.videoUrl && values.videoUrl.includes('/uploads/') && (
            <Typography variant="caption" color="success.main" sx={{ mt: 0.5, display: 'block' }}>
              ✓ Video subido al servidor
            </Typography>
          )}
          {values.videoUrl && values.videoUrl.includes('cloudinary.com') && (
            <Typography variant="caption" color="primary" sx={{ mt: 0.5, display: 'block' }}>
              ✓ Video en Cloudinary
            </Typography>
          )}
        </Box>

        <Divider />

        <TextField
          label="Nombre de usuario"
          value={values.username || ''}
          onChange={(e) => onFieldChange('username', e.target.value)}
          error={!!errors.username}
          helperText={errors.username}
          placeholder="@usuario"
          required
          fullWidth
        />

        <TextField
          select
          label="Producto relacionado"
          value={values.productId || ''}
          onChange={(e) => onFieldChange('productId', Number(e.target.value))}
          error={!!errors.productId}
          helperText={errors.productId}
          required
          fullWidth
        >
          <MenuItem value="">
            <em>Seleccionar producto...</em>
          </MenuItem>
          {products.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.title} - ${p.price}
            </MenuItem>
          ))}
        </TextField>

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
