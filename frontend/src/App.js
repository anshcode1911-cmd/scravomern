import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/common/Header';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ScrapList from './components/scrap/ScrapList';
import ScrapDetails from './components/scrap/ScrapDetails';
import AddScrap from './components/scrap/AddScrap';
import EditScrap from './components/scrap/EditScrap';
import OrderList from './components/order/OrderList';
import SellerDashboard from './components/dashboard/SellerDashboard';
import BuyerDashboard from './components/dashboard/BuyerDashboard';

import './App.css';
import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<ScrapList />} />
              <Route path="/scraps" element={<ScrapList />} />
              <Route path="/scraps/:id" element={<ScrapDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected routes - Seller only */}
              <Route 
                path="/add-scrap" 
                element={
                  <ProtectedRoute roles={['seller']}>
                    <AddScrap />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/edit-scrap/:id" 
                element={
                  <ProtectedRoute roles={['seller']}>
                    <EditScrap />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/seller-dashboard" 
                element={
                  <ProtectedRoute roles={['seller']}>
                    <SellerDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Protected routes - Buyer only */}
              <Route 
                path="/buyer-dashboard" 
                element={
                  <ProtectedRoute roles={['buyer']}>
                    <BuyerDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Protected routes - All authenticated users */}
              <Route 
                path="/orders" 
                element={
                  <ProtectedRoute>
                    <OrderList />
                  </ProtectedRoute>
                } 
              />

              {/* 404 Route */}
              <Route path="*" element={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                    <p className="text-gray-600 mb-4">Page not found</p>
                    <a href="/" className="text-blue-600 hover:underline">Go back home</a>
                  </div>
                </div>
              } />
            </Routes>
          </main>
          <Footer />
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;