import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import VirtualizedList from './components/VirtualizedList';

function App() {
  return (
    <Router>
      <div>
        <nav className="nav">
          <div className="container">
            <div className="nav-title">Auth App</div>
            <div className="nav-links">
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="nav-link">
                Register
              </Link>
              <Link to="/virtual" className="nav-link">
                Virtualized list
              </Link>
            </div>
          </div>
        </nav>

        <main className="page">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/virtual" element={<VirtualizedList />} />
            <Route
              path="/"
              element={
                <div className="card">
                  <h1 className="form-title">Welcome</h1>
                  <p>Please login or register to continue.</p>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;