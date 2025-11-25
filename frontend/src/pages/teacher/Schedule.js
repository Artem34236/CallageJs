import { useEffect, useState } from 'react';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Clock, MapPin, Users } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

export const TeacherSchedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await axios.get(`${API}/schedule`);
      setSchedules(response.data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      toast.error('Ошибка загрузки расписания');
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesByDay = (day) => schedules.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div data-testid="teacher-schedule-page">
              <h1 className="text-3xl font-bold mb-2">Мое расписание</h1>
              <p className="text-muted-foreground">Занятия на неделю</p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Расписание занятий</CardTitle>
                <CardDescription>Все занятия по дням</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-7">
                      <TabsTrigger value="all" data-testid="tab-all">Все</TabsTrigger>
                      {DAYS.map((day) => (
                        <TabsTrigger key={day} value={day} data-testid={`tab-${day}`}>{day.slice(0, 2)}</TabsTrigger>
                      ))}
                    </TabsList>
                    <TabsContent value="all" className="space-y-6">
                      {DAYS.map((day) => {
                        const daySchedules = getSchedulesByDay(day);
                        if (daySchedules.length === 0) return null;
                        return (
                          <div key={day}>
                            <h3 className="text-lg font-semibold mb-3">{day}</h3>
                            <ScheduleTable schedules={daySchedules} />
                          </div>
                        );
                      })}
                    </TabsContent>
                    {DAYS.map((day) => (
                      <TabsContent key={day} value={day}>
                        <ScheduleTable schedules={getSchedulesByDay(day)} />
                      </TabsContent>
                    ))}
                  </Tabs>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

const ScheduleTable = ({ schedules }) => (
  <div className="rounded-md border" data-testid="schedule-table">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Время</TableHead>
          <TableHead>Предмет</TableHead>
          <TableHead>Группа</TableHead>
          <TableHead>Аудитория</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {schedules.map((schedule) => (
          <TableRow key={schedule.id} data-testid={`schedule-row-${schedule.id}`}>
            <TableCell className="font-medium">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{schedule.time}</span>
              </div>
            </TableCell>
            <TableCell data-testid={`schedule-subject-${schedule.id}`}>{schedule.subject}</TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{schedule.student_group}</span>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{schedule.room}</span>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);