import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorageIcon from '@mui/icons-material/Storage';
import type { CollectionCreateRequest } from '../models/Collection';
import httpClient from '../services/httpClient';

export interface CollectionFormValues {
    slug: string;
    title: string;
    description: string;
    heroImageUrl: string;
    position: number;
    active: boolean;
    // Filters — stored flat in form state
    tagNamesStr: string;       // comma-separated string; converted to/from string[] on load/submit
    minPrice: string;          // empty string means null
    maxPrice: string;          // empty string means null
    type: '' | 'product' | 'service';
    sort: 'price-low' | 'price-high' | 'latest';
}

export interface CollectionFormState {
    values: CollectionFormValues;
    errors: Partial<Record<keyof CollectionFormValues, string>>;
}

export type CollectionFormFieldValue = string | number | boolean;

interface CollectionFormProps {
    formState: CollectionFormState;
    onFieldChange: (name: keyof CollectionFormValues, value: CollectionFormFieldValue) => void;
    onSubmit: () => void;
    onReset: () => void;
    submitButtonLabel?: string;
}

export const EMPTY_COLLECTION_FORM_VALUES: CollectionFormValues = {
    slug: '',
    title: '',
    description: '',
    heroImageUrl: '',
    position: 0,
    active: true,
    tagNamesStr: '',
    minPrice: '',
    maxPrice: '',
    type: '',
    sort: 'latest',
};

/**
 * Convert flat CollectionFormValues to CollectionCreateRequest (tagNamesStr → tagNames[]).
 */
export function formValuesToRequest(values: CollectionFormValues): CollectionCreateRequest {
    const tagNames = values.tagNamesStr
        ? values.tagNamesStr.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

    return {
        slug: values.slug,
        title: values.title,
        description: values.description || undefined,
        heroImageUrl: values.heroImageUrl || undefined,
        active: values.active,
        position: values.position,
        filters: {
            tagNames,
            minPrice: values.minPrice !== '' ? Number(values.minPrice) : null,
            maxPrice: values.maxPrice !== '' ? Number(values.maxPrice) : null,
            type: values.type !== '' ? values.type : null,
            sort: values.sort,
        },
    };
}

