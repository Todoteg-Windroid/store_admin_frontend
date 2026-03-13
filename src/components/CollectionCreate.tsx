import * as React from 'react';
import { useNavigate } from 'react-router';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { extractErrorMessage } from '../utils/errorUtils';
import { useCreateCollectionMutation } from '../store/adminApi';
import CollectionForm, {
    type CollectionFormFieldValue,
    type CollectionFormState,
    type CollectionFormValues,
    EMPTY_COLLECTION_FORM_VALUES,
    formValuesToRequest,
} from './CollectionForm';
import PageContainer from './PageContainer';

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

export default function CollectionCreate() {
    const navigate = useNavigate();
    const notifications = useNotifications();
    const [createCollection] = useCreateCollectionMutation();

    const [formState, setFormState] = React.useState<CollectionFormState>(() => ({
        values: EMPTY_COLLECTION_FORM_VALUES,
        errors: {},
    }));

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
            await createCollection(formValuesToRequest(formState.values)).unwrap();
            notifications.show('Colección creada exitosamente.', {
                severity: 'success',
                autoHideDuration: 3000,
            });
            navigate('/collections');
        } catch (createError) {
            notifications.show(
                extractErrorMessage(createError),
                { severity: 'error', autoHideDuration: 3000 },
            );
        }
    }, [formState.values, navigate, notifications, createCollection]);

    return (
        <PageContainer
            title="Nueva Colección"
            breadcrumbs={[{ title: 'Colecciones', path: '/collections' }, { title: 'Nueva' }]}
        >
            <CollectionForm
                formState={formState}
                onFieldChange={handleFormFieldChange}
                onSubmit={handleFormSubmit}
                onReset={handleFormReset}
                submitButtonLabel="Crear"
            />
        </PageContainer>
    );
}
