import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { SelectField, TextField } from '../components/Field';
import { mapUserProfile, setStoredUser } from '../auth';
import { validateProfileForm } from '../validation';
import { showToast } from '../toast';
import type {
  PatchedProfile,
  ProfileViewModel,
  SpecializationChoiceItem,
  SpecializationValue,
} from '../types';

interface ProfilePageProps {
  initialUser: ProfileViewModel;
  onUserUpdated: (user: ProfileViewModel) => void;
  onLogout: () => void;
}

const FEE_PATTERN = /^-?\d{0,8}(?:\.\d{0,2})?$/;

export function ProfilePage({ initialUser, onUserUpdated, onLogout }: ProfilePageProps) {
  const [profile, setProfile] = useState<ProfileViewModel>(initialUser);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(false);
  const [specOptions, setSpecOptions] = useState<SpecializationChoiceItem[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const updated = await api.getProfile();
        const vm = mapUserProfile(updated);
        if (!active) return;
        setProfile(vm);
        setStoredUser(vm);
        onUserUpdated(vm);
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Не удалось загрузить профиль');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    api.getSpecializations().then((items) => {
      if (active) setSpecOptions(items);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="page-card profile-card fade-in">
        <p className="loading-text">Загрузка профиля...</p>
      </section>
    );
  }

  if (editing) {
    return (
      <ProfileEditForm
        profile={profile}
        specOptions={specOptions}
        onCancel={() => setEditing(false)}
        onSaved={(vm) => {
          setProfile(vm);
          setStoredUser(vm);
          onUserUpdated(vm);
          setEditing(false);
          showToast('Профиль успешно обновлён!', 'success');
        }}
      />
    );
  }

  return (
    <section className="page-card profile-card fade-in">
      {loadError && <div className="api-error-box">{loadError}</div>}
      <div className="profile-header">
        <img
          className="profile-avatar"
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
            profile.name || profile.username,
          )}&background=d90429&color=fff&size=128`}
          alt={profile.name || profile.username}
        />
        <div className="profile-info">
          <h2 className="profile-name">{profile.name || profile.username}</h2>
          <span className="badge-spec">
            {profile.specializationDisplay || 'Участник группы'}
          </span>
          <p className="profile-username">@{profile.username}</p>
        </div>
      </div>

      <div className="profile-bio">
        <h3>О себе (Bio)</h3>
        <p>{profile.bio || 'Информация о музыканте пока не заполнена.'}</p>
      </div>

      <div className="profile-bio">
        <h3>Оплата за репетицию (Fee)</h3>
        <p>{profile.fee || 'Не указано'}</p>
      </div>

      <div className="profile-actions">
        <button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>
          Редактировать
        </button>
        <button type="button" className="btn btn-danger" onClick={onLogout}>
          Выйти
        </button>
      </div>
    </section>
  );
}

interface ProfileEditFormProps {
  profile: ProfileViewModel;
  specOptions: SpecializationChoiceItem[];
  onCancel: () => void;
  onSaved: (user: ProfileViewModel) => void;
}

function ProfileEditForm({ profile, specOptions, onCancel, onSaved }: ProfileEditFormProps) {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [fee, setFee] = useState(profile.fee);
  const [specialization, setSpecialization] = useState<string>(profile.specialization);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError('');

    const nextErrors: Record<string, string> = {};
    const validation = validateProfileForm({ name, bio });
    if (!validation.valid) Object.assign(nextErrors, validation.errors);

    if (fee.trim() && !FEE_PATTERN.test(fee.trim())) {
      nextErrors.fee = 'Формат: до 8 цифр и до 2 знаков после точки';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const payload: PatchedProfile = {
        first_name: name.trim(),
        bio: bio.trim(),
        fee: fee.trim(),
        specialization: specialization as SpecializationValue,
      };
      const updated = await api.updateProfile(payload);
      onSaved(mapUserProfile(updated));
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Не удалось обновить профиль');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-card profile-card fade-in">
      <h2 className="card-title">Редактирование профиля</h2>
      <form className="app-form" onSubmit={handleSubmit} noValidate>
        <TextField
          id="edit-name"
          label="Имя (First Name)"
          value={name}
          onChange={setName}
          error={errors.name}
          required
          autoComplete="name"
        />
        <div className="form-group">
          <label htmlFor="edit-bio">О себе (Bio)</label>
          <textarea
            id="edit-bio"
            className="form-control"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>
        <TextField
          id="edit-fee"
          label="Оплата за репетицию (Fee)"
          placeholder="Например: 5000.00"
          value={fee}
          onChange={setFee}
          error={errors.fee}
        />
        <SelectField
          id="edit-specialization"
          label="Специализация"
          value={specialization}
          onChange={setSpecialization}
          options={specOptions}
        />
        {apiError && <div className="api-error-box">{apiError}</div>}
        <div className="profile-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Отмена
          </button>
        </div>
      </form>
    </section>
  );
}
