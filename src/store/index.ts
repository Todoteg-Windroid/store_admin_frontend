import { configureStore } from '@reduxjs/toolkit'
import { sessionReducer as session } from './reducers/session'
import { colorReducer as color } from './reducers/color'
import { sizeReducer as size } from './reducers/size'
import { adminApi } from './adminApi'

export const store = configureStore({
  reducer: {
    session,
    color,
    size,
    [adminApi.reducerPath]: adminApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(adminApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch