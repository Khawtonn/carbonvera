import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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
      setError(errorMessage)
    });
  }

  return (
    <main>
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
      {error && <p className="formError" role="alert">{error}</p>}
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </main>
  )
}

export default SignupPage
