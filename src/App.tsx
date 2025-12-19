import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { HeroSection } from "./components/HeroSection";
import { ReservationForm } from "./components/ReservationForm";
import { Footer } from "./components/Footer";
import AdminDashboard from "./components/admin/AdminDashboard";

function HomePage() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <ReservationForm />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
