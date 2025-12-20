import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Navbar } from "./components";
import { Dashboard, CreateServer, ServerDetails } from "./pages";

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/create" element={<CreateServer />} />
        <Route path="/server/:id" element={<ServerDetails />} />
      </Routes>
      <Toaster position="top-right" />
    </Router>
  );
}
