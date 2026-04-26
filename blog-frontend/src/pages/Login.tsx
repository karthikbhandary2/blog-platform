import { useAuth } from '../auth';

export default function Login() {
  const { login } = useAuth();

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h1>Blog Platform</h1>
      <p>Development Mode - Click to access admin panel</p>
      <button onClick={login} style={{ padding: '15px 30px', fontSize: '16px' }}>
        Sign In (Dev Mode)
      </button>
    </div>
  );
}
