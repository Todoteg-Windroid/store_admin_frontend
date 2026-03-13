import * as React from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { createHashRouter, Navigate, RouterProvider } from 'react-router';
import NotificationsProvider from './hooks/useNotifications/NotificationsProvider';
import DialogsProvider from './hooks/useDialogs/DialogsProvider';
import AppTheme from './theme/AppTheme';
import {
  dataGridCustomizations,
  datePickersCustomizations,
  sidebarCustomizations,
  formInputCustomizations,
} from './theme/customizations';

// ── Shell (siempre presente, no lazy) ──────────────────────────────────────
import DashboardLayout from './components/DashboardLayout';

// ── Auth pages ─────────────────────────────────────────────────────────────
const SignIn   = React.lazy(() => import('./pages/SignIn'));
const SignUp   = React.lazy(() => import('./pages/SignUp'));

// ── Dashboard pages (lazy) ─────────────────────────────────────────────────
const EmployeeList   = React.lazy(() => import('./components/EmployeeList'));
const EmployeeShow   = React.lazy(() => import('./components/EmployeeShow'));
const EmployeeCreate = React.lazy(() => import('./components/EmployeeCreate'));
const EmployeeEdit   = React.lazy(() => import('./components/EmployeeEdit'));

const ProductList    = React.lazy(() => import('./components/ProductList'));
const ProductCreate  = React.lazy(() => import('./components/ProductCreate'));
const ProductShow    = React.lazy(() => import('./components/ProductShow'));
const ProductEdit    = React.lazy(() => import('./components/ProductEdit'));
const ProductImages  = React.lazy(() => import('./components/ProductImages'));

const TagList         = React.lazy(() => import('./components/arguments/TagList'));
const VariantTypeList = React.lazy(() => import('./components/arguments/VariantTypeList'));

const VideoList   = React.lazy(() => import('./components/VideoList'));
const VideoCreate = React.lazy(() => import('./components/VideoCreate'));
const VideoEdit   = React.lazy(() => import('./components/VideoEdit'));

const BannerList   = React.lazy(() => import('./components/BannerList'));
const BannerCreate = React.lazy(() => import('./components/BannerCreate'));
const BannerEdit   = React.lazy(() => import('./components/BannerEdit'));

const CollectionList   = React.lazy(() => import('./components/CollectionList'));
const CollectionCreate = React.lazy(() => import('./components/CollectionCreate'));
const CollectionEdit   = React.lazy(() => import('./components/CollectionEdit'));

const OrderList = React.lazy(() => import('./components/OrderList'));
const OrderShow = React.lazy(() => import('./components/OrderShow'));

const UserList = React.lazy(() => import('./components/UserList'));
const UserShow = React.lazy(() => import('./components/UserShow'));

const ChatPage = React.lazy(() => import('./pages/ChatPage'));

// ── Router ─────────────────────────────────────────────────────────────────
// El Suspense único vive en DashboardLayout — no se repite por ruta
const router = createHashRouter([
  {
    path: '/',
    element: <Navigate to="/log-in" replace />,
  },
  {
    path: '/log-in',
    element: <React.Suspense><SignIn /></React.Suspense>,
  },
  {
    path: '/sign-up',
    element: <React.Suspense><SignUp /></React.Suspense>,
  },
  {
    Component: DashboardLayout,
    children: [
      // Employees
      { path: '/employees',                  element: <EmployeeList /> },
      { path: '/employees/:employeeId',      element: <EmployeeShow /> },
      { path: '/employees/new',              element: <EmployeeCreate /> },
      { path: '/employees/:employeeId/edit', element: <EmployeeEdit /> },

      // Products
      { path: '/products',                       element: <ProductList /> },
      { path: '/products/new',                   element: <ProductCreate /> },
      { path: '/products/:productId',            element: <ProductShow /> },
      { path: '/products/:productId/edit',       element: <ProductEdit /> },
      { path: '/products/:productId/images',     element: <ProductImages /> },

      // Catalog arguments
      { path: '/tags',     element: <TagList /> },
      { path: '/variants', element: <VariantTypeList /> },

      // Videos
      { path: '/videos',               element: <VideoList /> },
      { path: '/videos/new',           element: <VideoCreate /> },
      { path: '/videos/:videoId/edit', element: <VideoEdit /> },

      // Banners
      { path: '/banners',                element: <BannerList /> },
      { path: '/banners/new',            element: <BannerCreate /> },
      { path: '/banners/:bannerId/edit', element: <BannerEdit /> },

      // Collections
      { path: '/collections',                    element: <CollectionList /> },
      { path: '/collections/new',                element: <CollectionCreate /> },
      { path: '/collections/:collectionId/edit', element: <CollectionEdit /> },

      // Orders
      { path: '/orders',          element: <OrderList /> },
      { path: '/orders/:orderId', element: <OrderShow /> },

      // Users
      { path: '/users',         element: <UserList /> },
      { path: '/users/:userId', element: <UserShow /> },

      // Chat
      { path: '/chat', element: <ChatPage /> },

      // Fallback
      { path: '*', element: <OrderList /> },
    ],
  },
]);

// ── Tema (estable, definido fuera del componente) ──────────────────────────
const themeComponents = {
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...sidebarCustomizations,
  ...formInputCustomizations,
};

export default function CrudDashboard(props: { disableCustomTheme?: boolean }) {
  return (
    <AppTheme {...props} themeComponents={themeComponents}>
      <CssBaseline enableColorScheme />
      <NotificationsProvider>
        <DialogsProvider>
          <RouterProvider router={router} />
        </DialogsProvider>
      </NotificationsProvider>
    </AppTheme>
  );
}
