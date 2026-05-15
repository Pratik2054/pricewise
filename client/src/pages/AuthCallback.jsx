import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUserFromToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const id    = searchParams.get('id');
    const name  = searchParams.get('name');
    const email = searchParams.get('email');
    const error = searchParams.get('auth_error');

    if (error) {
      navigate('/?auth_error=' + error, { replace: true });
      return;
    }

    if (token && id && name && email) {
      setUserFromToken(token, { id: Number(id), name, email });
      navigate('/', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-slate-500 text-sm">Signing you in…</p>
      </div>
    </div>
  );
}
