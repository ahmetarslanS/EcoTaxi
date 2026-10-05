import i18n from '@/lib/i18n';

export function roleLabel(role: string) {
  switch (role) {
    case 'staff':
      return i18n.t('profile.roleStaff');
    case 'alumni':
      return i18n.t('profile.roleAlumni');
    default:
      return i18n.t('profile.roleStudent');
  }
}
