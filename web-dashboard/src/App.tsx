import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

// Pages
import SignInPage from './pages/auth/SignInPage';
import RequestAccessPage from './pages/auth/RequestAccessPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import LanguagesPage from './pages/languages/LanguagesPage';
import LevelsPage from './pages/levels/LevelsPage';
import UnitsPage from './pages/units/UnitsPage';
import LessonsPage from './pages/lessons/LessonsPage';
import QuestionsPage from './pages/questions/QuestionsPage';
import ContentReviewPage from './pages/content/ContentReviewPage';
import UsersPage from './pages/users/UsersPage';
import PendingRequestsPage from './pages/admin/PendingRequestsPage';

function App() {
  const { user } = useAuthStore();

  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/auth" element={<AuthLayout />}>
        <Route path="signin" element={<SignInPage />} />
        <Route path="request-access" element={<RequestAccessPage />} />
        <Route index element={<Navigate to="/auth/signin" replace />} />
      </Route>

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          user ? <DashboardLayout /> : <Navigate to="/auth/signin" replace />
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="languages" element={<LanguagesPage />} />
        <Route path="levels" element={<LevelsPage />} />
        <Route path="units" element={<UnitsPage />} />
        <Route path="lessons" element={<LessonsPage />} />
        <Route path="questions" element={<QuestionsPage />} />
        <Route path="content-review" element={<ContentReviewPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="pending-requests" element={<PendingRequestsPage />} />
      </Route>

      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
