import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { UserAvatar } from '@/components/common/UserAvatar';
import { paths } from '@/constants/paths';
import { useSession } from '../hooks/useSession';

export const AccountMenu = () => {
  const { isLoggedIn, user, logout } = useSession();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (!isLoggedIn) {
    return (
      <Stack direction="row" sx={{ gap: 1, flexShrink: 0 }}>
        <Button
          component={RouterLink}
          to={paths.register}
          color="inherit"
          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
        >
          Create an account
        </Button>
        <Button component={RouterLink} to={paths.login} variant="contained">
          Log in
        </Button>
      </Stack>
    );
  }

  const close = () => setAnchor(null);
  const leave = () => {
    close();
    logout();
    void navigate(paths.home);
  };

  return (
    <>
      <IconButton
        aria-label="Account menu"
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <UserAvatar name={user?.name} src={user?.profilePicture} />
      </IconButton>
      <Menu open={Boolean(anchor)} anchorEl={anchor} onClose={close}>
        <MenuItem component={RouterLink} to={paths.profile} onClick={close}>
          Your profile
        </MenuItem>
        <MenuItem component={RouterLink} to={paths.library} onClick={close}>
          Your library
        </MenuItem>
        {user?.isAdmin && (
          <MenuItem component={RouterLink} to={paths.admin} onClick={close}>
            Admin area
          </MenuItem>
        )}
        <MenuItem onClick={leave}>Log out</MenuItem>
      </Menu>
    </>
  );
};
