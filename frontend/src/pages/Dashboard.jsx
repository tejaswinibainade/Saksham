import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Dashboard() {
  const location = useLocation()
  const navigate = useNavigate()

  const user = location.state?.user

  const logout = async () => {
    await supabase.auth.signOut()
    navigate('/', { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-blue-700">
          Welcome to SAKSHAM
        </h1>

        <p className="mt-4 text-gray-600">
          Your phone authentication was successful.
        </p>

        <div className="mt-6 rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Phone number</p>
          <p className="font-medium">
            {user?.phone_number || 'Verified'}
          </p>

          <p className="mt-4 text-sm text-gray-500">Account role</p>
          <p className="font-medium">
            {user?.role || 'Not selected yet'}
          </p>
        </div>

        <button
          onClick={logout}
          className="mt-6 w-full rounded-lg bg-red-600 py-3 font-semibold text-white hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </main>
  )
}

export default Dashboard