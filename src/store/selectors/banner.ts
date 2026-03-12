import type { EstadoBanner } from '../reducers/banner';
import { createSelector } from '@reduxjs/toolkit';

export const bannerStateSelector = (state: any): EstadoBanner => state.banner;

export const listaBannersSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.listaBanners
);

export const obtenerBannersEnProgresoSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.obtenerBannersEnProgreso
);

export const errorObtenerBannersSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.errorObtenerBanners
);

export const bannerActualSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.bannerActual
);

export const obtenerBannerEnProgresoSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.obtenerBannerEnProgreso
);

export const crearBannerEnProgresoSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.crearBannerEnProgreso
);

export const actualizarBannerEnProgresoSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.actualizarBannerEnProgreso
);

export const borrarBannerEnProgresoSelector = createSelector(
    bannerStateSelector,
    (bannerState) => bannerState.borrarBannerEnProgreso
);
