import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Calendar, BookOpen, GraduationCap, Clock } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    schedulesToday: 0,
    totalGrades: 0,
    averageGrade: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [schedulesRes, gradesRes] = await Promise.all([
          axios.get(`${API}/schedule`),
          axios.get(`${API}/grades/student`)
        ]);

        const today = new Date().toLocaleDateString('ru-RU', { weekday: 'long' });
        const capitalizedToday = today.charAt(0).toUpperCase() + today.slice(1);
        const schedulesToday = schedulesRes.data.filter(s => s.day === capitalizedToday).length;
        
        const grades = gradesRes.data;
        const totalGrades = grades.length;
        const averageGrade = totalGrades > 0 
          ? (grades.reduce((sum, g) => sum + g.grade, 0) / totalGrades).toFixed(2)
          : 0;

        setStats({
          schedulesToday,
          totalGrades,
          averageGrade
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="space-y-2" data-testid="student-dashboard">
              <h1 className="text-3xl font-bold">Добро пожаловать, {user?.full_name?.split(' ')[0]}!</h1>
              <p className="text-muted-foreground">Группа: {user?.group}</p>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card data-testid="schedule-today-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Занятия сегодня
                    </CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="schedule-today-count">{stats.schedulesToday}</div>
                    <p className="text-xs text-muted-foreground">
                      запланировано на сегодня
                    </p>
                  </CardContent>
                </Card>

                <Card data-testid="total-grades-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Всего оценок
                    </CardTitle>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="total-grades-count">{stats.totalGrades}</div>
                    <p className="text-xs text-muted-foreground">
                      получено оценок
                    </p>
                  </CardContent>
                </Card>

                <Card data-testid="average-grade-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Средний балл
                    </CardTitle>
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="average-grade-value">{stats.averageGrade}</div>
                    <p className="text-xs text-muted-foreground">
                      из 5.00
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Быстрый доступ</CardTitle>
                <CardDescription>
                  Навигация по основным разделам
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <a href="/student/schedule" className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors" data-testid="quick-schedule-link">
                    <Calendar className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">Расписание</p>
                      <p className="text-sm text-muted-foreground">Просмотр занятий</p>
                    </div>
                  </a>
                  <a href="/student/grades" className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors" data-testid="quick-grades-link">
                    <BookOpen className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">Оценки</p>
                      <p className="text-sm text-muted-foreground">Успеваемость</p>
                    </div>
                  </a>
                  <a href="/student/profile" className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors" data-testid="quick-profile-link">
                    <Clock className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">Профиль</p>
                      <p className="text-sm text-muted-foreground">Настройки</p>
                    </div>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};