import { useEffect, useState } from 'react';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Input } from '../../components/ui/input';
import { Calendar, Clock, MapPin, User, Search } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DAYS = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота'
];

export const StudentSchedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState('all');

  useEffect(() => {
    fetchSchedules();
  }, []);

  useEffect(() => {
    filterSchedules();
  }, [searchQuery, selectedDay, schedules]);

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

  const filterSchedules = () => {
    let filtered = schedules;

    if (selectedDay !== 'all') {
      filtered = filtered.filter(s => s.day === selectedDay);
    }

    if (searchQuery) {
      filtered = filtered.filter(s => 
        s.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.teacher_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.room.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredSchedules(filtered);
  };

  const getSchedulesByDay = (day) => {
    return filteredSchedules
      .filter(s => s.day === day)
      .sort((a, b) => a.time.localeCompare(b.time));
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div data-testid="student-schedule-page">
              <h1 className="text-3xl font-bold mb-2">Расписание занятий</h1>
              <p className="text-muted-foreground">Просмотр и поиск занятий</p>
            </div>

            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle>Мое расписание</CardTitle>
                    <CardDescription>Все занятия на неделю</CardDescription>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Поиск..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                      data-testid="schedule-search-input"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <Tabs defaultValue="all" className="w-full" onValueChange={setSelectedDay}>
                    <TabsList className="grid w-full grid-cols-7">
                      <TabsTrigger value="all" data-testid="tab-all">Все</TabsTrigger>
                      {DAYS.map((day) => (
                        <TabsTrigger key={day} value={day} data-testid={`tab-${day}`}>
                          {day.slice(0, 2)}
                        </TabsTrigger>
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
                      {filteredSchedules.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">
                          Занятия не найдены
                        </p>
                      )}
                    </TabsContent>

                    {DAYS.map((day) => (
                      <TabsContent key={day} value={day}>
                        <ScheduleTable schedules={getSchedulesByDay(day)} />
                        {getSchedulesByDay(day).length === 0 && (
                          <p className="text-center text-muted-foreground py-8">
                            Занятий нет
                          </p>
                        )}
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
          <TableHead>Преподаватель</TableHead>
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
                <User className="h-4 w-4 text-muted-foreground" />
                <span data-testid={`schedule-teacher-${schedule.id}`}>{schedule.teacher_name}</span>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span data-testid={`schedule-room-${schedule.id}`}>{schedule.room}</span>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);