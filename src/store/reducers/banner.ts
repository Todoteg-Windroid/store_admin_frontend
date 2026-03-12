import { createReducer } from '@reduxjs/toolkit';
import { AccionesBanner } from '../actions/banner';
import type { EditorialBanner } from '../../models/EditorialBanner';

export interface EstadoBanner {
    obtenerBannersEnProgreso: boolean;
    listaBanners: EditorialBanner[];
    errorObtenerBanners: { message: string } | null;

    obtenerBannerEnProgreso: boolean;
    bannerActual: EditorialBanner | null;
    errorObtenerBanner: { message: string } | null;

    crearBannerEnProgreso: boolean;
    errorCrearBanner: { message: string } | null;

    actualizarBannerEnProgreso: boolean;
    errorActualizarBanner: { message: string } | null;

    borrarBannerEnProgreso: boolean;
    errorBorrarBanner: { message: string } | null;
}

const obtenerEstadoInicialBanner = (): EstadoBanner => ({
    obtenerBannersEnProgreso: false,
    listaBanners: [],
    errorObtenerBanners: null,

    obtenerBannerEnProgreso: false,
    bannerActual: null,
    errorObtenerBanner: null,

    crearBannerEnProgreso: false,
    errorCrearBanner: null,

    actualizarBannerEnProgreso: false,
    errorActualizarBanner: null,

    borrarBannerEnProgreso: false,
    errorBorrarBanner: null,
});

const bannerReducerBuilder = (builder: any) => {
    // Lista
    builder.addCase(AccionesBanner.obtenerListaBannersExito, (state: EstadoBanner, { payload }: any) => ({
        ...state, listaBanners: payload, errorObtenerBanners: null,
    }));
    builder.addCase(AccionesBanner.obtenerListaBannersError, (state: EstadoBanner, { payload }: any) => ({
        ...state, errorObtenerBanners: { message: payload.message },
    }));
    builder.addCase(AccionesBanner.cambiarEstadoDeCargaObtenerBanners, (state: EstadoBanner, { payload }: any) => ({
        ...state, obtenerBannersEnProgreso: payload,
    }));

    // Individual
    builder.addCase(AccionesBanner.obtenerBannerExito, (state: EstadoBanner, { payload }: any) => ({
        ...state, bannerActual: payload, errorObtenerBanner: null,
    }));
    builder.addCase(AccionesBanner.obtenerBannerError, (state: EstadoBanner, { payload }: any) => ({
        ...state, errorObtenerBanner: { message: payload.message },
    }));
    builder.addCase(AccionesBanner.cambiarEstadoDeCargaObtenerBanner, (state: EstadoBanner, { payload }: any) => ({
        ...state, obtenerBannerEnProgreso: payload,
    }));

    // Crear
    builder.addCase(AccionesBanner.crearBannerExito, (state: EstadoBanner, { payload }: any) => ({
        ...state,
        listaBanners: [payload, ...state.listaBanners],
        bannerActual: payload,
        errorCrearBanner: null,
    }));
    builder.addCase(AccionesBanner.crearBannerError, (state: EstadoBanner, { payload }: any) => ({
        ...state, errorCrearBanner: { message: payload.message },
    }));
    builder.addCase(AccionesBanner.cambiarEstadoDeCargaCrearBanner, (state: EstadoBanner, { payload }: any) => ({
        ...state, crearBannerEnProgreso: payload,
    }));

    // Actualizar
    builder.addCase(AccionesBanner.actualizarBannerExito, (state: EstadoBanner, { payload }: any) => ({
        ...state,
        listaBanners: state.listaBanners.map((b: EditorialBanner) => b.id !== payload.id ? b : payload),
        bannerActual: payload,
        errorActualizarBanner: null,
    }));
    builder.addCase(AccionesBanner.actualizarBannerError, (state: EstadoBanner, { payload }: any) => ({
        ...state, errorActualizarBanner: { message: payload.message },
    }));
    builder.addCase(AccionesBanner.cambiarEstadoDeCargaActualizarBanner, (state: EstadoBanner, { payload }: any) => ({
        ...state, actualizarBannerEnProgreso: payload,
    }));

    // Borrar
    builder.addCase(AccionesBanner.borrarBannerExito, (state: EstadoBanner, { payload }: any) => ({
        ...state,
        listaBanners: state.listaBanners.filter((b: EditorialBanner) => b.id !== payload),
        errorBorrarBanner: null,
    }));
    builder.addCase(AccionesBanner.borrarBannerError, (state: EstadoBanner, { payload }: any) => ({
        ...state, errorBorrarBanner: { message: payload.message },
    }));
    builder.addCase(AccionesBanner.cambiarEstadoDeCargaBorrarBanner, (state: EstadoBanner, { payload }: any) => ({
        ...state, borrarBannerEnProgreso: payload,
    }));

    // Limpiar
    builder.addCase(AccionesBanner.limpiarBannerActual, (state: EstadoBanner) => ({
        ...state, bannerActual: null, errorObtenerBanner: null,
    }));
};

export const bannerReducer = createReducer(
    obtenerEstadoInicialBanner(),
    bannerReducerBuilder
);
