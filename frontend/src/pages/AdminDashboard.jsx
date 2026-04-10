import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllTasks } from "../services/taskService";
import axios from "axios";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Fade,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Alert,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// ── Icons ──────────────────────────────────────────────────────────────────
import DashboardIcon from "@mui/icons-material/Dashboard";
import AddTaskIcon from "@mui/icons-material/AddTask";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import LogoutIcon from "@mui/icons-material/Logout";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import AssignmentIcon from "@mui/icons-material/Assignment";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CommentIcon from "@mui/icons-material/Comment";

// ── Theme ──────────────────────────────────────────────────────────────────
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#3B6FE0" },
    secondary: { main: "#E05252" },
    warning: { main: "#E08C2A" },
    background: { default: "#F4F6FA", paper: "#FFFFFF" },
    text: { primary: "#1A2233", secondary: "#6B7A99" },
  },
  typography: {
    fontFamily: "'DM Sans', 'Georgia', sans-serif",
    h5: { fontWeight: 700, letterSpacing: "-0.3px" },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 99, height: 5, backgroundColor: "#E8EDF5" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: "none",
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        },
      },
    },
  },
});

// ── Helpers ────────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    color: "#B06B00",
    bg: "#FFF3E0",
    border: "#FFD08A",
    icon: <PendingActionsIcon sx={{ fontSize: 13 }} />,
    progress: 10,
  },
  "in-progress": {
    label: "In Progress",
    color: "#1A5FC8",
    bg: "#EBF1FF",
    border: "#AFC8F5",
    icon: <AutorenewIcon sx={{ fontSize: 13 }} />,
    progress: 55,
  },
  completed: {
    label: "Completed",
    color: "#1A7A4A",
    bg: "#E6F6EE",
    border: "#90D4AE",
    icon: <CheckCircleOutlineIcon sx={{ fontSize: 13 }} />,
    progress: 100,
  },
};

