const VALID_THEMES = ['light', 'dark', 'system'];
const VALID_PRIVACY_OPTIONS = ['standard', 'enhanced', 'strict'];
const VALID_LANGUAGES = ['English', 'Spanish', 'French'];
const VALID_ACCENTS = ['indigo', 'emerald', 'slate', 'rose'];

const DEFAULT_SETTINGS = Object.freeze({
  theme: 'system',
  emailNotifications: true,
  language: 'English',
  privacy: 'standard',
  accent: 'indigo',
});

function resolveSettingsPatch(input = {}) {
  const patch = {};

  if (typeof input.theme === 'string' && VALID_THEMES.includes(input.theme)) {
    patch.theme = input.theme;
  }

  if (typeof input.emailNotifications === 'boolean') {
    patch.emailNotifications = input.emailNotifications;
  }

  if (typeof input.language === 'string' && VALID_LANGUAGES.includes(input.language)) {
    patch.language = input.language;
  }

  if (typeof input.privacy === 'string' && VALID_PRIVACY_OPTIONS.includes(input.privacy)) {
    patch.privacy = input.privacy;
  }

  if (typeof input.accent === 'string' && VALID_ACCENTS.includes(input.accent)) {
    patch.accent = input.accent;
  }

  return patch;
}

module.exports = {
  DEFAULT_SETTINGS,
  resolveSettingsPatch,
  VALID_THEMES,
  VALID_PRIVACY_OPTIONS,
  VALID_LANGUAGES,
  VALID_ACCENTS,
};
