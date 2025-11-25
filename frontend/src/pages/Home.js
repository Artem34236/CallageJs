import { Link } from 'react-router-dom';
import { GraduationCap, Users, BookOpen, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center space-y-8 mb-16">
          <div className="flex items-center space-x-3">
            <GraduationCap className="h-16 w-16 text-primary" />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight" data-testid="home-title">
              Добро пожаловать в <span className="text-primary">EduPortal</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Современная платформа для учебного заведения
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          <Card className="border-2 hover:border-primary transition-all duration-300 hover:shadow-xl" data-testid="student-card">
            <CardHeader>
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Для студентов</CardTitle>
              <CardDescription className="text-base">
                Просматривайте расписание, оценки и управляйте своим профилем
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/login/student">
                <Button className="w-full group" size="lg" data-testid="student-login-button">
                  Войти как студент
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-all duration-300 hover:shadow-xl" data-testid="teacher-card">
            <CardHeader>
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Для преподавателей</CardTitle>
              <CardDescription className="text-base">
                Управляйте студентами, выставляйте оценки и смотрите расписание
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/login/teacher">
                <Button className="w-full group" size="lg" data-testid="teacher-login-button">
                  Войти как преподаватель
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="text-center space-y-3 p-6 rounded-lg bg-card border">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">Расписание</h3>
            <p className="text-sm text-muted-foreground">
              Удобный просмотр занятий по дням недели
            </p>
          </div>

          <div className="text-center space-y-3 p-6 rounded-lg bg-card border">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">Оценки</h3>
            <p className="text-sm text-muted-foreground">
              Просмотр и управление успеваемостью
            </p>
          </div>

          <div className="text-center space-y-3 p-6 rounded-lg bg-card border">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">Профиль</h3>
            <p className="text-sm text-muted-foreground">
              Управление личной информацией
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Calendar = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
    <line x1="16" x2="16" y1="2" y2="6" />
    <line x1="8" x2="8" y1="2" y2="6" />
    <line x1="3" x2="21" y1="10" y2="10" />
  </svg>
);