const AVATAR_PALETTE = ["#3B6FE0", "#2DAA71", "#E08C2A", "#9B5DE5", "#E05252", "#0AADCC"];
const avatarColor = (i) => AVATAR_PALETTE[i % AVATAR_PALETTE.length];
function initials(name = "") {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

// ── Delete Confirmation Dialog ─────────────────────────────────────────────
function DeleteDialog({ open, taskTitle, deleting, onCancel, onConfirm }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1.5, pt: 2.5, px: 3 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ p: 0.9, borderRadius: 2, bgcolor: "#FDEAEA", color: "#C0392B", display: "flex" }}>
            <WarningAmberIcon fontSize="small" />
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: 16, color: "#1A2233" }}>
            Delete Task
          </Typography>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 0.5, px: 3 }}>
        <Box sx={{ p: 1.5, mb: 2, borderRadius: 2, bgcolor: "#FFF5F5", border: "1px solid #F5C6C6" }}>
          <Typography sx={{ fontSize: 13, color: "#C0392B", fontWeight: 600 }}>
            ⚠ This action is permanent and cannot be undone.
          </Typography>
        </Box>
        <Typography sx={{ fontSize: 14, color: "#6B7A99", lineHeight: 1.7 }}>
          You are about to delete{" "}
          <Box component="span" sx={{ color: "#1A2233", fontWeight: 600 }}>
            "{taskTitle}"
          </Box>
          . All assigned employees, progress data, and KT videos will be permanently removed.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1.5 }}>
        <Button
          onClick={onCancel}
          disabled={deleting}
          fullWidth
          variant="outlined"
          sx={{ borderColor: "#D8DDE8", color: "#6B7A99", "&:hover": { bgcolor: "#F4F6FA", borderColor: "#B0BAD0" } }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={deleting}
          variant="contained"
          fullWidth
          startIcon={deleting ? <CircularProgress size={13} color="inherit" /> : <DeleteOutlineIcon fontSize="small" />}
          sx={{
            bgcolor: "#E05252", color: "#fff", fontWeight: 700,
            boxShadow: "0 2px 8px rgba(224,82,82,0.25)",
            "&:hover": { bgcolor: "#c94040" },
            "&:disabled": { opacity: 0.6 },
          }}
        >
          {deleting ? "Deleting…" : "Yes, Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, accent, bgAccent, delay = 0 }) {
  return (
    <Fade in timeout={600} style={{ transitionDelay: `${delay}ms` }}>
      <Paper
        elevation={0}
        sx={{
          flex: 1, minWidth: 130, p: 2.5,
          border: "1px solid #E3E8F0",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            width: 40, height: 40, borderRadius: 2.5,
            bgcolor: bgAccent, display: "flex",
            alignItems: "center", justifyContent: "center",
            color: accent, mb: 2,
          }}
        >
          {icon}
        </Box>
        <Typography sx={{ fontSize: 28, fontWeight: 700, color: "#1A2233", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
          {value ?? "—"}
        </Typography>
        <Typography sx={{ fontSize: 12, color: "#8A96AE", mt: 0.5, fontWeight: 500, letterSpacing: "0.03em" }}>
          {label}
        </Typography>
      </Paper>
    </Fade>
  );
}

// ── Task Card ──────────────────────────────────────────────────────────────
function TaskCard({ task, index, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);

  const total = task.assignments?.length || 0;
  const done = task.assignments?.filter((a) => a.status === "completed").length || 0;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <Fade in timeout={400} style={{ transitionDelay: `${index * 50}ms` }}>
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E3E8F0",
          borderRadius: 3,
          overflow: "hidden",
          transition: "border-color 0.15s, box-shadow 0.15s",
          "&:hover": {
            borderColor: "#B8C8E8",
            boxShadow: "0 3px 14px rgba(59,111,224,0.08)",
          },
        }}
      >
        {/* Header */}
        <Box sx={{ p: 2.5, bgcolor: "#FFFFFF" }}>
          <Stack direction="row" alignItems="flex-start" spacing={2}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: "#EBF1FF", color: "#3B6FE0", display: "flex", flexShrink: 0 }}>
              <AssignmentIcon fontSize="small" />
            </Box>

            <Box flex={1} minWidth={0}>
              <Typography variant="h6" sx={{ color: "#1A2233", fontSize: 14.5, mb: 0.4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {task.title}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#8A96AE", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.6 }}>
                {task.description}
              </Typography>
            </Box>

            <Stack direction="row" spacing={0.5} flexShrink={0}>
              <Tooltip title="Edit Task">
                <IconButton size="small" onClick={() => onEdit(task._id)}
                  sx={{ color: "#8A96AE", "&:hover": { color: "#3B6FE0", bgcolor: "#EBF1FF" } }}>
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete Task">
                <IconButton size="small" onClick={() => onDelete(task)}
                  sx={{ color: "#C8A8A8", "&:hover": { color: "#E05252", bgcolor: "#FDEAEA" } }}>
                  <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title={open ? "Collapse" : "View Progress"}>
                <IconButton size="small" onClick={() => setOpen(!open)}
                  sx={{ color: "#8A96AE", "&:hover": { color: "#3B6FE0", bgcolor: "#EBF1FF" } }}>
                  {open ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Avatars + progress */}
          <Stack direction="row" alignItems="center" spacing={1.5} mt={2} flexWrap="wrap">
            <Stack direction="row" spacing={-0.7}>
              {task.assignments?.slice(0, 4).map((a, i) => (
                <Tooltip key={a._id} title={a.user?.name || "Unknown"}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: 9.5, fontWeight: 700, bgcolor: avatarColor(i), border: "2px solid #fff" }}>
                    {initials(a.user?.name)}
                  </Avatar>
                </Tooltip>
              ))}
              {task.assignments?.length > 4 && (
                <Avatar sx={{ width: 24, height: 24, fontSize: 9.5, fontWeight: 600, bgcolor: "#E8EDF5", border: "2px solid #fff", color: "#6B7A99" }}>
                  +{task.assignments.length - 4}
                </Avatar>
              )}
            </Stack>
            <Box flex={1} minWidth={80}>
              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{ "& .MuiLinearProgress-bar": { bgcolor: pct === 100 ? "#2DAA71" : "#3B6FE0", borderRadius: 99 } }}
              />
            </Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: pct === 100 ? "#2DAA71" : "#3B6FE0", flexShrink: 0, minWidth: 34 }}>
              {pct}%
            </Typography>
          </Stack>
        </Box>

        {/* Expandable */}
        <Collapse in={open}>
          <Divider sx={{ borderColor: "#EEF1F7" }} />
          <Box sx={{ p: 2.5, bgcolor: "#F8FAFC" }}>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#8A96AE", letterSpacing: "0.08em", textTransform: "uppercase", mb: 1.5 }}>
              Employee Progress
            </Typography>
            <Stack spacing={1.5}>
              {task.assignments?.map((a, i) => {
                const cfg = STATUS_CONFIG[a.status] || STATUS_CONFIG["pending"];
                return (
                  <Box key={a._id}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar sx={{ width: 28, height: 28, fontSize: 11, fontWeight: 700, bgcolor: avatarColor(i) }}>
                        {initials(a.user?.name)}
                      </Avatar>
                      <Typography sx={{ fontSize: 13, color: "#1A2233", flex: 1, fontWeight: 500 }}>
                        {a.user?.name}
                      </Typography>
                      <Chip
                        icon={cfg.icon}
                        label={cfg.label}
                        size="small"
                        sx={{
                          bgcolor: cfg.bg,
                          color: cfg.color,
                          border: `1px solid ${cfg.border}`,
                          fontWeight: 600,
                          fontSize: 11,
                          height: 22,
                          "& .MuiChip-icon": { color: cfg.color },
                        }}
                      />
                    </Stack>
                    {a.comments?.length > 0 && (
                      <Box sx={{ ml: 5, mt: 0.8, pl: 1.5, borderLeft: "2px solid #E3E8F0" }}>
                        {a.comments.map((c) => (
                          <Stack key={c._id} direction="row" spacing={0.8} alignItems="flex-start" mb={0.4}>
                            <CommentIcon sx={{ fontSize: 11, color: "#A0AEC0", mt: 0.3, flexShrink: 0 }} />
                            <Typography sx={{ fontSize: 12, color: "#8A96AE" }}>{c.message}</Typography>
                          </Stack>
                        ))}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Collapse>
      </Paper>
    </Fade>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, task: null, deleting: false });
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/"); return; }
    Promise.all([fetchTasks(), fetchStats()]).finally(() => setLoading(false));
  }, []);

  const fetchTasks = async () => {
    try { const data = await getAllTasks(); setTasks(data.tasks); }
    catch (e) { console.error(e); }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/tasks/admin/stats", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setStats(data.stats);
    } catch (e) { console.error(e); }
  };

  const handleDeleteClick = (task) => setDeleteDialog({ open: true, task, deleting: false });
  const handleDeleteCancel = () => setDeleteDialog({ open: false, task: null, deleting: false });

  const handleDeleteConfirm = async () => {
    const taskId = deleteDialog.task?._id;
    if (!taskId) return;
    setDeleteDialog((d) => ({ ...d, deleting: true }));
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${taskId}`, { headers: { Authorization: `Bearer ${token}` } });
      setDeleteDialog({ open: false, task: null, deleting: false });
      setSnack({ open: true, msg: "Task deleted successfully.", severity: "success" });
      await Promise.all([fetchTasks(), fetchStats()]);
    } catch (error) {
      console.error("Error deleting task", error);
      setDeleteDialog((d) => ({ ...d, deleting: false }));
      setSnack({ open: true, msg: "Failed to delete task.", severity: "error" });
    }
  };

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  return (
    <ThemeProvider theme={theme}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <Box sx={{ minHeight: "100vh", bgcolor: "#F4F6FA" }}>

        {/* ── Navbar ── */}
        <Box
          component="nav"
          sx={{
            px: { xs: 2, md: 4 }, py: 1.5,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            bgcolor: "#FFFFFF",
            borderBottom: "1px solid #E3E8F0",
            position: "sticky", top: 0, zIndex: 100,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{ width: 32, height: 32, borderRadius: 2, bgcolor: "#3B6FE0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <DashboardIcon sx={{ fontSize: 17, color: "#fff" }} />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: 15.5, color: "#1A2233", letterSpacing: "-0.2px" }}>
              Smart<span style={{ color: "#3B6FE0" }}>KT</span>
            </Typography>
          </Stack>

          <Stack direction="row" spacing={0.5} alignItems="center">
            <Button
              size="small"
              startIcon={<DashboardIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/admin-dashboard")}
              sx={{ color: "#3B6FE0", bgcolor: "#EBF1FF", px: 1.5, fontSize: 13, "&:hover": { bgcolor: "#D8E6FF" } }}
            >
              Dashboard
            </Button>
            <Button
              size="small"
              startIcon={<AddTaskIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/create-task")}
              sx={{ color: "#6B7A99", fontSize: 13, px: 1.5, "&:hover": { bgcolor: "#F0F3FA", color: "#1A2233" } }}
            >
              Create Task
            </Button>
            <Button
              size="small"
              startIcon={<PersonAddAlt1Icon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/create-user")}
              sx={{ color: "#6B7A99", fontSize: 13, px: 1.5, "&:hover": { bgcolor: "#F0F3FA", color: "#1A2233" } }}
            >
              Add Employee
            </Button>
            <Tooltip title="Logout">
              <IconButton
                size="small"
                onClick={handleLogout}
                sx={{ color: "#E05252", ml: 0.5, "&:hover": { bgcolor: "#FDEAEA" } }}
              >
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* ── Content ── */}
        <Box sx={{ px: { xs: 2, md: 4 }, py: 4, maxWidth: 1080, mx: "auto" }}>

          {/* Page heading */}
          <Fade in timeout={350}>
            <Box mb={3.5}>
              <Typography variant="h5" sx={{ color: "#1A2233", mb: 0.4, fontSize: 20 }}>
                Admin Dashboard
              </Typography>
              <Typography sx={{ color: "#8A96AE", fontSize: 13.5 }}>
                Overview of all tasks and employee progress
              </Typography>
            </Box>
          </Fade>

          {loading ? (
            <Stack alignItems="center" py={8}>
              <CircularProgress sx={{ color: "#3B6FE0" }} size={32} />
            </Stack>
          ) : (
            <>
              {/* Stat Cards */}
              <Stack direction="row" spacing={2} flexWrap="wrap" mb={3.5} useFlexGap>
                <StatCard label="Total Tasks"  value={stats?.totalTasks}      icon={<AssignmentIcon fontSize="small" />}         accent="#3B6FE0" bgAccent="#EBF1FF" delay={0}   />
                <StatCard label="Pending"      value={stats?.pendingTasks}     icon={<PendingActionsIcon fontSize="small" />}      accent="#E08C2A" bgAccent="#FFF3E0" delay={60}  />
                <StatCard label="In Progress"  value={stats?.inProgressTasks}  icon={<AutorenewIcon fontSize="small" />}           accent="#9B5DE5" bgAccent="#F3EDFF" delay={120} />
                <StatCard label="Completed"    value={stats?.completedTasks}   icon={<CheckCircleOutlineIcon fontSize="small" />}  accent="#2DAA71" bgAccent="#E6F6EE" delay={180} />
              </Stack>

              {/* Task list header */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography sx={{ fontWeight: 600, color: "#1A2233", fontSize: 14.5 }}>
                    All Tasks
                  </Typography>
                  <Box sx={{ px: 1, py: 0.2, borderRadius: 10, bgcolor: "#E8EDF5" }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#6B7A99" }}>
                      {tasks.length}
                    </Typography>
                  </Box>
                </Stack>
              </Stack>

              {/* Task list */}
              {tasks.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{ border: "1px dashed #D0D8E8", p: 6, textAlign: "center", borderRadius: 3, bgcolor: "#FAFBFD" }}
                >
                  <AssignmentIcon sx={{ fontSize: 36, color: "#C8D0E0", mb: 1 }} />
                  <Typography sx={{ color: "#8A96AE", fontSize: 14 }}>
                    No tasks yet. Create your first task.
                  </Typography>
                </Paper>
              ) : (
                <Stack spacing={1.5}>
                  {tasks.map((task, i) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      index={i}
                      onEdit={(id) => navigate(`/edit-task/${id}`)}
                      onDelete={handleDeleteClick}
                    />
                  ))}
                </Stack>
              )}
            </>
          )}
        </Box>
      </Box>

      {/* Delete Dialog */}
      <DeleteDialog
        open={deleteDialog.open}
        taskTitle={deleteDialog.task?.title}
        deleting={deleteDialog.deleting}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: 2, fontFamily: "'DM Sans', sans-serif" }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default AdminDashboard;