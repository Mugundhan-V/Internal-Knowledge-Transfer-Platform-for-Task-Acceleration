import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Box,
  Button,
  CircularProgress,
  Fade,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Alert,
  Stack,
  Tooltip,
  TextField,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// ── Icons ──────────────────────────────────────────────────────────────────
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";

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
        },
      },
    },
  },
});

// ── Role config ────────────────────────────────────────────────────────────
const ROLES = [
  {
    value: "employee",
    label: "Employee",
    desc: "Can view and update assigned tasks",
    icon: <BadgeOutlinedIcon sx={{ fontSize: 18 }} />,
    color: "#1A5FC8",
    bg: "#EBF1FF",
    border: "#AFC8F5",
    btnColor: "#3B6FE0",
  },
  {
    value: "admin",
    label: "Admin",
    desc: "Full access — create, assign, manage tasks",
    icon: <AdminPanelSettingsIcon sx={{ fontSize: 18 }} />,
    color: "#7B3FC4",
    bg: "#F3EDFF",
    border: "#C4AAEE",
    btnColor: "#9B5DE5",
  },
];

// ── Main ───────────────────────────────────────────────────────────────────
function CreateUser() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  const selectedRole = ROLES.find((r) => r.value === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(
        "http://localhost:5000/api/users/create",
        { name, email, password, role },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSnack({ open: true, msg: "Employee created successfully!", severity: "success" });
      setTimeout(() => navigate("/admin-dashboard"), 1500);
    } catch (error) {
      console.error(error);
      setSnack({ open: true, msg: "Error creating employee.", severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#F4F6FA",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          py: 4,
        }}
      >
        <Fade in timeout={400}>
          <Box sx={{ width: "100%", maxWidth: 460 }}>

            {/* ── Back ── */}
            <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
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
              <Typography sx={{ color: "#8A96AE", fontSize: 13, fontWeight: 500 }}>
                Admin Dashboard
              </Typography>
            </Stack>

            {/* ── Card ── */}
            <Paper
              elevation={0}
              sx={{ border: "1px solid #E3E8F0", borderRadius: 3, overflow: "hidden" }}
            >
              {/* Header */}
              <Box
                sx={{
                  px: 3, pt: 3, pb: 2.5,
                  borderBottom: "1px solid #EEF1F7",
                  bgcolor: "#FAFBFD",
                  borderTop: `3px solid ${selectedRole?.btnColor || "#3B6FE0"}`,
                  transition: "border-color 0.2s",
                }}
              >
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Box
                    sx={{
                      p: 1.2, borderRadius: 2.5,
                      bgcolor: selectedRole?.bg || "#EBF1FF",
                      color: selectedRole?.color || "#1A5FC8",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s",
                    }}
                  >
                    <PersonAddAlt1Icon sx={{ fontSize: 20 }} />
                  </Box>
                  <Box>
                    <Typography variant="h5" sx={{ color: "#1A2233", lineHeight: 1.1, fontSize: 18 }}>
                      Create User
                    </Typography>
                    <Typography sx={{ color: "#8A96AE", fontSize: 12.5, mt: 0.3 }}>
                      Add a new employee or admin to the system
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              {/* Form Body */}
              <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
                <Stack spacing={2.2}>

                  {/* Full Name */}
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineIcon fontSize="small" sx={{ color: "#B0BAD0" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Email */}
                  <TextField
                    fullWidth
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon fontSize="small" sx={{ color: "#B0BAD0" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Password */}
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon fontSize="small" sx={{ color: "#B0BAD0" }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShowPassword(!showPassword)}
                            sx={{ color: "#B0BAD0", "&:hover": { color: "#3B6FE0" } }}
                          >
                            {showPassword
                              ? <VisibilityOff fontSize="small" />
                              : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Role Selector */}
                  <Box>
                    <Typography sx={{ fontSize: 11.5, color: "#8A96AE", fontWeight: 600, mb: 1, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                      Role
                    </Typography>
                    <Stack direction="row" spacing={1.5}>
                      {ROLES.map((r) => {
                        const active = role === r.value;
                        return (
                          <Box
                            key={r.value}
                            onClick={() => setRole(r.value)}
                            sx={{
                              flex: 1,
                              p: 1.8,
                              borderRadius: 2,
                              border: "1.5px solid",
                              borderColor: active ? r.border : "#E3E8F0",
                              bgcolor: active ? r.bg : "#FAFBFD",
                              cursor: "pointer",
                              transition: "all 0.15s ease",
                              "&:hover": { borderColor: r.border, bgcolor: r.bg },
                            }}
                          >
                            <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                              <Box sx={{ color: active ? r.color : "#B0BAD0", transition: "color 0.15s" }}>
                                {r.icon}
                              </Box>
                              <Typography
                                sx={{
                                  fontSize: 13, fontWeight: 600,
                                  color: active ? r.color : "#6B7A99",
                                  transition: "color 0.15s",
                                }}
                              >
                                {r.label}
                              </Typography>
                            </Stack>
                            <Typography sx={{ fontSize: 11.5, color: "#8A96AE", lineHeight: 1.4 }}>
                              {r.desc}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Stack>
                  </Box>

                  {/* Submit */}
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    disabled={submitting}
                    startIcon={
                      submitting
                        ? <CircularProgress size={14} color="inherit" />
                        : <PersonAddAlt1Icon />
                    }
                    sx={{
                      mt: 0.5,
                      py: 1.3,
                      fontSize: 14,
                      bgcolor: selectedRole?.btnColor || "#3B6FE0",
                      color: "#fff",
                      fontWeight: 700,
                      boxShadow: `0 2px 10px ${selectedRole?.btnColor}44`,
                      "&:hover": {
                        bgcolor: selectedRole?.btnColor || "#3B6FE0",
                        filter: "brightness(0.93)",
                        boxShadow: `0 4px 16px ${selectedRole?.btnColor}55`,
                      },
                      "&:disabled": { opacity: 0.55 },
                      transition: "all 0.2s ease",
                    }}
                  >
                    {submitting ? "Creating…" : `Create ${selectedRole?.label}`}
                  </Button>

                </Stack>
              </Box>
            </Paper>

          </Box>
        </Fade>
      </Box>

      {/* Snackbar */}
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

export default CreateUser;