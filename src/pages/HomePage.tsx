import type { ProfileViewModel } from '../types';

interface HomePageProps {
  user: ProfileViewModel | null;
}

export function HomePage({ user }: HomePageProps) {
  return (
    <section className="page-card home-hero fade-in">
      <p className="hero-subtitle">OFFICIAL BAND PORTAL</p>
      <h1 className="hero-title">
        CRIMSON <span>ECHO</span>
      </h1>
      <p className="hero-description">
        Закрытая платформа для музыкантов и участников коллектива. Управляйте
        своим профилем, специализацией и расписанием репетиций.
      </p>
      <div className="hero-actions">
        {user ? (
          <a href="#/profile" className="btn btn-primary">
            Перейти в профиль ({user.name})
          </a>
        ) : (
          <>
            <a href="#/login" className="btn btn-primary">
              Войти в систему
            </a>
            <a href="#/register" className="btn btn-secondary">
              Стать участником
            </a>
          </>
        )}
      </div>
    </section>
  );
}
