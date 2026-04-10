import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyTasks, getAllTasks, updateTaskStatus } from "../services/taskService";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [comments, setComments] = useState({});
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!token) {
      navigate("/");
    } else {
      fetchTasks();

      if (role === "admin") {
        fetchStats();
      }
    }
  }, [token]);

  const fetchTasks = async () => {
    try {
      let data;

      if (role === "admin") {
        data = await getAllTasks();
      } else {
        data = await getMyTasks();
      }

      setTasks(data.tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/tasks/admin/stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error("Error fetching stats", error);
    }
  };

  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus, "Status updated from dashboard");
      fetchTasks();
    } catch (error) {
      console.error("Error updating status", error);
    }
  };

  const handleSaveComment = async (taskId, comment) => {

  if (!comment || comment.trim() === "") {
    alert("Comment cannot be empty");
    return;
  }

  try {

    await updateTaskStatus(taskId, null, comment);

    setComments({
      ...comments,
      [taskId]: ""
    });

    fetchTasks();

  } catch (error) {
    console.error("Error saving comment", error);
  }
};

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div>

      {/* Navigation Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #ccc",
          paddingBottom: "10px",
          marginBottom: "20px",
        }}
      >
        <h2>Smart KT System</h2>

        <div>
          <button onClick={() => navigate("/dashboard")}>Dashboard</button>

          {role === "admin" && (
            <>
              <button
                onClick={() => navigate("/create-task")}
                style={{ marginLeft: "10px" }}
              >
                Create Task
              </button>

              <button
                onClick={() => navigate("/create-user")}
                style={{ marginLeft: "10px" }}
              >
                Create Employee
              </button>
            </>
          )}

          <button onClick={handleLogout} style={{ marginLeft: "10px" }}>
            Logout
          </button>
        </div>
      </div>

      {/* Dashboard Content */}
      <div style={{ padding: "30px" }}>
        {role === "admin" ? (
          <>
            <h2>Admin Dashboard</h2>
            <p>Manage users, tasks, and monitor progress.</p>

            {stats && (
              <div
                style={{
                  display: "flex",
                  gap: "20px",
                  marginTop: "20px",
                }}
              >
                <div style={{ border: "1px solid #ccc", padding: "10px" }}>
                  <h4>Total Tasks</h4>
                  <p>{stats.totalTasks}</p>
                </div>

                <div style={{ border: "1px solid #ccc", padding: "10px" }}>
                  <h4>Pending</h4>
                  <p>{stats.pendingTasks}</p>
                </div>

                <div style={{ border: "1px solid #ccc", padding: "10px" }}>
                  <h4>In Progress</h4>
                  <p>{stats.inProgressTasks}</p>
                </div>

                <div style={{ border: "1px solid #ccc", padding: "10px" }}>
                  <h4>Completed</h4>
                  <p>{stats.completedTasks}</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <h2>Employee Dashboard</h2>
            <p>View assigned tasks and update progress.</p>
          </>
        )}

        <h3 style={{ marginTop: "20px" }}>Tasks:</h3>

        {tasks.length === 0 ? (
          <p>No tasks available</p>
        ) : (
          tasks.map((task) => {
            const assignment = task.assignments?.find(
              (a) => a.user === userId || a.user?._id === userId
            );

            return (
              <div
                key={task._id}
                style={{
                  border: "1px solid #ccc",
                  padding: "10px",
                  margin: "10px 0",
                  borderRadius: "5px",
                }}
              >
                <h4>{task.title}</h4>
                <p>{task.description}</p>

                {task.dueDate && (
                  <p>
                    <strong>Due Date:</strong>{" "}
                    {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                )}

                {/* Assigned Employees */}
                {role === "admin" && (
                  <div style={{ marginTop: "10px" }}>
                    <strong>Assigned Employees:</strong>

                    {task.assignments.map((a) => (
                      <div key={a._id}>• {a.user?.name}</div>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => navigate(`/edit-task/${task._id}`)}
                  style={{ marginTop: "10px" }}
                >
                  Edit Task
                </button>

                {/* KT Videos */}
                {task.ktVideos && task.ktVideos.length > 0 && (
                  <div style={{ marginTop: "10px" }}>
                    <strong>KT Videos:</strong>

                    {task.ktVideos.map((video) => (
                      <div key={video._id}>
                        <a href={video.url} target="_blank" rel="noreferrer">
                          ▶ {video.title}
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                {/* Employee View */}
                {/* Employee Dashboard */}
                {role !== "admin" && (
                  <>
                    <p>
                      <strong>Status:</strong> {assignment?.status || "pending"}
                    </p>

                    <textarea
                      placeholder="Add comment..."
                      value={comments[task._id] || ""}
                      onChange={(e) =>
                        setComments({
                          ...comments,
                          [task._id]: e.target.value
                        })
                      }
                      style={{
                        width: "100%",
                        marginTop: "5px"
                      }}
                    />

                    <button
                      style={{ marginTop: "5px" }}
                      onClick={() =>
                        handleSaveComment(task._id, comments[task._id])
                      }
                    >
                      Save Comment
                    </button>

                    <div style={{ marginTop: "10px" }}>
                      <button
                        onClick={() =>
                          handleStatusUpdate(task._id, "pending", comments[task._id])
                        }
                      >
                        Pending
                      </button>

                      <button
                        onClick={() =>
                          handleStatusUpdate(task._id, "in-progress", comments[task._id])
                        }
                        style={{ marginLeft: "5px" }}
                      >
                        In Progress
                      </button>

                      <button
                        onClick={() =>
                          handleStatusUpdate(task._id, "completed", comments[task._id])
                        }
                        style={{ marginLeft: "5px" }}
                      >
                        Completed
                      </button>
                    </div>
                  </>
                )}

                {/* Admin Progress */}
                {role === "admin" && (
                  <div style={{ marginTop: "10px" }}>
                    <strong>Employee Progress:</strong>

                    {task.assignments.map((a) => (
                      <div key={a._id} style={{ marginTop: "5px" }}>
                        {a.user?.name} → {a.status}

                        {a.comments?.length > 0 && (
                          <div style={{ marginLeft: "15px", color: "#555" }}>
                            {a.comments.map((c) => (
                              <div key={c._id}>• {c.message}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Dashboard;