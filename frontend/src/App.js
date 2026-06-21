// frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Layout from './components/Layout';

import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import AddBook from './pages/AddBook';
import EditBook from './pages/EditBook';
import BookDetailPage from './pages/BookDetailPage';

import MembersPage from './pages/MembersPage';
import MemberBorrowHistoryPage from './pages/MemberBorrowHistoryPage';

import LibrarianPanel from './pages/LibrarianPanel';
import LibrarianBorrowRequests from './pages/LibrarianBorrowRequests';
import ReturnBookPage from './pages/ReturnBookPage';
import MyBorrows from './pages/MyBorrows';

import MembershipPlansPage from './pages/MembershipPlansPage';
import OverdueReport from './pages/OverdueReport';
import Users from './pages/Users';
import NotificationsPage from './pages/NotificationsPage';
import AdminAlertsPage from './pages/AdminAlertsPage';
import ProfilePage from './pages/ProfilePage';
import CreateUserPage from './pages/CreateUserPage';
import ReportsPage from './pages/ReportsPage';

const PrivateRoute = ({ children, roles }) => {
  const token = localStorage.getItem('token');
  const role  = (
    JSON.parse(localStorage.getItem('user') || '{}').role ||
    localStorage.getItem('role') || ''
  ).toLowerCase();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"                element={<Home />} />
        <Route path="/login"           element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup"          element={<PublicRoute><Signup /></PublicRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password"  element={<ResetPassword />} />

        <Route
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard"     element={<Dashboard />} />
          <Route path="/books"         element={<Books />} />
          <Route path="/books/:id"     element={<BookDetailPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile"       element={<ProfilePage />} />

          {/* Staff only */}
          <Route path="/add-book"      element={<PrivateRoute roles={['admin','librarian']}><AddBook /></PrivateRoute>} />
          <Route path="/edit-book/:id" element={<PrivateRoute roles={['admin','librarian']}><EditBook /></PrivateRoute>} />
          <Route path="/members"       element={<PrivateRoute roles={['admin','librarian']}><MembersPage /></PrivateRoute>} />
          <Route path="/Members/:id/History" element={<PrivateRoute roles={['admin','librarian']}><MemberBorrowHistoryPage /></PrivateRoute>} />
          <Route path="/return-book"   element={<PrivateRoute roles={['admin','librarian']}><ReturnBookPage /></PrivateRoute>} />
          <Route path="/librarian-panel" element={<PrivateRoute roles={['admin','librarian']}><LibrarianPanel /></PrivateRoute>} />
          <Route path="/librarian-borrow-requests" element={<PrivateRoute roles={['admin','librarian']}><LibrarianBorrowRequests /></PrivateRoute>} />
          <Route path="/overdue-report" element={<PrivateRoute roles={['admin','librarian']}><OverdueReport /></PrivateRoute>} />
          <Route path="/admin-alerts"  element={<PrivateRoute roles={['admin','librarian']}><AdminAlertsPage /></PrivateRoute>} />
          <Route path="/membership-plans" element={<MembershipPlansPage />} />

          {/* Admin only */}
          <Route path="/users"         element={<PrivateRoute roles={['admin']}><Users /></PrivateRoute>} />
          <Route path="/create-user"   element={<PrivateRoute roles={['admin']}><CreateUserPage /></PrivateRoute>} />

          {/* ✅ Reports — moved inside Layout so sidebar renders */}
          <Route path="/reports"       element={<PrivateRoute roles={['admin']}><ReportsPage /></PrivateRoute>} />

          {/* User only */}
          <Route path="/my-borrows"    element={<PrivateRoute roles={['user']}><MyBorrows /></PrivateRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}