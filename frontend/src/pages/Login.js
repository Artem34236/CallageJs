import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { GraduationCap, Loader2, ArrowLeft } from 'lucide-react';

export const Login = () => {
  const { role } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(formData.email, formData.password, role);
      
      if (result.success) {
        toast.success('Успешный вход!');
        navigate(`/${role}/dashboard`);
      } else {
        toast.error(result.error || 'Неверный email или пароль');
      }
    } catch (error) {
      toast.error('Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const roleTitle = role === 'student' ? 'Студент' : 'Преподаватель';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <GraduationCap className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold" data-testid="login-title">
            Вход в систему
          </h1>
          <p className="text-muted-foreground">{roleTitle}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Авторизация</CardTitle>
            <CardDescription>
              Введите свои учетные данные
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={role === 'student' ? 'student1@example.com' : 'teacher1@example.com'}
                  value={formData.email}
                  onChange={handleChange}
                  required
                  data-testid="email-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Пароль</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder={role === 'student' ? '123456' : '123456'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  data-testid="password-input"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading} data-testid="submit-login-button">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Вход...
                  </>
                ) : (
                  'Войти'
                )}
              </Button>
            </form>

            <div className="mt-6 text-sm text-center text-muted-foreground">
              <p className="mb-2">Тестовые данные:</p>
              {role === 'student' ? (
                <div className="space-y-1">
                  <p>Email: student1@example.com</p>
                  <p>Пароль: 123456</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p>Email: teacher1@example.com</p>
                  <p>Пароль: 123456</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link to="/">
            <Button variant="ghost" data-testid="back-home-button">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад на главную
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};