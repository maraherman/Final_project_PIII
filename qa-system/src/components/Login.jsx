import { useState } from "react";
import { authApi } from "../api";

function roleFromAuthorities(authorities) {
  const list = Array.isArray(authorities) ? authorities : [];
  const values = list
    .map((a) => (typeof a === "string" ? a : a?.authority))
    .filter(Boolean);

  if (values.includes("ROLE_ADMIN")) return "admin";
  if (values.includes("ROLE_PROFESSOR")) return "professor";
  if (values.includes("ROLE_STUDENT")) return "student";
  return null;
}

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const result = await authApi.login({ email, password });
      console.log("result",result);
      // Spring backend: AuthResponse { token }
      const token = result?.token ?? null;
      if (!token) throw new Error("Login succeeded but token is missing");

      authApi.persistAccessToken(token);

      const me = await authApi.me();
      if (!me?.authenticated) throw new Error("Authentication failed");

      const role = roleFromAuthorities(me?.authorities) ?? "student";

      onLogin({
        email: me?.email ?? email,
        role,
        accessToken: token,
        user: me,
      });
    } catch (err) {
      setError(err?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-white px-4 py-12 sm:px-6 lg:px-8'>
      <div className='w-full max-w-md space-y-8 p-8 bg-white'>
        <div>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-500/50'>
            <span className='text-2xl font-bold text-white'>Q</span>
          </div>
          <h2 className='mt-8 text-center text-3xl font-extrabold tracking-tight text-gray-900'>
            Q&A System
          </h2>
          <p className='mt-2 text-center text-sm text-gray-600'>
            Please sign in to your account
          </p>
        </div>

        {error ? (
          <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
            {error}
          </div>
        ) : null}

        <form className='mt-8 space-y-6' onSubmit={handleSubmit}>
          <div className='space-y-4 rounded-md shadow-sm'>
            <div>
              <label
                htmlFor='email-address'
                className='block text-sm font-medium text-gray-700'
              >
                Email address
              </label>
              <input
                id='email-address'
                name='email'
                type='email'
                autoComplete='email'
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className='relative mt-1 block w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm'
                placeholder='admin@university.edu'
              />
            </div>
            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700'
              >
                Password
              </label>
              <input
                id='password'
                name='password'
                type='password'
                autoComplete='current-password'
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className='relative mt-1 block w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm'
                placeholder='••••••••'
              />
            </div>
          </div>

          <div className='flex items-center justify-between'>
            <div className='flex items-center'>
              <input
                id='remember-me'
                name='remember-me'
                type='checkbox'
                className='h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
              />
              <label
                htmlFor='remember-me'
                className='ml-2 block text-sm text-gray-900'
              >
                Remember me
              </label>
            </div>

            <div className='text-sm'>
              <a
                href='#'
                className='font-medium text-blue-600 hover:text-blue-500'
              >
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            <button
              type='submit'
              disabled={isLoading}
              className='group relative flex w-full justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed'
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
