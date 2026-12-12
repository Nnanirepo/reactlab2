import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FindPetPage from './pages/FindPetPage';
import NearbyPetsPage from './pages/NearbyPetsPage';
import ReportPetPage from './pages/ReportPetPage';
import EditReportPage from './pages/EditReportPage';
import PetDetailsPage from './pages/PetDetailsPage';
import MyReportsPage from './pages/MyReportsPage';
import ProfilePage from './pages/ProfilePage';
import AdminClosedCasesPage from './pages/AdminClosedCasesPage';
import AdminFlaggedReportsPage from './pages/AdminFlaggedReportsPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/find" element={<FindPetPage />} />
              <Route path="/nearby" element={<NearbyPetsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/pets/:id" element={<PetDetailsPage />} />

              <Route
                path="/report/lost"
                element={
                  <ProtectedRoute>
                    <ReportPetPage defaultType="LOST" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report/found"
                element={
                  <ProtectedRoute>
                    <ReportPetPage defaultType="FOUND" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pets/:id/edit"
                element={
                  <ProtectedRoute>
                    <EditReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reports"
                element={
                  <ProtectedRoute>
                    <MyReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/closed"
                element={
                  <ProtectedRoute>
                    <AdminClosedCasesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/flagged"
                element={
                  <ProtectedRoute>
                    <AdminFlaggedReportsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
