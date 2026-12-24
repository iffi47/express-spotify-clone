import RemoveIcon from '@mui/icons-material/PersonRemove';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { Section } from '@/components/common/Section';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useNotify } from '@/features/notifications/useNotify';
import type { UserRef } from '@/types/common';
import { useAddCollaboratorMutation, useRemoveCollaboratorMutation } from '../api/playlistsApi';

interface CollaboratorsSectionProps {
  playlistId: string;
  collaborators: UserRef[];
  canManage: boolean;
}

export const CollaboratorsSection = ({
  playlistId,
  collaborators,
  canManage,
}: CollaboratorsSectionProps) => {
  const notify = useNotify();
  const [userId, setUserId] = useState('');
  const [add, adding] = useAddCollaboratorMutation();
  const [remove, removing] = useRemoveCollaboratorMutation();

  if (!canManage && collaborators.length === 0) return null;

  const addPerson = async () => {
    try {
      await add({ id: playlistId, userId: userId.trim() }).unwrap();
      setUserId('');
      notify.success('Collaborator added');
    } catch (error) {
      notify.error(error);
    }
  };

  const removePerson = async (id: string) => {
    try {
      await remove({ id: playlistId, userId: id }).unwrap();
      notify.success('Collaborator removed');
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <Box sx={{ mt: 6 }}>
      <Section title="Collaborators">
        <List disablePadding sx={{ maxWidth: 480 }}>
          {collaborators.map((person) => (
            <ListItem
              key={person._id}
              disableGutters
              secondaryAction={
                canManage && (
                  <IconButton
                    edge="end"
                    aria-label={`Remove ${person.name || person._id}`}
                    disabled={removing.isLoading || adding.isLoading}
                    onClick={() => void removePerson(person._id)}
                  >
                    <RemoveIcon />
                  </IconButton>
                )
              }
            >
              <ListItemAvatar>
                <UserAvatar name={person.name} src={person.profilePicture} />
              </ListItemAvatar>
              <ListItemText primary={person.name || `User ${person._id}`} />
            </ListItem>
          ))}
        </List>
        {canManage && (
          <Stack
            component="form"
            direction={{ xs: 'column', sm: 'row' }}
            onSubmit={(event) => {
              event.preventDefault();
              if (userId.trim()) void addPerson();
            }}
            sx={{ gap: 1.5, mt: 2, maxWidth: 560, alignItems: { sm: 'flex-start' } }}
          >
            <TextField
              size="small"
              label="User ID"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              helperText="People can copy their user ID from their profile page."
            />
            <Button
              type="submit"
              variant="outlined"
              loading={adding.isLoading}
              disabled={!userId.trim() || removing.isLoading}
              sx={{ flexShrink: 0 }}
            >
              Add collaborator
            </Button>
          </Stack>
        )}
      </Section>
    </Box>
  );
};
