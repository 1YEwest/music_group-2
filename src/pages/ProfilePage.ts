import { api } from '../api/client.js';
import { createButton } from '../components/Button.js';
import { createForm } from '../components/Form.js';
import { createInputField } from '../components/Input.js';
import { showNotification } from '../components/Modal.js';
import { Profile, PatchedProfile, UserProfile } from '../types/index.js';
import { storage } from '../utils/storage.js';
import { validateProfileForm } from '../utils/validation.js';

/**
 * Защищённая страница профиля музыканта (#/profile)
 */
export async function renderProfilePage(container: HTMLElement): Promise<void> {
  const card = document.createElement('section');
  card.className = 'page-card profile-card fade-in';
  card.innerHTML = '<p class="loading-text">Загрузка профиля...</p>';
  container.appendChild(card);

  let profile: Profile;
  let userProfile: UserProfile;

  try {
    userProfile = await api.getProfile();
    profile = mapUserProfileToProfile(userProfile);
    storage.setUser(profile);
  } catch {
    const cached = storage.getUser();
    if (!cached) {
      window.location.hash = '#/login';
      return;
    }
    profile = cached;
  }

  let isEditing = false;

  const renderView = () => {
    card.innerHTML = '';

    const headerRow = document.createElement('div');
    headerRow.className = 'profile-header';

    const avatarImg = document.createElement('img');
    avatarImg.className = 'profile-avatar';
    avatarImg.src =
      `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=d90429&color=fff&size=128`;
    avatarImg.alt = profile.name;

    const infoBlock = document.createElement('div');
    infoBlock.className = 'profile-info';
    infoBlock.innerHTML = `
      <h2 class="profile-name">${escapeHtml(profile.name)}</h2>
      <span class="badge-spec">${escapeHtml(profile.specializationDisplay || 'Участник группы')}</span>
      <p class="profile-username">@${escapeHtml(profile.username)}</p>
    `;

    headerRow.append(avatarImg, infoBlock);

    const bioBlock = document.createElement('div');
    bioBlock.className = 'profile-bio';
    bioBlock.innerHTML = `
      <h3>О себе (Bio)</h3>
      <p>${profile.bio ? escapeHtml(profile.bio) : 'Информация о музыканте пока не заполнена.'}</p>
    `;

    const feeBlock = document.createElement('div');
    feeBlock.className = 'profile-bio';
    feeBlock.innerHTML = `
      <h3>Оплата за репетицию (Fee)</h3>
      <p>${profile.fee ? escapeHtml(profile.fee) : 'Не указано'}</p>
    `;

    const actionsRow = document.createElement('div');
    actionsRow.className = 'profile-actions';

    const editBtn = createButton({
      text: 'Редактировать',
      variant: 'primary',
      onClick: () => {
        isEditing = true;
        renderEditForm();
      },
    });

    const logoutBtn = createButton({
      text: 'Выйти',
      variant: 'danger',
      onClick: async () => {
        try {
          await api.logout();
        } catch {
          // Игнорируем ошибку, если сессия уже истекла
        } finally {
          storage.clearUser();
          showNotification('Вы вышли из аккаунта', 'success');
          window.location.hash = '#/login';
        }
      },
    });

    actionsRow.append(editBtn, logoutBtn);
    card.append(headerRow, bioBlock, feeBlock, actionsRow);
  };

  const renderEditForm = () => {
    card.innerHTML = '';

    const title = document.createElement('h2');
    title.className = 'card-title';
    title.textContent = 'Редактирование профиля';

    const nameField = createInputField({
      id: 'edit-name',
      label: 'Имя (First Name)',
      value: profile.name,
      required: true,
    });

    const avatarField = createInputField({
      id: 'edit-avatar',
      label: 'Ссылка на аватар (URL) — не поддерживается API',
      type: 'url',
      placeholder: 'Не поддерживается текущим API',
      value: '',
    });
    avatarField.input.disabled = true;
    avatarField.input.style.opacity = '0.5';

    // Поле Bio (textarea)
    const bioWrapper = document.createElement('div');
    bioWrapper.className = 'form-group';
    const bioLabel = document.createElement('label');
    bioLabel.htmlFor = 'edit-bio';
    bioLabel.textContent = 'О себе (Bio)';
    const bioTextarea = document.createElement('textarea');
    bioTextarea.id = 'edit-bio';
    bioTextarea.className = 'form-control';
    bioTextarea.rows = 4;
    bioTextarea.value = profile.bio || '';
    bioWrapper.append(bioLabel, bioTextarea);

    // Поле Fee
    const feeWrapper = document.createElement('div');
    feeWrapper.className = 'form-group';
    const feeLabel = document.createElement('label');
    feeLabel.htmlFor = 'edit-fee';
    feeLabel.textContent = 'Оплата за репетицию (Fee)';
    const feeInput = document.createElement('input');
    feeInput.id = 'edit-fee';
    feeInput.type = 'text';
    feeInput.className = 'form-control';
    feeInput.placeholder = 'Например: 5000.00';
    feeInput.value = profile.fee || '';
    feeWrapper.append(feeLabel, feeInput);

    // Специализация (read-only для простоты, можно добавить select при необходимости)
    const specWrapper = document.createElement('div');
    specWrapper.className = 'form-group';
    const specLabel = document.createElement('label');
    specLabel.textContent = 'Специализация';
    const specValue = document.createElement('span');
    specValue.className = 'form-control';
    specValue.style.backgroundColor = 'var(--bg-input)';
    specValue.textContent = profile.specializationDisplay || profile.specialization;
    specWrapper.append(specLabel, specValue);

    const btnGroup = document.createElement('div');
    btnGroup.className = 'profile-actions';

    const saveBtn = createButton({
      text: 'Сохранить изменения',
      type: 'submit',
      variant: 'primary',
    });

    const cancelBtn = createButton({
      text: 'Отмена',
      type: 'button',
      variant: 'secondary',
      onClick: () => {
        isEditing = false;
        renderView();
      },
    });

    btnGroup.append(saveBtn, cancelBtn);

    const { form, apiErrorBox, setApiError } = createForm(async () => {
      const validation = validateProfileForm({
        name: nameField.input.value,
        bio: bioTextarea.value,
      });

      if (!validation.valid) {
        if (validation.errors.name) nameField.setError(validation.errors.name);
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = 'Сохранение...';

      try {
        const patchPayload: PatchedProfile = {
          first_name: nameField.input.value.trim(),
          bio: bioTextarea.value.trim() || undefined,
          fee: feeInput.value.trim() || undefined,
        };

        const updated = await api.updateProfile(patchPayload);

        // Обновляем локальный профиль
        profile = { ...profile, ...mapUserProfileToProfile(updated) };
        storage.setUser(profile);
        isEditing = false;
        showNotification('Профиль успешно обновлён!', 'success');
        renderView();
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Не удалось обновить профиль');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Сохранить изменения';
      }
    });

    form.append(nameField.wrapper, bioWrapper, feeWrapper, specWrapper, btnGroup, apiErrorBox);
    card.append(title, form);
  };

  if (!isEditing) {
    renderView();
  }
}

/**
 * Преобразует UserProfile из API в упрощённый Profile для UI
 */
function mapUserProfileToProfile(userProfile: UserProfile): Profile {
  return {
    id: userProfile.id,
    name: userProfile.profile.first_name,
    username: userProfile.username,
    specialization: userProfile.profile.specialization,
    specializationDisplay: userProfile.profile.specialization_display,
    bio: userProfile.profile.bio,
    fee: userProfile.profile.fee,
  };
}

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}