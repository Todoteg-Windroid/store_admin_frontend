import * as React from 'react';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import { AccionesBanner } from '../store/actions/banner';
import BannerForm, { type FormFieldValue, type BannerFormState } from './BannerForm';
import PageContainer from './PageContainer';
import type { CreateBannerRequest } from '../models/EditorialBanner';

const INITIAL_FORM_VALUES: Partial<CreateBannerRequest> = {
  imageUrl: '',
  title: '',
  subtitle: '',
  linkUrl: '',
  position: 0,
  active: true,
  productId: undefined,
};

const validateBanner = (values: Partial<CreateBannerRequest>) => {
  const errors: Partial<Record<keyof CreateBannerRequest, string>> = {};
  if (!values.imageUrl || values.imageUrl.trim() === '') {
    errors.imageUrl = 'La URL de la imagen es requerida';
  }
  if (!values.title || values.title.trim() === '') {
    errors.title = 'El título es requerido';
  }
  return { errors, isValid: Object.keys(errors).length === 0 };
};

export default function BannerCreate() {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const notifications = useNotifications();

  const [formState, setFormState] = React.useState<BannerFormState>(() => ({
    values: INITIAL_FORM_VALUES,
    errors: {},
  }));

  const handleFormFieldChange = React.useCallback(
    (name: keyof BannerFormState['values'], value: FormFieldValue) => {
      setFormState((prev) => {
        const newValues = { ...prev.values, [name]: value };
        const { errors } = validateBanner(newValues as CreateBannerRequest);
        return {
          values: newValues,
          errors: { ...prev.errors, [name]: errors[name as keyof CreateBannerRequest] },
        };
      });
    },
    [],
  );

  const handleFormReset = React.useCallback(() => {
    navigate('/banners');
  }, [navigate]);

  const handleFormSubmit = React.useCallback(async () => {
    const { errors, isValid } = validateBanner(formState.values as CreateBannerRequest);
    if (!isValid) {
      setFormState((prev) => ({ ...prev, errors }));
      return;
    }

    try {
      await dispatch(AccionesBanner.crearBanner(formState.values as CreateBannerRequest));
      notifications.show('Banner creado exitosamente.', {
        severity: 'success',
        autoHideDuration: 3000,
      });
      navigate('/banners');
    } catch (createError) {
      notifications.show(
        extractErrorMessage(createError),
        { severity: 'error', autoHideDuration: 3000 },
      );
    }
  }, [formState.values, navigate, notifications, dispatch]);

  return (
    <PageContainer
      title="Nuevo Anuncio"
      breadcrumbs={[{ title: 'Anuncios', path: '/banners' }, { title: 'Nuevo' }]}
    >
      <BannerForm
        formState={formState}
        onFieldChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        submitButtonLabel="Crear"
      />
    </PageContainer>
  );
}
