import { useEffect, useState } from 'react';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const TeacherGrades = () => {
  const [grades, setGrades] = useState([]);
  const [filteredGrades, setFilteredGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState(null);
  const [formData, setFormData] = useState({
    student_id: '',
    subject_id: '',
    grade: '5',
    comment: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterGrades();
  }, [searchQuery, grades]);

  const fetchData = async () => {
    try {
      const [gradesRes, studentsRes, subjectsRes] = await Promise.all([
        axios.get(`${API}/grades/teacher`),
        axios.get(`${API}/students`),
        axios.get(`${API}/subjects/teacher`)
      ]);
      setGrades(gradesRes.data);
      setStudents(studentsRes.data);
      setSubjects(subjectsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Ошибка загрузки данных');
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
      g.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.subject_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredGrades(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/grades`, {
        ...formData,
        grade: parseInt(formData.grade)
      });
      toast.success('Оценка успешно добавлена!');
      setDialogOpen(false);
      setFormData({ student_id: '', subject_id: '', grade: '5', comment: '' });
      fetchData();
    } catch (error) {
      console.error('Error creating grade:', error);
      toast.error('Ошибка добавления оценки');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/grades/${editingGrade.id}`, {
        grade: parseInt(formData.grade),
        comment: formData.comment
      });
      toast.success('Оценка обновлена!');
      setEditDialogOpen(false);
      setEditingGrade(null);
      fetchData();
    } catch (error) {
      console.error('Error updating grade:', error);
      toast.error('Ошибка обновления');
    }
  };

  const handleDelete = async (gradeId) => {
    if (!window.confirm('Удалить оценку?')) return;
    try {
      await axios.delete(`${API}/grades/${gradeId}`);
      toast.success('Оценка удалена');
      fetchData();
    } catch (error) {
      console.error('Error deleting grade:', error);
      toast.error('Ошибка удаления');
    }
  };

  const openEditDialog = (grade) => {
    setEditingGrade(grade);
    setFormData({ grade: grade.grade.toString(), comment: grade.comment || '' });
    setEditDialogOpen(true);
  };

  const getGradeBadgeVariant = (grade) => {
    if (grade === 5) return 'default';
    if (grade === 4) return 'secondary';
    if (grade === 3) return 'outline';
    return 'destructive';
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div data-testid="teacher-grades-page">
              <h1 className="text-3xl font-bold mb-2">Управление оценками</h1>
              <p className="text-muted-foreground">Добавляйте и редактируйте оценки студентов</p>
            </div>

            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle>Оценки</CardTitle>
                    <CardDescription>Всего: {grades.length}</CardDescription>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Поиск..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                        data-testid="grades-search-input"
                      />
                    </div>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button data-testid="add-grade-button">
                          <Plus className="h-4 w-4 mr-2" />
                          Добавить
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Добавить оценку</DialogTitle>
                          <DialogDescription>Выставите оценку студенту</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="student">Студент</Label>
                            <Select value={formData.student_id} onValueChange={(value) => setFormData({...formData, student_id: value})} required>
                              <SelectTrigger data-testid="student-select">
                                <SelectValue placeholder="Выберите студента" />
                              </SelectTrigger>
                              <SelectContent>
                                {students.map(s => (
                                  <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="subject">Предмет</Label>
                            <Select value={formData.subject_id} onValueChange={(value) => setFormData({...formData, subject_id: value})} required>
                              <SelectTrigger data-testid="subject-select">
                                <SelectValue placeholder="Выберите предмет" />
                              </SelectTrigger>
                              <SelectContent>
                                {subjects.map(s => (
                                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="grade">Оценка</Label>
                            <Select value={formData.grade} onValueChange={(value) => setFormData({...formData, grade: value})} required>
                              <SelectTrigger data-testid="grade-select">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="5">5 - Отлично</SelectItem>
                                <SelectItem value="4">4 - Хорошо</SelectItem>
                                <SelectItem value="3">3 - Удовлетворительно</SelectItem>
                                <SelectItem value="2">2 - Неудовлетворительно</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="comment">Комментарий</Label>
                            <Input
                              id="comment"
                              value={formData.comment}
                              onChange={(e) => setFormData({...formData, comment: e.target.value})}
                              placeholder="Опционально"
                              data-testid="comment-input"
                            />
                          </div>
                          <DialogFooter>
                            <Button type="submit" data-testid="submit-grade-button">Добавить</Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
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
                          <TableHead>Студент</TableHead>
                          <TableHead>Предмет</TableHead>
                          <TableHead>Оценка</TableHead>
                          <TableHead>Комментарий</TableHead>
                          <TableHead className="text-right">Действия</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGrades.map((grade) => (
                          <TableRow key={grade.id} data-testid={`grade-row-${grade.id}`}>
                            <TableCell className="font-medium" data-testid={`grade-student-${grade.id}`}>
                              {grade.student_name}
                            </TableCell>
                            <TableCell data-testid={`grade-subject-${grade.id}`}>{grade.subject_name}</TableCell>
                            <TableCell>
                              <Badge variant={getGradeBadgeVariant(grade.grade)} data-testid={`grade-value-${grade.id}`}>
                                {grade.grade}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{grade.comment || '-'}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => openEditDialog(grade)} data-testid={`edit-grade-${grade.id}`}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(grade.id)} data-testid={`delete-grade-${grade.id}`}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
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

            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Редактировать оценку</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdate} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-grade">Оценка</Label>
                    <Select value={formData.grade} onValueChange={(value) => setFormData({...formData, grade: value})} required>
                      <SelectTrigger data-testid="edit-grade-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 - Отлично</SelectItem>
                        <SelectItem value="4">4 - Хорошо</SelectItem>
                        <SelectItem value="3">3 - Удовлетворительно</SelectItem>
                        <SelectItem value="2">2 - Неудовлетворительно</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-comment">Комментарий</Label>
                    <Input
                      id="edit-comment"
                      value={formData.comment}
                      onChange={(e) => setFormData({...formData, comment: e.target.value})}
                      placeholder="Опционально"
                      data-testid="edit-comment-input"
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit" data-testid="update-grade-button">Сохранить</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
};