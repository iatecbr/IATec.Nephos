import { NphProvider } from '@iatec/nephos-react';
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { AppShell } from './core/layout/app-shell';
import { useMessages } from './core/messages/use-messages';

/* One chunk per page, as the routes of the Angular application are lazy. */
const Dashboard = lazy(() => import('./features/dashboard/dashboard'));
const OrdersList = lazy(() => import('./features/orders/orders-list'));
const Finance = lazy(() => import('./features/finance/finance'));
const Settings = lazy(() => import('./features/settings/settings'));

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'orders', element: <OrdersList /> },
      { path: 'finance', element: <Finance /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);

/**
 * The provider gives the labels the services write on the elements, mounts the toast region, and sends the click on a link of the sidebar
 * through the router, so the page does not reload.
 */
export function App() {
  const messages = useMessages();
  return (
    <NphProvider
      labels={{ closeLabel: messages.labels.close, toastRegionLabel: messages.labels.toastRegion }}
      toasts
      navigate={(to) => router.navigate(to)}
    >
      <Suspense fallback={null}>
        <RouterProvider router={router} />
      </Suspense>
    </NphProvider>
  );
}
