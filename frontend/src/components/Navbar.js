import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Moon, Sun, User, LogOut, Home, Calendar, GraduationCap, BookOpen, Users } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    return user?.role === 'student' ? '/student/dashboard' : '/teacher/dashboard';
  };

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to={getDashboardLink()} className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
          <GraduationCap className="h-6 w-6" />
          <span className="font-bold text-lg">EduPortal</span>
        </Link>

        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-testid="theme-toggle-button"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild data-testid="user-menu-trigger">
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar>
                    <AvatarImage src={user.avatar} alt={user.full_name} />
                    <AvatarFallback>{getInitials(user.full_name)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.full_name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild data-testid="nav-dashboard-link">
                  <Link to={getDashboardLink()} className="cursor-pointer">
                    <Home className="mr-2 h-4 w-4" />
                    <span>Главная</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild data-testid="nav-schedule-link">
                  <Link to={`/${user.role}/schedule`} className="cursor-pointer">
                    <Calendar className="mr-2 h-4 w-4" />
                    <span>Расписание</span>
                  </Link>
                </DropdownMenuItem>
                {user.role === 'student' && (
                  <DropdownMenuItem asChild data-testid="nav-grades-link">
                    <Link to="/student/grades" className="cursor-pointer">
                      <BookOpen className="mr-2 h-4 w-4" />
                      <span>Оценки</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.role === 'teacher' && (
                  <>
                    <DropdownMenuItem asChild data-testid="nav-students-link">
                      <Link to="/teacher/students" className="cursor-pointer">
                        <Users className="mr-2 h-4 w-4" />
                        <span>Студенты</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild data-testid="nav-teacher-grades-link">
                      <Link to="/teacher/grades" className="cursor-pointer">
                        <BookOpen className="mr-2 h-4 w-4" />
                        <span>Оценки</span>
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem asChild data-testid="nav-profile-link">
                  <Link to={`/${user.role}/profile`} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Профиль</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer" data-testid="logout-button">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Выйти</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </nav>
  );
};