import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // Suggested by Claude to show login errors on the page, not only in the console
  const navigate = useNavigate();
  
  function loginUser(e) {
    e.preventDefault();
    signInWithEmailAndPassword(auth, email, password)
    
    .then(() => {
      navigate("/")
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      console.error(errorCode, errorMessage); // (Claude Code, guided mode) logs the details, same as SignupPage (Day 14, slide 12)
      setError("Wrong email or password.")
    });
  }

  return (
    <main className="authPage">
      <h1>Log in</h1>
      <form>
        <label htmlFor="email">Email: </label>
        <input value={email}
          type="email" id="email" name="email" 
          onChange = {(e) => setEmail(e.target.value)}/>
        <label htmlFor="password">Password: </label>
        <input value={password}
          type="password" id="password" name="password" 
          onChange = {(e) => setPassword(e.target.value)}/>
        <button type="submit" onClick={loginUser}>
          Log in
        </button>
      </form>
      {/* Suggested by Claude to show the error on the page (Day 14 slide 12 says it "ideally should be shown to the user").
          role="alert" makes screen readers read it out; && is a short form of Day 08 slide 11's if/else. */}
      {error && <p className="formError" role="alert">{error}</p>}
      {/* Suggested by Claude so new users can find the Sign up page */}
      <p>New here? <Link to="/signup">Create an account</Link></p>
    </main>
  )
}

export default LoginPage
