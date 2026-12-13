import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowLeft, LogIn } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const loginSchema = z.object({
  email: z.string().email('Adresse e-mail invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

export function LoginPage() {
  const navigate = useNavigate();
  const { login, enterDemo } = useAuth();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'jean.kouassi@2m-finance.app',
      password: 'password123',
    },
  });

  const onSubmit = async (values) => {
    setAuthError('');
    try {
      await login(values);
      showToast('Connexion réussie', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Impossible de se connecter');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Link>
        <Logo size="sm" />
      </div>

      <div className="surface-card p-6 sm:p-7">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Bon retour</h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Connectez-vous pour accéder à votre tableau de bord 2M.
        </p>

        {authError && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label-text">Adresse e-mail</label>
            <input
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.com"
              className="input-field"
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Mot de passe</label>
              <Link to="/forgot-password" className="text-xs font-medium text-[var(--brand-blue)] hover:underline">
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-field pr-11"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            <LogIn className="h-4 w-4" />
            Se connecter
          </button>

          <button
            type="button"
            onClick={() => {
              enterDemo();
              showToast('Espace démo ouvert', 'success');
              navigate('/dashboard', { replace: true });
            }}
            className="btn-secondary w-full"
          >
            Continuer avec le compte démo
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-[var(--brand-blue)] hover:underline">
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}
