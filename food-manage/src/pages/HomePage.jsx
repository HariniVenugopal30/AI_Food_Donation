import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import AnalyticsSection from '../components/AnalyticsSection'

function HomePage() {
  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center px-4">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            Fighting Hunger, One Meal at a Time
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Connect food donors with NGOs and volunteers to reduce food waste and feed those in need
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link 
              to="/register" 
              className="px-8 py-4 bg-green-600 text-white text-lg font-semibold rounded-lg shadow-lg hover:bg-green-700 transition-colors"
            >
              Donate Food
            </Link>
            <Link 
              to="/register" 
              className="px-8 py-4 bg-white text-green-600 text-lg font-semibold rounded-lg shadow-lg hover:bg-gray-50 border-2 border-green-600 transition-colors"
            >
              Join as NGO
            </Link>
          </div>
        </div>
      </div>
      <div className="bg-gray-50 px-4 py-10">
        <div className="max-w-6xl mx-auto">
          <AnalyticsSection />
        </div>
      </div>
    </MainLayout>
  )
}

export default HomePage
