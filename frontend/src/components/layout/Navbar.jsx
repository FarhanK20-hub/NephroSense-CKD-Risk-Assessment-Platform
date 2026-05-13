import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, Menu } from 'lucide-react';
import { Button } from '../ui/Button';

export const Navbar = () => {
  const navigate = useNavigate();
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full h-[64px] bg-white/80 backdrop-blur-xl border-b border-[var(--border-default)] flex items-center justify-between px-4 sm:px-6 lg:px-8">
      {/* Left: Logo */}
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => navigate('/')}
      >
        <Activity className="w-6 h-6 text-[var(--brand-primary)]" strokeWidth={2.5} />
        <span className="font-sans font-semibold text-lg text-[var(--text-primary)]">NephroSense</span>
      </div>

      {/* Center: Desktop Nav */}
      <div className="hidden md:flex items-center gap-8">
        <NavAnchor to="/">Home</NavAnchor>
        <NavAnchor to="/assessment">Assessment</NavAnchor>
        <NavAnchor to="/bulk">Bulk Upload</NavAnchor>
      </div>

      {/* Right: CTA & Mobile Menu */}
      <div className="flex items-center gap-4">
        <Button 
          className="hidden md:inline-flex" 
          onClick={() => navigate('/assessment')}
          size="sm"
        >
          Start Assessment
        </Button>
        <button className="md:hidden text-[var(--text-primary)] p-2 z-[9999] relative">
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </nav>
  );
};

const NavAnchor = ({ to, children }) => (
  <NavLink 
    to={to} 
    className="relative text-sm transition-colors"
    style={({ isActive }) => ({
      color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
      fontWeight: isActive ? 600 : 400,
      borderBottom: isActive ? '2px solid var(--brand-primary)' : 'none',
      paddingBottom: '22px', // align with bottom of nav
      top: '11px'
    })}
  >
    {children}
  </NavLink>
);
