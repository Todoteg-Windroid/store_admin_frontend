import * as React from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import { Outlet } from 'react-router';
import DashboardHeader from './DashboardHeader';
import DashboardSidebar from './DashboardSidebar';
import SitemarkIcon from './SitemarkIcon';
import { AdminChatProvider } from '../context/AdminChatContext';


/**
 * Precarga todos los chunks de las páginas del dashboard en background,
 * inmediatamente después de que el layout se monta (post-login).
 * Cuando el usuario navega, el chunk ya está en caché del browser → 0ms de espera.
 */
function usePrefetchRouteChunks() {
  React.useEffect(() => {
    const chunks = [
      () => import('./ProductList'),
      () => import('./ProductCreate'),
      () => import('./ProductShow'),
      () => import('./ProductEdit'),
      () => import('./ProductImages'),
      () => import('./OrderList'),
      () => import('./OrderShow'),
      () => import('./UserList'),
      () => import('./UserShow'),
      () => import('./VideoList'),
      () => import('./VideoCreate'),
      () => import('./VideoEdit'),
      () => import('./BannerList'),
      () => import('./BannerCreate'),
      () => import('./BannerEdit'),
      () => import('./CollectionList'),
      () => import('./CollectionCreate'),
      () => import('./CollectionEdit'),
      () => import('./arguments/TagList'),
      () => import('./arguments/VariantTypeList'),
      () => import('../pages/ChatPage'),
    ];

    // requestIdleCallback: carga los chunks cuando el browser esté idle,
    // sin bloquear el render inicial ni la interacción del usuario
    const id = requestIdleCallback(() => {
      chunks.forEach((load) => load().catch(() => {}));
    });

    return () => cancelIdleCallback(id);
  }, []);
}

export default function DashboardLayout() {
  usePrefetchRouteChunks();

  const theme = useTheme();

  const [isDesktopNavigationExpanded, setIsDesktopNavigationExpanded] =
    React.useState(true);
  const [isMobileNavigationExpanded, setIsMobileNavigationExpanded] =
    React.useState(false);

  const isOverMdViewport = useMediaQuery(theme.breakpoints.up('md'));

  const isNavigationExpanded = isOverMdViewport
    ? isDesktopNavigationExpanded
    : isMobileNavigationExpanded;

  const setIsNavigationExpanded = React.useCallback(
    (newExpanded: boolean) => {
      if (isOverMdViewport) {
        setIsDesktopNavigationExpanded(newExpanded);
      } else {
        setIsMobileNavigationExpanded(newExpanded);
      }
    },
    [
      isOverMdViewport,
      setIsDesktopNavigationExpanded,
      setIsMobileNavigationExpanded,
    ],
  );

  const handleToggleHeaderMenu = React.useCallback(
    (isExpanded: boolean) => {
      setIsNavigationExpanded(isExpanded);
    },
    [setIsNavigationExpanded],
  );

  const layoutRef = React.useRef<HTMLDivElement>(null);

  return (
    <AdminChatProvider>
      <Box
        ref={layoutRef}
        sx={{
          position: 'relative',
          display: 'flex',
          overflow: 'hidden',
          height: '100vh',
          width: '100%',
        }}
      >
        <DashboardHeader
          logo={<SitemarkIcon />}
          title=""
          menuOpen={isNavigationExpanded}
          onToggleMenu={handleToggleHeaderMenu}
        />
        <DashboardSidebar
          expanded={isNavigationExpanded}
          setExpanded={setIsNavigationExpanded}
          container={layoutRef?.current ?? undefined}
        />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
          }}
        >
          <Toolbar sx={{ displayPrint: 'none' }} />
          <Box
            component="main"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              overflow: 'auto',
            }}
          >
            <React.Suspense fallback={null}>
              <Outlet />
            </React.Suspense>
          </Box>
        </Box>
      </Box>
    </AdminChatProvider>
  );
}
