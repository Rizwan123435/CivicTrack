import { useState, useEffect, useCallback } from "react";
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";
import axios from "axios";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import L from "leaflet";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// =========================================
// API CONFIGURATION
// =========================================

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");
const SERVER_ORIGIN = (
  import.meta.env.VITE_SERVER_URL ||
  API_BASE_URL.replace(/\/api\/?$/, "")
).replace(/\/$/, "");
const API = axios.create({ baseURL: API_BASE_URL });

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// =========================================
// CONSTANTS
// =========================================

const categories = [
  "Road Damage",
  "Water Supply",
  "Electricity",
  "Garbage",
  "Drainage",
  "Street Lights",
  "Other",
];

const statuses = [
  "Pending",
  "In Progress",
  "Resolved",
  "Rejected",
];

const priorities = ["Low", "Medium", "High"];

const departments = [
  "Unassigned",
  "Roads and Infrastructure",
  "Water Supply",
  "Electricity",
  "Sanitation",
  "Drainage",
  "Public Works",
  "Other",
];

const priorityColors = {
  Low: "#31836b",
  Medium: "#bd8b3e",
  High: "#bd555b",
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const logout = (navigate) => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/");
};

// =========================================
// LEAFLET MARKER ICON
// =========================================

const complaintIcon = new L.Icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// =========================================
// SHARED COMPONENTS
// =========================================

