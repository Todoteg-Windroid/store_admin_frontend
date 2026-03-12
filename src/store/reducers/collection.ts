import { createReducer } from '@reduxjs/toolkit';
import { AccionesCollection } from '../actions/collection';
import type { Collection } from '../../models/Collection';

export interface EstadoCollection {
    obtenerCollectionsEnProgreso: boolean;
    listaCollections: Collection[];
    errorObtenerCollections: { message: string } | null;

    obtenerCollectionEnProgreso: boolean;
    collectionActual: Collection | null;
    errorObtenerCollection: { message: string } | null;

    crearCollectionEnProgreso: boolean;
    errorCrearCollection: { message: string } | null;

    actualizarCollectionEnProgreso: boolean;
    errorActualizarCollection: { message: string } | null;

    borrarCollectionEnProgreso: boolean;
    errorBorrarCollection: { message: string } | null;
}

const obtenerEstadoInicialCollection = (): EstadoCollection => ({
    obtenerCollectionsEnProgreso: false,
    listaCollections: [],
    errorObtenerCollections: null,

    obtenerCollectionEnProgreso: false,
    collectionActual: null,
    errorObtenerCollection: null,

    crearCollectionEnProgreso: false,
    errorCrearCollection: null,

    actualizarCollectionEnProgreso: false,
    errorActualizarCollection: null,

    borrarCollectionEnProgreso: false,
    errorBorrarCollection: null,
});

const collectionReducerBuilder = (builder: any) => {
    // Lista
    builder.addCase(AccionesCollection.obtenerListaCollectionsExito, (state: EstadoCollection, { payload }: any) => ({
        ...state, listaCollections: payload, errorObtenerCollections: null,
    }));
    builder.addCase(AccionesCollection.obtenerListaCollectionsError, (state: EstadoCollection, { payload }: any) => ({
        ...state, errorObtenerCollections: { message: payload.message },
    }));
    builder.addCase(AccionesCollection.cambiarEstadoDeCargaObtenerCollections, (state: EstadoCollection, { payload }: any) => ({
        ...state, obtenerCollectionsEnProgreso: payload,
    }));

    // Individual
    builder.addCase(AccionesCollection.obtenerCollectionExito, (state: EstadoCollection, { payload }: any) => ({
        ...state, collectionActual: payload, errorObtenerCollection: null,
    }));
    builder.addCase(AccionesCollection.obtenerCollectionError, (state: EstadoCollection, { payload }: any) => ({
        ...state, errorObtenerCollection: { message: payload.message },
    }));
    builder.addCase(AccionesCollection.cambiarEstadoDeCargaObtenerCollection, (state: EstadoCollection, { payload }: any) => ({
        ...state, obtenerCollectionEnProgreso: payload,
    }));

    // Crear
    builder.addCase(AccionesCollection.crearCollectionExito, (state: EstadoCollection, { payload }: any) => ({
        ...state,
        listaCollections: [payload, ...state.listaCollections],
        collectionActual: payload,
        errorCrearCollection: null,
    }));
    builder.addCase(AccionesCollection.crearCollectionError, (state: EstadoCollection, { payload }: any) => ({
        ...state, errorCrearCollection: { message: payload.message },
    }));
    builder.addCase(AccionesCollection.cambiarEstadoDeCargaCrearCollection, (state: EstadoCollection, { payload }: any) => ({
        ...state, crearCollectionEnProgreso: payload,
    }));

    // Actualizar
    builder.addCase(AccionesCollection.actualizarCollectionExito, (state: EstadoCollection, { payload }: any) => ({
        ...state,
        listaCollections: state.listaCollections.map((c: Collection) => c.id !== payload.id ? c : payload),
        collectionActual: payload,
        errorActualizarCollection: null,
    }));
    builder.addCase(AccionesCollection.actualizarCollectionError, (state: EstadoCollection, { payload }: any) => ({
        ...state, errorActualizarCollection: { message: payload.message },
    }));
    builder.addCase(AccionesCollection.cambiarEstadoDeCargaActualizarCollection, (state: EstadoCollection, { payload }: any) => ({
        ...state, actualizarCollectionEnProgreso: payload,
    }));

    // Borrar
    builder.addCase(AccionesCollection.borrarCollectionExito, (state: EstadoCollection, { payload }: any) => ({
        ...state,
        listaCollections: state.listaCollections.filter((c: Collection) => c.id !== payload),
        errorBorrarCollection: null,
    }));
    builder.addCase(AccionesCollection.borrarCollectionError, (state: EstadoCollection, { payload }: any) => ({
        ...state, errorBorrarCollection: { message: payload.message },
    }));
    builder.addCase(AccionesCollection.cambiarEstadoDeCargaBorrarCollection, (state: EstadoCollection, { payload }: any) => ({
        ...state, borrarCollectionEnProgreso: payload,
    }));

    // Limpiar
    builder.addCase(AccionesCollection.limpiarCollectionActual, (state: EstadoCollection) => ({
        ...state, collectionActual: null, errorObtenerCollection: null,
    }));
};

export const collectionReducer = createReducer(
    obtenerEstadoInicialCollection(),
    collectionReducerBuilder
);
