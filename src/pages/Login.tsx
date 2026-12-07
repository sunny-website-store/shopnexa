import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { AuthForm, Field } from './AuthForm';

export function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    const { error: err } = await signIn(email.trim(), password);
    if (err) {
      setError(err);
      return;
    }
    navigate('/');
  };

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Sign in to your ShopNexa account"
      submitLabel="Sign In"
      onSubmit={handleSubmit}
      error={error}
      footer={
        <>
          New to ShopNexa?{' '}
          <Link to="/signup" className="text-amber-300 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Field
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="you@example.com"
        autoComplete="email"
      />
      <Field
        label="Password"
        type="password"
        value={password}
        onChange={setPassword}
        placeholder="Your password"
        autoComplete="current-password"
      />
    </AuthForm>
  );
}
