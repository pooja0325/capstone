import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MedicineForm from '../components/MedicineForm.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AddMedicine() {
  const { token } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      await api('/medicines', { method: 'POST', token, body: data });
      toast(data.repeatDays > 1 ? `Added for ${data.repeatDays} days` : 'Medicine added');
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1>Add Medicine</h1>
      <MedicineForm onSubmit={handleSubmit} submitting={submitting} />
    </>
  );
}
