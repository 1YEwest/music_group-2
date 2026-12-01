import type { ProfileViewModel } from '../types';
import type { Route } from '../useHashRoute';

interface HeaderProps {
  user: ProfileViewModel | null;
  route: Route;
  onLogout: () => void;
}

export function Header({ user, route, onLogout }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="nav-container">
        <a href="#/home" className="brand-logo">
          CRIMSON <span>ECHO</span>
        </a>
        <nav className="nav-links">
          <NavItem to="home" label="Главная" route={route} />
          {user ? (
            <>
              <NavItem to="profile" label="Профиль" route={route} />
              <button type="button" className="nav-logout-btn" onClick={onLogout}>
                Выход
              </button>
            </>
          ) : (
            <>
              <NavItem to="login" label="Вход" route={route} />
              <NavItem to="register" label="Регистрация" route={route} />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function NavItem({ to, label, route }: { to: Route; label: string; route: Route }) {
  return (
    <a href={`#/${to}`} className={`nav-item${route === to ? ' active' : ''}`}>
      {label}
    </a>
  );
}
