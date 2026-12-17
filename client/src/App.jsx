import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AllMedicines from './pages/AllMedicines.jsx';
import AddMedicine from './pages/AddMedicine.jsx';
import EditMedicine from './pages/EditMedicine.jsx';

function PublicOnly({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/medicines" element={<ProtectedRoute><AllMedicines /></ProtectedRoute>} />
          <Route path="/medicines/new" element={<ProtectedRoute><AddMedicine /></ProtectedRoute>} />
          <Route path="/medicines/:id/edit" element={<ProtectedRoute><EditMedicine /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer">For learning purposes only. Not a medical product - do not use for real treatment decisions.</footer>
    </>
  );
}
