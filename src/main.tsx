import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './quill-content.css'
import App from './CrudDashboard.tsx'
import { Provider } from "react-redux";
import { store } from "./store";
createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <StrictMode>
      <App />
    </StrictMode>
  </Provider>,
)
