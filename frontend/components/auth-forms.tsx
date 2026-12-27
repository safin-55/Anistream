'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';

import {
  useForm,
  type UseFormRegisterReturn
} from 'react-hook-form';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  loginSchema,
  registerSchema
} from '@/lib/validation';

import { clientApi } from '@/lib/api';

function Message({ text }: { text?: string }) {
  return text ? (
    <p className="mt-1 text-xs text-red-300">
      {text}
    </p>
  ) : null;
}

function PasswordField({
  label,
  registration,
  error
}: {
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block text-sm">
      {label}

      <div className="relative mt-2">
        <input
          className="field w-full pr-12"
          type={visible ? 'text' : 'password'}
          {...registration}
        />

        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-[var(--lime)]"
          onClick={() => setVisible(!visible)}
          aria-label={
            visible ? 'Hide password' : 'Show password'
          }
        >
          {visible ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>

      <Message text={error} />
    </label>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  async function submit(
    values: z.infer<typeof loginSchema>
  ) {
    setServerError('');

    try {
      const response = await fetch('/api/session/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(values)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message;

        throw new Error(
          message || 'Email or password is incorrect'
        );
      }

      const next =
        new URLSearchParams(window.location.search).get(
          'next'
        ) || '/dashboard';

      router.push(next);
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Sign in failed'
      );
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(submit)}
      className="surface space-y-7 p-6"
    >
      <div>
        <p className="eyebrow">Welcome back</p>

        <h1 className="mt-2 text-3xl font-black">
          Sign in to AniStream
        </h1>

        <p className="muted mt-2 text-sm">
          Pick up your next episode where you left off.
        </p>
      </div>

      <label className="block text-sm">
        Email

        <input
          className="field mt-2 w-full"
          type="email"
          placeholder="you@example.com"
          {...form.register('email')}
        />

        <Message
          text={form.formState.errors.email?.message}
        />
      </label>

      <PasswordField
        label="Password"
        registration={form.register('password')}
        error={form.formState.errors.password?.message}
      />

      {serverError && (
        <p className="rounded-lg bg-red-950/40 p-3 text-sm text-red-200">
          {serverError}
        </p>
      )}

      <button
        className="lime-button w-full"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting
          ? 'Signing in…'
          : 'Sign in'}
      </button>

      <p className="text-center text-sm muted">
        New here?{' '}
        <Link
          href="/register"
          className="text-[var(--lime)]"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  async function submit(
    values: z.infer<typeof registerSchema>
  ) {
    setServerError('');

    try {
      await clientApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username: values.username,
          email: values.email,
          password: values.password
        })
      });

      router.push('/login?registered=1');
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Registration failed'
      );
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(submit)}
      className="surface space-y-7 p-6"
    >
      <div>
        <p className="eyebrow">Start watching</p>

        <h1 className="mt-2 text-3xl font-black">
          Create your account
        </h1>
      </div>

      <label className="block text-sm">
        Username

        <input
          className="field mt-2 w-full"
          {...form.register('username')}
        />

        <Message
          text={form.formState.errors.username?.message}
        />
      </label>

      <label className="block text-sm">
        Email

        <input
          className="field mt-2 w-full"
          type="email"
          {...form.register('email')}
        />

        <Message
          text={form.formState.errors.email?.message}
        />
      </label>

      <PasswordField
        label="Password"
        registration={form.register('password')}
        error={form.formState.errors.password?.message}
      />

      <PasswordField
        label="Confirm password"
        registration={form.register('confirmPassword')}
        error={
          form.formState.errors.confirmPassword?.message
        }
      />

      {serverError && (
        <p className="rounded-lg bg-red-950/40 p-3 text-sm text-red-200">
          {serverError}
        </p>
      )}

      <button
        className="lime-button w-full"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting
          ? 'Creating…'
          : 'Create account'}
      </button>

      <p className="text-center text-sm muted">
        Already registered?{' '}
        <Link
          href="/login"
          className="text-[var(--lime)]"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}