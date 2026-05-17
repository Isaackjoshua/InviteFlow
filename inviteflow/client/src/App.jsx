import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './hooks/useAuth';
import { AppLayout, ScannerLayout } from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EventsList from './pages/Events/EventsList';
import EventForm from './pages/Events/EventForm';
import EventDetail from './pages/Events/EventDetail';
import LiveView from './pages/Events/LiveView';
import TemplateGallery from './pages/Templates/TemplateGallery';
import Scanner from './pages/Scanner';
import UserManagement from './pages/Users/UserManagement';
import OrganizationList from './pages/Organizations/OrganizationList';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/scan" element={<ScannerLayout />}>
            <Route index element={<Scanner />} />
          </Route>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/events" element={<EventsList />} />
            <Route path="/events/new" element={<EventForm />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/events/:id/edit" element={<EventForm />} />
            <Route path="/events/:id/live" element={<LiveView />} />
            <Route path="/templates" element={<TemplateGallery />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/organizations" element={<OrganizationList />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
