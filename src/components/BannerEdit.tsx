import * as React from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import { AccionesBanner } from '../store/actions/banner';
import {
  bannerActualSelector,
  obtenerBannerEnProgresoSelector,
} from '../store/selectors/banner';
import BannerForm, { type FormFieldValue, type BannerFormState } from './BannerForm';
import PageContainer from './PageContainer';
import type { UpdateBannerRequest } from '../models/EditorialBanner';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

const validateBanner = (values: Partial<UpdateBannerRequest>) => {
  const errors: Partial<Record<string, string>> = {};
  if (!values.imageUrl || values.imageUrl.trim() === '') {
    errors.imageUrl = 'La URL de la imagen es requerida';
  }
  if (!values.title || (values.title as string).trim() === '') {
    errors.title = 'El título es requerido';
  }
  return { errors, isValid: Object.keys(errors).length === 0 };
};

export default function BannerEdit() {
  const { bannerId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const notifications = useNotifications();

  const banner = useSelector(bannerActualSelector);
  const isLoadingBanner = useSelector(obtenerBannerEnProgresoSelector);

  React.useEffect(() => {
    if (bannerId) {
      dispatch(AccionesBanner.obtenerBannerPorId(Number(bannerId)));
    }
    return () => {
      dispatch(AccionesBanner.limpiarBannerActual());
    };
  }, [dispatch, bannerId]);

  const [formState, setFormState] = React.useState<BannerFormState>({
    values: {},
    errors: {},
  });

  React.useEffect(() => {
    if (banner) {
      setFormState({
        values: {
          imageUrl: banner.imageUrl,
          title: banner.title,
          subtitle: banner.subtitle,
          linkUrl: banner.linkUrl,
          position: banner.position,
          active: banner.active,
          productId: banner.productId,
        },
        errors: {},
      });
    }
  }, [banner]);

  const handleFormFieldChange = React.useCallback(
    (name: keyof BannerFormState['values'], value: FormFieldValue) => {
      setFormState((prev) => {
        const newValues = { ...prev.values, [name]: value };
        const { errors } = validateBanner(newValues);
        return {
          values: newValues,
          errors: { ...prev.errors, [name]: errors[name as string] },
        };
      });
    },
    [],
  );

  const handleFormReset = React.useCallback(() => {
    navigate('/banners');
  }, [navigate]);

  const handleFormSubmit = React.useCallback(async () => {
    const { errors, isValid } = validateBanner(formState.values);
    if (!isValid) {
      setFormState((prev) => ({ ...prev, errors }));
      return;
    }

    try {
      await dispatch(
        AccionesBanner.actualizarBanner(Number(bannerId), formState.values as UpdateBannerRequest),
      );
      notifications.show('Banner actualizado exitosamente.', {
        severity: 'success',
        autoHideDuration: 3000,
      });
      navigate('/banners');
    } catch (updateError) {
      notifications.show(
        extractErrorMessage(updateError),
        { severity: 'error', autoHideDuration: 3000 },
      );
    }
  }, [formState.values, bannerId, navigate, notifications, dispatch]);

  if (isLoadingBanner || !banner) {
    return (
      <PageContainer
        title="Editar Anuncio"
        breadcrumbs={[{ title: 'Anuncios', path: '/banners' }, { title: 'Editar' }]}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Editar Anuncio"
      breadcrumbs={[{ title: 'Anuncios', path: '/banners' }, { title: 'Editar' }]}
    >
      <BannerForm
        formState={formState}
        onFieldChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        submitButtonLabel="Actualizar"
      />
    </PageContainer>
  );
}
