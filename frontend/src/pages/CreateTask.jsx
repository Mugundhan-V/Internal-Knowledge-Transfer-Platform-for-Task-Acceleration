import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Fade,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Alert,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// ── Icons ──────────────────────────────────────────────────────────────────
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import TitleIcon from "@mui/icons-material/Title";
import GroupIcon from "@mui/icons-material/Group";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LinkIcon from "@mui/icons-material/Link";
import AddTaskIcon from "@mui/icons-material/AddTask";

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
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            backgroundColor: "#FFFFFF",
            "& fieldset": { borderColor: "#D8DDE8" },
            "&:hover fieldset": { borderColor: "#AFC8F5" },
            "&.Mui-focused fieldset": { borderColor: "#3B6FE0" },
          },
          "& .MuiInputLabel-root.Mui-focused": { color: "#3B6FE0" },
          "& .MuiInputLabel-root": { color: "#8A96AE" },
          "& .MuiInputBase-input": { color: "#1A2233" },
          "& .MuiInputBase-input::placeholder": { color: "#B0BAD0" },
        },
      },
    },
  },
});

// ── Helpers ────────────────────────────────────────────────────────────────
const AVATAR_PALETTE = ["#3B6FE0", "#2DAA71", "#E08C2A", "#9B5DE5", "#E05252", "#0AADCC"];
const avatarColor = (i) => AVATAR_PALETTE[i % AVATAR_PALETTE.length];
function initials(name = "") {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

// ── Section Card ───────────────────────────────────────────────────────────
function SectionCard({ icon, title, accent = "#3B6FE0", children }) {
  return (
    <Paper
      elevation={0}
      sx={{ border: "1px solid #E3E8F0", borderRadius: 3, overflow: "hidden" }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: 2.5, py: 1.6,
          borderBottom: "1px solid #EEF1F7",
          bgcolor: "#FAFBFD",
        }}
      >
        <Box
          sx={{
            p: 0.8, borderRadius: 1.5,
            bgcolor: `${accent}18`, color: accent,
            display: "flex",
          }}
        >
          {icon}
        </Box>
        <Typography sx={{ fontWeight: 600, fontSize: 14, color: "#1A2233" }}>
          {title}
        </Typography>
      </Stack>
      <Box sx={{ p: 2.5 }}>{children}</Box>
    </Paper>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
function CreateTask() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [employees, setEmployees] = useState([]);
  const [assignedTo, setAssignedTo] = useState([]);
  const [ktVideos, setKtVideos] = useState([{ title: "", url: "" }]);
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  useEffect(() => { fetchEmployees(); }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users/employees", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(res.data.users);
    } catch (e) { console.error(e); }
  };

  const handleEmployeeSelect = (id) => {
    setAssignedTo((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const addVideoField = () => setKtVideos([...ktVideos, { title: "", url: "" }]);

  const removeVideo = (index) => {
    if (ktVideos.length === 1) return;
    setKtVideos(ktVideos.filter((_, i) => i !== index));
  };

  const handleVideoChange = (index, field, value) => {
    const updated = [...ktVideos];
    updated[index][field] = value;
    setKtVideos(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(
        "http://localhost:5000/api/tasks/create",
        { title, description, assignedTo, ktVideos },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSnack({ open: true, msg: "Task created successfully!", severity: "success" });
      setTimeout(() => navigate("/admin-dashboard"), 1500);
    } catch (error) {
      console.error(error);
      setSnack({ open: true, msg: "Error creating task.", severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <Box sx={{ minHeight: "100vh", bgcolor: "#F4F6FA", py: 5, px: { xs: 2, sm: 4, md: 6 } }}>
        <Fade in timeout={400}>
          <Box sx={{ maxWidth: 680, mx: "auto" }}>

            {/* ── Header ── */}
            <Stack direction="row" alignItems="center" spacing={2} mb={4}>
              <Tooltip title="Back to Dashboard">
                <IconButton
                  onClick={() => navigate("/admin-dashboard")}
                  sx={{
                    color: "#6B7A99",
                    border: "1px solid #E3E8F0",
                    bgcolor: "#FFFFFF",
                    "&:hover": { color: "#3B6FE0", bgcolor: "#EBF1FF", borderColor: "#AFC8F5" },
                  }}
                >
                  <ArrowBackIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Box>
                <Typography variant="h5" sx={{ color: "#1A2233", lineHeight: 1.1, fontSize: 20 }}>
                  Create Task
                </Typography>
                <Typography sx={{ color: "#8A96AE", fontSize: 13, mt: 0.3 }}>
                  Fill in the details, assign employees, and attach KT resources
                </Typography>
              </Box>
            </Stack>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2.5}>

                {/* ── Task Details ── */}
                <SectionCard
                  icon={<TitleIcon sx={{ fontSize: 16 }} />}
                  title="Task Details"
                  accent="#3B6FE0"
                >
                  <Stack spacing={2}>
                    <TextField
                      fullWidth
                      label="Task Title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <TitleIcon sx={{ fontSize: 16, color: "#B0BAD0" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      fullWidth
                      label="Description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                      multiline
                      rows={4}
                      placeholder="Describe the task objectives and expectations…"
                    />
                  </Stack>
                </SectionCard>

                {/* ── Assign Employees ── */}
                <SectionCard
                  icon={<GroupIcon sx={{ fontSize: 16 }} />}
                  title="Assign Employees"
                  accent="#2DAA71"
                >
                  {employees.length === 0 ? (
                    <Typography sx={{ color: "#8A96AE", fontSize: 13 }}>
                      No employees found.
                    </Typography>
                  ) : (
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(185px, 1fr))",
                        gap: 1.2,
                      }}
                    >
                      {employees.map((emp, idx) => {
                        const selected = assignedTo.includes(emp._id);
                        const color = avatarColor(idx);
                        return (
                          <Box
                            key={emp._id}
                            onClick={() => handleEmployeeSelect(emp._id)}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.2,
                              p: 1.2,
                              borderRadius: 2,
                              border: "1.5px solid",
                              borderColor: selected ? color : "#E3E8F0",
                              bgcolor: selected ? `${color}10` : "#FAFBFD",
                              cursor: "pointer",
                              transition: "all 0.15s ease",
                              "&:hover": {
                                borderColor: color,
                                bgcolor: `${color}08`,
                              },
                            }}
                          >
                            {/* Checkbox dot */}
                            <Box
                              sx={{
                                width: 16, height: 16,
                                borderRadius: "50%",
                                border: "2px solid",
                                borderColor: selected ? color : "#C8D0E0",
                                bgcolor: selected ? color : "transparent",
                                flexShrink: 0,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                transition: "all 0.15s",
                              }}
                            >
                              {selected && (
                                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#fff" }} />
                              )}
                            </Box>
                            <Avatar
                              sx={{
                                width: 26, height: 26, fontSize: 10.5, fontWeight: 700,
                                bgcolor: color, flexShrink: 0,
                              }}
                            >
                              {initials(emp.name)}
                            </Avatar>
                            <Typography
                              sx={{
                                fontSize: 13,
                                fontWeight: selected ? 600 : 400,
                                color: selected ? "#1A2233" : "#6B7A99",
                                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                              }}
                            >
                              {emp.name}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  )}

                  {/* Selected chips */}
                  {assignedTo.length > 0 && (
                    <>
                      <Divider sx={{ borderColor: "#EEF1F7", my: 1.8 }} />
                      <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
                        <Typography sx={{ fontSize: 11, color: "#8A96AE", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          {assignedTo.length} assigned:
                        </Typography>
                        {employees
                          .filter((e) => assignedTo.includes(e._id))
                          .map((e, idx) => {
                            const c = avatarColor(idx);
                            return (
                              <Chip
                                key={e._id}
                                label={e.name}
                                size="small"
                                onDelete={() => handleEmployeeSelect(e._id)}
                                sx={{
                                  bgcolor: `${c}12`,
                                  color: c,
                                  border: `1px solid ${c}40`,
                                  fontWeight: 600, fontSize: 11,
                                  "& .MuiChip-deleteIcon": { color: c, "&:hover": { color: c, opacity: 0.7 } },
                                }}
                              />
                            );
                          })}
                      </Stack>
                    </>
                  )}
                </SectionCard>

                {/* ── KT Videos ── */}
                <SectionCard
                  icon={<VideoLibraryIcon sx={{ fontSize: 16 }} />}
                  title="KT Videos"
                  accent="#9B5DE5"
                >
                  <Stack spacing={1.5}>
                    {ktVideos.map((video, index) => (
                      <Fade in key={index} timeout={300}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            border: "1px solid #E3E8F0",
                            borderRadius: 2.5,
                            bgcolor: "#FAFBFD",
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                            <VideoLibraryIcon sx={{ fontSize: 14, color: "#9B5DE5" }} />
                            <Typography sx={{ fontSize: 12, color: "#8A96AE", fontWeight: 600 }}>
                              Video {index + 1}
                            </Typography>
                            <Box flexGrow={1} />
                            {ktVideos.length > 1 && (
                              <Tooltip title="Remove">
                                <IconButton
                                  size="small"
                                  onClick={() => removeVideo(index)}
                                  sx={{
                                    color: "#C8A8A8",
                                    "&:hover": { color: "#E05252", bgcolor: "#FDEAEA" },
                                  }}
                                >
                                  <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Stack>
                          <Stack spacing={1.2}>
                            <TextField
                              fullWidth size="small"
                              label="Video Title"
                              value={video.title}
                              placeholder="e.g. Onboarding Overview"
                              onChange={(e) => handleVideoChange(index, "title", e.target.value)}
                            />
                            <TextField
                              fullWidth size="small"
                              label="Video URL"
                              value={video.url}
                              placeholder="https://..."
                              onChange={(e) => handleVideoChange(index, "url", e.target.value)}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <LinkIcon sx={{ fontSize: 14, color: "#B0BAD0" }} />
                                  </InputAdornment>
                                ),
                              }}
                            />
                          </Stack>
                        </Paper>
                      </Fade>
                    ))}

                    <Button
                      variant="outlined"
                      startIcon={<AddCircleOutlineIcon />}
                      onClick={addVideoField}
                      sx={{
                        alignSelf: "flex-start",
                        borderColor: "#D8DDE8",
                        color: "#6B7A99",
                        "&:hover": {
                          borderColor: "#C4AAEE",
                          color: "#9B5DE5",
                          bgcolor: "#F3EDFF",
                        },
                      }}
                    >
                      Add Video
                    </Button>
                  </Stack>
                </SectionCard>

                {/* ── Actions ── */}
                <Stack direction="row" justifyContent="flex-end" spacing={1.5} pt={0.5}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/admin-dashboard")}
                    sx={{
                      borderColor: "#D8DDE8",
                      color: "#6B7A99",
                      px: 3,
                      "&:hover": { borderColor: "#B0BAD0", bgcolor: "#F4F6FA" },
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={submitting}
                    startIcon={
                      submitting
                        ? <CircularProgress size={14} color="inherit" />
                        : <AddTaskIcon />
                    }
                    sx={{
                      px: 4,
                      bgcolor: "#3B6FE0",
                      color: "#fff",
                      fontWeight: 700,
                      boxShadow: "0 2px 10px rgba(59,111,224,0.3)",
                      "&:hover": { bgcolor: "#2B5FD0", boxShadow: "0 4px 16px rgba(59,111,224,0.4)" },
                      "&:disabled": { opacity: 0.55 },
                    }}
                  >
                    {submitting ? "Creating…" : "Create Task"}
                  </Button>
                </Stack>

              </Stack>
            </Box>
          </Box>
        </Fade>
      </Box>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snack.severity}
          variant="filled"
          sx={{ borderRadius: 2, fontFamily: "'DM Sans', sans-serif" }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default CreateTask;