export default function CollectionForm({
    formState,
    onFieldChange,
    onSubmit,
    onReset,
    submitButtonLabel = 'Guardar',
}: CollectionFormProps) {
    const { values, errors } = formState;
    const [isUploadingCloudinary, setIsUploadingCloudinary] = useState(false);
    const [isUploadingLocal, setIsUploadingLocal] = useState(false);

    const handleUpload = async (
        file: File,
        endpoint: '/admin/collections/upload-image' | '/admin/upload',
        setLoading: (v: boolean) => void
    ) => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const { data } = await httpClient.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            onFieldChange('heroImageUrl', data.url);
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

                {/* ── Campos principales ── */}
                <TextField
                    label="Slug"
                    value={values.slug}
                    onChange={(e) => onFieldChange('slug', e.target.value)}
                    error={!!errors.slug}
                    helperText={errors.slug || 'Identificador único: gaming-pcs, perifericos, etc.'}
                    required
                    fullWidth
                />

                <TextField
                    label="Título"
                    value={values.title}
                    onChange={(e) => onFieldChange('title', e.target.value)}
                    error={!!errors.title}
                    helperText={errors.title}
                    required
                    fullWidth
                />

                <TextField
                    label="Descripción"
                    value={values.description}
                    onChange={(e) => onFieldChange('description', e.target.value)}
                    error={!!errors.description}
                    helperText={errors.description}
                    multiline
                    minRows={3}
                    fullWidth
                />

                {/* ── Imagen hero: upload dual-mode ── */}
                <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
                        Imagen hero
                    </Typography>

                    <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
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
                                    if (file) handleUpload(file, '/admin/collections/upload-image', setIsUploadingCloudinary);
                                    e.target.value = '';
                                }}
                            />
                        </Button>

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
                        label="URL de imagen hero"
                        value={values.heroImageUrl}
                        onChange={(e) => onFieldChange('heroImageUrl', e.target.value)}
                        error={!!errors.heroImageUrl}
                        helperText={errors.heroImageUrl || 'O pegá una URL directamente'}
                        placeholder="https://res.cloudinary.com/... o https://ejemplo.com/imagen.jpg"
                        fullWidth
                        size="small"
                    />

                    {values.heroImageUrl && (
                        <Box sx={{ mt: 1.5, width: 280, borderRadius: 2, overflow: 'hidden', bgcolor: 'grey.100' }}>
                            <img
                                src={values.heroImageUrl}
                                alt="Preview hero"
                                style={{ width: '100%', height: 'auto', objectFit: 'cover', display: 'block' }}
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                        </Box>
                    )}
                </Box>

                <TextField
                    label="Posición"
                    type="number"
                    value={values.position}
                    onChange={(e) => onFieldChange('position', Number(e.target.value))}
                    error={!!errors.position}
                    helperText={errors.position}
                    fullWidth
                    inputProps={{ min: 0 }}
                />

                <Box>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={values.active}
                                onChange={(e) => onFieldChange('active', e.target.checked)}
                            />
                        }
                        label={
                            <Typography variant="body2">Activa</Typography>
                        }
                    />
                </Box>

                <Divider />

                {/* ── Sección de filtros ── */}
                <Card variant="outlined">
                    <CardContent>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Filtros de productos
                        </Typography>
                        <Stack spacing={3}>

                            <TextField
                                label="Categorías (tags)"
                                value={values.tagNamesStr}
                                onChange={(e) => onFieldChange('tagNamesStr', e.target.value)}
                                error={!!errors.tagNamesStr}
                                helperText={errors.tagNamesStr || 'Categorías separadas por coma: gaming, perifericos'}
                                placeholder="gaming, perifericos, monitores"
                                fullWidth
                            />

                            <Stack direction="row" spacing={2}>
                                <TextField
                                    label="Precio mínimo"
                                    type="number"
                                    value={values.minPrice}
                                    onChange={(e) => onFieldChange('minPrice', e.target.value)}
                                    error={!!errors.minPrice}
                                    helperText={errors.minPrice}
                                    fullWidth
                                    inputProps={{ min: 0, step: '0.01' }}
                                />

                                <TextField
                                    label="Precio máximo"
                                    type="number"
                                    value={values.maxPrice}
                                    onChange={(e) => onFieldChange('maxPrice', e.target.value)}
                                    error={!!errors.maxPrice}
                                    helperText={errors.maxPrice}
                                    fullWidth
                                    inputProps={{ min: 0, step: '0.01' }}
                                />
                            </Stack>

                            <FormControl fullWidth>
                                <InputLabel id="collection-type-label">Tipo de producto</InputLabel>
                                <Select
                                    labelId="collection-type-label"
                                    label="Tipo de producto"
                                    value={values.type}
                                    onChange={(e) => onFieldChange('type', e.target.value)}
                                >
                                    <MenuItem value="">Todos</MenuItem>
                                    <MenuItem value="product">Producto</MenuItem>
                                    <MenuItem value="service">Servicio</MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl fullWidth>
                                <InputLabel id="collection-sort-label">Ordenar por</InputLabel>
                                <Select
                                    labelId="collection-sort-label"
                                    label="Ordenar por"
                                    value={values.sort}
                                    onChange={(e) => onFieldChange('sort', e.target.value)}
                                >
                                    <MenuItem value="latest">Más recientes</MenuItem>
                                    <MenuItem value="price-low">Precio: menor a mayor</MenuItem>
                                    <MenuItem value="price-high">Precio: mayor a menor</MenuItem>
                                </Select>
                            </FormControl>

                        </Stack>
                    </CardContent>
                </Card>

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
