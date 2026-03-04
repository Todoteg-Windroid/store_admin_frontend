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
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import Autocomplete from '@mui/material/Autocomplete';
import type { CreateProductRequest, UpdateProductRequest, TagDTO, ProductVariantRequestDTO, ImageDTO } from '../models/Product';
import type { VariantTypeDTO as StoreVariantTypeDTO, VariantOptionDTO } from '../models/Variant';

export interface ProductFormState {
  values: Partial<CreateProductRequest | UpdateProductRequest>;
  errors: Partial<Record<keyof CreateProductRequest, string>>;
}

export type FormFieldValue = string | number | number[] | Record<string, string> | ProductVariantRequestDTO[] | null;

export interface ProductFormProps {
  formState: ProductFormState;
  onFieldChange: (
    name: keyof ProductFormState['values'],
    value: FormFieldValue,
  ) => void;
  onSubmit: (formValues: Partial<ProductFormState['values']>) => Promise<void>;
  submitButtonLabel: string;
  backButtonPath?: string;
  variantTypes: StoreVariantTypeDTO[];
  tags: TagDTO[];
  productImages?: ImageDTO[];
}

// Sub-componente para gestionar Variantes (cada variante = 1 tipo + 1 opción + stock + imagen independiente)
const VariantBuilder = React.memo(({ initialVariants, variantTypes, productImages = [], onChange }: { initialVariants: ProductVariantRequestDTO[], variantTypes: StoreVariantTypeDTO[], productImages?: ImageDTO[], onChange: (v: ProductVariantRequestDTO[]) => void }) => {
  const [variants, setVariants] = React.useState<ProductVariantRequestDTO[]>(initialVariants || []);

  // Estado separado para rastrear el typeId seleccionado por cada variante (índice → typeId)
  const deriveTypeSelections = React.useCallback((vars: ProductVariantRequestDTO[], types: StoreVariantTypeDTO[]) => {
    return vars.map(v => {
      const optId = v.optionIds?.[0];
      if (!optId) return null;
      const type = types.find(vt => vt.options.some(o => o.id === optId));
      return type ? type.id : null;
    });
  }, []);

  const [typeSelections, setTypeSelections] = React.useState<(number | null)[]>(() =>
    deriveTypeSelections(initialVariants || [], variantTypes)
  );

  // Re-derive typeSelections when variantTypes loads asynchronously (fixes edit form race condition)
  React.useEffect(() => {
    if (variantTypes.length === 0) return;
    setTypeSelections(prev => {
      const hasUnresolved = prev.some((sel, idx) => sel === null && variants[idx]?.optionIds?.[0]);
      if (!hasUnresolved) return prev;
      return prev.map((sel, idx) => {
        if (sel !== null) return sel;
        const optId = variants[idx]?.optionIds?.[0];
        if (!optId) return null;
        const type = variantTypes.find(vt => vt.options.some(o => o.id === optId));
        return type ? type.id : null;
      });
    });
  }, [variantTypes]);

  const handleAdd = () => {
    const newVariant: ProductVariantRequestDTO = { stock: 0, sku: `SKU-${Date.now()}`, optionIds: [] };
    const next = [...variants, newVariant];
    setVariants(next);
    setTypeSelections(prev => [...prev, null]);
    onChange(next);
  };

  const handleChange = (idx: number, field: keyof ProductVariantRequestDTO, val: any) => {
    const next = [...variants];
    next[idx] = { ...next[idx], [field]: val };
    setVariants(next);
    onChange(next);
  };

  const handleTypeChange = (idx: number, typeId: number | null) => {
    const next = [...variants];
    next[idx] = { ...next[idx], optionIds: [] };
    setVariants(next);
    setTypeSelections(prev => { const n = [...prev]; n[idx] = typeId; return n; });
    onChange(next);
  };

  const handleOptionChange = (idx: number, optionId: number | undefined) => {
    const next = [...variants];
    next[idx] = { ...next[idx], optionIds: optionId ? [optionId] : [] };
    setVariants(next);
    onChange(next);
  };

  const handleRemove = (idx: number) => {
    const next = variants.filter((_, i) => i !== idx);
    setVariants(next);
    setTypeSelections(prev => prev.filter((_, i) => i !== idx));
    onChange(next);
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, width: '100%', overflowX: 'auto' }}>
      <Typography variant="subtitle2" gutterBottom>Cada variante tiene su propio tipo, opción, stock e imagen:</Typography>

      <Stack spacing={2} sx={{ minWidth: 800 }}>
        {variants.map((v, idx) => {
          const selectedTypeId = typeSelections[idx] ?? null;
          const selectedType = variantTypes.find(vt => vt.id === selectedTypeId) || null;
          const selectedOption = selectedType?.options.find(o => o.id === v.optionIds?.[0]) || null;
          const selectedImage = productImages.find(img => img.url === v.imageUrl) || null;

          return (
            <Box key={idx} sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', p: 2, border: '1px solid #eee', borderRadius: 1 }}>
              <Autocomplete
                size="small"
                sx={{ minWidth: 160 }}
                options={variantTypes}
                getOptionLabel={(vt) => vt.name}
                value={selectedType}
                onChange={(_, newVal) => handleTypeChange(idx, newVal?.id ?? null)}
                renderInput={(params) => <TextField {...params} label="Tipo de variante" />}
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
              />

              <Autocomplete
                size="small"
                sx={{ minWidth: 160 }}
                options={selectedType?.options || []}
                getOptionLabel={(o: VariantOptionDTO) => o.value}
                value={selectedOption}
                onChange={(_, newVal) => handleOptionChange(idx, newVal?.id)}
                disabled={!selectedType}
                renderInput={(params) => <TextField {...params} label="Opción" />}
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
              />

              <TextField label="Stock" type="number" size="small" value={v.stock} onChange={(e) => handleChange(idx, 'stock', Number(e.target.value))} sx={{ width: 100 }} />
              <TextField label="SKU" size="small" value={v.sku} onChange={(e) => handleChange(idx, 'sku', e.target.value)} sx={{ flex: 1, minWidth: 150 }} />
              <Autocomplete
                size="small"
                sx={{ flex: 2, minWidth: 200 }}
                options={productImages}
                getOptionLabel={(img: ImageDTO) => img.url.split('/').pop() || img.url}
                value={selectedImage}
                onChange={(_, newVal) => handleChange(idx, 'imageUrl', newVal?.url)}
                renderInput={(params) => <TextField {...params} label="Imagen (Opcional)" />}
                renderOption={(props, img) => (
                  <Box component="li" {...props} key={img.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <img src={img.url} alt="thumbnail" style={{ width: 28, height: 28, objectFit: 'cover', borderRadius: 4 }} />
                    <Typography variant="body2" noWrap>{img.url.split('/').pop()}</Typography>
                  </Box>
                )}
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
              />
              <IconButton color="error" onClick={() => handleRemove(idx)}><DeleteIcon /></IconButton>
            </Box>
          );
        })}
        <Button startIcon={<AddIcon />} variant="outlined" onClick={handleAdd} sx={{ alignSelf: 'flex-start' }}>Añadir Variante</Button>
      </Stack>
    </Paper>
  );
});

