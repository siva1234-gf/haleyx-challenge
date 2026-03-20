import { BrowserRouter, Routes, Route, useLocation, Outlet, Navigate } from 'react-router-dom';
import Sidebar       from './components/Sidebar';
import WorkflowList  from './pages/WorkflowList';
import WorkflowEditor from './pages/WorkflowEditor';
import RuleEditor     from './pages/RuleEditor';
import ExecutionPage from './pages/ExecutionPage';
import ExecutionLogs from './pages/ExecutionLogs';
import Auth          from './pages/Auth';
const CRUMBS = {
  '/':           'Workflows',
  '/editor':     'Workflow Editor',
  '/rules':      'Rule Manager',
  '/execute':    'Execute Workflow',
  '/executions': 'Execution Logs',
};

function TopBar() {
  const loc   = useLocation();
  const match = Object.entries(CRUMBS).find(([p]) => loc.pathname === p || loc.pathname.startsWith(p + '/'));
  const label = match ? match[1] : 'Details';

  return (
    <header className="topbar">
      <div className="topbar-crumb">
        <span>Workflow Engine</span>
        <span className="topbar-sep">/</span>
        <span className="cur">{label}</span>
      </div>
      <div className="topbar-right">
        <span className="api-tag">v1.0.0</span>
      </div>
    </header>
  );
}

function Layout() {
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <TopBar />
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function ProtectedRoute() {
  const isAuth = localStorage.getItem('auth_token');
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }
  return <Layout />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Auth />} />
        
        <Route element={<ProtectedRoute />}>
          {/* Main Menu Routes */}
          <Route path="/"                      element={<WorkflowList />} />
          <Route path="/editor"                element={<WorkflowEditor />} />
          <Route path="/editor/:id"            element={<WorkflowEditor />} />
          <Route path="/rules"                 element={<RuleEditor />} />
          <Route path="/rules/:stepId"         element={<RuleEditor />} />
          <Route path="/execute"               element={<ExecutionPage />} />
          <Route path="/execute/:id"           element={<ExecutionPage />} />
          <Route path="/executions"            element={<ExecutionLogs />} />
          <Route path="/executions/:id"        element={<ExecutionLogs />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
