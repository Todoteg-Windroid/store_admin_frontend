import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router';
import type { CreateProductRequest, UpdateProductRequest, SizeDTO, ColorDTO, TagDTO } from '../models/Product';

export interface ProductFormState {
  values: Partial<CreateProductRequest | UpdateProductRequest>;
  errors: Partial<Record<keyof CreateProductRequest, string>>;
}

export type FormFieldValue = string | number | number[] | null;

export interface ProductFormProps {
  formState: ProductFormState;
  onFieldChange: (
    name: keyof ProductFormState['values'],
    value: FormFieldValue,
  ) => void;
  onSubmit: (formValues: Partial<ProductFormState['values']>) => Promise<void>;
  onReset?: (formValues: Partial<ProductFormState['values']>) => void;
  submitButtonLabel: string;
  backButtonPath?: string;
  sizes: SizeDTO[];
  colors: ColorDTO[];
  tags: TagDTO[];
}

export default function ProductForm(props: ProductFormProps) {
  const {
    formState,
    onFieldChange,
    onSubmit,
    onReset,
    submitButtonLabel,
    backButtonPath,
    sizes,
    colors,
    tags,
  } = props;

  const formValues = formState.values;
  const formErrors = formState.errors;

  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = React.useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      setIsSubmitting(true);
      try {
        await onSubmit(formValues);
      } finally {
        setIsSubmitting(false);
      }
    },
    [formValues, onSubmit],
  );

  const handleTextFieldChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const name = event.target.name as keyof ProductFormState['values'];
      const value: FormFieldValue = event.target.value;

      onFieldChange(name, value);
    },
    [onFieldChange],
  );

  const handleNumberFieldChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFieldChange(
        event.target.name as keyof ProductFormState['values'],
        Number(event.target.value),
      );
    },
    [onFieldChange],
  );

  const handleSelectFieldChange = React.useCallback(
    (event: SelectChangeEvent) => {
      onFieldChange(
        event.target.name as keyof ProductFormState['values'],
        event.target.value,
      );
    },
    [onFieldChange],
  );

  const handleMultiSelectChange = React.useCallback(
    (fieldName: 'sizeIds' | 'colorIds' | 'tagIds', itemId: number, checked: boolean) => {
      const currentValues = (formValues[fieldName] as number[]) || [];
      const newValues = checked
        ? [...currentValues, itemId]
        : currentValues.filter(id => id !== itemId);
      
      onFieldChange(fieldName, newValues);
    },
    [formValues, onFieldChange],
  );

  const handleReset = React.useCallback(() => {
    if (onReset) {
      onReset(formValues);
    }
  }, [formValues, onReset]);

  const handleBack = React.useCallback(() => {
    navigate(backButtonPath ?? '/products');
  }, [navigate, backButtonPath]);

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      autoComplete="off"
      onReset={handleReset}
      sx={{ width: '100%' }}
    >
      <FormGroup>
        <Grid container spacing={3} sx={{ mb: 2, width: '100%' }}>
          {/* Información básica */}
          <Grid size={12}>
            <Typography variant="h6" gutterBottom>
              Información Básica
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              value={formValues.title ?? ''}
              onChange={handleTextFieldChange}
              name="title"
              label="Título"
              error={!!formErrors.title}
              helperText={formErrors.title ?? ' '}
              fullWidth
              required
            />
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <FormControl fullWidth error={!!formErrors.status}>
              <InputLabel id="product-status-label">Estado</InputLabel>
              <Select
                value={formValues.status ?? 'draft'}
                onChange={handleSelectFieldChange}
                labelId="product-status-label"
                name="status"
                label="Estado"
                fullWidth
              >
                <MenuItem value="draft">Borrador</MenuItem>
                <MenuItem value="published">Publicado</MenuItem>
              </Select>
              <FormHelperText>{formErrors.status ?? ' '}</FormHelperText>
            </FormControl>
          </Grid>

          <Grid size={12}>
            <TextField
              value={formValues.slug ?? ''}
              onChange={handleTextFieldChange}
              name="slug"
              label="Slug (URL amigable)"
              error={!!formErrors.slug}
              helperText={formErrors.slug ?? 'Se genera automáticamente desde el título'}
              fullWidth
              required
            />
          </Grid>

          <Grid size={12}>
            <TextField
              value={formValues.description ?? ''}
              onChange={handleTextFieldChange}
              name="description"
              label="Descripción"
              error={!!formErrors.description}
              helperText={formErrors.description ?? ' '}
              fullWidth
              required
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              type="number"
              value={formValues.price ?? ''}
              onChange={handleNumberFieldChange}
              name="price"
              label="Precio"
              error={!!formErrors.price}
              helperText={formErrors.price ?? ' '}
              fullWidth
              required
              slotProps={
                {htmlInput: { min: 0, step: 0.01 }}
              }
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              type="number"
              value={formValues.stock ?? ''}
              onChange={handleNumberFieldChange}
              name="stock"
              label="Stock"
              error={!!formErrors.stock}
              helperText={formErrors.stock ?? ' '}
              fullWidth
              required
              slotProps={
                {htmlInput: { min: 0 }}
              }
            />
          </Grid>

          {/* Tallas */}
          <Grid size={12}>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Tallas
            </Typography>
          </Grid>

          <Grid size={12}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              {sizes.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No hay tallas disponibles
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {sizes.map((size) => (
                    <FormControlLabel
                      key={size.id}
                      control={
                        <Checkbox
                          checked={(formValues.sizeIds as number[] || []).includes(size.id)}
                          onChange={(e) => handleMultiSelectChange('sizeIds', size.id, e.target.checked)}
                        />
                      }
                      label={size.name}
                    />
                  ))}
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Colores */}
          <Grid size={12}>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Colores
            </Typography>
          </Grid>

          <Grid size={12}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              {colors.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No hay colores disponibles
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {colors.map((color) => (
                    <FormControlLabel
                      key={color.id}
                      control={
                        <Checkbox
                          checked={(formValues.colorIds as number[] || []).includes(color.id)}
                          onChange={(e) => handleMultiSelectChange('colorIds', color.id, e.target.checked)}
                        />
                      }
                      label={color.name}
                    />
                  ))}
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Categorías */}
          <Grid size={12}>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Categorías
            </Typography>
          </Grid>

          <Grid size={12}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              {tags.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No hay categorías disponibles
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {tags.map((tag) => (
                    <FormControlLabel
                      key={tag.id}
                      control={
                        <Checkbox
                          checked={(formValues.tagIds as number[] || []).includes(tag.id)}
                          onChange={(e) => handleMultiSelectChange('tagIds', tag.id, e.target.checked)}
                        />
                      }
                      label={tag.name}
                    />
                  ))}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </FormGroup>

      <Stack direction="row" spacing={2} justifyContent="space-between" sx={{ mt: 3 }}>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
        >
          Atrás
        </Button>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Guardando...' : submitButtonLabel}
        </Button>
      </Stack>
    </Box>
  );
}