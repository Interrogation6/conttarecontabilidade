import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminProfile from "./pages/AdminProfile";
import ManageClients from "./pages/ManageClients";
import ManageEmployees from "./pages/ManageEmployees";
import ManageServices from "./pages/ManageServices";
import Reports from "./pages/Reports";
import Calculators from "./pages/Calculators";
import TaxCalendar from "./pages/TaxCalendar";
import AppointmentSchedule from "./pages/AppointmentSchedule";
import CreateAppointment from "./pages/CreateAppointment";
import News from "./pages/News";
import Chatbot from "./pages/Chatbot";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import ChatWidget from "./components/ChatWidget";
import { ProtectedRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin-profile" element={<AdminProfile />} />
          <Route path="/manage-clients" element={<ManageClients />} />
          <Route path="/manage-employees" element={<ManageEmployees />} />
          <Route path="/manage-services" element={<ManageServices />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/calculators" element={<Calculators />} />
          <Route path="/chatbot" element={<Chatbot />} /> 
          <Route path="/news" element={<News />} />
          <Route path="/tax-calendar" element={<TaxCalendar />} />
          <Route path="/appointment-schedule" element={<AppointmentSchedule />} />
          <Route path="/appointment-schedule/new" element={<CreateAppointment />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <ChatWidget />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
