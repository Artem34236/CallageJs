import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted">
      <div className="text-center space-y-6 p-8">
        <h1 className="text-9xl font-bold text-primary" data-testid="error-404">404</h1>
        <h2 className="text-3xl font-semibold">Страница не найдена</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Извините, но запрашиваемая страница не существует или была перемещена.
        </p>
        <Link to="/">
          <Button size="lg" data-testid="back-home-button">
            <Home className="mr-2 h-5 w-5" />
            Вернуться на главную
          </Button>
        </Link>
      </div>
    </div>
  );
};