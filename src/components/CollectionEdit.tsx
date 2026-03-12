import * as React from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import { AccionesCollection } from '../store/actions/collection';
import {
    collectionActualSelector,
    obtenerCollectionEnProgresoSelector,
} from '../store/selectors/collection';
import CollectionForm, {
    type CollectionFormFieldValue,
    type CollectionFormState,
    type CollectionFormValues,
    formValuesToRequest,
} from './CollectionForm';
import PageContainer from './PageContainer';
import type { CollectionUpdateRequest } from '../models/Collection';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

const validateCollection = (values: CollectionFormValues) => {
    const errors: Partial<Record<keyof CollectionFormValues, string>> = {};
    if (!values.slug || values.slug.trim() === '') {
        errors.slug = 'El slug es requerido';
    }
    if (!values.title || values.title.trim() === '') {
        errors.title = 'El título es requerido';
    }
    return { errors, isValid: Object.keys(errors).length === 0 };
};

export default function CollectionEdit() {
    const { collectionId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch<any>();
    const notifications = useNotifications();

    const collection = useSelector(collectionActualSelector);
    const isLoadingCollection = useSelector(obtenerCollectionEnProgresoSelector);

    React.useEffect(() => {
        if (collectionId) {
            dispatch(AccionesCollection.obtenerCollectionPorId(Number(collectionId)));
        }
        return () => {
            dispatch(AccionesCollection.limpiarCollectionActual());
        };
    }, [dispatch, collectionId]);

    const [formState, setFormState] = React.useState<CollectionFormState>({
        values: {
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
        },
        errors: {},
    });

    React.useEffect(() => {
        if (collection) {
            // tagNames[] → comma-separated string for the form
            const tagNamesStr = Array.isArray(collection.filters?.tagNames)
                ? collection.filters.tagNames.join(', ')
                : '';

            setFormState({
                values: {
                    slug: collection.slug,
                    title: collection.title,
                    description: collection.description ?? '',
                    heroImageUrl: collection.heroImageUrl ?? '',
                    position: collection.position,
                    active: collection.active,
                    tagNamesStr,
                    minPrice: collection.filters?.minPrice != null ? String(collection.filters.minPrice) : '',
                    maxPrice: collection.filters?.maxPrice != null ? String(collection.filters.maxPrice) : '',
                    type: (collection.filters?.type as '' | 'product' | 'service') ?? '',
                    sort: collection.filters?.sort ?? 'latest',
                },
                errors: {},
            });
        }
    }, [collection]);

    const handleFormFieldChange = React.useCallback(
        (name: keyof CollectionFormState['values'], value: CollectionFormFieldValue) => {
            setFormState((prev) => {
                const newValues = { ...prev.values, [name]: value };
                const { errors } = validateCollection(newValues);
                return {
                    values: newValues,
                    errors: { ...prev.errors, [name]: errors[name as keyof CollectionFormValues] },
                };
            });
        },
        [],
    );

    const handleFormReset = React.useCallback(() => {
        navigate('/collections');
    }, [navigate]);

    const handleFormSubmit = React.useCallback(async () => {
        const { errors, isValid } = validateCollection(formState.values);
        if (!isValid) {
            setFormState((prev) => ({ ...prev, errors }));
            return;
        }

        try {
            await dispatch(
                AccionesCollection.actualizarCollection(
                    Number(collectionId),
                    formValuesToRequest(formState.values) as CollectionUpdateRequest,
                ),
            );
            notifications.show('Colección actualizada exitosamente.', {
                severity: 'success',
                autoHideDuration: 3000,
            });
            navigate('/collections');
        } catch (updateError) {
            notifications.show(
                extractErrorMessage(updateError),
                { severity: 'error', autoHideDuration: 3000 },
            );
        }
    }, [formState.values, collectionId, navigate, notifications, dispatch]);

    if (isLoadingCollection || !collection) {
        return (
            <PageContainer
                title="Editar Colección"
                breadcrumbs={[{ title: 'Colecciones', path: '/collections' }, { title: 'Editar' }]}
            >
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            </PageContainer>
        );
    }

    return (
        <PageContainer
            title="Editar Colección"
            breadcrumbs={[{ title: 'Colecciones', path: '/collections' }, { title: 'Editar' }]}
        >
            <CollectionForm
                formState={formState}
                onFieldChange={handleFormFieldChange}
                onSubmit={handleFormSubmit}
                onReset={handleFormReset}
                submitButtonLabel="Actualizar"
            />
        </PageContainer>
    );
}
