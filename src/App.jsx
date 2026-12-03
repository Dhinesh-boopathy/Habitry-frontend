import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Routine from "./pages/Routine";
import Contact from "./pages/Contact";
import CreateRoutine from "./components/CreateRoutine";
import Login from "./components/Login";
import Register from "./components/Register";
import SavedTemplates from "./pages/SavedTemplates";
import MonthlySummary from "./pages/MonthlySummary";
import MonthlyView from "./pages/MonthlyView";
import Profile from "./pages/Profile";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Pomodoro from "./pages/Pomodoro";

function App() {
  return (
    <Router>
      <div
        className="min-h-screen flex flex-col
                   bg-slate-100 dark:bg-slate-900
                   text-slate-800 dark:text-slate-100"
      >
        <Navbar />

        <div className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/routine" element={<Routine />} />
            <Route path="/create-routine" element={<CreateRoutine />} />
            <Route path="/saved-templates" element={<SavedTemplates />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/register" element={<Register />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/summary" element={<MonthlySummary />} />
            <Route path="/monthly-sheet" element={<MonthlyView />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/pomodoro" element={<Pomodoro />} />
          </Routes>
        </div>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
