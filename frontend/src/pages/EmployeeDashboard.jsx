import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyTasks, updateTaskStatus } from "../services/taskService";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Fade,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// ── Icons ──────────────────────────────────────────────────────────────────
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AssignmentIcon from "@mui/icons-material/Assignment";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import CommentIcon from "@mui/icons-material/Comment";
import SendIcon from "@mui/icons-material/Send";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

// ── Theme ──────────────────────────────────────────────────────────────────
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#3B6FE0" },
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
        root: { backgroundImage: "none", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 99, height: 4, backgroundColor: "#E8EDF5" },
      },
    },
  },
});

// ── Status config ──────────────────────────────────────────────────────────
const STATUS = {
  pending: {
    label: "Pending",
    color: "#B06B00",
    bg: "#FFF3E0",
    border: "#FFD08A",
    barColor: "#E08C2A",
    icon: <PendingActionsIcon sx={{ fontSize: 13 }} />,
    progress: 10,
  },
  "in-progress": {
    label: "In Progress",
    color: "#1A5FC8",
    bg: "#EBF1FF",
    border: "#AFC8F5",
    barColor: "#3B6FE0",
    icon: <AutorenewIcon sx={{ fontSize: 13 }} />,
    progress: 55,
  },
  completed: {
    label: "Completed",
    color: "#1A7A4A",
    bg: "#E6F6EE",
    border: "#90D4AE",
    barColor: "#2DAA71",
    icon: <CheckCircleOutlineIcon sx={{ fontSize: 13 }} />,
    progress: 100,
  },
};

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, accent, bgAccent, delay = 0 }) {
  return (
    <Fade in timeout={600} style={{ transitionDelay: `${delay}ms` }}>
      <Paper
        elevation={0}
        sx={{ flex: 1, minWidth: 130, p: 2.5, border: "1px solid #E3E8F0", borderRadius: 3 }}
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
          {value}
        </Typography>
        <Typography sx={{ fontSize: 12, color: "#8A96AE", mt: 0.5, fontWeight: 500, letterSpacing: "0.03em" }}>
          {label}
        </Typography>
      </Paper>
    </Fade>
  );
}

