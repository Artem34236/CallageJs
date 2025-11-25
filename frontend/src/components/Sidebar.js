import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { Home, Calendar, BookOpen, Users, User } from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const studentLinks = [
    { to: '/student/dashboard', icon: Home, label: 'Главная', testId: 'sidebar-dashboard' },
    { to: '/student/schedule', icon: Calendar, label: 'Расписание', testId: 'sidebar-schedule' },
    { to: '/student/grades', icon: BookOpen, label: 'Оценки', testId: 'sidebar-grades' },
    { to: '/student/profile', icon: User, label: 'Профиль', testId: 'sidebar-profile' },
  ];

  const teacherLinks = [
    { to: '/teacher/dashboard', icon: Home, label: 'Главная', testId: 'sidebar-dashboard' },
    { to: '/teacher/schedule', icon: Calendar, label: 'Расписание', testId: 'sidebar-schedule' },
    { to: '/teacher/students', icon: Users, label: 'Студенты', testId: 'sidebar-students' },
    { to: '/teacher/grades', icon: BookOpen, label: 'Оценки', testId: 'sidebar-grades' },
    { to: '/teacher/profile', icon: User, label: 'Профиль', testId: 'sidebar-profile' },
  ];

  const links = user?.role === 'student' ? studentLinks : teacherLinks;

  return (
    <aside className="hidden md:flex w-64 border-r bg-muted/40 flex-col">
      <div className="flex-1 overflow-auto py-6">
        <nav className="space-y-2 px-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            
            return (
              <Link
                key={link.to}
                to={link.to}
                data-testid={link.testId}
                className={cn(
                  'flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};