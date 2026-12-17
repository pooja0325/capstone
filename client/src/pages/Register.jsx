import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const strength = (pw) => {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
};

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const s = strength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 2) v.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = 'Enter a valid email';
    if (form.password.length < 6) v.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) v.confirm = 'Passwords do not match';
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      setLoading(true);
      await register(form.name.trim(), form.email, form.password);
      toast('Account created!');
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = 'text', placeholder = '') => (
    <label>{label}
      <input type={type} value={form[name]} placeholder={placeholder} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      {errors[name] && <span className="error">{errors[name]}</span>}
    </label>
  );

  return (
    <div className="auth-wrap">
      <form className="card form auth" onSubmit={handleSubmit} noValidate>
        <h2>Create account</h2>
        <p className="muted">Each user sees only their own medicines.</p>
        {field('name', 'Name', 'text', 'Your name')}
        {field('email', 'Email', 'email', 'you@example.com')}
        {field('password', 'Password', 'password')}
        {form.password && (
          <div className="strength"><div className={`bar s${s}`} style={{ width: `${(s / 4) * 100}%` }} /></div>
        )}
        {field('confirm', 'Confirm password', 'password')}
        <button className="btn" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
        <p className="muted center">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
