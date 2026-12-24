import Avatar from '@mui/material/Avatar';

interface UserAvatarProps {
  name?: string;
  src?: string;
  size?: number;
}

export const UserAvatar = ({ name = '', src, size = 36 }: UserAvatarProps) => (
  <Avatar
    src={src || undefined}
    alt={name}
    sx={{
      width: size,
      height: size,
      fontSize: size * 0.42,
      fontWeight: 700,
      bgcolor: 'primary.main',
      color: 'primary.contrastText',
    }}
  >
    {name.charAt(0).toUpperCase() || undefined}
  </Avatar>
);
