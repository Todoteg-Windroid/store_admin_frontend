import * as React from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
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

// ── Fallback de carga ──────────────────────────────────────────────────────
function PageLoader() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', py: 8 }}>
      <CircularProgress />
    </Box>
  );
}

// ── Router ─────────────────────────────────────────────────────────────────
const router = createHashRouter([
  {
    path: '/',
    element: <Navigate to="/log-in" replace />,
  },
  {
    path: '/log-in',
    element: <React.Suspense fallback={<PageLoader />}><SignIn /></React.Suspense>,
  },
  {
    path: '/sign-up',
    element: <React.Suspense fallback={<PageLoader />}><SignUp /></React.Suspense>,
  },
  {
    Component: DashboardLayout,
    children: [
      // Employees
      { path: '/employees',                  element: <React.Suspense fallback={<PageLoader />}><EmployeeList /></React.Suspense> },
      { path: '/employees/:employeeId',      element: <React.Suspense fallback={<PageLoader />}><EmployeeShow /></React.Suspense> },
      { path: '/employees/new',              element: <React.Suspense fallback={<PageLoader />}><EmployeeCreate /></React.Suspense> },
      { path: '/employees/:employeeId/edit', element: <React.Suspense fallback={<PageLoader />}><EmployeeEdit /></React.Suspense> },

      // Products
      { path: '/products',                       element: <React.Suspense fallback={<PageLoader />}><ProductList /></React.Suspense> },
      { path: '/products/new',                   element: <React.Suspense fallback={<PageLoader />}><ProductCreate /></React.Suspense> },
      { path: '/products/:productId',            element: <React.Suspense fallback={<PageLoader />}><ProductShow /></React.Suspense> },
      { path: '/products/:productId/edit',       element: <React.Suspense fallback={<PageLoader />}><ProductEdit /></React.Suspense> },
      { path: '/products/:productId/images',     element: <React.Suspense fallback={<PageLoader />}><ProductImages /></React.Suspense> },

      // Catalog arguments
      { path: '/tags',     element: <React.Suspense fallback={<PageLoader />}><TagList /></React.Suspense> },
      { path: '/variants', element: <React.Suspense fallback={<PageLoader />}><VariantTypeList /></React.Suspense> },

      // Videos
      { path: '/videos',              element: <React.Suspense fallback={<PageLoader />}><VideoList /></React.Suspense> },
      { path: '/videos/new',          element: <React.Suspense fallback={<PageLoader />}><VideoCreate /></React.Suspense> },
      { path: '/videos/:videoId/edit',element: <React.Suspense fallback={<PageLoader />}><VideoEdit /></React.Suspense> },

      // Banners
      { path: '/banners',               element: <React.Suspense fallback={<PageLoader />}><BannerList /></React.Suspense> },
      { path: '/banners/new',           element: <React.Suspense fallback={<PageLoader />}><BannerCreate /></React.Suspense> },
      { path: '/banners/:bannerId/edit',element: <React.Suspense fallback={<PageLoader />}><BannerEdit /></React.Suspense> },

      // Collections
      { path: '/collections',                   element: <React.Suspense fallback={<PageLoader />}><CollectionList /></React.Suspense> },
      { path: '/collections/new',               element: <React.Suspense fallback={<PageLoader />}><CollectionCreate /></React.Suspense> },
      { path: '/collections/:collectionId/edit',element: <React.Suspense fallback={<PageLoader />}><CollectionEdit /></React.Suspense> },

      // Orders
      { path: '/orders',          element: <React.Suspense fallback={<PageLoader />}><OrderList /></React.Suspense> },
      { path: '/orders/:orderId', element: <React.Suspense fallback={<PageLoader />}><OrderShow /></React.Suspense> },

      // Users
      { path: '/users',          element: <React.Suspense fallback={<PageLoader />}><UserList /></React.Suspense> },
      { path: '/users/:userId',  element: <React.Suspense fallback={<PageLoader />}><UserShow /></React.Suspense> },

      // Chat
      { path: '/chat', element: <React.Suspense fallback={<PageLoader />}><ChatPage /></React.Suspense> },

      // Fallback
      { path: '*', element: <React.Suspense fallback={<PageLoader />}><OrderList /></React.Suspense> },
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