function PageHeader({ title, description }) {
  return (
    <div className="page-header">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function LoadingMessage({ children = "Loading..." }) {
  return <p className="app-message">{children}</p>;
}

function ErrorMessage({ children }) {
  if (!children) return null;

  return (
    <div className="app-message error-message" role="alert">
      {children}
    </div>
  );
}

function EmptyMessage({ children }) {
  return <p className="app-message empty-message">{children}</p>;
}

// =========================================
// PROTECTED ROUTES
// =========================================

function ProtectedRoute({ role, children }) {
  const token = localStorage.getItem("token");
  const user = getUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  return children;
}

// =========================================
// HOME PAGE
// =========================================

function Home() {
  return (
    <div className="home-page">
      <nav className="home-navbar">
        <Link to="/" className="home-brand">
          <span className="brand-icon">C</span>
          <span>CivicTrack</span>
        </Link>

        <div className="home-nav-links">
          <Link to="/">Home</Link>
          <Link to="/login">Citizen Login</Link>
          <Link to="/admin-login">Admin Login</Link>
          <Link to="/register" className="nav-register">
            Get Started
          </Link>
        </div>
      </nav>

      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-tag">
            A BETTER MADANAPALLE STARTS HERE
          </span>

          <h1>
            Your City.
            <br />
            Your Voice.
            <br />
            <span>Your Responsibility.</span>
          </h1>

          <p>
            Every civic issue deserves attention. Report problems in
            your neighbourhood, track their progress, and help make
            Madanapalle a better place to live.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="hero-primary-btn">
              Report an Issue <span>→</span>
            </Link>

            <Link to="/login" className="hero-secondary-btn">
              Citizen Login
            </Link>
          </div>

          <div className="hero-note">
            <span className="hero-note-dot"></span>
            Your voice can make a difference in your community.
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle visual-circle-one"></div>
          <div className="visual-circle visual-circle-two"></div>

          <div className="city-illustration">
            <div className="city-sky">
              <span className="city-sun"></span>
              <span className="city-cloud cloud-one"></span>
              <span className="city-cloud cloud-two"></span>
            </div>

            <div className="city-buildings">
              <div className="building building-one">
                <span></span><span></span><span></span><span></span>
              </div>

              <div className="building building-two">
                <span></span><span></span><span></span><span></span>
                <span></span><span></span>
              </div>

              <div className="building building-three">
                <span></span><span></span><span></span><span></span>
              </div>

              <div className="building building-four">
                <span></span><span></span><span></span><span></span>
                <span></span><span></span>
              </div>
            </div>

            <div className="city-ground"></div>

            <div className="city-road">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="city-status-card">
              <span className="status-check">✓</span>
              <div>
                <strong>Community matters</strong>
                <small>Building a better city together</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features">
        <div className="features-heading">
          <span>HOW CIVICTRACK HELPS</span>
          <h2>Small actions. Meaningful change.</h2>
          <p>
            A simple way for citizens to raise concerns and stay informed.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon feature-icon-blue">01</div>
            <h3>Report Issues</h3>
            <p>
              Report potholes, waste, streetlight problems, and other
              civic issues in your area.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon feature-icon-teal">02</div>
            <h3>Track Progress</h3>
            <p>
              Follow your submitted complaints and check their latest
              status whenever you need.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon feature-icon-orange">03</div>
            <h3>Make an Impact</h3>
            <p>
              Help bring attention to local problems and contribute to
              a cleaner, safer community.
            </p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <div>
          <h2>Let's make Madanapalle better.</h2>
          <p>Be part of the change. Start by reporting an issue.</p>
        </div>

        <Link to="/register">Join CivicTrack →</Link>
      </section>

      <footer className="home-footer">
        <strong>CivicTrack</strong>
        <span>Your City. Your Voice. Your Responsibility.</span>
        <span>© 2026 CivicTrack · Madanapalle</span>
      </footer>
    </div>
  );
}

// =========================================
// REGISTRATION
// =========================================

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      setMessage(
        response.data.message || "Registration successful."
      );

      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page auth-page">
      <PageHeader
        title="Citizen Registration"
        description="Create an account to report and track civic issues."
      />

      {message && (
        <div className="app-message success-message">{message}</div>
      )}

      <ErrorMessage>{error}</ErrorMessage>

      <form className="app-form" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Full Name</label>
        <input
          id="register-name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your full name"
          autoComplete="name"
          required
        />

        <label htmlFor="register-email">Email Address</label>
        <input
          id="register-email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter your email"
          autoComplete="email"
          required
        />

        <label htmlFor="register-phone">Phone Number</label>
        <input
          id="register-phone"
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Enter your phone number"
          autoComplete="tel"
          required
        />

        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Create a password"
          minLength="6"
          autoComplete="new-password"
          required
        />

        <label htmlFor="register-confirm-password">
          Confirm Password
        </label>
        <input
          id="register-confirm-password"
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm your password"
          autoComplete="new-password"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <p className="auth-footer">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

// =========================================
// SHARED LOGIN
// =========================================

function LoginForm({ admin = false }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        setError("The server returned an invalid login response.");
        return;
      }

      if (admin && user.role !== "admin") {
        setError("This account does not have admin access.");
        return;
      }

      if (!admin && user.role !== "citizen") {
        setError("Please use Admin Login.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate(admin ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page auth-page">
      <PageHeader
        title={admin ? "Admin Login" : "Citizen Login"}
        description={
          admin
            ? "Sign in to manage citizen complaints."
            : "Sign in to report and track civic issues."
        }
      />

      <ErrorMessage>{error}</ErrorMessage>

      <form className="app-form" onSubmit={handleSubmit}>
        <label htmlFor={admin ? "admin-email" : "citizen-email"}>
          Email Address
        </label>

        <input
          id={admin ? "admin-email" : "citizen-email"}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          required
        />

        <label htmlFor={admin ? "admin-password" : "citizen-password"}>
          Password
        </label>

        <input
          id={admin ? "admin-password" : "citizen-password"}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        <button type="submit" disabled={loading}>
          {loading
            ? "Logging in..."
            : admin
              ? "Admin Login"
              : "Login"}
        </button>
      </form>

      {admin ? (
        <p className="auth-footer">
          <Link to="/login">Citizen Login</Link>
        </p>
      ) : (
        <div className="auth-footer">
          <p>
            New citizen? <Link to="/register">Register</Link>
          </p>
          <p>
            <Link to="/admin-login">Admin Login</Link>
          </p>
        </div>
      )}
    </div>
  );
}

function Login() {
  return <LoginForm />;
}

function AdminLogin() {
  return <LoginForm admin />;
}

// =========================================
// CITIZEN DASHBOARD
// =========================================

function CitizenDashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    API.get("/complaints/my", authConfig())
      .then((response) => {
        if (active && Array.isArray(response.data)) {
          setComplaints(response.data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your complaints."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const pending = complaints.filter(
    (complaint) => complaint.status === "Pending"
  ).length;

  const inProgress = complaints.filter(
    (complaint) => complaint.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (complaint) => complaint.status === "Resolved"
  ).length;

  return (
    <div className="app-page dashboard-page">
      <PageHeader
        title="Citizen Dashboard"
        description={`Welcome, ${user?.name || "Citizen"}.`}
      />

      <ErrorMessage>{error}</ErrorMessage>

      {loading ? (
        <LoadingMessage>Loading your dashboard...</LoadingMessage>
      ) : (
        <div className="dashboard-stats">
          <div className="stat-card">
            <span>Total Complaints</span>
            <strong>{complaints.length}</strong>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <strong>{pending}</strong>
          </div>

          <div className="stat-card">
            <span>In Progress</span>
            <strong>{inProgress}</strong>
          </div>

          <div className="stat-card">
            <span>Resolved</span>
            <strong>{resolved}</strong>
          </div>
        </div>
      )}

      <div className="dashboard-actions">
        <button onClick={() => navigate("/report")}>
          Submit New Complaint
        </button>

        <button onClick={() => navigate("/my-complaints")}>
          My Complaints
        </button>

        <button className="secondary-button" onClick={() => logout(navigate)}>
          Logout
        </button>
      </div>
    </div>
  );
}

// =========================================
// SUBMIT COMPLAINT
// =========================================

function Report() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    latitude: "",
    longitude: "",
  });

  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      setImage(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG, or WEBP image.");
      e.target.value = "";
      setImage(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      e.target.value = "";
      setImage(null);
      return;
    }

    setError("");
    setImage(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (value !== "") {
          data.append(key, value);
        }
      });

      if (image) {
        data.append("image", image);
      }

      const response = await API.post("/complaints", data, {
        ...authConfig(),
      });

      const complaintId = response.data?.complaint?.complaintId;

      window.alert(
        `Complaint submitted successfully!\nComplaint ID: ${
          complaintId || "Generated"
        }`
      );

      navigate("/my-complaints");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Complaint submission failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page form-page">
      <PageHeader
        title="Report a Civic Problem"
        description="Provide the details of the issue you want to report."
      />

      <ErrorMessage>{error}</ErrorMessage>

      <form className="app-form report-form" onSubmit={handleSubmit}>
        <label htmlFor="complaint-title">Complaint Title</label>
        <input
          id="complaint-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Example: Damaged road near bus stand"
          required
        />

        <label htmlFor="complaint-description">Description</label>
        <textarea
          id="complaint-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the civic issue..."
          rows="5"
          required
        />

        <label htmlFor="complaint-category">Category</label>
        <select
          id="complaint-category"
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <label htmlFor="complaint-location">Location</label>
        <input
          id="complaint-location"
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="Example: Madanapalle Bus Stand"
          required
        />

        <div className="coordinate-fields">
          <div>
            <label htmlFor="complaint-latitude">Latitude (Optional)</label>
            <input
              id="complaint-latitude"
              type="number"
              step="any"
              name="latitude"
              value={form.latitude}
              onChange={handleChange}
              placeholder="13.5503"
            />
          </div>

          <div>
            <label htmlFor="complaint-longitude">Longitude (Optional)</label>
            <input
              id="complaint-longitude"
              type="number"
              step="any"
              name="longitude"
              value={form.longitude}
              onChange={handleChange}
              placeholder="78.5029"
            />
          </div>
        </div>

        <label htmlFor="complaint-image">
          Complaint Photo (JPG, PNG or WEBP, maximum 5 MB)
        </label>

        <input
          id="complaint-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {image && (
          <p className="selected-file">
            Selected image: {image.name}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Complaint"}
        </button>
      </form>

      <button
        className="secondary-button"
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>
    </div>
  );
}

