import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { AccionesProduct } from '../store/actions/product';
import {
  productoActualSelector,
  obtenerProductoEnProgresoSelector,
  errorObtenerProductoSelector,
} from '../store/selectors/product';
import ProductForm, {
  type FormFieldValue,
  type ProductFormState,
} from './ProductForm';
import PageContainer from './PageContainer';
import type { UpdateProductRequest } from '../models/Product';
import httpClient from '../services/httpClient';

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Validación simple
const validateProduct = (values: Partial<UpdateProductRequest>) => {
  const errors: Partial<Record<keyof UpdateProductRequest, string>> = {};

  if (values.title !== undefined && values.title.trim() === '') {
    errors.title = 'El título no puede estar vacío';
  }

  if (values.slug !== undefined && values.slug.trim() === '') {
    errors.slug = 'El slug no puede estar vacío';
  }

  if (values.price !== undefined && values.price <= 0) {
    errors.price = 'El precio debe ser mayor a 0';
  }

  if (values.stock !== undefined && values.stock < 0) {
    errors.stock = 'El stock no puede ser negativo';
  }

  return { errors, isValid: Object.keys(errors).length === 0 };
};

function ProductEditForm({
  initialValues,
  onSubmit,
  sizes,
  colors,
  tags,
}: {
  initialValues: Partial<ProductFormState['values']>;
  onSubmit: (formValues: Partial<ProductFormState['values']>) => Promise<void>;
  sizes: any[];
  colors: any[];
  tags: any[];
}) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const [formState, setFormState] = React.useState<ProductFormState>(() => ({
    values: initialValues,
    errors: {},
  }));

  const handleFormFieldChange = React.useCallback(
    (name: keyof ProductFormState['values'], value: FormFieldValue) => {
      setFormState((prevState) => {
        // Si el campo es 'title', también actualizar el slug automáticamente
        let newValues: Partial<ProductFormState['values']>;
        if (name === 'title' && value) {
          newValues = { 
            ...prevState.values, 
            title: value as string,
            slug: generateSlug(value as string)
          };
        } else {
          newValues = { ...prevState.values, [name]: value };
        }

        // Validar los nuevos valores
        const { errors } = validateProduct(newValues as UpdateProductRequest);
        const newErrors = {
          ...prevState.errors,
          [name]: errors[name as keyof UpdateProductRequest],
        };

        return {
          values: newValues,
          errors: newErrors,
        };
      });
    },
    [],
  );

  const handleFormReset = React.useCallback(() => {
    setFormState({
      values: initialValues,
      errors: {},
    });
  }, [initialValues]);

  const handleFormSubmit = React.useCallback(async () => {
    const { errors, isValid } = validateProduct(formState.values as UpdateProductRequest);
    
    if (!isValid) {
      setFormState((prev) => ({
        ...prev,
        errors,
      }));
      return;
    }
    
    setFormState((prev) => ({
      ...prev,
      errors: {},
    }));

    try {
      await onSubmit(formState.values);
      notifications.show('Producto actualizado exitosamente.', {
        severity: 'success',
        autoHideDuration: 3000,
      });

      navigate('/products');
    } catch (editError) {
      notifications.show(
        `Error al actualizar producto: ${(editError as Error).message}`,
        {
          severity: 'error',
          autoHideDuration: 3000,
        },
      );
    }
  }, [formState.values, navigate, notifications, onSubmit]);

  return (
    <ProductForm
      formState={formState}
      onFieldChange={handleFormFieldChange}
      onSubmit={handleFormSubmit}
      onReset={handleFormReset}
      submitButtonLabel="Guardar"
      backButtonPath={`/products/${productId}`}
      sizes={sizes}
      colors={colors}
      tags={tags}
    />
  );
}

export default function ProductEdit() {
  const { productId } = useParams();
  const dispatch = useDispatch<any>();

  const product = useSelector(productoActualSelector);
  const isLoading = useSelector(obtenerProductoEnProgresoSelector);
  const error = useSelector(errorObtenerProductoSelector);

  // Cargar datos necesarios para el formulario
  const [sizes, setSizes] = React.useState([]);
  const [colors, setColors] = React.useState([]);
  const [tags, setTags] = React.useState([]);

  React.useEffect(() => {
    // TODO: Cargar sizes, colors y tags desde el backend
    const loadFormData = async () => {
      try {
        const sizesData = await httpClient.get('/admin/sizes');
        setSizes(sizesData.data);
        const colorsData = await httpClient.get('/admin/colors');
        setColors(colorsData.data);
        const tagsData = await httpClient.get('/admin/tags');
        setTags(tagsData.data);
      } catch (error) {
        console.error('Error loading form data:', error);
      }
    };
    loadFormData();
  }, []);

  const loadData = React.useCallback(async () => {
    if (productId) {
      await dispatch(AccionesProduct.obtenerProductoPorId(Number(productId)));
    }
  }, [productId, dispatch]);

  React.useEffect(() => {
    loadData();

    // Cleanup: limpiar el producto actual cuando se desmonte el componente
    return () => {
      dispatch(AccionesProduct.limpiarProductoActual());
    };
  }, [loadData, dispatch]);

  const handleSubmit = React.useCallback(
    async (formValues: Partial<ProductFormState['values']>) => {
      if (productId) {
        await dispatch(
          AccionesProduct.actualizarProducto(Number(productId), formValues as UpdateProductRequest)
        );
      }
    },
    [productId, dispatch],
  );

  const renderEdit = React.useMemo(() => {
    if (isLoading) {
      return (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            m: 1,
          }}
        >
          <CircularProgress />
        </Box>
      );
    }
    if (error) {
      return (
        <Box sx={{ flexGrow: 1 }}>
          <Alert severity="error">{error.message}</Alert>
        </Box>
      );
    }

    if (!product) {
      return (
        <Box sx={{ flexGrow: 1 }}>
          <Alert severity="warning">Producto no encontrado</Alert>
        </Box>
      );
    }

    // Convertir el producto a formato del formulario
    const initialValues: Partial<ProductFormState['values']> = {
      title: product.title,
      price: parseFloat(product.price),
      description: product.description,
      slug: product.slug,
      stock: product.stock,
      status: product.status,
      sizeIds: product.sizes.map(s => s.id),
      colorIds: product.colors.map(c => c.id),
      tagIds: product.tags.map(t => t.id),
    };

    return (
      <ProductEditForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        sizes={sizes}
        colors={colors}
        tags={tags}
      />
    );
  }, [isLoading, error, product, handleSubmit, sizes, colors, tags]);

  return (
    <PageContainer
      title={`Editar Producto ${productId}`}
      breadcrumbs={[
        { title: 'Productos', path: '/products' },
        { title: `Producto ${productId}`, path: `/products/${productId}` },
        { title: 'Editar' },
      ]}
    >
      <Box sx={{ display: 'flex', flex: 1 }}>{renderEdit}</Box>
    </PageContainer>
  );
}