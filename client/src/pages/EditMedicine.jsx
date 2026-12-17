import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MedicineForm from '../components/MedicineForm.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function EditMedicine() {
  const { id } = useParams();
  const { token } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [med, setMed] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api(`/medicines/${id}`, { token })
      .then(setMed)
      .catch((err) => {
        toast(err.message, 'error');
        navigate('/');
      });
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      await api(`/medicines/${id}`, { method: 'PUT', token, body: data });
      toast('Medicine updated');
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!med) return <p className="muted">Loading...</p>;
  return (
    <>
      <h1>Edit Medicine</h1>
      <MedicineForm initial={med} isEdit onSubmit={handleSubmit} submitting={submitting} />
    </>
  );
}
