import * as React from 'react';
import { useNavigate, useParams } from 'react-router';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import {
  useGetVideoByIdQuery,
  useUpdateVideoMutation,
  useGetProductsQuery,
} from '../store/adminApi';
import VideoForm, { type FormFieldValue, type VideoFormState } from './VideoForm';
import PageContainer from './PageContainer';
import type { UpdateVideoRequest } from '../models/VideoReel';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

const validateVideo = (values: Partial<UpdateVideoRequest & { productId: number }>) => {
  const errors: Partial<Record<string, string>> = {};
  if (!values.thumbnailUrl || values.thumbnailUrl.trim() === '') {
    errors.thumbnailUrl = 'La URL de la miniatura es requerida';
  }
  if (!values.username || (values.username as string).trim() === '') {
    errors.username = 'El nombre de usuario es requerido';
  }
  if (!values.productId) {
    errors.productId = 'Debes seleccionar un producto';
  }
  return { errors, isValid: Object.keys(errors).length === 0 };
};

export default function VideoEdit() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const { data: video, isLoading: isLoadingVideo } = useGetVideoByIdQuery(
    Number(videoId),
    { skip: !videoId },
  );
  const { data: productsPage } = useGetProductsQuery({ page: 0, pageSize: 100 });
  const products = productsPage?.content ?? [];

  const [updateVideo] = useUpdateVideoMutation();

  const [formState, setFormState] = React.useState<VideoFormState>({
    values: {},
    errors: {},
  });

  React.useEffect(() => {
    if (video) {
      setFormState({
        values: {
          videoUrl: video.videoUrl,
          thumbnailUrl: video.thumbnailUrl,
          username: video.username,
          productId: video.productId,
        },
        errors: {},
      });
    }
  }, [video]);

  const handleFormFieldChange = React.useCallback(
    (name: keyof VideoFormState['values'], value: FormFieldValue) => {
      setFormState((prev) => {
        const newValues = { ...prev.values, [name]: value };
        const { errors } = validateVideo(newValues);
        return {
          values: newValues,
          errors: { ...prev.errors, [name]: errors[name as string] },
        };
      });
    },
    [],
  );

  const handleFormReset = React.useCallback(() => {
    navigate('/videos');
  }, [navigate]);

  const handleFormSubmit = React.useCallback(async () => {
    const { errors, isValid } = validateVideo(formState.values);
    if (!isValid) {
      setFormState((prev) => ({ ...prev, errors }));
      return;
    }

    try {
      await updateVideo({ id: Number(videoId), body: formState.values as UpdateVideoRequest }).unwrap();
      notifications.show('Video actualizado exitosamente.', {
        severity: 'success',
        autoHideDuration: 3000,
      });
      navigate('/videos');
    } catch (updateError) {
      notifications.show(
        extractErrorMessage(updateError),
        { severity: 'error', autoHideDuration: 3000 },
      );
    }
  }, [formState.values, videoId, navigate, notifications, updateVideo]);

  if (isLoadingVideo || !video) {
    return (
      <PageContainer
        title="Editar Video"
        breadcrumbs={[{ title: 'Videos', path: '/videos' }, { title: 'Editar' }]}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Editar Video"
      breadcrumbs={[{ title: 'Videos', path: '/videos' }, { title: 'Editar' }]}
    >
      <VideoForm
        formState={formState}
        onFieldChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        submitButtonLabel="Actualizar"
        products={products}
      />
    </PageContainer>
  );
}
