import { configureStore } from '@reduxjs/toolkit'
import { sessionReducer as session } from './reducers/session'
import { productReducer as product } from './reducers/product'
import { tagReducer as tag } from './reducers/tag'
import { variantReducer as variant } from './reducers/variant'
import { videoReducer as video } from './reducers/video'
import { bannerReducer as banner } from './reducers/banner'
import { orderReducer as order } from './reducers/order'
import { userReducer as user } from './reducers/user'
import { collectionReducer as collection } from './reducers/collection'

export const store = configureStore({
  reducer: {
    session,
    product,
    tag,
    variant,
    video,
    banner,
    order,
    user,
    collection
  }, 
})