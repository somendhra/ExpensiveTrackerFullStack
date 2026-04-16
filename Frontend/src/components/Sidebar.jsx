import { NavLink } from 'react-router-dom'
import { 
  Home, 
  CreditCard, 
  Tag, 
  Wallet, 
  Target, 
  BarChart3,
  Repeat,
  User,
  Menu,
  X,
  Shield,
  Crown
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const userNavigation = [
  { name: 'Dashboard', href: '/app/dashboard', icon: Home },
  { name: 'Transactions', href: '/app/transactions', icon: CreditCard },
  { name: 'Recurring', href: '/app/recurring-transactions', icon: Repeat },
  { name: 'Categories', href: '/app/categories', icon: Tag },
  { name: 'Accounts', href: '/app/accounts', icon: Wallet },
  { name: 'Budgets', href: '/app/budgets', icon: Target },
  { name: 'Reports', href: '/app/reports', icon: BarChart3 },
  { name: 'Profile', href: '/app/profile', icon: User },
]

const adminNavigation = [
  { name: 'Admin Dashboard', href: '/app/admin', icon: Shield },
]

const ownerNavigation = [
  { name: 'Owner Dashboard', href: '/app/owner', icon: Crown },
]

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const { user } = useAuth()
  
  const isOwner = user?.role === 'ROLE_OWNER'
  const isAdmin = user?.role === 'ROLE_ADMIN'
  const isGroupMember = user?.isGroupMember
  
  // Build navigation based on role
  let navigation = [...userNavigation]
  
  // Remove budgets and recurring transactions for group members only (admins and owners can see all)
  if (isGroupMember && !isAdmin && !isOwner) {
    navigation = navigation.filter(item => item.name !== 'Budgets' && item.name !== 'Recurring')
  }
  
  if (isOwner) {
    navigation = [...ownerNavigation, ...navigation]
  } else if (isAdmin) {
    navigation = [...adminNavigation, ...navigation]
  }

  return (
    <>
      {/* Mobile menu button */}
      <div className="sidebar-mobile-button">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="mobile-menu-btn"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`modern-sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">
              <CreditCard size={24} />
            </div>
            <h1 className="sidebar-title">Expense Tracker</h1>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                    }
                  >
                    <Icon size={20} className="sidebar-icon" />
                    {item.name}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <style>{`
        .sidebar-mobile-button {
          display: block;
          position: fixed;
          top: 1rem;
          left: 1rem;
          z-index: 50;
        }

        @media (min-width: 1024px) {
          .sidebar-mobile-button {
            display: none;
          }
        }

        .mobile-menu-btn {
          padding: 0.75rem;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.3);
          cursor: pointer;
          transition: all 0.3s ease;
          color: #667eea;
        }

        .mobile-menu-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 25px rgba(0, 0, 0, 0.2);
        }

        .sidebar-overlay {
          display: block;
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          z-index: 40;
          animation: fadeIn 0.3s ease;
        }

        @media (min-width: 1024px) {
          .sidebar-overlay {
            display: none;
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modern-sidebar {
          position: fixed;
          inset-y: 0;
          left: 0;
          z-index: 50;
          width: 16rem;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          box-shadow: 4px 0 30px rgba(0, 0, 0, 0.1);
          border-right: 1px solid rgba(255, 255, 255, 0.3);
          transform: translateX(-100%);
          transition: transform 0.3s ease-in-out;
        }

        .sidebar-open {
          transform: translateX(0);
        }

        @media (min-width: 1024px) {
          .modern-sidebar {
            position: static;
            transform: translateX(0);
          }
        }

        .sidebar-header {
          height: 4rem;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 1rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          position: relative;
          overflow: hidden;
        }

        .sidebar-header::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
          animation: rotate 20s linear infinite;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          position: relative;
          z-index: 1;
        }

        .sidebar-logo-icon {
          width: 2.5rem;
          height: 2.5rem;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          animation: iconBounce 2s ease-in-out infinite;
        }

        @keyframes iconBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        .sidebar-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: white;
          letter-spacing: -0.5px;
        }

        .sidebar-nav {
          margin-top: 2rem;
          padding: 0 1rem;
        }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          padding: 0.875rem 1rem;
          font-size: 0.9rem;
          font-weight: 600;
          border-radius: 12px;
          transition: all 0.3s ease;
          color: #1f2937;
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }

        .sidebar-link::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 4px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          transform: translateX(-100%);
          transition: transform 0.3s ease;
        }

        .sidebar-link:hover {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
          color: #667eea;
          transform: translateX(5px);
        }

        .sidebar-link:hover::before {
          transform: translateX(0);
        }

        .sidebar-link-active {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
          color: #667eea;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.2);
        }

        .sidebar-link-active::before {
          transform: translateX(0);
        }

        .sidebar-icon {
          margin-right: 0.75rem;
          transition: transform 0.3s ease;
        }

        .sidebar-link:hover .sidebar-icon {
          transform: scale(1.1) rotate(5deg);
        }
      `}</style>
    </>
  )
}

export default Sidebar



