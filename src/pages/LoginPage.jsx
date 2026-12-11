import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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
      setError("Wrong email or password.")
    });
  }

  return (
    <main>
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
      {error && <p className="formError" role="alert">{error}</p>}
      <p>New here? <Link to="/signup">Create an account</Link></p>
    </main>
  )
}

export default LoginPage
