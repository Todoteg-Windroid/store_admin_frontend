import { createAction, type Dispatch } from '@reduxjs/toolkit';
import httpClient from '../../services/httpClient';
import type { EditorialBanner, CreateBannerRequest, UpdateBannerRequest } from '../../models/EditorialBanner';
import { bannersUrl } from '../../constants/serviceUrl';

export enum TipoAccionesBanner {
    OBTENER_LISTA_BANNERS_EXITO = 'OBTENER_LISTA_BANNERS_EXITO',
    OBTENER_LISTA_BANNERS_ERROR = 'OBTENER_LISTA_BANNERS_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_OBTENER_BANNERS = 'CAMBIAR_ESTADO_DE_CARGA_OBTENER_BANNERS',

    OBTENER_BANNER_EXITO = 'OBTENER_BANNER_EXITO',
    OBTENER_BANNER_ERROR = 'OBTENER_BANNER_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_OBTENER_BANNER = 'CAMBIAR_ESTADO_DE_CARGA_OBTENER_BANNER',

    CREAR_BANNER_EXITO = 'CREAR_BANNER_EXITO',
    CREAR_BANNER_ERROR = 'CREAR_BANNER_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_CREAR_BANNER = 'CAMBIAR_ESTADO_DE_CARGA_CREAR_BANNER',

    ACTUALIZAR_BANNER_EXITO = 'ACTUALIZAR_BANNER_EXITO',
    ACTUALIZAR_BANNER_ERROR = 'ACTUALIZAR_BANNER_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_ACTUALIZAR_BANNER = 'CAMBIAR_ESTADO_DE_CARGA_ACTUALIZAR_BANNER',

    BORRAR_BANNER_EXITO = 'BORRAR_BANNER_EXITO',
    BORRAR_BANNER_ERROR = 'BORRAR_BANNER_ERROR',
    CAMBIAR_ESTADO_DE_CARGA_BORRAR_BANNER = 'CAMBIAR_ESTADO_DE_CARGA_BORRAR_BANNER',

    LIMPIAR_BANNER_ACTUAL = 'LIMPIAR_BANNER_ACTUAL',
}

const obtenerListaBannersExito = createAction<EditorialBanner[]>(TipoAccionesBanner.OBTENER_LISTA_BANNERS_EXITO);
const obtenerListaBannersError = createAction<Error>(TipoAccionesBanner.OBTENER_LISTA_BANNERS_ERROR);
const cambiarEstadoDeCargaObtenerBanners = createAction<boolean>(TipoAccionesBanner.CAMBIAR_ESTADO_DE_CARGA_OBTENER_BANNERS);

const obtenerBannerExito = createAction<EditorialBanner>(TipoAccionesBanner.OBTENER_BANNER_EXITO);
const obtenerBannerError = createAction<Error>(TipoAccionesBanner.OBTENER_BANNER_ERROR);
const cambiarEstadoDeCargaObtenerBanner = createAction<boolean>(TipoAccionesBanner.CAMBIAR_ESTADO_DE_CARGA_OBTENER_BANNER);

const crearBannerExito = createAction<EditorialBanner>(TipoAccionesBanner.CREAR_BANNER_EXITO);
const crearBannerError = createAction<Error>(TipoAccionesBanner.CREAR_BANNER_ERROR);
const cambiarEstadoDeCargaCrearBanner = createAction<boolean>(TipoAccionesBanner.CAMBIAR_ESTADO_DE_CARGA_CREAR_BANNER);

const actualizarBannerExito = createAction<EditorialBanner>(TipoAccionesBanner.ACTUALIZAR_BANNER_EXITO);
const actualizarBannerError = createAction<Error>(TipoAccionesBanner.ACTUALIZAR_BANNER_ERROR);
const cambiarEstadoDeCargaActualizarBanner = createAction<boolean>(TipoAccionesBanner.CAMBIAR_ESTADO_DE_CARGA_ACTUALIZAR_BANNER);

const borrarBannerExito = createAction<number>(TipoAccionesBanner.BORRAR_BANNER_EXITO);
const borrarBannerError = createAction<Error>(TipoAccionesBanner.BORRAR_BANNER_ERROR);
const cambiarEstadoDeCargaBorrarBanner = createAction<boolean>(TipoAccionesBanner.CAMBIAR_ESTADO_DE_CARGA_BORRAR_BANNER);

const limpiarBannerActual = createAction<undefined>(TipoAccionesBanner.LIMPIAR_BANNER_ACTUAL);

// Thunks
const obtenerBanners = () => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaObtenerBanners(true));
    try {
        const { data } = await httpClient.get(bannersUrl);
        dispatch(obtenerListaBannersExito(data));
    } catch (error) {
        dispatch(obtenerListaBannersError(JSON.parse(JSON.stringify(error)) as Error));
    }
    dispatch(cambiarEstadoDeCargaObtenerBanners(false));
};

const obtenerBannerPorId = (id: number) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaObtenerBanner(true));
    try {
        const { data: allBanners } = await httpClient.get(bannersUrl);
        const banner = allBanners.find((b: EditorialBanner) => b.id === id);
        if (banner) {
            dispatch(obtenerBannerExito(banner));
        } else {
            dispatch(obtenerBannerError(new Error('Banner no encontrado')));
        }
    } catch (error) {
        dispatch(obtenerBannerError(error as Error));
    }
    dispatch(cambiarEstadoDeCargaObtenerBanner(false));
};

const crearBanner = (banner: CreateBannerRequest) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaCrearBanner(true));
    try {
        const { data: response } = await httpClient.post(bannersUrl, banner);
        dispatch(crearBannerExito(response));
        return response;
    } catch (error) {
        dispatch(crearBannerError(error as Error));
        throw error;
    } finally {
        dispatch(cambiarEstadoDeCargaCrearBanner(false));
    }
};

const actualizarBanner = (id: number, banner: UpdateBannerRequest) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaActualizarBanner(true));
    try {
        const { data: response } = await httpClient.put(`${bannersUrl}/${id}`, banner);
        dispatch(actualizarBannerExito(response));
        return response;
    } catch (error) {
        dispatch(actualizarBannerError(error as Error));
        throw error;
    } finally {
        dispatch(cambiarEstadoDeCargaActualizarBanner(false));
    }
};

const borrarBanner = (id: number) => async (dispatch: Dispatch) => {
    dispatch(cambiarEstadoDeCargaBorrarBanner(true));
    try {
        await httpClient.delete(`${bannersUrl}/${id}`);
        dispatch(borrarBannerExito(id));
    } catch (error) {
        dispatch(borrarBannerError(error as Error));
        throw error;
    } finally {
        dispatch(cambiarEstadoDeCargaBorrarBanner(false));
    }
};

export const AccionesBanner = {
    obtenerListaBannersExito,
    obtenerListaBannersError,
    cambiarEstadoDeCargaObtenerBanners,
    obtenerBanners,

    obtenerBannerExito,
    obtenerBannerError,
    cambiarEstadoDeCargaObtenerBanner,
    obtenerBannerPorId,

    crearBannerExito,
    crearBannerError,
    cambiarEstadoDeCargaCrearBanner,
    crearBanner,

    actualizarBannerExito,
    actualizarBannerError,
    cambiarEstadoDeCargaActualizarBanner,
    actualizarBanner,

    borrarBannerExito,
    borrarBannerError,
    cambiarEstadoDeCargaBorrarBanner,
    borrarBanner,

    limpiarBannerActual,
};
