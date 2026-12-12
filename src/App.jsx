import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProjectProvider } from "./contexts/ProjectContext";
import { Navbar } from "./components/common/Navbar";
import { Footer } from "./components/common/Footer";
import { MentorChat } from "./components/common/MentorChat";
import { Home } from "./pages/Home";
import { SearchResults } from "./pages/SearchResults";
import { SubmitProject } from "./pages/SubmitProject";
import { ProjectDetails } from "./pages/ProjectDetails";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { LegalTakedown } from "./pages/LegalTakedown";

export default function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
            <Navbar />
            <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/submit" element={<SubmitProject />} />
                <Route path="/projects/:id" element={<ProjectDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/privacy" element={<LegalTakedown />} />
                <Route path="/takedown" element={<LegalTakedown />} />
              </Routes>
            </main>
            <Footer />
            <MentorChat />
          </div>
        </BrowserRouter>
      </ProjectProvider>
    </AuthProvider>
  );
}