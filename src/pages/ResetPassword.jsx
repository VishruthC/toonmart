import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { getAuth, verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import app from "../firebase"; // Ensure this path matches your file structure

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const auth = getAuth(app);
  const oobCode = searchParams.get("oobCode");

  // State
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState(""); // Added for safety
  const [status, setStatus] = useState("verifying"); // 'verifying', 'input', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState("");

  // Styles (ToonMart Theme)
  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#f0f8ff", // AliceBlue background
      fontFamily: "'Fredoka One', 'Verdana', sans-serif", // Suggesting a round font
    },
    card: {
      backgroundColor: "#ffffff",
      width: "100%",
      maxWidth: "420px",
      padding: "2.5rem",
      borderRadius: "20px",
      border: "3px solid #000", // Thick cartoon border
      boxShadow: "8px 8px 0px #000", // Hard 'pop' shadow
      textAlign: "center",
    },
    title: {
      color: "#ff6b6b", // Toon Red/Coral
      fontSize: "2rem",
      marginBottom: "0.5rem",
      textTransform: "uppercase",
      letterSpacing: "1px",
      fontWeight: "900",
    },
    subtitle: {
      color: "#555",
      fontSize: "0.95rem",
      marginBottom: "2rem",
      fontWeight: "bold",
    },
    input: {
      width: "100%",
      padding: "12px",
      marginBottom: "15px",
      borderRadius: "12px",
      border: "2px solid #000",
      fontSize: "1rem",
      outline: "none",
      transition: "all 0.2s",
    },
    button: {
      width: "100%",
      padding: "15px",
      backgroundColor: "#4ecdc4", // Toon Teal
      color: "#000",
      fontWeight: "bold",
      fontSize: "1.1rem",
      border: "2px solid #000",
      borderRadius: "12px",
      cursor: "pointer",
      boxShadow: "4px 4px 0px #000", // Button pop shadow
      marginTop: "10px",
      transition: "transform 0.1s",
    },
    errorBox: {
      backgroundColor: "#ffe5e5",
      border: "2px solid #ff0000",
      color: "#d8000c",
      padding: "10px",
      borderRadius: "10px",
      marginBottom: "15px",
      fontWeight: "bold",
    },
    link: {
      display: "block",
      marginTop: "20px",
      color: "#000",
      textDecoration: "underline",
      fontWeight: "bold",
    }
  };

  // 1. Verify Link on Load
  useEffect(() => {
    if (!oobCode) {
      setStatus("error");
      setErrorMessage("Invalid link. Please request a new password reset.");
      return;
    }

    verifyPasswordResetCode(auth, oobCode)
      .then((userEmail) => {
        setEmail(userEmail);
        setStatus("input");
      })
      .catch((error) => {
        setStatus("error");
        setErrorMessage("This link has expired or is invalid.");
      });
  }, [auth, oobCode]);

  // 2. Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match!");
      return;
    }
    
    if (newPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    setStatus("loading");

    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setStatus("success");
      // Optional: Auto-redirect
      setTimeout(() => navigate("/login"), 3000);
    } catch (error) {
      setStatus("input");
      setErrorMessage(error.message);
    }
  };

  // --- RENDER STATES ---

  if (status === "verifying") {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{...styles.title, color: '#333'}}>Loading...</h2>
          <p>Checking your magic link 🪄</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{...styles.title, color: '#ff4757'}}>Oops! 🛑</h2>
          <p style={styles.subtitle}>{errorMessage}</p>
          <Link to="/login" style={styles.button}>Back to ToonMart</Link>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{...styles.title, color: '#2ed573'}}>Success! 🎉</h2>
          <p style={styles.subtitle}>Your password has been updated.</p>
          <p style={{marginBottom: '20px'}}>Redirecting you to login...</p>
          <Link to="/login" style={styles.button}>Login Now</Link>
        </div>
      </div>
    );
  }

  // Input State (Default)
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>ToonMart</h1>
        <p style={styles.subtitle}>Reset password for: <br/><strong>{email}</strong></p>

        {errorMessage && (
          <div style={styles.errorBox}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button 
            type="submit" 
            style={styles.button}
            disabled={status === "loading"}
            onMouseDown={(e) => e.target.style.transform = "translate(2px, 2px)"} // Click effect
            onMouseUp={(e) => e.target.style.transform = "translate(0, 0)"}
          >
            {status === "loading" ? "Updating..." : "Reset Password 🚀"}
          </button>
        </form>
        
        <Link to="/login" style={styles.link}>Cancel</Link>
      </div>
    </div>
  );
};

export default ResetPassword;