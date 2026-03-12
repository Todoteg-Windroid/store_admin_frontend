import type { EstadoCollection } from '../reducers/collection';
import { createSelector } from '@reduxjs/toolkit';

export const collectionStateSelector = (state: any): EstadoCollection => state.collection;

export const listaCollectionsSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.listaCollections
);

export const obtenerCollectionsEnProgresoSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.obtenerCollectionsEnProgreso
);

export const errorObtenerCollectionsSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.errorObtenerCollections
);

export const collectionActualSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.collectionActual
);

export const obtenerCollectionEnProgresoSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.obtenerCollectionEnProgreso
);

export const crearCollectionEnProgresoSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.crearCollectionEnProgreso
);

export const actualizarCollectionEnProgresoSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.actualizarCollectionEnProgreso
);

export const borrarCollectionEnProgresoSelector = createSelector(
    collectionStateSelector,
    (collectionState) => collectionState.borrarCollectionEnProgreso
);