// =========================================
// CITIZEN COMPLAINT HISTORY
// =========================================

function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    API.get("/complaints/my", authConfig())
      .then((response) => {
        if (active && Array.isArray(response.data)) {
          setComplaints(response.data);
        } else if (active) {
          setError("Unexpected response received from the server.");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to fetch complaints. Please login again."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app-page history-page">
      <PageHeader
        title="My Complaints"
        description="View the complaints you have submitted."
      />

      {loading && <LoadingMessage>Loading complaints...</LoadingMessage>}

      <ErrorMessage>{error}</ErrorMessage>

      {!loading && !error && complaints.length === 0 && (
        <EmptyMessage>
          You have not submitted any complaints yet.
        </EmptyMessage>
      )}

      <div className="citizen-complaint-list">
        {complaints.map((complaint) => (
          <article className="citizen-complaint-card" key={complaint._id}>
            <h3>{complaint.title}</h3>

            <p>
              <strong>Complaint ID:</strong> {complaint.complaintId}
            </p>

            <p>
              <strong>Category:</strong> {complaint.category}
            </p>

            <p>
              <strong>Location:</strong> {complaint.location}
            </p>

            <p>
              <strong>Submitted:</strong> {formatDate(complaint.createdAt)}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              <span className={`status-label status-${complaint.status?.toLowerCase().replaceAll(" ", "-")}`}>
                {complaint.status}
              </span>
            </p>

            <p>
              <strong>Priority:</strong> {complaint.priority}
            </p>

            {complaint.image && (
              <img
                className="citizen-complaint-image"
                src={`${SERVER_ORIGIN}${complaint.image}`}
                alt="Submitted complaint"
              />
            )}
          </article>
        ))}
      </div>

      <Link className="back-link" to="/dashboard">
        Back to Dashboard
      </Link>
    </div>
  );
}

// =========================================
// ADMIN DATA FETCHING
// =========================================

function useAdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/complaints", authConfig());

      if (!Array.isArray(response.data)) {
        throw new Error("Unexpected complaint data received from server.");
      }

      setComplaints(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load complaints."
      );
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  return {
    complaints,
    setComplaints,
    loading,
    loaded,
    error,
    fetchComplaints,
  };
}

