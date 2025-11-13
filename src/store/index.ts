import { configureStore } from '@reduxjs/toolkit'
import { sessionReducer as session } from './reducers/session'
import { productReducer as product } from './reducers/product'
import { tagReducer as tag } from './reducers/tag'
import { sizeReducer as size } from './reducers/size'
import { colorReducer as color } from './reducers/color'

export const store = configureStore({
  reducer: {
    session,
    product,
    tag,
    size,
    color
  }, 
})