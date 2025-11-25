import { useEffect, useState } from 'react';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { BookOpen, Search, TrendingUp } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const StudentGrades = () => {
  const [grades, setGrades] = useState([]);
  const [filteredGrades, setFilteredGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchGrades();
  }, []);

  useEffect(() => {
    filterGrades();
  }, [searchQuery, grades]);

  const fetchGrades = async () => {
    try {
      const response = await axios.get(`${API}/grades/student`);
      setGrades(response.data);
    } catch (error) {
      console.error('Error fetching grades:', error);
      toast.error('Ошибка загрузки оценок');
    } finally {
      setLoading(false);
    }
  };

  const filterGrades = () => {
    if (!searchQuery) {
      setFilteredGrades(grades);
      return;
    }

    const filtered = grades.filter(g =>
      g.subject_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.comment?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredGrades(filtered);
  };

  const getGradeBadgeVariant = (grade) => {
    if (grade === 5) return 'default';
    if (grade === 4) return 'secondary';
    if (grade === 3) return 'outline';
    return 'destructive';
  };

  const calculateAverage = () => {
    if (grades.length === 0) return 0;
    const sum = grades.reduce((acc, g) => acc + g.grade, 0);
    return (sum / grades.length).toFixed(2);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div data-testid="student-grades-page">
              <h1 className="text-3xl font-bold mb-2">Мои оценки</h1>
              <p className="text-muted-foreground">Просмотр успеваемости по предметам</p>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="text-2xl font-bold">Средний балл</CardTitle>
                  <CardDescription>Общая успеваемость</CardDescription>
                </div>
                <TrendingUp className="h-8 w-8 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold" data-testid="average-grade">{calculateAverage()}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Всего оценок: {grades.length}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle>Список оценок</CardTitle>
                    <CardDescription>Оценки по всем предметам</CardDescription>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Поиск по предмету..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                      data-testid="grades-search-input"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : filteredGrades.length > 0 ? (
                  <div className="rounded-md border" data-testid="grades-table">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Предмет</TableHead>
                          <TableHead>Оценка</TableHead>
                          <TableHead>Дата</TableHead>
                          <TableHead>Комментарий</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGrades.map((grade) => (
                          <TableRow key={grade.id} data-testid={`grade-row-${grade.id}`}>
                            <TableCell className="font-medium">
                              <div className="flex items-center space-x-2">
                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                <span data-testid={`grade-subject-${grade.id}`}>{grade.subject_name}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getGradeBadgeVariant(grade.grade)} data-testid={`grade-value-${grade.id}`}>
                                {grade.grade}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDate(grade.date)}
                            </TableCell>
                            <TableCell className="text-muted-foreground" data-testid={`grade-comment-${grade.id}`}>
                              {grade.comment || '-'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    {searchQuery ? 'Оценки не найдены' : 'Оценок пока нет'}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};