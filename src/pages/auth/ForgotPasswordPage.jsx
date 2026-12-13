import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';

const schema = z.object({
  email: z.string().email('Adresse e-mail invalide'),
});

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = (values) => {
    setSentTo(values.email);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la connexion
        </Link>
        <Logo size="sm" />
      </div>

      <div className="surface-card p-6 sm:p-7">
        {sentTo ? (
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Lien de réinitialisation simulé</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              En production, un lien de récupération serait envoyé à{' '}
              <span className="font-medium text-[var(--text-primary)]">{sentTo}</span>.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full">
              Retour à la connexion
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Mot de passe oublié</h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Entrez votre adresse e-mail pour recevoir les instructions de récupération.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="label-text">Adresse e-mail</label>
                <input
                  type="email"
                  placeholder="vous@exemple.com"
                  className="input-field"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                <Mail className="h-4 w-4" />
                Envoyer le lien
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
