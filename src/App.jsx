import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import SearchPage from './pages/SearchPage';
import ProjectPage from './pages/ProjectPage';
import SubmitPage from './pages/SubmitPage';
import LoginPage from './pages/LoginPage';
import JudgeDashboard from './pages/JudgeDashboard';

export default function App() {
  const [user, setUser] = useState(null);

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/project/:id" element={<ProjectPage />} />
        <Route path="/submit" element={<SubmitPage user={user} />} />
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />
        <Route path="/judge" element={<JudgeDashboard user={user} />} />
      </Routes>
    </BrowserRouter>
  );
}