// =========================================
// ADMIN DASHBOARD
// =========================================

function AdminDashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const { complaints, loading, error } = useAdminComplaints();

  const countByStatus = (status) =>
    complaints.filter((complaint) => complaint.status === status).length;

  return (
    <div className="app-page admin-dashboard-page">
      <PageHeader
        title="Admin Dashboard"
        description={`Welcome, ${user?.name || "Administrator"}.`}
      />

      <ErrorMessage>{error}</ErrorMessage>

      {loading ? (
        <LoadingMessage>Loading dashboard statistics...</LoadingMessage>
      ) : (
        <div className="dashboard-stats admin-stats">
          <div className="stat-card">
            <span>Total Complaints</span>
            <strong>{complaints.length}</strong>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <strong>{countByStatus("Pending")}</strong>
          </div>

          <div className="stat-card">
            <span>In Progress</span>
            <strong>{countByStatus("In Progress")}</strong>
          </div>

          <div className="stat-card">
            <span>Resolved</span>
            <strong>{countByStatus("Resolved")}</strong>
          </div>

          <div className="stat-card">
            <span>Rejected</span>
            <strong>{countByStatus("Rejected")}</strong>
          </div>
        </div>
      )}

      <div className="dashboard-actions">
        <button onClick={() => navigate("/admin/complaints")}>
          Manage Complaints
        </button>

        <button onClick={() => navigate("/admin/map")}>
          Complaint Map
        </button>

        <button onClick={() => navigate("/admin/analytics")}>
          Analytics
        </button>

        <button
          className="secondary-button"
          onClick={() => logout(navigate)}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

// =========================================
// ADMIN COMPLAINT MANAGEMENT
// =========================================

function ManageComplaints() {
  const {
    complaints,
    loading,
    error,
    fetchComplaints,
  } = useAdminComplaints();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [updates, setUpdates] = useState({});
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const handleUpdate = async (complaint) => {
    const values = updates[complaint._id] || {};

    try {
      setSavingId(complaint._id);

      await API.patch(
        `/complaints/${complaint._id}`,
        {
          status: values.status ?? complaint.status,
          priority: values.priority ?? complaint.priority,
          department: values.department ?? complaint.department,
        },
        authConfig()
      );

      window.alert("Complaint updated successfully.");

      setUpdates((previous) => {
        const next = { ...previous };
        delete next[complaint._id];
        return next;
      });

      await fetchComplaints();
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Complaint update failed."
      );
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this complaint?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await API.delete(`/complaints/${id}`, authConfig());

      window.alert("Complaint deleted successfully.");

      await fetchComplaints();
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Complaint deletion failed."
      );
    } finally {
      setDeletingId("");
    }
  };

  const filtered = complaints.filter((complaint) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      complaint.title?.toLowerCase().includes(searchText) ||
      complaint.complaintId?.toLowerCase().includes(searchText) ||
      complaint.location?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || complaint.status === statusFilter;

    const matchesCategory =
      categoryFilter === "All" || complaint.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const updateField = (id, field, value) => {
    setUpdates((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        [field]: value,
      },
    }));
  };

  return (
    <div className="admin-page manage-page">
      <PageHeader
        title="Manage Complaints"
        description="View, filter, update, and manage citizen complaints."
      />

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search by title, ID or location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingMessage>Loading complaints...</LoadingMessage>}

      <ErrorMessage>{error}</ErrorMessage>

      {!loading && !error && filtered.length === 0 && (
        <EmptyMessage>No complaints found.</EmptyMessage>
      )}

      <div className="admin-complaint-list">
        {filtered.map((complaint) => {
          const values = updates[complaint._id] || {};

          return (
            <article
              className="admin-complaint-card"
              key={complaint._id}
            >
              <h3>{complaint.title}</h3>

              <div className="complaint-details">
                <p>
                  <strong>Complaint ID:</strong> {complaint.complaintId}
                </p>

                <p>
                  <strong>Description:</strong> {complaint.description}
                </p>

                <p>
                  <strong>Category:</strong> {complaint.category}
                </p>

                <p>
                  <strong>Location:</strong> {complaint.location}
                </p>

                <p>
                  <strong>Citizen:</strong>{" "}
                  {complaint.citizen?.name || "Citizen"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {complaint.citizen?.email || "N/A"}
                </p>

                <p>
                  <strong>Submitted:</strong>{" "}
                  {formatDate(complaint.createdAt)}
                </p>
              </div>

              {complaint.image && (
                <img
                  className="admin-complaint-image"
                  src={`${SERVER_ORIGIN}${complaint.image}`}
                  alt="Complaint"
                />
              )}

              <div className="admin-update-fields">
                <div>
                  <label htmlFor={`status-${complaint._id}`}>
                    Status
                  </label>

                  <select
                    id={`status-${complaint._id}`}
                    value={values.status ?? complaint.status}
                    onChange={(e) =>
                      updateField(
                        complaint._id,
                        "status",
                        e.target.value
                      )
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`priority-${complaint._id}`}>
                    Priority
                  </label>

                  <select
                    id={`priority-${complaint._id}`}
                    value={values.priority ?? complaint.priority}
                    onChange={(e) =>
                      updateField(
                        complaint._id,
                        "priority",
                        e.target.value
                      )
                    }
                  >
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`department-${complaint._id}`}>
                    Department
                  </label>

                  <select
                    id={`department-${complaint._id}`}
                    value={values.department ?? complaint.department}
                    onChange={(e) =>
                      updateField(
                        complaint._id,
                        "department",
                        e.target.value
                      )
                    }
                  >
                    {departments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-card-actions">
                <button
                  onClick={() => handleUpdate(complaint)}
                  disabled={
                    savingId === complaint._id ||
                    deletingId === complaint._id
                  }
                >
                  {savingId === complaint._id
                    ? "Saving..."
                    : "Save Changes"}
                </button>

                <button
                  className="danger-button"
                  onClick={() => handleDelete(complaint._id)}
                  disabled={
                    deletingId === complaint._id ||
                    savingId === complaint._id
                  }
                >
                  {deletingId === complaint._id
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <Link className="admin-back-link" to="/admin">
        Back to Admin Dashboard
      </Link>
    </div>
  );
}

// =========================================
// COMPLAINT MAP
// =========================================

function ComplaintMap() {
  const { complaints, loading, error } = useAdminComplaints();

  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const filtered = complaints.filter((complaint) => {
    const latitude = Number(complaint.latitude);
    const longitude = Number(complaint.longitude);

    const hasCoordinates =
      complaint.latitude !== null &&
      complaint.latitude !== undefined &&
      complaint.latitude !== "" &&
      complaint.longitude !== null &&
      complaint.longitude !== undefined &&
      complaint.longitude !== "" &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180;

    return (
      hasCoordinates &&
      (statusFilter === "All" || complaint.status === statusFilter) &&
      (categoryFilter === "All" || complaint.category === categoryFilter)
    );
  });

  return (
    <div className="admin-page map-page">
      <PageHeader
        title="Madanapalle Complaint Map"
        description="View reported civic issues across Madanapalle."
      />

      <div className="admin-toolbar map-toolbar">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingMessage>Loading map data...</LoadingMessage>}

      <ErrorMessage>{error}</ErrorMessage>

      <p className="map-count">
        Showing {filtered.length} complaints with valid coordinates.
      </p>

      <div className="admin-map-container">
        <MapContainer
          center={[13.5503, 78.5029]}
          zoom={14}
          scrollWheelZoom
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filtered.map((complaint) => (
            <Marker
              key={complaint._id}
              position={[
                Number(complaint.latitude),
                Number(complaint.longitude),
              ]}
              icon={complaintIcon}
            >
              <Popup>
                <strong>{complaint.title}</strong>
                <br />
                ID: {complaint.complaintId}
                <br />
                Category: {complaint.category}
                <br />
                Status: {complaint.status}
                <br />
                Location: {complaint.location}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <Link className="admin-back-link" to="/admin">
        Back to Admin Dashboard
      </Link>
    </div>
  );
}

// =========================================
// ANALYTICS
// =========================================

function Analytics() {
  const {
    complaints,
    loading,
    loaded,
    error,
    fetchComplaints,
  } = useAdminComplaints();

  const [range, setRange] = useState("all");

  const visibleComplaints =
    range === "all"
      ? complaints
      : complaints.filter((complaint) => {
          const createdAt = new Date(complaint.createdAt).getTime();
          const days = Number(range);
          const start = Date.now() - days * 24 * 60 * 60 * 1000;

          return Number.isFinite(createdAt) && createdAt >= start;
        });

  const statusData = statuses.map((status) => ({
    name: status,
    count: visibleComplaints.filter(
      (complaint) => complaint.status === status
    ).length,
  }));

  const categoryData = categories.map((category) => ({
    name: category,
    count: visibleComplaints.filter(
      (complaint) => complaint.category === category
    ).length,
  }));

  const priorityData = priorities
    .map((priority) => ({
      name: priority,
      count: visibleComplaints.filter(
        (complaint) => complaint.priority === priority
      ).length,
      fill: priorityColors[priority],
    }))
    .filter((item) => item.count > 0);

  const hasVisibleComplaints = visibleComplaints.length > 0;

  const priorityChartData = hasVisibleComplaints
    ? priorityData
    : [{ name: "No data", count: 1, fill: "#dce9e6" }];

  const totalResolved = visibleComplaints.filter(
    (complaint) => complaint.status === "Resolved"
  ).length;

  const openComplaints = visibleComplaints.filter(
    (complaint) =>
      complaint.status === "Pending" ||
      complaint.status === "In Progress"
  ).length;

  const resolutionRate =
    visibleComplaints.length > 0
      ? Math.round(
          (totalResolved / visibleComplaints.length) * 100
        )
      : 0;

  return (
    <div className="admin-page analytics-page">
      <PageHeader
        title="CivicTrack Analytics"
        description="Understand complaint trends and resolution progress."
      />

      {!loaded && loading && (
        <LoadingMessage>Loading analytics...</LoadingMessage>
      )}

      <ErrorMessage>{error}</ErrorMessage>

      {loaded && !error && (
        <>
          <div className="analytics-controls">
            <div
              className="analytics-range"
              aria-label="Analytics date range"
            >
              {[
                { label: "All time", value: "all" },
                { label: "Last 30 days", value: "30" },
                { label: "Last 90 days", value: "90" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={range === option.value ? "active" : ""}
                  aria-pressed={range === option.value}
                  onClick={() => setRange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="analytics-refresh"
              onClick={fetchComplaints}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh data"}
            </button>
          </div>

          <div className="analytics-summary">
            <div className="analytics-total">
              <span>Total Complaints</span>
              <strong>{visibleComplaints.length}</strong>
            </div>

            <div className="analytics-total">
              <span>Open Complaints</span>
              <strong>{openComplaints}</strong>
            </div>

            <div className="analytics-total">
              <span>Resolved Complaints</span>
              <strong>{totalResolved}</strong>
            </div>

            <div className="analytics-total analytics-rate">
              <span>Resolution Rate</span>
              <strong>{resolutionRate}%</strong>

              <div
                className="analytics-rate-track"
                role="progressbar"
                aria-label="Resolution rate"
                aria-valuenow={resolutionRate}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${resolutionRate}%` }} />
              </div>
            </div>
          </div>

          {!hasVisibleComplaints && (
            <EmptyMessage>
              {complaints.length === 0
                ? "No complaint data is available yet. Submit a complaint to see analytics."
                : "No complaints were submitted during this date range. Try a wider range."}
            </EmptyMessage>
          )}

          <div className="analytics-grid">
            {/* COMPLAINTS BY STATUS */}

            <section
              className="analytics-chart-card"
              aria-label="Complaints by status"
            >
              <div className="analytics-chart-heading">
                <div>
                  <span className="analytics-eyebrow">OVERVIEW</span>
                  <h3>Complaints by Status</h3>
                </div>
              </div>

              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statusData}
                    barCategoryGap="28%"
                    margin={{
                      top: 15,
                      right: 20,
                      left: 5,
                      bottom: 10,
                    }}
                  >
                    <CartesianGrid
                      stroke="#eaf0f2"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      tick={{
                        fontSize: 11,
                        fill: "#526777",
                      }}
                      interval={0}
                      axisLine={{ stroke: "#cbd8dc" }}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      width={35}
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 11,
                        fill: "#526777",
                      }}
                    />

                    <Tooltip
                      cursor={{
                        fill: "rgba(40, 127, 131, 0.06)",
                      }}
                      formatter={(value) => [
                        value,
                        "Complaints",
                      ]}
                    />

                    <Bar
                      dataKey="count"
                      name="Complaints"
                      fill="#318b83"
                      radius={[7, 7, 0, 0]}
                      isAnimationActive={false}
                      minPointSize={3}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* COMPLAINTS BY CATEGORY */}

            <section
              className="analytics-chart-card"
              aria-label="Complaints by category"
            >
              <div className="analytics-chart-heading">
                <div>
                  <span className="analytics-eyebrow">
                    DISTRIBUTION
                  </span>
                  <h3>Complaints by Category</h3>
                </div>
              </div>

              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    barCategoryGap="22%"
                    margin={{
                      top: 5,
                      right: 20,
                      left: 5,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      stroke="#eaf0f2"
                      strokeDasharray="4 4"
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 11,
                        fill: "#526777",
                      }}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={105}
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 11,
                        fill: "#526777",
                      }}
                    />

                    <Tooltip
                      cursor={{
                        fill: "rgba(189, 139, 62, 0.08)",
                      }}
                      formatter={(value) => [
                        value,
                        "Complaints",
                      ]}
                    />

                    <Bar
                      dataKey="count"
                      name="Complaints"
                      fill="#d39a4e"
                      radius={[0, 7, 7, 0]}
                      isAnimationActive={false}
                      minPointSize={3}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* COMPLAINTS BY PRIORITY */}

            <section
              className="analytics-chart-card analytics-priority-card"
              aria-label="Complaints by priority"
            >
              <div className="analytics-chart-heading">
                <div>
                  <span className="analytics-eyebrow">
                    WORKLOAD
                  </span>
                  <h3>Complaints by Priority</h3>
                </div>
              </div>

              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityChartData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius="50%"
                      outerRadius="75%"
                      paddingAngle={3}
                      stroke="#ffffff"
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      {priorityChartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.fill}
                        />
                      ))}
                    </Pie>

                    {hasVisibleComplaints && (
                      <>
                        <Tooltip
                          formatter={(value, name) => [
                            `${value} complaints`,
                            name,
                          ]}
                        />

                        <Legend
                          verticalAlign="bottom"
                          iconType="circle"
                          iconSize={9}
                        />
                      </>
                    )}
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </>
      )}

      <Link className="admin-back-link" to="/admin">
        Back to Admin Dashboard
      </Link>
    </div>
  );
}

// =========================================
// MAIN APP AND ROUTES
// =========================================

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin-login" element={<AdminLogin />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute role="citizen">
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/report"
        element={
          <ProtectedRoute role="citizen">
            <Report />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-complaints"
        element={
          <ProtectedRoute role="citizen">
            <MyComplaints />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/complaints"
        element={
          <ProtectedRoute role="admin">
            <ManageComplaints />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/map"
        element={
          <ProtectedRoute role="admin">
            <ComplaintMap />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute role="admin">
            <Analytics />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;