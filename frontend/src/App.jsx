import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Upload from "./pages/Upload.jsx";
import Results from "./pages/Results.jsx";
import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Upload />} />
          <Route path="/results/:jobId" element={<Results />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  );
}
