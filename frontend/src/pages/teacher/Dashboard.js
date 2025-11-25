import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Users, BookOpen, Calendar, GraduationCap } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const TeacherDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalGrades: 0,
    schedulesToday: 0,
    subjects: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [studentsRes, gradesRes, schedulesRes, subjectsRes] = await Promise.all([
          axios.get(`${API}/students`),
          axios.get(`${API}/grades/teacher`),
          axios.get(`${API}/schedule`),
          axios.get(`${API}/subjects/teacher`)
        ]);

        const today = new Date().toLocaleDateString('ru-RU', { weekday: 'long' });
        const capitalizedToday = today.charAt(0).toUpperCase() + today.slice(1);
        const schedulesToday = schedulesRes.data.filter(s => s.day === capitalizedToday).length;

        setStats({
          totalStudents: studentsRes.data.length,
          totalGrades: gradesRes.data.length,
          schedulesToday,
          subjects: subjectsRes.data.length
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
            <div className="space-y-2" data-testid="teacher-dashboard">
              <h1 className="text-3xl font-bold">Добро пожаловать, {user?.full_name?.split(' ')[0]}!</h1>
              <p className="text-muted-foreground">Кафедра: {user?.department}</p>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card data-testid="students-count-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Студентов
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="students-count">{stats.totalStudents}</div>
                    <p className="text-xs text-muted-foreground">
                      всего студентов
                    </p>
                  </CardContent>
                </Card>

                <Card data-testid="subjects-count-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Предметов
                    </CardTitle>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="subjects-count">{stats.subjects}</div>
                    <p className="text-xs text-muted-foreground">
                      преподаю
                    </p>
                  </CardContent>
                </Card>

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
                      на сегодня
                    </p>
                  </CardContent>
                </Card>

                <Card data-testid="grades-count-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Оценок
                    </CardTitle>
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="grades-count">{stats.totalGrades}</div>
                    <p className="text-xs text-muted-foreground">
                      выставлено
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
                  <a href="/teacher/schedule" className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors" data-testid="quick-schedule-link">
                    <Calendar className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">Расписание</p>
                      <p className="text-sm text-muted-foreground">Мои занятия</p>
                    </div>
                  </a>
                  <a href="/teacher/students" className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors" data-testid="quick-students-link">
                    <Users className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">Студенты</p>
                      <p className="text-sm text-muted-foreground">Список</p>
                    </div>
                  </a>
                  <a href="/teacher/grades" className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors" data-testid="quick-grades-link">
                    <BookOpen className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">Оценки</p>
                      <p className="text-sm text-muted-foreground">Управление</p>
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