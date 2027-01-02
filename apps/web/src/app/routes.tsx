import { Link, type RouteObject } from 'react-router';
import { AuthLayout } from '../features/auth/auth-layout';
import { SignedInOnly, VisitorsOnly } from '../features/auth/session-routes';
import { SignInPage } from '../features/auth/sign-in-page';
import { SignUpPage } from '../features/auth/sign-up-page';
import { LibraryPage } from '../features/roadmaps/library-page';
import { TemplatesPage } from '../features/roadmaps/templates-page';
import { PageMessage } from '../shared/ui/page-message';
import { AppLayout } from './app-layout';

export const routes: RouteObject[] = [
  {
    errorElement: (
      <PageMessage title="Something went wrong">
        This page could not be shown. Reload it to try again.
      </PageMessage>
    ),
    children: [
      {
        element: <SignedInOnly />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <LibraryPage /> },
              { path: 'templates', element: <TemplatesPage /> },
            ],
          },
        ],
      },
      {
        element: <VisitorsOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: 'sign-in', element: <SignInPage /> },
              { path: 'sign-up', element: <SignUpPage /> },
            ],
          },
        ],
      },
      {
        path: '*',
        element: (
          <PageMessage
            title="Page not found"
            action={
              <Link to="/" className="font-medium text-accent hover:underline">
                Go to your roadmaps
              </Link>
            }
          >
            The link may be out of date, or the page was removed.
          </PageMessage>
        ),
      },
    ],
  },
];
