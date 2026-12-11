import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // Suggested by Claude to show sign-up errors on the page, not only in the console
  const navigate = useNavigate();

  function signUpUser(e) {
    e.preventDefault();
    createUserWithEmailAndPassword(auth, email, password)
    .then(() => {
      navigate("/login")
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      console.error(errorCode, errorMessage);
      setError(errorMessage) // Suggested by Claude: shows Firebase's message, e.g. "Password should be at least 6 characters"
    });
  }

  return (
    <main className="authPage">
      <h1>Sign up</h1>
      <form>
        <label htmlFor="email">Email: </label>
        <input value={email}
          type="email" id="email" name="email"
          onChange = {(e) => setEmail(e.target.value)}/>
        <label htmlFor="password">Password: </label>
        <input value={password}
          type="password" id="password" name="password"
          onChange = {(e) => setPassword(e.target.value)}/>
        <button type="submit" onClick={signUpUser}>
          Sign up
        </button>
      </form>
      {/* Suggested by Claude to show the error on the page (Day 14 slide 12 says it "ideally should be shown to the user").
          role="alert" makes screen readers read it out; && is a short form of Day 08 slide 11's if/else. */}
      {error && <p className="formError" role="alert">{error}</p>}
      {/* Suggested by Claude so users who already have an account can go back to Log in */}
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </main>
  )
}

export default SignupPage
