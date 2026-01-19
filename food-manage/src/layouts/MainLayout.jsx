import Navbar from '../components/Navbar'

function MainLayout({ children }) {
  return (
    <div className="w-full">
      <Navbar />
      <main className="pt-16">
        {children}
      </main>
    </div>
  )
}

export default MainLayout