// Sub-componente para el editor memoizado
const RichTextEditor = React.memo(({ value, onChange, error }: { value: string, onChange: (val: string) => void, error?: string }) => (
  <FormControl fullWidth error={!!error}>
    <Typography variant="body1" sx={{ mb: 1, color: error ? 'error.main' : 'text.secondary' }}>
      Descripción
    </Typography>
    <Paper variant="outlined">
      <ReactQuill 
        theme="snow" 
        value={value} 
        onChange={onChange}
        style={{ height: '250px', marginBottom: '45px' }}
      />
    </Paper>
    <FormHelperText>{error ?? ' '}</FormHelperText>
  </FormControl>
));

// Sub-componente para la ficha técnica memoizada
const TechnicalSpecs = React.memo(({ initialAttributes, onChange }: { initialAttributes: Record<string, string>, onChange: (attrs: Record<string, string>) => void }) => {
  const [localAttrs, setLocalAttrs] = React.useState<{key: string, value: string}[]>(() => 
    Object.entries(initialAttributes || {}).map(([key, value]) => ({ key, value }))
  );

  const handleAdd = () => setLocalAttrs([...localAttrs, { key: '', value: '' }]);
  
  const handleChange = (idx: number, field: 'key' | 'value', val: string) => {
    const next = [...localAttrs];
    next[idx][field] = val;
    setLocalAttrs(next);
    
    const record: Record<string, string> = {};
    next.forEach(a => { if (a.key.trim()) record[a.key.trim()] = a.value; });
    onChange(record);
  };

  const handleRemove = (idx: number) => {
    const next = localAttrs.filter((_, i) => i !== idx);
    setLocalAttrs(next);
    const record: Record<string, string> = {};
    next.forEach(a => { if (a.key.trim()) record[a.key.trim()] = a.value; });
    onChange(record);
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        {localAttrs.map((attr, index) => (
          <Box key={index} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField label="Nombre" size="small" value={attr.key} onChange={(e) => handleChange(index, 'key', e.target.value)} sx={{ flex: 1 }} />
            <TextField label="Valor" size="small" value={attr.value} onChange={(e) => handleChange(index, 'value', e.target.value)} sx={{ flex: 2 }} />
            <IconButton color="error" onClick={() => handleRemove(index)}><DeleteIcon /></IconButton>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} variant="outlined" onClick={handleAdd} sx={{ alignSelf: 'flex-start' }}>Añadir Especificación</Button>
      </Stack>
    </Paper>
  );
});

// Sub-componente para campos de texto optimizados
const OptimizedTextField = React.memo(({ label, name, value, onChange, error, helperText, type = 'text', fullWidth = true, required = false, slotProps }: any) => {
  const [localValue, setLocalValue] = React.useState(value ?? '');

  // Sincronizar valor local si el valor externo cambia (ej: por carga inicial o slug automático)
  React.useEffect(() => {
    setLocalValue(value ?? '');
  }, [value]);

  const handleBlur = () => {
    if (localValue !== value) {
      onChange({ target: { name, value: localValue } });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(e.target.value);
    // Para el título y slug queremos actualización inmediata para que se vea el cambio reflejado entre ellos
    if (name === 'title' || name === 'slug') {
        onChange(e);
    }
  };

  return (
    <TextField
      label={label}
      name={name}
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      error={error}
      helperText={helperText}
      type={type}
      fullWidth={fullWidth}
      required={required}
      slotProps={slotProps}
    />
  );
});

export default function ProductForm(props: ProductFormProps) {
  const { formState, onFieldChange, onSubmit, submitButtonLabel, backButtonPath, variantTypes, tags, productImages } = props;
  const formValues = formState.values;
  const formErrors = formState.errors;
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleDescriptionChange = React.useCallback((content: string) => {
    onFieldChange('description', content);
  }, [onFieldChange]);

  const handleAttributesChange = React.useCallback((attrs: Record<string, string>) => {
    onFieldChange('attributes', attrs);
  }, [onFieldChange]);

  const handleSubmit = React.useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try { await onSubmit(formValues); } finally { setIsSubmitting(false); }
  }, [formValues, onSubmit]);

  const handleTextFieldChange = React.useCallback((event: any) => {
    onFieldChange(event.target.name as keyof ProductFormState['values'], event.target.value);
  }, [onFieldChange]);

  const handleNumberFieldChange = React.useCallback((event: any) => {
    onFieldChange(event.target.name as keyof ProductFormState['values'], Number(event.target.value));
  }, [onFieldChange]);

  const handleSelectFieldChange = React.useCallback((event: SelectChangeEvent) => {
    onFieldChange(event.target.name as keyof ProductFormState['values'], event.target.value);
  }, [onFieldChange]);

  const handleMultiSelectChange = React.useCallback((fieldName: 'tagIds', itemId: number, checked: boolean) => {
    const currentValues = (formValues[fieldName] as number[]) || [];
    const newValues = checked ? [...currentValues, itemId] : currentValues.filter(id => id !== itemId);
    onFieldChange(fieldName, newValues);
  }, [formValues, onFieldChange]);

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate autoComplete="off" sx={{ width: '100%' }}>
      <FormGroup>
        <Grid container spacing={3} sx={{ mb: 2, width: '100%' }}>
          <Grid size={12}><Typography variant="h6" gutterBottom>Información Básica</Typography></Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <OptimizedTextField 
                label="Título" 
                name="title" 
                value={formValues.title} 
                onChange={handleTextFieldChange} 
                error={!!formErrors.title} 
                helperText={formErrors.title} 
                required 
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <FormControl fullWidth error={!!formErrors.status}>
              <InputLabel>Estado</InputLabel>
              <Select value={formValues.status ?? 'draft'} onChange={handleSelectFieldChange} name="status" label="Estado" fullWidth>
                <MenuItem value="draft">Borrador</MenuItem>
                <MenuItem value="published">Publicado</MenuItem>
              </Select>
              <FormHelperText>{formErrors.status ?? ' '}</FormHelperText>
            </FormControl>
          </Grid>
          <Grid size={12}>
            <OptimizedTextField 
                label="Slug" 
                name="slug" 
                value={formValues.slug} 
                onChange={handleTextFieldChange} 
                error={!!formErrors.slug} 
                helperText={formErrors.slug ?? 'Se genera automáticamente'} 
                required 
            />
          </Grid>
          <Grid size={12}>
            <RichTextEditor value={formValues.description ?? ''} onChange={handleDescriptionChange} error={formErrors.description} />
          </Grid>
          <Grid size={12} sx={{ mt: 2 }}><Typography variant="h6" gutterBottom>Ficha Técnica (Atributos)</Typography></Grid>
          <Grid size={12}>
            <TechnicalSpecs initialAttributes={formValues.attributes as Record<string, string>} onChange={handleAttributesChange} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <OptimizedTextField 
                label="Precio" 
                name="price" 
                type="number"
                value={formValues.price} 
                onChange={handleNumberFieldChange} 
                error={!!formErrors.price} 
                helperText={formErrors.price} 
                required 
                slotProps={{htmlInput: { min: 0, step: 0.01 }}}
            />
          </Grid>
          {/* Stock removed, managed by variants */}
          <Grid size={12} sx={{ mt: 2 }}><Typography variant="h6" gutterBottom>Variantes (Stock, SKU, Imágenes)</Typography></Grid>
          <Grid size={12}>
            <VariantBuilder 
              initialVariants={(formValues.variants as ProductVariantRequestDTO[]) || []}
              variantTypes={variantTypes}
              productImages={productImages}
              onChange={(variants) => onFieldChange('variants', variants)}
            />
          </Grid>
          <Grid size={12} sx={{ mt: 2 }}><Typography variant="h6" gutterBottom>Categorías</Typography></Grid>
          <Grid size={12}><Paper variant="outlined" sx={{ p: 2, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {tags.map(t => <FormControlLabel key={t.id} control={<Checkbox checked={((formValues.tagIds as number[]) || []).includes(t.id)} onChange={e => handleMultiSelectChange('tagIds', t.id, e.target.checked)} />} label={t.name} />)}
          </Paper></Grid>
        </Grid>
      </FormGroup>
      <Stack direction="row" spacing={2} justifyContent="space-between" sx={{ mt: 3 }}>
        <Button variant="contained" startIcon={<ArrowBackIcon />} onClick={() => navigate(backButtonPath ?? '/products')}>Atrás</Button>
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : submitButtonLabel}</Button>
      </Stack>
    </Box>
  );
}