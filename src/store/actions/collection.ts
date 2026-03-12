import { createAction, type Dispatch } from '@reduxjs/toolkit';
import httpClient from '../../services/httpClient';
import type { Collection, CollectionCreateRequest, CollectionUpdateRequest } from '../../models/Collection';
import { collectionsUrl } from '../../constants/serviceUrl';

export enum TipoAccionesCollection {
    OBTENER_LISTA_COLLECTIONS_EXITO = 'OBTENER_LISTA_COLLECTIONS_EXITO',
    OBTENER_LISTA_COLLECTIONS_ERROR = 'OBTENER_LISTA_COLLECTIONS_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_OBTENER_COLLECTIONS = 'CAMBIAR_ESTADO_DE_CARGA_OBTENER_COLLECTIONS',

    OBTENER_COLLECTION_EXITO = 'OBTENER_COLLECTION_EXITO',
    OBTENER_COLLECTION_ERROR = 'OBTENER_COLLECTION_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_OBTENER_COLLECTION = 'CAMBIAR_ESTADO_DE_CARGA_OBTENER_COLLECTION',

    CREAR_COLLECTION_EXITO = 'CREAR_COLLECTION_EXITO',
    CREAR_COLLECTION_ERROR = 'CREAR_COLLECTION_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_CREAR_COLLECTION = 'CAMBIAR_ESTADO_DE_CARGA_CREAR_COLLECTION',

    ACTUALIZAR_COLLECTION_EXITO = 'ACTUALIZAR_COLLECTION_EXITO',
    ACTUALIZAR_COLLECTION_ERROR = 'ACTUALIZAR_COLLECTION_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_ACTUALIZAR_COLLECTION = 'CAMBIAR_ESTADO_DE_CARGA_ACTUALIZAR_COLLECTION',

    BORRAR_COLLECTION_EXITO = 'BORRAR_COLLECTION_EXITO',
    BORRAR_COLLECTION_ERROR = 'BORRAR_COLLECTION_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_BORRAR_COLLECTION = 'CAMBIAR_ESTADO_DE_CARGA_BORRAR_COLLECTION',

    LIMPIAR_COLLECTION_ACTUAL = 'LIMPIAR_COLLECTION_ACTUAL',
}

const obtenerListaCollectionsExito = createAction<Collection[]>(TipoAccionesCollection.OBTENER_LISTA_COLLECTIONS_EXITO);
const obtenerListaCollectionsError = createAction<Error>(TipoAccionesCollection.OBTENER_LISTA_COLLECTIONS_ERROR);
const cambiarEstadoDeCargaObtenerCollections = createAction<boolean>(TipoAccionesCollection.CAMBIAR_ESTADO_DE_CARGA_OBTENER_COLLECTIONS);

const obtenerCollectionExito = createAction<Collection>(TipoAccionesCollection.OBTENER_COLLECTION_EXITO);
const obtenerCollectionError = createAction<Error>(TipoAccionesCollection.OBTENER_COLLECTION_ERROR);
const cambiarEstadoDeCargaObtenerCollection = createAction<boolean>(TipoAccionesCollection.CAMBIAR_ESTADO_DE_CARGA_OBTENER_COLLECTION);

const crearCollectionExito = createAction<Collection>(TipoAccionesCollection.CREAR_COLLECTION_EXITO);
const crearCollectionError = createAction<Error>(TipoAccionesCollection.CREAR_COLLECTION_ERROR);
const cambiarEstadoDeCargaCrearCollection = createAction<boolean>(TipoAccionesCollection.CAMBIAR_ESTADO_DE_CARGA_CREAR_COLLECTION);

const actualizarCollectionExito = createAction<Collection>(TipoAccionesCollection.ACTUALIZAR_COLLECTION_EXITO);
const actualizarCollectionError = createAction<Error>(TipoAccionesCollection.ACTUALIZAR_COLLECTION_ERROR);
const cambiarEstadoDeCargaActualizarCollection = createAction<boolean>(TipoAccionesCollection.CAMBIAR_ESTADO_DE_CARGA_ACTUALIZAR_COLLECTION);

const borrarCollectionExito = createAction<number>(TipoAccionesCollection.BORRAR_COLLECTION_EXITO);
const borrarCollectionError = createAction<Error>(TipoAccionesCollection.BORRAR_COLLECTION_ERROR);
const cambiarEstadoDeCargaBorrarCollection = createAction<boolean>(TipoAccionesCollection.CAMBIAR_ESTADO_DE_CARGA_BORRAR_COLLECTION);

const limpiarCollectionActual = createAction<undefined>(TipoAccionesCollection.LIMPIAR_COLLECTION_ACTUAL);

// Thunks
const obtenerCollections = () => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaObtenerCollections(true));
    try {
        const { data } = await httpClient.get(collectionsUrl);
        dispatch(obtenerListaCollectionsExito(data));
    } catch (error) {
        dispatch(obtenerListaCollectionsError(JSON.parse(JSON.stringify(error)) as Error));
    }
    dispatch(cambiarEstadoDeCargaObtenerCollections(false));
};

const obtenerCollectionPorId = (id: number) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaObtenerCollection(true));
    try {
        const { data: allCollections } = await httpClient.get(collectionsUrl);
        const collection = allCollections.find((c: Collection) => c.id === id);
        if (collection) {
            dispatch(obtenerCollectionExito(collection));
        } else {
            dispatch(obtenerCollectionError(new Error('Colección no encontrada')));
        }
    } catch (error) {
        dispatch(obtenerCollectionError(error as Error));
    }
    dispatch(cambiarEstadoDeCargaObtenerCollection(false));
};

const crearCollection = (collection: CollectionCreateRequest) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaCrearCollection(true));
    try {
        const { data: response } = await httpClient.post(collectionsUrl, collection);
        dispatch(crearCollectionExito(response));
        return response;
    } catch (error) {
        dispatch(crearCollectionError(error as Error));
        throw error;
    } finally {
        dispatch(cambiarEstadoDeCargaCrearCollection(false));
    }
};

const actualizarCollection = (id: number, collection: CollectionUpdateRequest) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaActualizarCollection(true));
    try {
        const { data: response } = await httpClient.put(`${collectionsUrl}/${id}`, collection);
        dispatch(actualizarCollectionExito(response));
        return response;
    } catch (error) {
        dispatch(actualizarCollectionError(error as Error));
        throw error;
    } finally {
        dispatch(cambiarEstadoDeCargaActualizarCollection(false));
    }
};

const borrarCollection = (id: number) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaBorrarCollection(true));
    try {
        await httpClient.delete(`${collectionsUrl}/${id}`);
        dispatch(borrarCollectionExito(id));
    } catch (error) {
        dispatch(borrarCollectionError(error as Error));
        throw error;
    } finally {
        dispatch(cambiarEstadoDeCargaBorrarCollection(false));
    }
};

export const AccionesCollection = {
    obtenerListaCollectionsExito,
    obtenerListaCollectionsError,
    cambiarEstadoDeCargaObtenerCollections,
    obtenerCollections,

    obtenerCollectionExito,
    obtenerCollectionError,
    cambiarEstadoDeCargaObtenerCollection,
    obtenerCollectionPorId,

    crearCollectionExito,
    crearCollectionError,
    cambiarEstadoDeCargaCrearCollection,
    crearCollection,

    actualizarCollectionExito,
    actualizarCollectionError,
    cambiarEstadoDeCargaActualizarCollection,
    actualizarCollection,

    borrarCollectionExito,
    borrarCollectionError,
    cambiarEstadoDeCargaBorrarCollection,
    borrarCollection,

    limpiarCollectionActual,
};
