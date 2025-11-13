import * as React from 'react';
import { useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { AccionesProduct } from '../store/actions/product';
import ProductForm, {
  type FormFieldValue,
  type ProductFormState,
} from './ProductForm';
import PageContainer from './PageContainer';
import type { CreateProductRequest } from '../models/Product';
import { AccionesSize } from '../store/actions/size';
import { AccionesColor } from '../store/actions/color';
import { AccionesTag } from '../store/actions/tag';
import { listaSizesSelector } from '../store/selectors/size';
import { listaColorsSelector } from '../store/selectors/color';
import { listaTagsSelector } from '../store/selectors/tag';

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const INITIAL_FORM_VALUES: Partial<ProductFormState['values']> = {
  status: 'draft',
  sizeIds: [],
  colorIds: [],
  tagIds: [],
};

// Validación simple
const validateProduct = (values: Partial<CreateProductRequest>) => {
  const errors: Partial<Record<keyof CreateProductRequest, string>> = {};

  if (!values.title || values.title.trim() === '') {
    errors.title = 'El título es requerido';
  }

  if (!values.slug || values.slug.trim() === '') {
    errors.slug = 'El slug es requerido';
  }

  if (!values.description || values.description.trim() === '') {
    errors.description = 'La descripción es requerida';
  }

  if (!values.price || values.price <= 0) {
    errors.price = 'El precio debe ser mayor a 0';
  }

  if (values.stock === undefined || values.stock < 0) {
    errors.stock = 'El stock no puede ser negativo';
  }

  return { errors, isValid: Object.keys(errors).length === 0 };
};

export default function ProductCreate() {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const notifications = useNotifications();

  // Cargar datos necesarios para el formulario
  const sizes = useSelector(listaSizesSelector) || [];
  const colors = useSelector(listaColorsSelector) || [];
  const tags = useSelector(listaTagsSelector) || [];

React.useEffect(() => {
    // Cargar sizes, colors y tags al montar el componente
    dispatch(AccionesSize.obtenerSizes());
    dispatch(AccionesColor.obtenerColors());
    dispatch(AccionesTag.obtenerTags());
  }, [dispatch]);

  const [formState, setFormState] = React.useState<ProductFormState>(() => ({
    values: INITIAL_FORM_VALUES,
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
        const { errors } = validateProduct(newValues as CreateProductRequest);
        const newErrors = {
          ...prevState.errors,
          [name]: errors[name as keyof CreateProductRequest],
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
      values: INITIAL_FORM_VALUES,
      errors: {},
    });
  }, []);

  const handleFormSubmit = React.useCallback(async () => {
    const { errors, isValid } = validateProduct(formState.values as CreateProductRequest);
    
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
      await dispatch(AccionesProduct.crearProducto(formState.values as CreateProductRequest));
      
      notifications.show('Producto creado exitosamente.', {
        severity: 'success',
        autoHideDuration: 3000,
      });

      navigate('/products');
    } catch (createError) {
      notifications.show(
        `Error al crear producto: ${(createError as Error).message}`,
        {
          severity: 'error',
          autoHideDuration: 3000,
        },
      );
    }
  }, [formState.values, navigate, notifications, dispatch]);

  return (
    <PageContainer
      title="Nuevo Producto"
      breadcrumbs={[{ title: 'Productos', path: '/products' }, { title: 'Nuevo' }]}
    >
      <ProductForm
        formState={formState}
        onFieldChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        submitButtonLabel="Crear"
        sizes={sizes}
        colors={colors}
        tags={tags}
      />
    </PageContainer>
  );
}