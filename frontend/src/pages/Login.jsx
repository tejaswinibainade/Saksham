import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import api from '../services/api'

function Login() {
  const navigate = useNavigate()

  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const sendOtp = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!/^\+[1-9]\d{7,14}$/.test(phone.trim())) {
      setError('Enter a valid phone number with country code, e.g. +919876543210.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.trim(),
      })

      if (error) throw error

      setOtpSent(true)
      setMessage('OTP sent successfully. Check your phone.')
    } catch (err) {
      setError(err.message || 'Unable to send OTP.')
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit OTP.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phone.trim(),
        token: otp,
        type: 'sms',
      })

      if (error) throw error

      if (!data.session) {
        throw new Error('Login session could not be created.')
      }

      const response = await api.post('/auth/verify-token')

      setMessage('Login successful.')

      navigate('/dashboard', {
        replace: true,
        state: { user: response.data.user },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'OTP verification failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  const changePhone = () => {
    setOtpSent(false)
    setOtp('')
    setError('')
    setMessage('')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-700">
            SAKSHAM
          </h1>

          <p className="mt-2 text-gray-600">
            Labour Chowk Digital Matching Platform
          </p>
        </div>

        <h2 className="mb-2 text-xl font-semibold text-gray-800">
          {otpSent ? 'Verify your phone' : 'Login with phone'}
        </h2>

        <p className="mb-6 text-sm text-gray-500">
          {otpSent
            ? `Enter the OTP sent to ${phone}`
            : 'Enter your mobile number to receive a verification OTP.'}
        </p>

        {!otpSent ? (
          <form onSubmit={sendOtp}>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Mobile number
            </label>

            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+919876543210"
              className="mb-5 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp}>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              6-digit OTP
            </label>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, ''))
              }
              placeholder="Enter OTP"
              className="mb-5 w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-xl tracking-widest outline-none focus:border-blue-600"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <button
              type="button"
              onClick={changePhone}
              className="mt-4 w-full text-sm text-blue-700 hover:underline"
            >
              Change phone number
            </button>
          </form>
        )}

        {message && (
          <p className="mt-4 text-center text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-4 text-center text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </main>
  )
}

export default Login