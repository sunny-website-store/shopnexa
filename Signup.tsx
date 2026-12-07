import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { AuthForm, Field } from './AuthForm';

export function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const { error: err } = await signUp(email.trim(), password, fullName.trim());
    if (err) {
      setError(err);
      return;
    }
    navigate('/');
  };

  return (
    <AuthForm
      title="Create your account"
      subtitle="Join ShopNexa for a personalized shopping experience"
      submitLabel="Create Account"
      onSubmit={handleSubmit}
      error={error}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-amber-300 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Field
        label="Full Name"
        value={fullName}
        onChange={setFullName}
        placeholder="Jane Smith"
        autoComplete="name"
      />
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
        placeholder="At least 6 characters"
        autoComplete="new-password"
      />
    </AuthForm>
  );
}
