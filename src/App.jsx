import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import { Unauthorized, NotFound } from './pages/Errors.jsx';
import Dashboard from './pages/oc/Dashboard.jsx';
import Complaints from './pages/oc/Complaints.jsx';
import ComplaintReview from './pages/oc/ComplaintReview.jsx';
import ComingSoon from './pages/oc/ComingSoon.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/" element={<Navigate to="/oc/dashboard" replace />} />

      {/* Everything under /oc is OC-only */}
      <Route
        path="/oc"
        element={
          <ProtectedRoute role="OC">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="complaints/:id" element={<ComplaintReview />} />

        {/* Next weeks: replace these placeholders with real pages */}
        <Route path="assignments" element={<ComingSoon title="Officer Assignment & Workload Desk" week="Week 2" />} />
        <Route path="cases" element={<ComingSoon title="Station Investigation Cases" week="Week 2" />} />
        <Route path="cases/:id" element={<ComingSoon title="Case Detail (7 tabs)" week="Week 3" />} />
        <Route path="escalations" element={<ComingSoon title="Overdue & Escalation Queue" week="Week 4" />} />
        <Route path="reports" element={<ComingSoon title="Station Accountability Reports" week="Week 4" />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
