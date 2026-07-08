import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://localhost:5001/api";

function App() {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("Conner Liu");
  const [email, setEmail] = useState("conner@example.com");
  const [password, setPassword] = useState("password123");

  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [message, setMessage] = useState("");

  const [applications, setApplications] = useState([]);

  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const [form, setForm] = useState({
    company: "",
    position: "",
    location: "",
    status: "Applied",
    jobUrl: "",
    deadline: "",
    notes: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    company: "",
    position: "",
    location: "",
    status: "Applied",
    jobUrl: "",
    deadline: "",
    notes: "",
  });

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchApplications = async () => {
    if (!token) return;

    try {
      const res = await axios.get(`${API_BASE_URL}/applications`, authHeaders);
      setApplications(res.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to fetch applications",
      );
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";

      const payload = isLogin ? { email, password } : { name, email, password };

      const res = await axios.post(`${API_BASE_URL}${endpoint}`, payload);

      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setMessage(res.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleCreateApplication = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_BASE_URL}/applications`, form, authHeaders);

      setForm({
        company: "",
        position: "",
        location: "",
        status: "Applied",
        jobUrl: "",
        deadline: "",
        notes: "",
      });

      setMessage("Application added successfully");
      fetchApplications();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to create application",
      );
    }
  };

  const handleDeleteApplication = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/applications/${id}`, authHeaders);
      setMessage("Application deleted successfully");
      fetchApplications();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete application",
      );
    }
  };

  const handleStatusChange = async (application, newStatus) => {
    try {
      await axios.put(
        `${API_BASE_URL}/applications/${application.id}`,
        {
          ...application,
          status: newStatus,
          deadline: application.deadline
            ? application.deadline.slice(0, 10)
            : "",
        },
        authHeaders,
      );

      setMessage("Status updated successfully");
      fetchApplications();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update status");
    }
  };

  const startEditing = (application) => {
    setEditingId(application.id);

    setEditForm({
      company: application.company || "",
      position: application.position || "",
      location: application.location || "",
      status: application.status || "Applied",
      jobUrl: application.jobUrl || "",
      deadline: application.deadline ? application.deadline.slice(0, 10) : "",
      notes: application.notes || "",
    });
  };

  const cancelEditing = () => {
    setEditingId(null);

    setEditForm({
      company: "",
      position: "",
      location: "",
      status: "Applied",
      jobUrl: "",
      deadline: "",
      notes: "",
    });
  };

  const handleEditApplication = async (id) => {
    try {
      await axios.put(
        `${API_BASE_URL}/applications/${id}`,
        editForm,
        authHeaders,
      );

      setMessage("Application updated successfully");
      setEditingId(null);
      fetchApplications();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to update application",
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setApplications([]);
    setMessage("");
  };

  const filteredApplications = applications.filter((app) => {
    const matchesStatus = statusFilter === "All" || app.status === statusFilter;

    const matchesSearch =
      app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.location || "").toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: applications.length,
    applied: applications.filter((app) => app.status === "Applied").length,
    oa: applications.filter((app) => app.status === "OA Received").length,
    interview: applications.filter((app) => app.status === "Interview").length,
    offer: applications.filter((app) => app.status === "Offer").length,
  };

  return (
    <div className="app">
      <h1>Job Application Tracker</h1>

      {!token ? (
        <div className="card">
          <h2>{isLogin ? "Login" : "Register"}</h2>

          <form onSubmit={handleAuth}>
            {!isLogin && (
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit">{isLogin ? "Login" : "Register"}</button>
          </form>

          <button className="link-button" onClick={() => setIsLogin(!isLogin)}>
            {isLogin
              ? "Need an account? Register"
              : "Already have an account? Login"}
          </button>

          {message && <p className="message">{message}</p>}
        </div>
      ) : (
        <>
          <div className="top-bar">
            <h2>Dashboard</h2>
            <button onClick={logout}>Logout</button>
          </div>

          {message && <p className="message">{message}</p>}

          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats.total}</h3>
              <p>Total</p>
            </div>

            <div className="stat-card">
              <h3>{stats.applied}</h3>
              <p>Applied</p>
            </div>

            <div className="stat-card">
              <h3>{stats.oa}</h3>
              <p>OA Received</p>
            </div>

            <div className="stat-card">
              <h3>{stats.interview}</h3>
              <p>Interview</p>
            </div>

            <div className="stat-card">
              <h3>{stats.offer}</h3>
              <p>Offer</p>
            </div>
          </div>

          <div className="card">
            <h2>Add Application</h2>

            <form onSubmit={handleCreateApplication}>
              <input
                type="text"
                placeholder="Company"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />

              <input
                type="text"
                placeholder="Position"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
              />

              <input
                type="text"
                placeholder="Location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />

              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Applied">Applied</option>
                <option value="OA Received">OA Received</option>
                <option value="Interview">Interview</option>
                <option value="Rejected">Rejected</option>
                <option value="Offer">Offer</option>
              </select>

              <input
                type="text"
                placeholder="Job URL"
                value={form.jobUrl}
                onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
              />

              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />

              <textarea
                placeholder="Notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />

              <button type="submit">Add Application</button>
            </form>
          </div>

          <div className="card">
            <h2>Applications</h2>

            <div className="filters">
              <input
                type="text"
                placeholder="Search by company, position, or location"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Applied">Applied</option>
                <option value="OA Received">OA Received</option>
                <option value="Interview">Interview</option>
                <option value="Rejected">Rejected</option>
                <option value="Offer">Offer</option>
              </select>
            </div>

            {filteredApplications.length === 0 ? (
              <p>No applications found.</p>
            ) : (
              <div className="application-list">
                {filteredApplications.map((app) => (
                  <div className="application-card" key={app.id}>
                    {editingId === app.id ? (
                      <div className="edit-form">
                        <input
                          type="text"
                          value={editForm.company}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              company: e.target.value,
                            })
                          }
                        />

                        <input
                          type="text"
                          value={editForm.position}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              position: e.target.value,
                            })
                          }
                        />

                        <input
                          type="text"
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              location: e.target.value,
                            })
                          }
                        />

                        <select
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              status: e.target.value,
                            })
                          }
                        >
                          <option value="Applied">Applied</option>
                          <option value="OA Received">OA Received</option>
                          <option value="Interview">Interview</option>
                          <option value="Rejected">Rejected</option>
                          <option value="Offer">Offer</option>
                        </select>

                        <input
                          type="text"
                          value={editForm.jobUrl}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              jobUrl: e.target.value,
                            })
                          }
                        />

                        <input
                          type="date"
                          value={editForm.deadline}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              deadline: e.target.value,
                            })
                          }
                        />

                        <textarea
                          value={editForm.notes}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              notes: e.target.value,
                            })
                          }
                        />

                        <div className="edit-actions">
                          <button onClick={() => handleEditApplication(app.id)}>
                            Save Changes
                          </button>

                          <button className="secondary" onClick={cancelEditing}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3>{app.company}</h3>
                          <p>{app.position}</p>
                          <p>{app.location}</p>

                          <p>
                            <strong>Status:</strong> {app.status}
                          </p>

                          {app.deadline && (
                            <p>
                              <strong>Deadline:</strong>{" "}
                              {app.deadline.slice(0, 10)}
                            </p>
                          )}

                          {app.jobUrl && (
                            <p>
                              <strong>Job URL:</strong>{" "}
                              <a href={app.jobUrl} target="_blank">
                                Open posting
                              </a>
                            </p>
                          )}

                          {app.notes && <p>{app.notes}</p>}
                        </div>

                        <div className="actions">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              handleStatusChange(app, e.target.value)
                            }
                          >
                            <option value="Applied">Applied</option>
                            <option value="OA Received">OA Received</option>
                            <option value="Interview">Interview</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Offer">Offer</option>
                          </select>

                          <button onClick={() => startEditing(app)}>
                            Edit
                          </button>

                          <button
                            className="danger"
                            onClick={() => handleDeleteApplication(app.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
