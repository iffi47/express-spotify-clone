import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { PageHeader } from '@/components/common/PageHeader';
import { Section } from '@/components/common/Section';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { QueryState } from '@/components/feedback/QueryState';
import { useSession } from '@/features/auth/hooks/useSession';
import { useNotify } from '@/features/notifications/useNotify';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate } from '@/utils/format';
import { ProfileForm } from '../components/ProfileForm';

const ProfilePage = () => {
  useDocumentTitle('Your profile');
  const { user, error, refetch } = useSession();
  const notify = useNotify();

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      notify.success('User ID copied');
    } catch {
      notify.info('Copying is blocked here. Select the ID and copy it.');
    }
  };

  return (
    <QueryState
      isLoading={!user && !error}
      error={user ? undefined : error}
      onRetry={refetch}
      loading={<LoadingSpinner />}
    >
      {user && (
        <>
          <PageHeader title="Your profile" />
          <Section title="Details">
            <ProfileForm profile={user} />
          </Section>
          <Section title="User ID">
            <Typography color="textSecondary" sx={{ mb: 1.5, maxWidth: '60ch' }}>
              Share this with someone who wants to add you to a playlist as a collaborator.
            </Typography>
            <Stack direction="row" sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography sx={{ overflowWrap: 'anywhere' }}>{user._id}</Typography>
              <Button variant="outlined" onClick={() => void copyId(user._id)}>
                Copy ID
              </Button>
            </Stack>
          </Section>
          {user.createdAt && (
            <Typography color="textSecondary">Member since {formatDate(user.createdAt)}</Typography>
          )}
        </>
      )}
    </QueryState>
  );
};

export default ProfilePage;
