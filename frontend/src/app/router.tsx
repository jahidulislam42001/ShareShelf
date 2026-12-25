import { lazy, Suspense } from 'react';
import { createBrowserRouter, createHashRouter, Outlet, ScrollRestoration, type RouteObject } from 'react-router-dom';
import { env } from '@/shared/lib/env';
import { AdaptiveLayout } from './layouts/AdaptiveLayout';
import { AppLayout } from './layouts/AppLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { FullPageLoader, GuestOnly, RequireAuth, RequireRole, SessionGate, StudentsOnly } from './guards';
import { CrashPage, NotFoundPage } from './pages';
import HomePage from '@/features/home/pages/HomePage';

const InfoPages = () => import('@/features/home/pages/InfoPages');
const HowItWorksPage = lazy(() => InfoPages().then((m) => ({ default: m.HowItWorksPage })));
const SafetyPage = lazy(() => InfoPages().then((m) => ({ default: m.SafetyPage })));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const VerifyEmailPage = lazy(() => import('@/features/auth/pages/VerifyEmailPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
const BrowsePage = lazy(() => import('@/features/search/pages/BrowsePage'));
const ItemPage = lazy(() => import('@/features/items/pages/ItemPage'));
const NewItemPage = lazy(() => import('@/features/items/pages/ItemEditorPages').then((m) => ({ default: m.NewItemPage })));
const EditItemPage = lazy(() => import('@/features/items/pages/ItemEditorPages').then((m) => ({ default: m.EditItemPage })));
const MyItemsPage = lazy(() => import('@/features/items/pages/MyItemsPage'));
const CommunitiesPage = lazy(() => import('@/features/communities/pages/CommunitiesPage'));
const CommunityPage = lazy(() => import('@/features/communities/pages/CommunityPage'));
const PublicProfilePage = lazy(() => import('@/features/profile/pages/PublicProfilePage'));
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));
const DashboardPage = lazy(() => import('@/features/home/pages/DashboardPage'));
const BorrowingsPage = lazy(() => import('@/features/borrowing/pages/BorrowingsPage'));
const BorrowingPage = lazy(() => import('@/features/borrowing/pages/BorrowingPage'));
const PaymentsPage = lazy(() => import('@/features/payments/pages/PaymentsPage'));
const SavedPage = lazy(() => import('@/features/saved/pages/SavedPage'));
const NotificationsPage = lazy(() => import('@/features/notifications/pages/NotificationsPage'));
const MyReportsPage = lazy(() => import('@/features/reports/pages/MyReportsPage'));
const ModerationPage = lazy(() => import('@/features/moderation/pages/ModerationPage'));
const StudentIdPage = lazy(() => import('@/features/student/pages/StudentIdPage'));
const StudentIdReviewsPage = lazy(() => import('@/features/student/pages/StudentIdReviewsPage'));
const OverviewPage = lazy(() => import('@/features/admin/pages/OverviewPage'));
const AdminsPage = lazy(() => import('@/features/admin/pages/AdminsPage'));
const ListingsPage = lazy(() => import('@/features/admin/pages/ListingsPage'));
const UsersPage = lazy(() => import('@/features/admin/pages/UsersPage'));
const AreasPage = lazy(() => import('@/features/admin/pages/AreasPage'));
const CategoriesPage = lazy(() => import('@/features/admin/pages/CategoriesPage'));
const AuditLogPage = lazy(() => import('@/features/admin/pages/AuditLogPage'));

const Root = () => <Suspense fallback={<FullPageLoader />}><ScrollRestoration /><Outlet /></Suspense>;

export const routes: RouteObject[] = [{
  element: <Root />, errorElement: <CrashPage />,
  children: [{
    element: <SessionGate />,
    children: [
      { element: <PublicLayout />, children: [
        { path: '/', element: <HomePage /> },
        { path: '/how-it-works', element: <HowItWorksPage /> },
        { path: '/safety', element: <SafetyPage /> },
      ] },
      // These pages fill the screen, without the site header and footer.
      { path: '/verify-email', element: <VerifyEmailPage /> },
      { element: <GuestOnly />, children: [
        { path: '/login', element: <LoginPage /> },
        { path: '/register', element: <RegisterPage /> },
        { path: '/forgot-password', element: <ForgotPasswordPage /> },
        { path: '/reset-password', element: <ResetPasswordPage /> },
      ] },
      { element: <AdaptiveLayout />, children: [
        { path: '/browse', element: <BrowsePage /> },
        { path: '/items/:id', element: <ItemPage /> },
        { path: '/communities', element: <CommunitiesPage /> },
        { path: '/communities/:id', element: <CommunityPage /> },
        { path: '/users/:id', element: <PublicProfilePage /> },
        { path: '*', element: <NotFoundPage /> },
      ] },
      { element: <RequireAuth />, children: [{ element: <AppLayout />, children: [
        { element: <StudentsOnly />, children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/items/new', element: <NewItemPage /> },
          { path: '/items/:id/edit', element: <EditItemPage /> },
          { path: '/my-items', element: <MyItemsPage /> },
          { path: '/borrowings', element: <BorrowingsPage /> },
          { path: '/payments', element: <PaymentsPage /> },
          { path: '/saved', element: <SavedPage /> },
          { path: '/student-id', element: <StudentIdPage /> },
          { path: '/my-reports', element: <MyReportsPage /> },
        ] },
        { path: '/borrowings/:id', element: <BorrowingPage /> },
        { path: '/notifications', element: <NotificationsPage /> },
        { path: '/profile', element: <ProfilePage /> },
        { element: <RequireRole roles={['MODERATOR', 'ADMIN']} />, children: [{ path: '/moderation/:section?', element: <ModerationPage /> }] },
        { element: <RequireRole roles={['ADMIN']} />, children: [
          { path: '/admin', element: <OverviewPage /> },
          { path: '/admin/admins', element: <AdminsPage /> },
          { path: '/admin/listings', element: <ListingsPage /> },
          { path: '/admin/users', element: <UsersPage /> },
          { path: '/admin/student-ids', element: <StudentIdReviewsPage /> },
          { path: '/admin/areas', element: <AreasPage /> },
          { path: '/admin/categories', element: <CategoriesPage /> },
          { path: '/admin/audit-logs', element: <AuditLogPage /> },
        ] },
      ] }] },
    ],
  }],
}];

export const createAppRouter = () => (env.hashRouting ? createHashRouter(routes) : createBrowserRouter(routes));
export type AppRouter = ReturnType<typeof createAppRouter>;
