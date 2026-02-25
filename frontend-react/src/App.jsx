import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateArticle from './pages/CreateArticle';
import ArticleDetails from './pages/ArticleDetails';
import MyArticles from './pages/MyArticles';
import { Toaster } from 'react-hot-toast';

function ProtectedRoute({ children, reqRole }) {
  const { user, loading } = React.useContext(AuthContext);

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (reqRole && user.role !== reqRole && user.role !== 'ADMIN') {
    return <Navigate to="/" />; // Redirect simple users trying to access admin
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <Navbar />
        <Toaster position="top-right" />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/articles/:id" element={<ArticleDetails />} />

            <Route path="/create-article" element={
              <ProtectedRoute>
                <CreateArticle />
              </ProtectedRoute>
            } />
            <Route path="/edit-article/:id" element={
              <ProtectedRoute>
                <CreateArticle />
              </ProtectedRoute>
            } />
            <Route path="/my-articles" element={
              <ProtectedRoute>
                <MyArticles />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
