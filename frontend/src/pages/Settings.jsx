import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  User,
  Mail,
  Lock,
  Bell,
  Shield,
  Palette,
  Globe,
  Save,
  Eye,
  EyeOff,
  Camera,
  Github,
  GitBranch,
  Key,
  Trash2,
  Plus,
  Edit3,
  Check,
  X
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Input'

export default function Settings() {
  const { user, updateProfile, changePassword } = useAuth()
  const { theme, setTheme } = useTheme()
  const [selectedTab, setSelectedTab] = useState('profile')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [integrations, setIntegrations] = useState([
    {
      id: 1,
      name: 'GitHub',
      type: 'github',
      connected: true,
      lastSync: '2024-01-15T10:30:00Z',
      repositories: 12
    },
    {
      id: 2,
      name: 'GitLab',
      type: 'gitlab',
      connected: false,
      lastSync: null,
      repositories: 0
    },
    {
      id: 3,
      name: 'Jenkins',
      type: 'jenkins',
      connected: true,
      lastSync: '2024-01-15T09:15:00Z',
      jobs: 8
    }
  ])

  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      bio: user?.bio || '',
      location: user?.location || '',
      website: user?.website || ''
    }
  })

  const passwordForm = useForm()
  const notificationForm = useForm({
    defaultValues: {
      emailNotifications: true,
      pushNotifications: false,
      weeklyDigest: true,
      securityAlerts: true
    }
  })

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || ''
      })
    }
  }, [user, profileForm])

  const onProfileSubmit = async (data) => {
    try {
      await updateProfile(data)
      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error('Failed to update profile')
    }
  }

  const onPasswordSubmit = async (data) => {
    try {
      await changePassword(data.currentPassword, data.newPassword)
      toast.success('Password changed successfully!')
      passwordForm.reset()
    } catch (error) {
      toast.error('Failed to change password')
    }
  }

  const onNotificationSubmit = async (data) => {
    try {
      // API call to update notification preferences
      toast.success('Notification preferences updated!')
    } catch (error) {
      toast.error('Failed to update preferences')
    }
  }

  const handleIntegrationToggle = async (integrationId, connected) => {
    try {
      setIntegrations(prev => 
        prev.map(integration => 
          integration.id === integrationId 
            ? { ...integration, connected: !connected }
            : integration
        )
      )
      toast.success(connected ? 'Integration disconnected' : 'Integration connected')
    } catch (error) {
      toast.error('Failed to update integration')
    }
  }

  const handleDeleteAccount = async () => {
    const confirmed = prompt('Type "DELETE" to confirm account deletion:')
    if (confirmed !== 'DELETE') return

    try {
      // API call to delete account
      toast.success('Account deletion initiated')
    } catch (error) {
      toast.error('Failed to delete account')
    }
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'integrations', label: 'Integrations', icon: GitBranch },
    { id: 'appearance', label: 'Appearance', icon: Palette }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <Card className="p-4 lg:col-span-1">
          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    selectedTab === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </Card>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          {selectedTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Profile Information</h2>
                
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-20 h-20 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold">
                        {user?.name?.charAt(0) || 'U'}
                      </div>
                      <button
                        type="button"
                        className="absolute bottom-0 right-0 w-6 h-6 bg-background border border-border rounded-full flex items-center justify-center hover:bg-accent"
                      >
                        <Camera className="h-3 w-3" />
                      </button>
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">{user?.name}</h3>
                      <p className="text-sm text-muted-foreground">Upload a new photo</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        {...profileForm.register('name', { required: 'Name is required' })}
                        className="mt-1"
                      />
                      {profileForm.formState.errors.name && (
                        <p className="text-error-600 text-sm mt-1">
                          {profileForm.formState.errors.name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        {...profileForm.register('email', { required: 'Email is required' })}
                        className="mt-1"
                      />
                      {profileForm.formState.errors.email && (
                        <p className="text-error-600 text-sm mt-1">
                          {profileForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <textarea
                      id="bio"
                      rows={3}
                      {...profileForm.register('bio')}
                      className="mt-1 w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                      placeholder="Tell us about yourself..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        {...profileForm.register('location')}
                        className="mt-1"
                        placeholder="City, Country"
                      />
                    </div>

                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        {...profileForm.register('website')}
                        className="mt-1"
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full md:w-auto">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </form>
              </Card>
            </motion.div>
          )}

          {selectedTab === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Change Password */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Change Password</h2>
                
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <div className="relative mt-1">
                      <Input
                        id="currentPassword"
                        type={showCurrentPassword ? 'text' : 'password'}
                        {...passwordForm.register('currentPassword', { required: 'Current password is required' })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="newPassword">New Password</Label>
                    <div className="relative mt-1">
                      <Input
                        id="newPassword"
                        type={showNewPassword ? 'text' : 'password'}
                        {...passwordForm.register('newPassword', { 
                          required: 'New password is required',
                          minLength: { value: 6, message: 'Password must be at least 6 characters' }
                        })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      {...passwordForm.register('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: value => value === passwordForm.watch('newPassword') || 'Passwords do not match'
                      })}
                      className="mt-1"
                    />
                  </div>

                  <Button type="submit">
                    <Lock className="h-4 w-4 mr-2" />
                    Update Password
                  </Button>
                </form>
              </Card>

              {/* API Keys */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">API Keys</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <h3 className="font-medium text-foreground">Personal Access Token</h3>
                      <p className="text-sm text-muted-foreground">Last used 2 days ago</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Edit3 className="h-4 w-4 mr-2" />
                      Regenerate
                    </Button>
                  </div>
                  
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Token
                  </Button>
                </div>
              </Card>

              {/* Danger Zone */}
              <Card className="p-6 border-error-200">
                <h2 className="text-xl font-semibold text-error-600 mb-6">Danger Zone</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-error-200 rounded-lg">
                    <div>
                      <h3 className="font-medium text-foreground">Delete Account</h3>
                      <p className="text-sm text-muted-foreground">
                        Permanently delete your account and all associated data
                      </p>
                    </div>
                    <Button variant="destructive" onClick={handleDeleteAccount}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Account
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {selectedTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Notification Preferences</h2>
                
                <form onSubmit={notificationForm.handleSubmit(onNotificationSubmit)} className="space-y-6">
                  <div className="space-y-4">
                    {[
                      {
                        id: 'emailNotifications',
                        label: 'Email Notifications',
                        description: 'Receive notifications about pipeline runs and failures'
                      },
                      {
                        id: 'pushNotifications',
                        label: 'Push Notifications',
                        description: 'Browser notifications for real-time updates'
                      },
                      {
                        id: 'weeklyDigest',
                        label: 'Weekly Digest',
                        description: 'Summary of your pipeline activity every week'
                      },
                      {
                        id: 'securityAlerts',
                        label: 'Security Alerts',
                        description: 'Important security notifications and updates'
                      }
                    ].map((notification) => (
                      <div key={notification.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div>
                          <h3 className="font-medium text-foreground">{notification.label}</h3>
                          <p className="text-sm text-muted-foreground">{notification.description}</p>
                        </div>
                        <input
                          type="checkbox"
                          {...notificationForm.register(notification.id)}
                          className="h-4 w-4 text-primary focus:ring-primary border-input rounded"
                        />
                      </div>
                    ))}
                  </div>

                  <Button type="submit">
                    <Save className="h-4 w-4 mr-2" />
                    Save Preferences
                  </Button>
                </form>
              </Card>
            </motion.div>
          )}

          {selectedTab === 'integrations' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Integrations</h2>
                
                <div className="space-y-4">
                  {integrations.map((integration) => (
                    <div key={integration.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                          {integration.type === 'github' && <Github className="h-5 w-5" />}
                          {integration.type === 'gitlab' && <GitBranch className="h-5 w-5" />}
                          {integration.type === 'jenkins' && <GitBranch className="h-5 w-5" />}
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground">{integration.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {integration.connected 
                              ? `Last synced ${new Date(integration.lastSync).toLocaleDateString()}`
                              : 'Not connected'
                            }
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {integration.connected ? (
                          <>
                            <div className="flex items-center gap-1 text-success-600">
                              <Check className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleIntegrationToggle(integration.id, integration.connected)}
                            >
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleIntegrationToggle(integration.id, integration.connected)}
                          >
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {selectedTab === 'appearance' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Appearance</h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-foreground mb-3">Theme</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { id: 'light', label: 'Light', preview: 'bg-white border-2' },
                        { id: 'dark', label: 'Dark', preview: 'bg-slate-900 border-2' },
                        { id: 'system', label: 'System', preview: 'bg-gradient-to-br from-white to-slate-900 border-2' }
                      ].map((themeOption) => (
                        <button
                          key={themeOption.id}
                          onClick={() => setTheme(themeOption.id)}
                          className={`p-3 rounded-lg border-2 transition-colors ${
                            theme === themeOption.id
                              ? 'border-primary'
                              : 'border-border hover:border-accent'
                          }`}
                        >
                          <div className={`w-full h-16 rounded ${themeOption.preview} mb-2`}></div>
                          <span className="text-sm font-medium">{themeOption.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-foreground mb-3">Language</h3>
                    <select className="px-3 py-2 border border-input rounded-md bg-background text-foreground">
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
