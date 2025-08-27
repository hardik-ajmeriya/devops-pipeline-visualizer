import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { GitBranch } from 'lucide-react'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding/Info */}
      <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:px-8 lg:py-12 bg-primary">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-md text-center text-primary-foreground"
        >
          <div className="flex justify-center mb-8">
            <div className="h-16 w-16 rounded-2xl bg-primary-foreground/10 backdrop-blur-sm flex items-center justify-center">
              <GitBranch className="h-8 w-8" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold mb-4">
            DevOps Pipeline Visualizer
          </h1>
          
          <p className="text-lg text-primary-foreground/80 mb-8">
            Monitor, analyze, and optimize your CI/CD pipelines with AI-powered insights.
          </p>
          
          <div className="space-y-4 text-sm text-primary-foreground/70">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-success-400 rounded-full"></div>
              <span>Real-time pipeline monitoring</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-success-400 rounded-full"></div>
              <span>AI-powered optimization suggestions</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-success-400 rounded-full"></div>
              <span>Multi-platform integration</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-success-400 rounded-full"></div>
              <span>Comprehensive log analysis</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8 lg:hidden"
          >
            <Link to="/" className="flex items-center space-x-2">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
                <GitBranch className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">DevOps Visualizer</span>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-card border border-border rounded-lg shadow-lg p-8"
          >
            {children}
          </motion.div>
          
          {/* Footer links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 text-center text-sm text-muted-foreground"
          >
            <p>
              By signing in, you agree to our{' '}
              <a href="#" className="text-primary hover:underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-primary hover:underline">Privacy Policy</a>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
