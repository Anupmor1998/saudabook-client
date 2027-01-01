import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

const AdminLayout = lazy(() => import("../components/AdminLayout"));
const DashboardLayout = lazy(() => import("../components/DashboardLayout"));
const AdminCouponsPage = lazy(() => import("../pages/AdminCouponsPage"));
const AdminPage = lazy(() => import("../pages/AdminPage"));
const AdminSupportTicketsPage = lazy(() => import("../pages/AdminSupportTicketsPage"));
const DashboardOverviewPage = lazy(() => import("../pages/DashboardOverviewPage"));
const ForgotPasswordPage = lazy(() => import("../pages/ForgotPasswordPage"));
const HomePage = lazy(() => import("../pages/HomePage"));
const LandingPage = lazy(() => import("../pages/LandingPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const MarketDirectoryPage = lazy(() => import("../pages/MarketDirectoryPage"));
const MastersPage = lazy(() => import("../pages/MastersPage"));
const OrderProgressPage = lazy(() => import("../pages/OrderProgressPage"));
const OnboardingPage = lazy(() => import("../pages/OnboardingPage"));
const OrdersPage = lazy(() => import("../pages/OrdersPage"));
const PaymentsPage = lazy(() => import("../pages/PaymentsPage"));
const PricingPage = lazy(() => import("../pages/PricingPage"));
const PrivacyPolicyPage = lazy(() => import("../pages/PrivacyPolicyPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const ReportsPage = lazy(() => import("../pages/ReportsPage"));
const ResetPasswordPage = lazy(() => import("../pages/ResetPasswordPage"));
const SignupPage = lazy(() => import("../pages/SignupPage"));
const SupportPage = lazy(() => import("../pages/SupportPage"));
const SubscriptionPage = lazy(() => import("../pages/SubscriptionPage"));
const ReferralPage = lazy(() => import("../pages/ReferralPage"));
const TermsOfServicePage = lazy(() => import("../pages/TermsOfServicePage"));

function RouteFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center p-6">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-accent border-t-transparent" />
    </div>
  );
}

function AppRoutes({ dark, onToggleTheme }) {
  const isAuthenticated = useAppSelector(
    (state) => Boolean(state.auth.token) && Boolean(state.auth.user?.id)
  );
  const isAdmin = useAppSelector((state) => state.auth.user?.role === "ADMIN");

  if (isAdmin) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route
            path="/privacy"
            element={<PrivacyPolicyPage dark={dark} onToggleTheme={onToggleTheme} />}
          />
          <Route
            path="/terms"
            element={<TermsOfServicePage dark={dark} onToggleTheme={onToggleTheme} />}
          />
          <Route
            path="/pricing"
            element={<PricingPage dark={dark} onToggleTheme={onToggleTheme} />}
          />
          <Route element={<PublicRoute />}>
            <Route
              path="/login"
              element={<LoginPage dark={dark} onToggleTheme={onToggleTheme} />}
            />
            <Route
              path="/signup"
              element={<SignupPage dark={dark} onToggleTheme={onToggleTheme} />}
            />
            <Route
              path="/forgot-password"
              element={
                <ForgotPasswordPage dark={dark} onToggleTheme={onToggleTheme} />
              }
            />
            <Route
              path="/reset-password"
              element={
                <ResetPasswordPage dark={dark} onToggleTheme={onToggleTheme} />
              }
            />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route
              path="/admin"
              element={<AdminLayout dark={dark} onToggleTheme={onToggleTheme} />}
            >
              <Route index element={<Navigate to="users" replace />} />
              <Route path="support" element={<AdminSupportTicketsPage />} />
              <Route path="coupons" element={<AdminCouponsPage />} />
              <Route path=":collectionKey" element={<AdminPage />} />
            </Route>
            <Route path="/" element={<Navigate to="/admin/users" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/admin/users" replace />} />
        </Routes>
      </Suspense>
    );
  }

  const hasAccount =
    typeof window !== "undefined" &&
    localStorage.getItem("saudabook_has_account") === "true";

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
      {/* Universal Public Legal Pages (Crucial for Google AdSense Review) */}
      <Route
        path="/privacy"
        element={<PrivacyPolicyPage dark={dark} onToggleTheme={onToggleTheme} />}
      />
      <Route
        path="/terms"
        element={<TermsOfServicePage dark={dark} onToggleTheme={onToggleTheme} />}
      />
      <Route
        path="/pricing"
        element={<PricingPage dark={dark} onToggleTheme={onToggleTheme} />}
      />

      {/* When unauthenticated:
          - Returning users (who have an account/previously signed up) land on /login
          - True first-time visitors land on the LandingPage */}
      {!isAuthenticated && (
        <Route
          path="/"
          element={
            (() => {
              if (typeof window !== "undefined") {
                const search = window.location.search;
                const match = search.match(/[?&](?:ref|r|referral)=([^&]+)/i);
                if (match) {
                  const code = decodeURIComponent(match[1]).trim().toUpperCase();
                  return <Navigate to={`/signup?ref=${code}`} replace />;
                }
              }
              return hasAccount ? (
                <Navigate to="/login" replace />
              ) : (
                <LandingPage dark={dark} onToggleTheme={onToggleTheme} />
              );
            })()
          }
        />
      )}

      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={<LoginPage dark={dark} onToggleTheme={onToggleTheme} />}
        />
        <Route
          path="/signup"
          element={<SignupPage dark={dark} onToggleTheme={onToggleTheme} />}
        />
        <Route
          path="/forgot-password"
          element={
            <ForgotPasswordPage dark={dark} onToggleTheme={onToggleTheme} />
          }
        />
        <Route
          path="/reset-password"
          element={
            <ResetPasswordPage dark={dark} onToggleTheme={onToggleTheme} />
          }
        />
      </Route>

      {/* Standalone Onboarding Page & Authenticated Application Features */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/onboarding"
          element={<OnboardingPage dark={dark} onToggleTheme={onToggleTheme} />}
        />
        <Route
          path="/"
          element={
            <DashboardLayout dark={dark} onToggleTheme={onToggleTheme} />
          }
        >
          {/* Only register index route when authenticated so React Router doesn't rank it above LandingPage */}
          {isAuthenticated && <Route index element={<HomePage />} />}
          <Route path="dashboard" element={<DashboardOverviewPage />} />
          <Route path="masters" element={<MastersPage />} />
          <Route
            path="customers"
            element={<Navigate to="/masters?tab=customers" replace />}
          />
          <Route
            path="manufacturers"
            element={<Navigate to="/masters?tab=manufacturers" replace />}
          />
          <Route
            path="quality"
            element={<Navigate to="/masters?tab=qualities" replace />}
          />
          <Route path="orders" element={<OrdersPage />} />
          <Route
            path="order-activity"
            element={<Navigate to="/orders" replace />}
          />
          <Route path="payments" element={<PaymentsPage />} />
          <Route
            path="pending-payments"
            element={<Navigate to="/payments" replace />}
          />
          <Route
            path="received-payments"
            element={<Navigate to="/payments" replace />}
          />
          <Route path="order-progress" element={<OrderProgressPage />} />
          <Route path="market-directory" element={<MarketDirectoryPage />} />
          <Route
            path="directory"
            element={<Navigate to="/market-directory" replace />}
          />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="subscription" element={<SubscriptionPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="referral" element={<ReferralPage />} />
          <Route path="refer-earn" element={<Navigate to="/referral" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
}

export default AppRoutes;
