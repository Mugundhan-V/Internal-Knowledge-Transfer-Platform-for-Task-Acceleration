import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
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
  TextField,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// ── Icons ──────────────────────────────────────────────────────────────────
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LoginIcon from "@mui/icons-material/Login";
import DashboardIcon from "@mui/icons-material/Dashboard";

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

// ── Main ───────────────────────────────────────────────────────────────────
function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "error" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("userId", data.user.id);

      setSnack({ open: true, msg: "Login successful! Redirecting…", severity: "success" });

      setTimeout(() => {
        if (data.user.role === "admin") navigate("/admin-dashboard");
        else navigate("/employee-dashboard");
      }, 1000);
    } catch (error) {
      setSnack({
        open: true,
        msg: error.response?.data?.message || "Login failed. Please check your credentials.",
        severity: "error",
      });
    } finally {
      setLoading(false);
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
          position: "relative",
          overflow: "hidden",
          px: 2,
        }}
      >
        {/* Subtle background pattern */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, #D0DAF0 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            opacity: 0.5,
            pointerEvents: "none",
          }}
        />

        {/* Soft color wash */}
        <Box
          sx={{
            position: "absolute",
            top: "-10%", left: "50%",
            transform: "translateX(-50%)",
            width: 600, height: 400,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, #D6E4FF55 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <Fade in timeout={500}>
          <Box sx={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 1 }}>

            {/* ── Logo ── */}
            <Stack alignItems="center" mb={4}>
              <Box
                sx={{
                  width: 52, height: 52,
                  borderRadius: 2.5,
                  bgcolor: "#3B6FE0",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 4px 16px rgba(59,111,224,0.3)",
                  mb: 1.5,
                }}
              >
                <DashboardIcon sx={{ fontSize: 26, color: "#fff" }} />
              </Box>
              <Typography
                sx={{ fontSize: 22, fontWeight: 700, color: "#1A2233", letterSpacing: "-0.4px", lineHeight: 1 }}
              >
                Smart<span style={{ color: "#3B6FE0" }}>KT</span>
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#8A96AE", mt: 0.6, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                Knowledge Transfer Platform
              </Typography>
            </Stack>

            {/* ── Card ── */}
            <Paper
              elevation={0}
              sx={{
                border: "1px solid #E3E8F0",
                borderRadius: 3,
                overflow: "hidden",
                bgcolor: "#FFFFFF",
                boxShadow: "0 4px 24px rgba(59,111,224,0.08)",
              }}
            >
              {/* Top accent bar */}
              <Box sx={{ height: 3, bgcolor: "#3B6FE0" }} />

              <Box sx={{ p: { xs: 3, sm: 3.5 } }}>
                <Typography sx={{ fontWeight: 700, fontSize: 19, color: "#1A2233", mb: 0.4 }}>
                  Welcome back
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#8A96AE", mb: 3 }}>
                  Sign in to access your dashboard
                </Typography>

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={2.2}>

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
                            <EmailOutlinedIcon sx={{ fontSize: 17, color: "#B0BAD0" }} />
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
                            <LockOutlinedIcon sx={{ fontSize: 17, color: "#B0BAD0" }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              size="small"
                              onClick={() => setShowPassword((s) => !s)}
                              sx={{ color: "#B0BAD0", "&:hover": { color: "#3B6FE0" } }}
                            >
                              {showPassword
                                ? <VisibilityOff sx={{ fontSize: 17 }} />
                                : <Visibility sx={{ fontSize: 17 }} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />

                    {/* Submit */}
                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      startIcon={
                        loading
                          ? <CircularProgress size={15} color="inherit" />
                          : <LoginIcon />
                      }
                      sx={{
                        mt: 0.5,
                        py: 1.3,
                        fontSize: 14,
                        fontWeight: 700,
                        bgcolor: "#3B6FE0",
                        color: "#fff",
                        boxShadow: "0 2px 10px rgba(59,111,224,0.3)",
                        "&:hover": {
                          bgcolor: "#2B5FD0",
                          boxShadow: "0 4px 16px rgba(59,111,224,0.4)",
                        },
                        "&:disabled": { opacity: 0.55 },
                        transition: "all 0.2s ease",
                      }}
                    >
                      {loading ? "Signing in…" : "Sign In"}
                    </Button>

                  </Stack>
                </Box>

                {/* Footer */}
                <Typography
                  sx={{ mt: 3, textAlign: "center", fontSize: 12, color: "#C8D0E0" }}
                >
                  © SmartKT · Internal use only
                </Typography>
              </Box>
            </Paper>

          </Box>
        </Fade>
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3500}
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

export default Login;