import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./context/AuthContext";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import EmailVerification from "./pages/AuthPages/EmailVerification";
import NotFound from "./pages/OtherPage/NotFound";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Profile from "./pages/Profile";
import Transactions from "./pages/Transactions";
import Maps from "./pages/Maps";
import Announcements from "./pages/Announcements";
import Home from "./pages/Dashboard/Home";
import UserManagement from "./pages/admin/UserManagement";
import Finances from "./pages/admin/Finances";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import Landing from "./pages/Landing";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public Landing Page - Root */}
          <Route path="/" element={<Landing />} />
          
          {/* Protected Dashboard Layout */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            } />

            {/* Others Page */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/transactions" element={
              <ProtectedRoute>
                <Transactions />
              </ProtectedRoute>
            } />
            <Route path="/maps" element={
              <ProtectedRoute>
                <Maps />
              </ProtectedRoute>
            } />
            <Route path="/announcements" element={
              <ProtectedRoute>
                <Announcements />
              </ProtectedRoute>
            } />
            <Route path="/calendar" element={
              <ProtectedRoute>
                <Calendar />
              </ProtectedRoute>
            } />
            <Route path="/blank" element={
              <ProtectedRoute>
                <Blank />
              </ProtectedRoute>
            } />

            {/* Forms */}
            <Route path="/form-elements" element={
              <ProtectedRoute>
                <FormElements />
              </ProtectedRoute>
            } />

            {/* Tables */}
            <Route path="/basic-tables" element={
              <ProtectedRoute>
                <BasicTables />
              </ProtectedRoute>
            } />

            {/* Ui Elements */}
            <Route path="/alerts" element={
              <ProtectedRoute>
                <Alerts />
              </ProtectedRoute>
            } />
            <Route path="/avatars" element={
              <ProtectedRoute>
                <Avatars />
              </ProtectedRoute>
            } />
            <Route path="/badge" element={
              <ProtectedRoute>
                <Badges />
              </ProtectedRoute>
            } />
            <Route path="/buttons" element={
              <ProtectedRoute>
                <Buttons />
              </ProtectedRoute>
            } />
            <Route path="/images" element={
              <ProtectedRoute>
                <Images />
              </ProtectedRoute>
            } />
            <Route path="/videos" element={
              <ProtectedRoute>
                <Videos />
              </ProtectedRoute>
            } />

            {/* Charts */}
            <Route path="/line-chart" element={
              <ProtectedRoute>
                <LineChart />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute>
                <UserManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/finances" element={
              <ProtectedRoute>
                <Finances />
              </ProtectedRoute>
            } />
            <Route path="/admin/announcements" element={
              <ProtectedRoute>
                <AdminAnnouncements />
              </ProtectedRoute>
            } />
          </Route>

          {/* Public Auth Routes */}
          <Route path="/signin" element={
            <PublicRoute>
              <SignIn />
            </PublicRoute>
          } />
          <Route path="/signup" element={
            <PublicRoute>
              <SignUp />
            </PublicRoute>
          } />
          <Route path="/verify-email" element={
            <PublicRoute>
              <EmailVerification />
            </PublicRoute>
          } />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </>
  );
}

export default function App() {
  return (
    <AppRoutes />
  );
}