// ── Task Card ──────────────────────────────────────────────────────────────
function TaskCard({ task, userId, comment, onCommentChange, onSaveComment, onStatusUpdate, index }) {
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);

  const assignment = task.assignments.find(
    (a) => a.user === userId || a.user?._id === userId
  );
  const currentStatus = assignment?.status || "pending";
  const cfg = STATUS[currentStatus] || STATUS.pending;

  const handleSave = async () => {
    setSaving(true);
    await onSaveComment(task._id, comment);
    setSaving(false);
  };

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
        {/* Top progress stripe */}
        <LinearProgress
          variant="determinate"
          value={cfg.progress}
          sx={{
            height: 3,
            bgcolor: "#EEF1F7",
            "& .MuiLinearProgress-bar": { bgcolor: cfg.barColor, borderRadius: 99 },
          }}
        />

        {/* Card Header */}
        <Box sx={{ p: 2.5, bgcolor: "#FFFFFF" }}>
          <Stack direction="row" alignItems="flex-start" spacing={2}>
            <Box
              sx={{
                p: 1, borderRadius: 2,
                bgcolor: cfg.bg, color: cfg.color,
                display: "flex", flexShrink: 0,
              }}
            >
              <AssignmentIcon fontSize="small" />
            </Box>

            <Box flex={1} minWidth={0}>
              <Stack direction="row" alignItems="center" spacing={1.5} mb={0.4} flexWrap="wrap">
                <Typography
                  sx={{
                    fontWeight: 600, fontSize: 14.5, color: "#1A2233",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}
                >
                  {task.title}
                </Typography>
                <Chip
                  icon={cfg.icon}
                  label={cfg.label}
                  size="small"
                  sx={{
                    bgcolor: cfg.bg,
                    color: cfg.color,
                    border: `1px solid ${cfg.border}`,
                    fontWeight: 600, fontSize: 11, height: 22,
                    "& .MuiChip-icon": { color: cfg.color },
                  }}
                />
              </Stack>
              <Typography
                sx={{
                  fontSize: 13, color: "#8A96AE", lineHeight: 1.6,
                  display: "-webkit-box", WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical", overflow: "hidden",
                }}
              >
                {task.description}
              </Typography>
            </Box>

            <Tooltip title={expanded ? "Collapse" : "Expand"}>
              <IconButton
                size="small"
                onClick={() => setExpanded(!expanded)}
                sx={{ color: "#8A96AE", flexShrink: 0, "&:hover": { color: "#3B6FE0", bgcolor: "#EBF1FF" } }}
              >
                {expanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
              </IconButton>
            </Tooltip>
          </Stack>

          {/* Status toggle buttons */}
          <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
            {Object.entries(STATUS).map(([key, s]) => (
              <Button
                key={key}
                size="small"
                variant={currentStatus === key ? "contained" : "outlined"}
                startIcon={s.icon}
                onClick={() => onStatusUpdate(task._id, key)}
                sx={{
                  fontSize: 11.5, px: 1.5, height: 28,
                  ...(currentStatus === key
                    ? {
                        bgcolor: s.barColor,
                        color: "#fff",
                        boxShadow: "none",
                        "&:hover": { bgcolor: s.barColor, filter: "brightness(0.95)" },
                      }
                    : {
                        borderColor: "#D8DDE8",
                        color: "#8A96AE",
                        "&:hover": { borderColor: s.border, color: s.color, bgcolor: s.bg },
                      }
                  ),
                }}
              >
                {s.label}
              </Button>
            ))}
          </Stack>
        </Box>

        {/* Expandable Section */}
        <Collapse in={expanded}>
          <Divider sx={{ borderColor: "#EEF1F7" }} />
          <Box sx={{ p: 2.5, bgcolor: "#F8FAFC" }}>
            <Stack spacing={2.5}>

              {/* KT Videos */}
              {task.ktVideos?.length > 0 && (
                <Box>
                  <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                    <VideoLibraryIcon sx={{ fontSize: 14, color: "#9B5DE5" }} />
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#8A96AE", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      KT Resources
                    </Typography>
                  </Stack>
                  <Stack spacing={1}>
                    {task.ktVideos.map((v, i) => (
                      <Stack
                        key={i}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{
                          px: 1.5, py: 1,
                          borderRadius: 2,
                          border: "1px solid #E3E8F0",
                          bgcolor: "#FFFFFF",
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#9B5DE5", flexShrink: 0 }} />
                          <Typography sx={{ fontSize: 13, color: "#1A2233", fontWeight: 500 }}>
                            {v.title || "Untitled Video"}
                          </Typography>
                        </Stack>
                        {v.url && (
                          <Tooltip title="Open video">
                            <IconButton
                              size="small"
                              component="a"
                              href={v.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ color: "#9B5DE5", "&:hover": { bgcolor: "#F3EDFF" } }}
                            >
                              <OpenInNewIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Past Comments */}
              {assignment?.comments?.length > 0 && (
                <Box>
                  <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                    <CommentIcon sx={{ fontSize: 14, color: "#3B6FE0" }} />
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#8A96AE", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Comments
                    </Typography>
                  </Stack>
                  <Stack spacing={1}>
                    {assignment.comments.map((c) => (
                      <Stack
                        key={c._id}
                        direction="row"
                        spacing={1.2}
                        alignItems="flex-start"
                        sx={{
                          px: 1.5, py: 1,
                          borderRadius: 2,
                          bgcolor: "#FFFFFF",
                          border: "1px solid #E3E8F0",
                          borderLeft: "3px solid #AFC8F5",
                        }}
                      >
                        <CommentIcon sx={{ fontSize: 13, color: "#AFC8F5", mt: 0.2, flexShrink: 0 }} />
                        <Typography sx={{ fontSize: 13, color: "#6B7A99", lineHeight: 1.5 }}>
                          {c.message}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Add Comment */}
              <Box>
                <Stack direction="row" alignItems="center" spacing={1} mb={1.2}>
                  <CommentIcon sx={{ fontSize: 14, color: "#8A96AE" }} />
                  <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#8A96AE", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Add Comment
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1.5} alignItems="flex-end">
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Share an update or note…"
                    value={comment || ""}
                    onChange={(e) => onCommentChange(task._id, e.target.value)}
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "#FFFFFF",
                        fontSize: 13,
                        "& fieldset": { borderColor: "#D8DDE8" },
                        "&:hover fieldset": { borderColor: "#AFC8F5" },
                        "&.Mui-focused fieldset": { borderColor: "#3B6FE0" },
                      },
                    }}
                  />
                  <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={saving || !comment?.trim()}
                    startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <SendIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      bgcolor: "#3B6FE0",
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: 12,
                      px: 2, py: 1.1,
                      flexShrink: 0,
                      alignSelf: "stretch",
                      boxShadow: "0 2px 8px rgba(59,111,224,0.25)",
                      "&:hover": { bgcolor: "#2B5FD0" },
                      "&:disabled": { opacity: 0.5 },
                    }}
                  >
                    {saving ? "Saving…" : "Post"}
                  </Button>
                </Stack>
              </Box>

            </Stack>
          </Box>
        </Collapse>
      </Paper>
    </Fade>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!token) { navigate("/"); return; }
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await getMyTasks();
      const taskList = data.tasks;
      setTasks(taskList);

      let pending = 0, inProgress = 0, completed = 0;
      taskList.forEach((task) => {
        const a = task.assignments.find((a) => a.user === userId || a.user?._id === userId);
        if (!a) return;
        if (a.status === "pending") pending++;
        if (a.status === "in-progress") inProgress++;
        if (a.status === "completed") completed++;
      });
      setStats({ total: taskList.length, pending, inProgress, completed });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleStatusUpdate = async (taskId, status) => {
    try { await updateTaskStatus(taskId, status); fetchTasks(); }
    catch (e) { console.error(e); }
  };

  const handleSaveComment = async (taskId, comment) => {
    if (!comment?.trim()) return;
    try {
      await updateTaskStatus(taskId, null, comment);
      setComments((c) => ({ ...c, [taskId]: "" }));
      fetchTasks();
    } catch (e) { console.error(e); }
  };

  const handleCommentChange = (taskId, value) => {
    setComments((c) => ({ ...c, [taskId]: value }));
  };

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const completionPct = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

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

          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                px: 1.5, py: 0.5,
                borderRadius: 2,
                border: "1px solid #D0DCF5",
                bgcolor: "#EBF1FF",
              }}
            >
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#3B6FE0" }}>
                {completionPct}% complete
              </Typography>
            </Box>
            <Tooltip title="Logout">
              <IconButton
                size="small"
                onClick={handleLogout}
                sx={{ color: "#E05252", "&:hover": { bgcolor: "#FDEAEA" } }}
              >
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* ── Content ── */}
        <Box sx={{ px: { xs: 2, md: 4 }, py: 4, maxWidth: 900, mx: "auto" }}>

          {/* Page title */}
          <Fade in timeout={350}>
            <Box mb={3.5}>
              <Typography variant="h5" sx={{ color: "#1A2233", mb: 0.4, fontSize: 20 }}>
                My Tasks
              </Typography>
              <Typography sx={{ color: "#8A96AE", fontSize: 13.5 }}>
                Track your assignments, update status, and post comments
              </Typography>
            </Box>
          </Fade>

          {loading ? (
            <Stack alignItems="center" py={8}>
              <CircularProgress sx={{ color: "#3B6FE0" }} size={32} />
            </Stack>
          ) : (
            <>
              {/* Stats */}
              <Stack direction="row" spacing={2} flexWrap="wrap" mb={3.5} useFlexGap>
                <StatCard label="Total Tasks" value={stats.total}     icon={<AssignmentIcon fontSize="small" />}        accent="#3B6FE0" bgAccent="#EBF1FF" delay={0}   />
                <StatCard label="Pending"     value={stats.pending}   icon={<PendingActionsIcon fontSize="small" />}    accent="#E08C2A" bgAccent="#FFF3E0" delay={60}  />
                <StatCard label="In Progress" value={stats.inProgress} icon={<AutorenewIcon fontSize="small" />}        accent="#9B5DE5" bgAccent="#F3EDFF" delay={120} />
                <StatCard label="Completed"   value={stats.completed} icon={<CheckCircleOutlineIcon fontSize="small" />} accent="#2DAA71" bgAccent="#E6F6EE" delay={180} />
              </Stack>

              {/* Task list header */}
              <Stack direction="row" alignItems="center" mb={2}>
                <Typography sx={{ fontWeight: 600, color: "#1A2233", fontSize: 14.5 }}>
                  Assigned to me
                </Typography>
                <Box sx={{ ml: 1.5, px: 1, py: 0.2, borderRadius: 10, bgcolor: "#E8EDF5" }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#6B7A99" }}>
                    {tasks.length}
                  </Typography>
                </Box>
              </Stack>

              {/* Task list */}
              {tasks.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{ border: "1px dashed #D0D8E8", p: 6, textAlign: "center", borderRadius: 3, bgcolor: "#FAFBFD" }}
                >
                  <AssignmentIcon sx={{ fontSize: 36, color: "#C8D0E0", mb: 1 }} />
                  <Typography sx={{ color: "#8A96AE", fontSize: 14 }}>
                    No tasks assigned to you yet.
                  </Typography>
                </Paper>
              ) : (
                <Stack spacing={1.5}>
                  {tasks.map((task, i) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      userId={userId}
                      index={i}
                      comment={comments[task._id]}
                      onCommentChange={handleCommentChange}
                      onSaveComment={handleSaveComment}
                      onStatusUpdate={handleStatusUpdate}
                    />
                  ))}
                </Stack>
              )}
            </>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default EmployeeDashboard;