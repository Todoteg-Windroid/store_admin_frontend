import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate, useParams } from 'react-router';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import {
  useGetProductByIdQuery,
  useUpdateProductMutation,
  useGetTagsQuery,
  useGetVariantsQuery,
} from '../store/adminApi';
import ProductForm, {
  type FormFieldValue,
  type ProductFormState,
} from './ProductForm';
import PageContainer from './PageContainer';
import type { UpdateProductRequest } from '../models/Product';

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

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

  return { errors, isValid: Object.keys(errors).length === 0 };
};

function ProductEditForm({
  initialValues,
  onSubmit,
  variantTypes,
  tags,
  productImages,
}: {
  initialValues: Partial<ProductFormState['values']>;
  onSubmit: (formValues: Partial<ProductFormState['values']>) => Promise<void>;
  variantTypes: any[];
  tags: any[];
  productImages: any[];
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
        let newValues: Partial<ProductFormState['values']>;
        if (name === 'title' && value) {
          newValues = {
            ...prevState.values,
            title: value as string,
            slug: generateSlug(value as string),
          };
        } else {
          newValues = { ...prevState.values, [name]: value };
        }

        const { errors } = validateProduct(newValues as UpdateProductRequest);
        const newErrors = {
          ...prevState.errors,
          [name]: errors[name as keyof UpdateProductRequest],
        };

        return { values: newValues, errors: newErrors };
      });
    },
    [],
  );

  const handleFormSubmit = React.useCallback(async () => {
    const { errors, isValid } = validateProduct(formState.values as UpdateProductRequest);

    if (!isValid) {
      setFormState((prev) => ({ ...prev, errors }));
      return;
    }

    setFormState((prev) => ({ ...prev, errors: {} }));

    try {
      await onSubmit(formState.values);
      notifications.show('Producto actualizado exitosamente.', {
        severity: 'success',
        autoHideDuration: 3000,
      });
      navigate('/products');
    } catch (editError) {
      notifications.show(extractErrorMessage(editError), {
        severity: 'error',
        autoHideDuration: 3000,
      });
    }
  }, [formState.values, navigate, notifications, onSubmit]);

  return (
    <ProductForm
      formState={formState}
      onFieldChange={handleFormFieldChange}
      onSubmit={handleFormSubmit}
      submitButtonLabel="Guardar"
      backButtonPath={`/products/${productId}`}
      variantTypes={variantTypes}
      tags={tags}
      productImages={productImages}
    />
  );
}

export default function ProductEdit() {
  const { productId } = useParams();

  const { data: product, isLoading, error } = useGetProductByIdQuery(
    Number(productId),
    { skip: !productId },
  );

  const { data: tags = [] } = useGetTagsQuery();
  const { data: variantTypes = [] } = useGetVariantsQuery();
  const [updateProduct] = useUpdateProductMutation();

  const handleSubmit = React.useCallback(
    async (formValues: Partial<ProductFormState['values']>) => {
      if (productId) {
        await updateProduct({
          id: Number(productId),
          body: formValues as UpdateProductRequest,
        }).unwrap();
      }
    },
    [productId, updateProduct],
  );

  const initialValues = React.useMemo<Partial<ProductFormState['values']> | null>(() => {
    if (!product) return null;
    return {
      title: product.title,
      price: Number(product.price),
      description: product.description,
      slug: product.slug,
      status: product.status,
      type: product.type ?? 'product',
      requiresShipping: product.requiresShipping ?? true,
      stock: product.stock ?? 0,
      tagIds: product.tags.map((t: any) => t.id),
      attributes: product.attributes || {},
      variants: product.variants
        ? product.variants.map((v: any) => ({
            id: v.id,
            optionIds: v.options ? v.options.map((o: any) => o.id) : [],
            stock: v.stock,
            sku: v.sku,
            imageUrl: v.imageUrl,
          }))
        : [],
    };
  }, [product]);

  const renderContent = () => {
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
          <Alert severity="error">{extractErrorMessage(error)}</Alert>
        </Box>
      );
    }

    if (!initialValues) {
      return (
        <Box sx={{ flexGrow: 1 }}>
          <Alert severity="warning">Producto no encontrado</Alert>
        </Box>
      );
    }

    return (
      <ProductEditForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        variantTypes={variantTypes}
        tags={tags}
        productImages={product?.images || []}
      />
    );
  };

  return (
    <PageContainer
      title={`Editar Producto ${productId}`}
      breadcrumbs={[
        { title: 'Productos', path: '/products' },
        { title: `Producto ${productId}`, path: `/products/${productId}` },
        { title: 'Editar' },
      ]}
    >
      <Box sx={{ display: 'flex', flex: 1 }}>{renderContent()}</Box>
    </PageContainer>
  );
}
